/* INSTINCT · chat legible para Mundo Cubos (v2 · v33 11 dic 2026)
   v33 11 dic 08:16 — Sam: "deja de mostrarse el chat grupal al jugar". Un solo cambio:
   el registro que iba encima del mundo arranca OCULTO al entrar y no se abre solo con
   los mensajes; se abre cuando el toca CHAT y se cierra con su ✕. Nada mas se toco.
   11 dic 07:3x — Sam: "el chat se supone que se ajusta su tamano manualmente... solo
   hazlo semi transparente pero no tanto". En esta version:
     - el fondo del panel baja de 96% a 84% de opacidad; el campo de escribir va casi opaco
     - el tirador para cambiar el tamano pasa a 30 px y se muda a la esquina de arriba a la
       derecha (el viejo, de 18 px abajo, caia encima de Contactos y del micro)
     - el tamano se guarda mientras se arrastra (mcChatBox) y ya no se recorta al 78%
   Qué hace, encima del chat que ya trae el juego:
     - un registro propio ARRIBA, ancho, fondo oscuro al 75% y texto blanco: 4 renglones
       · los mensajes de personas van arriba, con nombre y hora, y duran 90 s
       · el último que llega se queda fijo hasta que llegue otro
       · los de bots van abajo, en gris, y duran 9 s
     - aviso discreto: sobre ✉ y el nombre, sin el texto; al tocarlo abre el chat del mundo
     - contador de no leídos sobre el botón CHAT del pad
     - pitido, con botón 🔊/🔇 guardado en el navegador
     - la barra de escribir, arriba, para que el teclado no la tape
     - el chat del lobby (#lbChat) ya NO se esconde: orden de Instinct 11 dic 23:26, Sam lo quiere ver

   Se pega al final del body, después del script del juego:
     <script src="chat-instinct.js?v=2"></script>
*/
(function () {
  if (window.__mcChat) return;
  // El arrastre con el dedo vive en el otro bloque del archivo; aqui se usa por puente.
  function arrastraSi(e) {
    try { if (e && window.__mcArrastraDedo) window.__mcArrastraDedo(e); } catch (x) {}
  }

  var LS = 'mc_chatson';
  var P = {
    personaMs: 1800000, // Sam (11 dic, 01:55): media hora, para poder releer lo que llego
    botMs: 600000,      // diez minutos: los bots tambien se pueden releer
    maxRenglones: 4,    // renglones en total: personas arriba, bots abajo
    maxPersonas: 3,
    maxBots: 2,
    avisoMs: 4500,
    // Sam (11 dic, 08:16): "deja de mostrarse el chat grupal al jugar". Arranca oculto:
    // al entrar al mundo no se ve nada, y solo aparece cuando el toca CHAT. Lo demas
    // del chat (avisos, contador, ventana) se queda igual.
    registroOculto: true,    // el jugador cerro el registro con su ✕
    sonido: localStorage.getItem(LS) !== '0'
  };

  var PID = 'mcChatPanel' + (window.__mcPanelN = (window.__mcPanelN || 0) + 1);
  var reparaciones = 0, quiere = false, noLeidos = 0, logJuego = null, ultimaFirma = '', vencimiento = 0;
  var personas = [], bots = [], nombresBot = {};

  function el(id) { return document.getElementById(id); }
  function barra() { var i = el('chatIn'); return i ? i.parentElement : null; }
  function abierto() { var b = barra(); return !!b && getComputedStyle(b).display !== 'none'; }
  function hora() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function rect(e) { return e ? e.getBoundingClientRect() : null; }

  // ---------- quién es bot ----------
  // No hay lista escrita a mano: los nombres salen del propio juego (window.__w.bots) y se
  // recuerdan, para que un nombre que ya se vio como bot no vuelva a colarse como persona.
  function enListaDeJugadores(nombre) {
    var pl = el('plist');
    if (!pl) return false;
    var t = (pl.textContent || '');
    var trozos = t.split('●');
    for (var i = 0; i < trozos.length; i++) {
      var n = trozos[i].replace(/\(tú\)/g, '').trim();
      if (n === nombre) return true;
    }
    return false;
  }

  function esBot(nombre) {
    if (nombresBot[nombre]) return true;
    var yo = '';
    try { yo = (window.__w && window.__w.me && window.__w.me.name) || ''; } catch (e) {}
    if (nombre === yo) return false;
    // 1) los bots vivos del mundo, tal como los tiene el juego
    try {
      var bs = (window.__w && window.__w.bots) || [];
      for (var i = 0; i < bs.length; i++) {
        if (bs[i] && bs[i].name === nombre) { nombresBot[nombre] = true; return true; }
      }
    } catch (e) {}
    // 2) el resto: si no está en la lista de jugadores del HUD, no es una persona
    if (!enListaDeJugadores(nombre)) { nombresBot[nombre] = true; return true; }
    return false;
  }

  // ---------- dónde cabe el registro ----------
  // En vertical: debajo del minimapa. En horizontal: arriba al centro, entre el pad izquierdo
  // y el derecho, que es el único hueco libre de 800x360. Nunca encima de los controles.
  function sitio() {
    var vv = window.visualViewport;
    var w = innerWidth, h = vv ? Math.round(vv.height) : innerHeight;
    var horiz = w >= h, s = {};
    if (horiz) {
      var teclado = h < 220;                       // con el teclado arriba el pad queda tapado: cabe todo
      // Sam: el registro del chat del tamano de la lista de jugadores activos, al lado
      // de ARMA pero sin pegarse: mas al centro. 96 = lo que mide el HUD de jugadores.
      s.ancho = teclado ? w - 16 : 96;
      s.izq = teclado ? 8 : Math.max(8, Math.round(w * 0.75) - 96);
      s.barraTop = 4;
      s.panelAltoMax = teclado ? 112 : 96;
    } else {
      var mm = rect(el('mm'));
      var arriba = mm ? Math.round(mm.bottom) + 6 : 114;
      var tope = h;
      try {
        var bs = document.querySelectorAll('#padF .pf');
        for (var i = 0; i < bs.length; i++) { var r = bs[i].getBoundingClientRect(); if (r.height > 0 && r.top > arriba + 80) { tope = Math.min(tope, r.top); } }
      } catch (e) {}
      s.izq = 8;
      s.ancho = w - 16;
      s.barraTop = arriba;
      s.panelAltoMax = Math.max(72, Math.min(172, Math.round(tope - 8 - (arriba + 44))));
    }
    s.alto = h;
    return s;
  }

  // la barra y el registro van pegados: el registro empieza donde acaba la barra
  function coloca() {
    var s = sitio(), b = barra();
    if (b) {
      b.__padOculto = true;
      b.style.setProperty('position', 'fixed', 'important');
      b.style.setProperty('left', s.izq + 'px', 'important');
      b.style.setProperty('right', 'auto', 'important');
      b.style.setProperty('width', s.ancho + 'px', 'important');
      b.style.setProperty('bottom', 'auto', 'important');
      b.style.setProperty('top', s.barraTop + 'px', 'important');
    }
    var cerrada = !b || getComputedStyle(b).display === 'none';
    var base = cerrada ? s.barraTop + 40 : Math.round(b.getBoundingClientRect().bottom);
    var top = base + 4;
    var vv = window.visualViewport;
    var vh = vv ? Math.round(vv.height) : innerHeight;
    var alto = Math.max(28, Math.min(s.panelAltoMax, vh - top - 4));
    var p = el(PID);
    if (p) {
      p.style.cssText = 'position:fixed;left:' + s.izq + 'px;top:' + top + 'px;width:' + s.ancho +
        'px;max-height:' + alto + 'px;overflow:hidden;display:flex;flex-direction:column;gap:3px;' +
        'pointer-events:none;z-index:33';
      p.__padOculto = true;
    }
  }

  // ---------- panel del registro ----------
  function panel() {
    var p = el(PID);
    if (p) return p;
    p = document.createElement('div');
    p.id = PID;
    p.__padOculto = true;               // el barrido de conectar.js esconde lo fijo
    document.body.appendChild(p);
    return p;
  }

  function bloquePersona(x) {
    var d = document.createElement('div');
    d.style.cssText = 'background:rgba(0,0,0,.78);border-left:3px solid ' + (x.mio ? '#8f8' : '#fd5') +
      ';border-radius:8px;padding:3px 8px;color:#fff;font:600 12.5px/1.28 sans-serif;text-shadow:1px 1px 0 #000;' +
      'overflow:hidden;box-sizing:border-box';
    var n = document.createElement('span');
    n.textContent = x.n;
    n.style.cssText = 'color:' + (x.mio ? '#8f8' : '#fd5') + ';font-weight:800;margin-right:5px';
    var h = document.createElement('span');
    h.textContent = x.h;
    h.style.cssText = 'color:#c8c8c8;font-weight:700;font-size:11px;margin-right:5px';
    var t = document.createElement('span');
    t.textContent = x.x;
    t.style.cssText = 'white-space:normal;overflow-wrap:anywhere;word-break:break-word';
    d.appendChild(n); d.appendChild(h); d.appendChild(t);
    return d;
  }

  function bloqueBot(x) {
    var d = document.createElement('div');
    d.style.cssText = 'background:rgba(0,0,0,.55);border-radius:6px;padding:3px 8px;color:#b8b8b8;' +
      'font:600 12px/1.25 sans-serif;white-space:normal;overflow-wrap:anywhere;word-break:break-word;box-sizing:border-box';
    d.textContent = x.n + ': ' + x.x;
    return d;
  }

  /* Cierra el registro de mensajes que se dibuja encima del juego. Su ✕ va a la
     IZQUIERDA a proposito: la esquina superior derecha es del boton de salir. */
  function cerrarRegistro() {
    P.registroOculto = true;
    var p = el(PID);
    if (p) p.style.setProperty('display', 'none', 'important');
  }
  function abrirRegistro() {
    P.registroOculto = false;
    var p = el(PID);
    if (p) p.style.removeProperty('display');
    pinta();
  }
  window.__mcChatCerrarRegistro = cerrarRegistro;
  window.__mcChatAbrirRegistro = abrirRegistro;

  function pinta() {
    var p = panel(), ahora = Date.now();
    if (P.registroOculto) { p.style.setProperty('display', 'none', 'important'); return; }
    personas = personas.filter(function (x) { return x.fijo || ahora - x.t < P.personaMs; });
    if (personas.length > 60) personas = personas.slice(-60);
    bots = bots.filter(function (x) { return ahora - x.t < P.botMs; });
    // Sam (11 dic, 01:58): el registro no recibia el dedo porque estaba en pointer-events:none.
    // Se hace tocable para poder deslizarlo, y solo baja al ultimo si ya estabas abajo.
    var estabaAbajo = true;
    try { estabaAbajo = (p.scrollHeight - p.scrollTop - p.clientHeight) < 28; } catch (e) {}
    p.innerHTML = '';
    // Sam (11 dic, 01:55): el registro tiene que poder deslizarse hacia arriba y hacia
    // abajo para leer lo que llego. Se pintan todos los mensajes recientes (hasta 60) y
    // el panel se queda en el ultimo.
    // ✕ del registro: a la izquierda del todo, chiquita y siempre visible
    // La ✕ va fija sobre el panel (no dentro del contenido que se desliza), si no
    // el registro se baja solo al ultimo mensaje y la ✕ se va para arriba, fuera de vista.
    var bx = document.getElementById('mcChatRegX');
    if (!bx) {
      bx = document.createElement('button');
      bx.id = 'mcChatRegX';
      bx.textContent = '\u2715';
      bx.setAttribute('aria-label', 'Cerrar registro de chat');
      bx.onclick = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } cerrarRegistro(); };
    }
    bx.style.cssText = 'position:absolute;left:3px;top:2px;z-index:2;pointer-events:auto;width:22px;height:22px;' +
      'border-radius:6px;border:1px solid #3a4a66;background:rgba(10,16,26,.92);color:#fff;' +
      'font:800 12px system-ui;padding:0;cursor:pointer';
    if (bx.parentNode !== p) p.appendChild(bx);
    var filas = [];
    personas.forEach(function (x) { filas.push(['p', x]); });
    bots.forEach(function (x) { filas.push(['b', x]); });
    filas.sort(function (a, b) { return (a[1].t || 0) - (b[1].t || 0); });
    filas = filas.slice(-8); // solo los ultimos: el registro no debe crecer sobre el HUD
    filas.forEach(function (f, i) {
      var b = f[0] === 'p' ? bloquePersona(f[1]) : bloqueBot(f[1]);
      // la primera fila deja libre la esquina de la ✕ (26 px), si no la tapa
      if (i === 0) { b.style.marginLeft = '26px'; b.style.marginTop = '2px'; }
      p.appendChild(b);
    });
    try {
      p.style.setProperty('overflow-y', 'auto', 'important');
      p.style.setProperty('overflow-x', 'hidden', 'important');
      p.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
      p.style.setProperty('display', 'flex', 'important');
      p.style.setProperty('flex-direction', 'column', 'important');
      p.style.setProperty('gap', '3px', 'important');
      // el registro NO se come toques: si no, tapa botones del HUD (Subir al kart).
      // Solo lo que de verdad se toca lleva pointer-events:auto (campo y ✕ del panel).
      p.style.setProperty('pointer-events', 'none', 'important');
      if (estabaAbajo) {
        p.scrollTop = p.scrollHeight;
        setTimeout(function () { try { p.scrollTop = p.scrollHeight; } catch (e) {} }, 40);
      }
    } catch (e) {}
  }

  // ---------- aviso: un indicador discreto, sin el texto ----------
  function aviso(nombre) {
    if (abierto()) return;
    var d = el('mcAviso');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcAviso';
      d.__padOculto = true;
      d.onclick = function () { var n = d.__nombre || nombre; if (window.__mcChat && window.__mcChat.abrirHilo) window.__mcChat.abrirHilo(n, esBot(n)); else irAlChat(); };
      document.body.appendChild(d);
    }
    var s = sitio();
    var pv = el(PID), pr = pv ? pv.getBoundingClientRect() : null;
    var topAviso = pr ? Math.round(pr.bottom) + 4 : s.barraTop + 48;
    var vv2 = window.visualViewport, vh2 = vv2 ? Math.round(vv2.height) : innerHeight;
    if (topAviso > vh2 - 40) topAviso = Math.max(s.barraTop + 40, vh2 - 40);
    d.style.cssText = 'position:fixed;left:' + s.izq + 'px;top:' + topAviso + 'px;max-width:' + Math.min(200, s.ancho) +
      'px;height:34px;box-sizing:border-box;display:flex;align-items:center;gap:6px;background:rgba(0,0,0,.85);' +
      'border-left:4px solid #fd5;border-radius:10px;padding:0 9px;font:700 12.5px/1 sans-serif;color:#fff;' +
      'text-shadow:1px 1px 0 #000;box-shadow:0 2px 8px rgba(0,0,0,.5);z-index:35;pointer-events:auto;cursor:pointer;' +
      'opacity:0;transition:opacity .18s';
    d.__padOculto = true;
    d.__nombre = nombre;
    d.innerHTML = '';
    var ic = document.createElement('span');
    ic.textContent = '✉';
    ic.style.cssText = 'font-size:15px;line-height:1';
    var nm = document.createElement('span');
    nm.textContent = nombre;
    nm.style.cssText = 'color:#fd5;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    d.appendChild(ic); d.appendChild(nm);
    d.style.display = 'flex';
    requestAnimationFrame(function () { d.style.opacity = '1'; });
    clearTimeout(d.__t);
    d.__t = setTimeout(function () {
      d.style.opacity = '0';
      setTimeout(function () { if (d.parentNode) d.style.display = 'none'; }, 220);
    }, P.avisoMs);
  }

  // la notificación lleva al chat del mundo, nunca al lobby
  function irAlChat() {
    var b = el('bChat'); if (b) b.click();
    var i = el('chatIn'); if (i) { try { i.focus(); } catch (e) {} }
    noLeidos = 0; pintaContador();
    var c = el('mcAviso'); if (c) c.style.display = 'none';
  }

  // ---------- pitido ----------
  var ctx = null;
  function pitar() {
    if (!P.sonido) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  }

  // ---------- contador sobre el botón CHAT del pad ----------
  function ancla() { return document.querySelector('#padF .pf[data-k="chat"]') || el('bChat'); }
  function pintaContador() {
    var a = ancla(); if (!a) return;
    var b = el('mcContador');
    if (!b) {
      b = document.createElement('div');
      b.id = 'mcContador';
      b.__padOculto = true;
      b.style.cssText = 'position:fixed;min-width:20px;height:20px;border-radius:10px;background:#e33;color:#fff;' +
        'font:800 12px sans-serif;display:none;align-items:center;justify-content:center;padding:0 5px;z-index:36;' +
        'pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.6)';
      document.body.appendChild(b);
    }
    b.__padOculto = true;
    if (noLeidos > 0) {
      var r = a.getBoundingClientRect();
      b.style.left = Math.round(r.right - 10) + 'px';
      b.style.top = Math.round(r.top - 8) + 'px';
      b.textContent = noLeidos > 9 ? '9+' : String(noLeidos);
      b.style.display = 'flex';
    } else {
      b.style.display = 'none';
    }
  }

  function botonSilencio() {
    if (el('mcMute')) return;
    var b = barra(); if (!b) return;
    var m = document.createElement('button');
    m.id = 'mcMute';
    m.__padOculto = true;
    m.style.cssText = 'flex:0 0 auto;width:44px;height:44px;border-radius:10px;border:2px solid #444;' +
      'background:rgba(0,0,0,.8);color:#fff;font-size:18px';
    m.textContent = P.sonido ? '🔊' : '🔇';
    m.onclick = function () {
      P.sonido = !P.sonido;
      localStorage.setItem(LS, P.sonido ? '1' : '0');
      m.textContent = P.sonido ? '🔊' : '🔇';
      if (P.sonido) pitar();
    };
    b.appendChild(m);
  }

  // ---------- el registro del juego se oculta: el panel lo sustituye ----------
  function pareceLog(d) {
    if (!d || d.nodeType !== 1 || d.tagName !== 'DIV') return false;
    var st = d.getAttribute('style') || '';
    return st.indexOf('pointer-events: none') >= 0 && st.indexOf('flex-direction: column') >= 0;
  }
  function ocultaLogJuego() {
    // se oculta sin tocar `display`: el registro del juego tiene que seguir recibiendo sus
    // líneas para que las veamos; si lo sacáramos del DOM dejarían de llegar.
    if (!logJuego || !document.body.contains(logJuego)) {
      var ds = document.body.children;
      for (var i = 0; i < ds.length; i++) if (pareceLog(ds[i])) { logJuego = ds[i]; break; }
    }
    if (!logJuego) return;
    logJuego.__padOculto = true;
    logJuego.style.setProperty('visibility', 'hidden', 'important');
    logJuego.style.setProperty('opacity', '0', 'important');
    logJuego.style.setProperty('pointer-events', 'none', 'important');
  }

  // ---------- líneas que llegan ----------
  function miraLinea(n) {
    if (!n || n.nodeType !== 1 || n.tagName !== 'DIV') return;
    var s = n.firstChild;
    if (!s || s.nodeType !== 1 || s.tagName !== 'SPAN') return;
    if (!/:\s*$/.test(s.textContent)) return;
    var padre = n.parentElement;
    if (!pareceLog(padre)) return;
    logJuego = padre;
    ocultaLogJuego();
    var color = s.style.color || '';
    var mio = color.indexOf('#8f8') >= 0 || color.indexOf('136, 255, 136') >= 0;
    var nombre = s.textContent.replace(/:\s*$/, '').trim();
    var texto = n.textContent.slice(s.textContent.length).trim();
    if (!nombre) return;
    var t = Date.now();
    // Sam (11 dic, 02:11): la lista de chats salia vacia porque los mensajes que llegan
    // se pintaban en el registro pero no se guardaban como conversacion. Ahora TODO lo
    // que llega al registro entra a la lista, sea de persona o de bot.
    try { if (window.__mcChat && window.__mcChat.apunta) window.__mcChat.apunta(nombre, mio ? 'yo' : 'el', texto); } catch (e) {}
    if (mio || !esBot(nombre)) {
      personas.forEach(function (x) { x.fijo = false; });        // el último nunca se borra
      personas.push({ n: nombre, x: texto, h: hora(), t: t, fijo: true, mio: mio });
      if (!mio) { aviso(nombre); if (!abierto()) { noLeidos++; pintaContador(); pitar(); } }
    } else {
      bots.push({ n: nombre, x: texto, t: t });
    }
    pinta();
    // sin relojes: cada mensaje programa su propio vencimiento
    clearTimeout(vencimiento);
    vencimiento = setTimeout(pinta, (mio || !esBot(nombre)) ? P.personaMs + 50 : P.botMs + 50);
  }

  function engancha() {
    var b = barra();
    if (!b) { setTimeout(engancha, 300); return; }
    coloca();
    botonSilencio();
    ocultaLogJuego();
    panel();
    coloca();
    pinta();

    new MutationObserver(function (ms) {
      var toca = false;
      for (var i = 0; i < ms.length; i++) {
        for (var j = 0; j < ms[i].addedNodes.length; j++) {
          var n = ms[i].addedNodes[j];
          if (n && n.nodeType === 1 && (n.id === 'lbChat' || pareceLog(n))) toca = true;
          miraLinea(n);
        }
      }
      if (toca) { ocultaLogJuego(); coloca(); }
    }).observe(document.body, { childList: true, subtree: true });

    new MutationObserver(function () {
      var a = abierto();
      if (b.style.getPropertyPriority('display') !== 'important') quiere = a;
      coloca();
      if (a) { noLeidos = 0; pintaContador(); var c = el('mcAviso'); if (c) c.style.display = 'none'; }
    }).observe(b, { attributes: true, attributeFilter: ['style'] });

    // nada de relojes: el registro del juego se vuelve a ocultar cuando el DOM cambia,
    // y la barra se recoloca cuando cambia ella o la ventana (ver observers y eventos abajo)
    (function enganchaChatBtn() {
      var a = ancla();
      if (!a) { setTimeout(enganchaChatBtn, 800); return; }
      if (a.__mcLista) return;
      a.__mcLista = true;
      a.addEventListener('click', function () {
        setTimeout(function () { if (window.__mcChat && window.__mcChat.abrirLista) window.__mcChat.abrirLista(); }, 30);
      });
    })();

    window.addEventListener('resize', function () { coloca(); pintaContador(); pinta(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { coloca(); pinta(); }, 400); });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', function () { coloca(); pinta(); });
      window.visualViewport.addEventListener('scroll', function () { coloca(); });
    }
    pintaContador();
  }

  window.__mcChat = {
    aviso: function (nombre) { return aviso(nombre); },
    abierto: abierto,
    noLeidos: function () { return noLeidos; },
    reparaciones: function () { return reparaciones; },
    sonido: function (v) { P.sonido = !!v; localStorage.setItem(LS, P.sonido ? '1' : '0'); },
    personas: function () { return personas.map(function (x) { return x.n + ': ' + x.x; }); },
    bots: function () { return bots.map(function (x) { return x.n + ': ' + x.x; }); },
    panelId: PID,
    esBotNombre: function (n) { return esBot(n); },
    coloca: coloca,
    sitio: sitio
  };

  engancha();
  return 'chat-instinct v2 listo';
})();

