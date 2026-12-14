/* combate.js — mundos de batalla (fortnite, re, inframundo).
   No toca la logica de ningun modulo: solo el sitio y el tamano de sus botones,
   y quita del HUD comun lo que en esos mundos no hace nada. */
(function () {
  'use strict';
  var MUNDO = (function () {
    try { return (new URLSearchParams(location.search).get('w') || 'principal').toLowerCase(); }
    catch (e) { return 'principal'; }
  })();
  var BATALLA = { fortnite: 1, re: 1, inframundo: 1 };
  if (!BATALLA[MUNDO]) return;

  var COMUN = '#bBuild,#bMenuBib{display:none !important}' +
    '@media (max-width:520px){#fntMat{top:auto !important;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 346px) !important}' +
    '#mcSalir{top:300px !important;width:48px !important;height:48px !important;right:8px !important;left:auto !important}' +
    '#bChat{top:356px !important;width:48px !important;height:48px !important;right:8px !important;left:auto !important}' +
    '#bMenu{top:412px !important;width:48px !important;height:48px !important;right:8px !important;left:auto !important}';

  /* Fortnite: la pila del modulo baja a su hueco, 48x48 y mismo paso; el salto
     se corre a la izquierda para dejar libre la columna de la derecha. */
  var FORT = '@media (max-width:520px){' +
    '#bJump{left:auto !important;right:120px !important;top:auto !important;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 168px) !important}' +
    '.mcdr-btn{width:48px !important;height:48px !important;left:auto !important;right:8px !important;top:526px !important;bottom:auto !important}' +
    '#fntDisparo{width:48px !important;height:48px !important;left:auto !important;right:8px !important;top:582px !important;bottom:auto !important}' +
    '#fntAgachar{width:48px !important;height:48px !important;left:auto !important;right:8px !important;top:638px !important;bottom:auto !important}' +
    '#fntRecargar{width:48px !important;height:48px !important;left:auto !important;right:8px !important;top:694px !important;bottom:auto !important}' +
    '#fntTirar{width:48px !important;height:48px !important;left:auto !important;right:8px !important;top:582px !important;bottom:auto !important;font-size:8px !important;line-height:1 !important;padding:0 !important}}';

  var CSS = COMUN + (MUNDO === 'fortnite' ? FORT : '');

  function poner() {
    var cabeza = document.head || document.documentElement;
    var st = document.getElementById('mcCombateCss');
    if (!st) {
      st = document.createElement('style');
      st.id = 'mcCombateCss';
      st.textContent = CSS;
    } else if (st.textContent !== CSS) {
      st.textContent = CSS;
    }
    /* siempre al final del head: si el modulo mete su hoja despues, esta gana */
    if (cabeza.lastElementChild !== st) cabeza.appendChild(st);
  }

  function inicio() {
    poner();
    var n = 0;
    var iv = setInterval(function () {
      poner();
      if (++n > 400) clearInterval(iv);
    }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicio);
  else inicio();
})();
