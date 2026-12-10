// Puente entre el control de la libreria y el juego (montaje directo, sin iframe).
(function () {
  if (window.__montarPad) return;
  var CLAVE = 'mundo-cubos:hud';
  function leer() { try { return localStorage.getItem(CLAVE) || 'fuera'; } catch (e) { return 'fuera'; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) {} }
  var estado = leer();
  var box = null, pad = null, boton = null, gear = null;

  var KEEP = { gl: 1, zone: 1, cross: 1, hearts: 1, bar: 1, mm: 1, dmg: 1, tip: 1, bPadHud: 1, bPadEdit: 1, padBox: 1 };
  function limpiarHud() {
    if (!document.body.classList.contains('pad-limpio')) return;
    var nodos = document.querySelectorAll('body *');
    for (var i = 0; i < nodos.length; i++) {
      var e = nodos[i];
      if (e.id === 'padBox' || e.id === 'bPadHud' || e.id === 'bPadEdit') continue;
      if (KEEP[e.id]) continue;
      if (e.__padOculto) continue;
      if (box && box.contains(e)) continue;
      var cs = getComputedStyle(e);
      if (cs.position !== 'fixed' || cs.display === 'none') continue;
      var r = e.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      e.style.setProperty('display', 'none', 'important');
      e.__padOculto = true;
    }
  }
  setInterval(limpiarHud, 900);

  function aplicar(v) {
    document.body.classList.toggle('pad-limpio', v === 'fuera');
    if (v === 'fuera') limpiarHud();
    guardar(v);
    if (boton) boton.textContent = v === 'fuera' ? '\u25a3' : '\u2630';
  }

  function botones(html) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = html;
    b.style.cssText = 'position:fixed;left:6px;width:34px;height:34px;border-radius:17px;border:2px solid #fff6;background:#0007;color:#fff;font-size:16px;line-height:1;z-index:9;padding:0';
    return b;
  }

  var LAYOUT = {
    move:   { x: 0.11, y: 0.72, size: 0.19 },
    saltar: { x: 0.945, y: 0.40, size: 0.09 },
    volar:  { x: 0.945, y: 0.58, size: 0.09 },
    abajo:  { x: 0.945, y: 0.76, size: 0.09 }
  };

  function montar() {
    var base = new URL('sam-avatar/control/', location.href).href;
    if (!document.getElementById('ctlCss')) {
      var l = document.createElement('link');
      l.id = 'ctlCss'; l.rel = 'stylesheet'; l.href = base + 'controller.css';
      document.head.appendChild(l);
    }
    box = document.getElementById('padBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'padBox';
      box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:7';
      document.body.appendChild(box);
    }
    var st = document.createElement('style');
    st.textContent = '#padBox,#padBox *{pointer-events:auto}#padBox{pointer-events:none}';
    document.head.appendChild(st);

    Promise.all([import(base + 'pad-local.js'), import(base + 'layouts.js')]).then(function (m) {
      var L = m[1].layouts.simple({ movement: 'stick', buttons: ['SALTAR', 'VOLAR', 'ABAJO'], orientation: 'landscape' });
      pad = m[0].createPad(box, L.controls, { layout: LAYOUT });
      pad.onInput(function (s) {
        try {
          var j = window.__joy, a = window.__accion;
          if (j && s.sticks && s.sticks.move) { j.x = s.sticks.move.x || 0; j.y = s.sticks.move.y || 0; }
          if (!a || !s.buttons) return;
          if ('saltar' in s.buttons) a.salto(!!s.buttons.saltar);
          if ('abajo' in s.buttons) a.abajo(!!s.buttons.abajo);
          if (s.buttons.volar) a.volar();
        } catch (e) {}
      });
      window.__pad = pad;
      var viejo = document.getElementById('stick');
      if (viejo) viejo.style.display = 'none';
      aplicar(estado);
    }).catch(function () {
      if (box) box.style.display = 'none';
      var viejo = document.getElementById('stick');
      if (viejo) viejo.style.display = 'block';
    });
  }

  window.__montarPad = function () {
    if (!box) montar();
    if (boton) boton.style.display = 'block';
    if (gear) gear.style.display = 'block';
    aplicar(estado);
  };

  function enJuego() {
    var b = document.getElementById('nmGo');
    if (!b) return true;
    var r = b.getBoundingClientRect();
    return r.width === 0 && r.height === 0;
  }
  function arrancar() {
    boton = botones('\u25a3');
    boton.id = 'bPadHud';
    boton.setAttribute('aria-label', 'Mostrar u ocultar botones del juego');
    boton.style.top = 'calc(max(6px,env(safe-area-inset-top)) + 6px)';
    boton.style.display = 'none';
    boton.addEventListener('click', function () { aplicar(document.body.classList.contains('pad-limpio') ? 'dentro' : 'fuera'); });
    document.body.appendChild(boton);

    gear = botones('\u2699');
    gear.id = 'bPadEdit';
    gear.setAttribute('aria-label', 'Editar control');
    gear.style.top = 'calc(max(6px,env(safe-area-inset-top)) + 46px)';
    gear.style.display = 'none';
    gear.addEventListener('click', function () {
      if (!pad) return;
      var on = !gear.__on;
      gear.__on = on;
      gear.style.background = on ? '#2b5d2b' : '#0007';
      try { pad.setEditing(on); } catch (e) {}
    });
    document.body.appendChild(gear);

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