/* ---------- v3: conversaciones por persona (como WhatsApp) ---------- */
(function () {
  if (!window.__mcChat || window.__mcChat.convOS) return;
  var LS = 'mc_convos';
  var convos = {};
  try { convos = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { convos = {}; }
  var sinLeer = {};
  var abiertoHilo = null;
  var PID = window.__mcChat.panelId;

  function guarda() { try { localStorage.setItem(LS, JSON.stringify(convos)); } catch (e) {} }
  function hora() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  function ui() {
    var u = document.getElementById('mcChatUI');
    if (u) return u;
    u = document.createElement('div');
    u.id = 'mcChatUI';
    u.__padOculto = true;
    document.body.appendChild(u);
    return u;
  }

  function estiloBase(u) {
    u.style.setProperty('overflow','hidden','important');
    var vv = window.visualViewport;
    var w = innerWidth, h = vv ? Math.round(vv.height) : innerHeight;
    var horiz = w >= h;
    // Con el teclado arriba el viewport se encoge: la ventana se queda pegada
    // arriba con el mismo ancho y solo pierde alto, nunca ocupa toda la pantalla.
    var teclado = h < 260;
    var fw = horiz ? Math.min(250, w - 20) : (w - 16);
    var fh = horiz ? (teclado ? Math.max(112, h - 10) : Math.min(170, h - 40)) : (h - 8);
    var fx = horiz ? Math.round((w - fw) / 2) : 8;
    var fy = 4;
    // Sam (01:19): regresar al tamano que ya tenia; el del panel de usuarios
    // quedaba demasiado apretado para el teclado.
    var caja = null;
    try { caja = JSON.parse(localStorage.getItem('mcChatBox') || 'null'); } catch (e) { caja = null; }
    if (caja && caja.w > 120 && caja.h > 80) {
      // Sam (11 dic, 07:3x): el tamano que el eligio a mano manda, pero se mete en la
      // pantalla: si lo guardo en una pantalla mas grande, no puede salirse de esta.
      fw = Math.round(Math.max(220, Math.min(caja.w, w - 8)));
      fh = Math.round(Math.max(200, Math.min(caja.h, h - 8)));
      fx = Math.round(Math.max(4, Math.min(caja.x, w - fw - 4)));
      fy = Math.round(Math.max(4, Math.min(caja.y, h - fh - 4)));
    }
    // Sam (11 dic, 07:36): "solo hazlo semi transparente pero no tanto". 84% de fondo:
    // el mundo se deja entrever y el texto blanco sigue con contraste de sobra.
    u.style.cssText = 'position:fixed;left:' + fx + 'px;top:' + fy + 'px;width:' + fw + 'px;height:' + fh +
      'px;background:rgba(8,12,20,.62);border:2px solid rgba(255,255,255,.28);border-radius:14px;z-index:60;display:flex;' +
      'flex-direction:column;font:600 10px/1.25 system-ui,sans-serif;color:#fff;box-sizing:border-box;overflow:hidden;pointer-events:auto;' +
      'text-shadow:0 1px 2px rgba(0,0,0,.95),0 0 3px rgba(0,0,0,.75);' +
      'box-shadow:0 10px 30px rgba(0,0,0,.65)';
    u.__padOculto = true;
    // el tirador se vuelve a poner en el acto: el panel se repinta con cada mensaje
    try { if (window.__mcEngancha) window.__mcEngancha(); } catch (e) {}
  }

  function cabecera(titulo, alVolver) {
    var h = document.createElement('div');
    h.style.cssText = 'display:flex;align-items:center;gap:4px;padding:3px 4px;background:rgba(255,255,255,.06);border-bottom:1px solid #2c3a52;flex:0 0 auto';
    if (alVolver) {
      var b = document.createElement('button');
      b.textContent = '←';
      b.style.cssText = 'flex:0 0 auto;padding:3px 6px;border-radius:6px;border:1px solid #3a4a66;background:#1b2637;color:#fff;font:800 11px system-ui;cursor:pointer';
      b.onclick = alVolver;
      h.appendChild(b);
    }
    // La ✕ va a la IZQUIERDA del encabezado: a la derecha caia sobre la ✕ de
    // salir del mundo (365,20 contra 372,18) y cerrar el chat sacaba del mundo.
    /* 637 · Sam: «la X va en la esquina superior derecha, como en WhatsApp».
       Antes iba a la izquierda por el choque con la X de salir del mundo; ahora
       va a la derecha y el titulo se queda a la izquierda, sin mover el panel. */
    var t = document.createElement('div');
    t.textContent = titulo;
    t.style.cssText = 'flex:1 1 auto;font:800 10px system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    h.appendChild(t);
    var x = document.createElement('button');
    x.textContent = '✕';
    x.setAttribute('aria-label', 'Cerrar chat');
    x.style.cssText = 'flex:0 0 auto;width:22px;height:22px;border-radius:6px;border:1px solid #3a4a66;background:#1b2637;color:#fff;font:800 12px system-ui;cursor:pointer;padding:0';
    x.onclick = cerrar;
    h.appendChild(x);
    return h;
  }

  function fila(nombre, esBot) {
    var m = convos[nombre] || [];
    var ult = m.length ? m[m.length - 1] : { t: '', h: '' };
    var d = document.createElement('div');
    d.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #1c2534;cursor:pointer;' +
      (esBot ? 'opacity:.72' : '');
    var ini = document.createElement('div');
    ini.textContent = nombre.slice(0, 1).toUpperCase();
    ini.style.cssText = 'flex:0 0 auto;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;' +
      'background:' + (esBot ? '#3a3f46' : '#2f5d8a') + ';font:800 15px system-ui';
    var c = document.createElement('div');
    c.style.cssText = 'flex:1 1 auto;min-width:0';
    var n = document.createElement('div');
    n.textContent = nombre;
    n.style.cssText = 'font:800 14px system-ui;color:' + (esBot ? '#b8b8b8' : '#fff');
    var t = document.createElement('div');
    t.textContent = (ult.de === 'yo' ? 'Yo: ' : '') + ult.t;
    t.style.cssText = 'font:600 12px system-ui;color:#9fb0c7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    c.appendChild(n); c.appendChild(t);
    var der = document.createElement('div');
    der.style.cssText = 'flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;gap:4px';
    var hh = document.createElement('div');
    hh.textContent = ult.h || '';
    hh.style.cssText = 'font:600 11px system-ui;color:#7d8ea6';
    der.appendChild(hh);
    if (sinLeer[nombre]) {
      var b = document.createElement('div');
      b.textContent = sinLeer[nombre] > 9 ? '9+' : String(sinLeer[nombre]);
      b.style.cssText = 'min-width:20px;height:20px;border-radius:10px;background:#e33;color:#fff;font:800 11px system-ui;display:flex;align-items:center;justify-content:center;padding:0 5px';
      der.appendChild(b);
    }
    d.appendChild(ini); d.appendChild(c); d.appendChild(der);
    d.onclick = function () { abrirHilo(nombre, esBot); };
    return d;
  }

  // Sam (11 dic, 01:49): el deslizar nativo no le funciono en el telefono. Se mueve
  // el scroll a mano con el dedo: no depende del navegador ni de touch-action.
  function arrastraDedo(caja) {
    if (!caja || caja.__mcArrastre) return;
    caja.__mcArrastre = true;
    caja.style.touchAction = 'none';
    var y0 = 0, st0 = 0, activo = false;
    caja.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) { activo = false; return; }
      activo = true; y0 = e.touches[0].clientY; st0 = caja.scrollTop;
    }, { passive: true });
    caja.addEventListener('touchmove', function (e) {
      if (!activo || !e.touches || e.touches.length !== 1) return;
      if (e.cancelable) e.preventDefault();
      var dy = e.touches[0].clientY - y0;
      caja.scrollTop = st0 - dy;
    }, { passive: false });
    caja.addEventListener('touchend', function () { activo = false; }, { passive: true });
    caja.addEventListener('touchcancel', function () { activo = false; }, { passive: true });
  }
  function alFondo(caja) { if (caja) { try { caja.scrollTop = caja.scrollHeight; } catch (e) {} } }


  function posicion() {
    try {
      var m = window.__w && window.__w.me;
      if (!m) return 'el mundo';
      return Math.round(m.x) + ', ' + Math.round(m.y) + ', ' + Math.round(m.z);
    } catch (e) { return 'el mundo'; }
  }
  function icono(d) {
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#cfe0f5" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }
  // Sam (11 dic, 02:11): la ventana del chat lleva su barra de navegacion, como WhatsApp.
  function barraNav() {
    var n = document.createElement('div');
    n.id = 'mcNav';
    n.style.cssText = 'display:flex;flex:0 0 auto;flex-shrink:0;border-top:1px solid #2c3a52;background:rgba(255,255,255,.04)';
    var ops = [
      [icono('<path d="M21 12a8 8 0 01-8 8H7l-4 3V12a8 8 0 018-8h2a8 8 0 018 8z"/>') + '<span>Mensajes</span>', function () { abrirLista(false); }],
      [icono('<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c0-3.6 2.9-5.8 6.5-5.8s6.5 2.2 6.5 5.8"/><circle cx="17.5" cy="9" r="2.6"/>') + '<span>Contactos</span>', function () { abrirLista(true); }]
    ];
    ops.forEach(function (o) {
      var b = document.createElement('button');
      b.innerHTML = o[0];
      b.style.cssText = 'flex:1.15 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;padding:3px 1px;border:0;background:transparent;color:#cfe0f5;font:800 7.6px system-ui;cursor:pointer;white-space:nowrap';
      b.onclick = function (e) { if (e) e.stopPropagation(); o[1](); };
      n.appendChild(b);
    });
    return n;
  }

  // Sam (11 dic, 02:42): en Contactos van TODOS los conectados, con buscador, y cada uno
  // con su boton de mensaje y su boton de llamada.
  function nombresContactos() {
    var out = [], yo = '', porNombre = {};
    try { yo = (window.__w && window.__w.me && window.__w.me.name) || ''; } catch (e) {}
    try {
      var ps0 = window.__w && window.__w.peers;
      if (ps0 && ps0.forEach) ps0.forEach(function (p, id) { if (p && p.name) porNombre[p.name] = id; });
    } catch (e) {}
    function mete(n) {
      if (!n || n === yo) return;
      for (var i = 0; i < out.length; i++) if (out[i].n === n) return;
      out.push({ n: n, id: porNombre[n] || null });
    }
    try {
      var ps = window.__w && window.__w.peers;
      if (ps && ps.forEach) ps.forEach(function (p) { if (p && p.name) mete(p.name); });
    } catch (e) {}
    try {
      var pl = document.getElementById('plist');
      if (pl) [].forEach.call(pl.children, function (d) {
        // cada jugador es un div que empieza con el punto; el resto es el encabezado
        var t = (d.textContent || '').trim();
        if (t.charAt(0) !== '\u25cf') return;
        var n = t.slice(1).replace(/\(t\u00fa\)/g, '').replace(/\s+/g, ' ').trim();
        if (n) mete(n);
      });
    } catch (e) {}
    Object.keys(convos).forEach(function (n) { if (n !== 'Mundo') mete(n); });
    out.sort(function (a, b) { return a.n.localeCompare(b.n); });
    return out;
  }
  var __avT = null;
  function avisoVoz(txt) {
    try {
      var d = document.getElementById('mcVozAviso');
      if (!d) {
        d = document.createElement('div'); d.id = 'mcVozAviso';
        d.style.cssText = 'position:fixed;left:50%;bottom:22%;transform:translateX(-50%);z-index:2147483002;background:rgba(0,0,0,.85);color:#fff;font:800 13px system-ui,sans-serif;padding:8px 14px;border-radius:14px;pointer-events:none;opacity:0;transition:opacity .18s';
        document.body.appendChild(d);
      }
      d.textContent = txt; d.style.opacity = 1;
      clearTimeout(__avT); __avT = setTimeout(function () { d.style.opacity = 0; }, 2200);
    } catch (e) {}
  }
  function filaContacto(c) {
    var n = c.n, id = c.id;
    var d = document.createElement('div');
    d.style.cssText = 'display:flex;align-items:center;gap:8px;padding:7px 10px;border-bottom:1px solid #1c2534';
    var i = document.createElement('div');
    i.textContent = n.slice(0, 1).toUpperCase();
    i.style.cssText = 'flex:0 0 auto;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#2f5d8a;font:800 14px system-ui';
    var c = document.createElement('div');
    c.textContent = n;
    c.style.cssText = 'flex:1 1 auto;min-width:0;font:800 13px system-ui;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    var bm = document.createElement('button');
    bm.setAttribute('aria-label', 'Mensaje');
    bm.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#cfe0f5" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 01-8 8H7l-4 3V12a8 8 0 018-8h2a8 8 0 018 8z"/></svg>';
    bm.style.cssText = 'flex:0 0 auto;width:26px;height:26px;border-radius:6px;border:1px solid #3a4a66;background:#1b2637;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0';
    bm.onclick = function (e) { if (e) e.stopPropagation(); abrirHilo(n, false); };
    var bl = document.createElement('button');
    bl.setAttribute('aria-label', 'Llamada');
    bl.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#9be3a8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.3 1.8.6 2.6a2 2 0 01-.5 2.1L8.1 9.5a16 16 0 006 6l1.1-1.1a2 2 0 012.1-.5c.8.3 1.7.5 2.6.6a2 2 0 011.7 2z"/></svg>';
    bl.style.cssText = 'flex:0 0 auto;width:26px;height:26px;border-radius:6px;border:1px solid #3a4a66;background:#1b2637;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0';
    // Sam (11 dic): la llamada es privada 1 a 1. Antes solo prendia el microfono
    // del juego (#bVoice), que va por proximidad, y oian todos los cercanos.
    bl.onclick = function (e) {
      if (e) e.stopPropagation();
      var r = null;
      try {
        if (id && window.__w && window.__w.llamarA) r = window.__w.llamarA(id);
        else r = (window.__w && window.__w.llamarPorNombre) ? window.__w.llamarPorNombre(n) : null;
      } catch (x) {}
      if (r && r.ok) avisoVoz('Llamando a ' + n + ' (privado)');
      else avisoVoz((r && r.error) ? r.error : 'No se pudo llamar');
      cerrar();
    };
    d.appendChild(i); d.appendChild(c); d.appendChild(bm); d.appendChild(bl);
    return d;
  }
  function lista(soloContactos) {
    var u = ui();
    estiloBase(u);
    u.__hiloNombre = null;
    u.innerHTML = '';
    u.appendChild(cabecera(soloContactos ? 'Contactos' : 'Chat', null));
    /* 625 · Sam: «Chat grupal» y «Chat privado» en apartados separados. */
    if (!soloContactos) {
      var pest = document.createElement('div');
      pest.id = 'mcChatPestanas';
      pest.style.cssText = 'display:flex;gap:4px;padding:4px;border-bottom:1px solid #2c3a52;flex:0 0 auto';
      [['grupal', 'Chat grupal'], ['privado', 'Chat privado']].forEach(function (par) {
        var on = (window.__mcChatApartado || 'grupal') === par[0];
        var b = document.createElement('button');
        b.textContent = par[1];
        b.setAttribute('data-apartado', par[0]);
        b.style.cssText = 'flex:1 1 0;padding:4px 6px;border-radius:7px;border:1px solid ' + (on ? '#8fb4dd' : '#3a4a66') +
          ';background:' + (on ? '#2f5d8a' : '#1b2637') + ';color:#fff;font:800 10.5px system-ui;cursor:pointer';
        b.onclick = function (e) { if (e) e.stopPropagation(); window.__mcChatApartado = par[0]; lista(soloContactos); };
        pest.appendChild(b);
      });
      u.appendChild(pest);
    }
    var grupal = (window.__mcChatApartado || 'grupal') === 'grupal';
    var cuerpo = document.createElement('div');
    cuerpo.id = 'mcListaCuerpo';
    cuerpo.style.cssText = 'flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-right:22px';
    var nombres = Object.keys(convos).filter(function (n) { return (convos[n] || []).length; });
    var personas = [], bots = [];
    nombres.forEach(function (n) { (window.__mcChat.esBotNombre(n) ? bots : personas).push(n); });
    var orden = function (a, b) {
      var ma = convos[a] || [], mb = convos[b] || [];
      return (mb.length ? mb[mb.length - 1].ts || 0 : 0) - (ma.length ? ma[ma.length - 1].ts || 0 : 0);
    };
    personas.sort(orden); bots.sort(orden);
    if (!soloContactos && grupal && !nombres.length) {
      // Sin conversaciones todavia: al menos una puerta para escribir ya mismo.
      var v = document.createElement('div');
      v.textContent = 'Chat del mundo \u00b7 toca para escribir';
      v.style.cssText = 'padding:7px 6px;color:#cfe0f5;font:700 10px system-ui;cursor:pointer;border-bottom:1px solid #1c2534;line-height:1.2';
      v.onclick = function () { abrirHilo('Mundo', false); };
      cuerpo.appendChild(v);
    }
    // Sam (01:49): los jugadores que estan en el mundo, para escoger a quien escribirle
    // aunque nunca hayan hablado. Sale de la lista de jugadores del HUD.
    var enMundo = [];
    try {
      var pl = el('plist');
      if (pl) {
        (pl.textContent || '').split('\u25cf').forEach(function (trozo) {
          var n = trozo.replace(/\(t\u00fa\)/g, '').replace(/\s+/g, ' ').trim();
          if (!n || n === 'JUGADORES') return;
          if (enMundo.indexOf(n) >= 0) return;
          if (convos[n] && convos[n].length) return;
          if (window.__mcChat.esBotNombre && window.__mcChat.esBotNombre(n)) return;
          enMundo.push(n);
        });
      }
    } catch (e) {}
    if (soloContactos) {
      var busc = document.createElement('div');
      busc.style.cssText = 'flex:0 0 auto;padding:4px;border-bottom:1px solid #2c3a52';
      var bi = document.createElement('input');
      bi.id = 'mcBusca';
      bi.placeholder = 'Buscar contacto';
      bi.style.cssText = 'width:100%;box-sizing:border-box;padding:4px 6px;border-radius:6px;border:1px solid #3a4a66;background:#0f1622;color:#fff;font:600 11px system-ui';
      busc.appendChild(bi);
      u.appendChild(busc);
      var todosC = nombresContactos();
      var pintaFiltro = function (f) {
        cuerpo.innerHTML = '';
        var q = (f || '').toLowerCase().trim();
        var lista2 = todosC.filter(function (c) { return !q || c.n.toLowerCase().indexOf(q) >= 0; });
        if (!lista2.length) {
          var v0 = document.createElement('div');
          v0.textContent = todosC.length ? 'Nadie con ese nombre' : 'Todavia no hay nadie conectado';
          v0.style.cssText = 'padding:10px;color:#9fb0c7;font:600 11px system-ui';
          cuerpo.appendChild(v0);
          return;
        }
        lista2.forEach(function (c) { cuerpo.appendChild(filaContacto(c)); });
      };
      bi.addEventListener('input', function () { pintaFiltro(bi.value); });
      pintaFiltro('');
    } else if (!grupal && enMundo.length) {
      var sepM = document.createElement('div');
      sepM.textContent = 'EN EL MUNDO';
      sepM.style.cssText = 'padding:8px 12px 4px;font:800 11px system-ui;color:#7d8ea6;letter-spacing:.08em';
      cuerpo.appendChild(sepM);
      enMundo.forEach(function (n) {
        var d0 = document.createElement('div');
        d0.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #1c2534;cursor:pointer';
        var i0 = document.createElement('div');
        i0.textContent = n.slice(0, 1).toUpperCase();
        i0.style.cssText = 'flex:0 0 auto;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#2f5d8a;font:800 15px system-ui';
        var c0 = document.createElement('div');
        c0.textContent = n;
        c0.style.cssText = 'flex:1 1 auto;font:800 14px system-ui;color:#fff';
        var e0 = document.createElement('div');
        e0.textContent = 'escribir';
        e0.style.cssText = 'flex:0 0 auto;font:700 11px system-ui;color:#8fb4dd';
        d0.appendChild(i0); d0.appendChild(c0); d0.appendChild(e0);
        d0.onclick = function () { abrirHilo(n, false); };
        cuerpo.appendChild(d0);
      });
    }
    if (!soloContactos) {
      /* El equipo va primero, con su nombre y cuanta gente tiene. */
      try {
        if (window.__mcEquipoSocial) {
          var eq0 = window.__mcEquipoSocial.equipo();
          if (eq0 && eq0.nombre) {
            var filaEq = document.createElement('div');
            filaEq.id = 'mcFilaEquipo';
            filaEq.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #1c2534;cursor:pointer;background:rgba(47,93,138,.18)';
            var icoEq = document.createElement('div');
            icoEq.textContent = '\u265F';
            icoEq.style.cssText = 'flex:0 0 auto;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:' + (eq0.color || '#f5c211') + ';color:#12202f;font:800 15px system-ui';
            var txtEq = document.createElement('div');
            txtEq.textContent = 'EQUIPO \u00b7 ' + eq0.nombre;
            txtEq.style.cssText = 'flex:1 1 auto;min-width:0;font:800 12px system-ui;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
            var nEq = document.createElement('div');
            var mm = window.__mcEquipoSocial.miembros();
            nEq.textContent = mm.length + (mm.length === 1 ? ' jugador' : ' jugadores');
            nEq.style.cssText = 'flex:0 0 auto;font:700 10px system-ui;color:#8fb4dd';
            filaEq.appendChild(icoEq); filaEq.appendChild(txtEq); filaEq.appendChild(nEq);
            filaEq.onclick = function () { abrirHilo(window.__mcEquipoSocial.ETIQUETA, false); };
            cuerpo.appendChild(filaEq);
          }
        }
      } catch (eEq) {}
      personas.forEach(function (n) {
        if (window.__mcEquipoSocial && n === window.__mcEquipoSocial.ETIQUETA) return;  // el equipo tiene su renglon
        var esMundo = /^mundo$/i.test(n);
        if (grupal !== esMundo) return;      // 625: cada conversacion en su apartado
        cuerpo.appendChild(fila(n, false));
      });
    }
    if (bots.length && !soloContactos && grupal) {
      var sep = document.createElement('div');
      sep.textContent = 'BOTS';
      sep.style.cssText = 'padding:8px 12px 4px;font:800 11px system-ui;color:#7d8ea6;letter-spacing:.08em';
      cuerpo.appendChild(sep);
      bots.forEach(function (n) { cuerpo.appendChild(fila(n, true)); });
    }
    u.appendChild(cuerpo);
    u.appendChild(barraNav());
    arrastraDedo(cuerpo);
  }

  /* 16 dic: el hilo se repinta SOLO. Antes cada mensaje que llegaba borraba la
     ventana entera (u.innerHTML='') y volvia a crear cabecera, campo de escribir,
     barra y botones. Eso movia los controles y dejaba un hueco justo cuando el dedo
     iba al boton: el toque caia donde ya no estaba. Ahora la ventana se arma una vez
     y los mensajes se pintan dentro. */
  function pintaHilo(cuerpo, nombre) {
    if (!cuerpo) return;
    cuerpo.innerHTML = '';
(convos[nombre] || []).forEach(function (m) {
      var d = document.createElement('div');
      var mio = m.de === 'yo';
      d.style.cssText = 'max-width:78%;padding:6px 10px;border-radius:10px;font:600 13px/1.3 system-ui;word-break:break-word;' +
        (mio ? 'align-self:flex-end;background:#2f5d8a;color:#fff' : 'align-self:flex-start;background:#1e2735;color:#e8eef7');
      var t = document.createElement('div');
      var url = /(https?:\/\/[^\s]+)/.exec(m.t || '');
      if (url) {
        // Sam (02:42): el enlace de ubicacion tiene que poder tocarse para abrir el mapa.
        var antes = m.t.slice(0, url.index), despues = m.t.slice(url.index + url[1].length);
        if (antes) t.appendChild(document.createTextNode(antes));
        var a = document.createElement('a');
        a.href = url[1];
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = 'Abrir en el mapa';
        a.style.cssText = 'color:#8fd0ff;text-decoration:underline;font-weight:800';
        t.appendChild(a);
        if (despues) t.appendChild(document.createTextNode(despues));
      } else {
        t.textContent = m.t;
      }
      var h = document.createElement('div');
      h.textContent = m.h || '';
      h.style.cssText = 'font:600 10px system-ui;color:rgba(255,255,255,.55);margin-top:2px';
      d.appendChild(t); d.appendChild(h);
      cuerpo.appendChild(d);
    });
  }

  function hilo(nombre, esBot) {
    var u = ui();
    estiloBase(u);
    var cuerpo = document.getElementById('mcHiloCuerpo');
    // mismo hilo ya abierto: solo se repintan los mensajes, la ventana no se toca
    if (u.__hiloNombre === nombre && cuerpo && document.getElementById('mcConvIn')) {
      pintaHilo(cuerpo, nombre);
      alFondo(cuerpo);
      return;
    }
    u.__hiloNombre = nombre;
    u.innerHTML = '';
    u.appendChild(cabecera(nombre === (window.__mcEquipoSocial && window.__mcEquipoSocial.ETIQUETA) ? 'EQUIPO \u00b7 solo el equipo' : (nombre + (esBot ? ' \u00b7 bot' : '')), lista));
    cuerpo = document.createElement('div');
    cuerpo.id = 'mcHiloCuerpo';
    // min-height:0 es lo que deja que el hilo se desplace por dentro en vez de
    // empujar hacia arriba el campo de escribir y la barra de abajo.
    cuerpo.style.cssText = 'flex:1 1 auto;min-height:0;overflow-y:auto;padding:5px 26px 5px 5px;display:flex;flex-direction:column;gap:4px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain';
    pintaHilo(cuerpo, nombre);
    u.appendChild(cuerpo);
    var pie = document.createElement('div');
    pie.style.cssText = 'display:flex;gap:3px;padding:3px;border-top:1px solid #2c3a52;background:rgba(255,255,255,.04);flex:0 0 auto';
    var inp = document.createElement('input');
    inp.id = 'mcConvIn';
    inp.placeholder = 'Escribe a ' + nombre + '…';
    // El campo donde escribe va casi opaco, para que se lea sobre cualquier fondo.
    inp.style.cssText = 'flex:1 1 auto;min-width:0;padding:4px;border-radius:6px;border:1px solid #3a4a66;background:rgba(10,17,28,.98);color:#fff;font:600 10px system-ui';
    var go = document.createElement('button');
    go.id = 'mcConvGo';
    go.setAttribute('aria-label', 'Enviar');
    go.textContent = '\u27A4';
    go.style.cssText = 'flex:0 0 auto;width:24px;border-radius:6px;border:1px solid #3a4a66;background:#2c7a3f;color:#fff;font:800 12px system-ui;cursor:pointer;padding:0';
    go.onclick = function () { enviar(nombre, inp.value); };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); enviar(nombre, inp.value); } });
    var mic = document.createElement('button');
    mic.id = 'mcConvMic';
    mic.setAttribute('aria-label', 'Grabar voz');
    mic.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>';
    mic.style.cssText = 'flex:0 0 auto;width:24px;border-radius:6px;border:1px solid #3a4a66;background:#1b2637;color:#fff;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center';
    var grabando = false;
    var emp = function (e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      var v = window.__vozGrabar;
      if (!v) { var bv = document.getElementById('bVoice'); if (bv) bv.click(); return; }
      grabando = true; v(true);
      mic.style.background = '#8a2f2f'; mic.style.borderColor = '#ff6b6b';
    };
    var suel = function (e) {
      if (!grabando) return;
      if (e) { e.preventDefault(); e.stopPropagation(); }
      grabando = false;
      var v = window.__vozGrabar; if (v) v(false);
      mic.style.background = '#1b2637'; mic.style.borderColor = '#3a4a66';
    };
    mic.addEventListener('pointerdown', emp);
    mic.addEventListener('pointerup', suel);
    mic.addEventListener('pointercancel', suel);
    mic.addEventListener('pointerleave', suel);
    var ubi = document.createElement('button');
    ubi.id = 'mcConvUbi';
    ubi.setAttribute('aria-label', 'Enviar mi ubicacion');
    ubi.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>';
    ubi.style.cssText = 'flex:0 0 auto;width:24px;border-radius:6px;border:1px solid #3a4a66;background:#1b2637;color:#fff;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center';
    /* 11 dic 2026: fuera la rama de la ubicacion real del telefono. El boton
       manda siempre la posicion del mundo, igual que hacia el respaldo. */
    ubi.onclick = function (e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      enviar(nombre, '\uD83D\uDCCD Estoy en el mundo en ' + posicion());
    };
    pie.appendChild(inp); pie.appendChild(go); pie.appendChild(ubi); pie.appendChild(mic);
    u.appendChild(pie);
    u.appendChild(barraNav());
    // Sam (01:49): "no puedo leer los chats que me llegan". El hilo se abre siempre
    // en el ultimo mensaje, y se desliza hacia arriba con el dedo.
    arrastraDedo(cuerpo);
    alFondo(cuerpo);
    setTimeout(function () { alFondo(cuerpo); }, 60);
    inp.addEventListener('focus', ocultaBarra, true);
    inp.addEventListener('pointerdown', function (e) { e.stopPropagation(); ocultaBarra(); }, true);
  }

  function ocultaBarra() {
    var i = document.getElementById('chatIn');
    var bar = i ? i.parentElement : null;
    if (bar) { bar.style.setProperty('display', 'none', 'important'); }
    var u = document.getElementById('mcChatUI');
    if (u) { u.style.setProperty('display', 'flex', 'important'); }
  }
  window.__mcOcultaBarra = ocultaBarra;
  // Sam (11 dic, 01:26): este guardian cada 400 ms rompia el chat del mundo:
  // INSTINCT no podia contestar, y la lista de usuarios y el hilo no se dejaban
  // deslizar ni seleccionar. Se quita: la barra nativa solo aparece si se abre a
  // proposito, y su boton ya esta oculto.

  function enviar(nombre, texto) {
    texto = (texto || '').trim();
    if (!texto) return;
    /* Equipo: el hilo del equipo NO va al chat del mundo. Sale por el canal
       privado del equipo (equipo-social.js) y solo lo leen los del equipo. */
    if (window.__mcEquipoSocial && nombre === window.__mcEquipoSocial.ETIQUETA) {
      var r = window.__mcEquipoSocial.enviar(texto);
      if (!r || !r.ok) {
        avisoVoz((r && r.error) ? r.error : 'No se pudo enviar al equipo');
        return;
      }
      apunta(nombre, 'yo', texto);
      hilo(nombre, false);
      return;
    }
    var i = document.getElementById('chatIn');
    var bar = i ? i.parentElement : null;
    if (i) {
      i.value = texto;
      window.__mcCifradoEco = true;   // el eco en el hilo ya lo puso quien llama
      var g = document.getElementById('chatGo');
      if (g) { try { g.click(); } catch (e) {} }
      window.__mcCifradoEco = false;
      setTimeout(function () { ocultaBarra(); }, 40);
      setTimeout(function () { ocultaBarra(); }, 400);
    }
    apunta(nombre, 'yo', texto);
    hilo(nombre, window.__mcChat.esBotNombre(nombre));
  }

  function apunta(nombre, de, texto) {
    if (!convos[nombre]) convos[nombre] = [];
    convos[nombre].push({ de: de, t: texto, h: hora(), ts: Date.now() });
    if (convos[nombre].length > 60) convos[nombre].shift();
    guarda();
    if (de === 'el' && abiertoHilo !== nombre) sinLeer[nombre] = (sinLeer[nombre] || 0) + 1;
  }

  function abrirHilo(nombre, esBot) {
    if (window.__mcChatAbrirRegistro) window.__mcChatAbrirRegistro();
    ocultaBarra();
    abiertoHilo = nombre;
    sinLeer[nombre] = 0;
    hilo(nombre, esBot);
  }

  function abrirLista(soloContactos) {
    /* 642 · Sam: al abrir el chat no salian las dos pestanas, solo aparecian al
       tocar «Mensajes». La causa: abrirLista encendia ademas el REGISTRO (la
       lista de mensajes flotante), que tapaba la ventana de conversaciones.
       Ahora se abre directamente la ventana, con sus pestanas arriba. */
    if (window.__mcChatCerrarRegistro) { try { window.__mcChatCerrarRegistro(); } catch (e) {} }
    ocultaBarra();
    abiertoHilo = null;
    lista(!!soloContactos);
  }

  function cerrar() {
    abiertoHilo = null;
    var u = document.getElementById('mcChatUI');
    if (u) u.remove();
  }

  // tocar fuera del registro lo cierra (el registro no bloquea: va en pointer-events:none)
  document.addEventListener('pointerdown', function (e) {
    var p = document.getElementById(PID);
    if (!p || getComputedStyle(p).display === 'none') return;
    var t = e.target;
    if (t && t.closest && t.closest('#' + PID)) return;
    if (window.__mcChatCerrarRegistro) window.__mcChatCerrarRegistro();
  }, true);

  // el aviso ✉ y el botón CHAT abren la conversación / la lista
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.id === 'mcAviso') { e.stopPropagation(); }
  }, true);

  window.__mcChat.abrirLista = abrirLista;

  // Sam (11 dic, 02:24): la lista de conectados se repinta todo el tiempo y el arrastre
  // pegado al elemento no aguantaba. Se escucha en el documento y se filtra por zona:
  // asi funciona aunque el HUD se repinte o reemplace el elemento.
  (function arrastrePlistDoc() {
    if (window.__mcArrastrePlistDoc) return;
    window.__mcArrastrePlistDoc = true;
    var y0 = 0, st0 = 0, activo = false;
    function enLista(t) {
      var pl = document.getElementById('plist');
      if (!pl || !t) return null;
      var r = pl.getBoundingClientRect();
      if (t.clientX < r.left || t.clientX > r.right || t.clientY < r.top || t.clientY > r.bottom) return null;
      return pl;
    }
    document.addEventListener('touchstart', function (e) {
      var t = e.touches && e.touches[0];
      var pl = enLista(t);
      if (!pl) { activo = false; return; }
      activo = true; y0 = t.clientY; st0 = pl.scrollTop;
    }, { passive: true, capture: true });
    document.addEventListener('touchmove', function (e) {
      if (!activo) return;
      var t = e.touches && e.touches[0];
      var pl = document.getElementById('plist');
      if (!t || !pl) return;
      if (e.cancelable) e.preventDefault();
      pl.scrollTop = st0 - (t.clientY - y0);
    }, { passive: false, capture: true });
    document.addEventListener('touchend', function () { activo = false; }, { passive: true, capture: true });
    document.addEventListener('touchcancel', function () { activo = false; }, { passive: true, capture: true });
  })();
  window.__mcChat.apunta = apunta;
  window.__mcArrastraDedo = arrastraDedo;
  window.__mcAlFondo = alFondo;
  window.__mcChat.abrirHilo = abrirHilo;
  window.__mcChat.cerrarUI = cerrar;
  window.__mcChat.convOS = true;
  window.__mcChat.hiloActual = function () { return abiertoHilo; };
  window.__mcChat.recibir = function (nombre, texto, mio) { apunta(nombre, mio ? 'yo' : 'el', texto); if (abiertoHilo === nombre) hilo(nombre, window.__mcChat.esBotNombre(nombre)); };
  window.__mcChat.conversaciones = function () { var o = {}; Object.keys(convos).forEach(function (k) { o[k] = convos[k].length; }); return o; };
  window.__mcChat.esBotNombre = window.__mcChat.esBotNombre || function (n) { return false; };
})();

