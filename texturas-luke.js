/*!
 * texturas-luke.js - Mundo Cubos
 * Segundo atlas de 32 px, para comparar con texturas-pack.js. Va detras de
 * una bandera distinta para poder encender uno, el otro, o ninguno.
 *
 * Se enciende con:   index.html?tex=2
 * Sin la bandera no hace nada: el archivo sale en la primera linea, no pide
 * el PNG y no toca ni una textura. Si el publicador lo carga solo cuando la
 * bandera esta puesta, sin la bandera no se descarga ni el archivo.
 *
 * Que hace: cambia 14 de las 36 casillas del atlas por tiles de 32 px de
 * "300+ CC0 Low-Res Textures" de Luke100000 (CC0,
 * https://luke100000.itch.io/textures). Las otras 22 casillas se quedan como
 * estan (procedurales). Aguanta el cambio de calidad (16 / 32 / 64 px) y no se
 * pierde cuando ambiente.js repinta el atlas.
 *
 * No toca nada mas: ni geometria, ni luces, ni el motor.
 */
(function () {
  'use strict';
  var Q;
  try { Q = new URLSearchParams(location.search); } catch (e) { return; }
  if (Q.get('tex') !== '2') return;

  var SRC = 'atlas-luke-32.png';   /* 192x192: 6x6 casillas de 32 px */
  var TS = 32, AT = 6;

  /* casillas que trae el pack: 2 tierra, 3 piedra, 4 tronco lado,
     5 tronco arriba, 7 arena, 8 ladrillo rojo, 9 vidrio, 12 tablones,
     13 adoquin, 17 ladrillo gris, 18 marmol, 19 concreto, 21 terracota,
     23 madera oscura */
  var CELDAS = [2, 3, 4, 5, 7, 8, 9, 12, 13, 17, 18, 19, 21, 23];

  /* color del centro de dos casillas: sirve para no repintar de balde */
  var SONDA = [[2, 115, 87, 59], [17, 166, 160, 144]];

  var img = null, puestas = 0, avisado = false;

  function esAtlas(cv) {
    return !!(cv && cv.getContext && cv.width === cv.height &&
      (cv.width === 96 || cv.width === 192 || cv.width === 384) &&
      cv.width % AT === 0);
  }

  function pinta(cv) {
    var c = cv.getContext('2d'), CS = cv.width / AT, i, k, x, y;
    c.imageSmoothingEnabled = false;
    for (k = 0; k < CELDAS.length; k++) {
      i = CELDAS[k];
      x = (i % AT) * CS; y = Math.floor(i / AT) * CS;
      c.clearRect(x, y, CS, CS);
      c.drawImage(img, (i % AT) * TS, Math.floor(i / AT) * TS, TS, TS, x, y, CS, CS);
    }
  }

  function yaPuesta(cv) {
    var c = cv.getContext('2d'), CS = cv.width / AT, k, s, d;
    for (k = 0; k < SONDA.length; k++) {
      s = SONDA[k];
      try {
        d = c.getImageData((s[0] % AT) * CS + (CS >> 1),
                           Math.floor(s[0] / AT) * CS + (CS >> 1), 1, 1).data;
      } catch (e) { return false; }
      if (Math.abs(d[0] - s[1]) > 30 || Math.abs(d[1] - s[2]) > 30 ||
          Math.abs(d[2] - s[3]) > 30) return false;
    }
    return true;
  }

  /* las texturas de atlas que estan puestas ahora mismo en la escena */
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
    if (!img) return 0;
    var l = texturas(), n = 0, i, it;
    for (i = 0; i < l.length; i++) {
      it = l[i];
      if (yaPuesta(it.cv)) continue;
      try { pinta(it.cv); it.tex.needsUpdate = true; n++; } catch (e) {}
    }
    if (n) puestas += n;
    if (n && !avisado) {
      avisado = true;
      try { console.log('[tex] pack Luke 32px puesto en ' + l.length + ' atlas'); } catch (e) {}
    }
    return n;
  }

  /* si ambiente cambia la calidad, repinta el atlas: volvemos a poner el pack */
  function enganchar() {
    var A = window.__AMBIENTE;
    if (!A || A.__texLuke) return;
    A.__texLuke = 1;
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

  img = new Image();
  img.onload = function () {
    ponerPack();
    setTimeout(ciclo, 400);
    setTimeout(ciclo, 1500);
    setTimeout(ciclo, 3000);
  };
  img.src = SRC;

  enganchar();
  setTimeout(ciclo, 800);
  setTimeout(ciclo, 2500);
  setInterval(ciclo, 2000);

  window.__texLuke = {
    aplicar: ponerPack,
    info: function () {
      var l = texturas();
      return {
        activo: !!img && !!img.width,
        atlas: l.map(function (x) { return x.cv.width; }),
        puestas: puestas,
        celdas: CELDAS.length
      };
    }
  };
})();
