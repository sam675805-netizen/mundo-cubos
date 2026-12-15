/* Mundo Cubos - EQUIPOS
   Un equipo es un nombre + un color + un mundo. Se ve en la pantalla de iniciar y en el juego.
   Usa el mismo broker publico que el juego (MQTT), en su propio canal: nadie necesita cuenta. */
(function () {
  'use strict';
  if (window.EQUIPO) return;
  var BROKER = 'wss://broker.hivemq.com:8884/mqtt';
  var TEMA = 'mundocubos-sam675805-v3/eq';
  var CLAVE = 'mc_equipo';
  var COLORES = ['#f5c211', '#2a5db0', '#c62828', '#1f7a4d', '#8e44ad', '#e8590c'];
  var yo = null, equipo = null, otros = {}, client = null, oyentes = [];
  /* canal crudo: el chat del equipo manda su carga ya cifrada por aqui, y solo
     quien tenga la llave de ese equipo la puede abrir. Un solo cliente para todo. */
  var crudos = [];

  function pid() {
    var p = '';
    try { p = localStorage.getItem('mc_pid') || ''; } catch (e) {}
    if (!p) { p = 'p' + Math.random().toString(36).slice(2, 10); try { localStorage.setItem('mc_pid', p); } catch (e) {} }
    return p;
  }
  function nombre() {
    var n = '';
    try { n = localStorage.getItem('mc_name') || ''; } catch (e) {}
    return (n || 'Jugador').slice(0, 14);
  }
  function mundo() {
    var m = '';
    try { m = localStorage.getItem('mc_world') || ''; } catch (e) {}
    return m || 'principal';
  }
  function leer() {
    if (equipo) return equipo;
    try { equipo = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { equipo = null; }
    if (equipo && (!equipo.nombre || typeof equipo.nombre !== 'string')) equipo = null;
    return equipo;
  }
  function guardar(e) {
    equipo = e;
    try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch (x) {}
    avisar(); publicar();
    return e;
  }
  function avisar() { for (var i = 0; i < oyentes.length; i++) { try { oyentes[i](); } catch (e) {} } }
  function alCambiar(f) { if (typeof f === 'function') { oyentes.push(f); f(); } }

  function crear(n, color) {
    n = String(n || '').replace(/[<>&"']/g, '').trim().slice(0, 16);
    if (!n) return null;
    return guardar({ nombre: n, color: color || COLORES[0], mundo: mundo(), desde: Date.now() });
  }
  function unirse(n, color, m) {
    if (!n) return null;
    return guardar({ nombre: String(n).slice(0, 16), color: color || COLORES[0], mundo: m || mundo(), desde: Date.now() });
  }
  function salir() { return guardar(null); }

  function publicar() {
    if (!client || !client.connected) return;
    var e = leer();
    var carga = JSON.stringify({
      id: pid(), n: nombre(), e: e ? e.nombre : '', c: e ? e.color : '',
      w: e ? e.mundo : mundo(), ts: Date.now()
    });
    try { client.publish(TEMA, carga, { qos: 0, retain: false }); } catch (x) {}
  }

  /* equipos que se ven ahora: nombre -> {color, mundo, miembros:[nombres]} */
  function equipos() {
    var ahora = Date.now(), out = {}, k;
    for (k in otros) {
      var o = otros[k];
      if (!o || !o.e || ahora - (o.ts || 0) > 12000) continue;
      if (!out[o.e]) out[o.e] = { nombre: o.e, color: o.c || '#f5c211', mundo: o.w || 'principal', miembros: [] };
      if (out[o.e].miembros.indexOf(o.n) < 0) out[o.e].miembros.push(o.n);
    }
    var mio = leer();
    if (mio) {
      if (!out[mio.nombre]) out[mio.nombre] = { nombre: mio.nombre, color: mio.color, mundo: mio.mundo, miembros: [] };
      if (out[mio.nombre].miembros.indexOf(nombre()) < 0) out[mio.nombre].miembros.push(nombre());
      out[mio.nombre].mio = true;
      out[mio.nombre].color = mio.color;
      out[mio.nombre].mundo = mio.mundo;
    }
    return out;
  }

  function conectar() {
    if (client || typeof mqtt === 'undefined') return;
    try {
      client = mqtt.connect(BROKER, { clientId: 'eq_' + pid(), clean: true, connectTimeout: 8000, reconnectPeriod: 4000 });
      client.on('connect', function () {
        try { client.subscribe(TEMA, { qos: 0 }); } catch (e) {}
        publicar();
      });
      client.on('message', function (t, p) {
        if (t !== TEMA) return;
        var d = null;
        try { d = JSON.parse(String(p)); } catch (e) { return; }
        if (!d) return;
        if (d.z) { for (var i = 0; i < crudos.length; i++) { try { crudos[i](d.z); } catch (e) {} } return; }
        if (!d.id || d.id === pid()) return;
        d.ts = Date.now();
        otros[d.id] = d;
        avisar();
      });
      client.on('error', function () {});
    } catch (e) { client = null; }
  }

  window.EQUIPO = {
    COLORES: COLORES, leer: leer, crear: crear, unirse: unirse, salir: salir,
    enviarCrudo: function (txt) {
      if (!client || !client.connected || !txt) return false;
      try { client.publish(TEMA, JSON.stringify({ z: txt }), { qos: 0, retain: false }); return true; } catch (e) { return false; }
    },
    alCrudo: function (f) { if (typeof f === 'function') crudos.push(f); },
    conectado: function () { return !!(client && client.connected); },
    equipos: equipos, alCambiar: alCambiar, nombre: nombre, mundo: mundo,
    /* el mundo del equipo manda al entrar: todos caen en el mismo sitio */
    mundoParaEntrar: function () { var e = leer(); return e && e.mundo ? e.mundo : null; }
  };

  conectar();
  setInterval(publicar, 3000);
  setInterval(avisar, 4000);
  try {
    window.addEventListener('storage', function (ev) { if (ev.key === CLAVE) { equipo = null; avisar(); } });
  } catch (e) {}
})();