/* ---------- teclado propio del chat (12 dic 00:0x) ----------
   Sam: el teclado del sistema se come la pantalla y no se ajusta.
   Este teclado vive dentro de la ventanita: no abre el del teléfono. */
(function () {
  if (window.__mcTeclado) return;
  window.__mcTeclado = true;
  var LET = [['q','w','e','r','t','y','u','i','o','p'],
             ['a','s','d','f','g','h','j','k','l','\u00f1'],
             ['z','x','c','v','b','n','m','.',',','?']];
  var NUM = [['1','2','3','4','5','6','7','8','9','0'],
             ['-','_','@','#','$','%','&','*','(',')'],
             ['+','=','/',':',';','"',"'",'!','\u00bf','\u00a1']];
  var modo = 'letras';


  // Sam (01:52): el teclado propio se abre al tocar el campo y se cierra al volver a tocarlo.
  if (!window.__mcTecToggle) {
    window.__mcTecToggle = true;
    document.addEventListener('pointerdown', function (e) {
      var inp = document.getElementById('mcConvIn');
      var kb = document.getElementById('mcTec');
      if (!inp || !kb) return;
      if (!inp.contains(e.target)) return;
      var visible = kb.style.display && kb.style.display !== 'none';
      var u = document.getElementById('mcChatUI');
      if (u) {
        if (!visible) {
          // Sam (01:53): al abrir el teclado la ventana crece para que quepan mensajes.
          u.__mcTecCrece = { t: u.style.top, h: u.style.height };
          var alto = Math.min(innerHeight - 8, (parseFloat(u.style.height) || 170) + 150);
          u.style.setProperty('height', Math.round(alto) + 'px', 'important');
          u.style.setProperty('top', '4px', 'important');
        } else if (u.__mcTecCrece) {
          u.style.setProperty('top', u.__mcTecCrece.t, 'important');
          u.style.setProperty('height', u.__mcTecCrece.h, 'important');
          u.__mcTecCrece = null;
        }
      }
      kb.style.display = visible ? 'none' : 'flex';
      var c = document.getElementById('mcHiloCuerpo');
      if (c) setTimeout(function () { try { c.scrollTop = c.scrollHeight; } catch (x) {} }, 40);
    }, true);
  }

  // Sam (11 dic, 01:55): la lista de jugadores del HUD tambien se desliza. Se engancha
  // el mismo arrastre manual y se sube hasta el ultimo nombre.


  // Sam (11 dic, 02:11): sin barras de deslizamiento a la vista. Se desliza igual con el dedo.
  (function () {
    if (document.getElementById('mcScrollOculto')) return;
    var st = document.createElement('style');
    st.id = 'mcScrollOculto';
    st.textContent = '#plist,[id^=mcChatPanel],#mcListaCuerpo,#mcHiloCuerpo{scrollbar-width:none;-ms-overflow-style:none}' +
      '#plist::-webkit-scrollbar,[id^=mcChatPanel]::-webkit-scrollbar,#mcListaCuerpo::-webkit-scrollbar,#mcHiloCuerpo::-webkit-scrollbar{display:none;width:0;height:0}';
    document.head.appendChild(st);
  })();
  function monta() {
    var inp = document.getElementById('mcConvIn');
    if (!inp || inp.__tec) return;
    var pie = inp.parentElement;
    var u = document.getElementById('mcChatUI');
    if (!pie || !u) return;
    inp.__tec = true;
    inp.setAttribute('readonly', 'readonly');
    inp.setAttribute('inputmode', 'none');
    inp.addEventListener('focus', function () { try { inp.blur(); } catch (e) {} });

    var kb = document.createElement('div');
    kb.id = 'mcTec';
    // Sam (11 dic, 01:52): el teclado tapaba el hilo y solo se veia un mensaje.
    // Ahora aparece solo al tocar el campo de escribir, y se cierra con otro toque.
    kb.style.cssText = 'display:none;flex-direction:column;gap:3px;padding:4px 5px 5px;background:rgba(255,255,255,.05);border-top:1px solid #2c3a52;flex:0 0 auto';

    function tecla(txt, flex, bg, fn) {
      var b = document.createElement('button');
      b.textContent = txt;
      b.style.cssText = 'flex:' + flex + ';min-width:0;height:24px;padding:0;border-radius:5px;border:1px solid #3a4a66;background:' + bg + ';color:#fff;font:700 13px system-ui;cursor:pointer';
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fn(); }, { passive: false });
      return b;
    }

    function pinta() {
      kb.innerHTML = '';
      (modo === 'letras' ? LET : NUM).forEach(function (fila) {
        var r = document.createElement('div');
        r.style.cssText = 'display:flex;gap:3px';
        fila.forEach(function (ch) {
          r.appendChild(tecla(ch, '1', '#1b2637', function () { inp.value += ch; }));
        });
        kb.appendChild(r);
      });
      var r4 = document.createElement('div');
      r4.style.cssText = 'display:flex;gap:3px';
      r4.appendChild(tecla(modo === 'letras' ? '123' : 'abc', '1.4', '#243247', function () {
        modo = modo === 'letras' ? 'num' : 'letras'; pinta();
      }));
      r4.appendChild(tecla('espacio', '3', '#1b2637', function () { inp.value += ' '; }));
      r4.appendChild(tecla('\u232b', '1', '#243247', function () { inp.value = inp.value.slice(0, -1); }));
      r4.appendChild(tecla('\u27A4', '1.4', '#2c7a3f', function () {
        var g = document.getElementById('mcConvGo'); if (g) g.click();
      }));
      kb.appendChild(r4);
    }

    pinta();
    pie.parentNode.insertBefore(kb, pie.nextSibling);

    if (!u.__altoBase) { u.__altoBase = Math.round(u.getBoundingClientRect().height); }
    // Sam (11 dic, 07:3x): aqui se recortaba el alto al 78% de la pantalla y se perdia
    // el tamano elegido a mano. Ya no se recorta: solo se limita a la pantalla.
    var altoAct = Math.round(u.getBoundingClientRect().height);
    var altoMax = Math.round(innerHeight - 8);
    if (altoAct > altoMax) { u.style.setProperty('height', altoMax + 'px', 'important'); }
  }
  setInterval(monta, 700);
})();

