/* Mundo Cubos - SERVIDORES (brokers) CON RESPALDO
   ------------------------------------------------------------------
   Hasta hoy cada archivo llevaba escrita a mano la direccion del broker
   (broker.hivemq.com). Si ese broker se cae, no hay a donde ir: los clientes
   reintentan contra el mismo sitio para siempre.

   Como funciona ahora:
     - `brokers.json` (en la misma pagina) trae la lista ordenada. Todos los
       jugadores empiezan por el primero; si el primero no contesta en 9 s, se
       prueba el siguiente. La lista tiene que ser la misma para todos: por eso
       vive en un archivo y no en cada codigo.
     - Si un jugador acaba en un respaldo, se avisa en pantalla y se dice cual:
       dos jugadores en servidores distintos NO se ven (los brokers publicos no
       se hablan entre si), asi que una particion se ve, no se adivina.
     - Si no hay red o ninguno contesta, se dice claro en vez de dejarlo en
       "conectando" para siempre.
     - Si no hay lista (o solo hay un servidor), `cliente()` devuelve el cliente
       de siempre, sin capa nueva: el camino normal no cambia. */
(function () {
  if (window.MC_BROKER) return;
  'use strict';

  var PRINCIPAL = 'wss://broker.hivemq.com:8884/mqtt';
  /* cuanto se espera a cada servidor antes de pasar al siguiente. La prueba lo baja
     con window.__mcBrokerEspera para no tardar 9 s por servidor. */
  var ESPERA_MS = (window.__mcBrokerEspera || 9000);
  var LISTA = [PRINCIPAL];
  var listaFijada = false;

  function host(u) { try { return String(u).replace(/^wss?:\/\//, '').split('/')[0]; } catch (e) { return u; } }

  // ---------- el aviso en pantalla ----------
  var caja = null, tAviso = null;
  function pinta(txt, color) {
    try {
      if (!txt) { if (caja) caja.style.display = 'none'; return; }
      if (!caja) {
        caja = document.createElement('div');
        caja.id = 'mcBrokerAviso';
        caja.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:2147483007;' +
          'max-width:92vw;padding:8px 12px;border-radius:10px;border:1px solid #6b4a1a;background:rgba(60,40,10,.95);' +
          'color:#ffe9a8;font:700 12px/1.3 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.5);text-align:center';
        document.body.appendChild(caja);
      }
      caja.textContent = txt;
      caja.style.borderColor = color || '#6b4a1a';
      caja.style.display = 'block';
      clearTimeout(tAviso);
      if (color === '#1d6b3a') tAviso = setTimeout(function () { if (caja) caja.style.display = 'none'; }, 4000);
    } catch (e) {}
  }

  // ---------- la lista ----------
  function cargaLista() {
    try {
      if (!window.fetch) return;
      window.fetch('brokers.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (o) {
        if (listaFijada) return;
        var l = (o && o.web && o.web.length) ? o.web.slice() : null;
        if (!l) return;
        LISTA = l;
        listaFijada = true;
      })['catch'](function () { /* sin archivo: se queda el principal */ });
    } catch (e) {}
  }

  // ---------- el cliente ----------
  function cliente(mqtt, opts) {
    if (!mqtt || !mqtt.connect) return null;
    if (LISTA.length < 2) return mqtt.connect(LISTA[0] || PRINCIPAL, opts || {});
    return proxy(mqtt, opts || {});
  }

  function proxy(mqtt, opts) {
    var oyentes = {}, pendientes = [], cli = null, i = 0, muerto = false, api;
    api = {
      connected: false,
      url: '',
      options: opts,
      on: function (ev, f) { (oyentes[ev] = oyentes[ev] || []).push(f); return api; },
      once: function (ev, f) { var g = function () { api.off(ev, g); f.apply(api, arguments); }; return api.on(ev, g); },
      off: function (ev, f) { var a = oyentes[ev] || [], j = a.indexOf(f); if (j >= 0) a.splice(j, 1); return api; },
      removeAllListeners: function (ev) { if (ev) delete oyentes[ev]; else oyentes = {}; return api; },
      subscribe: function () { pendientes.push(['subscribe', [].slice.call(arguments)]); return api; },
      unsubscribe: function () { pendientes.push(['unsubscribe', [].slice.call(arguments)]); return api; },
      publish: function () { pendientes.push(['publish', [].slice.call(arguments)]); return api; },
      end: function () { muerto = true; try { if (cli) cli.end(true); } catch (e) {} return api; },
      isConnected: function () { return !!api.connected; }
    };
    function emite(ev, args) {
      var l = oyentes[ev] || [];
      for (var k = 0; k < l.length; k++) { try { l[k].apply(api, args || []); } catch (e) {} }
    }
    function suelta() {
      for (var k = 0; k < pendientes.length; k++) {
        var p = pendientes[k];
        try { cli[p[0]].apply(cli, p[1]); } catch (e) {}
      }
      pendientes = [];
    }
    function intenta() {
      if (muerto) return;
      if (i >= LISTA.length) {
        /* ninguno contesto: se dice y se vuelve a empezar por el principal */
        pinta(navigator.onLine === false
          ? 'Sin conexion: el telefono no tiene red. Se reintenta solo.'
          : 'Sin conexion con ningun servidor. Se reintenta solo.', '#7a2f2f');
        i = 0;
        setTimeout(intenta, 8000);
        return;
      }
      var url = LISTA[i], c = null;
      var o = {};
      for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k)) o[k] = opts[k];
      o.reconnectPeriod = 0;                 // el reintento lo manejo yo mientras pruebo
      try { c = mqtt.connect(url, o); } catch (e) { i++; return intenta(); }
      var listo = false;
      var reloj = setTimeout(function () {
        if (listo || muerto) return;
        try { c.end(true); } catch (e) {}
        i++;
        intenta();
      }, ESPERA_MS);
      c.on('connect', function () {
        if (listo || muerto) return;
        listo = true;
        clearTimeout(reloj);
        cli = c; api.connected = true; api.url = url;
        /* a partir de aqui que se reconecte a ESTE, como siempre */
        try { c.options.reconnectPeriod = (opts.reconnectPeriod === undefined ? 3000 : opts.reconnectPeriod); } catch (e) {}
        if (i > 0) {
          pinta('Servidor de respaldo: ' + host(url) + '. Si alguien no te ve, puede estar en otro servidor.', '#6b4a1a');
        } else {
          pinta('');
        }
        suelta();
        emite('connect');
      });
      c.on('message', function (t, p) { emite('message', [t, p]); });
      c.on('error', function (e) { emite('error', [e]); });
      c.on('close', function () { if (!listo) return; api.connected = false; emite('close'); });
      c.on('reconnect', function () { emite('reconnect'); });
      c.on('offline', function () { api.connected = false; emite('offline'); });
    }
    intenta();
    return api;
  }

  window.MC_BROKER = {
    principal: PRINCIPAL,
    lista: function () { return LISTA.slice(); },
    host: host,
    cliente: cliente,
    aviso: pinta
  };
  cargaLista();
  try {
    window.addEventListener('offline', function () { pinta('Sin conexion: el telefono no tiene red.', '#7a2f2f'); });
  } catch (e) {}
})();
