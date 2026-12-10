/* Armador de mundos por frase, dentro del juego.
   Panel con un campo de texto: el jugador escribe lo que quiere y el mundo se arma con bloques
   del propio juego sobre el mundo que ya esta cargado. No borra nada: solo agrega.
   Se guarda en el telefono y se comparte por enlace (la frase va en el enlace, pesa nada).
   No usa servicios externos. Si algo no se entiende, se dice en pantalla. */
(function () {
  if (window.__armadorUI) return;
  window.__armadorUI = 1;

  var B = { DIRT: 2, STONE: 3, LOGT: 5, LEAF: 6, SAND: 7, BRICK: 8, PLANK: 12, COBBLE: 13, TORCH: 25, GLASS: 9 };

  var PALABRAS = [
    { k: 'arbol',   p: ['arbol', 'arboles', 'pino', 'pinos', 'abeto', 'abedul', 'roble'], forma: 'arbol' },
    { k: 'roca',    p: ['roca', 'rocas', 'piedra', 'piedras', 'penasco'], forma: 'roca' },
    { k: 'casa',    p: ['casa', 'casas', 'casita', 'vivienda', 'choza', 'cabana'], forma: 'casa' },
    { k: 'camino',  p: ['camino', 'senda', 'vereda', 'andador', 'calle'], forma: 'camino' },
    { k: 'cerca',   p: ['cerca', 'valla', 'cerco', 'reja'], forma: 'cerca' },
    { k: 'torre',   p: ['torre', 'castillo', 'atalaya'], forma: 'torre' },
    { k: 'mesa',    p: ['mesa', 'mesas', 'banca'], forma: 'mesa' },
    { k: 'agua',    p: ['agua', 'rio', 'lago', 'mar', 'estanque'], forma: 'agua' },
    { k: 'arena',   p: ['arena', 'playa', 'duna', 'dunas'], forma: 'arena' },
    { k: 'flor',    p: ['flor', 'flores', 'jardin'], forma: 'flor' }
  ];
  var NUM = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, unos: 3, unas: 3, varios: 3, varias: 3, muchos: 6, muchas: 6 };
  var ZONAS = [['izquierda', ['izquierda', 'izq']], ['derecha', ['derecha', 'der']], ['atras', ['atras', 'detras', 'fondo']], ['delante', ['delante', 'frente', 'adelante']], ['centro', ['centro', 'medio']], ['alrededor', ['alrededor', 'rodeando']]];

  function plano(s) {
    var t = (s || '').toString().toLowerCase();
    return t.normalize ? t.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : t;
  }
  function sing(w) { if (w.length > 4 && /es$/.test(w)) return w.slice(0, -2); if (w.length > 3 && /s$/.test(w)) return w.slice(0, -1); return w; }

  function leer(frase) {
    var r = { items: [], avisos: [] };
    var partes = plano(frase).split(/\s*(?:,|;|\by\b)\s*/).filter(Boolean);
    var usados = {};
    for (var i = 0; i < partes.length; i++) {
      var ws = partes[i].split(/\s+/).filter(Boolean);
      var n = null, zona = 'centro', hallado = null;
      for (var j = 0; j < ws.length; j++) {
        var w = ws[j];
        if (NUM[w] != null) { n = NUM[w]; continue; }
        if (/^\d+$/.test(w)) { n = parseInt(w, 10); continue; }
        var z = null;
        for (var zi = 0; zi < ZONAS.length; zi++) if (ZONAS[zi][1].indexOf(w) >= 0) { z = ZONAS[zi][0]; break; }
        if (z) { zona = z; continue; }
        if (!hallado) {
          for (var k = 0; k < PALABRAS.length; k++) {
            var P = PALABRAS[k];
            for (var q = 0; q < P.p.length; q++) if (P.p[q] === w || P.p[q] === sing(w)) { hallado = P; break; }
            if (hallado) break;
          }
        }
      }
      if (!hallado) { if (ws.length) r.avisos.push('No entendi "' + partes[i] + '".'); continue; }
      var cant = n != null ? n : 1;
      var base = usados[zona] || 0;
      for (var u = 0; u < cant; u++) r.items.push({ forma: hallado.forma, clave: hallado.k, zona: zona, i: base + u, n: cant });
      usados[zona] = base + cant;
    }
    if (!r.items.length && !r.avisos.length) r.avisos.push('Escribe que quieres, por ejemplo: tres pinos a la izquierda y una casa al centro.');
    return r;
  }

  function punto(zona, i, sep) {
    var R = 12, fila = Math.floor(i / 4), col = i % 4, off = (col - 1.5) * sep;
    if (zona === 'alrededor') { var a = (i * 2 * Math.PI) / 8; return [Math.round(Math.cos(a) * R), Math.round(Math.sin(a) * R)]; }
    if (zona === 'izquierda') return [-R - fila * sep, off];
    if (zona === 'derecha')   return [ R + fila * sep, off];
    if (zona === 'atras')     return [off, -R - fila * sep];
    if (zona === 'delante')   return [off,  R + fila * sep];
    return [off, -6 - fila * sep];
  }

  function sueldo(x, z) {
    var w = window.__w; if (!w || !w.get) return null;
    for (var y = 44; y > 1; y--) { try { if (w.get(x, y, z)) return y + 1; } catch (e) {} }
    return null;
  }

  function bloques(forma, x, z) {
    var y = sueldo(x, z); if (y == null) return [];
    var L = [];
    function b(dx, dy, dz, t) { L.push([x + dx, y + dy, z + dz, t]); }
    if (forma === 'arbol') {
      for (var i = 0; i < 5; i++) b(0, i, 0, B.LOGT);
      for (var dx = -2; dx <= 2; dx++) for (var dz = -2; dz <= 2; dz++) for (var dy = 4; dy <= 6; dy++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        if (dy === 6 && (Math.abs(dx) === 2 || Math.abs(dz) === 2)) continue;
        b(dx, dy, dz, B.LEAF);
      }
    } else if (forma === 'roca') {
      for (var a = -1; a <= 1; a++) for (var c = -1; c <= 1; c++) { b(a, 0, c, B.STONE); b(a, 1, c, B.STONE); }
      b(0, 2, 0, B.STONE);
    } else if (forma === 'casa') {
      for (var hx = -2; hx <= 2; hx++) for (var hz = -2; hz <= 2; hz++) for (var hy = 0; hy < 3; hy++) {
        var borde = (Math.abs(hx) === 2 || Math.abs(hz) === 2);
        if (hy === 2 && borde) b(hx, hy, hz, B.BRICK);
        else if (borde) { if (!(hz === 2 && hx === 0 && hy < 2)) b(hx, hy, hz, B.PLANK); }
      }
      for (var rx = -2; rx <= 2; rx++) for (var rz = -2; rz <= 2; rz++) b(rx, 3, rz, B.BRICK);
    } else if (forma === 'camino') {
      for (var s = 0; s < 8; s++) b(0, 0, s - 4, B.COBBLE);
    } else if (forma === 'cerca') {
      for (var f = -3; f <= 3; f++) { b(f, 0, 0, B.PLANK); b(f, 1, 0, B.PLANK); }
    } else if (forma === 'torre') {
      for (var tx = -1; tx <= 1; tx++) for (var tz = -1; tz <= 1; tz++) for (var ty = 0; ty < 8; ty++) b(tx, ty, tz, B.STONE);
    } else if (forma === 'mesa') {
      b(0, 0, 0, B.PLANK); b(1, 0, 0, B.PLANK); b(0, 1, 0, B.PLANK); b(1, 1, 0, B.PLANK);
    } else if (forma === 'agua') {
      for (var wx = -2; wx <= 2; wx++) for (var wz = -2; wz <= 2; wz++) b(wx, -1, wz, 11);
    } else if (forma === 'arena') {
      for (var sx = -3; sx <= 3; sx++) for (var sz = -3; sz <= 3; sz++) b(sx, 0, sz, B.SAND);
    } else if (forma === 'flor') {
      b(0, 0, 0, B.LEAF);
    }
    return L;
  }

  var cola = [], armando = false;
  function armar(items) {
    var w = window.__w;
    if (!w || !w.setBlock) { estado('El mundo todavia no esta listo. Espera a que cargue.', true); return; }
    var me = w.me || { x: 0, z: 0 };
    var ox = Math.round(me.x), oz = Math.round(me.z);
    cola = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var sep = it.forma === 'casa' ? 7 : (it.forma === 'torre' ? 5 : 4);
      var pt = punto(it.zona, it.i, sep);
      var L = bloques(it.forma, ox + pt[0], oz + pt[1]);
      for (var j = 0; j < L.length; j++) cola.push(L[j]);
    }
    if (!cola.length) { estado('No pude colocar nada aqui.', true); return; }
    if (!armando) { armando = true; paso(); }
  }
  function paso() {
    var w = window.__w, n = 0;
    while (cola.length && n < 60) {
      var b = cola.shift();
      try { w.setBlock(b[0], b[1], b[2], b[3]); } catch (e) {}
      n++;
    }
    if (cola.length) requestAnimationFrame(paso);
    else { armando = false; estado('Listo. Ya puedes caminar lo que armaste.', false); }
  }

  var panel = null, campo = null, linea = null, msg = null;
  function estado(t, mal) { if (!msg) return; msg.textContent = t; msg.style.color = mal ? '#ffb4b4' : '#bff5c0'; }

  function guardar(frase) {
    try { localStorage.setItem('mc_frase', frase); } catch (e) {}
  }
  function enlace(frase) {
    var u = new URL(location.href);
    u.searchParams.set('f', frase);
    return u.toString();
  }

  function abrir() {
    if (panel) { panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; return; }
    panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:30;width:min(92vw,420px);background:#14181cf2;border:2px solid #ffffff33;border-radius:14px;padding:12px;font:600 14px system-ui;color:#fff;box-shadow:0 10px 30px #0008';
    var t = document.createElement('div');
    t.textContent = 'Armar un mundo con una frase';
    t.style.cssText = 'font:800 15px system-ui;margin-bottom:8px';
    panel.appendChild(t);
    campo = document.createElement('textarea');
    campo.value = (function () { try { return localStorage.getItem('mc_frase') || ''; } catch (e) { return ''; } })();
    campo.placeholder = 'tres pinos a la izquierda y una casa al centro';
    campo.style.cssText = 'width:100%;height:64px;border-radius:10px;border:1px solid #ffffff33;background:#0d1114;color:#fff;font:600 14px system-ui;padding:8px;resize:none';
    panel.appendChild(campo);
    var fila = document.createElement('div');
    fila.style.cssText = 'display:flex;gap:8px;margin-top:8px;flex-wrap:wrap';
    function boton(txt, fn) {
      var b = document.createElement('button');
      b.textContent = txt;
      b.style.cssText = 'flex:1 1 auto;padding:10px 12px;border-radius:10px;border:0;background:#2f7fd0;color:#fff;font:800 13px system-ui';
      b.onclick = fn; fila.appendChild(b); return b;
    }
    boton('Armar', function () {
      var frase = (campo.value || '').trim();
      if (!frase) { estado('Escribe una frase.', true); return; }
      var r = leer(frase);
      linea.textContent = r.items.map(function (x) { return x.n > 1 ? x.n + ' ' + x.clave : x.clave; }).join(', ') + (r.items.length ? '' : '');
      estado(r.avisos.length ? r.avisos.join(' ') : 'Armando ' + r.items.length + ' pieza(s)...', r.avisos.length > 0 && !r.items.length);
      guardar(frase);
      armar(r.items);
    });
    boton('Guardar', function () { guardar((campo.value || '').trim()); estado('Guardado en este telefono.', false); });
    boton('Compartir', function () {
      var frase = (campo.value || '').trim();
      if (!frase) { estado('Escribe una frase primero.', true); return; }
      var u = enlace(frase);
      var wa = 'https://wa.me/?text=' + encodeURIComponent('Mira el mundo que arme en Mundo Cubos: ' + u);
      try { window.open(wa, '_blank'); } catch (e) {}
      estado('Enlace de ' + u.length + ' caracteres.', false);
    });
    panel.appendChild(fila);
    linea = document.createElement('div');
    linea.style.cssText = 'margin-top:8px;font:700 12px system-ui;color:#ffe9a8;min-height:14px';
    panel.appendChild(linea);
    msg = document.createElement('div');
    msg.style.cssText = 'margin-top:6px;font:600 12px system-ui;color:#bff5c0;min-height:14px';
    panel.appendChild(msg);
    document.body.appendChild(panel);
  }

  function botonFlotante() {
    if (document.getElementById('mcArmar')) return;
    var b = document.createElement('button');
    b.id = 'mcArmar';
    b.textContent = 'Armar';
    b.setAttribute('aria-label', 'Armar un mundo con una frase');
    b.style.cssText = 'position:fixed;right:10px;bottom:190px;z-index:29;padding:10px 12px;border-radius:12px;border:2px solid #ffffff44;background:#2f7fd0;color:#fff;font:800 13px system-ui;touch-action:manipulation';
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); abrir(); };
    document.body.appendChild(b);
  }

  function inicio() {
    var n = 0;
    var iv = setInterval(function () {
      if (window.__ready === 1 && window.__w && window.__w.setBlock) {
        clearInterval(iv); botonFlotante();
        var f = new URLSearchParams(location.search).get('f');
        if (f) { setTimeout(function () { var r = leer(f); armar(r.items); }, 1200); }
      }
      if (++n > 600) clearInterval(iv);
    }, 200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicio); else inicio();
})();