/* ---------- mover y redimensionar la ventana del chat ---------- */
(function () {
  if (window.__mcMueve) return;
  window.__mcMueve = true;

  function guarda(u) {
    var r = u.getBoundingClientRect();
    try {
      localStorage.setItem('mcChatBox', JSON.stringify({
        x: Math.round(r.x), y: Math.round(r.y),
        w: Math.round(r.width), h: Math.round(r.height)
      }));
    } catch (e) {}
  }

  function pone(u, x, y, w, h) {
    var vw = innerWidth, vh = innerHeight;
    // Sam (11 dic, 07:3x): ni encogerse hasta desaparecer ni salirse de la pantalla.
    w = Math.max(220, Math.min(w, vw - 4));
    h = Math.max(200, Math.min(h, vh - 4));
    x = Math.max(2, Math.min(x, vw - w - 2));
    y = Math.max(2, Math.min(y, vh - h - 2));
    u.style.setProperty('left', Math.round(x) + 'px', 'important');
    u.style.setProperty('top', Math.round(y) + 'px', 'important');
    u.style.setProperty('width', Math.round(w) + 'px', 'important');
    u.style.setProperty('height', Math.round(h) + 'px', 'important');
  }

  function arrastra(u, e, modo) {
    var r = u.getBoundingClientRect();
    var x0 = e.clientX, y0 = e.clientY, x = r.x, y = r.y, w = r.width, h = r.height;
    var movio = false;
    var ultimoGuardo = 0;
    function mv(ev) {
      var dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) movio = true;
      if (modo === 'mover') pone(u, x + dx, y + dy, w, h);
      else pone(u, x, y, w + dx, h + dy);
      // Sam (11 dic, 07:3x): si el chat se repinta en medio del arrastre (llega un
      // mensaje), el tamano se perdia. Se guarda mientras se arrastra, no solo al soltar.
      if (movio) {
        var ahora = Date.now();
        if (ahora - ultimoGuardo > 150) { ultimoGuardo = ahora; guarda(u); }
      }
    }
    function fin() {
      document.removeEventListener('pointermove', mv, true);
      document.removeEventListener('pointerup', fin, true);
      document.removeEventListener('pointercancel', fin, true);
      if (movio) guarda(u);
    }
    document.addEventListener('pointermove', mv, true);
    document.addEventListener('pointerup', fin, true);
    document.addEventListener('pointercancel', fin, true);
  }

  function engancha() {
    var u = document.getElementById('mcChatUI');
    if (!u) return;
    if (!u.querySelector('#mcGrip')) {
      // Sam (11 dic, 07:3x): el tirador viejo eran 18 px en la esquina de abajo, justo
      // encima del boton Contactos y del micro: con el dedo no se podia tomar. Ahora es
      // un boton de 30 px en la esquina de arriba a la derecha, con su flecha visible.
      // La esquina de arriba a la derecha es del boton de salir del mundo (mcSalir2),
      // y la de abajo la pisan Contactos y el micro. Va en el borde derecho, a media
      // altura: 26x64, cabe el dedo y no se encima con ningun boton.
      var g = document.createElement('div');
      g.id = 'mcGrip';
      g.setAttribute('aria-label', 'Cambiar tamano del chat');
      g.title = 'Arrastra para cambiar el tamano';
      g.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#cfe0f5" ' +
        'stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 4v16"/><path d="M8.5 7.5 12 4l3.5 3.5"/><path d="M8.5 16.5 12 20l3.5-3.5"/></svg>';
      g.style.cssText = 'position:absolute;right:2px;top:50%;transform:translateY(-50%);' +
        'width:26px;height:64px;z-index:9;display:flex;align-items:center;justify-content:center;' +
        'box-sizing:border-box;border-radius:9px;border:1px solid #3a4a66;background:rgba(27,38,55,.94);' +
        'cursor:ns-resize;touch-action:none;user-select:none;-webkit-user-select:none;' +
        'box-shadow:0 1px 4px rgba(0,0,0,.5)';
      g.addEventListener('pointerdown', function (e) {
        e.preventDefault(); e.stopPropagation();
        try { g.setPointerCapture(e.pointerId); } catch (x) {}
        arrastra(u, e, 'tamano');
      }, true);
      u.appendChild(g);
    }
    var cab = u.firstElementChild;
    if (cab && !cab.__mover) {
      cab.__mover = true;
      cab.style.cursor = 'move';
      cab.style.touchAction = 'none';
      cab.addEventListener('pointerdown', function (e) {
        var t = e.target;
        if (t && t.closest && t.closest('button')) return;
        e.preventDefault();
        arrastra(u, e, 'mover');
      }, true);
    }
  }
  window.__mcEngancha = engancha;
  setInterval(engancha, 400);
})();


