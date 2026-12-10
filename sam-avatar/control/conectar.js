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
      if (e.closest && e.closest('#padDer,#padIzq')) continue;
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


  var LISTA = [
    ['apuntar',   'APUNTAR', 0.660, 0.380],
    ['saltar',    'SALTAR',  0.720, 0.365],
    ['agacharse', 'AGACH',   0.780, 0.365],
    ['arrastrarse','ARRAST', 0.845, 0.385],
    ['disparar',  'FUEGO',   0.900, 0.450],
    ['picar',     'PICAR',   0.930, 0.560],
    ['construir', 'CONSTR',  0.700, 0.560],
    ['inventario','BOLSA',   0.760, 0.560],
    ['recoger',   'RECOGER', 0.820, 0.575],
    ['arma',      'ARMA',    0.880, 0.620],
    ['correr',    'CORRER',  0.930, 0.680],
    ['auto',      'AUTO',    0.720, 0.700],
    ['emote',     'EMOTE',   0.780, 0.700],
    ['senalar',   'SENAL',   0.840, 0.730],
    ['marcar',    'MARCAR',  0.900, 0.760],
    ['deslizar',  'DESLIZ',  0.940, 0.820],
    ['menu',      'MENU',    0.760, 0.850],
    ['rumbo',     'RUMBO',   0.820, 0.870],
    ['materiales','MAT',     0.890, 0.900]];
  function rejilla() {
    var g = document.getElementById('padDer');
    if (!g) {
      g = document.createElement('div');
      g.id = 'padDer';
      g.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:7';
      document.body.appendChild(g);
    }
    g.innerHTML = '';
    LISTA.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.accion = it[0];
      b.textContent = it[1];
      b.style.cssText = 'position:fixed;left:' + (it[2] * 100) + 'vw;top:' + (it[3] * 100) + 'vh;transform:translate(-50%,-50%);width:9vh;height:9vh;border-radius:50%;border:2px solid #fff8;background:#0007;color:#fff;font-size:1.9vh;line-height:1;padding:0;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none';
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.style.background = '#3a7d3a'; mandar(it[0], 1); });
      b.addEventListener('pointerup', function (e) { e.preventDefault(); b.style.background = '#0007'; mandar(it[0], 0); });
      b.addEventListener('pointercancel', function () { b.style.background = '#0007'; mandar(it[0], 0); });
      g.appendChild(b);
    });
  }
  var autoOn = false, apuntando = false, chip = null;
  function aviso(txt) {
    if (!chip) {
      chip = document.createElement('div');
      chip.id = 'padChip';
      chip.style.cssText = 'position:fixed;left:50%;top:14vh;transform:translateX(-50%);background:#000a;color:#fff;padding:6px 12px;border-radius:14px;font:600 15px system-ui;z-index:9;pointer-events:none;display:none';
      document.body.appendChild(chip);
    }
    chip.textContent = txt;
    chip.style.display = 'block';
    clearTimeout(chip.__t);
    chip.__t = setTimeout(function () { chip.style.display = 'none'; }, 1400);
  }
  function ocultarChip() {
    if (chip) { clearTimeout(chip.__t); chip.style.display = 'none'; }
  }
  function pulsar(id) { var e = document.getElementById(id); if (e) { e.click(); return true; } return false; }
  function casillas() { return [...document.querySelectorAll('#bar button')]; }
  function siguienteArma() {
    var cs = casillas(); if (!cs.length) return false;
    var i = cs.findIndex(function (b) { return b.classList.contains('sel') || b.getAttribute('aria-pressed') === 'true'; });
    var n = cs[(i + 1) % cs.length]; n.click(); return true;
  }
  function tocarLienzo(tipo) {
    var c = document.querySelector('canvas'); if (!c) return false;
    var r = c.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    ['pointerdown', 'pointerup'].forEach(function (t) {
      c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerId: 1, pointerType: 'touch', isPrimary: true, button: tipo === 'fuego' ? 2 : 0, buttons: 1 }));
    });
    return true;
  }
  function materiales() {
    var cs = casillas();
    var n = cs.map(function (b) { return (b.title || '').replace('Casilla ', '') + ':' + (b.textContent || '0').trim(); }).join(' ');
    aviso('Materiales ' + (n || 'sin barra'));
    return true;
  }
  function mandar(k, v) {
    try {
      var a = window.__accion, p = window.__postura, j = window.__joy, cam = window.__samAvatar && window.__samAvatar.camara;
      if (k === 'saltar' && a) return a.salto(!!v);
      if (k === 'agacharse' && a) return a.abajo(!!v);
      if (!v) return;
      if (k === 'construir') { pulsar('bBuild'); aviso('Construir'); return; }
      if (k === 'inventario') { pulsar('bInv'); aviso('Inventario'); return; }
      if (k === 'menu') { pulsar('bMenu'); aviso('Menu'); return; }
      if (k === 'arma') { if (window.__juego) { var n2 = window.__juego.slot((window.__juego.slotActual() + 1) % 9); aviso('Arma: casilla ' + (n2 + 1)); } else siguienteArma(); return; }
      if (k === 'arrastrarse') { if (p) { p.set(p.get() === 2 ? 0 : 2); aviso('Arrastrarse: ' + (p.get() === 2 ? 'si' : 'no')); } return; }
      if (k === 'auto') { autoOn = !autoOn; if (j) j.y = autoOn ? -1 : 0; aviso('Correr solo: ' + (autoOn ? 'si' : 'no')); return; }
      if (k === 'apuntar') { apuntando = !apuntando; if (cam) cam.fov = apuntando ? 45 : 75, cam.updateProjectionMatrix(); aviso('Apuntar: ' + (apuntando ? 'si' : 'no')); return; }
      if (k === 'picar') { var ok = window.__juego && window.__juego.minar(); aviso(ok ? 'Pique: bloque roto' : 'Picar: nada delante'); return; }
      if (k === 'disparar') { var ok2 = window.__juego && window.__juego.poner(); aviso(ok2 ? 'Disparo: bloque puesto' : 'Disparar: nada delante'); return; }
      if (k === 'materiales') { materiales(); return; }
      if (k === 'correr') { var ok3 = window.__juego && window.__juego.empujar(0.35); aviso(ok3 ? 'Corriendo' : 'Correr: sin juego'); return; }
      if (k === 'recoger') { var ok5 = window.__juego && window.__juego.minar(); aviso(ok5 ? 'Recogido' : 'Recoger: nada cerca'); return; }
      if (k === 'emote') { aviso('Emote'); return; }
      if (k === 'senalar') { aviso('Senalando'); return; }
      if (k === 'marcar') {
        try {
          var T = window.__THREE__, jp = window.__juego && window.__juego.pos(), esc = window.__samAvatar && window.__samAvatar.escena;
          if (T && jp && esc) {
            var m = new T.Mesh(new T.ConeGeometry(0.6, 1.6, 12), new T.MeshBasicMaterial({ color: 0xffd23f }));
            m.position.set(jp.x, jp.y + 2.6, jp.z);
            m.rotation.x = Math.PI;
            esc.add(m);
            aviso('Lugar marcado en ' + Math.round(jp.x) + ',' + Math.round(jp.z));
          } else aviso('Marcar: sin escena');
        } catch (e) { aviso('Marcar: ' + e.message); }
        return;
      }
      if (k === 'deslizar') { var ok4 = window.__juego && window.__juego.empujar(0.9); aviso(ok4 ? 'Deslizandose' : 'Deslizar: sin juego'); return; }
      if (k === 'rumbo') { var p2 = window.__juego && window.__juego.pos(); aviso(p2 ? 'Rumbo: ' + Math.round(((p2.yaw * 180 / Math.PI) % 360 + 360) % 360) + ' grados' : 'Rumbo: sin juego'); return; }
    } catch (e) { aviso('Error: ' + (e && e.message)); }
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
