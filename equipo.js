/* Mundo Cubos - EQUIPOS
   Un equipo es un nombre + un color + un mundo + un identificador. Se ve en la
   pantalla de iniciar y en el juego. Usa el mismo broker publico que el juego
   (MQTT), en canales propios: nadie necesita cuenta.

   16 dic 2026 - LO QUE CAMBIO Y POR QUE
   Antes el nombre del equipo viajaba EN CLARO en el canal publico, y la llave del
   chat del equipo se sacaba de ese nombre. O sea: cualquiera que escuchara el
   canal publico tenia el nombre, y con el nombre, la llave. El chat del equipo no
   era privado.

   Ahora:
     - El canal publico (/eq) lleva solo el identificador del equipo, nunca el
       nombre. El nombre viaja cifrado a cada miembro (lo manda el dueno del
       equipo, cifrado con la llave de aparato de cada uno; ver equipo-social.js).
     - La llave del chat NO se deriva de nada publico: la inventa el dueno del
       equipo y la reparte cifrada a cada miembro.
     - Hay dos canales por equipo:
         /eq/<id>       tablero: quien esta en el equipo y su llave publica
         /eqch/<id>     chat: los mensajes ya cifrados con la llave del equipo
   Quien sepa el identificador puede pedir entrar (como antes se pedia el nombre),
   pero sin la llave no lee el chat. */
