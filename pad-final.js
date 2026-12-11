/* Pad de controles Mundo Cubos - version final.
   Cada boton es un elemento propio con su icono, su etiqueta y su accion.
   Nada de recortes de lamina: por eso no se corta ni se duplica nada. */
(function () {
  if (window.__padFinal) return; window.__padFinal = 1;
  var VW = 1600, VH = 720;

  var BOT_VIEJO = [
    { k: 'emotes',    n: 'EMOTES',         x: 420,  y: 110, s: 96,  ic: 'emote' },
    { k: 'inventario',n: 'MOCHILA',        x: 110,  y: 250, s: 96,  ic: 'mochila' },
    { k: 'chat',      n: 'CHAT',           x: 250,  y: 330, s: 96,  ic: 'chat' },
    { k: 'voz',       n: 'BOCINA',         x: 110,  y: 400, s: 96,  ic: 'bocina' },
    { k: 'correr',    n: 'CORRER',         x: 250,  y: 480, s: 96,  ic: 'correr' },
    { k: 'mover',     n: 'MOVERSE',        x: 150,  y: 600, s: 130, ic: 'mover' },
    { k: 'arma',      n: 'ARMA',   x: 1050, y: 200, s: 96,  ic: 'arma' },
    { k: 'apuntar',   n: 'MIRILLA',        x: 1150, y: 330, s: 96,  ic: 'mira' },
    { k: 'marcar',    n: 'MARCAR',         x: 1170, y: 500, s: 96,  ic: 'marcar' },
    { k: 'recargar',  n: 'RECARGAR',       x: 1300, y: 500, s: 96,  ic: 'recargar' },
    { k: 'evolucion', n: 'EVOLUCION',      x: 1440, y: 300, s: 96,  ic: 'evolucion' },
    { k: 'agacharse', n: 'AGACHADO',       x: 1440, y: 430, s: 96,  ic: 'agachar' },
    { k: 'curar',     n: 'CURAR',          x: 1040, y: 630, s: 96,  ic: 'curar' },
    { k: 'picar',     n: 'PICAR',          x: 1170, y: 630, s: 96,  ic: 'picar' },
    { k: 'cuerpo',    n: 'CUERPO',x: 1300, y: 630, s: 96,  ic: 'cuerpo' },
  ];

  var PAISAJE = [
    { k: 'emotes',    n: 'EMOTES',         x: 229,  y: 67,  s: 34,  ic: 'emote' },
    { k: 'inventario',n: 'MOCHILA',        x: 90,   y: 130, s: 34,  ic: 'mochila' },
    { k: 'chat',      n: 'CHAT',           x: 153,  y: 166, s: 34,  ic: 'chat' },
    { k: 'voz',       n: 'BOCINA',         x: 89,   y: 198, s: 34,  ic: 'bocina' },
    { k: 'correr',    n: 'CORRER',         x: 153,  y: 234, s: 34,  ic: 'correr' },
    { k: 'mover',     n: 'MOVERSE',        x: 108,  y: 288, s: 40,  ic: 'mover' },
    { k: 'w1',        n: '1',              x: 760,  y: 72,  s: 30,  ic: 'arma' },
    { k: 'w2',        n: '2',              x: 722,  y: 72,  s: 30,  ic: 'arma' },
    { k: 'w3',        n: '3',              x: 684,  y: 72,  s: 30,  ic: 'arma' },
    { k: 'w4',        n: '4',              x: 646,  y: 72,  s: 30,  ic: 'arma' },
    { k: 'apuntar',   n: 'MIRILLA',        x: 558,  y: 166, s: 34,  ic: 'mira' },
    { k: 'saltar',    n: 'SALTAR',         x: 625,  y: 166, s: 34,  ic: 'saltar' },
    { k: 'marcar',    n: 'MARCAR',         x: 567,  y: 243, s: 34,  ic: 'marcar' },
    { k: 'recargar',  n: 'RECARGAR',       x: 625,  y: 243, s: 34,  ic: 'recargar' },
    { k: 'evolucion', n: 'EVOLUCION',      x: 688,  y: 153, s: 34,  ic: 'evolucion' },
    { k: 'agacharse', n: 'AGACHADO',       x: 688,  y: 211, s: 34,  ic: 'agachar' },
    { k: 'curar',     n: 'CURAR',          x: 508,  y: 301, s: 34,  ic: 'curar' },
    { k: 'picar',     n: 'PICAR',          x: 567,  y: 301, s: 34,  ic: 'picar' },
    { k: 'cuerpo',    n: 'CUERPO',         x: 626,  y: 301, s: 34,  ic: 'cuerpo' },
    { k: 'disparar',  n: 'DISPARAR',       x: 693,  y: 288, s: 40,  ic: 'fuego' }
  ];
  var RETRATO = [
    { k: 'emotes',    n: 'EMOTES',         x: 35, y: 980,  s: 112, ic: 'emote' },
    { k: 'inventario',n: 'MOCHILA',        x: 35, y: 1125, s: 112, ic: 'mochila' },
    { k: 'chat',      n: 'CHAT',           x: 160, y: 1125, s: 112, ic: 'chat' },
    { k: 'voz',       n: 'BOCINA',         x: 35, y: 1270, s: 112, ic: 'bocina' },
    { k: 'correr',    n: 'CORRER',         x: 160, y: 1270, s: 112, ic: 'correr' },
    { k: 'mover',     n: 'MOVERSE',        x: 10, y: 1430, s: 300, ic: 'mover' },
    { k: 'arma',      n: 'ARMA',   x: 567, y: 930,  s: 112, ic: 'arma' },
    { k: 'apuntar',   n: 'MIRILLA',        x: 585, y: 1060, s: 112, ic: 'mira' },
    { k: 'marcar',    n: 'MARCAR',         x: 745, y: 1060, s: 112, ic: 'marcar' },
    { k: 'recargar',  n: 'RECARGAR',       x: 585, y: 1190, s: 112, ic: 'recargar' },
    { k: 'evolucion', n: 'EVOLUCION',      x: 745, y: 1190, s: 112, ic: 'evolucion' },
    { k: 'agacharse', n: 'AGACHADO',       x: 585, y: 1320, s: 112, ic: 'agachar' },
    { k: 'curar',     n: 'CURAR',          x: 745, y: 1320, s: 112, ic: 'curar' },
    { k: 'picar',     n: 'PICAR',          x: 585, y: 1450, s: 112, ic: 'picar' },
    { k: 'cuerpo',    n: 'CUERPO',x: 715, y: 1450, s: 112, ic: 'cuerpo' },
    { k: 'saltar',    n: 'SALTAR',         x: 585, y: 800,  s: 112, ic: 'saltar' },
    { k: 'disparar',  n: 'DISPARAR',       x: 675, y: 1580, s: 210, ic: 'fuego' }
  ];
  var GRUPO_IZQ = ['inventario', 'chat', 'voz', 'correr', 'mover'];
  var GRUPO_DER = ['apuntar', 'saltar', 'marcar', 'recargar',
                   'evolucion', 'agacharse', 'curar', 'picar', 'cuerpo', 'disparar'];
  var BOT = PAISAJE, VW = 1600, VH = 720;

  var ICO = {
    emote:    '<circle cx="12" cy="12" r="8"/><path d="M9 10h.01M15 10h.01"/><path d="M8.5 14.5c1.6 1.6 5.4 1.6 7 0"/>',
    mochila:  '<rect x="5" y="8" width="14" height="12" rx="2"/><path d="M9 8V6a3 3 0 016 0v2"/><path d="M9 14h6"/>',
    chat:     '<path d="M4 5h16v11H9l-5 4z"/>',
    bocina:   '<path d="M4 10v4h3l5 4V6L7 10H4z"/><path d="M16 9a4 4 0 010 6"/>',
    correr:   '<circle cx="15" cy="5" r="2"/><path d="M8 21l3-5 3 2 2-6"/><path d="M5 12l4-3 4 1"/>',
    mover:    '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    arma:     '<path d="M4 9h13l3 3-3 3H4z"/><path d="M8 15v4"/><path d="M17 6l3-3"/>',
    mira:     '<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    marcar:   '<path d="M12 21s6-6.5 6-11a6 6 0 10-12 0c0 4.5 6 11 6 11z"/><circle cx="12" cy="10" r="2"/>',
    recargar: '<path d="M4 12a8 8 0 0113.7-5.7"/><path d="M18 3v4h-4"/><path d="M20 12a8 8 0 01-13.7 5.7"/><path d="M6 21v-4h4"/>',
    evolucion:'<path d="M12 3l2.6 5.6L21 9.6l-4.6 4.2 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.6l6.4-1z"/>',
    agachar:  '<path d="M12 4v15"/><path d="M6 13l6 6 6-6"/>',
    curar:    '<path d="M12 5v14M5 12h14"/>',
    picar:    '<path d="M5 19L17 7"/><path d="M13 4c4 0 7 3 7 7-3-2-6-2-9 0"/>',
    cuerpo:   '<path d="M4 8h10"/><path d="M4 14h16"/><path d="M16 5l4 3-4 3"/>',
    saltar:   '<path d="M12 4v10"/><path d="M7 9l5-5 5 5"/><path d="M5 20h14"/>',
    fuego:    '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'
  };

  function css() {
    if (document.getElementById('padFinalCss')) return;
    var st = document.createElement('style'); st.id = 'padFinalCss';
    st.textContent = [
      '#padF{position:fixed;inset:0;pointer-events:none;z-index:8;overflow:hidden}',
      '#padF .pf{position:absolute;display:flex;flex-direction:column;align-items:center;pointer-events:none;',
      'transform:translate(-50%,-50%);-webkit-tap-highlight-color:transparent}',
      '#padF .pf .d{position:relative;border-radius:50%;background:rgba(0,0,0,.42);',
      'box-shadow:0 0 0 3px rgba(255,255,255,.62),inset 0 0 0 1px rgba(255,255,255,.25);',
      'display:flex;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;',
      'transition:transform .06s ease,background .06s ease}',
      '#padF .pf .d svg{width:56%;height:56%;display:block;fill:none;stroke:#fff;stroke-width:2.1;',
      'stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 2px rgba(0,0,0,.8))}',
      '#padF .pf .t{margin-top:.5em;font:700 .72em/1 system-ui,Segoe UI,Roboto,sans-serif;color:#fff;',
      'letter-spacing:.02em;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 4px #000;pointer-events:none}',
      '#padF .pf.on .d{background:rgba(255,255,255,.85);transform:scale(.93)}',
      '#padF .pf.on .d svg{stroke:#111}',
      '#padF .pf.grande .d{box-shadow:0 0 0 4px rgba(255,255,255,.75),inset 0 0 0 1px rgba(255,255,255,.3)}',
      '#padF .pf.mover .d{background:rgba(0,0,0,.35)}',
      '#padF .pf.off .d{opacity:.38;box-shadow:0 0 0 3px rgba(255,255,255,.22)}',
      '#padF .pf.off .t{opacity:.45}',
      '#padF .pf.fijo .d{background:rgba(255,214,10,.92);box-shadow:0 0 0 3px rgba(255,214,10,.85),0 0 12px rgba(255,214,10,.7)}',
      '#padF .pf.fijo .d svg{stroke:#111}'
    ].join('');
    document.head.appendChild(st);
  }

  var modoActual = '';
  function modo() { return (window.innerHeight > window.innerWidth * 1.15) ? 'retrato' : 'paisaje'; }
  function zona() {
    var W = window.innerWidth, H = window.innerHeight;
    var s = W / VW;
    var alto = VH * s;
    var y0 = H - alto;
    if (y0 < 0) { s = H / VH; alto = H; y0 = 0; }
    return { s: s, y0: y0 };
  }

  var toast = null, tT = null;
  function aviso(txt) {
    if (!toast) {
      toast = document.createElement('div');
      toast.style.cssText = 'position:fixed;left:50%;bottom:14%;transform:translateX(-50%);z-index:9;' +
        'background:rgba(0,0,0,.75);color:#fff;font:700 13px system-ui,sans-serif;padding:7px 14px;' +
        'border-radius:14px;pointer-events:none;opacity:0;transition:opacity .15s';
      document.body.appendChild(toast);
    }
    toast.textContent = txt; toast.style.opacity = 1;
    clearTimeout(tT); tT = setTimeout(function () { toast.style.opacity = 0; }, 1100);
  }

  function accion(k, on) {
    var a = window.__accion || {}, j = window.__juego, cam = window.__samAvatar && window.__samAvatar.camara;
    try {
      if (k === 'saltar') {
        // Sam (11 dic, 03:16): el doble toque de SALTAR vuela SOLO en creativo.
        if (on) {
          try {
            var mc = window.__w && window.__w.me;
            if (mc && mc.mode === 'creative') {
              var ahora2 = performance.now();
              if (ahora2 - (window.__mcLastJump || 0) < 420) {
                try {
                  var av = window.__accion && window.__accion.volar;
                  if (typeof av === 'function') av();
                  else if (typeof window.toggleFly === 'function') window.toggleFly();
                } catch (e2) {}
              }
              window.__mcLastJump = ahora2;
            }
          } catch (e) {}
        }
        try {
          window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'Space', key: ' ', bubbles: true }));
        } catch (e) {}
        return;
      }
      if (k === 'agacharse') {
        if (!on) return;
        var P = window.__postura;
        if (!P) { if (a.abajo) a.abajo(true); return; }
        var p0 = P.get();
        if (p0 === 1) { P.set(0); } else { P.set(1); }
        var bA = document.querySelector('#padF [data-k="agacharse"]');
        if (bA) { if (P.get() === 1) bA.classList.add('fijo'); else bA.classList.remove('fijo'); }
        return aviso(P.get() === 1 ? 'Agachado' : 'De pie');
      }
      if (k === 'disparar') { if (on && a.disparar) a.disparar(); else if (on) aviso('Disparar no esta en este build'); return; }
      if (k === 'picar') {
        if (a.picar) return a.picar(!!on);
        if (on && j && j.minar) j.minar();
        return;
      }
      // Sam (11 dic): BOCINA ahora abre el panel de voz (microfono y escuchar,
      // cada uno se silencia por separado) en vez de grabar una nota de voz.
      if (k === 'voz') {
        if (!on) return;
        if (window.__vozPanel) { window.__vozPanel(); return aviso('Voz'); }
        return pulsar('bVoice', 'Voz');
      }
      if (k === 'correr') {
        // Igual que el Modo Correr "Auto" de Free Fire: un toque corre y sigue corriendo
        // aunque sueltes; otro toque vuelve a caminar.
        // Causa del boton muerto original: physics() recalcula me.vx/me.vz cada cuadro
        // desde teclas+joystick, asi que empujar() se borraba en el frame siguiente.
        // Se usa la misma tecla que ya da carrera en el juego: ControlLeft.
        if (!on) return;                      // soltar no cambia nada: el modo es de un toque
        corriendoAuto = !corriendoAuto;
        try {
          window.dispatchEvent(new KeyboardEvent(corriendoAuto ? 'keydown' : 'keyup',
            { code: 'ControlLeft', key: 'Control', bubbles: true }));
        } catch (e) {}
        try {
          var be = document.querySelector('#padF [data-k="correr"]');
          if (be) { if (corriendoAuto) be.classList.add('fijo'); else be.classList.remove('fijo'); }
        } catch (e) {}
        // Sam: al apagar correr, el avance automatico se suelta en el acto.
        if (!corriendoAuto && !joyTocado) { var jf = window.__joy; if (jf) { jf.x = 0; jf.y = 0; } }
        return aviso(corriendoAuto ? 'Corriendo: otro toque para parar' : 'Caminando');
      }
      if (!on) return;
      if (k === 'arma') {
        if (j && j.slot && j.slotActual) { var n = j.slot((j.slotActual() + 1) % 9); aviso('Arma ' + (n + 1)); }
        else aviso('Cambiar arma'); return;
      }
      if (k === 'w4') {
        // Sam: la cuarta no es la puerta, es el PUNO. Se elige una casilla vacia.
        var meP = window.__w && window.__w.me;
        if (meP && meP.hot && j && j.slot) {
          for (var pi = 8; pi >= 0; pi--) {
            if (!meP.hot[pi]) {
              j.slot(pi);
              var tw = document.querySelectorAll('#padF [data-k^="w"]');
              for (var wi2 = 0; wi2 < tw.length; wi2++) tw[wi2].classList.toggle('fijo', tw[wi2].getAttribute('data-k') === 'w4');
              return aviso('Puno');
            }
          }
        }
        return aviso('Puno: sin casilla libre');
      }
      if (/^w[1-4]$/.test(k)) {
        // Sam: las armas se eligen directo, sin ir ciclando con un solo boton.
        var idx = parseInt(k.charAt(1), 10) - 1;
        if (j && j.slot) {
          j.slot(idx);
          var todos = document.querySelectorAll('#padF [data-k^="w"]');
          for (var wi = 0; wi < todos.length; wi++) todos[wi].classList.toggle('fijo', wi === idx);
          return aviso('Arma ' + (idx + 1));
        }
        return aviso('Arma ' + (idx + 1) + ': sin juego');
      }
      if (k === 'apuntar') {
        apuntando = !apuntando;
        if (cam) { cam.fov = apuntando ? 45 : 75; if (cam.updateProjectionMatrix) cam.updateProjectionMatrix(); }
        return aviso(apuntando ? 'Mira fija' : 'Mira normal');
      }
      if (k === 'marcar') {
        var T = window.THREE || (window.__THREE__ && window.__THREE__.Mesh ? window.__THREE__ : null), p = j && j.pos(), esc = window.__samAvatar && window.__samAvatar.escena;
        if (T && p && esc) {
          var m = new T.Mesh(new T.ConeGeometry(0.6, 1.6, 12), new T.MeshBasicMaterial({ color: 0xffd23f }));
          m.position.set(p.x, p.y + 2.6, p.z); m.rotation.x = Math.PI; esc.add(m);
          return aviso('Lugar marcado');
        }
        return aviso('Marcar: sin escena');
      }
      if (k === 'inventario') {
        try {
          var W = window.__w;
          if (W && W.buildInv) W.buildInv();
          var inv = document.getElementById('inv');
          if (inv) inv.style.display = 'flex';
        } catch (e) {}
        return aviso('Inventario');
      }
      if (k === 'chat') {
        // Sam: el boton CHAT abre la ventana de conversaciones propia, no la barra
        // nativa del juego (que se come la pantalla con el teclado).
        if (window.__mcChat && window.__mcChat.abrirLista) { window.__mcChat.abrirLista(); return aviso('Chat'); }
        return pulsar('bChat', 'Chat');
      }

      if (k === 'emotes') { if (window.__emote) { window.__emote(); return aviso('Emote'); } return aviso('Emotes: sin accion en este build'); }
      if (k === 'curar') {
        var W2 = window.__w;
        if (W2 && W2.me && typeof W2.me.hp === 'number') {
          var mx = W2.me.hpMax || 20;
          if (W2.me.hp >= mx) return aviso('Vida al maximo (' + W2.me.hp + '/' + mx + ')');
          W2.me.hp = Math.min(mx, W2.me.hp + 5);
          try { if (W2.drawHearts) W2.drawHearts(); } catch (e) {}
          if (W2.refreshBar) { try { W2.refreshBar(); } catch (e) {} }
          return aviso('Curado +5 (' + W2.me.hp + '/' + mx + ')');
        }
        return aviso('Curar');
      }
      if (k === 'recargar') { if (window.__recargar) { window.__recargar(); return aviso('Recargando'); } return aviso('Recargar: sin accion en este build'); }
      if (k === 'evolucion') { if (window.__evolucion) { window.__evolucion(); return aviso('Evolucion'); } return aviso('Evolucion: sin accion en este build'); }
      if (k === 'cuerpo') {
        if (!on) return;
        var P3 = window.__postura;
        if (!P3) return aviso('Cuerpo a tierra');
        if (P3.get() === 2) { P3.ciclo(); } else { P3.set(2); }
        var bC = document.querySelector('#padF [data-k="cuerpo"]');
        if (bC) { if (P3.get() === 2) bC.classList.add('fijo'); else bC.classList.remove('fijo'); }
        return aviso(P3.get() === 2 ? 'Cuerpo a tierra' : 'De pie');
      }
      if (k === 'mover') return;
    } catch (e) { aviso('Error: ' + (e && e.message)); }
  }
  var apuntando = false, corriendo = 0, corriendoAuto = false, joyTocado = false;
  // Sam (11 dic, 01:30): al apretar CORRER el personaje avanza solo hacia donde
  // esta mirando, sin empujar la rueda. Se empuja el mismo joystick que ya usa
  // physics() (joy.y = -1 es "adelante", igual que la W), solo si la rueda no se toca.
  (function avanceAuto() {
    try {
      requestAnimationFrame(avanceAuto);
      if (!corriendoAuto || joyTocado) return;
      var j = window.__joy;
      if (j && !(j.x === 0 && j.y === -1)) { j.x = 0; j.y = -1; }
    } catch (e) {}
  })();
  function pulsar(id, nombre) {
    var b = document.getElementById(id);
    if (b) { b.click(); aviso(nombre); } else aviso(nombre);
  }

  function montar() {
    css();
    var m = modo();
    modoActual = m;
    if (m === 'retrato') { BOT = RETRATO; VW = 900; VH = 1800; } else { BOT = PAISAJE; VW = 1600; VH = 720; }
    var z = document.getElementById('padF');
    if (!z) { z = document.createElement('div'); z.id = 'padF'; document.body.appendChild(z); }
    z.innerHTML = '';
    BOT.forEach(function (b) {
      var w = document.createElement('div');
      w.className = 'pf' + (b.k === 'disparar' ? ' grande' : '') + (b.k === 'mover' ? ' mover' : '');
      w.dataset.k = b.k;
      if (b.k === 'disparar' && !(window.__accion && window.__accion.disparar)) w.className += ' off';
      var esc = (m === 'paisaje');
      var bx = b.x;
      if (esc) {
        // Sam: la columna izquierda al ras del borde izquierdo y la derecha al ras
        // del borde derecho, a la misma altura, corriendo el grupo completo.
        if (GRUPO_IZQ.indexOf(b.k) >= 0) bx += -70;
        else if (GRUPO_DER.indexOf(b.k) >= 0) bx += 85;
      }
      w.style.left = (esc ? (bx / 800 * 100) + 'vw' : (b.x / VW * 100) + '%');
      w.style.top  = (esc ? (b.y / 360 * 100) + 'vh' : (b.y / VH * 100) + '%');
      w.style.fontSize = esc ? '1.05vw' : (b.s * 0.16) + 'px';
      var d = document.createElement('div');
      d.className = 'd';
      var lado = esc ? (b.s / 800 * 100) + 'vw' : (b.s / VW * 100) + 'vw';
      d.style.width = lado;
      d.style.height = lado;
      d.style.minWidth = '30px'; d.style.minHeight = '30px';
      if (b.k === 'mover') d.innerHTML = '<span class="kn" style="position:absolute;width:34%;height:34%;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 1px 4px rgba(0,0,0,.6);transition:transform .05s"></span>';
      else d.innerHTML = '<svg viewBox="0 0 24 24">' + ICO[b.ic] + '</svg>';
      var t = document.createElement('div');
      t.className = 't'; t.textContent = b.n;
      w.appendChild(d); w.appendChild(t);
      d.addEventListener('pointerdown', function (e) {
        e.preventDefault(); e.stopPropagation();
        w.classList.add('on');
        try { d.setPointerCapture(e.pointerId); } catch (x) {}
        accion(b.k, 1);
      });
      var fin = function (e) {
        if (!w.classList.contains('on')) return;
        w.classList.remove('on');
        accion(b.k, 0);
      };
      if (b.k === 'mover') {
        var joy = function (e) {
          joyTocado = true;
          var r = d.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          var dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
          var m = Math.sqrt(dx * dx + dy * dy); if (m > 1) { dx /= m; dy /= m; }
          // Con CORRER activo se lleva el joystick al tope de su direccion: el juego
          // solo da carrera cuando el recorrido pasa de 0.93, y el pulgar casi nunca
          // llega al borde. No cambia la direccion, solo la magnitud.
          if (corriendoAuto && m > 0.12) {
            var mm = Math.sqrt(dx * dx + dy * dy);
            if (mm > 0.001) { dx /= mm; dy /= mm; }
          }
          var j = window.__joy; if (j) { j.x = dx; j.y = dy; }
          var kn = d.querySelector('.kn');
          if (kn) kn.style.transform = 'translate(' + (dx * r.width * 0.26) + 'px,' + (dy * r.height * 0.26) + 'px)';
        };
        d.addEventListener('pointerdown', function (e) {
          e.preventDefault(); e.stopPropagation(); w.classList.add('on');
          try { d.setPointerCapture(e.pointerId); } catch (x) {}
          joy(e);
        });
        d.addEventListener('pointermove', function (e) { if (w.classList.contains('on')) { e.preventDefault(); joy(e); } });
        var soltar = function () {
          w.classList.remove('on');
          joyTocado = false;
          var j = window.__joy; if (j) { j.x = 0; j.y = 0; }
          var kn = d.querySelector('.kn'); if (kn) kn.style.transform = '';
        };
        d.addEventListener('pointerup', soltar); d.addEventListener('pointercancel', soltar);
      } else {
      d.addEventListener('pointerup', fin);
      d.addEventListener('pointercancel', fin);
      d.addEventListener('pointerleave', fin);
      }
      z.appendChild(w);
    });
    colocar();
  }

  function colocar() {
    var m = modo();
    if (m !== modoActual) {
      modoActual = m;
      if (m === 'retrato') { BOT = RETRATO; VW = 900; VH = 1800; }
      else { BOT = PAISAJE; VW = 1600; VH = 720; }
      montar();
      return;
    }
    var z = document.getElementById('padF');
    if (!z) return;
    // En paisaje el pad ya esta en vw/vh desde montar(): escalar aqui en px lo
    // encogia a 30 y rompia la proporcion que pide Sam. No se toca.
    if (m === 'paisaje') { z.style.top = '0px'; z.style.height = '100%'; return; }
    var q = zona();
    z.style.top = q.y0 + 'px';
    z.style.height = (VH * q.s) + 'px';
    var fs = Math.max(9, VW * q.s * 0.0165);
    var ns = z.querySelectorAll('.pf');
    for (var i = 0; i < ns.length; i++) {
      ns[i].style.fontSize = fs + 'px';
      var d = ns[i].querySelector('.d');
      var tam = parseFloat(BOT[i].s) * q.s;
      d.style.width = tam + 'px'; d.style.height = tam + 'px';
    }
  }

  function arrancar() {
    montar();
    window.addEventListener('resize', colocar);
    window.addEventListener('orientationchange', function () { setTimeout(colocar, 150); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', colocar);
    function enJuego() {
      // nunca encima del lobby: solo dentro del mundo
      var g = document.getElementById('nmGo');
      if (g && g.offsetParent !== null) return false;
      var lob = document.getElementById('nmPanel') || document.getElementById('nm');
      if (lob && lob.offsetParent !== null) return false;
      return !!(window.__juego || window.__enMundo === true);
    }
    setInterval(function () {
      var z = document.getElementById('padF');
      if (!z) { montar(); return; }
      if (!document.body.contains(z)) document.body.appendChild(z);
      if (enJuego()) { z.style.setProperty('display', 'block', 'important'); z.__padOculto = true; }
      else z.style.setProperty('display', 'none', 'important');
    }, 500);
    // el pad viejo de conectar.js esconde todo lo fixed cada 300 ms: nos defendemos
    var vig = function () {
      var z = document.getElementById('padF');
      if (!z) return;
      new MutationObserver(function () {
        if (z.style.display === 'none' && enJuego()) { z.style.setProperty('display', 'block', 'important'); z.__padOculto = true; }
      }).observe(z, { attributes: true, attributeFilter: ['style'] });
    };
    setTimeout(vig, 1200);
    var st = document.createElement('style');
    st.textContent = '#bJump,#bDown,#bFly,#bInv,#bMic,#bChat,#bSet,#bBuild,#bMenu,#mcSalir,#stick,#padDer button,#padMira,#padPanel,#bPadEdit,#bPadHud{display:none !important}';
    document.head.appendChild(st);
  }


  // ===== Pantalla completa + horizontal =====
  // El juego pide fullscreen dentro del click de nmGo, pero ese mismo click redirige
  // con ?w= y ?v= (location.href) y la recarga se lleva el gesto: al volver ya no hay
  // gesto de usuario y requestFullscreen falla en silencio. Se vuelve a pedir en el
  // primer toque real sobre la pagina, que si es gesto valido.
  var FS = (function () {
    var pedido = 0;
    function enFS() {
      return !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
    }
    function pedir() {
      if (enFS()) return;
      var el = document.documentElement;
      try {
        var r = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' })
              : (el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : null);
        if (r && r.catch) r.catch(function () {});
      } catch (e) {}
      try {
        if (screen.orientation && screen.orientation.lock) {
          var q = screen.orientation.lock('landscape');
          if (q && q.catch) q.catch(function () {});
        }
      } catch (e) {}
    }
    function reintentar() { setTimeout(pedir, 260); setTimeout(pedir, 900); }
    // primer toque en cualquier parte: gesto valido, se pide una sola vez por carga
    document.addEventListener('pointerdown', function () {
      if (pedido) return;
      pedido = 1;
      pedir(); reintentar();
    }, { capture: true, passive: true });
    // al girar o volver a la pestana, el lock se pierde: se vuelve a pedir
    window.addEventListener('orientationchange', function () { setTimeout(pedir, 320); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(pedir, 200); });
    return { pedir: pedir, enFS: enFS };
  })();

  // si la pestana pierde el foco o se oculta, se suelta la carrera para que no quede pegada
  function soltarCorrer() {
    if (!corriendoAuto) return;
    corriendoAuto = false;
    try { window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ControlLeft', key: 'Control', bubbles: true })); } catch (e) {}
    try { var be = document.querySelector('#padF [data-k="correr"]'); if (be) be.classList.remove('fijo'); } catch (e) {}
  }
  window.addEventListener('blur', soltarCorrer);
  document.addEventListener('visibilitychange', function () { if (document.hidden) soltarCorrer(); });

  function botonPantalla() {
    if (document.getElementById('bFS')) return;
    var b = document.createElement('div');
    b.id = 'bFS';
    b.textContent = '\u26F6';
    b.title = 'Pantalla completa';
    b.style.cssText = 'position:fixed;top:6px;right:6vw;z-index:2147483000;width:34px;height:34px;' +
      'border-radius:9px;background:rgba(0,0,0,.55);color:#fff;font:700 17px/34px system-ui,sans-serif;' +
      'text-align:center;pointer-events:auto;touch-action:manipulation;user-select:none;' +
      'box-shadow:0 1px 3px rgba(0,0,0,.5)';
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); });
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var d = document;
      if (FS.enFS()) {
        try { (d.exitFullscreen || d.webkitExitFullscreen || d.msExitFullscreen).call(d); } catch (x) {}
        return;
      }
      FS.pedir();
      setTimeout(function () {
        try {
          if (screen.orientation && screen.orientation.lock) {
            var q = screen.orientation.lock('landscape'); if (q && q.catch) q.catch(function () {});
          }
        } catch (x) {}
      }, 120);
    });
    b.__padOculto = true; // conectar.js barre y esconde todo position:fixed; el pad se defiende asi
    document.body.appendChild(b);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', botonPantalla);
  else botonPantalla();
  setTimeout(botonPantalla, 1500);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();

