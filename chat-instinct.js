/* INSTINCT · avisos de chat para Mundo Cubos
   Suma al chat que ya tiene el juego:
     - aviso flotante cuando llega un mensaje con el chat cerrado (nombre + texto)
     - contador de no leídos sobre el botón CHAT del pad
     - pitido, con silencio 🔊/🔇 guardado en el navegador
   No cambia el juego: escucha las líneas que el juego añade a su registro y
   engancha elementos que ya existen.

   Se pega al final del body, después del script del juego:
     <script src="chat-instinct.js?v=1"></script>
*/
(function () {
  if (window.__mcChat) return;

  var LS = 'mc_chatson';
  var P = {
    izq: 128,        // el HUD ocupa hasta x=124 y el botón de pantalla completa hasta y=40
    der: 8,
    top: 46,         // el aviso: debajo del botón de pantalla completa, a la derecha
    barra: 138,      // la barra de escribir, debajo del HUD: con el teclado abierto abajo no se ve
    registro: 226,   // el registro, debajo de la barra (la barra ocupa 146..218)
    max: 3,          // avisos a la vez
    ms: 4500,        // vida de cada aviso
    sonido: localStorage.getItem(LS) !== '0'
  };

  function el(id) { return document.getElementById(id); }
  function barra() { var i = el('chatIn'); return i ? i.parentElement : null; }
  function abierto() { var b = barra(); return !!b && getComputedStyle(b).display !== 'none'; }
  var reparaciones = 0, quiere = false, noLeidos = 0, log = null;

  // ---------- aviso: un solo indicador discreto, sin el texto del mensaje ----------
  // El jugador ve que alguien le escribió y decide si abre el chat. Toca el aviso y se abre.
  function aviso(nombre) {
    if (abierto()) return;                                   // ya lo está leyendo
    var d = el('mcAviso');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcAviso';
      d.style.cssText = 'position:fixed;right:16px;top:calc(max(8px, env(safe-area-inset-top)) + ' + P.top + 'px);max-width:200px;height:34px;box-sizing:border-box;display:none;align-items:center;gap:6px;background:rgba(0,0,0,.82);border-left:4px solid #fd5;border-radius:10px;padding:0 9px;font:700 12.5px/1 sans-serif;color:#fff;text-shadow:1px 1px 0 #000;box-shadow:0 2px 8px rgba(0,0,0,.5);z-index:35;pointer-events:auto;cursor:pointer;opacity:0;transition:opacity .18s';
      d.__padOculto = true;                                  // el barrido de conectar.js esconde lo fijo
      d.onclick = function () { var b = el('bChat'); if (b) b.click(); };
      document.body.appendChild(d);
    }
    d.innerHTML = '';
    var ic = document.createElement('span');
    ic.textContent = '✉';
    ic.style.cssText = 'font-size:15px;line-height:1';
    var nm = document.createElement('span');
    nm.textContent = nombre;
    nm.style.cssText = 'color:#fd5;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px';
    d.appendChild(ic); d.appendChild(nm);
    d.style.display = 'flex';
    requestAnimationFrame(function () { d.style.opacity = '1'; });
    clearTimeout(d.__t);
    d.__t = setTimeout(function () {
      d.style.opacity = '0';
      setTimeout(function () { if (d.parentNode) d.style.display = 'none'; }, 220);
    }, P.ms);
    return d;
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
  function ancla() {
    var p = document.querySelector('#padF .pf[data-k="chat"]');
    return p || el('bChat');
  }
  function pintaContador() {
    var a = ancla(); if (!a) return;
    var b = el('mcContador');
    if (!b) {
      b = document.createElement('div');
      b.id = 'mcContador';
      b.style.cssText = 'position:fixed;min-width:20px;height:20px;border-radius:10px;background:#e33;color:#fff;font:800 12px sans-serif;display:none;align-items:center;justify-content:center;padding:0 5px;z-index:36;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.6)';
      b.__padOculto = true;
      document.body.appendChild(b);
    }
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

  // ---------- la barra de escribir, arriba ----------
  // Abajo la tapa el teclado. Aquí va fija debajo del HUD y el registro queda justo debajo.
  function arreglaBarra() {
    var b = barra(); if (!b) return;
    b.__padOculto = true;
    b.style.setProperty('position', 'fixed', 'important');
    b.style.setProperty('left', '8px', 'important');
    b.style.setProperty('right', '8px', 'important');
    b.style.setProperty('bottom', 'auto', 'important');
    b.style.setProperty('top', 'calc(max(8px, env(safe-area-inset-top)) + ' + P.barra + 'px)', 'important');
  }

  // ---------- botón de silencio dentro de la barra ----------
  function botonSilencio() {
    if (el('mcMute')) return;
    var b = barra(); if (!b) return;
    var m = document.createElement('button');
    m.id = 'mcMute';
    m.style.cssText = 'flex:0 0 auto;width:50px;height:52px;border-radius:10px;border:2px solid #444;background:rgba(0,0,0,.8);color:#fff;font-size:20px';
    m.textContent = P.sonido ? '🔊' : '🔇';
    m.onclick = function () {
      P.sonido = !P.sonido;
      localStorage.setItem(LS, P.sonido ? '1' : '0');
      m.textContent = P.sonido ? '🔊' : '🔇';
      if (P.sonido) pitar();
    };
    b.appendChild(m);
  }

  // ---------- el registro del chat solo se ve mientras escribes ----------
  function buscaLog() {
    if (log && document.body.contains(log)) return log;
    var ds = document.body.children;
    for (var i = 0; i < ds.length; i++) {
      var d = ds[i];
      if (d.tagName !== 'DIV') continue;
      var st = d.getAttribute('style') || '';
      if (st.indexOf('30vh') >= 0 || st.indexOf('210px') >= 0) { log = d; return log; }
    }
    return null;
  }
  function pintaLog() {
    var r = buscaLog(); if (!r) return;
    r.__padOculto = true;
    r.style.setProperty('left', '8px', 'important');
    r.style.setProperty('right', '8px', 'important');
    r.style.setProperty('width', 'auto', 'important');
    r.style.setProperty('top', 'calc(max(8px, env(safe-area-inset-top)) + ' + P.registro + 'px)', 'important');
    r.style.setProperty('max-height', '26vh', 'important');
    r.style.setProperty('display', abierto() ? 'flex' : 'none', 'important');
  }

  // ---------- líneas que llegan ----------
  // El juego crea cada línea así: <span style="color:#8f8|#fd5">Nombre:</span> texto
  function esLinea(n) {
    if (!n || n.nodeType !== 1 || n.tagName !== 'DIV') return false;
    var s = n.firstChild;
    if (!s || s.nodeType !== 1 || s.tagName !== 'SPAN') return false;
    if (!/:\s*$/.test(s.textContent)) return false;
    var st = n.getAttribute('style') || '';
    return st.indexOf('rgba(0,0,0,.55)') >= 0 || st.indexOf('rgba(0, 0, 0, 0.55)') >= 0;
  }
  // los bots del Pueblo hablan solos cada dos segundos: si contaran, el contador
  // estaría siempre rojo y el aviso no diría nada. Solo avisamos de personas.
  function esBot(nombre) {
    try {
      var bs = (window.__w && window.__w.bots) || [];
      for (var i = 0; i < bs.length; i++) { if (bs[i] && bs[i].name === nombre) return true; }
    } catch (e) {}
    return false;
  }

  function miraLinea(n) {
    if (!esLinea(n)) return;
    if (!log && n.parentElement) log = n.parentElement;      // el registro, la primera vez que habla
    var s = n.firstChild;
    var color = s.style.color || '';
    var propio = color.indexOf('#8f8') >= 0 || color.indexOf('136, 255, 136') >= 0;
    if (propio) return;                                      // lo que escribo yo no me avisa
    var nombre = s.textContent.replace(/:\s*$/, '').trim();
    var texto = n.textContent.slice(s.textContent.length).trim();
    if (!nombre) return;
    if (esBot(nombre)) return;                               // un bot no es alguien que te escribe
    aviso(nombre, texto);
    if (!abierto()) { noLeidos++; pintaContador(); pitar(); }
  }

  function engancha() {
    var b = barra();
    if (!b) { setTimeout(engancha, 300); return; }            // el juego aún no ha creado el chat
    b.__padOculto = true;
    arreglaBarra();
    botonSilencio();
    pintaLog();

    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        for (var j = 0; j < ms[i].addedNodes.length; j++) miraLinea(ms[i].addedNodes[j]);
      }
    }).observe(document.body, { childList: true, subtree: true });

    new MutationObserver(function () {
      var a = abierto();
      if (b.style.getPropertyPriority('display') !== 'important') quiere = a;
      pintaLog();
      if (a) { noLeidos = 0; pintaContador(); var c = el('mcAviso'); if (c) { c.style.display = 'none'; } }
    }).observe(b, { attributes: true, attributeFilter: ['style'] });

    // conectar.js esconde lo fijo con display:none !important. Si le gana a la barra,
    // aquí se devuelve: sin esto el chat queda muerto y no vuelve a abrirse nunca.
    setInterval(function () {
      var bb = barra(); if (!bb) return;
      bb.__padOculto = true;
      if (bb.style.getPropertyPriority('display') === 'important' && bb.style.display === 'none' && quiere) {
        bb.style.setProperty('display', 'flex', 'important');
        reparaciones++;
      }
      var c = el('mcAviso'); if (c) c.__padOculto = true;
      var k = el('mcContador'); if (k) k.__padOculto = true;
      var l = buscaLog(); if (l) l.__padOculto = true;
      if (bb.style.top.indexOf('138px') < 0) arreglaBarra();
      pintaContador();
    }, 500);

    window.addEventListener('resize', function () { arreglaBarra(); pintaLog(); pintaContador(); });
    pintaContador();
  }

  window.__mcChat = {
    aviso: function (nombre) { return aviso(nombre); },
    abierto: abierto,
    noLeidos: function () { return noLeidos; },
    reparaciones: function () { return reparaciones; },
    sonido: function (v) { P.sonido = !!v; localStorage.setItem(LS, P.sonido ? '1' : '0'); }
  };

  if (document.body) engancha(); else window.addEventListener('DOMContentLoaded', engancha);
})();
