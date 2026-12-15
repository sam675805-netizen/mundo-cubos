/* abrir-limpio.js v1 - 15 dic 2026
   ------------------------------------------------------------------------
   Sam: «Las ventanas al abrir el juego no deben aparecer, debe aparecer
   directamente el lobby cargado completamente.» Y, antes: una ventana vacia,
   con solo su X, nunca.

   Este archivo no abre ni cierra nada por su cuenta y no toca el motor, el
   lobby ni los paneles. Solo vigila una regla: si una ventana esta en
   pantalla y lo unico que tiene dentro es su X (nada de texto, ni campos, ni
   imagenes), se quita. Una ventana con contenido no se toca nunca.

   Con esto, cualquier ventana que se pinte a medias por lo que sea no deja
   al jugador mirando una caja vacia.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcAbrirLimpio) return;
  window.__mcAbrirLimpio = 1;

  /* ventanas del juego: lobby, descarga, avisos, nombre, personajes, texturas,
     creditos, notificaciones y respaldo */
  var IDS = ['lbPanel', 'lbPanel2', 'lbPanel3', 'lbPanel4', 'lbPanel5', 'lbMisVentana',
    'mcDescargaPanel', 'mcNovedades', 'mcAvisoInstalar', 'mcAvisoDescarga',
    'mcAvisoActualizar', 'mcPushPanel', 'mcRespaldoPanel', 'mcNomCaja',
    'spPanel', 'crPanel', 'texPanel'];

  function visible(e) {
    try {
      var c = getComputedStyle(e), r = e.getBoundingClientRect();
      return c.display !== 'none' && c.visibility !== 'hidden' &&
        Number(c.opacity || 1) > 0.05 && r.width > 8 && r.height > 8;
    } catch (x) { return false; }
  }

  /* texto util: se descartan espacios y los simbolos de cerrar (X, x, ×, ✕) */
  function texto(e) {
    return String(e.innerText || '').replace(/[\s\u2715\u2716\u2573\u00d7xX]/g, '');
  }

  function conContenido(e) {
    if (texto(e).length >= 2) return true;
    try {
      if (e.querySelector('input,textarea,select,canvas,img,svg,video,iframe')) return true;
      var bs = e.querySelectorAll('button,a,[role="button"]');
      for (var i = 0; i < bs.length; i++) {
        if (String(bs[i].innerText || '').replace(/[\s\u2715\u2716\u00d7]/g, '').length >= 2) return true;
      }
    } catch (x) {}
    return false;
  }

  function revisa() {
    var lista = [];
    for (var i = 0; i < IDS.length; i++) {
      var e = document.getElementById(IDS[i]);
      if (e) lista.push(e);
    }
    try {
      var d = document.querySelectorAll('[role="dialog"]');
      for (var j = 0; j < d.length; j++) if (lista.indexOf(d[j]) < 0) lista.push(d[j]);
    } catch (x) {}
    for (var k = 0; k < lista.length; k++) {
      var w = lista[k];
      try {
        if (!visible(w) || conContenido(w)) continue;
        w.setAttribute('data-mc-vacia', '1');
        w.style.setProperty('display', 'none', 'important');
        try { console.info('[abrir-limpio] ventana sin contenido quitada: ' + (w.id || w.className)); } catch (x) {}
      } catch (x) {}
    }
  }

  /* #nm: la pantalla azul de "Elige tu mundo / ¿Como te llamas?" que se colaba
     al abrir y se quedaba bloqueando la carga. Sam: no debe existir. Se queda
     en el documento porque el motor lee el nombre de su campo, pero no se
     pinta nunca; el nombre se edita desde su opcion del lobby. */
  function sinNm() {
    try {
      var st = document.getElementById('mcSinNmCss');
      if (!st) {
        st = document.createElement('style');
        st.id = 'mcSinNmCss';
        st.textContent = '#nm{display:none!important;visibility:hidden!important;pointer-events:none!important}';
        (document.head || document.documentElement).appendChild(st);
      }
      var n = document.getElementById('nm');
      if (n && getComputedStyle(n).display !== 'none') n.style.setProperty('display', 'none', 'important');
    } catch (x) {}
  }

  /* el motor no arranca sin nombre: si no hay ninguno guardado se pone el de
     siempre, para que INICIAR funcione sin que salga ninguna ventana */
  try {
    if (!String(localStorage.getItem('mc_name') || '').trim()) localStorage.setItem('mc_name', 'Jugador');
  } catch (x) {}

  setInterval(sinNm, 300);
  setInterval(revisa, 700);
  document.addEventListener('DOMContentLoaded', revisa);
  addEventListener('load', revisa);
})();
