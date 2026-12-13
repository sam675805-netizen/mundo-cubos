/* arranque602.js - 12 dic 2026
   ------------------------------------------------------------------------
   Fallo que vio Sam: en el selector de mundos toca INICIAR (el de la tarjeta
   del mundo) y no entra; sale "Entrando a Mundo principal..." y se queda en el
   lobby con INICIAR otra vez.

   Por que pasa: el lobby pide el arranque al motor asi:
       if (typeof window.__startGame === 'function') window.__startGame();
   Si el motor todavia no ha terminado de cargar, esa condicion es falsa y el
   toque se descarta en silencio. El mensaje "Entrando a..." se borra solo a los
   2,6 s y la pantalla queda igual, como si el boton no hiciera nada.

   Que hace este archivo (no toca el motor ni el lobby):
   0) Solo atiende al INICIAR de la tarjeta del selector (click por codigo). El
      INICIAR grande del lobby, tocado con el dedo, no pasa por aqui.
   1) Si el motor ya esta listo, no hace nada: el lobby trabaja como siempre.
   2) Si no esta listo, avisa en pantalla que se esta preparando y reintenta el
      arranque en cuanto el motor aparece, para que el toque no se pierda.
   3) Si despues de un minuto no arranca, lo dice claro en vez de dejarlo
      tocando el boton sin respuesta.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcArranque) return;
  window.__mcArranque = true;

  var ESPERA = 250;          // ms entre intentos
  var TOPE = 240;            // 60 s
  var esperando = false, intentos = 0, aviso = null;

  function motorListo() {
    try { return typeof window.__startGame === 'function'; } catch (e) { return false; }
  }

  function pinta(txt) {
    var host = document.getElementById('lobby');
    if (!host) return;
    if (!aviso) {
      aviso = document.createElement('div');
      aviso.id = 'mcArranqueAviso';
      aviso.setAttribute('role', 'status');
      aviso.setAttribute('aria-live', 'polite');
      aviso.style.cssText = 'position:absolute;left:50%;top:170px;transform:translateX(-50%);' +
        'z-index:96;max-width:min(92vw,460px);padding:9px 12px;border-radius:12px;' +
        'background:#16223a;border:1px solid #93afd0;color:#fff;font:700 12px system-ui;' +
        'text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.45)';
      host.appendChild(aviso);
    }
    aviso.textContent = txt;
  }

  function quita() {
    if (aviso && aviso.parentNode) aviso.parentNode.removeChild(aviso);
    aviso = null;
  }

  function vigila() {
    if (!esperando) return;
    if (motorListo()) {
      esperando = false;
      quita();
      try { window.__startGame(); } catch (e) {}
      return;
    }
    intentos++;
    if (intentos === 24) pinta('Preparando el mundo... esto tarda un poco la primera vez.');
    if (intentos > TOPE) {
      esperando = false;
      pinta('El mundo no arranco. Cierra el juego y vuelve a abrirlo.');
      return;
    }
    setTimeout(vigila, ESPERA);
  }

  /* el toque se escucha antes que el lobby, pero no se cancela: si el motor ya
     esta listo, el lobby hace su trabajo de siempre. */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('#lbStart')) return;
    /* Solo el INICIAR de la tarjeta del selector: ese boton no arranca por su
       cuenta, cierra el selector y hace click por codigo en el INICIAR del lobby,
       asi que llega aqui como un click NO confiable. El toque real de Sam en el
       INICIAR del lobby es confiable y se deja intacto, como estaba. */
    if (e.isTrusted) return;
    if (motorListo()) return;
    esperando = true; intentos = 0;
    pinta('Preparando el mundo...');
    setTimeout(vigila, ESPERA);
  }, true);

  ['mc:partida-confirmada', 'mundo:iniciado'].forEach(function (n) {
    document.addEventListener(n, function () { esperando = false; quita(); });
  });
})();
