/* inicio-directo.js v1 — Sam (11 dic): al abrir el juego no debe salir la pantalla
   de elegir mundo. Se cae directo en el lobby con el ultimo mundo usado (o Mundo
   principal). El selector de mundos sigue existiendo: el lobby ya se lleva #wsel
   a su panel, y ese panel se abre con CAMBIAR.
   No cambia la logica del juego: solo esconde #nm y arranca en cuanto el juego
   esta listo. */
(function () {
  'use strict';
  if (window.__inicioDirecto) return;
  window.__inicioDirecto = 1;

  /* 1. La pantalla de entrada (#nm) no se pinta nunca. */
  var st = document.createElement('style');
  st.id = 'cssInicioDirecto';
  st.textContent = '#nm{display:none!important}';
  (document.head || document.documentElement).appendChild(st);

  function ocultar() {
    var n = document.getElementById('nm');
    if (n && n.style.display !== 'none') n.style.display = 'none';
  }
  ocultar();

  /* 2. Arranca solo, en cuanto el juego esta listo (__ready===1). */
  var n = 0;
  var iv = setInterval(function () {
    ocultar();
    try {
      if (window.__ready === 1 && typeof window.__startGame === 'function') {
        clearInterval(iv);
        ocultar();
        window.__startGame();
      }
    } catch (e) {}
    if (++n > 600) clearInterval(iv); /* 60 s de tope */
  }, 100);
})();
