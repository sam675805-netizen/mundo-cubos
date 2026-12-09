/*!
 * minijuegos.js - Mundo Cubos
 * Cuatro modos propios para la pantalla de Servidores:
 *   Laberinto de mobs, Busqueda del tesoro, SkyBlock y One Block.
 *
 * No toca el juego. Se monta sobre un contenedor y usa el api que le pasa el juego.
 *
 *   CUBOS_MINIJUEGOS.montar(contenedor, api)  ->  { abrir(id), salir(), estado() }
 *   CUBOS_MINIJUEGOS.modos                    ->  lista de los cuatro modos
 *
 * api (ponerBloque y jugador son los unicos imprescindibles):
 *   ponerBloque(x,y,z,tipo)
 *   getBloque(x,y,z) -> tipo          (One Block y el tesoro lo necesitan)
 *   ponerVarios(lista)                opcional, [{x,y,z,t}] de golpe; mucho mas rapido
 *   limpiarRegion(x0,y0,z0,x1,y1,z1)  opcional, deja el terreno limpio al salir
 *   jugador() -> {x,y,z}
 *   teletransportar(x,y,z)
 *   darObjeto(tipo,cantidad)          opcional, premios
 *   aviso(texto)                      opcional, el showTip del juego
 *   ponerMob(kind,x,y,z,opts)         opcional, mobs del laberinto (zombi y arana por defecto)
 *   soloAnimales: true                opcional, cambia los mobs por animales tranquilos
 *   dificultad() -> numero            opcional, 0 = pacifica (ahi el laberinto usa animales)
 *
 * Tipos de bloque: los ids del juego (1 pasto, 2 tierra, 3 piedra, 4 tronco, 5 hojas,
 * 6 arena, 11 tablones, 12 adoquin, 13 lampara, 15 cofre, 19 ladrillo piedra, 20 marmol,
 * 21 hormigon, 24 oro, 26 neon, 27 antorcha, 28 linterna, 29 piedra luminosa, 30 puerta).
 */
