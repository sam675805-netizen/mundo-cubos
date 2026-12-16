/* Mundo Cubos - CAPA SOCIAL DEL EQUIPO (chat y audio solo del equipo)
   ------------------------------------------------------------------
   1. CHAT DEL EQUIPO, con llave de verdad. La llave NO sale del nombre del equipo
      (16 dic 2026: antes salia, y el nombre viajaba en claro por el canal publico,
      asi que cualquiera que escuchara podia leer el chat). Ahora:
        - El dueno del equipo inventa una llave de 32 bytes al azar.
        - Cada miembro publica en el tablero del equipo su llave PUBLICA de aparato.
        - El dueno le manda a cada uno la llave del equipo cifrada con la publica de
          ese miembro (ECDH P-256 -> SHA-256 -> AES-256-GCM), y dentro va tambien el
          nombre del equipo. Asi el nombre tampoco es publico.
        - Los mensajes del chat van cifrados con esa llave por /eqch/<id>.
      Quien sepa el identificador del equipo puede pedir entrar; sin su llave de
      aparato no puede abrir lo que se le manda, y sin la llave del equipo no lee
      el chat.
   2. AUDIO DEL EQUIPO: el microfono solo se manda a los del equipo y solo se oye
      al equipo, sin importar la distancia (ganchos __mcVozEquipo y __mcVozSoloEquipo).
   3. QUIEN ES DE MI EQUIPO, por nombre, para pintar la lista y filtrar.

   No toca controles ni mundos: se engancha solo. */
