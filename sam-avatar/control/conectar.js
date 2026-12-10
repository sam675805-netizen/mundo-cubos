// Puente entre el control de la libreria (pad.html) y el juego.
(function () {
  if (window.__montarPad) return;
  var ifr = document.createElement('iframe');
  ifr.src = 'sam-avatar/control/pad.html?v=2';
  ifr.setAttribute('aria-label', 'Control');
  ifr.style.cssText = 'position:fixed;left:0;bottom:0;width:100vw;height:46vh;min-height:300px;border:0;background:transparent;z-index:7;display:none';
  document.body.appendChild(ifr);

  var gear = document.createElement('button');
  gear.id = 'bPadEdit';
  gear.type = 'button';
  gear.textContent = '\u2699';
  gear.setAttribute('aria-label', 'Editar control');
  gear.style.cssText = 'position:fixed;left:8px;bottom:calc(46vh + 8px);width:40px;height:40px;border-radius:20px;border:2px solid #fff8;background:#0008;color:#fff;font-size:20px;line-height:1;z-index:8;display:none;padding:0';
  document.body.appendChild(gear);

  var editando = false;
  gear.addEventListener('click', function () {
    editando = !editando;
    gear.style.background = editando ? '#2b5d2b' : '#0008';
    try { ifr.contentWindow.postMessage({ tipo: 'editar', on: editando }, '*'); } catch (e) {}
  });

  var volarPrev = false;
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d) return;
    if (d.tipo === 'pad') {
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
    }
  });

  window.__montarPad = function () {
    ifr.style.display = 'block';
    gear.style.display = 'block';
  };
  // El pad se monta cuando el jugador ya entro al juego, no antes: si el iframe
  // tapa la pantalla de inicio, se come el toque del boton y el navegador nunca
  // recibe el gesto que pide pantalla completa.
  function enJuego() {
    var b = document.getElementById('nmGo');
    if (!b) return true;
    var r = b.getBoundingClientRect();
    return r.width === 0 && r.height === 0;
  }
  function arrancar() {
    var b = document.getElementById('nmGo');
    if (b) b.addEventListener('click', function () { setTimeout(window.__montarPad, 400); }, true);
    var t = setInterval(function () {
      if (enJuego()) { window.__montarPad(); clearInterval(t); }
    }, 800);
    setTimeout(function () { clearInterval(t); }, 30000);
  }
  try {
    if (('ontouchstart' in window) || navigator.maxTouchPoints > 0) {
      if (document.readyState === 'complete') arrancar(); else addEventListener('load', arrancar);
    }
  } catch (e) {}
})();
