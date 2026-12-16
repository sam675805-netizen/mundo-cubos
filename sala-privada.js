/* Mundo Cubos - SALA PRIVADA POR ENLACE
   ------------------------------------------------------------------
   Dos modos, como los aprobo Sam:

     - PUBLICO (el de siempre): todos los que estan en el mismo mundo se ven.
       Es el canal del mundo, tal cual esta. Este archivo no lo toca.
     - PRIVADO: se crea un codigo y un enlace de invitacion
       (?w=MUNDO&sala=CODIGO). Quien abre ese enlace entra a un canal propio y
       solo ve a los de esa sala; quien no lo tenga se queda en el publico y no
       aparece. Sin cuentas y sin servidores: el codigo forma parte del nombre
       del canal, igual que la contrasena del chat.

   El canal lo decide el motor (juego572.js) leyendo ?sala= al arrancar; este
   archivo solo pone el boton, el panel, el enlace y la vuelta al publico.

   Volver del privado al publico se hace recargando, a proposito: el motor
   engancha su cliente y sus temas una sola vez al arrancar, y cambiar de canal
   en caliente obligaria a soltar y rehacer todo eso (bloques, jugadores, voz,
   karts) con riesgo de quedarse a medias. Recargar es un segundo y no deja
   restos. */
(function () {
  'use strict';
  if (window.__mcSalaPrivada) return;
  window.__mcSalaPrivada = 1;

  var LS = 'mc_sala_ultima';      // ultimo codigo que se creo, para volver a el
  var SS = 'mc_sala';             // la sala en la que estas, en esta pestana
  var codigo = '';
  /* El arranque directo del juego limpia la direccion (deja solo ?v=), asi que el
     ?sala= se guarda en la sesion de la pestana en cuanto se ve, y a partir de ahi
     manda la sesion. Es lo que hace que la sala aguante la recarga y el arranque. */
  try {
    var q = (new URLSearchParams(location.search).get('sala') || '')
      .toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
    if (q) { codigo = q; try { sessionStorage.setItem(SS, q); } catch (e2) {} }
    else { try { codigo = sessionStorage.getItem(SS) || ''; } catch (e3) { codigo = ''; } }
  } catch (e) { codigo = ''; }

  function mundo() {
    try { if (window.__mundoActual) return window.__mundoActual; } catch (e) {}
    try { return localStorage.getItem('mc_world') || 'principal'; } catch (e) { return 'principal'; }
  }
  /* La direccion publica del juego: es la que se comparte. Dentro del APK la pagina
     se sirve desde http://127.0.0.1:8734, y un enlace a esa direccion no le sirve a
     nadie mas (16 dic 2026: se compartia esa y no abria en ningun otro telefono). */
  var PUBLICO = 'https://sam675805-netizen.github.io/mundo-cubos/';
  function enLaApp() {
    try { return /^(127\.0\.0\.1|localhost)$/.test(location.hostname); } catch (e) { return false; }
  }
  function base() {
    if (enLaApp()) return PUBLICO;
    return location.origin + location.pathname;
  }
  function enlace(c) { return base() + '?w=' + encodeURIComponent(mundo()) + '&sala=' + c; }
  function enlacePublico() { return base() + '?w=' + encodeURIComponent(mundo()); }
  function nuevoCodigo() {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)];
    return s;
  }
  function ultimo() { try { return localStorage.getItem(LS) || ''; } catch (e) { return ''; } }
  function guardaUltimo(c) { try { localStorage.setItem(LS, c); } catch (e) {} }
  function cuantos() {
    var n = 1;
    try { if (window.__w && window.__w.peers && window.__w.peers.size) n += window.__w.peers.size; } catch (e) {}
    return n;
  }

  // ---------- aviso pequeño, igual que el del chat ----------
  var tAviso = null;
  function avisa(txt) {
    var d = document.getElementById('mcSalaAviso');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcSalaAviso';
      d.style.cssText = 'position:fixed;left:50%;bottom:24%;transform:translateX(-50%);z-index:2147483005;' +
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

  function boton(txt, fondo, fn) {
    var b = document.createElement('button');
    b.textContent = txt;
    b.style.cssText = 'width:100%;padding:11px;margin-top:8px;border-radius:9px;border:1px solid #3a4a66;' +
      'background:' + fondo + ';color:#fff;font:800 13px system-ui;cursor:pointer';
    b.onclick = function (e) { if (e) e.stopPropagation(); fn(); };
    return b;
  }

  function copiar(txt) {
    /* dentro del APK manda el portapapeles de Android: el del navegador no siempre
       esta en una vista web, y el boton tiene que hacer algo de verdad */
    try {
      if (window.AndroidNotify && window.AndroidNotify.copiar) {
        window.AndroidNotify.copiar(String(txt));
        avisa('Enlace copiado. Pegalo donde quieras.');
        return;
      }
    } catch (e) {}
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { avisa('Enlace copiado.'); }, function () { selecciona(txt); });
        return;
      }
    } catch (e) {}
    selecciona(txt);
  }
  /* ultimo recurso: que el enlace se pueda seleccionar y copiar a mano */
  function selecciona(txt) {
    try { window.prompt('Copia el enlace:', String(txt)); return; } catch (e) {}
    avisa('Selecciona el enlace y copialo a mano.');
  }

  /* Compartir del telefono (WhatsApp y lo que haya). Si el aparato no lo tiene,
     se copia el enlace, que es lo mismo pero a mano. */
  function comparte(c) {
    var url = enlace(c);
    var datos = { title: 'Mundo Cubos', text: 'Entra a mi sala privada de Mundo Cubos (codigo ' + c + ')', url: url };
    try {
      if (navigator.share && !enLaApp()) {
        navigator.share(datos).then(function () { avisa('Enlace compartido.'); }, function () { /* lo cerro: no se hace nada */ });
        return;
      }
    } catch (e) {}
    /* en la app no hay compartir del sistema: se copia y se avisa */
    copiar(url);
  }

  /* Publicar el codigo en el chat general: solo si el chat de sala esta conectado. */
  function publicarEnChat(c) {
    var txt = 'Sala privada de Mundo Cubos: ' + c + ' · ' + enlace(c);
    try {
      var est = window.__mcCifradoEstado ? window.__mcCifradoEstado() : null;
      if (!est || !est.pw) { avisa('Primero pon la contrasena de la sala del chat (el candado) y ya se puede publicar.'); return; }
      if (est.estado !== 'listo') { avisa('El chat de sala todavia no esta conectado.'); return; }
      if (!window.__mcChatManda) { avisa('No se pudo hablar con el chat.'); return; }
      Promise.resolve(window.__mcChatManda(txt)).then(function (ok) {
        avisa(ok ? 'Codigo publicado en el chat general.' : 'No se pudo publicar.');
      }, function () { avisa('No se pudo publicar.'); });
    } catch (e) { avisa('No se pudo publicar.'); }
  }

  // ---------- invitar a un jugador de los que estan aqui ----------
  /* 16 dic: la lista sale de la presencia por MUNDO, no de la sala, para que
     puedas invitar a cualquiera que este en el mundo aunque este en el publico. */
  function jugadores() {
    var out = [];
    try {
      var lista = window.__mcPresencia ? window.__mcPresencia() : [];
      var mio = window.__mcIdEstable || '';
      for (var i = 0; i < lista.length; i++) {
        var p = lista[i];
        if (!p || !p.est || p.est === mio) continue;
        out.push({ id: p.est, ses: p.id || '', n: p.n || 'Jugador' });
      }
    } catch (e) {}
    out.sort(function (a, b) { return String(a.n).localeCompare(String(b.n)); });
    return out;
  }
  function buzonDe(idEstable) { return 'mundocubos-sam675805-v3/buzon/' + String(idEstable || ''); }

  /* ---------- llave del aparato (16 dic) ----------
     Una sola por aparato, guardada en localStorage["mc_dev_key"]. Su publica viaja en
     la presencia (campo pk) y con ella se cifran las invitaciones, para que el codigo
     de la sala no vaya en claro por un broker publico. El servicio del APK lee la
     privada del mismo sitio y descifra igual.
     Formato guardado: {"tipo":"ecdh-p256","clave":"<PKCS8 base64>","pub":"<SPKI base64>"}
     (pub es un extra nuestro: WebCrypto no deja sacar la publica de la privada). */
  var LS_DEV = 'mc_dev_key';
  var llaveAparato = null;

  function b64buf(buf) {
    var v = new Uint8Array(buf), s = '';
    for (var i = 0; i < v.length; i++) s += String.fromCharCode(v[i]);
    return btoa(s);
  }
  function bufDe(txt) {
    var a = atob(txt), v = new Uint8Array(a.length);
    for (var i = 0; i < a.length; i++) v[i] = a.charCodeAt(i);
    return v;
  }
  function guardaDev(o) { try { localStorage.setItem(LS_DEV, JSON.stringify(o)); } catch (e) {} }

  async function preparaLlaveAparato() {
    if (llaveAparato) return llaveAparato;
    var guardada = null;
    try { guardada = JSON.parse(localStorage.getItem(LS_DEV) || 'null'); } catch (e) { guardada = null; }
    var priv = null, pub = null;
    if (guardada && guardada.tipo === 'ecdh-p256' && guardada.clave) {
      try {
        priv = await crypto.subtle.importKey('pkcs8', bufDe(guardada.clave), { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
        pub = guardada.pub || '';
      } catch (e) { priv = null; }
    }
    if (!priv) {
      var kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
      priv = kp.privateKey;
      var pkcs8 = await crypto.subtle.exportKey('pkcs8', kp.privateKey);
      var spki = await crypto.subtle.exportKey('spki', kp.publicKey);
      guardada = { tipo: 'ecdh-p256', clave: b64buf(pkcs8), pub: b64buf(spki) };
      guardaDev(guardada);
    }
    llaveAparato = { priv: priv, pub: guardada.pub || '' };
    window.__mcPkAparato = llaveAparato.pub;   // la publica, para la presencia
    return llaveAparato;
  }
  preparaLlaveAparato().catch(function () {});
  /* el chat privado de pareja usa LA MISMA llave del aparato (16 dic): una sola
     identidad para el buzon, el QR y el privado, tambien para el servicio del APK. */
  window.__mcLlaveAparato = function () { return preparaLlaveAparato(); };
  /* SPKI -> cruda (65 bytes, 04||X||Y): asi viaja la publica por el broker, igual
     que la manda el servicio del APK. */
  window.__mcRawDeSpki = function (b64spki) {
    try {
      var v = bufDe(b64spki);
      if (v.length < 65) return '';
      var raw = v.slice(v.length - 65);
      return raw[0] === 4 ? b64buf(raw) : '';
    } catch (e) { return ''; }
  };

  /* cifra para la llave publica del otro: ECDH -> SHA-256 -> AES-256-GCM */
  async function cifraPara(pubSpkiB64, obj) {
    var efimera = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    var ajena = await crypto.subtle.importKey('spki', bufDe(pubSpkiB64), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    var bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: ajena }, efimera.privateKey, 256);
    var h = await crypto.subtle.digest('SHA-256', bits);
    var clave = await crypto.subtle.importKey('raw', h, { name: 'AES-GCM' }, false, ['encrypt']);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, clave, new TextEncoder().encode(JSON.stringify(obj)));
    var epk = await crypto.subtle.exportKey('spki', efimera.publicKey);
    return { v: 1, tipo: 'ecdh-p256', epk: b64buf(epk), iv: b64buf(iv), c: b64buf(ct) };
  }
  async function descifraMio(sobre) {
    var k = await preparaLlaveAparato();
    var epk = await crypto.subtle.importKey('spki', bufDe(sobre.epk), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    var bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: epk }, k.priv, 256);
    var h = await crypto.subtle.digest('SHA-256', bits);
    var clave = await crypto.subtle.importKey('raw', h, { name: 'AES-GCM' }, false, ['decrypt']);
    var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bufDe(sobre.iv) }, clave, bufDe(sobre.c));
    return JSON.parse(new TextDecoder().decode(pt));
  }
  function limpiaMiBuzon() {
    try {
      if (window.__mcRedEnviaAbs && window.__mcIdEstable) window.__mcRedEnviaAbs(buzonDe(window.__mcIdEstable), '', true);
    } catch (e) {}
  }
  function enCarrera() {
    try { return !!(window.__mcPartida && window.__mcPartida.estado && window.__mcPartida.estado().enCarrera); } catch (e) { return false; }
  }
  function pkDe(idEstable) {
    try {
      var lista = window.__mcPresencia ? window.__mcPresencia() : [];
      for (var i = 0; i < lista.length; i++) if (lista[i] && lista[i].est === idEstable) return lista[i].pk || '';
    } catch (e) {}
    return '';
  }
  function invitar(idEstable, nombre) {
    if (!window.__mcRedEnviaAbs) { avisa('La invitacion necesita el mundo cargado.'); return; }
    var pk = pkDe(idEstable);
    if (!pk) { avisa(nombre + ' no ha publicado su llave todavia. Prueba en unos segundos.'); return; }
    var mio = window.__mcIdEstable || '';
    var dentro = { de: mio, nombre: (window.__w && window.__w.me && window.__w.me.name) || 'Alguien', sala: codigo, mundo: mundo(), ts: Date.now() };
    cifraPara(pk, dentro).then(function (sobre) {
      var ok = false;
      try { ok = window.__mcRedEnviaAbs(buzonDe(idEstable), JSON.stringify(sobre), true); } catch (e) { ok = false; }
      avisa(ok ? ('Invitacion mandada a ' + nombre + '.') : 'No se pudo mandar la invitacion.');
    }, function () { avisa('No se pudo cifrar la invitacion.'); });
  }
  /* ---------- vincular con QR (16 dic) ----------
     El QR lleva nombre, id y llave publica del aparato. Con eso la llave del otro
     queda fijada y no vale ninguna otra que llegue por el tema: es lo que cierra el
     "alguien se pone en medio" del intercambio sin firmar. Si no hay camara, la
     huella de 8 se puede dictar y se pega igual. */
  function mostrarMiVinculo() {
    try {
      if (!window.AndroidNotify || !window.AndroidNotify.mostrarVinculo) { avisa('El QR se ve en la app del telefono.'); return; }
      var n = (window.__w && window.__w.me && window.__w.me.name) || 'Jugador';
      window.AndroidNotify.mostrarVinculo(n, window.__mcIdEstable || '');
    } catch (e) { avisa('No pude abrir el QR.'); }
  }
  function vincularCon(nombre) {
    var t = null;
    try { t = window.prompt('Pega el texto del QR de ' + nombre + ', o su nombre y la huella de 8 (ej: Ana 3f7a9c21):', ''); } catch (e) { t = null; }
    if (t == null) return;
    t = String(t).trim();
    if (!t) return;
    var quien = nombre, llave = t;
    if (t.indexOf('MCV1|') === 0) {
      var p = t.split('|');
      /* el QR trae base64url SIN relleno: hay que ponerselo antes de atob */
      function b64url(txt) {
        var x = String(txt).replace(/-/g, '+').replace(/_/g, '/');
        while (x.length % 4) x += '=';
        return atob(x);
      }
      if (p.length === 4) {
        avisa('Ese QR es de una version vieja y ya no sirve. Que genere uno nuevo.');
        return;
      }
      if (p.length !== 5) { avisa('Ese QR no se pudo leer.'); return; }
      var nombreQr = '';
      try { nombreQr = decodeURIComponent(escape(b64url(p[1]))); } catch (e) { nombreQr = ''; }
      /* la caducidad la mira el que escanea, con su reloj: si vencio no se fija nada */
      var exp = parseInt(p[4], 10);
      var ahora = Math.floor(Date.now() / 1000);
      if (!exp || exp <= ahora) {
        avisa('El QR de ' + (nombreQr || nombre) + ' ya vencio. Pidele que genere uno nuevo y vuelve a intentar.');
        return;
      }
      /* se manda el texto completo: el servicio vuelve a mirar la hora antes de fijar */
      quien = nombreQr || nombre;
      llave = t;
    } else if (/^[0-9a-fA-F]{8}$/.test(t)) {
      /* solo la huella: el nombre es el del jugador */
    } else {
      var m = t.match(/^(.*)\s+([0-9a-fA-F]{8})$/);
      if (m) { quien = m[1].trim(); llave = m[2].toLowerCase(); }
    }
    try {
      if (window.AndroidNotify && window.AndroidNotify.vincular) {
        window.AndroidNotify.vincular(quien, llave);
        avisa('Vinculo de ' + quien + ' fijado.');
      } else { avisa('Vincular se hace en la app del telefono.'); }
    } catch (e) { avisa('No pude fijar el vinculo.'); }
  }

  function listaJugadores() {
    var d = document.getElementById('mcInvPanel');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcInvPanel';
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483006;display:flex;align-items:center;' +
        'justify-content:center;background:rgba(0,0,0,.6);padding:12px';
      document.body.appendChild(d);
      d.addEventListener('pointerdown', function (e) { if (e.target === d) d.style.display = 'none'; }, true);
    }
    d.innerHTML = '';
    var c = document.createElement('div');
    c.style.cssText = 'width:min(92vw,360px);max-height:80vh;overflow:auto;background:#0d1420;' +
      'border:1px solid #2c3a52;border-radius:14px;padding:14px;color:#fff';
    var h = document.createElement('div');
    h.textContent = 'Invitar a tu sala';
    h.style.cssText = 'font:800 15px system-ui;margin-bottom:8px';
    c.appendChild(h);
    var mqr = document.createElement('button');
    mqr.textContent = 'Mi QR para que me vinculen';
    mqr.style.cssText = 'width:100%;padding:11px;margin-bottom:8px;border-radius:9px;border:1px solid #3a4a66;' +
      'background:#20344c;color:#fff;font:800 13px system-ui;cursor:pointer';
    mqr.onclick = function () { mostrarMiVinculo(); };
    c.appendChild(mqr);
    var js = jugadores();
    if (!js.length) {
      var v = document.createElement('div');
      v.textContent = 'Ahora mismo no hay nadie mas en este mundo.';
      v.style.cssText = 'font:700 12px/1.35 system-ui;color:#9fb4d0;margin-bottom:8px';
      c.appendChild(v);
    }
    js.forEach(function (j) {
      var f = document.createElement('button');
      f.textContent = j.n;
      f.style.cssText = 'width:100%;padding:11px;margin-top:6px;border-radius:9px;border:1px solid #3a4a66;' +
        'background:#1d2b3d;color:#fff;font:800 13px system-ui;cursor:pointer;text-align:left';
      f.onclick = function () { invitar(j.id, j.n); d.style.display = 'none'; };
      c.appendChild(f);
      var w = document.createElement('button');
      w.textContent = 'vincular con ' + j.n;
      w.style.cssText = 'width:100%;padding:8px;margin-top:4px;border-radius:9px;border:1px dashed #3a4a66;' +
        'background:transparent;color:#9fb4d0;font:700 11.5px system-ui;cursor:pointer;text-align:left';
      w.onclick = function () { vincularCon(j.n); d.style.display = 'none'; };
      c.appendChild(w);
    });
    var cerrar = document.createElement('button');
    cerrar.textContent = 'Cerrar';
    cerrar.style.cssText = 'width:100%;padding:11px;margin-top:10px;border-radius:9px;border:1px solid #3a4a66;background:#1b2637;color:#fff;font:800 13px system-ui;cursor:pointer';
    cerrar.onclick = function () { d.style.display = 'none'; };
    c.appendChild(cerrar);
    d.appendChild(c);
    d.style.display = 'flex';
  }

  // ---------- me llega una invitacion ----------
  function recibirInvitacion(txt) {
    var o = null;
    try { o = JSON.parse(txt); } catch (e) { return; }
    if (!o) return;
    if (o.v === 1 && o.epk && o.iv && o.c) {
      descifraMio(o).then(function (dentro) { if (dentro && dentro.sala) pintaInvitacion(dentro); }, function () { avisa('Llego una invitacion que no se pudo abrir.'); });
      return;
    }
    if (o.t === 'inv' && o.sala) { pintaInvitacion(o); return; }
  }
  function pintaInvitacion(o) {
    if (!o || !o.sala) return;
    var d = document.getElementById('mcInvAviso');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcInvAviso';
      d.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:2147483007;' +
        'width:min(92vw,340px);background:#0d1420;border:1px solid #2c3a52;border-radius:14px;' +
        'padding:14px;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.7)';
      document.body.appendChild(d);
    }
    d.innerHTML = '';
    var h = document.createElement('div');
    h.textContent = (o.nombre || 'Alguien') + ' te invita a su sala';
    h.style.cssText = 'font:800 14px system-ui;margin-bottom:6px';
    d.appendChild(h);
    var sub = document.createElement('div');
    sub.textContent = 'Sala ' + o.sala + (o.mundo ? (' · ' + o.mundo) : '');
    sub.style.cssText = 'font:700 12px system-ui;color:#9fb4d0;margin-bottom:10px';
    d.appendChild(sub);

    var bloqueo = '';
    if (codigo && codigo !== o.sala) bloqueo = 'Ya estas en la sala ' + codigo + '. No te saco de ahi.';
    else if (codigo === o.sala) bloqueo = 'Ya estas en esa misma sala.';
    else if (enCarrera()) bloqueo = 'Estas en una carrera. No te saco de ahi.';

    if (bloqueo) {
      var av = document.createElement('div');
      av.textContent = bloqueo;
      av.style.cssText = 'font:700 12px/1.35 system-ui;color:#fd5;margin-bottom:8px';
      d.appendChild(av);
    }

    function cerrarAviso() { d.style.display = 'none'; }

    if (!bloqueo) {
      var si = document.createElement('button');
      si.textContent = 'Aceptar y entrar';
      si.style.cssText = 'width:100%;padding:12px;border-radius:10px;border:1px solid #3a4a66;background:#2c7a3f;color:#fff;font:800 14px system-ui;cursor:pointer';
      si.onclick = function () {
        limpiaMiBuzon();
        try { sessionStorage.setItem(SS, o.sala); } catch (e) {}
        location.href = enlace(o.sala);
      };
      d.appendChild(si);
    }
    var no = document.createElement('button');
    no.textContent = bloqueo ? 'Cerrar' : 'Rechazar';
    no.style.cssText = 'width:100%;padding:12px;margin-top:8px;border-radius:10px;border:1px solid #3a4a66;background:#1b2637;color:#fff;font:800 14px system-ui;cursor:pointer';
    no.onclick = function () { limpiaMiBuzon(); cerrarAviso(); };
    d.appendChild(no);
    d.style.display = 'block';
  }

  // ---------- panel ----------
  function pintaPanel() {
    var d = document.getElementById('mcSalaPanel');
    if (!d) return;
    var c = d.querySelector('.mcSalaCaja');
    if (!c) return;
    c.innerHTML = '';
    var h = document.createElement('div');
    h.textContent = 'Sala privada';
    h.style.cssText = 'font:800 15px system-ui;margin-bottom:6px';
    c.appendChild(h);

    var privada = !!codigo;
    var sub = document.createElement('div');
    sub.textContent = privada
      ? 'Estas en una sala privada. Solo se ven los que tengan este enlace.'
      : 'Estas en el modo publico: te ve todo el que este en este mundo.';
    sub.style.cssText = 'font:700 11.5px/1.35 system-ui;color:#9fb4d0;margin-bottom:8px';
    c.appendChild(sub);

    var quien = document.createElement('div');
    quien.textContent = 'Aqui dentro ahora: ' + cuantos();
    quien.style.cssText = 'font:800 11px system-ui;color:#8f8;margin-bottom:8px';
    c.appendChild(quien);

    if (privada) {
      var cod = document.createElement('div');
      cod.textContent = 'CODIGO ' + codigo;
      cod.style.cssText = 'font:800 20px/1.1 system-ui;letter-spacing:2px;color:#9fe0a8;margin:2px 0 8px';
      c.appendChild(cod);

      var inp = document.createElement('input');
      inp.readOnly = true;
      inp.value = enlace(codigo);
      inp.style.cssText = 'width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #3a4a66;' +
        'background:#0f1622;color:#fff;font:700 12px system-ui;margin-bottom:4px';
      inp.onclick = function () { try { inp.select(); } catch (e) {} };
      c.appendChild(inp);

      c.appendChild(boton('Compartir enlace (WhatsApp, etc.)', '#2b4a7a', function () { comparte(codigo); }));
      c.appendChild(boton('Copiar enlace de invitacion', '#2c7a3f', function () { copiar(enlace(codigo)); }));
      c.appendChild(boton('Publicar el codigo en el chat general', '#5a3a8a', function () { publicarEnChat(codigo); }));
      c.appendChild(boton('Invitar a un jugador de aqui', '#2b4a7a', function () { listaJugadores(); }));
      c.appendChild(boton('Salir de la sala (volver al publico)', '#7a2f2f', function () {
        try { sessionStorage.removeItem(SS); } catch (e) {}
        codigo = '';
        location.href = enlacePublico();
      }));
    } else {
      var u = ultimo();
      if (u) {
        var ult = document.createElement('div');
        ult.textContent = 'Tu ultima sala privada fue ' + u + '.';
        ult.style.cssText = 'font:700 11px system-ui;color:#fd5;margin-bottom:6px';
        c.appendChild(ult);
        c.appendChild(boton('Volver a mi sala ' + u, '#2b4a7a', function () {
          try { sessionStorage.setItem(SS, u); } catch (e) {}
          location.href = enlace(u);
        }));
      }
      c.appendChild(boton('Crear sala privada nueva', '#2c7a3f', function () {
        var n = nuevoCodigo();
        guardaUltimo(n);
        codigo = n;
        try { sessionStorage.setItem(SS, n); } catch (e) {}
        pintaPanel();
        avisa('Sala ' + n + ' creada. Copia el enlace y mandaselo a quien quieras. Entra tu con "Entrar a mi sala".');
      }));
      c.appendChild(boton('Entrar a mi sala ahora', '#2c7a3f', function () {
        var u2 = ultimo();
        if (!u2) { avisa('Primero crea una sala.'); return; }
        try { sessionStorage.setItem(SS, u2); } catch (e) {}
        location.href = enlace(u2);
      }));
      if (u) {
        c.appendChild(boton('Copiar el enlace de ' + u, '#2b4a7a', function () { copiar(enlace(u)); }));
      }
    }

    c.appendChild(boton('Cerrar', '#1b2637', cierraPanel));
  }

  function abrePanel() {
    var d = document.getElementById('mcSalaPanel');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcSalaPanel';
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483004;display:flex;align-items:center;' +
        'justify-content:center;background:rgba(0,0,0,.55);padding:12px';
      var c = document.createElement('div');
      c.className = 'mcSalaCaja';
      c.style.cssText = 'width:min(92vw,360px);max-height:86vh;overflow:auto;background:#0d1420;' +
        'border:1px solid #2c3a52;border-radius:14px;padding:14px;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.6)';
      d.appendChild(c);
      d.addEventListener('pointerdown', function (e) { if (e.target === d) cierraPanel(); }, true);
      document.body.appendChild(d);
    }
    pintaPanel();
    d.style.display = 'flex';
  }
  function cierraPanel() {
    var d = document.getElementById('mcSalaPanel');
    if (d) d.style.display = 'none';
  }

  // ---------- boton en la pantalla ----------
  function pintaBoton() {
    if (document.getElementById('mcSalaBtn')) return;
    if (!document.body) return;
    var b = document.createElement('button');
    b.id = 'mcSalaBtn';
    b.setAttribute('aria-label', 'Sala privada');
    b.textContent = codigo ? ('SALA ' + codigo) : 'SALA PUBLICA';
    b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);' +
      'top:calc(max(4px,env(safe-area-inset-top)) + 26px);z-index:58;' +
      'background:' + (codigo ? 'rgba(20,60,35,.85)' : 'rgba(10,16,26,.82)') + ';' +
      'border:1px solid ' + (codigo ? '#2c7a3f' : '#2c3a52') + ';border-radius:10px;padding:4px 9px;' +
      'color:' + (codigo ? '#9fe0a8' : '#cfe0f5') + ';font:800 10px system-ui;cursor:pointer;' +
      'pointer-events:auto;touch-action:manipulation;white-space:nowrap';
    b.onclick = function (e) { if (e) e.stopPropagation(); abrePanel(); };
    document.body.appendChild(b);
  }

  // el boton se repone si algo lo quita (el lobby y el motor reescriben el DOM)
  setInterval(function () {
    pintaBoton();
    var b = document.getElementById('mcSalaBtn');
    if (b) {
      var txt = codigo ? ('SALA ' + codigo) : 'SALA PUBLICA';
      if (b.textContent !== txt) b.textContent = txt;
    }
  }, 1200);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pintaBoton);
  else pintaBoton();

  window.__mcSalaPrivada = { recibirInvitacion: recibirInvitacion, invitar: invitar, jugadores: jugadores };

  window.__mcSalaPrivadaEstado = function () {
    return { modo: codigo ? 'privada' : 'publica', codigo: codigo, mundo: mundo(), enlace: codigo ? enlace(codigo) : enlacePublico(), dentro: cuantos() };
  };
})();
