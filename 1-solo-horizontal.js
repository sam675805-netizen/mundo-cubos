/* solo-horizontal.js — 15 dic 2026
   Orden de Sam: «el juego por ningún motivo tiene funciones verticales, todo
   funciona en horizontal y pantalla completa».

   Qué hace, y nada mas:
   1) Si el telefono esta vertical, tapa TODO con una pantalla que pide girarlo.
      La capa recibe los toques, asi que debajo no se puede pulsar nada: ni el
      pad, ni el mapa, ni los menus del lobby.
   2) Mientras esta vertical, oculta los controles del juego.
   3) En horizontal NO hace nada: ni escucha toques, ni corre temporizadores.
      La pantalla completa y el bloqueo en horizontal ya los pide index.html en
      el primer toque; aqui no se duplican para no estorbar al arranque del
      mundo (medido: con un oyente de click propio, el lobby no se cerraba).

   No toca ningun mundo, ni el pad, ni el lobby. */
(function () {
  'use strict';
  if (window.__mcSoloHorizontal) return;
  window.__mcSoloHorizontal = 1;

  var CSS = '' +
    '#mcGira{position:fixed;inset:0;z-index:2147483647;background:#0b0f1a;color:#fff;display:none;' +
    'flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;' +
    'font:800 20px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;' +
    'touch-action:none;-webkit-user-select:none;user-select:none}' +
    '#mcGira.on{display:flex}' +
    '#mcGira svg{width:96px;height:96px;animation:mcGirar 2.4s ease-in-out infinite}' +
    '#mcGira small{font:600 13px/1.4 system-ui,sans-serif;color:#9fb3d1;max-width:320px}' +
    '@keyframes mcGirar{0%,45%{transform:rotate(0)}70%,100%{transform:rotate(-90deg)}}' +
    'body.mc-vertical #padF,body.mc-vertical #padCarro,body.mc-vertical #pcManejar,' +
    'body.mc-vertical #camBtn,body.mc-vertical #mcSalir2,body.mc-vertical #mm,' +
    'body.mc-vertical #bar,body.mc-vertical #plist,body.mc-vertical #hud{display:none!important}';

  var capa = null;

  function css() {
    if (document.getElementById('cssSoloHorizontal')) return;
    var st = document.createElement('style');
    st.id = 'cssSoloHorizontal';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }
  function pintar() {
    if (!document.body) return;
    if (capa) return;
    capa = document.createElement('div');
    capa.id = 'mcGira';
    capa.innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3" ' +
      'stroke-linecap="round" stroke-linejoin="round"><rect x="17" y="6" width="30" height="52" rx="5"/>' +
      '<path d="M28 51h8"/></svg>' +
      '<div>Gira el teléfono</div>' +
      '<small>Mundo Cubos solo se juega en horizontal. Gira el teléfono para seguir.</small>';
    /* que la capa se coma los toques: si no, se cuelan al juego de abajo */
    ['pointerdown', 'touchstart', 'click', 'contextmenu'].forEach(function (t) {
      capa.addEventListener(t, function (e) { e.preventDefault(); e.stopPropagation(); }, true);
    });
    document.body.appendChild(capa);
    /* el barrido de lobby.js (hideHud) y conectar.js (limpiarHud) apaga todo lo
       position:fixed con display:none!important: esta capa no se apaga. */
    capa.__padOculto = 1;
    capa.__mcGira = 1;
  }
  function esVertical() {
    var W = window.innerWidth, H = window.innerHeight;
    try {
      var v = window.visualViewport;
      if (v && v.width && v.height) { W = Math.round(v.width); H = Math.round(v.height); }
    } catch (e) {}
    return H > W;
  }
  function revisar() {
    var vert = esVertical();
    window.__mcVertical = vert;
    /* En horizontal este archivo no toca NADA: ni hoja de estilo, ni clases en
       <body>, ni temporizadores. Medido: con solo inyectar la hoja, el lobby
       se quedaba encima del mundo (el observer de inicio-directo y el repaso de
       lobby596 se despertaban con el cambio en <head>). */
    if (!vert) {
      if (capa) { capa.className = ''; capa.style.removeProperty('display'); }
      return;
    }
    css();
    try { document.body.classList.add('mc-vertical'); } catch (e) {}
    {
      pintar();
      if (capa) {
        capa.className = 'on';
        capa.style.setProperty('display', 'flex', 'important');
        capa.style.setProperty('visibility', 'visible', 'important');
        capa.style.setProperty('opacity', '1', 'important');
      }
    }
  }

  function enganchar() {
    revisar();
    addEventListener('resize', revisar);
    addEventListener('orientationchange', function () { revisar(); setTimeout(revisar, 200); setTimeout(revisar, 700); });
    try {
      if (window.visualViewport) {
        visualViewport.addEventListener('resize', revisar);
        visualViewport.addEventListener('scroll', revisar);
      }
    } catch (e) {}
    /* Solo mientras esta vertical: el barrido de lobby.js apaga a cada rato
       todo lo position:fixed con display:none!important y la capa hay que
       volver a encenderla. En horizontal este repaso no hace nada. */
    try { setInterval(function () { if (window.__mcVertical) revisar(); }, 500); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enganchar);
  else enganchar();
})();
