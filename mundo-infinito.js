/* Mundo Cubos — MUNDO INFINITO (sin borde)
   El terreno fuera del nucleo de 320x320 no se guarda: se genera al vuelo,
   identico al del nucleo, a partir de las mismas formulas de ruido.
   Asi el mundo sigue mientras caminas y mientras explotas, y dos jugadores
   ven el mismo terreno sin sincronizar nada. Lo unico que viaja por MQTT son
   los bloques que alguien cambia (ediciones).

   Este archivo no toca el index: se engancha con window.__MI, que el index
   consulta en get(), solidAt(), setBlock(), markDirty(), topAt/groundY/colTop
   y en el mensaje /b/ de MQTT. */
(function () {
  'use strict';
  if (window.__MI) return;

  var W = window;
  var SX = 320, SZ = 320, SY = 48, CH = 16, SEA = 10, LIM = 20000;

  /* ---------------- ruido: copia exacta del que usa el index ---------------- */
  function hash(x, z) { let h = (x * 374761393 + z * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
  var sm = function (t) { return t * t * (3 - 2 * t) };
  function vnoise(x, z) {
    var xi = Math.floor(x), zi = Math.floor(z), xf = sm(x - xi), zf = sm(z - zi);
    var a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
    return a + (b - a) * xf + (c - a) * zf + (a - b - c + d) * xf * zf;
  }

  /* ---------------- estado ---------------- */
  var modo = 'generico';        // generico | islas | plano | borde
  var activo = false;
  var mundo = '';
  var edits = new Map();        // ediciones: trozo -> (indice en el trozo -> bloque)
  var cache = new Map();        // volumen por trozo (16x16x48) ya generado
  var CACHE_MAX = 40;
  var nGen = 0, nGet = 0;

  /* ---------------- columna base (identica a genWorld) ---------------- */
  function colBase(x, z) {
    if (modo === 'plano') return { h: SEA + 4, top: 1, sub: 2, agua: 0 };
    if (modo === 'borde') return colBorde(x, z);
    var n1 = vnoise(x / 34 + 9, z / 34 + 4), n2 = vnoise(x / 15, z / 15), n3 = vnoise(x / 6, z / 6), n4 = vnoise(x / 3, z / 3);
    var h = 5 + n1 * 15 + n2 * 9 * (0.4 + n1) + n3 * 3 + n4;
    if (n1 > 0.66) h += (n1 - 0.66) * 45;
    h = Math.max(2, Math.min(SY - 8, Math.floor(h)));
    if (modo === 'islas') {
      var q = vnoise(x / 20 + 50, z / 20 + 70);
      h = q > 0.52 ? Math.floor(SEA + 1 + (q - 0.52) * 40 + n3 * 2) : Math.floor(3 + n4 * 2 + n2 * 2);
      h = Math.max(2, Math.min(SY - 8, h));
    }
    var top = h <= SEA + 1 ? 6 : (h >= 34 ? 14 : (h >= 30 ? 3 : 1));
    var sub = h < 30 ? (h <= SEA + 1 ? 6 : 2) : 3;
    return { h: h, top: top, sub: sub, agua: h < SEA ? 1 : 0 };
  }

  /* columna para mundos armados a mano: continua el borde del nucleo */
  var bordes = null;
  function nucleo(x, y, z) { var w = W.__w; return w && w.world ? w.world[w.idx(x, y, z)] : 0 }
  function colBorde(x, z) {
    var bx = x < 0 ? 0 : (x >= SX ? SX - 1 : x), bz = z < 0 ? 0 : (z >= SZ ? SZ - 1 : z);
    var k = bx + ',' + bz, c = bordes && bordes.get(k);
    if (!c) {
      var top = -1, arribaAgua = 0;
      for (var y = SY - 1; y >= 0; y--) {
        var t = nucleo(bx, y, bz);
        if (t === 10) { arribaAgua = 1; continue }
        if (t) { top = y; break }
      }
      var tt = top >= 0 ? nucleo(bx, top, bz) : 0;
      if (tt !== 1 && tt !== 2 && tt !== 3 && tt !== 6 && tt !== 12 && tt !== 14) tt = 1;
      var sb = top > 0 ? nucleo(bx, top - 1, bz) : 3;
      if (sb !== 1 && sb !== 2 && sb !== 3 && sb !== 6) sb = 3;
      c = { h: top, top: tt, sub: sb, agua: arribaAgua };
      if (!bordes) bordes = new Map();
      bordes.set(k, c);
    }
    if (c.h < 0) return { h: -1, top: 0, sub: 0, agua: 0 };
    var d = Math.max(0, -x, x - (SX - 1), -z, z - (SZ - 1));
    var amp = Math.min(1, d / 24) * 3.5;
    var h2 = c.h + Math.round((vnoise(x / 12, z / 12) - 0.5) * 2 * amp);
    h2 = Math.max(1, Math.min(SY - 8, h2));
    return { h: h2, top: c.top, sub: c.sub, agua: (c.agua || h2 < SEA) ? 1 : 0 };
  }

  /* ---------------- arboles (misma regla que el nucleo) ---------------- */
  function hayArbol(x, z, c) {
    if (modo === 'plano' || modo === 'borde') return 0;
    if ((x > 316 && x < 323) || (z > 316 && z < 323)) return 0;   // el nucleo deja 3 de margen: se respeta a los dos lados
    if (x < 3 || z < 3) return 0;
    if (!(c.h > SEA + 1 && c.h < 27)) return 0;
    return hash(x * 7 + 1, z * 13 + 5) > 0.972 ? 1 : 0;
  }
  function altoArbol(x, z) { return 4 + Math.floor(hash(x, z) * 3) }

  /* ---------------- generacion del volumen de un trozo ---------------- */
  function enRango(x, z) { return x > -LIM && x < LIM && z > -LIM && z < LIM }
  function pon(v, lx, y, lz, t, forzar) {
    if (lx < 0 || lx > 15 || lz < 0 || lz > 15 || y < 0 || y >= SY) return;
    var i = y * 256 + lz * 16 + lx;
    if (!forzar && v[i] !== 0) return;
    v[i] = t;
  }
  function volPara(cx, cz) {
    var ck = (cx + 2048) * 4096 + (cz + 2048);
    var v = cache.get(ck);
    if (v) return v;
    var x0 = cx * CH, z0 = cz * CH;
    if (!enRango(x0, z0)) return null;
    v = new Uint8Array(CH * CH * SY);
    nGen++;
    var cols = new Array(256);
    for (var lz = 0; lz < 16; lz++) for (var lx = 0; lx < 16; lx++) {
      var x = x0 + lx, z = z0 + lz, c = colBase(x, z), i0 = lz * 16 + lx;
      cols[i0] = c;
      if (c.h < 0) continue;
      for (var y = 0; y <= c.h; y++) {
        var t = 3;
        if (y === c.h) t = c.top;
        else if (y >= c.h - 3 && c.h < 30) t = c.sub;
        v[y * 256 + i0] = t;
      }
      if (c.agua) for (var y2 = c.h + 1; y2 <= SEA; y2++) v[y2 * 256 + i0] = 10;
    }
    // arboles: se miran tambien las columnas 2 afuera del trozo (la copa se sale)
    for (var tz = z0 - 2; tz < z0 + 18; tz++) for (var tx = x0 - 2; tx < x0 + 18; tx++) {
      var dentro = (tx >= x0 && tx < x0 + 16 && tz >= z0 && tz < z0 + 16);
      var tc = dentro ? cols[(tz - z0) * 16 + (tx - x0)] : colBase(tx, tz);
      if (!hayArbol(tx, tz, tc)) continue;
      var th = altoArbol(tx, tz), yy, dx, dz, dy;
      for (yy = 1; yy <= th; yy++) pon(v, tx - x0, tc.h + yy, tz - z0, 4, 1);
      for (dy = th - 2; dy <= th + 1; dy++) {
        var lim = dy > th - 1 ? 1 : 3;
        for (dz = -2; dz <= 2; dz++) for (dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dz) > lim) continue;
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          pon(v, tx + dx - x0, tc.h + dy + 1, tz + dz - z0, 5, 0);
        }
      }
    }
    // ediciones de jugadores encima del terreno (solo las de este trozo)
    var ed = edits.get(ck);
    if (ed) for (var it of ed) v[it[0]] = it[1];
    cache.set(ck, v);
    if (cache.size > CACHE_MAX) { var k0 = cache.keys().next().value; cache.delete(k0) }
    return v;
  }

  /* ---------------- API que consulta el index ---------------- */
  function get(x, y, z) {
    nGet++;
    if (y < 0 || y >= SY) return 0;
    if (x >= 0 && x < SX && z >= 0 && z < SZ) { var w = W.__w; return w && w.world ? w.world[w.idx(x, y, z)] : 0 }
    var cx = x >> 4, cz = z >> 4;
    var v = volPara(cx, cz);
    if (!v) return 0;
    return v[y * 256 + ((z - (cz << 4)) * 16) + (x - (cx << 4))];
  }
  function hay(x, z) { return activo && enRango(x, z) }
  function set(x, y, z, t) {
    if (!activo || y < 0 || y >= SY || !enRango(x, z)) return false;
    var cx = x >> 4, cz = z >> 4, ck = (cx + 2048) * 4096 + (cz + 2048);
    var off = y * 256 + ((z - (cz << 4)) * 16) + (x - (cx << 4));
    var ed = edits.get(ck);
    if (!ed) { ed = new Map(); edits.set(ck, ed) }
    ed.set(off, t);
    var v = cache.get(ck);
    if (v) v[off] = t;
    pedir(x, z);
    return true;
  }
  function remoto(x, y, z, t) { return set(x, y, z, t) }
  function pedir(x, z) {
    var M = W.__w && W.__w.MI; if (!M) return;
    var cx = x >> 4, cz = z >> 4;
    var add = function (a, b) { if (a >= 0 && a < 20 && b >= 0 && b < 20) return; M.dirty.add(a + ',' + b) };
    add(cx, cz);
    if (x % 16 === 0) add(cx - 1, cz);
    if (x % 16 === 15) add(cx + 1, cz);
    if (z % 16 === 0) add(cx, cz - 1);
    if (z % 16 === 15) add(cx, cz + 1);
  }

  /* ---------------- anillo de trozos alrededor del jugador ---------------- */
  function anillo() {
    var w = W.__w; if (!activo || !w || !w.me || !w.MI) return;
    var me = w.me, pcx = Math.floor(me.x / CH), pcz = Math.floor(me.z / CH), M = w.MI;
    for (var b = pcz - 5; b <= pcz + 5; b++) for (var a = pcx - 5; a <= pcx + 5; a++) {
      if (a >= 0 && a < 20 && b >= 0 && b < 20) continue;
      var k = a + ',' + b;
      if (!M.vchunks.has(k)) { M.vchunks.set(k, { cx: a, cz: b, mo: null, mw: null }); M.dirty.add(k) }
    }
    for (var e of M.vchunks) {
      var ch = e[1];
      if (Math.abs(ch.cx - pcx) > 7 || Math.abs(ch.cz - pcz) > 7) {
        M.dropMesh(ch.mo); M.dropMesh(ch.mw); M.vchunks.delete(e[0]); M.dirty.delete(e[0]);
        cache.delete((ch.cx + 2048) * 4096 + (ch.cz + 2048));
      }
    }
  }

  /* ---------------- reaparicion fuera del nucleo ---------------- */
  // Devuelve un punto libre cerca de donde esta el jugador. Dentro del nucleo
  // devuelve null y el index sigue usando pickSpawn(), como siempre.
  function reaparecer(me) {
    if (!activo || !me) return null;
    var x = Math.floor(me.x), z = Math.floor(me.z);
    if (x >= 0 && x < SX && z >= 0 && z < SZ) return null;
    for (var r = 0; r <= 12; r++) {
      for (var dz = -r; dz <= r; dz++) for (var dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        var cx = x + dx, cz = z + dz, top = -1, y;
        for (y = SY - 1; y >= 0; y--) { var t = get(cx, y, cz); if (t && t !== 10) { top = y; break } }
        if (top < 1 || top > SY - 5) continue;
        if (get(cx, top + 1, cz) === 0 && get(cx, top + 2, cz) === 0) return [cx + 0.5, top + 1, cz + 0.5];
      }
    }
    return null;
  }

  /* ---------------- arranque ---------------- */
  function arranca() {
    var w = W.__w;
    if (!w || !w.me || !w.world) { setTimeout(arranca, 400); return }
    mundo = w.WORLD || '';
    if (mundo === 'plano') modo = 'plano';
    else if (mundo === 'islas') modo = 'islas';
    else if (W.MUNDOS && W.MUNDOS.gen && W.MUNDOS.gen[mundo]) modo = 'borde';
    else modo = 'generico';
    activo = true;
    try { setInterval(anillo, 500); anillo() } catch (e) { }
  }
  function cuentaEdits() { var n = 0; for (var e of edits) n += e[1].size; return n }
  function stats() {
    return { mundo: mundo, modo: modo, activo: activo, volumenes: cache.size, generados: nGen, consultas: nGet, ediciones: cuentaEdits(), rango: LIM };
  }

  var MI = {
    get: get, set: set, remoto: remoto, hay: hay, anillo: anillo, stats: stats, reaparecer: reaparecer,
    volPara: volPara, colBase: colBase, edits: edits,
    get activo() { return activo }, get modo() { return modo }
  };
  W.__MI = MI;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca); else arranca();
  } else { arranca() }
})();