(function () {
  'use strict';
  if (window.__mcEquipoSocial) return;

  var CLAVE_AUDIO = 'mc_equipo_audio';
  var CLAVE_LLAVE = 'mc_equipo_llave';     // {id: <idEquipo>, k: <32 bytes b64>, nombre}

  var clave = null, estado = 'sin', llave = null;
  var audio = false, oyentes = [], ultimos = [], miK = Math.random().toString(36).slice(2, 10);
  var ETIQUETA = 'EQUIPO';
  var tablero = {};                        // id -> {n, pk, ts} de los que se anuncian
  var miPub = '', pedido = 0;

  try { audio = localStorage.getItem(CLAVE_AUDIO) === '1'; } catch (e) {}

  function pid() { var p = ''; try { p = localStorage.getItem('mc_pid') || ''; } catch (e) {} return p || 'p0'; }
  function equipo() { try { return window.EQUIPO ? window.EQUIPO.leer() : null; } catch (e) { return null; } }
  function idEquipo() { try { return window.EQUIPO ? (window.EQUIPO.idEquipo() || '') : ''; } catch (e) { return ''; } }
  function nombre() {
    try { if (window.__w && window.__w.me && window.__w.me.name) return window.__w.me.name; } catch (e) {}
    try { return window.EQUIPO ? window.EQUIPO.nombre() : 'Jugador'; } catch (e) { return 'Jugador'; }
  }
  function miembros() {
    var e = equipo();
    if (!e || !e.id) return [];
    var t = {};
    try { t = window.EQUIPO.equipos(); } catch (x) { t = {}; }
    var o = t[e.id];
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
    try { var p = window.__w && window.__w.peers && window.__w.peers.get(id); return p && p.name ? p.name : ''; }
    catch (e) { return ''; }
  }
  function avisar() { for (var i = 0; i < oyentes.length; i++) { try { oyentes[i](); } catch (e) {} } }
  function alCambiar(f) { if (typeof f === 'function') { oyentes.push(f); try { f(); } catch (e) {} } }

  // ---------- herramientas de cifrado (las mismas de sala-privada.js) ----------
  function enc(t) { return new TextEncoder().encode(t); }
  function b64(b) { var v = new Uint8Array(b), s = ''; for (var i = 0; i < v.length; i++) s += String.fromCharCode(v[i]); return btoa(s); }
  function deb64(t) { var a = atob(t), v = new Uint8Array(a.length); for (var i = 0; i < a.length; i++) v[i] = a.charCodeAt(i); return v; }

  async function cifraPara(pubSpkiB64, obj) {
    var efimera = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    var ajena = await crypto.subtle.importKey('spki', deb64(pubSpkiB64), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    var bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: ajena }, efimera.privateKey, 256);
    var h = await crypto.subtle.digest('SHA-256', bits);
    var k = await crypto.subtle.importKey('raw', h, { name: 'AES-GCM' }, false, ['encrypt']);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, enc(JSON.stringify(obj)));
    var epk = await crypto.subtle.exportKey('spki', efimera.publicKey);
    return { v: 1, tipo: 'ecdh-p256', epk: b64(epk), iv: b64(iv), c: b64(ct) };
  }
  async function descifraMio(sobre) {
    var k = await window.__mcLlaveAparato();
    var epk = await crypto.subtle.importKey('spki', deb64(sobre.epk), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    var bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: epk }, k.priv, 256);
    var h = await crypto.subtle.digest('SHA-256', bits);
    var aes = await crypto.subtle.importKey('raw', h, { name: 'AES-GCM' }, false, ['decrypt']);
    var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deb64(sobre.iv) }, aes, deb64(sobre.c));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  // ---------- la llave del equipo ----------
  function guardada(id) {
    try {
      var o = JSON.parse(localStorage.getItem(CLAVE_LLAVE) || 'null');
      if (o && o.id === id && o.k) return o;
    } catch (e) {}
    return null;
  }
  function guarda(o) { try { localStorage.setItem(CLAVE_LLAVE, JSON.stringify(o)); } catch (e) {} }
  function olvida() { try { localStorage.removeItem(CLAVE_LLAVE); } catch (e) {} }

  /* el dueno es el de identificador mas bajo, igual que en partida.js */
  function soyDueno() {
    var mios = pid();
    for (var k in tablero) {
      var t = tablero[k];
      if (!t || Date.now() - (t.ts || 0) > 15000) continue;
      if (k < mios) return false;
    }
    return true;
  }

  var preparando = null;
  async function prepara() {
    if (preparando) return preparando;
    preparando = (async function () {
      var id = idEquipo();
      clave = null; estado = 'sin'; llave = null;
      if (!id) { avisar(); return; }
      if (!(window.crypto && crypto.subtle && crypto.subtle.importKey)) { estado = 'error'; avisar(); return; }
      var g = guardada(id);
      if (g) {
        try {
          var bytes = deb64(g.k);
          llave = bytes;
          clave = await crypto.subtle.importKey('raw', bytes, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
          estado = 'listo';
          if (g.nombre && window.EQUIPO && window.EQUIPO.ponerNombre) window.EQUIPO.ponerNombre(g.nombre);
        } catch (e) { estado = 'error'; }
      } else {
        estado = 'sin llave';
        pedirLlave();
      }
      avisar();
    })().then(function () { preparando = null; }, function () { preparando = null; });
    return preparando;
  }

  /* pido entrar: digo quien soy y mi llave publica de aparato, en el tablero */
  async function pedirLlave() {
    var id = idEquipo();
    if (!id || !window.EQUIPO || !window.EQUIPO.enviarTablero) return;
    if (!miPub) {
      try {
        if (!window.__mcLlaveAparato) return;
        var k = await window.__mcLlaveAparato();
        if (!k || !k.pub) return;
        /* la publica viaja en SPKI, que es como la guarda sala-privada.js y como la
           espera cifraPara() */
        miPub = k.pub;
      } catch (e) { return; }
      if (!miPub) return;
    }
    var ahora = Date.now();
    if (ahora - pedido < 4000) return;
    pedido = ahora;
    try { window.EQUIPO.enviarTablero(JSON.stringify({ tipo: 'quien', id: pid(), n: nombre(), pk: miPub, ts: ahora })); } catch (e) {}
  }

  async function recibeTablero(txt) {
    var o = null;
    try { o = JSON.parse(txt); } catch (e) { return; }
    if (!o || !o.tipo) return;
    if (o.tipo === 'quien') {
      if (!o.id || o.id === pid() || !o.pk) return;
      tablero[o.id] = { n: o.n || 'Jugador', pk: o.pk, ts: Date.now() };
      if (!soyDueno()) return;
      var id = idEquipo();
      if (!id) return;
      var g = guardada(id);
      if (!g) {
        var bytes = crypto.getRandomValues(new Uint8Array(32));
        var e = equipo();
        g = { id: id, k: b64(bytes), nombre: (e && e.nombre) || '' };
        guarda(g);
        await prepara();
      }
      try {
        var sobre = await cifraPara(o.pk, { k: g.k, nombre: g.nombre || '', id: id });
        window.EQUIPO.enviarTablero(JSON.stringify({ tipo: 'llave', para: o.id, de: pid(), sobre: sobre }));
      } catch (e) {}
      return;
    }
    if (o.tipo === 'llave') {
      if (o.para !== pid() || !o.sobre) return;
      try {
        var dentro = await descifraMio(o.sobre);
        if (!dentro || !dentro.k || !dentro.id || dentro.id !== idEquipo()) return;
        guarda({ id: dentro.id, k: dentro.k, nombre: dentro.nombre || '' });
        await prepara();
        avisar();
      } catch (e) { /* no era para mi o venia roto */ }
    }
  }

  // ---------- el chat ----------
  function hora() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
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
  function recibe(txt) {
    if (!clave) return;
    descifra(txt).then(function (m) {
      if (!m || !m.t) return;
      if (m.k && m.k === miK) return;
      ultimos.push({ de: m.n || 'Jugador', t: m.t, h: m.h || hora() });
      if (ultimos.length > 80) ultimos.shift();
      avisar();
    }, function () { /* no se pudo abrir: no es de mi equipo */ });
  }
  function enviar(texto) {
    texto = String(texto || '').trim();
    if (!texto) return { ok: false, error: 'Escribe algo' };
    var e = equipo();
    if (!e || !e.id) return { ok: false, error: 'Primero forma un equipo' };
    if (!clave) return { ok: false, error: 'Falta la llave del equipo: pidesela al que lo creo' };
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
  function motorAudio() { return typeof window.__w === 'object' && !!window.__w; }
  function refresca() { try { if (window.__w && typeof window.__w.vozRutas === 'function') window.__w.vozRutas(); } catch (e) {} }
  function ponAudio(on) {
    on = !!on;
    if (on && !motorAudio()) return { ok: false, error: 'El audio del equipo no está disponible en este mundo' };
    if (on && !equipo()) return { ok: false, error: 'Primero forma un equipo' };
    audio = on;
    try { localStorage.setItem(CLAVE_AUDIO, on ? '1' : '0'); } catch (e) {}
    if (on) {
      try {
        var st = window.__w.estadoVoz ? window.__w.estadoVoz() : null;
        if (st && !st.mic && typeof window.__w.toggleMicBocina === 'function') window.__w.toggleMicBocina();
      } catch (e) {}
    }
    refresca();
    avisar();
    return { ok: true, audio: audio };
  }
  window.__mcVozEquipo = function (id) {
    if (!audio || !equipo()) return null;
    var n = nombreDe(id);
    if (!n) return 0;
    return esMiEquipo(n) ? 1 : 0;
  };
  window.__mcVozSoloEquipo = function (id) {
    if (!audio || !equipo()) return false;
    var n = nombreDe(id);
    return !esMiEquipo(n);
  };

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
    audio: function () { return audio; },
    ponAudio: ponAudio,
    tablero: function () { return tablero; },
    soyDueno: soyDueno
  };

  function olvidaSiCambio() {
    var id = idEquipo(), g = null;
    try { g = JSON.parse(localStorage.getItem(CLAVE_LLAVE) || 'null'); } catch (e) {}
    if (g && g.id && g.id !== id) olvida();
  }
  try { if (window.EQUIPO && window.EQUIPO.alCrudo) window.EQUIPO.alCrudo(function (c) { recibe(c); }); } catch (e) {}
  try { if (window.EQUIPO && window.EQUIPO.alTablero) window.EQUIPO.alTablero(function (c) { recibeTablero(c); }); } catch (e) {}
  try { if (window.EQUIPO && window.EQUIPO.alCambiar) window.EQUIPO.alCambiar(function () { olvidaSiCambio(); prepara(); }); } catch (e) {}
  setTimeout(prepara, 1200);
  setInterval(function () { if (!clave && equipo()) { pedirLlave(); prepara(); } }, 5000);
})();
