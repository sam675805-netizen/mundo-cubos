/* INSTINCT · chat legible para Mundo Cubos  (v2)
   El registro original del juego queda abajo, tapado por los botones, y se corta.
   Aquí se sustituye por un panel propio arriba de la pantalla, a lo ancho, con
   los mensajes de personas fijos y los de bots desvaneciéndose.
   No cambia el juego: lee las líneas que el juego añade a su registro.
     <script src="chat-instinct.js?v=2"></script>
*/
(function () {
  if (window.__mcChat && window.__mcChat.v === 2) return;

  var LS = 'mc_chatson';
  var P = {
    durPersona: 120000,   // un mensaje de persona dura 2 minutos
    durBot: 9000,
    maxLineas: 5,
    sonido: localStorage.getItem(LS) !== '0'
  };

  var NOMBRES_BOT = ['Alien','Taco','Astro','Cactus','Samurái','Samurai','Cyber','Panda Alegre','Oso Veloz','Koala Audaz','Furia','Nube','Rayo','Chispa'];
  var log = null, panel = null, noLeidos = 0, propio = null;

  function el(id) { return document.getElementById(id); }
  function barra() { var i = el('chatIn'); return i ? i.parentElement : null; }
  function abierto() { var b = barra(); return !!b && getComputedStyle(b).display !== 'none'; }
  function hora() { var d = new Date(); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }

  // ---------- panel propio ----------
  function creaPanel() {
    if (panel && document.body.contains(panel)) return panel;
    panel = document.createElement('div');
    panel.id = 'mcLog';
    panel.style.cssText = [
      'position:fixed','left:8px','right:8px','z-index:34','pointer-events:none',
      'display:none','flex-direction:column','justify-content:flex-end','gap:2px',
      'max-height:132px','overflow:hidden','box-sizing:border-box',
      'background:rgba(0,0,0,.78)','border-radius:10px','padding:6px 9px',
      'font:600 13px/1.3 system-ui,-apple-system,sans-serif','color:#fff',
      'text-shadow:0 1px 2px rgba(0,0,0,.9)','box-shadow:0 2px 10px rgba(0,0,0,.45)'
    ].join(';');
    panel.__padOculto = true;
    document.body.appendChild(panel);
    return panel;
  }

  function ponTop() {
    // el HUD del mundo principal ocupa arriba: se coloca debajo, y si el teclado
    // se abre el bloque se queda pegado arriba, que es lo único visible.
    var vv = window.visualViewport;
    var alto = vv ? vv.height : window.innerHeight;
    var top = Math.round(Math.max(8, (alto < 520 ? 44 : 96)));
    var b = barra();
    if (b) {
      b.__padOculto = true;
      b.style.setProperty('position','fixed','important');
      b.style.setProperty('left','8px','important');
      b.style.setProperty('right','8px','important');
      b.style.setProperty('bottom','auto','important');
      b.style.setProperty('top', top + 'px','important');
      b.style.setProperty('z-index','33','important');
    }
    if (panel) {
      panel.style.top = (top + 58) + 'px';
      panel.style.maxHeight = (alto < 520 ? 88 : 132) + 'px';
    }
  }

  // ---------- el registro original: se oculta ----------
  function buscaLog() {
    if (log && document.body.contains(log)) return log;
    var ds = document.body.children;
    for (var i = 0; i < ds.length; i++) {
      var d = ds[i];
      if (d.tagName !== 'DIV' || d.id === 'mcLog') continue;
      var st = d.getAttribute('style') || '';
      if (st.indexOf('30vh') >= 0 || st.indexOf('210px') >= 0 || st.indexOf('rgba(0,0,0,.55)') >= 0 || st.indexOf('rgba(0, 0, 0, 0.55)') >= 0) { log = d; return log; }
    }
    return null;
  }
  function tapaOriginal() {
    var r = buscaLog(); if (!r) return;
    r.__padOculto = true;
    r.style.setProperty('display','none','important');
  }

  // ---------- líneas ----------
  function esLinea(n) {
    if (!n || n.nodeType !== 1 || n.tagName !== 'DIV') return false;
    var s = n.firstChild;
    if (!s || s.nodeType !== 1 || s.tagName !== 'SPAN') return false;
    if (!/:\s*$/.test(s.textContent)) return false;
    var st = n.getAttribute('style') || '';
    return st.indexOf('rgba(0,0,0,.55)') >= 0 || st.indexOf('rgba(0, 0, 0, 0.55)') >= 0 || st.indexOf('background') >= 0;
  }
  function esBot(nombre) {
    try {
      var bs = (window.__w && window.__w.bots) || [];
      for (var i = 0; i < bs.length; i++) { if (bs[i] && bs[i].name === nombre) return true; }
    } catch (e) {}
    return NOMBRES_BOT.indexOf(nombre) >= 0;
  }

  function pinta(nombre, texto, esPropio, bot) {
    var p = creaPanel();
    var fila = document.createElement('div');
    fila.style.cssText = 'white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;' +
      (bot ? 'color:#b9c2cc;font-weight:500;' : 'color:#fff;font-weight:700;');
    var n = document.createElement('span');
    n.textContent = nombre + ' ' + hora() + ' ';
    n.style.cssText = bot ? 'color:#8fa0b0;' : (esPropio ? 'color:#8f8;' : 'color:#ffd75e;');
    var t = document.createElement('span');
    t.textContent = texto;
    t.style.cssText = bot ? '' : 'color:#fff;font-weight:600;';
    fila.appendChild(n); fila.appendChild(t);
    p.appendChild(fila);

    var vida = bot ? P.durBot : P.durPersona;
    setTimeout(function () {
      fila.style.transition = 'opacity .4s'; fila.style.opacity = '0';
      setTimeout(function () { if (fila.parentNode) fila.parentNode.removeChild(fila); pinta(); }, 420);
    }, vida);

    while (p.children.length > P.maxLineas) p.removeChild(p.firstChild);
    pinta();
    return p;
  }
  function pinta() {
    if (!panel) return;
    panel.style.display = panel.children.length ? 'flex' : 'none';
  }

  function miraLinea(n) {
    if (!esLinea(n)) return;
    if (!log && n.parentElement) { log = n.parentElement; tapaOriginal(); }
    var s = n.firstChild;
    var color = s.style.color || '';
    var esPropio = color.indexOf('#8f8') >= 0 || color.indexOf('136, 255, 136') >= 0;
    var nombre = s.textContent.replace(/:\s*$/,'').trim();
    var texto = n.textContent.slice(s.textContent.length).trim();
    if (!nombre || !texto) return;
    var bot = esBot(nombre);
    pinta(nombre, texto, esPropio, bot);
    if (!esPropio && !bot && !abierto()) { noLeidos++; pintaContador(); pitar(); }
  }

  // ---------- contador ----------
  function ancla() { return document.querySelector('#padF .pf[data-k="chat"]') || el('bChat'); }
  function pintaContador() {
    var a = ancla(); if (!a) return;
    var b = el('mcContador');
    if (!b) {
      b = document.createElement('div'); b.id = 'mcContador';
      b.style.cssText = 'position:fixed;min-width:20px;height:20px;border-radius:10px;background:#e33;color:#fff;font:800 12px sans-serif;display:none;align-items:center;justify-content:center;padding:0 5px;z-index:36;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.6)';
      b.__padOculto = true; document.body.appendChild(b);
    }
    if (noLeidos > 0) {
      var r = a.getBoundingClientRect();
      b.style.left = Math.round(r.right - 10) + 'px';
      b.style.top = Math.round(r.top - 8) + 'px';
      b.textContent = noLeidos > 9 ? '9+' : String(noLeidos);
      b.style.display = 'flex';
    } else b.style.display = 'none';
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
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  }

  function botonSilencio() {
    if (el('mcMute')) return;
    var b = barra(); if (!b) return;
    var m = document.createElement('button');
    m.id = 'mcMute';
    m.style.cssText = 'flex:0 0 auto;width:50px;height:52px;border-radius:10px;border:2px solid #444;background:rgba(0,0,0,.8);color:#fff;font-size:20px';
    m.textContent = P.sonido ? '🔊' : '🔇';
    m.onclick = function () { P.sonido = !P.sonido; localStorage.setItem(LS, P.sonido ? '1' : '0'); m.textContent = P.sonido ? '🔊' : '🔇'; if (P.sonido) pitar(); };
    b.appendChild(m);
  }

  function engancha() {
    var b = barra();
    if (!b) { setTimeout(engancha, 300); return; }
    creaPanel(); ponTop(); botonSilencio(); tapaOriginal();

    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++)
        for (var j = 0; j < ms[i].addedNodes.length; j++) miraLinea(ms[i].addedNodes[j]);
    }).observe(document.body, { childList: true, subtree: true });

    new MutationObserver(function () { ponTop(); tapaOriginal(); if (abierto()) { noLeidos = 0; pintaContador(); } })
      .observe(b, { attributes: true, attributeFilter: ['style'] });

    setInterval(function () {
      var bb = barra(); if (!bb) return;
      bb.__padOculto = true;
      ponTop(); tapaOriginal(); pintaContador();
      if (abierto()) { noLeidos = 0; pintaContador(); }
    }, 600);

    window.addEventListener('resize', ponTop);
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', ponTop); window.visualViewport.addEventListener('scroll', ponTop); }
    pintaContador();
  }

  window.__mcChat = {
    v: 2,
    abierto: abierto,
    noLeidos: function () { return noLeidos; },
    sonido: function (v) { P.sonido = !!v; localStorage.setItem(LS, P.sonido ? '1' : '0'); }
  };

  if (document.body) engancha(); else window.addEventListener('DOMContentLoaded', engancha);
})();