(function () {
  'use strict';
  if (window.EQUIPO) return;
  /* la direccion del servidor ya no se escribe aqui: la da red-broker.js, que
     tiene la lista y el respaldo (16 dic 2026) */
  var TEMA = 'mundocubos-sam675805-v3/eq';          // presencia publica (sin nombre)
  var CLAVE = 'mc_equipo';
  var COLORES = ['#f5c211', '#2a5db0', '#c62828', '#1f7a4d', '#8e44ad', '#e8590c'];
  var yo = null, equipo = null, otros = {}, client = null, oyentes = [];
  var crudos = [], tablero = [];                    // chat / tablero del equipo
  var idEquipo = '';                                // el del equipo en el que estoy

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
  function nuevoId() {
    var a = 'abcdef0123456789', s = '';
    for (var i = 0; i < 8; i++) s += a[Math.floor(Math.random() * a.length)];
    return s;
  }
  function leer() {
    if (equipo) return equipo;
    try { equipo = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { equipo = null; }
    if (equipo && (!equipo.nombre || typeof equipo.nombre !== 'string')) equipo = null;
    /* un equipo guardado antes de hoy no tiene identificador: se le pone uno y
       sigue, sin perder el nombre que el jugador ya tenia */
    if (equipo && !equipo.id) { equipo.id = nuevoId(); try { localStorage.setItem(CLAVE, JSON.stringify(equipo)); } catch (e) {} }
    return equipo;
  }
  function guardar(e) {
    equipo = e;
    try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch (x) {}
    idEquipo = e && e.id ? e.id : '';
    repasa();
    avisar(); publicar();
    return e;
  }
  function avisar() { for (var i = 0; i < oyentes.length; i++) { try { oyentes[i](); } catch (e) {} } }
  function alCambiar(f) { if (typeof f === 'function') { oyentes.push(f); f(); } }

  function crear(n, color) {
    n = String(n || '').replace(/[<>&"']/g, '').trim().slice(0, 16);
    if (!n) return null;
    return guardar({ nombre: n, color: color || COLORES[0], mundo: mundo(), id: nuevoId(), desde: Date.now() });
  }
  /* entrar a un equipo que ya existe: se entra por su identificador. El nombre de
     verdad llega cifrado del dueno; mientras tanto se muestra el identificador. */
  function unirse(id, color, m) {
    id = String(id || '').replace(/[^a-f0-9]/g, '').slice(0, 8);
    if (!id) return null;
    var e = leer();
    if (e && e.id === id) return e;
    return guardar({ nombre: 'Equipo ' + id.slice(0, 4).toUpperCase(), color: color || COLORES[0],
      mundo: m || mundo(), id: id, desde: Date.now() });
  }
  function salir() { return guardar(null); }
  /* el nombre de verdad del equipo llega cifrado (equipo-social.js). Se guarda aqui
     para que se vea igual en la lista y en el juego. No se publica en claro. */
  function ponerNombre(n) {
    var e = leer();
    n = String(n || '').replace(/[<>&"']/g, '').trim().slice(0, 16);
    if (!e || !n || e.nombre === n) return;
    e.nombre = n;
    try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch (x) {}
    avisar();
  }

  /* nombre visible del equipo: el de verdad si ya llego, si no el identificador */
  function etiqueta() {
    var e = leer();
    if (!e) return '';
    return e.nombre || ('Equipo ' + String(e.id || '').slice(0, 4).toUpperCase());
  }

  function publicar() {
    if (!client || !client.connected) return;
    var e = leer();
    /* ojo: aqui NO va el nombre del equipo. Solo el identificador. */
    var carga = JSON.stringify({
      id: pid(), n: nombre(), t: e ? e.id : '', c: e ? e.color : '',
      w: e ? e.mundo : mundo(), ts: Date.now()
    });
    try { client.publish(TEMA, carga, { qos: 0, retain: false }); } catch (x) {}
  }

  /* equipos que se ven ahora: id -> {color, mundo, miembros, nombre(mio)} */
  function equipos() {
    var ahora = Date.now(), out = {}, k;
    for (k in otros) {
      var o = otros[k];
      if (!o || !o.t || ahora - (o.ts || 0) > 12000) continue;
      if (!out[o.t]) out[o.t] = { id: o.t, nombre: '', color: o.c || '#f5c211', mundo: o.w || 'principal', miembros: [] };
      if (out[o.t].miembros.indexOf(o.n) < 0) out[o.t].miembros.push(o.n);
    }
    var mio = leer();
    if (mio && mio.id) {
      if (!out[mio.id]) out[mio.id] = { id: mio.id, nombre: '', color: mio.color, mundo: mio.mundo, miembros: [] };
      if (out[mio.id].miembros.indexOf(nombre()) < 0) out[mio.id].miembros.push(nombre());
      out[mio.id].mio = true;
      out[mio.id].nombre = etiqueta();
      out[mio.id].color = mio.color;
      out[mio.id].mundo = mio.mundo;
    }
    return out;
  }

  function temasDeEquipo() {
    if (!idEquipo) return [];
    return [TEMA + '/' + idEquipo, 'mundocubos-sam675805-v3/eqch/' + idEquipo];
  }
  function repasa() {
    if (!client || !client.connected) return;
    var t = temasDeEquipo();
    for (var i = 0; i < t.length; i++) { try { client.subscribe(t[i], { qos: 0 }); } catch (e) {} }
  }

  function conectar() {
    if (client || typeof mqtt === 'undefined') return;
    try {
      client = window.MC_BROKER.cliente(mqtt, { clientId: 'eq_' + pid(), clean: true, connectTimeout: 8000, reconnectPeriod: 4000 });
      client.on('connect', function () {
        try { client.subscribe(TEMA, { qos: 0 }); } catch (e) {}
        repasa();
        publicar();
      });
      client.on('message', function (t, p) {
        var txt = String(p);
        if (t === TEMA) {
          var d = null;
          try { d = JSON.parse(txt); } catch (e) { return; }
          if (!d || !d.id || d.id === pid()) return;
          d.ts = Date.now();
          otros[d.id] = d;
          avisar();
          return;
        }
        var temas = temasDeEquipo();
        if (temas[0] === t) { for (var j = 0; j < tablero.length; j++) { try { tablero[j](txt); } catch (e) {} } return; }
        if (temas[1] === t) { for (var i = 0; i < crudos.length; i++) { try { crudos[i](txt); } catch (e) {} } return; }
      });
      client.on('error', function () {});
    } catch (e) { client = null; }
  }

  window.EQUIPO = {
    COLORES: COLORES, leer: leer, crear: crear, unirse: unirse, salir: salir, etiqueta: etiqueta,
    ponerNombre: ponerNombre,
    /* chat del equipo: el sobre ya viene cifrado de equipo-social.js */
    enviarCrudo: function (txt) {
      if (!client || !client.connected || !txt || !idEquipo) return false;
      try { client.publish('mundocubos-sam675805-v3/eqch/' + idEquipo, txt, { qos: 0, retain: false }); return true; } catch (e) { return false; }
    },
    alCrudo: function (f) { if (typeof f === 'function') crudos.push(f); },
    /* tablero del equipo: quien esta y su llave publica, y el reparto de la llave */
    enviarTablero: function (txt) {
      if (!client || !client.connected || !txt || !idEquipo) return false;
      try { client.publish(TEMA + '/' + idEquipo, txt, { qos: 0, retain: false }); return true; } catch (e) { return false; }
    },
    alTablero: function (f) { if (typeof f === 'function') tablero.push(f); },
    idEquipo: function () { return idEquipo; },
    conectado: function () { return !!(client && client.connected); },
    equipos: equipos, alCambiar: alCambiar, nombre: nombre, mundo: mundo,
    mundoParaEntrar: function () { var e = leer(); return e && e.mundo ? e.mundo : null; }
  };

  leer();
  conectar();
  setInterval(publicar, 3000);
  setInterval(avisar, 4000);
  setInterval(repasa, 6000);
  try {
    window.addEventListener('storage', function (ev) { if (ev.key === CLAVE) { equipo = null; leer(); avisar(); } });
  } catch (e) {}
})();