/* ---------- v32 (11 dic 2026): chat cifrado con contrasena de sala ----------
   El broker (broker.hivemq.com) es publico y sin contrasena: cualquiera que sepa el
   topico lee lo que se escribe. Aqui se cifra en el navegador ANTES de publicar:
     - AES-GCM 256 con llave derivada de la contrasena de la sala (PBKDF2-SHA256, 150.000
       iteraciones, sal fija).
     - El nombre del topico tambien sale de la contrasena, asi que sin ella ni siquiera se
       cae en la misma sala ni se ve cuanta gente hay.
     - Sin contrasena NO se publica nada en claro: se avisa y se pide.
   Es una contrasena COMPARTIDA, no cuentas por jugador: quien la tenga lee y escribe.
   No esconde que hay gente conectada, solo lo que se dice. */
(function () {
  if (window.__mcCifrado) return;
  window.__mcCifrado = true;

  var LS_PW = 'mc_chat_pw';
  var SAL = 'mundocubos-chat-v1';
  var ITER = 150000;
  var PREFIJO = 'mundocubos-sam675805-v3/ch/';
  var V = 1;

  var pw = '', clave = null, topico = '', sala = '', cli = null, estado = 'sin', raiz = null;
  var miK = Math.random().toString(36).slice(2, 10);   // para no duplicar lo que yo mando
  try { pw = localStorage.getItem(LS_PW) || ''; } catch (e) { pw = ''; }

  function enc(t) { return new TextEncoder().encode(t); }
  function hex(b) { var v = new Uint8Array(b), s = ''; for (var i = 0; i < v.length; i++) s += ('0' + v[i].toString(16)).slice(-2); return s; }
  function b64(b) { var v = new Uint8Array(b), s = ''; for (var i = 0; i < v.length; i++) s += String.fromCharCode(v[i]); return btoa(s); }
  function deb64(t) { var a = atob(t), v = new Uint8Array(a.length); for (var i = 0; i < a.length; i++) v[i] = a.charCodeAt(i); return v; }
  function junto(a, txt) { var x = new Uint8Array(a), y = enc(txt), o = new Uint8Array(x.length + y.length); o.set(x, 0); o.set(y, x.length); return o; }
  function nombre() { try { return (window.__w && window.__w.me && window.__w.me.name) || 'Jugador'; } catch (e) { return 'Jugador'; } }
  function hora() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function hayCrypto() { return !!(window.crypto && crypto.subtle && crypto.subtle.importKey); }

  // ---------- llaves ----------
  async function prepara() {
    clave = null; topico = ''; sala = ''; estado = 'sin';
    if (!pw || !hayCrypto()) { pinta(); return; }
    try {
      var base = await crypto.subtle.importKey('raw', enc(pw), 'PBKDF2', false, ['deriveBits']);
      var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc(SAL), iterations: ITER, hash: 'SHA-256' }, base, 256);
      raiz = bits;
      clave = await crypto.subtle.importKey('raw', bits, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
      // el topico sale de un hash de la llave (no de la llave: asi no se filtra ni un bit)
      var h = await crypto.subtle.digest('SHA-256', junto(bits, '|topico'));
      topico = PREFIJO + hex(h).slice(0, 16);
      sala = hex(h).slice(0, 4).toUpperCase();
      estado = 'listo';
    } catch (e) { estado = 'error'; }
    pinta();
    conecta();
  }

  async function cifra(obj) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, clave, enc(JSON.stringify(obj)));
    return JSON.stringify({ v: V, iv: b64(iv), c: b64(ct) });
  }
  async function descifra(txt) {
    var o = JSON.parse(txt);
    if (!o || o.v !== V || !o.iv || !o.c) return null;
    var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deb64(o.iv) }, clave, deb64(o.c));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  /* 16 dic: privado de verdad. Cada pareja de jugadores tiene su propio tema,
     que sale de la llave de la sala y de los dos nombres ordenados. Quien no es
     uno de los dos no esta suscrito, asi que no le llega. El cifrado es el mismo
     de la sala. */
  /* el mismo nombre tiene que dar el mismo tema siempre: sin acentos, minusculas,
     espacios de sobra fuera y uno solo entre palabras */
  function norm(s) {
    var t = '';
    try { t = String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { t = String(s || ''); }
    return t.toLowerCase().replace(/\s+/g, ' ').trim();
  }
  function parNorm(a1, b1) { return [norm(a1), norm(b1)].sort().join('|'); }
  async function topicoPareja(a1, b1) {
    if (!raiz) return '';
    var h = await crypto.subtle.digest('SHA-256', junto(raiz, '|pv|' + parNorm(a1, b1)));
    return PREFIJO + 'pv/' + hex(h).slice(0, 16);
  }
  /* 16 dic: el privado se cifra con una llave que solo tienen los dos. Se saca con
     ECDH (P-256) sobre el mismo tema de la pareja: cada uno manda su llave publica
     y con la del otro saca el secreto. Quien mire el tema ve las llaves publicas,
     que no sirven para descifrar. La llave de la sala NO se usa para esto. */
  var parejas = {};          // par normalizado -> {tema, mio, secreto, cola}
  function parejaPorTema(tema) {
    for (var k in parejas) {
      if (parejas[k].tema === tema) return parejas[k];
      if (parejas[k].temaS && parejas[k].temaS === tema) return parejas[k];
    }
    return null;
  }
  /* 16 dic: cuando ya hay secreto, el contenido va por un tema que SALE DEL SECRETO.
     Asi, quien solo tenga la contrasena de la sala ya no puede calcular donde se
     habla. El tema de encuentro (el que sale de la sala) se queda solo para el
     intercambio de llaves. */
  async function temaDelSecreto(p) {
    if (!p || !p.bits) return '';
    try {
      var h = await crypto.subtle.digest('SHA-256', junto(p.bits, '|tema'));
      return PREFIJO + 'pv/' + hex(h).slice(0, 16);
    } catch (e) { return ''; }
  }
  async function parejaDe(a1, b1) {
    var par = parNorm(a1, b1);
    var p = parejas[par];
    if (!p) {
      p = parejas[par] = { par: par, tema: await topicoPareja(a1, b1), otro: (norm(a1) === norm(nombre()) ? b1 : a1), mio: null, secreto: null, cola: [] };
    }
    return p;
  }
  /* 16 dic: la llave del privado es la del APARATO (la misma del buzon y del QR), no
     una efimera de la sesion. Si fuera efimera, la pagina y el servicio del APK (que
     usa la del aparato) serian dos identidades distintas y con la app cerrada no se
     hablarian. Si no hay llave de aparato se cae a la efimera de antes, para no
     romper nada. */
  async function llaveDePareja() {
    try {
      if (window.__mcLlaveAparato) {
        var k = await window.__mcLlaveAparato();
        if (k && k.priv) {
          var p2 = (k.pub && window.__mcRawDeSpki) ? window.__mcRawDeSpki(k.pub) : '';
          if (p2) return { priv: k.priv, pub: p2 };
        }
      }
    } catch (e) {}
    var eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
    return { priv: eph.privateKey, pub: b64(await crypto.subtle.exportKey('raw', eph.publicKey)) };
  }
  async function mandaMiLlave(p) {
    if (p.mio) return p.mio;
    p.mio = await llaveDePareja();
    if (!p.mio || !p.mio.pub) return p.mio;
    try { cli.publish(p.tema, JSON.stringify({ t: 'pvk', n: nombre(), k: p.mio.pub }), { qos: 0 }); window.__mcPvkPub = (window.__mcPvkPub || 0) + 1; } catch (e) { window.__mcPvkErr = String(e); }
    return p.mio;
  }
  async function recibeLlave(p, txt) {
    var o = null;
    try { o = JSON.parse(txt); } catch (e) { return; }
    if (!o || o.t !== 'pvk' || !o.k) return;
    if (norm(o.n) === norm(nombre())) return;          // mi propia llave
    /* solo vale la llave del OTRO de esta pareja: si alguien mas publica la suya
       en este tema, se ignora (si no, podria meterse en medio del trato) */
    if (!p.otro || norm(o.n) !== norm(p.otro)) return;
    if (!p.mio) await mandaMiLlave(p);                 // contesto con la mia
    if (p.secreto && p.pubOtra === o.k) return;         // la misma llave de siempre
    var habia = !!p.secreto;
    try {
      var ajeno = await crypto.subtle.importKey('raw', deb64(o.k), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
      var bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: ajeno }, p.mio.privateKey, 256);
      p.bits = new Uint8Array(bits);
      p.secreto = await crypto.subtle.importKey('raw', bits, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
      p.pubOtra = o.k;
      p.temaS = await temaDelSecreto(p);
      if (p.temaS) { try { cli.subscribe(p.temaS, { qos: 0 }); } catch (e) {} }
    } catch (e) { return; }
    /* si ya habia trato y la llave cambio, se dice: puede ser que reinstalo la app, y
       lo que quedo a medias no se va a poder abrir. En silencio no se deja. */
    if (habia) avisa((o.n || 'El otro') + ' tiene llave nueva. Lo que mande desde ahora si se lee; lo que quedo a medias, no.');
    // lo que se quedo esperando, ahora si
    var cola = p.cola.slice(); p.cola.length = 0;
    for (var i = 0; i < cola.length; i++) { try { await mandaPareja(p, cola[i]); } catch (e) {} }
  }
  async function mandaPareja(p, texto) {
    /* sin llave todavia: se guarda y se manda en cuanto se cierre el trato, pero
       para quien escribe el mensaje SI salio (antes le salia "no se pudo mandar") */
    if (!p.secreto) { p.cola.push(texto); await mandaMiLlave(p); return true; }
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, p.secreto, enc(JSON.stringify({ n: nombre(), t: String(texto).slice(0, 140), h: hora(), ts: Date.now(), k: miK })));
    /* con secreto, por el tema del secreto; sin secreto todavia, por el de encuentro */
    var destino = p.temaS || p.tema;
    try { cli.publish(destino, JSON.stringify({ v: 2, de: nombre(), iv: b64(iv), c: b64(ct) }), { qos: 0 }); return true; } catch (e) { return false; }
  }
  async function recibePareja(p, txt) {
    var o = null;
    try { o = JSON.parse(txt); } catch (e) { return; }
    if (!o) return;
    if (o.t === 'pvk') { await recibeLlave(p, txt); return; }   // llave publica del otro
    if (o.v !== 2 || !o.iv || !o.c) return;
    if (!p.secreto) { try { await recibeLlave(p, txt); } catch (e) {} return; }
    try {
      var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deb64(o.iv) }, p.secreto, deb64(o.c));
      var m = JSON.parse(new TextDecoder().decode(pt));
      if (!m || !m.t) return;
      if (m.k && m.k === miK) return;
      /* 16 dic: el aviso va ANTES de tocar la lista del chat: si la lista falla
         (por ejemplo porque la ventana no esta montada), el aviso sale igual. */
      avisaLlegada(m.n || 'Jugador', String(m.t));
      try { if (window.__mcChat && window.__mcChat.recibir) window.__mcChat.recibir(m.n || 'Jugador', String(m.t), false); } catch (e2) {}
    } catch (e) {
      /* llego un privado de esta pareja y no se pudo abrir: no se deja en silencio */
      p.fallos = (p.fallos || 0) + 1;
      if (p.fallos === 1) {
        avisa('No pude abrir un privado de ' + (p.otro || 'el otro') + '. Puede tener llave nueva (reinstalo la app).');
        try { p.mio = null; await mandaMiLlave(p); } catch (e3) {}
      }
    }
  }

  var parejasVistas = {};
  async function repasaParejas() {
    if (!raiz || !cli || !cli.connected) return;
    var nombres = {};
    try {
      var p = window.__w && window.__w.peers;
      if (p && p.forEach) p.forEach(function (v) { if (v && v.name) nombres[v.name] = 1; });
    } catch (e) {}
    try { if (window.__mcChat && window.__mcChat.conversaciones) { var c = window.__mcChat.conversaciones(); for (var k in c) if (k && k !== 'Mundo') nombres[k] = 1; } } catch (e) {}
    for (var n in nombres) {
      if (!n || n === nombre()) continue;
      var p = await parejaDe(nombre(), n);
      if (!p.tema || parejasVistas[p.tema]) continue;
      parejasVistas[p.tema] = 1;
      try { cli.subscribe(p.tema, { qos: 0 }); } catch (e) {}
    }
  }
  setInterval(repasaParejas, 5000);

  // ---------- red ----------
  function conecta() {
    if (cli) { try { cli.end(true); } catch (e) {} cli = null; }
    if (!topico) return;
    if (typeof mqtt === 'undefined') { estado = 'error'; pinta(); return; }
    estado = 'conectando'; pinta();
    var c = mqtt.connect('wss://broker.hivemq.com:8884/mqtt', {
      clientId: 'mcc_' + Math.random().toString(36).slice(2, 10),
      clean: true, connectTimeout: 8000, reconnectPeriod: 3000
    });
    cli = c;
    c.on('connect', function () { estado = 'listo'; pinta(); try { c.subscribe(topico, { qos: 0 }); } catch (e) {} });
    c.on('reconnect', function () { estado = 'conectando'; pinta(); });
    c.on('offline', function () { estado = 'conectando'; pinta(); });
    c.on('close', function () { estado = 'conectando'; pinta(); });
    c.on('error', function () { estado = 'error'; pinta(); });
    c.on('message', function (t, buf) {
      if (t === topico) { recibe(buf ? buf.toString() : ''); return; }
      if (t && t.indexOf(PREFIJO + 'pv/') === 0) {
        var txt = buf ? buf.toString() : '';
        var p = parejaPorTema(t);
        if (p) { recibePareja(p, txt); return; }
        try { if (JSON.parse(txt).t === 'pvk') { return; } } catch (e) {}
        return;
      }
    });
  }

  /* aviso o pitido, nunca las dos */
  function avisaLlegada(quien, texto) {
    var viendo = false;
    try {
      viendo = !document.hidden && window.__mcChat && window.__mcChat.abierto && window.__mcChat.abierto() &&
               window.__mcChat.hiloActual && window.__mcChat.hiloActual() === quien;
    } catch (e) { viendo = false; }
    if (viendo) return;
    if (!notifica(quien, texto)) { try { if (window.__mcChatPitar) window.__mcChatPitar(); } catch (e) {} }
  }

  function notifica(titulo, texto) {
    try {
      if (typeof Notification === 'undefined') return false;
      if (Notification.permission === 'granted') {
        try { new Notification(String(titulo || 'Mensaje'), { body: String(texto || '').slice(0, 120), tag: 'mcChat', silent: false }); return true; } catch (e) { return false; }
      }
      if (Notification.permission !== 'denied') { try { Notification.requestPermission(); } catch (e) {} }
    } catch (e) {}
    return false;
  }
  /* el permiso se pide con el primer toque, que es cuando los navegadores lo aceptan */
  (function pidePermiso() {
    function pide() {
      try { if (typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {}
      try { document.removeEventListener('pointerdown', pide, true); } catch (e) {}
    }
    try { document.addEventListener('pointerdown', pide, true); } catch (e) {}
  })();

  async function recibe(txt, privado) {
    if (!clave || !txt) return;
    try {
      var o = await descifra(txt);
      if (!o || !o.t) return;
      if (o.k && o.k === miK) return;   // es el eco de un mensaje mio: ya lo puse al enviarlo
      avisaLlegada(o.n || 'Jugador', String(o.t));
      try { if (window.__mcChat && window.__mcChat.recibir) window.__mcChat.recibir(o.n || 'Jugador', String(o.t), false); } catch (e2) {}
    } catch (e) { /* de otra sala, roto o manipulado: se ignora */ }
  }

  async function manda(texto, destino) {
    if (!clave || !cli) return false;
    try {
      var payload = await cifra({ n: nombre(), t: String(texto).slice(0, 140), h: hora(), ts: Date.now(), k: miK });
      if (destino && destino !== 'Mundo') {
        var p = await parejaDe(nombre(), destino);
        if (!p.tema) return false;
        try { cli.subscribe(p.tema, { qos: 0 }); } catch (e) {}
        return await mandaPareja(p, texto);
      }
      cli.publish(topico, payload, { qos: 0 });
      return true;
    } catch (e) { return false; }
  }

  // ---------- aviso pequeño ----------
  var tAviso = null;
  function avisa(txt) {
    var d = document.getElementById('mcCifAviso');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcCifAviso';
      d.style.cssText = 'position:fixed;left:50%;bottom:26%;transform:translateX(-50%);z-index:2147483005;' +
        'max-width:86vw;background:rgba(0,0,0,.9);border:1px solid #3a4a66;border-left:4px solid #fd5;' +
        'color:#fff;font:700 12.5px/1.3 system-ui,sans-serif;padding:9px 13px;border-radius:12px;' +
        'box-shadow:0 4px 14px rgba(0,0,0,.6);pointer-events:none;opacity:0;transition:opacity .18s';
      document.body.appendChild(d);
    }
    d.textContent = txt;
    d.style.opacity = '1';
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { d.style.opacity = '0'; }, 4200);
  }

  // ---------- candado en la barra del chat ----------
  function pinta() {
    var b = document.getElementById('mcPwBtn');
    if (!b) return;
    var ok = estado === 'listo';
    b.textContent = pw ? (ok ? '🔒' : '⏳') : '🔓';
    b.style.color = pw ? (ok ? '#8f8' : '#fd5') : '#fd5';
    b.title = pw ? ('Sala ' + sala + (ok ? ' · cifrado' : ' · conectando')) : 'Sin contrasena: el chat no manda nada';
    var sb = document.getElementById('mcPwSala');
    if (sb) sb.textContent = 'SALA ' + (sala || '—');
    var t = document.getElementById('mcPwEstado');
    if (t) t.textContent = pw
      ? ('Sala ' + sala + ' · ' + (ok ? 'cifrado y conectado' : (estado === 'error' ? 'sin conexion' : 'conectando...')))
      : 'Sin contrasena: no se manda nada al broker';
  }
  setInterval(function () {
    var nav = document.getElementById('mcNav');
    if (!nav) return;
    if (!document.getElementById('mcPwBtn')) {
      var b = document.createElement('button');
      b.id = 'mcPwBtn';
      b.setAttribute('aria-label', 'Contrasena de la sala');
      b.style.cssText = 'flex:0 0 auto;width:34px;border:0;background:transparent;font:800 14px system-ui;cursor:pointer;padding:0';
      b.onclick = function (e) { if (e) e.stopPropagation(); abrePanel(); };
      nav.appendChild(b);
    }
    pinta();
  }, 600);

  // ---------- panel de contrasena ----------
  function abrePanel() {
    var d = document.getElementById('mcPwPanel');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcPwPanel';
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483006;background:rgba(0,0,0,.74);display:flex;' +
        'align-items:center;justify-content:center;padding:14px';
      var c = document.createElement('div');
      c.style.cssText = 'width:100%;max-width:330px;background:rgba(10,16,26,.98);border:2px solid #2c3a52;' +
        'border-radius:14px;padding:14px;box-sizing:border-box;color:#fff;font:600 12px/1.35 system-ui,sans-serif;' +
        'box-shadow:0 12px 34px rgba(0,0,0,.7)';
      var h = document.createElement('div');
      h.textContent = 'Contrasena de la sala';
      // el codigo de sala, grande: dos personas lo comparan sin decirse la contrasena
      var salaBig = document.createElement('div');
      salaBig.id = 'mcPwSala';
      salaBig.style.cssText = 'font:800 22px/1.1 system-ui;letter-spacing:2px;color:#9fe0a8;margin:2px 0 8px';
      salaBig.textContent = 'SALA ' + (sala || '—');
      h.style.cssText = 'font:800 15px system-ui;margin-bottom:6px';
      var ex = document.createElement('div');
      ex.textContent = 'El chat se cifra en tu telefono con esta contrasena antes de salir. ' +
        'Quien no la tenga no lee nada, y ni siquiera entra a la misma sala. ' +
        'Es una contrasena compartida: quien la tenga puede leer y escribir.';
      ex.style.cssText = 'font:600 11px/1.35 system-ui;color:#c8d4e6;margin-bottom:9px';
      var i = document.createElement('input');
      i.id = 'mcPwIn';
      i.type = 'text';                    // se ve lo que escribe: en el telefono es facil equivocarse
      i.autocomplete = 'off';
      i.spellcheck = false;
      i.placeholder = 'Escribe la contrasena de la sala';
      i.value = pw;
      i.style.cssText = 'width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #3a4a66;' +
        'background:#0f1622;color:#fff;font:700 14px system-ui;margin-bottom:8px';
      var est = document.createElement('div');
      est.id = 'mcPwEstado';
      est.style.cssText = 'font:700 11px system-ui;color:#9fb4d0;margin-bottom:10px';
      function boton(txt, bg, fn) {
        var b = document.createElement('button');
        b.textContent = txt;
        b.style.cssText = 'width:100%;padding:11px;margin-top:6px;border-radius:9px;border:1px solid #3a4a66;' +
          'background:' + bg + ';color:#fff;font:800 13px system-ui;cursor:pointer';
        b.onclick = function (e) { if (e) e.stopPropagation(); fn(); };
        return b;
      }
      var guardar = boton('Guardar y conectar', '#2c7a3f', function () {
        // Sam: se limpian los espacios de los extremos y se avisa; mayusculas y
        // simbolos se quedan como los escribio (cambiarlos seria adivinar su clave).
        var v = (i.value || '').trim();
        if (v.length < 4) { est.textContent = 'Pon al menos 4 caracteres.'; return; }
        var limpiado = (i.value || '') !== v;
        try { localStorage.setItem(LS_PW, v); } catch (e) {}
        pw = v;
        cierraPanel();
        prepara();
        avisa('Contrasena guardada.' + (limpiado ? ' Quite espacios al principio o al final.' : ''));
        setTimeout(function () { avisa('Sala ' + (sala || '...')); }, 1100);
      });
      var borrar = boton('Borrar contrasena', '#7a2f2f', function () {
        try { localStorage.removeItem(LS_PW); } catch (e) {}
        pw = ''; clave = null; topico = ''; sala = '';
        if (cli) { try { cli.end(true); } catch (e) {} cli = null; }
        estado = 'sin';
        i.value = '';
        pinta();
        avisa('Contrasena borrada. El chat no manda nada.');
      });
      var cerrar = boton('Cerrar', '#1b2637', cierraPanel);
      c.appendChild(h); c.appendChild(salaBig); c.appendChild(ex); c.appendChild(i); c.appendChild(est);
      c.appendChild(guardar); c.appendChild(borrar); c.appendChild(cerrar);
      d.appendChild(c);
      d.addEventListener('pointerdown', function (e) { if (e.target === d) cierraPanel(); }, true);
      document.body.appendChild(d);
    }
    var inp = document.getElementById('mcPwIn');
    if (inp) inp.value = pw;
    d.style.display = 'flex';
    pinta();
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
  }
  function cierraPanel() {
    var d = document.getElementById('mcPwPanel');
    if (d) d.style.display = 'none';
  }
  window.__mcPwAbrir = abrePanel;

  // ---------- nada sale en claro ----------
  // El envio nativo del juego publica en claro. Se intercepta ANTES que el juego
  // (captura en el mismo elemento) y se manda cifrado. Sin contrasena no se manda.
  async function intercepta(e) {
    var i = document.getElementById('chatIn');
    if (!i) return;
    var texto = (i.value || '').trim();
    if (!texto) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    var eco = !!window.__mcCifradoEco;
    window.__mcCifradoEco = false;
    i.value = '';
    try { i.blur(); } catch (x) {}
    var bar = i.parentElement;
    if (bar) bar.style.setProperty('display', 'none', 'important');
    var pad = document.getElementById('padF');
    if (pad) pad.style.display = '';
    if (!pw) { avisa('Pon una contrasena para usar el chat.'); abrePanel(); return; }
    if (!clave) { avisa('Preparando el cifrado, espera un momento.'); return; }
    if (!cli) { avisa('Sin conexion: el mensaje no salio.'); return; }
    var destino = 'Mundo';
    try {
      if (window.__mcChatApartado === 'privado' && window.__mcChat && window.__mcChat.hiloActual) {
        var h = window.__mcChat.hiloActual();
        if (h && h !== 'Mundo') destino = h;
      }
    } catch (e) { destino = 'Mundo'; }
    var ok = await manda(texto, destino);
    if (!ok) { avisa('No se pudo mandar el mensaje.'); return; }
    if (!eco && window.__mcChat && window.__mcChat.recibir) window.__mcChat.recibir(destino, texto, true);
  }
  function engancha() {
    var g = document.getElementById('chatGo');
    if (g && !g.__mcCif) { g.__mcCif = true; g.addEventListener('click', intercepta, true); }
    var i = document.getElementById('chatIn');
    if (i && !i.__mcCif) {
      i.__mcCif = true;
      i.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') intercepta(e);
      }, true);
    }
  }
  setInterval(engancha, 400);
  engancha();

  // el boton de ubicacion tambien pasa por aqui (nada de texto en claro)
  prepara();
  /* 16 dic (tarde): este archivo se carga desde index.html antes de que el motor
     inyecte mqtt.min.js, asi que al arrancar con la contrasena ya guardada mqtt
     todavia no existe y el chat se quedaba en "error" para siempre: solo volvia a
     intentarlo al guardar la contrasena otra vez. Ahora, mientras no haya cliente,
     se vuelve a intentar cada poco; en cuanto mqtt aparece, conecta solo. No toca
     el transporte ni el cifrado: es el mismo conecta() de siempre, llamado otra vez. */
  setInterval(function () {
    if (cli) return;                       // ya hay cliente: el se reconecta solo
    if (!topico) return;                   // sin contrasena no hay nada que hacer
    if (typeof mqtt === 'undefined') return;  // mqtt todavia no ha llegado
    conecta();
  }, 1200);
  window.__mcCifradoEstado = function () { return { pw: !!pw, sala: sala, estado: estado, topico: topico }; };
  /* 16 dic: la contrasena de la sala, para que otros modulos (la carrera) puedan
     derivar su propio canal sin tocar la sal ni la llave de aqui. Devuelve SOLO el
     texto: ni la sal, ni la llave derivada, ni el canal. Vacio si no hay. */
  window.__mcChatSala = function () { return String(pw || ''); };
  window.__mcParejaPrueba = async function (a1, b1) { try { return await topicoPareja(a1, b1); } catch (e) { return 'ERR ' + e.message; } };
  /* 16 dic: para que la sala privada pueda publicar su codigo en el chat general.
     Manda como un mensaje normal y lo apunta en la lista, igual que el boton de enviar. */
  window.__mcChatManda = async function (t, destino) {
    var txt = String(t || '');
    var ok = await manda(txt, destino);
    /* igual que el boton de enviar: el mensaje propio se apunta en el hilo general */
    if (ok && window.__mcChat && window.__mcChat.recibir) { try { window.__mcChat.recibir(destino && destino !== 'Mundo' ? destino : 'Mundo', txt, true); } catch (e) {} }
    return ok;
  };
})();

