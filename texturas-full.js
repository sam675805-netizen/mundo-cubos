/*!
 * texturas-full.js - Mundo Cubos
 * Juego completo de texturas, casilla por casilla, desde ambientCG y
 * Poly Haven (todo CC0). Va detras de una bandera.
 *
 * Se enciende con:   index.html?tex=3
 * Sin la bandera no hace nada: el archivo sale en la primera linea, no pide
 * ningun PNG y no toca ni una textura. Si el publicador lo carga solo cuando
 * la bandera esta puesta, sin la bandera no se descarga ni el archivo.
 *
 * Que hace: cambia 18 de las 36 casillas del atlas. Las otras 18 son objetos
 * (antorcha, farol, cofre, puertas, huevos, neon, lampara, oro, tinte), el
 * agua y el vidrio: esas se quedan como estan.
 *
 * Trae dos atlas: 32 px para las calidades baja/media y 64 px para la alta.
 * El de 64 solo se descarga si el juego pide el atlas de 384 px.
 *
 * No toca nada mas: ni geometria, ni luces, ni el motor.
 */
(function () {
  'use strict';
  var Q;
  try { Q = new URLSearchParams(location.search); } catch (e) { return; }
  if (Q.get('tex') !== '3') return;

  var SRC = { 32: 'atlas-full-32.png', 64: 'atlas-full-64.png' };
  var TS = { 32: 32, 64: 64 }, AT = 6;

  /* casillas que trae el juego: 0 pasto arriba, 1 pasto lado, 2 tierra,
     3 piedra, 4 tronco lado, 5 tronco arriba, 6 hojas, 7 arena, 8 ladrillo,
     10 lana, 12 tablones, 13 adoquin, 15 nieve, 17 ladrillo gris,
     18 marmol, 19 concreto, 21 terracota, 23 madera oscura */
  var CELDAS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 13, 15, 17, 18, 19, 21, 23];

  /* color del centro de dos casillas por atlas: sirve para no repintar de balde */
  var SONDA = { 32: [[2, 101, 81, 57], [17, 102, 93, 76]],
                64: [[2, 97, 79, 54], [17, 104, 90, 62]] };

  var img = { 32: null, 64: null }, pidiendo = {}, puestas = 0, avisado = false;

  function cual(cv) { return cv.width >= 384 ? 64 : 32; }

  function pedir(n) {
    if (img[n] || pidiendo[n]) return;
    pidiendo[n] = true;
    var i = new Image();
    i.onload = function () { img[n] = i; pidiendo[n] = false; ponerPack(); };
    i.onerror = function () { pidiendo[n] = false; };
    i.src = SRC[n];
  }

  function esAtlas(cv) {
    return !!(cv && cv.getContext && cv.width === cv.height &&
      (cv.width === 96 || cv.width === 192 || cv.width === 384) &&
      cv.width % AT === 0);
  }

  function pinta(cv, n) {
    var c = cv.getContext('2d'), CS = cv.width / AT, im = img[n], T = TS[n], i, k, x, y;
    c.imageSmoothingEnabled = false;
    for (k = 0; k < CELDAS.length; k++) {
      i = CELDAS[k];
      x = (i % AT) * CS; y = Math.floor(i / AT) * CS;
      c.clearRect(x, y, CS, CS);
      c.drawImage(im, (i % AT) * T, Math.floor(i / AT) * T, T, T, x, y, CS, CS);
    }
  }

  function yaPuesta(cv, n) {
    var c = cv.getContext('2d'), CS = cv.width / AT, k, s, d;
    for (k = 0; k < SONDA[n].length; k++) {
      s = SONDA[n][k];
      try {
        d = c.getImageData((s[0] % AT) * CS + (CS >> 1),
                           Math.floor(s[0] / AT) * CS + (CS >> 1), 1, 1).data;
      } catch (e) { return false; }
      if (Math.abs(d[0] - s[1]) > 30 || Math.abs(d[1] - s[2]) > 30 ||
          Math.abs(d[2] - s[3]) > 30) return false;
    }
    return true;
  }

  function texturas() {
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

  function ponerPack() {
    var l = texturas(), n = 0, i, it, k;
    for (i = 0; i < l.length; i++) {
      it = l[i];
      k = cual(it.cv);
      if (!img[k]) { pedir(k); continue; }
      if (yaPuesta(it.cv, k)) continue;
      try { pinta(it.cv, k); it.tex.needsUpdate = true; n++; } catch (e) {}
    }
    if (n) puestas += n;
    if (n && !avisado) {
      avisado = true;
      try { console.log('[tex] juego completo puesto en ' + l.length + ' atlas'); } catch (e) {}
    }
    return n;
  }

  /* si ambiente cambia la calidad, repinta el atlas: volvemos a poner el juego */
  function enganchar() {
    var A = window.__AMBIENTE;
    if (!A || A.__texFull) return;
    A.__texFull = 1;
    ['aplicar', 'ciclo'].forEach(function (k) {
      var f = A[k];
      if (typeof f !== 'function') return;
      A[k] = function () {
        var r = f.apply(this, arguments);
        try { ponerPack(); } catch (e) {}
        return r;
      };
    });
  }

  function ciclo() { enganchar(); ponerPack(); }

  pedir(32);
  enganchar();
  setTimeout(ciclo, 500);
  setTimeout(ciclo, 1200);
  setTimeout(ciclo, 2500);
  setInterval(ciclo, 2000);

  window.__texFull = {
    aplicar: ponerPack,
    info: function () {
      var l = texturas();
      return {
        atlas: l.map(function (x) { return x.cv.width; }),
        cargadas: { 32: !!img[32], 64: !!img[64] },
        puestas: puestas,
        celdas: CELDAS.length
      };
    }
  };
})();
