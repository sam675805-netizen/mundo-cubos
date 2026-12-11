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
          if (dif < 0 && dif >= -3) suma('constructor', -dif);
          else if (dif > 0 && dif <= 3) suma('minero', dif);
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
  setInterval(muestrear, 500);

  /* ---------- dibujo ---------- */
  var caja = null;
  function estiloTarjeta() {
    return 'background:#2b2b2b;border:4px solid #373737;border-radius:10px;padding:10px 12px;' +
      'display:flex;flex-direction:column;gap:6px;text-align:left';
  }
  function pinta() {
    if (!caja || !caja.isConnected) return;
    var h = '';
    for (var i = 0; i < LISTA.length; i++) {
      var m = LISTA[i], p = +S.p[m.id], hecha = S.hechas[m.id] === true;
      if (!isFinite(p) || p < 0) p = 0;
      var pct = Math.max(0, Math.min(100, Math.round(p / m.meta * 100)));
      var val = m.unidad === 'm' ? Math.round(p) + ' m de ' + m.meta + ' m'
        : m.unidad === 'min' ? Math.round(p) + ' min de ' + m.meta + ' min'
          : Math.round(p) + ' de ' + m.meta + ' ' + m.unidad;
      h += '<div style="' + estiloTarjeta() + '">' +
        '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">' +
        '<b style="font:800 15px system-ui;color:#fff">' + m.nombre + '</b>' +
        '<span style="font:800 11px system-ui;color:' + (hecha ? '#7ce2a5' : '#f5c211') + '">' + (hecha ? 'CUMPLIDA' : pct + '%') + '</span></div>' +
        '<div style="font:600 12px system-ui;color:#d8d8d8">' + m.que + '</div>' +
        '<div style="height:8px;background:#141414;border-radius:4px;overflow:hidden">' +
        '<div style="height:100%;width:' + pct + '%;background:' + (hecha ? '#3ecf7a' : '#f5c211') + '"></div></div>' +
        '<div style="font:700 11px system-ui;color:#9fb3c8">' + val + '</div>' +
        '<div style="font:800 11px system-ui;color:' + (hecha ? '#7ce2a5' : '#8a8a8a') + '">' +
        (hecha ? 'Desbloqueado: ' + m.r.dice : 'Recompensa: ' + m.r.dice) + '</div>' +
        '</div>';
    }
    caja.innerHTML =
      '<div style="grid-column:1/-1;font:800 13px system-ui;color:#fff;opacity:.92;margin-top:10px">MISIONES v4</div>' +
      '<div style="grid-column:1/-1;font:600 11px system-ui;color:#9fb3c8;margin-bottom:2px">Se cuentan jugando y se guardan. La recompensa se abre en TU PERSONAJE.</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + h + '</div>';
  }

  function montar() {
    var panel = document.getElementById('lbPanel');
    if (!panel) return false;
    if (caja && caja.isConnected) return true;
    caja = document.createElement('div');
    caja.id = 'lbMisiones';
    caja.style.cssText = 'display:block;width:100%;max-width:520px;margin:0 auto';
    panel.appendChild(caja);
    pinta();
    return true;
  }
  var espera = setInterval(function () {
    if (montar()) { clearInterval(espera); aplicarDesbloqueos(); }
  }, 600);

  /* el boton MISIONES de la izquierda: sin "pronto" y abriendo esta seccion */
  function engancharBoton() {
    var b = document.querySelector('[data-p="MISIONES"]');
    if (!b || b.__mcMis) return !!b;
    b.__mcMis = true;
    b.classList.remove('pronto');
    var em = b.querySelector('em');
    if (em && em.parentNode) em.parentNode.removeChild(em);
    b.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      var modo = document.getElementById('lbMode');
      if (modo) modo.click();
      setTimeout(function () {
        if (!montar()) { aviso('Las misiones todavía se están cargando'); return; }
        caja.scrollIntoView({ block: 'start' });
      }, 260);
    }, true);
    return true;
  }
  var eb = setInterval(function () { if (engancharBoton()) clearInterval(eb); }, 700);
  document.addEventListener('DOMContentLoaded', function () { engancharBoton(); montar(); aplicarDesbloqueos(); });

  window.MISIONES = {
    lista: LISTA, estado: S, pinta: pinta, montar: montar, desbloqueos: desbloqueos,
    reiniciar: function () { S = { v: 1, p: {}, hechas: {} }; guardar(); pinta(); }
  };
})();