/* ---- 2026-12-11: los toques en la barra de casillas y en los botones no deben
   llegar al #zone del juego (antes burbujeaban y el toque terminaba poniendo un
   bloque encima de lo que mirabas: parecía que "no se podía colocar" y que el
   selector "seleccionaba todo"). ---- */
(function () {
  var EV = ['touchstart','touchmove','touchend','touchcancel','pointerdown','pointerup','mousedown','mouseup','click'];
  function aislar(el) {
    if (!el || el.__mcAislado) return;
    el.__mcAislado = true;
    EV.forEach(function (t) { el.addEventListener(t, function (e) { e.stopPropagation(); }, false); });
  }
  function repasa() {
    var bar = document.getElementById('bar');
    if (bar) { aislar(bar); [].forEach.call(bar.querySelectorAll('button'), aislar); }
    var pad = document.getElementById('padF');
    if (pad) { [].forEach.call(pad.querySelectorAll('.d, button'), aislar); }
    var st = document.getElementById('stick'); if (st) aislar(st);
  }
  repasa();
  setTimeout(repasa, 800);
  setTimeout(repasa, 2500);
  setInterval(repasa, 3000);
  window.__mcAislar = repasa;
})();

/* ---- 2026-12-11: los cuatro botones de armas llevan el dibujo real de su arma,
   copiado de la barra, y las cuatro armas dejan de repetirse abajo. ---- */
