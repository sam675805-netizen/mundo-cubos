/* parche-picar.js - Mundo Cubos
   Arregla el boton PICAR del pad: mantenerlo apretado rompe bloques sin parar.

   Que pasaba: el pad manda un solo "picar" al apretar y otro al soltar. El juego
   rompia UN bloque en ese toque (__juego.minar) y ya; el motor solo sigue
   rompiendo si brk.holding queda en true, y el pad nunca lo ponia. Resultado:
   apretabas PICAR y funcionaba una vez, despues parecia muerto hasta soltar y
   volver a apretar.

   Que hace este archivo: envuelve window.__accion.picar (el gancho publico que
   usa pad-final.js). Al apretar deja que el toque haga lo de siempre (rompe el
   bloque de la mira y, si hay un bot delante, le pega) y ademas pone
   brk.holding = true para que el motor siga rompiendo con su animacion de
   grietas mientras el dedo siga apretado. Al soltar lo apaga.

   No toca index.html, ni pad-final.js, ni golpe-cerca.js, ni el inventario.
   Se carga despues de golpe-cerca.js (defer, en ese orden).
*/
(function () {
  if (window.__parchePicar) return;
  window.__parchePicar = 1;

  var base = null;

  function juego() { try { return window.__w; } catch (e) { return null; } }

  function botDelante() {
    try {
      var w = juego();
      var m = w && w.mobTarget ? w.mobTarget() : null;
      return !!(m && m.bot);
    } catch (e) { return false; }
  }

  function instalar() {
    var acc = (window.__accion = window.__accion || {});
    if (acc.__picarParche) return true;
    if (typeof acc.picar !== 'function') return false;   // golpe-cerca.js todavia no cargo
    base = acc.picar;

    acc.picar = function (on) {
      var w = juego();
      var apretado = !(on === false || on === 0 || on === undefined);

      if (!apretado) {
        try { if (w && w.brk) w.brk.holding = false; } catch (e) {}
        try { return base.apply(this, arguments); } catch (e) { return; }
      }

      // con un bot justo delante manda el golpe del bot (golpe-cerca repite solo)
      var pega = botDelante();
      var r;
      try { r = base.apply(this, arguments); } catch (e) {}

      if (!pega && w && w.brk) {
        try {
          w.brk.prog = 0; w.brk.tx = -1; w.brk.cool = 0;
          w.brk.holding = true;
        } catch (e) {}
      }
      return r;
    };
    acc.__picarParche = 1;
    return true;
  }

  if (!instalar()) {
    var n = 0;
    var t = setInterval(function () { if (instalar() || ++n > 150) clearInterval(t); }, 100);
  }

  // si la ventana pierde el foco con el dedo apretado, no dejar el pico pegado
  window.addEventListener('blur', function () {
    try { var w = juego(); if (w && w.brk) w.brk.holding = false; } catch (e) {}
  });
})();
