/* piedra-recoge.js - 12 dic 2026
   ------------------------------------------------------------------------
   Sam: "No quiero que lea adoquin y tire piedra, debe recolectar piedra".

   El motor, al romper piedra (bloque 3), la guarda como ADOQUIN (id 12) por su
   tabla de conversion {1:2, 3:12, 10:0, 31:30}. Este archivo no toca el motor:
   vigila la mochila y, cuando el adoquin sube, mueve esa cantidad a la casilla
   de PIEDRA (id 3). Asi el jugador ve piedra donde debe y la municion la lee.

   Solo mueve lo que SUBE mientras el juego esta abierto (lo que se pica), no
   toca lo que ya tuviera guardado antes.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcPiedraRecoge) return;
  window.__mcPiedraRecoge = true;

  var ADOQUIN = 12, PIEDRA = 3, CADA = 300;
  var base = null;

  function inv() { try { return window.__w && window.__w.me ? window.__w.me.inv : null; } catch (e) { return null; } }

  function tick() {
    var i = inv();
    if (!i) return;
    var hay = i[ADOQUIN] || 0;
    if (base === null) { base = hay; return; }          // primera lectura: no convierte nada
    if (hay > base) {
      var nuevo = hay - base;
      i[ADOQUIN] = hay - nuevo;
      if (i[ADOQUIN] <= 0) { try { delete i[ADOQUIN]; } catch (e) { i[ADOQUIN] = 0; } }
      i[PIEDRA] = (i[PIEDRA] || 0) + nuevo;
      base = i[ADOQUIN] || 0;
      try { window.__w.refreshBar(); } catch (e) {}
      try { window.__w.addInv(PIEDRA, 0); } catch (e) {}
    } else {
      base = hay;
    }
  }

  setInterval(tick, CADA);
})();
