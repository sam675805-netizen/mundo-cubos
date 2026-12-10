// Puente entre el control y el juego: stick a la izquierda, 19 botones a la derecha.
(function () {
  if (window.__montarPad) return;
  var CLAVE = 'mundo-cubos:hud';
  function leer() { try { return localStorage.getItem(CLAVE) || 'fuera'; } catch (e) { return 'fuera'; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) {} }
  var estado = leer();
  var izq = null, der = null, boton = null, gear = null;

  var KEEP = { gl: 1, zone: 1, cross: 1, hearts: 1, bar: 1, mm: 1, dmg: 1, tip: 1, bPadHud: 1, bPadEdit: 1, padIzq: 1, padDer: 1 };
  function limpiarHud() {
    if (!document.body.classList.contains('pad-limpio')) return;
    var nodos = document.querySelectorAll('body *');
    for (var i = 0; i < nodos.length; i++) {
      var e = nodos[i];
      if (e.id === 'bPadHud' || e.id === 'bPadEdit' || e.id === 'padIzq' || e.id === 'padDer') continue;
      if (KEEP[e.id] || e.__padOculto) continue;
      var cs = getComputedStyle(e);
      if (cs.position !== 'fixed' || cs.display === 'none') continue;
      var r = e.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      e.style.setProperty('display', 'none', 'important');
      e.__padOculto = true;
    }
  }
  var IDS_MUERTOS = ['bMenuBib','bChat','bVoice','bMenu','bBuild','bAcc','bDron','bTex','bPos','bVistaSam','recBtn','mcSalir','mcCtrl','ambQ','bMic','bInv','mcdr-btn'];
  function reglaFija() {
    if (document.getElementById('padCss')) return;
    var st = document.createElement('style');
    st.id = 'padCss';
    st.textContent = 'body.pad-limpio #' + IDS_MUERTOS.join(',body.pad-limpio #') + '{display:none !important}';
    document.head.appendChild(st);
  }
  function vigilar() {
    if (window.__padObs) return;
    window.__padObs = new MutationObserver(function () { limpiarHud(); });
    window.__padObs.observe(document.body, { childList: true, subtree: true });
  }
  setInterval(limpiarHud, 300);

  function aplicar(v) {
    document.body.classList.toggle('pad-limpio', v === 'fuera');
    reglaFija(); vigilar();
    if (v === 'fuera') limpiarHud();
    guardar(v);
    if (boton) boton.textContent = v === 'fuera' ? '\u25a3' : '\u2630';
  }

  function botones(html, top) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = html;
    b.style.cssText = 'position:fixed;left:6px;top:calc(max(6px,env(safe-area-inset-top)) + ' + top + 'px);width:34px;height:34px;border-radius:17px;border:2px solid #fff6;background:#0007;color:#fff;font-size:16px;line-height:1;z-index:9;padding:0';
    return b;
  }

  function marco(id, css, src) {
    var f = document.createElement('iframe');
    f.id = id;
    f.src = src;
    f.setAttribute('aria-label', 'Control');
    f.style.cssText = css;
    document.body.appendChild(f);
    return f;
  }

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d) return;
    try {
      if (d.tipo === 'pad' && d.sticks && d.sticks.move) {
        var j = window.__joy;
        if (j) { j.x = d.sticks.move.x || 0; j.y = d.sticks.move.y || 0; }
      }
      if (d.tipo === 'accion') {
        var a = window.__accion;
        var k = d.accion, on = !!d.on;
        if (a) {
          if (k === 'saltar') a.salto(on);
          else if (k === 'agacharse') a.abajo(on);
          else if (k === 'disparar' && on && a.disparar) a.disparar();
          else if (k === 'picar' && on && a.picar) a.picar();
        }
      }
    } catch (err) {}
  });


  var LISTA = [['apuntar','APUNTAR'],['saltar','SALTAR'],['agacharse','AGACH'],['arrastrarse','ARRAST'],
    ['disparar','FUEGO'],['picar','PICAR'],['construir','CONSTR'],['inventario','BOLSA'],
    ['recoger','RECOGER'],['arma','ARMA'],['correr','CORRER'],['auto','AUTO'],
    ['emote','EMOTE'],['senalar','SENAL'],['marcar','MARCAR'],['deslizar','DESLIZ'],
    ['menu','MENU'],['rumbo','RUMBO'],['materiales','MAT']];
  function rejilla() {
    var g = document.getElementById('padDer');
    if (!g) {
      g = document.createElement('div');
      g.id = 'padDer';
      g.style.cssText = 'position:fixed;right:0.6vw;bottom:12vh;display:grid;grid-template-columns:repeat(7,9vh);grid-auto-rows:9vh;gap:1vh 0.6vh;pointer-events:none;z-index:7';
      document.body.appendChild(g);
    }
    g.innerHTML = '';
    LISTA.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.accion = it[0];
      b.textContent = it[1];
      b.style.cssText = 'width:9vh;height:9vh;border-radius:50%;border:2px solid #fff8;background:#0007;color:#fff;font-size:1.9vh;line-height:1;margin:auto;padding:0;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none';
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.style.background = '#3a7d3a'; mandar(it[0], 1); });
      b.addEventListener('pointerup', function (e) { e.preventDefault(); b.style.background = '#0007'; mandar(it[0], 0); });
      b.addEventListener('pointercancel', function () { b.style.background = '#0007'; mandar(it[0], 0); });
      g.appendChild(b);
    });
  }
  function mandar(k, v) {
    try {
      var a = window.__accion;
      if (a) {
        if (k === 'saltar') a.salto(!!v);
        else if (k === 'agacharse') a.abajo(!!v);
        else if (k === 'disparar' && v && a.disparar) a.disparar();
        else if (k === 'picar' && v && a.picar) a.picar();
      }
    } catch (e) {}
  }

  function montar() {
    var base = 'sam-avatar/control/';
    if (!izq) izq = marco('padIzq', 'position:fixed;left:0;bottom:0;width:34vw;height:50vh;border:0;background:transparent;z-index:7;display:none', base + 'pad.html?v=6');
    rejilla();
    var viejo = document.getElementById('stick');
    if (viejo) viejo.style.display = 'none';
    izq.style.display = 'block';
    if (boton) boton.style.display = 'block';
    if (gear) gear.style.display = 'block';
    aplicar(estado);
  }

  window.__montarPad = function () { montar(); };

  function enJuego() {
    var b = document.getElementById('nmGo');
    if (!b) return true;
    var r = b.getBoundingClientRect();
    return r.width === 0 && r.height === 0;
  }
  function arrancar() {
    boton = botones('\u25a3', 6);
    boton.id = 'bPadHud';
    boton.setAttribute('aria-label', 'Mostrar u ocultar botones del juego');
    boton.style.display = 'none';
    boton.addEventListener('click', function () { aplicar(document.body.classList.contains('pad-limpio') ? 'dentro' : 'fuera'); });
    document.body.appendChild(boton);

    gear = botones('\u2699', 46);
    gear.id = 'bPadEdit';
    gear.setAttribute('aria-label', 'Editar control');
    gear.style.display = 'none';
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
