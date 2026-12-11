/* Mundo Cubos - MISIONES
   Cinco misiones que se cuentan de verdad jugando. El progreso vive en localStorage
   (mc_misiones) y no se reinicia al cambiar de mundo ni al recargar.
   La recompensa no son monedas: es un desbloqueo del editor de personaje (mc_desbloqueos),
   que personaje.js lee para dejar elegir ese color o ese muñeco. */
(function () {
  'use strict';
  if (window.MISIONES) return;
  var CLAVE = 'mc_misiones', CLAVE_D = 'mc_desbloqueos';
  var LISTA = [
    { id: 'constructor', nombre: 'Constructor', que: 'Pon 50 bloques', meta: 50, unidad: 'bloques',
      r: { tipo: 'camisa', valor: '#ff2d95', dice: 'Camisa rosa en el editor' } },
    { id: 'minero', nombre: 'Minero', que: 'Rompe 100 bloques', meta: 100, unidad: 'bloques',
      r: { tipo: 'personaje', valor: 'cool-bee', dice: 'Muñeco Abeja en el editor' } },
    { id: 'caminante', nombre: 'Caminante', que: 'Camina 2 km', meta: 2000, unidad: 'm',
      r: { tipo: 'gafas', valor: '#00e5ff', dice: 'Gafas celestes en el editor' } },
    { id: 'piloto', nombre: 'Piloto', que: 'Vuela el dron 3 veces', meta: 3, unidad: 'vuelos',
      r: { tipo: 'personaje', valor: 'cool-alien', dice: 'Muñeco Alien en el editor' } },
    { id: 'explorador', nombre: 'Explorador', que: 'Juega 20 min en 3 mundos', meta: 20, unidad: 'min',
      r: { tipo: 'personaje', valor: 'cool-taco', dice: 'Muñeco Taco en el editor' } }
  ];

  var S = { v: 1, p: {}, hechas: {} };
  try {
    var g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (g && g.v === 1) { S.p = g.p || {}; S.hechas = g.hechas || {}; }
  } catch (e) {}

  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) {} }
  function desbloqueos() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(CLAVE_D) || 'null'); } catch (e) {}
    return d && d.lista ? d.lista : [];
  }
  function guardarDesbloqueo(r) {
    var d = { v: 1, lista: desbloqueos() };
    var clave = r.tipo + ':' + r.valor;
    if (d.lista.indexOf(clave) < 0) d.lista.push(clave);
    try { localStorage.setItem(CLAVE_D, JSON.stringify(d)); } catch (e) {}
    aplicarDesbloqueos();
  }

  /* el editor de personaje lee PERSONAJE.PALETA y PERSONAJE.PERSONAJES:
     aqui se AGREGAN los desbloqueados, sin quitar ni cambiar nada de lo que ya hay. */
  var EXTRAS = {
    camisa: { '#ff2d95': 'Rosa' },
    gafas: { '#00e5ff': 'Celeste' },
    personaje: {
      'cool-bee': ['Abeja', 'biblioteca/models/av-cool-bee.glb'],
      'cool-alien': ['Alien', 'biblioteca/models/av-cool-alien.glb'],
      'cool-taco': ['Taco', 'biblioteca/models/av-cool-taco.glb']
    }
  };
  function aplicarDesbloqueos() {
    var P = window.PERSONAJE;
    if (!P || !P.PALETA) return;
    var lista = desbloqueos(), i, k, par;
    for (i = 0; i < lista.length; i++) {
      par = String(lista[i]).split(':');
      k = par[0];
      if (k === 'personaje') {
        var m = EXTRAS.personaje[par[1]];
        if (m && !P.PERSONAJES.some(function (x) { return x.id === par[1]; })) {
          P.PERSONAJES.push({ id: par[1], nombre: m[0], modelo: m[1], ropa: false });
        }
      } else if (P.PALETA[k] && P.PALETA[k].indexOf(par[1]) < 0) {
        P.PALETA[k].push(par[1]);
      }
    }
  }

  /* ---------- medicion ---------- */
  /* El inventario solo baja al poner bloques en supervivencia: en creativo no se
     gasta nada y la mision nunca subia. El juego avisa con 'mc:bloque' cuando
     pone un bloque de verdad y con 'mc:romper' cuando rompe uno. */
  var vioBloque = false, vioRomper = false;
  try {
    window.addEventListener('mc:bloque', function () { vioBloque = true; suma('constructor', 1); });
    window.addEventListener('mc:romper', function () { vioRomper = true; suma('minero', 1); });
  } catch (e) {}
  var ultimo = { x: null, z: null, inv: null, dron: null, mundo: null, t: 0 };
  var minutos = {};
  try { minutos = JSON.parse(localStorage.getItem('mc_min_mundo') || '{}'); } catch (e) {}

  function totalInv(inv) {
    var t = 0;
    for (var k in inv) { if (inv.hasOwnProperty(k)) t += (+inv[k] || 0); }
    return t;
  }
  function suma(id, n) {
    n = +n;
    if (!n || !isFinite(n) || n <= 0) return;
    var antes = S.p[id] || 0;
    var tope = (LISTA.filter(function (m) { return m.id === id; })[0] || {}).meta || 1e9;
    S.p[id] = Math.min(tope, antes + n);
    if (S.p[id] >= tope && !S.hechas[id]) {
      S.hechas[id] = true;
      var m = LISTA.filter(function (x) { return x.id === id; })[0];
      if (m && m.r) { guardarDesbloqueo(m.r); aviso('¡Misión cumplida: ' + m.nombre + '! ' + m.r.dice); }
    }
    guardar();
    pinta();
  }
  function aviso(t) {
    try { if (typeof window.showTip === 'function') { window.showTip(t); return; } } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('mc:aviso', { detail: t })); } catch (e) {}
  }

  function muestrear() {
    var w = window.__w;
    if (!w || !w.me) return;
    var me = w.me, ahora = Date.now();
    /* distancia caminada (solo horizontal) */
    if (ultimo.x !== null) {
      var d = Math.hypot(me.x - ultimo.x, me.z - ultimo.z);
      if (d > 0 && d < 12) suma('caminante', d);
    }
    ultimo.x = me.x; ultimo.z = me.z;
    /* bloques: el inventario baja al poner y sube al romper */
    var inv = w.inv;
    if (inv) {
      var tot = totalInv(inv);
      if (ultimo.inv !== null) {
        var dif = tot - ultimo.inv;
        /* saltos grandes = cambio de mundo o de partida, no bloques: se ignoran */
        var enMundo = false;
        try { enMundo = !document.body.classList.contains('lb-on'); } catch (e) {}
        if (enMundo) {
          /* respaldo: si el juego ya avisa, no se cuenta dos veces */
          if (!vioBloque && dif < 0 && dif >= -3) suma('constructor', -dif);
          else if (!vioRomper && dif > 0 && dif <= 3) suma('minero', dif);
        }
      }
      ultimo.inv = tot;
    }
    /* dron: cuenta cada vez que pasa a volando */
    var dr = window.__dron;
    if (dr && dr.estado) {
      if (ultimo.dron === 'suelo' && dr.estado === 'volando') suma('piloto', 1);
      ultimo.dron = dr.estado;
    }
    /* tiempo por mundo */
    if (ultimo.t) {
      var seg = (ahora - ultimo.t) / 1000;
      if (seg > 0 && seg < 5) {
        var k = ultimo.mundo || 'principal';
        minutos[k] = (minutos[k] || 0) + seg / 60;
        try { localStorage.setItem('mc_min_mundo', JSON.stringify(minutos)); } catch (e) {}
        var conTiempo = 0, tot2 = 0;
        for (var m in minutos) { if (minutos[m] >= 1) conTiempo++; tot2 += minutos[m]; }
        if (conTiempo >= 3) {
          var ya = S.p.explorador || 0;
          if (Math.floor(tot2) > ya) suma('explorador', Math.floor(tot2) - ya);
        }
      }
    }
    ultimo.t = ahora;
    var mAnt = ultimo.mundo;
    try { ultimo.mundo = (new URL(location.href)).searchParams.get('w') || 'principal'; } catch (e) { ultimo.mundo = 'principal'; }
    if (mAnt !== ultimo.mundo) { ultimo.inv = null; ultimo.x = null; ultimo.z = null; }
  }
  setInterval(function(){ muestrear(); engancharBoton(); }, 500);

  /* la ventana flotante con el mismo aire que la pantalla de entrada */
  function estiloPanel() {
    if (document.getElementById('lbMisPanelEstilo')) return;
    var st = document.createElement('style');
    st.id = 'lbMisPanelEstilo';
    st.textContent =
      '#lbPanel{width:min(96vw,900px) !important;box-sizing:border-box}' +
      '#lbPanel h4{font-size:3.2vh !important;font-weight:900 !important;letter-spacing:.03em !important;margin:0 0 1vh !important;color:#fff !important}' +
      '#lbPanel #wsel{max-width:100% !important;width:100% !important}' +
      '#lbPanel #wsel div[style*="grid-template-columns:1fr 1fr"] button[id^="w_"]{height:136px !important}' +
      '#wsel button[id^="w_"]{height:136px !important}' +
      '#wsel button[id^="w_"] > div:nth-child(2){max-height:74% !important;overflow:hidden !important}' +
      '#wsel button[id^="w_"] > div:nth-child(2) > div:first-child{display:-webkit-box !important;-webkit-line-clamp:2 !important;-webkit-box-orient:vertical;overflow:hidden}' +
      '#wsel button[id^="w_"] > div:nth-child(2) > div:last-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#wsel button[id^="w_"] > div[style*="top:6px"]{left:auto !important;right:6px !important}' +
      '@media (orientation:portrait){#lbPanel{max-height:60vh !important;top:5vh !important;transform:translateX(-50%) !important}}';
    document.head.appendChild(st);
  }
  estiloPanel();
  /* el alto se fuerza tambien en el elemento, por si alguna regla lo pisa */
  function tarjetasGrandes() {
    var ws = document.getElementById('wsel');
    if (!ws) return;
    var cards = ws.querySelectorAll('button[id^="w_"]');
    for (var i = 0; i < cards.length; i++) {
      var b = cards[i];
      if (b.style.getPropertyValue('height') !== '136px') b.style.setProperty('height', '136px', 'important');
      var cap = b.children[1];
      if (cap && cap.style) {
        cap.style.setProperty('position', 'absolute', 'important');
        cap.style.setProperty('left', '0', 'important');
        cap.style.setProperty('right', '0', 'important');
        cap.style.setProperty('bottom', '0', 'important');
        cap.style.setProperty('max-height', '74%', 'important');
        cap.style.setProperty('overflow', 'hidden', 'important');
        var nom = cap.children[0], sub = cap.children[1];
        if (nom) {
          nom.style.setProperty('display', '-webkit-box', 'important');
          nom.style.setProperty('-webkit-line-clamp', '2', 'important');
          nom.style.setProperty('-webkit-box-orient', 'vertical', 'important');
          nom.style.setProperty('overflow', 'hidden', 'important');
          nom.style.setProperty('font-size', '15px', 'important');
        }
        if (sub) {
          sub.style.setProperty('white-space', 'nowrap', 'important');
          sub.style.setProperty('overflow', 'hidden', 'important');
          sub.style.setProperty('text-overflow', 'ellipsis', 'important');
        }
      }
      var tg = b.children[2];
      if (tg && tg.style && /Destacado|Nuevo/.test(tg.textContent || '')) {
        tg.style.setProperty('left', 'auto', 'important');
        tg.style.setProperty('right', '6px', 'important');
      }
    }
  }
  /* el aviso de que hay mas: degradado pegado al borde de abajo del panel.
     Antes el corte lo hacia el propio panel y se veia la tarjeta partida. */
  function degradado() {
    var p = document.getElementById('lbPanel');
    var d = document.getElementById('mcFade');
    var visible = p && p.style.display !== 'none' && p.offsetHeight > 0 && p.offsetParent !== null;
    if (!visible) { if (d) d.style.display = 'none'; return; }
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcFade';
      d.style.cssText = 'position:fixed;pointer-events:none;z-index:300;border-radius:0 0 1.2vh 1.2vh;' +
        'background:linear-gradient(180deg,rgba(19,28,46,0),rgba(19,28,46,.5) 45%,rgba(19,28,46,.96))';
      /* dentro de #lobby: la pantalla de entrada oculta todo lo que cuelga del body */
      var __lob = document.getElementById('lobby') || document.body;
      __lob.appendChild(d);
    }
    var r = p.getBoundingClientRect();
    var alto = Math.max(18, Math.min(44, Math.round(r.height * 0.1)));
    var resta = p.scrollHeight - p.clientHeight - p.scrollTop;
    d.style.left = Math.round(r.left) + 'px';
    d.style.top = Math.round(r.bottom - alto) + 'px';
    d.style.width = Math.round(r.width) + 'px';
    d.style.height = alto + 'px';
    d.style.display = resta > 10 ? 'block' : 'none';
  }
  function engancharFade() {
    var p = document.getElementById('lbPanel');
    if (p && !p.__mcFade) { p.__mcFade = 1; p.addEventListener('scroll', degradado, { passive: true }); }
    degradado();
  }
  setInterval(tarjetasGrandes, 800);
  setInterval(engancharFade, 400);


  /* ---------- dibujo: tarjetas iguales a las de mundo, dentro de la ventana ---------- */
  var caja = null, portadas = Object.create(null);
  function lienzo(dib) {
    var cv = document.createElement('canvas'); cv.width = 320; cv.height = 150;
    var g = cv.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 150);
    gr.addColorStop(0, '#2b4a70'); gr.addColorStop(.62, '#7fa6c9'); gr.addColorStop(.63, '#2f4a2c'); gr.addColorStop(1, '#1d2f1c');
    g.fillStyle = gr; g.fillRect(0, 0, 320, 150);
    dib(g);
    return cv.toDataURL('image/jpeg', .78);
  }
  function portadaMision(id) {
    if (portadas['p_' + id]) return portadas['p_' + id];
    var d = {
      constructor: function (g) { /* pila de bloques */
        var cs = ['#8a6a3f', '#9a9a9a', '#6f9a4a'], k = 0;
        for (var y = 0; y < 3; y++) for (var x = 0; x < 3 - y; x++) {
          g.fillStyle = cs[(x + y) % 3];
          g.fillRect(120 + x * 30 - y * 15, 118 - y * 26, 28, 24);
        }
        g.fillStyle = '#f5c211'; g.fillRect(120, 92, 28, 24);
      },
      minero: function (g) { /* pico */
        g.strokeStyle = '#c9d3de'; g.lineWidth = 8; g.lineCap = 'round';
        g.beginPath(); g.moveTo(130, 118); g.lineTo(178, 66); g.stroke();
        g.strokeStyle = '#8a939e'; g.lineWidth = 10;
        g.beginPath(); g.moveTo(160, 46); g.quadraticCurveTo(190, 52, 206, 74); g.stroke();
        g.strokeStyle = '#c9d3de'; g.beginPath(); g.moveTo(158, 50); g.quadraticCurveTo(186, 56, 200, 76); g.stroke();
        g.fillStyle = '#5c5c5c'; g.beginPath(); g.arc(150, 100, 16, 0, 6.3); g.fill();
      },
      caminante: function (g) { /* huellas */
        g.fillStyle = '#e8eef5';
        [[130, 60], [166, 78], [140, 96], [176, 114]].forEach(function (p, i) {
          g.beginPath(); g.ellipse(p[0], p[1], 9, 13, i % 2 ? .3 : -.3, 0, 6.3); g.fill();
        });
        g.fillStyle = '#f5c211'; g.fillRect(150, 20, 4, 110);
      },
      piloto: function (g) { /* cuadricoptero */
        g.strokeStyle = '#1b2430'; g.lineWidth = 6; g.beginPath();
        g.moveTo(150, 70); g.lineTo(112, 52); g.moveTo(170, 70); g.lineTo(208, 52);
        g.moveTo(150, 80); g.lineTo(112, 98); g.moveTo(170, 80); g.lineTo(208, 98); g.stroke();
        g.fillStyle = '#1b2430'; [[112, 52], [208, 52], [112, 98], [208, 98]].forEach(function (p) {
          g.beginPath(); g.ellipse(p[0], p[1], 18, 5, 0, 0, 6.3); g.fill();
        });
        g.fillRect(142, 66, 36, 20); g.fillStyle = '#3ecf7a'; g.fillRect(156, 71, 10, 7);
      },
      explorador: function (g) { /* brujula */
        g.fillStyle = '#e8eef5'; g.beginPath(); g.arc(160, 78, 34, 0, 6.3); g.fill();
        g.fillStyle = '#2b4a70'; g.beginPath(); g.arc(160, 78, 27, 0, 6.3); g.fill();
        g.fillStyle = '#c62828'; g.beginPath(); g.moveTo(160, 56); g.lineTo(170, 82); g.lineTo(160, 78); g.closePath(); g.fill();
        g.fillStyle = '#e8eef5'; g.beginPath(); g.moveTo(160, 100); g.lineTo(150, 74); g.lineTo(160, 78); g.closePath(); g.fill();
      }
    }[id];
    portadas['p_' + id] = d ? lienzo(d) : lienzo(function () {});
    return portadas['p_' + id];
  }
  function pinta() {
    if (!caja) return;
    var h = '';
    for (var i = 0; i < LISTA.length; i++) {
      var m = LISTA[i], p = +S.p[m.id], hecha = S.hechas[m.id] === true;
      if (!isFinite(p) || p < 0) p = 0;
      var pct = Math.max(0, Math.min(100, Math.round(p / m.meta * 100)));
      var prog = m.unidad === 'm' ? Math.round(p) + ' de ' + m.meta + ' m'
        : m.unidad === 'min' ? Math.round(p) + ' de ' + m.meta + ' min'
          : Math.round(p) + ' de ' + m.meta;
      h += '<div style="position:relative;height:136px;border:4px solid #373737;border-radius:10px;overflow:hidden;background:#222">' +
        '<img src="' + portadaMision(m.id) + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' +
        '<div style="position:absolute;left:0;right:0;bottom:0;padding:7px 9px;background:linear-gradient(180deg,#0000,#000d);color:#fff">' +
        '<div style="font:800 16px system-ui;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + m.nombre + '</div>' +
        '<div style="font:600 12px system-ui;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + m.que + ' &middot; ' + prog + '</div>' +
        '<div style="height:5px;background:#ffffff33;border-radius:3px;margin:4px 0 3px">' +
        '<div style="height:100%;width:' + pct + '%;background:' + (hecha ? '#3ecf7a' : '#f5c211') + ';border-radius:2px"></div></div>' +
        '<div style="display:flex;justify-content:space-between;gap:6px;font:800 10.5px system-ui;color:' + (hecha ? '#7ce2a5' : '#e6d9a8') + '">' +
        '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (hecha ? 'Desbloqueado: ' : 'Recompensa: ') + m.r.dice + '</span>' +
        '<span style="color:#fff">' + (hecha ? 'LISTA' : pct + '%') + '</span></div>' +
        '</div></div>';
    }
    caja.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + h + '</div>' +
      '<div style="height:34px;margin-top:6px;background:linear-gradient(180deg,#0a112000,#0a1120);border-radius:0 0 8px 8px"></div>';
  }
  function montar() {
    var panel = document.getElementById('lbPanel');
    if (!panel) return false;
    if (caja && caja.isConnected) return true;
    var sec = document.createElement('div');
    sec.style.cssText = 'grid-column:1/-1;font:800 13px system-ui;color:#fff;opacity:.92;margin-top:10px';
    sec.textContent = 'MISIONES';
    caja = document.createElement('div');
    caja.id = 'lbMisiones';
    caja.style.cssText = 'display:block;width:100%;max-width:520px;margin:0 auto';
    panel.appendChild(sec);
    panel.appendChild(caja);
    pinta();
    return true;
  }
  function abrir() {
    var modo = document.getElementById('lbMode');
    if (modo) modo.click();
    return new Promise(function (res) {
      setTimeout(function () {
        if (!montar()) { res(false); return; }
        pinta();
        try { caja.scrollIntoView({ block: 'start' }); } catch (e) {}
        res(true);
      }, 260);
    });
  }
  function cerrar() { var p = document.getElementById('lbPanel'); if (p) p.style.display = 'none'; }

  /* el boton MISIONES de la izquierda: sin "pronto" y abriendo su ventana */
  function limpiaPronto() {
    /* lobby.js pone la etiqueta "pronto" 600 ms despues de cargar; si ya la
       habiamos quitado, la volvia a poner. Se limpia otra vez mas tarde. */
    var b = document.querySelector('[data-p="MISIONES"]');
    if (!b) return null;
    b.classList.remove('pronto');
    var em = b.querySelector('em');
    if (em && em.parentNode) em.parentNode.removeChild(em);
    return b;
  }
  function engancharBoton() {
    var b = limpiaPronto();
    if (!b || b.__mcMis) return !!b;
    b.__mcMis = true;
    b.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      abrir().then(function (ok) { if (!ok) aviso('Las misiones todavía se están cargando'); });
    }, true);
    return true;
  }
  var eb = setInterval(function () { if (engancharBoton()) clearInterval(eb); }, 700);
  setTimeout(limpiaPronto, 900); setTimeout(limpiaPronto, 2000); setTimeout(limpiaPronto, 5000);
  document.addEventListener('DOMContentLoaded', function () { engancharBoton(); montar(); aplicarDesbloqueos(); });
  var espera = setInterval(function () { if (window.PERSONAJE) { aplicarDesbloqueos(); clearInterval(espera); } }, 800);

  window.MISIONES = {
    lista: LISTA, estado: S, pinta: pinta, montar: montar, abrir: abrir, cerrar: cerrar, desbloqueos: desbloqueos,
    reiniciar: function () { S = { v: 1, p: {}, hechas: {} }; guardar(); pinta(); }
  };
})();
