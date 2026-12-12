/* inicio-directo.js v1 — Sam (11 dic): al abrir el juego no debe salir la pantalla
   de elegir mundo. Se cae directo en el lobby con el ultimo mundo usado (o Mundo
   principal). El selector de mundos sigue existiendo: el lobby se lleva #wsel a su
   panel y ese panel se abre con CAMBIAR.
   Ojo: en document_start todavia no existe documentElement, asi que el <style> no
   se puede crear de golpe. Se instala un MutationObserver y en cuanto hay head se
   mete el CSS; el observador tambien esconde #nm antes de que se pinte. */
(function () {
  'use strict';
  if (window.__inicioDirecto) return;
  window.__inicioDirecto = 1;

  var CSS = '#nm{display:none!important}';

  function ponerCss() {
    if (document.getElementById('cssInicioDirecto')) return true;
    var host = document.head || document.documentElement;
    if (!host) return false;
    var st = document.createElement('style');
    st.id = 'cssInicioDirecto';
    st.textContent = CSS;
    host.appendChild(st);
    return true;
  }
  function ocultar() {
    var n = document.getElementById('nm');
    if (n && n.style.display !== 'none') n.style.display = 'none';
  }

  try {
    new MutationObserver(function () { ponerCss(); ocultar(); })
      .observe(document, { childList: true, subtree: true });
  } catch (e) {}
  document.addEventListener('DOMContentLoaded', function () { ponerCss(); ocultar(); });

  var n = 0;
  var iv = setInterval(function () {
    ponerCss(); ocultar();
    try {
      if (window.__ready === 1 && typeof window.__startGame === 'function') {
        clearInterval(iv);
        ocultar();
        window.__startGame();
      }
    } catch (e) {}
    if (++n > 600) clearInterval(iv);
  }, 100);
})();
