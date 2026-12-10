// Puente entre el control de la libreria (pad.html) y el juego.
(function () {
  if (window.__montarPad) return;
  var ifr = document.createElement('iframe');
  ifr.src = 'sam-avatar/control/pad.html?v=1';
  ifr.setAttribute('aria-label', 'Control');
  ifr.style.cssText = 'position:fixed;left:0;bottom:0;width:360px;max-width:100vw;height:330px;max-height:52vh;border:0;background:transparent;z-index:7;display:none';
  document.body.appendChild(ifr);
  var volarPrev = false;
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.tipo !== 'pad') return;
    try {
      var j = window.__joy, a = window.__accion;
      if (j && d.sticks && d.sticks.move) {
        j.x = d.sticks.move.x || 0;
        j.y = d.sticks.move.y || 0;
      }
      if (!a || !d.buttons) return;
      if ('saltar' in d.buttons) a.salto(!!d.buttons.saltar);
      if ('abajo' in d.buttons) a.abajo(!!d.buttons.abajo);
      var v = !!d.buttons.volar;
      if (v && !volarPrev) a.volar();
      volarPrev = v;
    } catch (err) {}
  });
  window.__montarPad = function () { ifr.style.display = 'block'; };
  try {
    if (('ontouchstart' in window) || navigator.maxTouchPoints > 0) window.__montarPad();
  } catch (e) {}
})();
