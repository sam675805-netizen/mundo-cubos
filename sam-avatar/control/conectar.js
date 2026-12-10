// Puente entre el control de la libreria (pad.html) y el juego.
(function () {
  if (window.__montarPad) return;
  var CLAVE = 'mundo-cubos:hud';
  function leer() { try { return localStorage.getItem(CLAVE) || 'fuera'; } catch (e) { return 'fuera'; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) {} }

  var ifr = document.createElement('iframe');
  ifr.src = 'sam-avatar/control/pad.html?v=3';
  ifr.setAttribute('aria-label', 'Control');
  ifr.style.cssText = 'position:fixed;left:0;bottom:0;width:100vw;height:52vh;min-height:300px;border:0;background:transparent;z-index:7;display:none';
  document.body.appendChild(ifr);

  var estilo = document.createElement('style');
  estilo.textContent =
    'body.pad-limpio .pbtn,body.pad-limpio #bPos,body.pad-limpio #bFly,body.pad-limpio #bJump,' +
    'body.pad-limpio #bDown,body.pad-limpio #mcCtrl,body.pad-limpio #mcBarra,' +
    'body.pad-limpio #bSet,body.pad-limpio #bChat,body.pad-limpio #bBuild,body.pad-limpio #bInv{display:none !important}';
  document.head.appendChild(estilo);

  function aplicar(v) {
    document.body.classList.toggle('pad-limpio', v === 'fuera');
    guardar(v);
    if (boton) boton.textContent = v === 'fuera' ? '\u25a3' : '\u2630';
  }
  var estado = leer();

  var boton = document.createElement('button');
  boton.id = 'bPadHud';
  boton.type = 'button';
  boton.setAttribute('aria-label', 'Mostrar u ocultar botones del juego');
  boton.style.cssText = 'position:fixed;left:6px;top:calc(max(6px,env(safe-area-inset-top)) + 6px);width:34px;height:34px;border-radius:17px;border:2px solid #fff6;background:#0007;color:#fff;font-size:16px;line-height:1;z-index:9;display:none;padding:0';
  boton.addEventListener('click', function () { aplicar(document.body.classList.contains('pad-limpio') ? 'dentro' : 'fuera'); });
  document.body.appendChild(boton);

  var gear = document.createElement('button');
  gear.id = 'bPadEdit';
  gear.type = 'button';
  gear.textContent = '\u2699';
  gear.setAttribute('aria-label', 'Editar control');
  gear.style.cssText = 'position:fixed;left:6px;top:calc(max(6px,env(safe-area-inset-top)) + 46px);width:34px;height:34px;border-radius:17px;border:2px solid #fff6;background:#0007;color:#fff;font-size:18px;line-height:1;z-index:9;display:none;padding:0';
  document.body.appendChild(gear);

  var editando = false;
  gear.addEventListener('click', function () {
    editando = !editando;
    gear.style.background = editando ? '#2b5d2b' : '#0007';
    try { ifr.contentWindow.postMessage({ tipo: 'editar', on: editando }, '*'); } catch (e) {}
  });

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

  window.__montarPad = function () {
    var viejo = document.getElementById('stick');
    if (viejo) viejo.style.display = 'none';
    ifr.style.display = 'block';
    gear.style.display = 'block';
    boton.style.display = 'block';
    aplicar(estado);
    setTimeout(function () {
      var W = ifr.contentWindow;
      if (!W || !W.__pad) {
        ifr.style.display = 'none';
        if (viejo) viejo.style.display = 'block';
        gear.style.display = 'none';
        boton.style.display = 'none';
        document.body.classList.remove('pad-limpio');
      }
    }, 3000);
  };

  function enJuego() {
    var b = document.getElementById('nmGo');
    if (!b) return true;
    var r = b.getBoundingClientRect();
    return r.width === 0 && r.height === 0;
  }
  function arrancar() {
    var b = document.getElementById('nmGo');
    if (b) b.addEventListener('click', function () { setTimeout(window.__montarPad, 400); }, true);
    var t = setInterval(function () { if (enJuego()) { window.__montarPad(); clearInterval(t); } }, 800);
    setTimeout(function () { clearInterval(t); }, 30000);
  }
  try {
    if (('ontouchstart' in window) || navigator.maxTouchPoints > 0) {
      if (document.readyState === 'complete') arrancar(); else addEventListener('load', arrancar);
    }
  } catch (e) {}
})();