/* ---------- v33 (11 dic 2026): tamano del chat con botones claros ----------
   Sam (16:57): "Regresa la opcion de ajuste del tamano de la ventana de chat".
   El tirador #mcGrip sigue existiendo (arrastra), pero es una tira de 26x64 en el
   borde derecho y con el dedo no se encuentra. Aqui van tres botones visibles en la
   cabecera del chat: CH / ME / GR. El tamano elegido se guarda y se respeta al
   reabrir. Topes: ni mas alto que el pad (para no taparlo) ni mas chico de lo que
   se lee. La cabecera (con la X de cerrar) queda siempre arriba, visible. */
(function () {
  if (window.__mcTam) return;
  window.__mcTam = true;
  var KEY = 'mcChatTam';
  var TAM = { chico: 1, mediano: 1, grande: 1 };

  function ui() { return document.getElementById('mcChatUI'); }

  function topeAbajo() {
    // el borde de arriba del pad (abajo de la pantalla), para no taparlo
    var tope = innerHeight - 4;
    try {
      var bs = document.querySelectorAll('#padF .pf');
      for (var i = 0; i < bs.length; i++) {
        var r = bs[i].getBoundingClientRect();
        if (r.height > 8 && r.width > 8 && r.top > innerHeight * 0.4) tope = Math.min(tope, r.top - 8);
      }
    } catch (e) {}
    return Math.max(240, Math.round(tope));
  }

  function topeDerecha() {
    // en horizontal el pad tiene botones arriba a la derecha: el chat grande no debe
    // pasar por encima de ellos. En vertical no hay botones del pad arriba a la
    // derecha, asi que el tope no cambia nada.
    var vw = innerWidth, m = vw - 8;
    try {
      var bs = document.querySelectorAll('#padF .pf');
      for (var i = 0; i < bs.length; i++) {
        var r = bs[i].getBoundingClientRect();
        if (r.width > 8 && r.height > 8 && r.top < innerHeight * 0.5 && r.left > vw * 0.7) m = Math.min(m, r.left - 8);
      }
    } catch (e) {}
    return Math.max(220, Math.round(m));
  }

  /* ---------- la franja libre cuando el kart esta montado (16 dic) ----------
     Con el kart montado, la ventana del chat abierta tapaba el volante. Aqui se
     calcula la franja que queda entre la columna de la izquierda (volante,
     BAJARTE, emotes, el icono del chat) y la de la derecha (B, A, ITEM), y ahi
     se mete la ventana. Se mide con las cajas reales: si manana cambian de
     tamano o de sitio, la franja se recalcula sola. */
  function cajaDe(e) {
    if (!e) return null;
    var r = e.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return null;
    return { x: r.left, y: r.top, w: r.width, h: r.height, der: r.right, abajo: r.bottom };
  }
  function franjaCarro() {
    try {
      if (!document.body || !/\bpf-carro\b/.test(document.body.className)) return null;
    } catch (e) { return null; }
    var W = innerWidth, H = innerHeight, izq = 0, der = W, i, c;
    var sel = ['#pcVol', '#pcBajar', '#padF .pf[data-k="emotes"]', '#padF .pf[data-k="chat"]'];
    for (i = 0; i < sel.length; i++) {
      c = cajaDe(document.querySelector(sel[i]));
      if (c && c.x < W * 0.5) izq = Math.max(izq, c.der);
    }
    /* Los controles del kart no son <button>: A, B e ITEM son cajas dentro de
       #padCarro. Se recorren todas y se parte por donde esta cada una: las de la
       izquierda marcan el borde izquierdo de la franja y las de la derecha el
       derecho. */
    var hijos = document.querySelectorAll('#padCarro *');
    for (i = 0; i < hijos.length; i++) {
      c = cajaDe(hijos[i]);
      if (!c || c.w < 24 || c.h < 24) continue;
      var centro = c.x + c.w / 2;
      if (centro < W * 0.5) izq = Math.max(izq, c.der);
      else der = Math.min(der, c.x);
    }
    var x = Math.round(izq + 6), w = Math.round(der - 6 - x);
    if (w < 220) return null;              // no cabe: se usa el calculo de siempre
    var y = 4, h = H - 8;
    var hud = cajaDe(document.getElementById('mkHud'));
    if (hud && hud.y < H * 0.35) {         // el marcador de la carrera, arriba
      y = Math.round(hud.abajo + 6);
      h = H - y - 6;
      if (h < 190) { y = 4; h = H - 8; }
    }
    return { x: x, y: y, w: Math.min(w, W - x - 4), h: h };
  }

  function medidas(n) {
    var vw = innerWidth, vh = innerHeight;
    var x = 8, y = 4;
    var w, h;
    var fr = franjaCarro();
    if (fr) {
      // con el kart montado, la ventana vive en la franja libre: no toca ni el
      // volante ni A, B, ITEM, BAJARTE ni EMOTES
      var fw = Math.max(220, Math.min(fr.w, vw - fr.x - 4));
      var fh = Math.max(190, Math.min(fr.h, vh - 8));
      return { x: fr.x, y: fr.y, w: Math.round(fw), h: Math.round(fh) };
    }
    // los tres salen del mismo tope de abajo, para que chico < mediano < grande
    // siempre, en vertical y en horizontal.
    var tope = topeAbajo();
    if (n === 'chico') { w = Math.min(250, vw - 16); h = Math.round(tope * 0.75) - y - 4; }
    else if (n === 'mediano') { w = Math.min(320, vw - 16); h = tope - y - 34; }
    else { w = vw - 16; h = tope - y - 4; }
    w = Math.max(220, Math.min(w, vw - 4, topeDerecha() - x));
    h = Math.max(200, Math.min(h, vh - 8));
    // si el alto disponible bajo el pad es menor que el minimo, se permite el minimo
    return { x: x, y: y, w: Math.round(w), h: Math.round(h) };
  }

  function pone(u, m) {
    u.style.setProperty('left', m.x + 'px', 'important');
    u.style.setProperty('top', m.y + 'px', 'important');
    u.style.setProperty('width', m.w + 'px', 'important');
    u.style.setProperty('height', m.h + 'px', 'important');
    // el panel trae un max-height propio (el que usaba el modo compacto): si no se
    // suelta, el alto elegido nunca pasa de ese tope.
    u.style.setProperty('max-height', 'none', 'important');
  }

  function guardaTam(n) { try { localStorage.setItem(KEY, n); } catch (e) {} }
  function leeTam() { try { var v = localStorage.getItem(KEY); return TAM[v] ? v : 'chico'; } catch (e) { return 'chico'; } }

  function aplica(n) {
    var u = ui();
    if (!u) return;
    pone(u, medidas(n));
    // el tamano a mano tambien queda guardado, para que el arrastre viejo no lo pise
    try {
      var r = u.getBoundingClientRect();
      localStorage.setItem('mcChatBox', JSON.stringify({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }));
    } catch (e) {}
    pinta(u, n);
  }

  function pinta(u, n) {
    var caja = u.querySelector('#mcTam');
    if (!caja) return;
    var bs = caja.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var act = bs[i].getAttribute('data-t') === n;
      bs[i].style.background = act ? '#2f5d8a' : '#1b2637';
      bs[i].style.borderColor = act ? '#7fb3e8' : '#3a4a66';
      bs[i].style.color = act ? '#fff' : '#cfe0f5';
    }
  }

  function botones(u) {
    if (u.querySelector('#mcTam')) return;
    var cab = u.firstElementChild;
    if (!cab) return;
    var caja = document.createElement('div');
    caja.id = 'mcTam';
    caja.setAttribute('role', 'group');
    caja.setAttribute('aria-label', 'Tamano de la ventana del chat');
    caja.style.cssText = 'flex:0 0 auto;display:flex;gap:3px;align-items:center;margin-left:auto;margin-right:4px';
    var defs = [['chico', 'CH', 'Chat chico'], ['mediano', 'ME', 'Chat mediano'], ['grande', 'GR', 'Chat grande']];
    defs.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-t', d[0]);
      b.setAttribute('aria-label', d[2]);
      b.title = d[2];
      b.textContent = d[1];
      b.style.cssText = 'flex:0 0 auto;width:30px;height:24px;padding:0;border-radius:6px;border:1px solid #3a4a66;' +
        'background:#1b2637;color:#cfe0f5;font:800 11px system-ui;cursor:pointer;touch-action:manipulation';
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        guardaTam(d[0]);
        aplica(d[0]);
      }, true);
      caja.appendChild(b);
    });
    // antes de la X de cerrar, para que la X quede la ultima a la derecha
    var ult = cab.lastElementChild;
    if (ult && ult !== cab) cab.insertBefore(caja, ult); else cab.appendChild(caja);
  }

  // el chat se reconstruye cada vez que se abre: se vuelve a aplicar el tamano guardado
  function tick() {
    var u = ui();
    if (!u) return;
    botones(u);
    if (!u.__mcTamAplicado) {
      u.__mcTamAplicado = true;
      aplica(leeTam());
    }
  }
  setInterval(tick, 350);

  // al soltar un arrastre del tirador, que el toque no llegue al juego de abajo
  (function sinFugas() {
    var movido = false, x0 = 0, y0 = 0;
    document.addEventListener('pointerdown', function (e) {
      var g = e.target && e.target.closest && e.target.closest('#mcGrip');
      if (!g) { movido = false; return; }
      movido = false; x0 = e.clientX; y0 = e.clientY;
    }, true);
    document.addEventListener('pointermove', function (e) {
      if (Math.abs(e.clientX - x0) > 4 || Math.abs(e.clientY - y0) > 4) movido = true;
    }, true);
    document.addEventListener('click', function (e) {
      if (!movido) return;
      movido = false;
      e.stopPropagation(); e.preventDefault();
    }, true);
  })();

  window.__mcTamAplica = aplica;
})();

