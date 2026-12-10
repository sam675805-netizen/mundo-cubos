/*!
 * texturas-selector.js - Mundo Cubos
 * Elige el juego de texturas desde dentro del juego. Sin banderas.
 *
 *   __texturas.lista()            -> los cuatro, con su nombre visible
 *   __texturas.poner('completo')  -> cambia el juego y lo recuerda
 *   __texturas.actual()           -> cual esta puesto ahora
 *
 * Nombres: 'original' (el del motor), 'kenney', 'luke', 'completo'.
 *
 * No descarga nada hasta que se pide un juego. 'original' no descarga nunca:
 * solo vuelve a pintar el atlas del motor.
 *
 * Al cambiar se repinta el atlas ENTERO con el pintor del motor y encima se
 * pegan las casillas del juego elegido, asi que no quedan restos del anterior
 * en las casillas que el nuevo no cubre.
 *
 * Aguanta el cambio de calidad (16 / 32 / 64 px) y los repintados de
 * ambiente.js: si el atlas se repinta, se vuelve a poner el juego elegido.
 */
(function () {
  'use strict';

  var KEY = 'mc_texturas';
  var AT = 6;

  var JUEGOS = {
    original: { nombre: 'Original del motor', archivos: [], celdas: [] },
    kenney: {
      nombre: 'Kenney Voxel Pack (CC0)',
      archivos: ['atlas-pack-32.png'],
      celdas: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 15, 17, 21]
    },
    luke: {
      nombre: 'Luke100000 300+ CC0',
      archivos: ['atlas-luke-32.png'],
      celdas: [2, 3, 4, 5, 7, 8, 9, 12, 13, 17, 18, 19, 21, 23]
    },
    completo: {
      nombre: 'Juego completo (ambientCG + Poly Haven)',
      archivos: ['atlas-full-32.png', 'atlas-full-64.png'],
      celdas: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 13, 15, 17, 18, 19, 21, 23]
    }
  };

  var actual = 'original';
  var imgs = {};          /* archivo -> Image cargada */
  var pidiendo = {};
  var fallo = {};          /* archivo que no bajo: se cae al de 32 */
  var pintados = [];      /* WeakSet de canvas ya pintados con el juego actual */
  var basePorTs = {};     /* ts -> canvas del atlas del motor, de referencia */
  var sondeos = {};       /* 'juego|ts' -> [r,g,b] esperado en el centro de la casilla 2 */

  /* ---------- utilidades de atlas ---------- */
  function esAtlas(cv) {
    return !!(cv && cv.getContext && cv.width === cv.height &&
      (cv.width === 96 || cv.width === 192 || cv.width === 384) && cv.width % AT === 0);
  }

  function atlasVivos() {
    var out = [], vistos = [], esc, w = window.__w;
    try { esc = w && w.camera && w.camera.parent; } catch (e) { esc = null; }
    if (!esc) return out;
    try {
      esc.traverse(function (o) {
        var ms = o.material ? (o.material.length ? o.material : [o.material]) : null;
        if (!ms) return;
        for (var i = 0; i < ms.length; i++) {
          var t = ms[i] && ms[i].map;
          if (!t || !t.image || !t.image.getContext) continue;
          var cv = t.image;
          if (vistos.indexOf(cv) >= 0 || !esAtlas(cv)) continue;
          vistos.push(cv);
          out.push({ cv: cv, tex: t });
        }
      });
    } catch (e) {}
    return out;
  }

  function ambiente() { var A = window.__AMBIENTE; return (A && A.pintarAtlas) ? A : null; }

  /* el atlas del motor a ese tamano de casilla: es la base de todo */
  function baseDe(ts) {
    if (basePorTs[ts]) return basePorTs[ts];
    var A = ambiente();
    if (!A) return null;
    try { basePorTs[ts] = A.pintarAtlas(ts); } catch (e) { return null; }
    return basePorTs[ts];
  }

  /* que archivo toca segun la calidad: el de 64 solo en calidad alta */
  function archivoPara(juego, ts) {
    var f = JUEGOS[juego].archivos;
    if (!f.length) return null;
    if (juego === 'completo') return (ts >= 64 && !fallo[f[1]]) ? f[1] : f[0];
    return f[0];
  }

  function pedir(archivo) {
    if (imgs[archivo] || pidiendo[archivo]) return;
    pidiendo[archivo] = true;
    var i = new Image();
    i.onload = function () { imgs[archivo] = i; pidiendo[archivo] = false; repintar(); };
    i.onerror = function () { pidiendo[archivo] = false; fallo[archivo] = 1; repintar(); };
    i.src = archivo;
  }

  /* ---------- pintado ---------- */
  function pintar(cv, ts) {
    var juego = JUEGOS[actual], base = baseDe(ts);
    if (!base) return false;
    var archivo = archivoPara(actual, ts);
    var img = archivo ? imgs[archivo] : null;
    if (archivo && !img) { pedir(archivo); return false; }

    var c = cv.getContext('2d'), CS = cv.width / AT;
    c.clearRect(0, 0, cv.width, cv.height);
    c.drawImage(base, 0, 0);                     /* primero el atlas del motor */
    if (img) {                                   /* encima, las casillas del juego */
      var T = img.width / AT;
      c.imageSmoothingEnabled = false;
      for (var k = 0; k < juego.celdas.length; k++) {
        var i = juego.celdas[k];
        var x = (i % AT) * CS, y = Math.floor(i / AT) * CS;
        c.clearRect(x, y, CS, CS);
        c.drawImage(img, (i % AT) * T, Math.floor(i / AT) * T, T, T, x, y, CS, CS);
      }
    }
    return true;
  }

  /* color esperado en el centro de la casilla 2, para saber si ya esta puesto */
  function sondeo(ts) {
    var k = actual + '|' + ts;
    if (sondeos[k]) return sondeos[k];
    var archivo = archivoPara(actual, ts), img = archivo ? imgs[archivo] : null, col = null;
    try {
      if (img) {
        var T = img.width / AT, c2 = document.createElement('canvas');
        c2.width = c2.height = T;
        var g = c2.getContext('2d');
        g.drawImage(img, (2 % AT) * T, Math.floor(2 / AT) * T, T, T, 0, 0, T, T);
        var d = g.getImageData(T >> 1, T >> 1, 1, 1).data;
        col = [d[0], d[1], d[2]];
      } else {
        var b = baseDe(ts);
        if (!b) return null;
        var cb = b.getContext('2d').getImageData((2 % AT) * ts + (ts >> 1),
          Math.floor(2 / AT) * ts + (ts >> 1), 1, 1).data;
        col = [cb[0], cb[1], cb[2]];
      }
    } catch (e) { return null; }
    sondeos[k] = col;
    return col;
  }

  function yaEsta(cv, ts) {
    var col = sondeo(ts);
    if (!col) return false;
    try {
      var d = cv.getContext('2d').getImageData((2 % AT) * ts + (ts >> 1),
        Math.floor(2 / AT) * ts + (ts >> 1), 1, 1).data;
      return Math.abs(d[0] - col[0]) <= 6 && Math.abs(d[1] - col[1]) <= 6 &&
             Math.abs(d[2] - col[2]) <= 6;
    } catch (e) { return false; }
  }

  function repintar() {
    var l = atlasVivos(), n = 0;
    for (var i = 0; i < l.length; i++) {
      var cv = l[i].cv, ts = cv.width / AT;
      if (pintados.indexOf(cv) >= 0 && yaEsta(cv, ts)) continue;
      if (pintar(cv, ts)) {
        l[i].tex.needsUpdate = true;
        if (pintados.indexOf(cv) < 0) pintados.push(cv);
        n++;
      }
    }
    return n;
  }

  /* si ambiente cambia la calidad o repinta, volvemos a poner el juego elegido */
  function enganchar() {
    var A = window.__AMBIENTE;
    if (!A || A.__texSel) return;
    A.__texSel = 1;
    ['aplicar', 'ciclo'].forEach(function (k) {
      var f = A[k];
      if (typeof f !== 'function') return;
      A[k] = function () {
        var r = f.apply(this, arguments);
        try { repintar(); } catch (e) {}
        return r;
      };
    });
  }

  /* ---------- API ---------- */
  function poner(nombre) {
    if (!JUEGOS[nombre]) return false;
    actual = nombre;
    try { localStorage.setItem(KEY, nombre); } catch (e) {}
    pintados = [];
    sondeos = {};
    repintar();
    return true;
  }

  window.__texturas = {
    poner: poner,
    actual: function () { return actual; },
    lista: function () {
      return Object.keys(JUEGOS).map(function (k) {
        return { id: k, nombre: JUEGOS[k].nombre, celdas: JUEGOS[k].celdas.length,
                 archivos: JUEGOS[k].archivos.slice() };
      });
    },
    repintar: repintar
  };

  /* ---------- arranque: recordar y aplicar ---------- */
  var guardado = null;
  try { guardado = localStorage.getItem(KEY); } catch (e) {}
  actual = JUEGOS[guardado] ? guardado : 'original';

  enganchar();
  if (actual !== 'original') {
    var f = archivoPara(actual, 32);
    if (f) pedir(f);
  }
  setTimeout(repintar, 600);
  setTimeout(repintar, 1500);
  setTimeout(repintar, 3000);
  setInterval(function () { enganchar(); repintar(); }, 2000);
})();
