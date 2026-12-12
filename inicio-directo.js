/* inicio-directo.js v3 — Sam (11 dic): al abrir el juego se cae directo en el lobby.
   Dos cosas:
   1) #nm (la pantalla "Elige tu mundo") no se pinta nunca.
   2) El mundo no se ve antes del lobby: index.html quita la capa #load en cuanto
      termina de construir el terreno, y en ese hueco se veian cesped, arboles y el
      aviso "Clic para jugar" durante 2-5 s. Aqui la capa #load se mantiene puesta
      hasta que el lobby esta arriba (body.lb-on); en cuanto el lobby entra, se quita
      y no se vuelve a poner (si no, taparia el juego al darle INICIAR).
      Si a los 15 s el lobby no ha entrado, se suelta la capa igual (no dejamos al
      jugador mirando "Cargando mundo..." para siempre).
   Ojo: en document_start todavia no existe documentElement, asi que el <style> y el
   observador se instalan en cuanto hay head. */
(function () {
  'use strict';
  if (window.__inicioDirecto) return;
  window.__inicioDirecto = 1;

  var CSS = '#nm{display:none!important}';
  var soltado = false;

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
  function lobbyArriba() {
    return !!(document.body && document.body.classList.contains('lb-on'));
  }
  function tapar() {                      /* devuelve la capa si index.html la quito */
    if (soltado) return;
    var l = document.getElementById('load');
    if (!l) return;
    if (l.style.display === 'none') l.style.display = 'flex';
  }
  function revisar() {
    ponerCss(); ocultarNm();
    if (soltado) return;
    if (lobbyArriba()) {                  /* ya hay lobby: soltar la capa y no volver */
      soltado = true;
      var l = document.getElementById('load');
      if (l) l.style.display = 'none';
      return;
    }
    tapar();
  }

  try {
    new MutationObserver(revisar)
      .observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  } catch (e) {}
  document.addEventListener('DOMContentLoaded', revisar);

  var n = 0;
  var iv = setInterval(function () {
    revisar();
    if (++n > 150 && !soltado) {          /* 15 s: no dejamos la capa para siempre */
      soltado = true;
      var l = document.getElementById('load');
      if (l) l.style.display = 'none';
    }
    if (n > 400) clearInterval(iv);
  }, 100);
})();