/* ---------- v34 (11 dic 2026): una sola regla de transparencia para las ventanas ----------
   Sam: "Todas las ventanas flotantes deben ser semitransparentes", mismo nivel en todas
   y el texto siempre legible. Decision de Main: rgba(8,12,20,.62) para todas.
   Los selectores de abajo salieron de leer el DOM con cada panel abierto y del codigo de
   cada modulo (id real, no inventado). Solo se toca el fondo de la ventana: los paneles
   claros de adentro (los grises de ajustes, creditos y mapa) se quedan como estan, y la
   sombra de texto va solo en las ventanas que escriben en blanco sobre fondo oscuro. */
(function () {
  if (window.__mcTransp) return;
  window.__mcTransp = true;
  var VENTANAS = [
    '#mcChatUI',        /* chat de conversaciones */
    '#mcEmotes',        /* panel de emotes */
    '#inv',             /* mochila / inventario */
    '#mapov',           /* mapa grande */
    '.mcdr-panel',      /* panel de drones */
    '#pPaleta',         /* paleta de texturas */
    '#avatares',        /* biblioteca de avatares */
    '#crPanel',         /* creditos */
    '#texPanel',        /* panel de texturas */
    '#mcPwPanel',       /* contrasena de sala del chat */
    '#vzPanel',         /* panel de voz */
    '#vzEntra',         /* aviso de entrada de voz */
    '#smPanel'          /* ajustes */
  ].join(',');
  var TEXTO = ['#mcChatUI', '#mcEmotes', '#inv', '.mcdr-panel', '#pPaleta', '#avatares', '#mcPwPanel'].join(',');
  var st = document.createElement('style');
  st.id = 'mcTranspCss';
  st.textContent =
    VENTANAS + '{background-color:rgba(8,12,20,.62)!important;' +
    'backdrop-filter:blur(1.5px);-webkit-backdrop-filter:blur(1.5px)}' +
    TEXTO + '{text-shadow:0 1px 2px rgba(0,0,0,.95),0 0 3px rgba(0,0,0,.75)}';
  (document.head || document.documentElement).appendChild(st);
})();

