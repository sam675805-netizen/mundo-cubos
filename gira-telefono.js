/* gira-telefono.js - 12 dic 2026
 ------------------------------------------------------------------------
 Sam: cuando el juego se abre en el navegador interno de WhatsApp no se puede
 forzar el giro. Aqui va el plan B: si la pantalla esta en vertical, una capa
 tapa el juego y pide girar el telefono. Bloquea los toques. En cuanto pasa a
 horizontal, la capa desaparece y el juego sigue. No toca pantalla completa ni
 el lobby: solo se dibuja encima cuando hace falta.
 ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcGiraTelefono) return;
  window.__mcGiraTelefono = true;

  var caja = null, estilo = null;

  function crear() {
    if (caja) return caja;
    estilo = document.createElement('style');
    estilo.id = 'mcGiraEstilo';
    estilo.textContent =
      '@keyframes mcgiraGirar{0%,18%{transform:rotate(0deg)}50%,68%{transform:rotate(90deg)}100%{transform:rotate(0deg)}}' +
      '#mcGira{position:fixed;left:0;top:0;right:0;bottom:0;width:100%;height:100%;z-index:2147483647;' +
      'background:#0b1220;color:#fff;display:none;align-items:center;justify-content:center;flex-direction:column;gap:18px;' +
      'font:800 20px/1.3 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;padding:24px;box-sizing:border-box;' +
      'touch-action:none;-webkit-user-select:none;user-select:none}' +
      '#mcGira svg{width:74px;height:74px;animation:mcgiraGirar 2.4s ease-in-out infinite}' +
      '#mcGira small{font:700 13px system-ui,sans-serif;color:#9fb0c7;font-weight:700}';
    document.head.appendChild(estilo);
    caja = document.createElement('div');
    caja.id = 'mcGira';
    caja.setAttribute('role', 'alertdialog');
    caja.setAttribute('aria-label', 'Gira el telefono');
    caja.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="7" y="2" width="10" height="20" rx="2.2"></rect><circle cx="12" cy="18.4" r="0.9" fill="#ffffff" stroke="none"></circle></svg>' +
      '<div>Gira el tel\u00e9fono</div>' +
      '<small>El juego se ve mejor de lado</small>';
    ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'click', 'wheel', 'contextmenu'].forEach(function (ev) {
      caja.addEventListener(ev, function (e) { e.preventDefault(); e.stopPropagation(); }, { passive: false });
    });
    document.body.appendChild(caja);
    return caja;
  }

  function vertical() {
    return window.innerHeight > window.innerWidth;
  }

  function revisar() {
    var v = vertical();
    if (v) {
      crear();
      if (caja.style.display !== 'flex') caja.style.display = 'flex';
    } else if (caja) {
      caja.style.display = 'none';
    }
  }

  function arrancar() {
    revisar();
    window.addEventListener('resize', revisar, false);
    window.addEventListener('orientationchange', function () { setTimeout(revisar, 120); }, false);
    if (window.visualViewport && window.visualViewport.addEventListener) {
      window.visualViewport.addEventListener('resize', revisar, false);
    }
    try { screen.orientation && screen.orientation.addEventListener && screen.orientation.addEventListener('change', function () { setTimeout(revisar, 120); }); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar, false);
  else arrancar();
})();
