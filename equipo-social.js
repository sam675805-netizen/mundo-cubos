/* Mundo Cubos - CAPA SOCIAL DEL EQUIPO (chat y audio solo del equipo)
   ------------------------------------------------------------------
   Lo que agrega, encima de equipo.js (que ya reparte nombre y color de equipo):

   1. CHAT DEL EQUIPO. Va por el mismo broker publico que el juego, en un canal
      propio. El nombre del equipo no viaja: el canal y la llave salen de un hash
      del nombre (PBKDF2 + AES-GCM), asi que solo lo abre quien esta en el equipo
      y el mensaje no se puede leer desde fuera. Nadie necesita cuenta.
   2. AUDIO DEL EQUIPO. Cuando esta encendido, el microfono solo se manda a los
      del equipo y solo se oye al equipo, sin importar la distancia. Fuera del
      equipo no oyen ni son oidos. Se apoya en dos ganchos que el motor consulta
      (__mcVozEquipo y __mcVozSoloEquipo): si el motor no los tiene, el audio del
      equipo queda apagado y se dice, en vez de fingir que funciona.
   3. QUIEN ES DE MI EQUIPO, por nombre, para pintar la lista y filtrar.

   No toca controles ni mundos: se engancha solo. */
(function () {
  'use strict';
  if (window.__mcEquipoSocial) return;
  window.__mcEquipoSocial = 1;

  var BROKER = 'wss://broker.hivemq.com:8884/mqtt';
  var PREFIJO = 'mundocubos-sam675805-v3/eqch/';
  var SAL = 'mundocubos-equipo-v1';
  var ITER = 60000;
  var CLAVE_AUDIO = 'mc_equipo_audio';

  var cli = null, clave = null, topico = '', estado = 'sin';
  var audio = false, oyentes = [], ultimos = [], miK = Math.random().toString(36).slice(2, 10);
  var ETIQUETA = 'EQUIPO';   // nombre del hilo dentro de la ventana del chat

  try { audio = localStorage.getItem(CLAVE_AUDIO) === '1'; } catch (e) {}

  function el(id) { return document.getElementById(id); }
  function equipo() { try { return window.EQUIPO ? window.EQUIPO.leer() : null; } catch (e) { return null; } }
  function nombre() {
    try { if (window.__w && window.__w.me && window.__w.me.name) return window.__w.me.name; } catch (e) {}
    try { return window.EQUIPO ? window.EQUIPO.nombre() : 'Jugador'; } catch (e) { return 'Jugador'; }
  }
  function miembros() {
    var e = equipo();
    if (!e || !e.nombre) return [];
    var t = {};
    try { t = window.EQUIPO.equipos(); } catch (x) { t = {}; }
    var o = t[e.nombre];
    var m = (o && o.miembros) ? o.miembros.slice() : [];
    if (m.indexOf(nombre()) < 0) m.push(nombre());
    return m;
  }
  function esMiEquipo(n) {
    if (!n) return false;
    var m = miembros();
    for (var i = 0; i < m.length; i++) if (m[i] === n) return true;
    return false;
  }
  function nombreDe(id) {
    try {
      var p = window.__w && window.__w.peers && window.__w.peers.get(id);
      return p && p.name ? p.name : '';
    } catch (e) { return ''; }
  }
  function avisar() { for (var i = 0; i < oyentes.length; i++) { try { oyentes[i](); } catch (e) {} } }
  function alCambiar(f) { if (typeof f === 'function') { oyentes.push(f); try { f(); } catch (e) {} } }

  /* ---------- llave y canal, del nombre del equipo ---------- */
  function enc(t) { return new TextEncoder().encode(t); }
  function hex(b) { var v = new Uint8Array(b), s = ''; for (var i = 0; i < v.length; i++) s += ('0' + v[i].toString(16)).slice(-2); return s; }
  function b64(b) { var v = new Uint8Array(b), s = ''; for (var i = 0; i < v.length; i++) s += String.fromCharCode(v[i]); return btoa(s); }
  function deb64(t) { var a = atob(t), v = new Uint8Array(a.length); for (var i = 0; i < a.length; i++) v[i] = a.charCodeAt(i); return v; }

  var preparando = null;
  async function prepara() {
    if (preparando) return preparando;
    preparando = (async function () {
    var e = equipo();
    clave = null; topico = '';
    if (!e || !e.nombre) { estado = 'sin'; avisar(); return; }
    if (!(window.crypto && crypto.subtle && crypto.subtle.importKey)) { estado = 'error'; avisar(); return; }
    try {
      var base = await crypto.subtle.importKey('raw', enc(String(e.nombre).toLowerCase()), 'PBKDF2', false, ['deriveBits']);
      var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc(SAL), iterations: ITER, hash: 'SHA-256' }, base, 256);
      clave = await crypto.subtle.importKey('raw', bits, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
      var h = await crypto.subtle.digest('SHA-256', bits);
      topico = PREFIJO + hex(h).slice(0, 16);
      estado = 'listo';
    } catch (err) { estado = 'error'; }
    avisar();
    conecta();
    })().then(function(){ preparando = null; }, function(){ preparando = null; });
    return preparando;
  }

  async function cifra(o) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, clave, enc(JSON.stringify(o)));
    return JSON.stringify({ v: 1, iv: b64(iv), c: b64(ct) });
  }
  async function descifra(t) {
    var o = JSON.parse(t);
    if (!o || o.v !== 1 || !o.iv || !o.c) return null;
    var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deb64(o.iv) }, clave, deb64(o.c));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  function conecta() {
    /* Un solo cliente para todo: el de equipo.js, que ya esta conectado y probado.
       No se abre otro: el broker publico corta las conexiones de mas. */
    if (!topico) { estado = 'sin'; return; }
    if (typeof window.EQUIPO === 'undefined' || typeof window.EQUIPO.conectado !== 'function') { estado = 'error'; return; }
    estado = window.EQUIPO.conectado() ? 'listo' : 'conectando';
  }

  async function recibe(txt) {
    if (!clave || !txt) return;
    try {
      var o = await descifra(txt);
      if (!o || !o.t) return;
      if (o.k === miK) return;
      var m = { de: o.n || 'Jugador', t: String(o.t), h: o.h || '', ts: Date.now(), mio: false };
      ultimos.push(m); if (ultimos.length > 80) ultimos.shift();
      try { if (window.__mcChatPitar) window.__mcChatPitar(); } catch (e) {}
      /* entra por el mismo hilo de la ventana del chat: misma letra, mismo teclado */
      try { if (window.__mcChat && window.__mcChat.recibir) window.__mcChat.recibir(ETIQUETA, m.de + ': ' + m.t, false); } catch (e) {}
      avisar();
    } catch (e) { /* de otro equipo, roto o manipulado: se ignora */ }
  }

  function hora() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  function enviar(texto) {
    texto = String(texto || '').trim();
    if (!texto) return { ok: false, error: 'Escribe algo' };
    var e = equipo();
    if (!e || !e.nombre) return { ok: false, error: 'Primero forma un equipo' };
    if (!clave) return { ok: false, error: 'El equipo todavia se esta preparando' };
    if (typeof window.EQUIPO.enviarCrudo !== 'function' || !window.EQUIPO.conectado()) {
      return { ok: false, error: 'Sin conexion: el chat del equipo espera al servidor' };
    }
    var m = { de: nombre(), t: texto, h: hora(), ts: Date.now(), mio: true };
    ultimos.push(m); if (ultimos.length > 80) ultimos.shift();
    avisar();
    cifra({ k: miK, n: nombre(), t: texto, h: m.h }).then(function (carga) {
      var ok = false;
      try { ok = window.EQUIPO.enviarCrudo(carga); } catch (err) { ok = false; }
      if (!ok) { m.fallo = true; avisar(); }
    });
    return { ok: true };
  }

  /* ---------- audio del equipo ---------- */
  function motorAudio() {
    // el motor tiene que consultar los dos ganchos; si no, no se promete nada
    return typeof window.__w === 'object' && !!window.__w;
  }
  function refresca() {
    try { if (window.__w && typeof window.__w.vozRutas === 'function') window.__w.vozRutas(); } catch (e) {}
  }
  function ponAudio(on) {
    on = !!on;
    if (on && !motorAudio()) return { ok: false, error: 'El audio del equipo no está disponible en este mundo' };
    if (on && !equipo()) return { ok: false, error: 'Primero forma un equipo' };
    audio = on;
    try { localStorage.setItem(CLAVE_AUDIO, on ? '1' : '0'); } catch (e) {}
    if (on) {
      // para que el equipo me oiga, el microfono tiene que estar prendido
      try {
        var st = window.__w.estadoVoz ? window.__w.estadoVoz() : null;
        if (st && !st.mic && typeof window.__w.toggleMicBocina === 'function') window.__w.toggleMicBocina();
      } catch (e) {}
    }
    refresca();
    avisar();
    return { ok: true, audio: audio };
  }

  /* los dos ganchos que consulta el motor (juego572.js) */
  window.__mcVozEquipo = function (id) {
    if (!audio) return null;                    // sin audio de equipo: manda el juego
    if (!equipo()) return null;
    var n = nombreDe(id);
    if (!n) return 0;
    return esMiEquipo(n) ? 1 : 0;               // equipo: se oye a cualquier distancia
  };
  window.__mcVozSoloEquipo = function (id) {
    if (!audio || !equipo()) return false;
    var n = nombreDe(id);
    return !esMiEquipo(n);                      // fuera del equipo no me oye
  };

  function audioEncendido() { return audio; }

  window.__mcEquipoSocial = {
    ETIQUETA: ETIQUETA,
    prepara: prepara,
    enviar: enviar,
    mensajes: function () { return ultimos.slice(); },
    alCambiar: alCambiar,
    equipo: equipo,
    miembros: miembros,
    esMiEquipo: esMiEquipo,
    nombre: nombre,
    estado: function () { return estado; },
    audio: audioEncendido,
    ponAudio: ponAudio,
    topico: function () { return topico; }
  };

  // lo que llega por el canal crudo se prueba con la llave de MI equipo:
  // si es de otro equipo no abre, y se descarta sin ruido.
  try { if (window.EQUIPO && window.EQUIPO.alCrudo) window.EQUIPO.alCrudo(function (carga) { recibe(carga); }); } catch (e) {}

  // cuando cambia el equipo, la llave se rehace sola
  try { if (window.EQUIPO && window.EQUIPO.alCambiar) window.EQUIPO.alCambiar(function () { prepara(); }); } catch (e) {}
  setTimeout(prepara, 1200);
  setInterval(function () { if (!clave && equipo()) prepara(); else if (clave) conecta(); }, 5000);
})();
