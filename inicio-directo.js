/* inicio-directo.js v6 — orden de Instinct (Sam, 11 dic 23:27 y 23:30):
   "una sola pantalla completa y nada más" + "el lobi solo arranca en modo horizontal,
   elimina el modo vertical".

   Cómo:
   1) #nm (la pantalla "Elige tu mundo") no se pinta nunca.
   2) El mundo no se ve antes del lobby: la capa #load se mantiene puesta hasta el
      final (si no, se veían césped, árboles y "Clic para jugar" durante 2-5 s).
   3) Cortina del color del fondo del lobby (#0b0f1a, el mismo de #lobby) encima de
      todo, y el lobby oculto (opacity 0) hasta que estén TODOS sus elementos:
      perfil, logo, barras, chips MODO y DIFICULTAD, línea de sistema, barra de
      abajo, tarjeta del mundo con CAMBIAR, INICIAR y lista de jugadores.
   4) Cuando el conjunto está completo se quita la cortina, se suelta #load y se
      enseña el lobby en el mismo cuadro. De ahí en adelante nada entra ni sale.
   5) Solo en horizontal (v5), en TODA la sesión y en todas las pantallas del
      juego: si el teléfono está vertical no se juega nada. Sale "Gira el
      teléfono" encima de todo (lobby, mundos, pad, HUD, paneles, chat) y no
      pasa ni un toque. Se pide el bloqueo de orientación cuando el navegador lo
      permite (en el arranque y en el primer toque, que es cuando lo acepta).
      Al girar, la pantalla se va sola y se ve lo que había.
   6) Red de seguridad: si a los 12 s no está completo, se suelta igual, pero
      nunca estando el teléfono vertical.

   Ojo: en document_start todavía no existe documentElement, así que el <style>, la
   cortina y el observador se instalan en cuanto hay head/body. */
(function () {
  'use strict';
  if (window.__inicioDirecto) return;
  window.__inicioDirecto = 1;

  var FONDO = '#0b0f1a';
  var CSS = '#nm{display:none!important}' +
            'body:not(.lb-listo) #lobby{opacity:0!important;visibility:hidden!important}' +
            '#cortinaInicio{position:fixed;inset:0;z-index:2147483001;background:' + FONDO + '}' +
  var soltado = false;
  var t0 = Date.now();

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
  function ocultarNm() {
    var n = document.getElementById('nm');
    if (n && n.style.display !== 'none') n.style.display = 'none';
  }
  function ponerCortina() {
    if (document.getElementById('cortinaInicio')) return;
    if (!document.body) return;
    var c = document.createElement('div');
    c.id = 'cortinaInicio';
    document.body.appendChild(c);
  }
  function pedirHorizontal() {           /* el navegador puede negarlo: se ignora */
    try {
      if (screen.orientation && screen.orientation.lock) {
        var p = screen.orientation.lock('landscape');
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) {}
  }
  function taparCarga() {                 /* devuelve la capa si index.html la quitó */
    if (soltado) return;
    var l = document.getElementById('load');
    if (l && l.style.display === 'none') l.style.display = 'flex';
  }
  function hay(id) { return !!document.getElementById(id); }
  function lobbyArriba() {
    return !!(document.body && document.body.classList.contains('lb-on'));
  }
  function completo() {
    return lobbyArriba() &&
      hay('lbBars') && hay('lbBottom') && hay('lbModo') && hay('lbDiff') &&
      hay('lbChat') && hay('lbMode') && hay('lbStart') && hay('plist');
  }
  function soltar() {
    if (soltado) return;
    soltado = true;
    try { document.body.classList.add('lb-listo'); } catch (e) {}
    var c = document.getElementById('cortinaInicio');
    if (c) c.parentNode.removeChild(c);
    var l = document.getElementById('load');
    if (l) l.style.display = 'none';
  }
  function revisar() {
    ponerCss(); ocultarNm();
    if (soltado) return;
    ponerCortina();
    if (completo()) { soltar(); return; }
    taparCarga();
    if (Date.now() - t0 > 12000) soltar();
  }

  try {
    new MutationObserver(revisar)
      .observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  } catch (e) {}
  document.addEventListener('DOMContentLoaded', revisar);
  addEventListener('resize', revisar);
  addEventListener('orientationchange', function () { revisar(); setTimeout(revisar, 150); setTimeout(revisar, 600); });
  try {
    if (window.visualViewport) visualViewport.addEventListener('resize', revisar);
  } catch (e) {}
  try {
    var pedido = false;
    var alTocar = function () {
      if (pedido) return;
      pedido = true;
      pedirHorizontal();
      setTimeout(revisar, 200);
    };
    ['pointerdown', 'touchstart', 'click'].forEach(function (t) {
      document.addEventListener(t, alTocar, { capture: true, passive: true });
    });
  } catch (e) {}
  try {
    var iv = setInterval(function () { revisar(); if (soltado) clearInterval(iv); }, 100);
  } catch (e) {}
  pedirHorizontal();
})();