(function () {
  'use strict';

  var T = {
    pasto: 1, tierra: 2, piedra: 3, tronco: 4, hojas: 5, arena: 6,
    tablones: 11, adoquin: 12, lampara: 13, nieve: 14, cofre: 15,
    ladrilloPiedra: 19, marmol: 20, hormigon: 21, oro: 24, neon: 26,
    antorcha: 27, linterna: 28, piedraLuminosa: 29, puerta: 30
  };

  var COLOR = {
    1: '#6ab04c', 2: '#8b5a2b', 3: '#8d8d8d', 4: '#6b4a2a', 5: '#3f8f3f',
    6: '#e0cf9a', 11: '#b98d4f', 12: '#7d7d7d', 13: '#ffe9a8', 14: '#eef4f8',
    15: '#c9a227', 19: '#767676', 20: '#e8e8e8', 21: '#9a9a9a', 24: '#f2c744',
    26: '#7ef0ff', 27: '#ffb347', 28: '#ffe08a', 29: '#fff3a0', 30: '#a8703c'
  };

  var BASE_Y = 38;   // las arenas van flotando arriba del terreno para no chocar con nada

  // ---------------------------------------------------------------- utilidades
  function azar(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function reloj(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(s / 60) + ':' + dos(s % 60);
  }
  function caja(l, x0, y0, z0, x1, y1, z1, t) {
    for (var y = y0; y <= y1; y++)
      for (var z = z0; z <= z1; z++)
        for (var x = x0; x <= x1; x++) l.push({ x: x, y: y, z: z, t: t });
  }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }

  var CSS = [
    '.mcj{position:absolute;inset:0;display:flex;flex-direction:column;background:#101418;color:#fff;',
    'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;overflow:hidden;z-index:30}',
    '.mcj *{box-sizing:border-box}',
    '.mcj-cab{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#1d242c;border-bottom:3px solid #373737;flex:0 0 auto}',
    '.mcj-cab b{font-size:16px}',
    '.mcj-vol{border:0;background:#373737;color:#fff;font:800 15px system-ui;padding:8px 12px;border-radius:8px;touch-action:manipulation}',
    '.mcj-cuerpo{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:10px 12px 18px;touch-action:pan-y;display:flex;flex-direction:column;min-height:0}',
    '.mcj-intro{font-size:13px;line-height:1.45;color:#cfd8e3;margin:0 0 10px}',
    '.mcj-lista{display:grid;grid-template-columns:1fr;gap:10px}',
    '.mcj-modo{display:flex;gap:10px;align-items:center;text-align:left;width:100%;border:3px solid #373737;border-radius:10px;',
    'background:#2a333d;color:#fff;padding:10px;font:inherit;touch-action:manipulation}',
    '.mcj-modo:active{background:#37424e}',
    '.mcj-ico{flex:0 0 46px;height:46px;border-radius:8px;position:relative;overflow:hidden;background:#111820;border:2px solid #3a4650}',
    '.mcj-ico.lab{background:#243440}',
    '.mcj-ico.lab:before{content:"";position:absolute;inset:6px;background:repeating-linear-gradient(90deg,#9fb0c0 0 2px,transparent 2px 9px),repeating-linear-gradient(0deg,#9fb0c0 0 2px,transparent 2px 9px)}',
    '.mcj-ico.tes:after{content:"";position:absolute;left:13px;top:13px;width:18px;height:18px;background:#f2c744;transform:rotate(45deg);box-shadow:0 0 0 3px #8a6a12 inset}',
    '.mcj-ico.sky{background:linear-gradient(#79b8ff 0 52%,#6ab04c 52% 100%)}',
    '.mcj-ico.sky:after{content:"";position:absolute;left:21px;top:14px;width:5px;height:18px;background:#6b4a2a}',
    '.mcj-ico.one:after{content:"";position:absolute;left:15px;top:15px;width:16px;height:16px;background:#8b5a2b;box-shadow:inset -3px -3px 0 #6b4a2a}',
    '.mcj-mtxt{flex:1 1 auto;min-width:0}',
    '.mcj-mtxt b{display:block;font-size:15px;margin-bottom:2px}',
    '.mcj-mtxt span{display:block;font-size:12px;color:#a9b6c4;line-height:1.35}',
    '.mcj-dif{font-size:11px;font-weight:800;padding:2px 7px;border-radius:8px;background:#3f5a3f;color:#dff5df}',
    '.mcj-hud{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}',
    '.mcj-chip{background:#1d242c;border:2px solid #373737;border-radius:8px;padding:4px 9px;font:800 13px system-ui}',
    '.mcj-chip i{font-style:normal;color:#9fb0c0;font-weight:700;margin-right:5px}',
    '.mcj-cv{width:100%;flex:1 1 auto;min-height:200px;display:block;border:3px solid #373737;border-radius:10px;background:#0b1016;image-rendering:pixelated}',
    '.mcj-nota{font-size:12px;color:#ffd479;margin:8px 0 0;line-height:1.4}',
    '.mcj-pie{flex:0 0 auto;display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#1d242c;border-top:3px solid #373737}',
    '.mcj-btn{flex:1 1 auto;border:0;border-radius:10px;padding:14px;font:900 16px system-ui;color:#fff;background:#2d7a2d;touch-action:manipulation}',
    '.mcj-btn.alt{background:#4a4a4a;flex:0 0 38%}',
    '.mcj-btn:disabled{opacity:.45}',
    '.mcj-fin{background:#22303c;border:3px solid #3f5a3f;border-radius:10px;padding:12px;margin-top:10px;font-size:14px;line-height:1.45}',
    '.mcj-fin b{display:block;font-size:18px;margin-bottom:4px}',
    '.mcj-prog{height:8px;background:#111820;border-radius:5px;overflow:hidden;margin-top:8px}',
    '.mcj-prog>i{display:block;height:100%;width:0;background:#4caf50;transition:width .15s}'
  ].join('');

  function inyectarCss() {
    if (document.getElementById('mcj-css')) return;
    var s = document.createElement('style');
    s.id = 'mcj-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // ---------------------------------------------------------------- preview
  // Dibujo isometrico de la arena: solo la cara de arriba de cada columna.
  function dibujar(cv, nivel, jug) {
    var topes = new Map(), k;
    for (var i = 0; i < nivel.bloques.length; i++) {
      var b = nivel.bloques[i];
      if (!b.t) continue;
      k = b.x + ',' + b.z;
      var prev = topes.get(k);
      if (!prev || b.y > prev.y) topes.set(k, b);
    }
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = cv.clientWidth || 320, H = cv.clientHeight || 200;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    var g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);

    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    var proj = function (x, y, z) {
      return { x: (x - z) * 0.87, y: (x + z) * 0.5 - y * 1.0 };
    };
    topes.forEach(function (b) {
      var p = proj(b.x, b.y, b.z);
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
    });
    if (minX > maxX) return;
    var esc = Math.min((W - 16) / Math.max(1, maxX - minX), (H - 16) / Math.max(1, maxY - minY));
    esc = Math.min(esc, 34);
    var ox = (W - (maxX - minX) * esc) / 2 - minX * esc;
    var oy = (H - (maxY - minY) * esc) / 2 - minY * esc;

    var puntos = [];
    topes.forEach(function (b, key) {
      var p = proj(b.x, b.y, b.z);
      puntos.push({ sx: p.x * esc + ox, sy: p.y * esc + oy, z: b.z, x: b.x, t: b.t, key: key });
    });
    puntos.sort(function (a, b) { return (a.x + a.z) - (b.x + b.z); });
    var w = Math.max(3, 7 * esc / 10), h = w * 0.55;
    for (var j = 0; j < puntos.length; j++) {
      var q = puntos[j];
      g.fillStyle = COLOR[q.t] || '#9aa';
      g.beginPath();
      g.moveTo(q.sx, q.sy - h);
      g.lineTo(q.sx + w, q.sy);
      g.lineTo(q.sx, q.sy + h);
      g.lineTo(q.sx - w, q.sy);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(0,0,0,.22)';
      g.lineWidth = 1;
      g.stroke();
    }
    if (jug) {
      var pj = proj(jug.x, jug.y - 1, jug.z);
      g.fillStyle = '#fff';
      g.strokeStyle = '#000';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(pj.x * esc + ox, pj.y * esc + oy, Math.max(3, Math.min(8, w * 0.45)), 0, 6.2832);
      g.fill(); g.stroke();
    }
  }

  // ---------------------------------------------------------------- modos
  // Cada modo devuelve: bloques, inicio, objetivo, hud(est), revisar(jug, est)
  // y las piezas del api que le faltan.

  function modoLaberinto(api) {
    // Escala de Sam: pasillo de 3 de ancho, muro de 1, techo a 6, puertas de 2x3.
    var CEL = 3, MURO = 1, PASO = CEL + MURO, GC = 7;
    var W = MURO + GC * PASO;                        // 29 bloques de lado
    var x0 = 150, z0 = 150, y = BASE_Y;
    var ALTO = 6, TECHO = y + ALTO + 1;
    var r = azar(20261209);
    var esMuro = [], i, j, ox, oz, gx, gz, dy;
    for (i = 0; i < W; i++) esMuro.push(new Array(W).fill(true));
    for (i = 0; i < GC; i++) for (j = 0; j < GC; j++)
      for (ox = 0; ox < CEL; ox++) for (oz = 0; oz < CEL; oz++)
        esMuro[1 + i * PASO + ox][1 + j * PASO + oz] = false;
    var visto = [], pila = [[0, 0]], aristas = [];
    for (i = 0; i < GC; i++) visto.push(new Array(GC).fill(false));
    visto[0][0] = true;
    while (pila.length) {
      var c = pila[pila.length - 1], vec = [];
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = c[0] + d[0], nz = c[1] + d[1];
        if (nx >= 0 && nz >= 0 && nx < GC && nz < GC && !visto[nx][nz]) vec.push([nx, nz]);
      });
      if (!vec.length) { pila.pop(); continue; }
      var e = vec[Math.floor(r() * vec.length)];
      aristas.push([c[0], c[1], e[0], e[1]]);
      visto[e[0]][e[1]] = true; pila.push(e);
    }
    // la pared entre celdas conectadas se abre completa: pasillo de 3
    aristas.forEach(function (a) {
      var i1 = a[0], j1 = a[1], i2 = a[2], j2 = a[3], wx, wz, k;
      if (i2 !== i1) {
        wx = 1 + Math.min(i1, i2) * PASO + CEL;
        for (k = 0; k < CEL; k++) esMuro[wx][1 + (i2 > i1 ? j1 : j2) * PASO + k] = false;
      } else {
        wz = 1 + Math.min(j1, j2) * PASO + CEL;
        for (k = 0; k < CEL; k++) esMuro[1 + (j2 > j1 ? i1 : i2) * PASO + k][wz] = false;
      }
    });
    var bloques = [];
    for (gx = 0; gx < W; gx++) for (gz = 0; gz < W; gz++) {
      var X = x0 + gx, Z = z0 + gz;
      bloques.push({ x: X, y: y, z: Z, t: T.adoquin });
      bloques.push({ x: X, y: TECHO, z: Z, t: T.piedra });
      if (esMuro[gx][gz]) for (dy = 1; dy <= ALTO; dy++) {
        var puerta = dy <= 3 && ((gx === 0 && (gz === 1 || gz === 2)) ||
          (gx === W - 1 && (gz === W - 3 || gz === W - 2)));
        if (!puerta) bloques.push({ x: X, y: y + dy, z: Z, t: T.marmol });
      }
    }
    for (i = 0; i < GC; i++) for (j = 0; j < GC; j++)
      bloques.push({ x: x0 + 2 + i * PASO, y: TECHO, z: z0 + 2 + j * PASO, t: T.lampara });
    for (ox = -3; ox <= -1; ox++) for (oz = 0; oz <= 3; oz++)
      bloques.push({ x: x0 + ox, y: y, z: z0 + oz, t: T.adoquin });
    for (ox = W; ox <= W + 2; ox++) for (oz = W - 4; oz <= W - 1; oz++)
      bloques.push({ x: x0 + ox, y: y, z: z0 + oz, t: T.adoquin });
    bloques.push({ x: x0 + W + 1, y: y + 1, z: z0 + W - 3, t: T.antorcha });

    var ini = { x: x0 - 2 + 0.5, y: y + 1, z: z0 + 1.5 };
    var salida = { x: x0 + W + 1.5, y: y + 1, z: z0 + W - 2.5 };

    var grado = {};
    aristas.forEach(function (a) {
      var k1 = a[0] + ',' + a[1], k2 = a[2] + ',' + a[3];
      grado[k1] = (grado[k1] || 0) + 1; grado[k2] = (grado[k2] || 0) + 1;
    });
    var pacifico = api.dificultad && api.dificultad() === 0;
    var KIND = (api.soloAnimales || pacifico) ? ['cow', 'sheep', 'pig', 'villager'] : ['zombie', 'spider'];
    var muelles = [];
    for (i = 0; i < GC; i++) for (j = 0; j < GC; j++)
      if (!(i === 0 && j === 0) && (grado[i + ',' + j] || 0) === 1) muelles.push([i, j]);
    var mobs = [];
    for (var m = 0; m < 6 && m < muelles.length; m++)
      mobs.push({ x: x0 + 2.5 + muelles[m][0] * PASO, y: y + 1, z: z0 + 2.5 + muelles[m][1] * PASO,
        kind: KIND[m % KIND.length] });

    var est = { ganado: false, perdido: false, t: 0, jug: ini };
    return {
      id: 'laberinto',
      bloques: bloques, inicio: ini, salida: salida,
      objetivo: 'Cruza el laberinto y sal por la puerta iluminada',
      mobs: mobs,
      falta: [].concat(api.ponerMob ? [] : ['mobs (el juego no dio ponerMob: el laberinto queda vacio)']),
      hud: function () {
        return [{ k: 'Salida', v: Math.round(dist(est.jug || ini, salida)) + ' m' },
          { k: 'Mobs', v: mobs.length },
          { k: 'Tiempo', v: reloj(est.t) + ' / 6:00' }];
      },
      progreso: function () { return Math.min(1, est.t / 360000); },
      revisar: function (jug, dt) {
        est.jug = jug; est.t += (dt || 0);
        if (est.ganado || est.perdido) return null;
        if (jug.x > x0 + W + 0.2 && jug.z > z0 + W - 4.5 && jug.z < z0 + W - 0.4) {
          est.ganado = true;
          return { tipo: 'fin', texto: 'Saliste del laberinto' };
        }
        if (api.vidaJugador && api.vidaJugador() <= 0) {
          est.perdido = true;
          return { tipo: 'perder', texto: 'Te tumbaron los mobs' };
        }
        if (est.t >= 360000) { est.perdido = true; return { tipo: 'perder', texto: 'Se acabaron los 6 minutos' }; }
        return null;
      }
    };
  }

  function modoTesoro(api) {
    var L = 25, x0 = 200, z0 = 150, y = BASE_Y;
    var r = azar(77031);
    var bloques = [];
    caja(bloques, x0, y, z0, x0 + L - 1, y, z0 + L - 1, T.pasto);
    caja(bloques, x0, y - 1, z0, x0 + L - 1, y - 1, z0 + L - 1, T.tierra);
    // cerco de piedra con una puerta de 2x3 al sur
    for (var ex = 0; ex < L; ex++) for (var ez = 0; ez < L; ez++) {
      if (ex !== 0 && ez !== 0 && ex !== L - 1 && ez !== L - 1) continue;
      for (var ey = 1; ey <= 4; ey++) {
        var esPuerta = ez === 0 && ey <= 3 && (ex === 1 || ex === 2);
        if (!esPuerta) bloques.push({ x: x0 + ex, y: y + ey, z: z0 + ez, t: T.ladrilloPiedra });
      }
    }
    // decorado para esconder: arbolitos, rocas y un par de muros
    var ocupado = {};
    function libre(cx, cz, d) {
      for (var a = -d; a <= d; a++) for (var b = -d; b <= d; b++)
        if (ocupado[(cx + a) + ',' + (cz + b)]) return false;
      return true;
    }
    function marcar(cx, cz, d) {
      for (var a = -d; a <= d; a++) for (var b = -d; b <= d; b++) ocupado[(cx + a) + ',' + (cz + b)] = 1;
    }
    marcar(x0 + 1, z0 + 1, 1); marcar(x0 + L - 2, z0 + L - 2, 1);
    var adornos = 0, guard = 0;
    while (adornos < 14 && guard++ < 400) {
      var cx = x0 + 2 + Math.floor(r() * (L - 4)), cz = z0 + 2 + Math.floor(r() * (L - 4));
      if (!libre(cx, cz, 2)) continue;
      marcar(cx, cz, 2); adornos++;
      var tipo = r();
      if (tipo < 0.45) { // arbol
        bloques.push({ x: cx, y: y + 1, z: cz, t: T.tronco }, { x: cx, y: y + 2, z: cz, t: T.tronco },
          { x: cx, y: y + 3, z: cz, t: T.hojas }, { x: cx + 1, y: y + 3, z: cz, t: T.hojas },
          { x: cx - 1, y: y + 3, z: cz, t: T.hojas }, { x: cx, y: y + 3, z: cz + 1, t: T.hojas },
          { x: cx, y: y + 3, z: cz - 1, t: T.hojas }, { x: cx, y: y + 4, z: cz, t: T.hojas });
      } else if (tipo < 0.75) { // rocas
        bloques.push({ x: cx, y: y + 1, z: cz, t: T.piedra }, { x: cx + 1, y: y + 1, z: cz, t: T.adoquin },
          { x: cx, y: y + 2, z: cz, t: T.piedra });
      } else { // murete
        caja(bloques, cx, y + 1, cz, cx + 1, y + 2, cz, T.ladrilloPiedra);
      }
    }
    var cofres = [], intentos = 0;
    while (cofres.length < 6 && intentos++ < 600) {
      var tx = x0 + 2 + Math.floor(r() * (L - 4)), tz = z0 + 2 + Math.floor(r() * (L - 4));
      if (!libre(tx, tz, 0)) continue;
      var dup = cofres.some(function (c) { return Math.abs(c.x - tx) < 5 && Math.abs(c.z - tz) < 5; });
      if (dup) continue;
      marcar(tx, tz, 0);
      cofres.push({ x: tx, y: y + 1, z: tz, visto: false });
      bloques.push({ x: tx, y: y + 1, z: tz, t: T.cofre });
    }
    var est = { encontrados: 0, pistas: 3, ganado: false, perdido: false, t: 0, jug: { x: x0 + 1, y: y + 1, z: z0 + 1 } };
    return {
      id: 'tesoro',
      bloques: bloques, inicio: { x: x0 + 1, y: y + 1, z: z0 + 1 },
      objetivo: 'Encuentra los 6 cofres escondidos en la isla antes de 4 minutos',
      falta: [].concat(api.getBloque ? [] : ['quitar el cofre del mapa (el juego no dio getBloque)']),
      hud: function () {
        return [{ k: 'Cofres', v: est.encontrados + '/6' }, { k: 'Pistas', v: est.pistas },
          { k: 'Queda', v: reloj(Math.max(0, 240000 - est.t)) }];
      },
      progreso: function () { return est.encontrados / 6; },
      revisar: function (jug, dt) {
        est.jug = jug; est.t += (dt || 0);
        if (est.ganado || est.perdido) return null;
        if (est.t >= 240000) { est.perdido = true; return { tipo: 'perder', texto: 'Se acabó el tiempo: ' + est.encontrados + ' de 6 cofres' }; }
        for (var i = 0; i < cofres.length; i++) {
          var c = cofres[i];
          if (c.visto) continue;
          if (Math.abs(jug.y - c.y) < 3 && dist(jug, c) < 1.7) {
            c.visto = true; est.encontrados++;
            if (api.ponerBloque) api.ponerBloque(c.x, c.y, c.z, 0);
            if (api.darObjeto) api.darObjeto(T.oro, 1);
            if (api.aviso) api.aviso('Cofre ' + est.encontrados + ' de 6');
            if (est.encontrados === 6) { est.ganado = true; return { tipo: 'fin', texto: 'Encontraste los 6 cofres' }; }
            return { tipo: 'aviso', texto: 'Cofre ' + est.encontrados + ' de 6' };
          }
        }
        return null;
      },
      pista: function () {
        if (est.pistas <= 0 || !est.jug) return null;
        var mejor = null;
        cofres.forEach(function (c) {
          if (c.visto) return;
          var d = dist(est.jug, c);
          if (!mejor || d < mejor.d) mejor = { d: d, c: c };
        });
        if (!mejor) return null;
        est.pistas--;
        var dx = mejor.c.x - est.jug.x, dz = mejor.c.z - est.jug.z;
        var rumbo = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'al este' : 'al oeste') : (dz > 0 ? 'al sur' : 'al norte');
        return 'Cofre mas cercano a ' + Math.round(mejor.d) + ' bloques ' + rumbo;
      }
    };
  }

  function modoSkyBlock(api) {
    var x0 = 240, z0 = 150, y = BASE_Y, L = 9;
    var bloques = [];
    caja(bloques, x0, y, z0, x0 + L - 1, y, z0 + L - 1, T.pasto);
    caja(bloques, x0, y - 1, z0, x0 + L - 1, y - 1, z0 + L - 1, T.tierra);
    caja(bloques, x0, y - 2, z0, x0 + L - 1, y - 2, z0 + L - 1, T.tierra);
    // arbol
    var tx = x0 + 6, tz = z0 + 2;
    bloques.push({ x: tx, y: y + 1, z: tz, t: T.tronco }, { x: tx, y: y + 2, z: tz, t: T.tronco },
      { x: tx, y: y + 3, z: tz, t: T.tronco });
    caja(bloques, tx - 2, y + 4, tz - 2, tx + 2, y + 4, tz + 2, T.hojas);
    caja(bloques, tx - 1, y + 5, tz - 1, tx + 1, y + 5, tz + 1, T.hojas);
    bloques.push({ x: tx, y: y + 6, z: tz, t: T.hojas });
    // cofre con lo basico y un par de lamparas de adorno
    bloques.push({ x: x0 + 2, y: y + 1, z: z0 + 6, t: T.cofre });
    bloques.push({ x: x0 + 1, y: y + 1, z: z0 + 1, t: T.linterna });
    bloques.push({ x: x0 + L - 2, y: y + 1, z: z0 + 1, t: T.linterna });

    var inicio = { x: x0 + 4.5, y: y + 1, z: z0 + 4.5 };
    var est = { caidas: 0, ganado: false, perdido: false, t: 0, meta: 180000 };
    var premios = [[T.tablones, 16], [T.tierra, 8], [T.arena, 6], [T.antorcha, 4]];
    return {
      id: 'skyblock',
      bloques: bloques, inicio: inicio,
      objetivo: 'Aguanta 3 minutos en tu isla sin caerte',
      falta: [],
      empezar: function () {
        if (!api.darObjeto) return;
        premios.forEach(function (p) { api.darObjeto(p[0], p[1]); });
        if (api.aviso) api.aviso('Te dieron tablones, tierra, arena y antorchas');
      },
      hud: function () {
        return [{ k: 'Aguante', v: reloj(est.t) + ' / 3:00' }, { k: 'Caidas', v: est.caidas }];
      },
      progreso: function () { return est.t / est.meta; },
      revisar: function (jug, dt) {
        if (est.ganado || est.perdido) return null;
        est.t += dt;
        if (jug.y < y - 6) {
          est.caidas++;
          if (est.caidas >= 3) { est.perdido = true; return { tipo: 'perder', texto: 'Te caíste 3 veces' }; }
          if (api.teletransportar) api.teletransportar(inicio.x, inicio.y, inicio.z);
          if (api.aviso) api.aviso('Te caíste: te quedan ' + (3 - est.caidas));
          return { tipo: 'aviso', texto: 'Caíste (' + est.caidas + ' de 3)' };
        }
        if (est.t >= est.meta) { est.ganado = true; return { tipo: 'fin', texto: 'Aguantaste los 3 minutos' }; }
        return null;
      }
    };
  }

  function modoOneBlock(api) {
    var x0 = 262, z0 = 150, y = BASE_Y;
    var cx = x0 + 1, cz = z0 + 1, cy = y + 1;
    var bloques = [];
    caja(bloques, x0, y, z0, x0 + 2, y, z0 + 2, T.pasto);
    bloques.push({ x: cx, y: cy, z: cz, t: T.pasto });

    var fases = [
      { t: T.pasto, n: 10, loot: [T.tierra, 2], nombre: 'Pasto' },
      { t: T.tierra, n: 10, loot: [T.piedra, 1], nombre: 'Tierra' },
      { t: T.piedra, n: 10, loot: [T.tablones, 2], nombre: 'Piedra' },
      { t: T.adoquin, n: 8, loot: [T.ladrilloPiedra, 1], nombre: 'Adoquin' },
      { t: T.ladrilloPiedra, n: 8, loot: [T.marmol, 1], nombre: 'Ladrillo de piedra' },
      { t: T.marmol, n: 6, loot: [T.hormigon, 1], nombre: 'Marmol' },
      { t: T.hormigon, n: 5, loot: [T.oro, 1], nombre: 'Hormigon' },
      { t: T.oro, n: 4, loot: [T.piedraLuminosa, 1], nombre: 'Oro' }
    ];
    var est = { fase: 0, dentro: 0, roto: 0, ganado: false, perdido: false, espera: 0, jug: { x: cx, y: cy, z: cz } };
    var total = fases.reduce(function (a, f) { return a + f.n; }, 0);

    function ponerSiguiente() {
      var f = fases[Math.min(est.fase, fases.length - 1)];
      if (api.ponerBloque) api.ponerBloque(cx, cy, cz, f.t);
    }
    return {
      id: 'oneblock',
      bloques: bloques, inicio: { x: x0 + 0.5, y: y + 1, z: z0 + 2.5 },
      objetivo: 'Rompe el bloque ' + total + ' veces y sube de material',
      falta: [].concat(api.getBloque ? [] : ['detectar cuando rompes (el juego no dio getBloque: usa el boton Rompi)']),
      hud: function () {
        var f = fases[Math.min(est.fase, fases.length - 1)];
        return [{ k: 'Bloques', v: est.roto + '/' + total }, { k: 'Material', v: f.nombre }];
      },
      progreso: function () { return est.roto / total; },
      empezar: function () { ponerSiguiente(); },
      revisar: function (jug, dt) {
        est.jug = jug;
        if (est.ganado || est.perdido) return null;
        if (jug.y < y - 6) {
          est.perdido = true;
          return { tipo: 'perder', texto: 'Te caíste de la isla' };
        }
        if (est.espera > 0) { est.espera -= dt; if (est.espera <= 0) ponerSiguiente(); return null; }
        if (!api.getBloque) return null;
        var hay = api.getBloque(cx, cy, cz);
        if (hay) return null;
        return this.romper();
      },
      romper: function () {
        var f = fases[Math.min(est.fase, fases.length - 1)];
        est.roto++; est.dentro++;
        if (api.darObjeto && f.loot) api.darObjeto(f.loot[0], f.loot[1]);
        if (est.dentro >= f.n && est.fase < fases.length - 1) {
          est.fase++; est.dentro = 0;
          if (api.aviso) api.aviso('Nuevo material: ' + fases[est.fase].nombre);
        }
        if (est.roto >= total) { est.ganado = true; return { tipo: 'fin', texto: 'Terminaste los ' + total + ' bloques' }; }
        est.espera = 350;
        return { tipo: 'aviso', texto: 'Bloque ' + est.roto + ' de ' + total };
      }
    };
  }

  var MODOS = [
    { id: 'laberinto', nombre: 'Laberinto de mobs', emoji: '🌀', dif: 'Normal', crear: modoLaberinto,
      corto: 'Un laberinto con zombis y aranas. Busca la salida iluminada.' },
    { id: 'tesoro', nombre: 'Busqueda del tesoro', emoji: '💰', dif: 'Normal', crear: modoTesoro,
      corto: 'Una isla con 6 cofres escondidos. Tienes 3 pistas.' },
    { id: 'skyblock', nombre: 'SkyBlock', emoji: '☁️', dif: 'Dificil', crear: modoSkyBlock,
      corto: 'Una isla flotante con un arbol. No te caigas.' },
    { id: 'oneblock', nombre: 'One Block', emoji: '🧱', dif: 'Normal', crear: modoOneBlock,
      corto: 'Un solo bloque en el cielo. Rompelo y cambia de material.' }
  ];

  // ---------------------------------------------------------------- montar
  function montar(contenedor, api) {
    if (!contenedor) throw new Error('minijuegos: falta el contenedor');
    api = api || {};
    inyectarCss();

    var raiz = el('div', 'mcj');
    contenedor.appendChild(raiz);
    var vista = 'lista', modo = null, nivel = null, jugando = false;
    var t0 = 0, relojMs = 0, timer = null, cv = null, hudBox = null, finBox = null, progresoBar = null, volverA = null;
    var colocando = false;

    function limpiar() {
      if (timer) { clearInterval(timer); timer = null; }
      jugando = false; colocando = false;
      raiz.innerHTML = '';
    }

    function marco(titulo, volver) {
      var cab = el('div', 'mcj-cab');
      if (volver) {
        var b = el('button', 'mcj-vol', '←');
        b.setAttribute('aria-label', 'Volver');
        b.addEventListener('click', volver);
        cab.appendChild(b);
      }
      cab.appendChild(el('b', null, titulo));
      var cuerpo = el('div', 'mcj-cuerpo');
      var pie = el('div', 'mcj-pie');
      raiz.appendChild(cab); raiz.appendChild(cuerpo); raiz.appendChild(pie);
      return { cuerpo: cuerpo, pie: pie };
    }

    function pintarLista() {
      limpiar(); vista = 'lista'; modo = null; nivel = null;
      var m = marco('Minijuegos', null);
      m.cuerpo.appendChild(el('p', 'mcj-intro',
        'Modos propios de Mundo Cubos. Corren aqui dentro, sin cuenta, sin internet y sin dinero real. Elige uno.'));
      var lista = el('div', 'mcj-lista');
      MODOS.forEach(function (md) {
        var b = el('button', 'mcj-modo');
        var ic = el('div', 'mcj-ico ' + ({ laberinto: 'lab', tesoro: 'tes', skyblock: 'sky', oneblock: 'one' }[md.id] || 'lab'));
        b.appendChild(ic);
        var txt = el('div', 'mcj-mtxt');
        txt.appendChild(el('b', null, md.nombre));
        txt.appendChild(el('span', null, md.corto));
        b.appendChild(txt);
        b.appendChild(el('div', 'mcj-dif', md.dif));
        b.addEventListener('click', function () { abrir(md.id); });
        lista.appendChild(b);
      });
      m.cuerpo.appendChild(lista);
      m.pie.style.display = 'none';
    }

    function abrir(id) {
      var md = null;
      MODOS.forEach(function (x) { if (x.id === id) md = x; });
      if (!md) return false;
      limpiar(); vista = 'modo'; modo = md; nivel = null; relojMs = 0;
      var m = marco(md.nombre, pintarLista);
      m.cuerpo.appendChild(el('p', 'mcj-intro', nivel ? '' : md.corto));

      hudBox = el('div', 'mcj-hud');
      m.cuerpo.appendChild(hudBox);

      cv = el('canvas', 'mcj-cv');
      m.cuerpo.appendChild(cv);

      var obj = el('div', 'mcj-intro');
      obj.style.marginTop = '10px';
      obj.textContent = 'Objetivo: ' + (nivel && nivel.objetivo ? nivel.objetivo :
        md.id === 'skyblock' ? 'Aguanta 3 minutos en tu isla sin caerte: con 3 caídas pierdes' :
          md.id === 'oneblock' ? 'Rompe el bloque 61 veces y sube de material: si te caes, pierdes' :
            md.id === 'laberinto' ? 'Cruza el laberinto y sal por la puerta iluminada: 6 minutos' :
              'Encuentra los 6 cofres escondidos en la isla antes de 4 minutos');
      m.cuerpo.appendChild(obj);

      progresoBar = el('div', 'mcj-prog');
      progresoBar.appendChild(el('i'));
      m.cuerpo.appendChild(progresoBar);

      finBox = el('div', 'mcj-fin');
      finBox.style.display = 'none';
      m.cuerpo.appendChild(finBox);

      var nota = el('p', 'mcj-nota');
      nota.style.display = 'none';
      m.cuerpo.appendChild(nota);

      var btnJugar = el('button', 'mcj-btn', 'Jugar');
      var btnAlt = el('button', 'mcj-btn alt', 'Salir');
      btnAlt.addEventListener('click', function () { cerrarModo(); pintarLista(); });
      btnJugar.addEventListener('click', function () { empezar(md, btnJugar, nota); });
      m.pie.appendChild(btnAlt);
      m.pie.appendChild(btnJugar);
      m.pie.dataset.btn = 'jugar';

      if (md.id === 'oneblock') {
        var br = el('button', 'mcj-btn alt', 'Rompi');
        br.style.flex = '0 0 24%';
        br.style.display = 'none';
        br.addEventListener('click', function () {
          if (nivel && nivel.romper && !colocando) {
            var ev = nivel.romper();
            if (ev && ev.texto && api.aviso) api.aviso(ev.texto);
            pintarHud();
          }
        });
        m.pie.insertBefore(br, btnJugar);
        m.pie.dataset.rompi = '1';
        abrir._rompi = br;
      } else { abrir._rompi = null; }

      // pista del tesoro
      if (md.id === 'tesoro') {
        var bp = el('button', 'mcj-btn alt', 'Pista');
        bp.style.flex = '0 0 26%';
        bp.addEventListener('click', function () {
          if (!nivel || !nivel.pista) return;
          var t = nivel.pista();
          if (t) { if (api.aviso) api.aviso(t); nota.style.display = 'block'; nota.textContent = t; }
          else { nota.style.display = 'block'; nota.textContent = 'No te quedan pistas'; }
          pintarHud();
        });
        m.pie.insertBefore(bp, btnJugar);
      }
      dibujar(cv, { bloques: [] }, null);
      pintarHud();
      return true;
    }

    function pintarHud() {
      if (!hudBox) return;
      hudBox.innerHTML = '';
      var chips = [{ k: 'Tiempo', v: reloj(relojMs) }];
      if (nivel && nivel.hud) chips = chips.concat(nivel.hud());
      chips.forEach(function (c) {
        var d = el('div', 'mcj-chip');
        d.appendChild(el('i', null, c.k));
        d.appendChild(document.createTextNode(String(c.v)));
        hudBox.appendChild(d);
      });
      if (progresoBar && nivel && nivel.progreso) {
        progresoBar.firstChild.style.width = Math.round(Math.max(0, Math.min(1, nivel.progreso())) * 100) + '%';
      }
    }

    function colocar(bloques, cb) {
      colocando = true;
      var i = 0, total = bloques.length;
      if (api.ponerVarios) {
        var paso = 500;
        (function tanda() {
          if (!colocando) return;
          api.ponerVarios(bloques.slice(i, i + paso));
          i += paso;
          if (finBox && finBox.style.display === 'none') {
            finBox.style.display = 'block';
            finBox.innerHTML = '<b>Preparando la arena</b>' + Math.min(i, total) + ' de ' + total + ' bloques';
          }
          if (i < total) setTimeout(tanda, 16); else cb();
        })();
        return;
      }
      var paso2 = 120;
      (function tanda() {
        if (!colocando) return;
        for (var k = 0; k < paso2 && i < total; k++, i++) {
          var b = bloques[i];
          api.ponerBloque(b.x, b.y, b.z, b.t);
        }
        if (finBox && finBox.style.display === 'none') {
          finBox.style.display = 'block';
          finBox.innerHTML = '<b>Preparando la arena</b>' + Math.min(i, total) + ' de ' + total + ' bloques';
        }
        if (i < total) setTimeout(tanda, 16); else cb();
      })();
    }

    function empezar(md, btn, nota) {
      if (colocando) return;
      if (!api.ponerBloque || !api.jugador || !api.teletransportar) {
        nota.style.display = 'block';
        nota.textContent = 'Falta conectar el juego: necesita ponerBloque, jugador y teletransportar.';
        return;
      }
      btn.disabled = true;
      if (!volverA && api.jugador) volverA = api.jugador();   // el sitio de vuelta se guarda al entrar, no al reintentar
      try { nivel = md.crear(api); } catch (e) {
        nivel = null;
        window.__mjError = (e && e.message) || String(e);
        nota.style.display = 'block';
        nota.textContent = 'No se pudo montar la arena: ' + window.__mjError;
        btn.disabled = false;
        return;
      }
      if (abrir._rompi) abrir._rompi.style.display = (!api.getBloque) ? '' : 'none';
      if (finBox) { finBox.style.display = 'none'; finBox.innerHTML = ''; }
      nota.style.display = 'none';
      relojMs = 0; pintarHud();
      if (cv) dibujar(cv, nivel, nivel.inicio);
      colocar(nivel.bloques, function () {
        colocando = false;
        if (finBox) { finBox.style.display = 'none'; finBox.innerHTML = ''; }
        if (nivel.mobs && api.ponerMob) {
          nivel.mobs.forEach(function (m) { api.ponerMob(m.kind, m.x, m.y, m.z); });
        }
        api.teletransportar(nivel.inicio.x, nivel.inicio.y, nivel.inicio.z);
        if (nivel.empezar) nivel.empezar();
        if (api.aviso) api.aviso('Minijuego: ' + md.nombre);
        jugando = true; t0 = Date.now(); btn.disabled = false;
        btn.textContent = 'Reiniciar';
        if (timer) clearInterval(timer);
        var ultimo = Date.now();
        timer = setInterval(function () {
          if (!jugando || !nivel) return;
          var ahora = Date.now(), dt = Math.min(400, ahora - ultimo);
          ultimo = ahora; relojMs = ahora - t0;
          var jug = api.jugador();
          var ev = nivel.revisar(jug, dt);
          if (ev && (ev.tipo === 'fin' || ev.tipo === 'perder')) {
            jugando = false;
            if (timer) { clearInterval(timer); timer = null; }
            finBox.style.display = 'block';
            finBox.innerHTML = '<b>' + ev.texto + '</b>' + (ev.tipo === 'fin' ? 'Ganaste' : 'Perdiste') +
              ' · tiempo ' + reloj(relojMs) +
              (nivel.hud ? ' · ' + nivel.hud().map(function (c) { return c.k + ': ' + c.v; }).join(' · ') : '');
            var bOtra = el('button', 'mcj-btn', 'Reintentar');
            var bFuera = el('button', 'mcj-btn alt', 'Salir');
            bOtra.addEventListener('click', function () { finBox.style.display = 'none'; empezar(md, btn, nota); });
            bFuera.addEventListener('click', function () { cerrarModo(); pintarLista(); });
            finBox.appendChild(bOtra); finBox.appendChild(bFuera);
            if (api.aviso) api.aviso(ev.texto);
          }
          pintarHud();
          if (cv) dibujar(cv, nivel, jug);
        }, 200);
      });
    }

    function cerrarModo() {
      if (timer) { clearInterval(timer); timer = null; }
      jugando = false; colocando = false;
      if (nivel && api.limpiarRegion) {
        var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
        nivel.bloques.forEach(function (b) {
          if (b.x < minX) minX = b.x; if (b.x > maxX) maxX = b.x;
          if (b.z < minZ) minZ = b.z; if (b.z > maxZ) maxZ = b.z;
          if (b.y < minY) minY = b.y; if (b.y > maxY) maxY = b.y;
        });
        if (minX <= maxX) api.limpiarRegion(minX - 1, minY, minZ - 1, maxX + 1, maxY + 2, maxZ + 1);
      }
      if (volverA && api.teletransportar) {
        try { api.teletransportar(volverA.x, volverA.y, volverA.z); } catch (e) {}
      }
      volverA = null;
      nivel = null;
    }

    pintarLista();

    return {
      abrir: abrir,
      salir: function () { cerrarModo(); },
      desmontar: function () { cerrarModo(); if (raiz.parentNode) raiz.parentNode.removeChild(raiz); },
      estado: function () {
        return {
          vista: vista,
          modo: modo ? modo.id : null,
          jugando: jugando,
          colocando: colocando,
          bloques: nivel ? nivel.bloques.length : 0,
          tiempo: relojMs,
          hud: nivel && nivel.hud ? nivel.hud() : [],
          terminado: !!(finBox && finBox.style.display !== 'none' && finBox.textContent.indexOf('Preparando') < 0 && finBox.textContent.length > 0),
          finTexto: finBox ? finBox.textContent : '',
          falta: nivel ? (nivel.falta || []) : []
        };
      },
      _nivel: function () { return nivel; }
    };
  }

  window.CUBOS_MINIJUEGOS = {
    version: 1,
    montar: montar,
    modos: MODOS.map(function (m) { return { id: m.id, nombre: m.nombre, corto: m.corto, dificultad: m.dif }; })
  };
})();