/* ---------- el boton del chat con el kart montado (16 dic) ----------
   Sam: «al subir al auto ya no se ve ese icono». La causa esta en el pad del
   carro: al montarse pone el cuerpo en modo carro y esa regla apaga TODOS los
   botones del pad (pf-carro #padF .pf{display:none!important}); solo vuelve a
   encender EMOTES. El del chat se queda apagado y no hay como abrirlo.

   Aqui se vuelve a encender ESE MISMO boton, el del pad, para que abra el MISMO
   chat del mundo: no hay chat nuevo ni aparte.

   Y se le busca sitio midiendo, porque la columna del pad choca con el volante.
   El orden importa: primero se saca el boton del flujo (position:fixed), y solo
   despues se miden los demas, porque al sacarlo los otros botones del pad se
   acomodan. Medir antes de mover fue justo lo que lo dejo encima de EMOTES. */
(function () {
  if (window.__mcChatCarro) return;
  window.__mcChatCarro = 1;

  var st = document.createElement('style');
  st.id = 'mcChatCarroCss';
  st.textContent = 'body.pf-carro #padF .pf[data-k="chat"]{display:flex!important}';
  (document.head || document.documentElement).appendChild(st);

  var MARGEN = 6;
  var fueraDeFlujo = false, ultimo = '', intentos = 0;

  function enCarro() { return document.body && /\bpf-carro\b/.test(document.body.className); }
  function btnChat() { return document.querySelector('#padF .pf[data-k="chat"]'); }

  function caja(e) {
    if (!e) return null;
    var r = e.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return null;
    return { x: r.left, y: r.top, w: r.width, h: r.height, der: r.right, abajo: r.bottom };
  }
  function cruza(a, b) {
    if (!a || !b) return false;
    return !(a.der <= b.x - MARGEN || a.x >= b.der + MARGEN || a.abajo <= b.y - MARGEN || a.y >= b.abajo + MARGEN);
  }

  /* los controles del kart y lo que no se puede tapar */
  function estorbos(propio) {
    var out = [], sel = [
      '#pcVol', '#pcBajar', '#padCarro button', '#padCarro [class*=btn]',
      '#padF .pf[data-k="emotes"]', '#mkHud', '#mkSubir', '#plist', '#mm',
      '#hud', '#bar', '#status', '#verTag', '.mcdr-btn'
    ];
    for (var i = 0; i < sel.length; i++) {
      var ns = document.querySelectorAll(sel[i]);
      for (var j = 0; j < ns.length; j++) {
        var e = ns[j];
        if (e === propio || (propio && propio.contains && propio.contains(e))) continue;
        var c = caja(e);
        if (c) out.push(c);
      }
    }
    return out;
  }

  /* El pad va escalado (transform), asi que left/top en el estilo y la caja que
     se ve no coinciden. Se mueve por la DIFERENCIA medida, no por el valor
     absoluto: asi da igual la escala o el desplazamiento del contenedor. */
  function mueveA(b, tx, ty) {
    var r = b.getBoundingClientRect();
    var cl = parseFloat(b.style.left), ct = parseFloat(b.style.top);
    if (!isFinite(cl)) cl = r.left;
    if (!isFinite(ct)) ct = r.top;
    var nx = Math.round(cl + (tx - r.left)), ny = Math.round(ct + (ty - r.top));
    b.style.setProperty('left', nx + 'px', 'important');
    b.style.setProperty('top', ny + 'px', 'important');
  }

  function libre(c, est) {
    var mio = { x: c.x, y: c.y, w: c.w, h: c.h, der: c.x + c.w, abajo: c.y + c.h };
    for (var k = 0; k < est.length; k++) { if (cruza(mio, est[k])) return false; }
    return true;
  }

  function sacaDelFlujo(b) {
    if (fueraDeFlujo) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty('position', 'fixed', 'important');
    b.style.setProperty('left', '0px', 'important');
    b.style.setProperty('top', '0px', 'important');
    b.style.setProperty('right', 'auto', 'important');
    b.style.setProperty('bottom', 'auto', 'important');
    b.style.setProperty('z-index', '61', 'important');
    fueraDeFlujo = true;
    ultimo = '';
  }
  function devuelveAlPad(b) {
    if (!fueraDeFlujo) return;
    b.style.removeProperty('position'); b.style.removeProperty('left');
    b.style.removeProperty('top'); b.style.removeProperty('z-index');
    b.style.removeProperty('right'); b.style.removeProperty('bottom');
    fueraDeFlujo = false; ultimo = '';
  }

  function coloca() {
    var b = btnChat();
    if (!b) return;
    if (!enCarro()) { devuelveAlPad(b); return; }
    sacaDelFlujo(b);                     // primero fuera del flujo
    if (!b.getBoundingClientRect().width) return;

    var r = b.getBoundingClientRect();
    var W = innerWidth, H = innerHeight;
    var w = Math.round(r.width) || 36, h = Math.round(r.height) || 45;
    var est = estorbos(b);

    // si donde esta ya no estorba, se queda quieto
    var aqui = { x: Math.round(r.left), y: Math.round(r.top), w: w, h: h };
    if (libre(aqui, est)) { ultimo = 'q' + aqui.x + ',' + aqui.y; return; }

    var em = caja(document.querySelector('#padF .pf[data-k="emotes"]'));
    var baj = caja(document.getElementById('pcBajar'));
    var cand = [];
    if (em) {
      cand.push({ x: em.x, y: em.y - h - MARGEN - 2 });     // encima del emote
      cand.push({ x: em.x - w - MARGEN - 2, y: em.y });     // a su izquierda
      cand.push({ x: em.x + em.w + MARGEN + 2, y: em.y });  // a su derecha
    }
    if (baj) cand.push({ x: baj.x, y: baj.y - h - MARGEN - 2 });
    cand.push({ x: 8, y: 8 });
    cand.push({ x: Math.round(W / 2 - w / 2), y: 8 });
    for (var gx = 8; gx < W - w; gx += 40) {
      for (var gy = 8; gy < H - h; gy += 44) cand.push({ x: gx, y: gy });
    }

    var elegido = null;
    for (var i = 0; i < cand.length; i++) {
      var c = cand[i];
      if (c.x < 2 || c.y < 2 || c.x + w > W - 2 || c.y + h > H - 2) continue;
      if (libre({ x: c.x, y: c.y, w: w, h: h }, est)) { elegido = c; break; }
    }
    if (!elegido) return;

    mueveA(b, elegido.x, elegido.y);
  }

  setInterval(coloca, 500);
  addEventListener('resize', function () { ultimo = ''; coloca(); });
  addEventListener('orientationchange', function () { setTimeout(function () { ultimo = ''; coloca(); }, 400); });
  try {
    new MutationObserver(function () { ultimo = ''; coloca(); })
      .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  } catch (e) {}
  window.__mcChatCarroColoca = coloca;
})();

/* ---------- carga de la carrera en sala (16 dic) ----------
   La carrera necesita el mundo del kart cargado. Se engancha sola en cuanto
   aparece window.MARIO, para no meter otro script en la lista del motor. */
(function () {
  if (window.__mcCargaCarrera) return;
  window.__mcCargaCarrera = 1;
  var puesto = false;
  setInterval(function () {
    if (puesto) return;
    if (!window.MARIO) return;
    puesto = true;
    var s = document.createElement('script');
    s.src = 'carrera-sala.js?v=1';
    s.defer = true;
    document.head.appendChild(s);
  }, 800);
})();