(function () {
  function copia() {
    var bar = document.getElementById('bar');
    if (!bar) return;
    var bs = bar.querySelectorAll('button');
    var d4 = document.querySelector('#padF [data-k="w4"] .d');
    if (d4 && !d4.querySelector('canvas')) {
      var c4 = document.createElement('canvas');
      c4.width = 48; c4.height = 48;
      c4.style.cssText = 'width:100%;height:100%;display:block';
      var g4 = c4.getContext('2d');
      g4.font = '34px serif'; g4.textAlign = 'center'; g4.textBaseline = 'middle';
      g4.fillText('\u270A', 24, 26);
      d4.innerHTML = '';
      d4.appendChild(c4);
    }
    for (var i = 0; i < 3; i++) {
      var destino = document.querySelector('#padF [data-k="w' + (i + 1) + '"] .d');
      if (destino && bs[i]) {
        var src = bs[i].querySelector('canvas');
        if (src && src.width > 4 && !destino.querySelector('canvas')) {
          var c = document.createElement('canvas');
          c.width = src.width; c.height = src.height;
          c.style.cssText = 'width:100%;height:100%;display:block';
          try { c.getContext('2d').drawImage(src, 0, 0); } catch (e) {}
          destino.innerHTML = '';
          destino.appendChild(c);
        }
        bs[i].style.setProperty('display', 'none', 'important');
      }
    }
  }
  setInterval(copia, 900);
  setTimeout(copia, 1500);
})();
