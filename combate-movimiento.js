/*!
 * combate.js - Mundo Cubos  (modulo aparte, no toca index.html)
 *
 * 1) MOVIMIENTO DE LOS BOTS: paso de persona, sin teletransportes, con paradas
 *    (camina, se detiene, mira, vuelve a arrancar) y separacion entre bots.
 * Version de movimiento: los bots caminan a paso de persona (sin carreras raras
 * ni teletransportes), se paran, miran y siguen, y hablan por el chat del juego.
 * NO trae el ataque entre jugadores (esa parte se entrega despues, ya probada).
 *
 * Todo se hace desde fuera con el puente `window.__w` que ya trae el juego,
 * un cliente MQTT propio para el chat del juego, y el DOM.
 *
 *   CUBOS_COMBATE.montar()  -> estado
 *   CUBOS_COMBATE.ajustes   -> perillas
 */
(function () {
  'use strict';

  var VERSION = 'mov3';
  var ajustes = {
    pasoMax: 4.9,          // lo que se le permite avanzar en un cuadro (jugador corriendo)
    saltoMax: 0.9,         // tolerancia por cuadro antes de considerarlo salto
    velocidadCaminar: 3.44,// la del jugador humano, medida en el juego
    velocidadCorrer: 4.87,
    teleSaltoMin: 12,      // segundos entre dos recolocaciones no forzadas
    separacion: 1.35,      // distancia minima entre bots
    pausaMin: 0.9, pausaMax: 2.2,
    botsChat: true
  };

  var PREFIJO = 'mundocubos-sam675805-v3';

  function B() { return window.__w || null; }
  function t() { return performance.now(); }
  function num(v, d) { return (typeof v === 'number' && isFinite(v)) ? v : d; }

  // ---------------------------------------------------------------- escenario
  function prefijo() {
    var w = B();
    return PREFIJO + ((w && w.WORLD && w.WORLD !== 'principal') ? '-' + w.WORLD : '');
  }

  // medidas del mundo a partir del indice que expone el juego
  var M = { sx: 0, sy: 0, sz: 0 };
  function medirMundo() {
    var w = B(); if (!w || !w.idx) return;
    try {
      // idx = x + sx*z + sx*sz*y  (o el mismo patron con y y z cambiados)
      var i0 = w.idx(0, 0, 0), ix = w.idx(1, 0, 0), iy = w.idx(0, 1, 0), iz = w.idx(0, 0, 1);
      var dx = Math.abs(ix - i0), dy = Math.abs(iy - i0), dz = Math.abs(iz - i0);
      if (dx === 1 && dz > 1 && dy >= dz && dy % dz === 0) { M.sx = dz; M.sz = dy / dz; }
      else if (dx === 1 && dy > 1 && dz >= dy && dz % dy === 0) { M.sx = dy; M.sz = dz / dy; }
      else { M.sx = 320; M.sz = 320; }
      M.sy = 96;
    } catch (e) { M.sx = 320; M.sz = 320; M.sy = 96; }
  }

  function get(x, y, z) { var w = B(); try { return w.get(x, y, z); } catch (e) { return 0; } }
  function setBlock(x, y, z, v) { var w = B(); try { w.setBlock(x, y, z, v); } catch (e) {} }
  // columna mas alta de un sitio, con cache de 4 s (recorrer 96 bloques por
  // columna es caro y el mundo casi nunca cambia)
  var alturas = {};
  function topAt(x, z) {
    var xi = Math.floor(x), zi = Math.floor(z);
    var k = xi + ',' + zi, ahora = t(), e = alturas[k];
    if (e && ahora - e.cuando < 4000) return e.y < 0 ? null : { y: e.y, t: e.t };
    var y = null, v = 0;
    for (var yy = M.sy - 1; yy >= 0; yy--) { v = get(xi, yy, zi); if (v !== 0) { y = yy; break; } }
    alturas[k] = { y: y === null ? -1 : y, t: v, cuando: ahora };
    return y === null ? null : { y: y, t: v };
  }
  function enConstruccion(x, y, z) {
    var w = B(); var L = (w && w.builtList) || [];
    for (var i = 0; i < L.length; i++) {
      var e = L[i];
      if (x >= e.x0 - 1 && x <= e.x0 + e.w && z >= e.z0 - 1 && z <= e.z0 + e.d && y >= e.hb) return true;
    }
    return false;
  }
  function solido(x, y, z, r) { var w = B(); try { return w.solidBox(x, y, z, r || 0.45); } catch (e) { return false; } }

  // ---------------------------------------------------------------- MQTT propio
  var cli = null;
  function conectar() {
    if (cli || typeof mqtt === 'undefined') return;
    try {
      cli = mqtt.connect('wss://broker.hivemq.com:8884/mqtt', { clientId: 'mcc_' + Math.random().toString(36).slice(2, 10), reconnectPeriod: 3000, clean: true });
      cli.on('connect', function () {});
    } catch (e) { cli = null; }
  }
  function pub(topic, txt, retener) {
    if (!cli) return false;
    try { cli.publish(topic, txt, { qos: 0, retain: !!retener }); return true; } catch (e) { return false; }
  }

  // ---------------------------------------------------------------- chat
  function cajaChat() {
    if (window.__mccChat && document.body.contains(window.__mccChat)) return window.__mccChat;
    var hijos = [].slice.call(document.body.children);
    for (var i = 0; i < hijos.length; i++) {
      var d = hijos[i];
      if (d.tagName === 'DIV' && d.style && d.style.flexDirection === 'column' && d.style.maxWidth === '64%') { window.__mccChat = d; return d; }
    }
    return null;
  }
  var misFilas = [];
  function fila(nombre, texto, color) {
    var caja = cajaChat(); if (!caja) return;
    var d = document.createElement('div');
    d.style.cssText = 'background:rgba(0,0,0,.55);color:#fff;font:600 13px sans-serif;padding:4px 8px;border-radius:8px;text-shadow:1px 1px 0 #000;word-break:break-word';
    var s = document.createElement('span'); s.style.color = color || '#fd5'; s.textContent = nombre + ':';
    d.appendChild(s); d.appendChild(document.createTextNode(String(texto).slice(0, 140)));
    caja.appendChild(d);
    misFilas.push(d);
    if (misFilas.length > 4) { var v = misFilas.shift(); v.remove(); }
    setTimeout(function () { d.style.transition = 'opacity 1s'; d.style.opacity = '0'; setTimeout(function () { d.remove(); }, 1100); }, 9000);
  }

  var ultimaVoz = 0;
  function decirBot(b, texto) {
    if (!ajustes.botsChat || !texto) return;
    if (t() - ultimaVoz < 5000) return;
    ultimaVoz = t();
    // el mensaje va por el canal del chat del juego: el propio juego lo muestra
    var enviado = false;
    try { enviado = pub(prefijo() + '/ch', JSON.stringify({ i: b.id, n: b.name, t: String(texto).slice(0, 140) }), false); } catch (e) {}
    if (!enviado) fila(b.name, texto);   // sin red: al menos se ve aqui
  }

  // ============================================================== BOTS
  // El juego mueve al bot hacia el punto del trabajo que le pongo. Yo decido
  // adonde va, cuando se para, y le pongo un candado para que no salte nunca.
  var est = {};    // id -> {x,z,yaw,ultimo,modo,hasta,destino}
  var ultimoCuadro = 0;

  var FRASES = ['Voy a dar una vuelta.', 'Aquí me quedo un rato.', 'Voy a ver qué hay más allá.',
    'Ya vuelvo, estoy mirando el horizonte.', 'Buen día para caminar.', 'Voy hacia la aldea.',
    '¿Alguien viene conmigo?', 'Estoy juntando piedra.', 'Qué tranquilidad por aquí.'];

  // punto donde un bot puede estar de pie: suelo firme, sin agua, con aire arriba
  function puntoLibre(x, z) {
    var xi = Math.floor(x), zi = Math.floor(z);
    if (xi < 4 || zi < 4 || xi >= M.sx - 5 || zi >= M.sz - 5) return null;
    var tp = topAt(xi, zi);
    if (!tp || tp.y < 2) return null;
    if (tp.t === 10 || tp.t === 9) return null;                 // agua, lana no
    if (tp.t === 11 || tp.t === 15 || tp.t === 30 || tp.t === 31) return null; // nada de pararse sobre lo construido
    var y = tp.y + 1;
    if (get(xi, y, zi) !== 0 || get(xi, y + 1, zi) !== 0) return null;
    if (enConstruccion(xi, y, zi)) return null;
    return { x: x, z: z, y: y };
  }

  // se puede ir caminando en linea recta sin toparse con una pared ni con agua,
  // y sin tener que trepar mas de un bloque de golpe (un jugador no puede)
  function caminoLibre(desde, hasta) {
    var d = Math.hypot(hasta.x - desde.x, hasta.z - desde.z);
    var n = Math.max(1, Math.ceil(d));
    var previo = null;
    for (var i = 1; i <= n; i++) {
      var f = i / n;
      var xi = Math.floor(desde.x + (hasta.x - desde.x) * f), zi = Math.floor(desde.z + (hasta.z - desde.z) * f);
      var tp = topAt(xi, zi);
      if (!tp) return false;
      if (tp.t === 10 || tp.t === 9) return false;
      var y = tp.y + 1;
      if (get(xi, y, zi) !== 0) return false;
      if (previo !== null && y - previo > 1) return false;      // pared de dos bloques: no se puede subir
      previo = y;
    }
    return true;
  }

  // Sitio nuevo al que ir. Se busca alrededor del propio bot (asi no se
  // amontonan todos encima del jugador) y solo si se alejo mucho se mira
  // cerca del jugador. Si no hay ningun sitio bueno devuelve null: el bot se
  // queda quieto y lo reintenta, en vez de caminar al sitio del jugador.
  function nuevoDestino(b, me) {
    var cands = [], k, ang, r;
    for (k = 0; k < 14; k++) {
      ang = Math.random() * 6.283; r = 3 + Math.random() * 10;
      cands.push({ x: b.x + Math.cos(ang) * r, z: b.z + Math.sin(ang) * r });
    }
    if (Math.hypot(b.x - me.x, b.z - me.z) > 22) {
      for (k = 0; k < 6; k++) {
        ang = Math.random() * 6.283; r = 5 + Math.random() * 7;
        cands.unshift({ x: me.x + Math.cos(ang) * r, z: me.z + Math.sin(ang) * r });
      }
    }
    var respaldo = null;
    for (k = 0; k < cands.length; k++) {
      var x = Math.max(4, Math.min(M.sx - 5, cands[k].x));
      var z = Math.max(4, Math.min(M.sz - 5, cands[k].z));
      var p = puntoLibre(x, z);
      if (!p) continue;
      if (Math.abs(p.y - num(b.y, p.y)) > 2) continue;            // no puede trepar dos bloques
      if (Math.hypot(p.x - b.x, p.z - b.z) < 2.5) continue;     // que no sea el mismo sitio
      if (caminoLibre(b, p)) return p;
      if (!respaldo) respaldo = p;
    }
    return respaldo;
  }

  // sitio libre cerca del jugador, para recolocar a un bot que se quedo sin salida
  // (por ejemplo encima de un tejado, donde no encuentra donde pararse)
  function rescate(b, me) {
    for (var r = 4; r <= 16; r += 2) {
      for (var k = 0; k < 12; k++) {
        var a = (k / 12) * 6.283 + Math.random();
        var p = puntoLibre(me.x + Math.cos(a) * r, me.z + Math.sin(a) * r);
        if (p && Math.abs(p.y - num(me.y, p.y)) < 4) return p;
      }
    }
    return null;
  }

  function dirigirBot(b, dt) {
    var w = B(), me = w.me, ahora = t();
    var s = est[b.id] || (est[b.id] = { x: b.x, z: b.z, yaw: b.yaw, ultimo: ahora, modo: 'parar', hasta: ahora + 800, destino: null });

    // --- candado: nada de saltos. Si el juego lo recoloco lejos, lo traigo de vuelta
    var dx = b.x - s.x, dz = b.z - s.z, d = Math.hypot(dx, dz);
    var tope = Math.max(ajustes.saltoMax, ajustes.pasoMax * dt * 2.2);
    if (d > tope) {
      // un bot puede teletransportarse como cualquier jugador, pero no cada rato delante de ti
      var atrapado = solido(s.x, num(s.y, b.y) + 0.1, s.z, 0.45);
      var ultimo = num(s.ultimoSalto, -1e9);
      s.saltos = (s.saltos || 0) + 1;
      if (atrapado || (ahora - ultimo) > ajustes.teleSaltoMin * 1000) {
        s.ultimoSalto = ahora;
        s.permitidos = (s.permitidos || 0) + 1;
      } else {
        var f = tope / d;
        b.x = s.x + dx * f; b.z = s.z + dz * f;
        s.frenados = (s.frenados || 0) + 1;
      }
    }

    // --- que no quede dentro de un bloque (eso hace que el juego lo teletransporte)
    if (solido(b.x, b.y + 0.1, b.z, 0.45)) {
      b.y = b.y + 0.55;
      if (solido(b.x, b.y + 0.1, b.z, 0.45)) {
        var libres = [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]];
        for (var i = 0; i < libres.length; i++) {
          if (!solido(b.x + libres[i][0], b.y, b.z + libres[i][1], 0.45)) { b.x += libres[i][0]; b.z += libres[i][1]; break; }
        }
      }
    }

    // --- si se aleja demasiado, vuelve caminando (el juego teletransporta a los 42)
    var distMe = Math.hypot(b.x - me.x, b.z - me.z);
    if (distMe > 30 && s.modo !== 'volver') { s.modo = 'volver'; s.hasta = ahora + 20000; }

    // --- separacion: dos bots no se enciman
    for (var j = 0; j < w.bots.length; j++) {
      var q = w.bots[j];
      if (q === b || q.caido) continue;
      var dq = Math.hypot(q.x - b.x, q.z - b.z);
      if (dq < ajustes.separacion) {
        var ux = (b.x - q.x) || 0.1, uz = (b.z - q.z) || 0.1, l = Math.hypot(ux, uz) || 1;
        if (String(b.id) > String(q.id)) {           // uno solo cede: el de id mayor
          b.x += (ux / l) * 0.35 * dt * 12;
          b.z += (uz / l) * 0.35 * dt * 12;
        }
      }
    }

    // --- si se quedo trabado (empuja contra algo y no avanza), otro destino
    if (s.modo === 'andar' && s.destino) {
      var avance = Math.hypot(b.x - num(s.px, b.x), b.z - num(s.pz, b.z));
      s.quieto = (avance < 0.005 && s.modo === 'andar' && !s.corre) ? num(s.quieto, 0) + dt : 0;
      if (s.quieto > 2.5) {
        s.quieto = 0; s.modo = 'parar'; s.hasta = ahora + 900 + Math.random() * 900;
        s.destino = null; b.job = null;
        s.trabados = (s.trabados || 0) + 1;
      }
    }
    s.px = b.x; s.pz = b.z;

    // --- decidir: andar / parar
    if (s.modo === 'volver') {
      var a2 = Math.atan2(me.x - b.x, me.z - b.z);
      b.job = { type: 'follow', x: me.x + Math.cos(a2) * -3, z: me.z + Math.sin(a2) * -3, until: ahora + 8000, porque: 'volver con el grupo' };
      if (distMe < 12) { s.modo = 'parar'; s.hasta = ahora + 900; }
    } else if (s.modo === 'andar') {
      if (!s.destino || ahora > s.hasta) { s.modo = 'parar'; s.hasta = ahora + ajustes.pausaMin * 1000 + Math.random() * (ajustes.pausaMax - ajustes.pausaMin) * 1000; b.job = null; }
      else {
        var vx = s.destino.x - b.x, vz = s.destino.z - b.z, vl = Math.hypot(vx, vz);
        if (vl < 0.8) { s.modo = 'parar'; s.hasta = ahora + ajustes.pausaMin * 1000 + Math.random() * (ajustes.pausaMax - ajustes.pausaMin) * 1000; b.job = null; }
        else {
          s.corre = vl > 9;                                  // lejos: corre; cerca: camina
          var vel = s.corre ? ajustes.velocidadCorrer : ajustes.velocidadCaminar;
          var paso = vel * Math.min(dt, 0.06);               // si un cuadro se atrasa, no pega un salto visible
          var nx = b.x + vx / vl * paso, nz = b.z + vz / vl * paso;
          var libre = !solido(nx, b.y + 0.1, nz, 0.45) && !solido(nx, b.y + 1.1, nz, 0.45);
          if (!libre && !solido(nx, b.y + 1.15, nz, 0.45) && !solido(nx, b.y + 2.15, nz, 0.45)) {
            b.y += 1.02; libre = true;              // sube el escalon, igual que el jugador
          }
          if (libre) {
            b.x = nx; b.z = nz; b.ph += paso * 2.2; b.yaw = Math.atan2(vx, vz); s.bloqueos = 0;
            // si quedo metido en un bloque, sale hacia arriba antes de que el juego lo rescate
            if (solido(b.x, b.y + 0.1, b.z, 0.45)) b.y += 1.02;
          }
          else {
            s.bloqueos = (s.bloqueos || 0) + 1;
            // primero intenta rodear: un paso de lado
            var sx2 = -vz / vl, sz2 = vx / vl;
            var lx = b.x + sx2 * paso, lz = b.z + sz2 * paso;
            if (!solido(lx, b.y + 0.1, lz, 0.45) && !solido(lx, b.y + 1.1, lz, 0.45)) {
              b.x = lx; b.z = lz; b.yaw = Math.atan2(vx, vz); b.ph += paso * 2.2;
            }
            // si sigue sin poder, suelta ese destino y busca otro
            if (s.bloqueos > 12) {
              s.bloqueos = 0; s.modo = 'parar'; s.destino = null; b.job = null;
              s.hasta = ahora + 800 + Math.random() * 900;
              s.trabados = (s.trabados || 0) + 1;
            }
          }
          // el trabajo se queda en el propio sitio: asi el motor del juego no lo mueve por su cuenta
          b.job = { type: 'mirar', x: b.x, z: b.z, until: ahora + 400, porque: 'andando' };
        }
      }
    } else {
      if (!isFinite(s.hasta) || s.hasta - ahora > 4000) s.hasta = ahora + 800;
      b.job = { type: 'mirar', x: b.x, z: b.z, until: ahora + 5000, porque: 'parado mirando' };
      b.yaw = num(b.yaw, 0) + 0.35 * dt;                 // gira despacio, mirando alrededor
      if (ahora > s.hasta) {
        var nd = nuevoDestino(b, me);
        if (nd) {
          s.destino = nd; s.modo = 'andar'; s.bloqueos = 0; s.sinSitio = 0;
          s.hasta = ahora + 5000 + Math.random() * 4000;
          if (Math.random() < 0.3) decirBot(b, FRASES[(Math.random() * FRASES.length) | 0]);
        } else {
          s.sinSitio = (s.sinSitio || 0) + 1;
          s.hasta = ahora + 900 + Math.random() * 1100;     // no hay sitio: espera y reintenta
          if (s.sinSitio >= 3) {
            s.sinSitio = 0;
            var rf = rescate(b, me);
            if (rf) {
              b.x = rf.x; b.z = rf.z; b.y = rf.y;
              s.x = b.x; s.z = b.z; s.y = b.y;
              s.ultimoSalto = ahora; s.permitidos = (s.permitidos || 0) + 1;
            }
          }
        }
      }
    }

    // --- si el juego le cambio el trabajo por su cuenta, lo devuelvo al mio
    if (!b.job || (b.job.type !== 'follow' && b.job.type !== 'mirar')) {
      b.job = s.modo === 'andar' && s.destino
        ? { type: 'follow', x: s.destino.x, z: s.destino.z, until: ahora + 1200, porque: 'pasear' }
        : { type: 'mirar', x: b.x, z: b.z, until: ahora + 5000, porque: 'parado mirando' };
    }

    s.x = b.x; s.z = b.z; s.yaw = b.yaw; s.ultimo = ahora;
  }

  function latidoBots(dt) {
    var w = B(); if (!w || !w.bots) return;
    if (!w.amHost || !w.amHost()) return;
    for (var i = 0; i < w.bots.length; i++) {
      var b = w.bots[i];
      if (!b || b.caido) continue;
      try { dirigirBot(b, dt); } catch (e) {}
    }
  }

  // ============================================================== montaje
  var montado = false, cuadro = 0, previo = 0, ultimoLatido = 0;

  function listo() {
    var w = B();
    return !!(w && w.me && w.bots && w.peers && document.getElementById('zone') && typeof THREE !== 'undefined');
  }

  function paso() {
    var ahora = t();
    var dt = Math.min(0.25, (ahora - previo) / 1000) || 0.016;
    previo = ahora; cuadro++; ultimoLatido = ahora;
    if (!montado) return;
    try { latidoBots(dt); } catch (e) {}
  }

  function bucle() {
    requestAnimationFrame(bucle);
    paso();
  }

  function montar() {
    if (montado) return estado();
    if (!listo()) return { ok: false, motivo: 'el juego aun no esta listo' };
    medirMundo();
    conectar();
    montado = true;
    if (!window.__mccBucle) {
      window.__mccBucle = 1;
      requestAnimationFrame(bucle);
      setInterval(function () { if (t() - ultimoLatido > 90) paso(); }, 60);
    }
    return estado();
  }

  function estado() {
    var w = B(), out = { version: VERSION, montado: montado, latidos: cuadro, ajustes: ajustes, bots: [], jugadores: [] };
    if (!w) return out;
    try { out.jugador = { x: +w.me.x.toFixed(2), y: +w.me.y.toFixed(2), z: +w.me.z.toFixed(2) }; } catch (e) {}
    try {
      out.bots = w.bots.map(function (b) {
        var s = est[b.id] || {};
        return {
          nombre: b.name, x: +b.x.toFixed(2), y: +b.y.toFixed(2), z: +b.z.toFixed(2),
          modo: s.modo || null, trabajo: b.job ? b.job.type : null,
          destino: s.destino ? [+s.destino.x.toFixed(1), +s.destino.z.toFixed(1)] : null,
          trabados: s.trabados || 0, bloqueos: s.bloqueos || 0,
          saltos_frenados: s.saltos || 0, hp: Math.round(num(b.hp, 20)), caido: !!b.caido
        };
      });
    } catch (e) {}
    try {
      w.peers.forEach(function (p, id) { if (p && p.name) out.jugadores.push({ nombre: p.name, hp: Math.round(num(p.hp, 20)), caido: !!p.caido }); });
    } catch (e) {}
    return out;
  }

  window.CUBOS_COMBATE = { version: VERSION, ajustes: ajustes, montar: montar, estado: estado };

  (function auto() {
    var n = 0;
    var it = setInterval(function () {
      n++;
      if (listo()) { clearInterval(it); try { montar(); } catch (e) {} }
      else if (n > 240) clearInterval(it);
    }, 500);
  })();
})();
