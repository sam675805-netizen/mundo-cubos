/* panel-limpio.js - 12 dic 2026
   ------------------------------------------------------------------------
   Sam, con captura: "Quita esas 3 filas que no me dejan ver los objetos. El
   boton cerrar que sea su icono en la esquina superior derecha."

   Las tres filas que sobran en el panel del inventario son:
     - #invPoner  "ELIGE UN OBJETO ARRIBA"
     - #mcxOpen   "Bloques nuevos y recetas"
     - #invclose  "Cerrar"
   La primera y la tercera las pinta el juego; la segunda la mete
   bloques-extra.js cada 900 ms.

   Que hace este archivo, sin tocar el motor ni el panel de bloques:
   1) Quita del DOM las dos filas que no hacen nada (no las esconde: las quita).
   2) Convierte el boton "Cerrar" en una X en la esquina superior derecha del
      panel, conservando su mismo comportamiento de cerrar.
   3) No toca el contenido: los objetos y la barra caliente quedan igual.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcPanelLimpio) return;
  window.__mcPanelLimpio = true;

  function quita(id) {
    var e = document.getElementById(id);
    if (e && e.parentNode) e.parentNode.removeChild(e);
  }

  function arreglaCerrar() {
    var b = document.getElementById('invclose');
    if (!b || b.__mcX) return;
    var cont = b.parentNode;
    if (!cont) return;
    b.__mcX = 1;
    b.textContent = '\u2715';
    b.setAttribute('aria-label', 'Cerrar');
    b.title = 'Cerrar';
    var cs = getComputedStyle(cont);
    if (cs.position === 'static') cont.style.position = 'relative';
    b.style.cssText = 'position:absolute;top:6px;right:6px;width:34px;height:34px;padding:0;' +
      'display:flex;align-items:center;justify-content:center;font:800 18px system-ui,sans-serif;' +
      'line-height:1;border-radius:9px;border:1px solid #8aa4c8;background:#22314a;color:#fff;' +
      'cursor:pointer;touch-action:manipulation;z-index:5';
  }

  function limpia() {
    quita('invPoner');
    quita('mcxOpen');
    arreglaCerrar();
  }

  /* bloques-extra.js vuelve a meter su fila cada 900 ms: se limpia mas seguido */
  setInterval(limpia, 400);
  document.addEventListener('DOMContentLoaded', limpia);
  addEventListener('load', limpia);
})();
