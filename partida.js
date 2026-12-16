/* Mundo Cubos - EMPAREJAMIENTO (estilo Free Fire) para el modo publico
   ------------------------------------------------------------------
   Lo que hace, y solo esto:
     - Un boton "BUSCAR PARTIDA" en el mundo del kart. Mira cuantos jugadores
       reales hay ahora mismo en ese mundo (la lista sale del canal del mundo,
       que ya funciona) y arranca la carrera con ellos.
     - Los lugares que sobran los llenan los karts automaticos que ya existen:
       no se crea ninguno nuevo.
     - La lista se cierra al dar la salida. El que llega con la carrera en
       marcha NO entra: espera a la siguiente ronda. Los automaticos solo se
       usan al armar la parrilla, antes de la salida.

   Como se ponen de acuerdo sin servidores: por el mismo canal de la carrera
   (mundo-mario.js expone MARIO.redPub y reparte lo que llega a recibir()).
     - Cada uno que pulsa el boton manda {t:'buscar'}.
     - El de identificador mas bajo de los que buscan manda {t:'salida'} con la
       hora de salida (4 s despues) y la lista cerrada de jugadores.
     - Cada cliente de la lista se sube al kart para que su cuenta atras de 3,2 s
       termine justo en la hora de salida: todos arrancan a la vez.
     - Al terminar, el que mando la salida publica {t:'libre'} y la lista se
       vuelve a abrir.

   No toca la carrera por dentro: usa lo que ya hay (montar, fase, karts). */
(function () {
  'use strict';
  if (window.__mcPartida) return;
  window.__mcPartida = 1;

  var CUENTA_MS = 3200;      // la cuenta atras propia del kart
  var ESPERA_MS = 4000;      // margen hasta la salida
  var JUNTA_MS = 2500;       // lo que se espera para juntar a los que buscan
  var TOPE_MS = 240000;      // si no llega "libre", la lista se reabre sola

  var buscandoDesde = 0;
  var candidatos = {};       // id -> {n, ts}
  var carrera = null;        // {host, t0, lista, hasta}
  var enCarrera = false;
  var cerradaHasta = 0;
  var ultimoAviso = 0;

  function yoId() { try { return (window.__w && window.__w.me && window.__w.me.id) || null; } catch (e) { return null; } }
  function yoNom() { try { return (window.__w && window.__w.me && window.__w.me.name) || 'Jugador'; } catch (e) { return 'Jugador'; } }
  function reales() {
    var n = 1;
    try { if (window.__w && window.__w.peers && window.__w.peers.size) n += window.__w.peers.size; } catch (e) {}
    return n;
  }
  function esPublico() { return !window.__mcSala; }
  function hayKart() { try { return !!(window.MARIO && window.MARIO.karts && window.MARIO.karts().length); } catch (e) { return false; } }
  function fase() { try { return window.MARIO ? window.MARIO.fase : ''; } catch (e) { return ''; } }
  function manda(o) { try { return window.MARIO && window.MARIO.redPub ? window.MARIO.redPub(JSON.stringify(o)) : false; } catch (e) { return false; } }

  // ---------- lo que consulta el motor antes de dejar subir al kart ----------
  function puedeMontar() {
    if (!cerradaHasta) return true;
    if (enCarrera) return true;                  // ya estoy dentro de esta carrera
    if (Date.now() < cerradaHasta) return false; // hay carrera en marcha y yo no estoy
    cerradaHasta = 0;
    return true;
  }

  // ---------- recibir ----------
  function recibir(txt) {
    var o = null;
    try { o = JSON.parse(txt); } catch (e) { return; }
    if (!o || !o.t) return;
    var mio = yoId();

    if (o.t === 'buscar') {
      if (!o.id || o.id === mio) return;
      candidatos[o.id] = { n: o.n || 'Jugador', ts: Date.now() };
      if (Date.now() - buscandoDesde > 0) pintaPanel();
      return;
    }

    if (o.t === 'salida') {
      if (!o.lista || !o.lista.length) return;
      carrera = { host: o.host, t0: o.t0, lista: o.lista, hasta: o.t0 + TOPE_MS };
      cerradaHasta = carrera.hasta;
      var dentro = o.lista.indexOf(mio) >= 0;
      enCarrera = dentro;
      if (dentro) {
        var falta = o.t0 - CUENTA_MS - Date.now();
        avisa('Te toca: la carrera sale en ' + Math.max(1, Math.round((o.t0 - Date.now()) / 1000)) + ' s.');
        setTimeout(function () {
          try { window.MARIO.montar(); } catch (e) {}
        }, Math.max(0, falta));
      } else {
        avisa('La carrera ya tiene su lista. Espera a la siguiente.');
      }
      pintaPanel();
      return;
    }

    if (o.t === 'libre') {
      carrera = null; enCarrera = false; cerradaHasta = 0;
      pintaPanel();
      return;
    }
  }

  // ---------- buscar ----------
  function buscar() {
    if (!hayKart()) { avisa('Aqui no hay carrera.'); return; }
    if (!esPublico()) { avisa('El emparejamiento es en el modo publico.'); return; }
    if (!puedeMontar()) { avisa('Hay una carrera en marcha. Espera a la siguiente.'); return; }
    var mio = yoId();
    if (!mio) { avisa('Todavia no estas dentro del mundo.'); return; }
    buscandoDesde = Date.now();
    candidatos = {};
    manda({ t: 'buscar', id: mio, n: yoNom(), ts: Date.now() });
    avisa('Buscando partida...');
    pintaPanel();
    // el de identificador mas bajo de los que buscan da la salida
    setTimeout(function () {
      if (!buscandoDesde) return;
      var ahora = Date.now();
      var ids = [mio];
      for (var k in candidatos) if (ahora - candidatos[k].ts < 8000 && k !== mio) ids.push(k);
      ids.sort();
      if (ids[0] !== mio) { buscandoDesde = 0; pintaPanel(); return; }
      var t0 = ahora + ESPERA_MS;
      carrera = { host: mio, t0: t0, lista: ids, hasta: t0 + TOPE_MS };
      cerradaHasta = carrera.hasta;
      enCarrera = true;
      manda({ t: 'salida', host: mio, t0: t0, lista: ids });
      var falta = t0 - CUENTA_MS - ahora;
      setTimeout(function () { try { window.MARIO.montar(); } catch (e) {} }, Math.max(0, falta));
      buscandoDesde = 0;
      pintaPanel();
    }, JUNTA_MS);
  }

  // ---------- fin de carrera: se reabre la lista ----------
  setInterval(function () {
    if (!carrera) return;
    var f = fase();
    if (f === 'fin' || Date.now() > carrera.hasta) {
      if (carrera.host === yoId()) manda({ t: 'libre' });
      carrera = null; enCarrera = false; cerradaHasta = 0;
      pintaPanel();
      return;
    }
    var b = document.getElementById('mcPartidaBtn');
    if (b) {
      var falta = Math.max(0, Math.round((carrera.t0 - Date.now()) / 1000));
      var txt = enCarrera ? (falta > 0 ? ('SALIDA EN ' + falta + ' S') : 'EN CARRERA') : 'CARRERA EN MARCHA';
      if (b.textContent !== txt) b.textContent = txt;
    }
  }, 700);

  // ---------- aviso ----------
  var tAviso = null;
  function avisa(txt) {
    var d = document.getElementById('mcPartidaAviso');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcPartidaAviso';
      d.style.cssText = 'position:fixed;left:50%;bottom:30%;transform:translateX(-50%);z-index:2147483005;' +
        'max-width:86vw;background:rgba(0,0,0,.9);border:1px solid #3a4a66;border-left:4px solid #4ea3ff;' +
        'color:#fff;font:700 12.5px/1.3 system-ui,sans-serif;padding:9px 13px;border-radius:12px;' +
        'box-shadow:0 4px 14px rgba(0,0,0,.6);pointer-events:none;opacity:0;transition:opacity .18s';
      document.body.appendChild(d);
    }
    d.textContent = txt;
    d.style.opacity = '1';
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { d.style.opacity = '0'; }, 4000);
  }

  // ---------- panel ----------
  function boton(txt, fondo, fn) {
    var b = document.createElement('button');
    b.textContent = txt;
    b.style.cssText = 'width:100%;padding:12px;margin-top:8px;border-radius:10px;border:1px solid #3a4a66;' +
      'background:' + fondo + ';color:#fff;font:800 14px system-ui;cursor:pointer';
    b.onclick = function (e) { if (e) e.stopPropagation(); fn(); };
    return b;
  }
  function pintaPanel() {
    var d = document.getElementById('mcPartidaPanel');
    if (!d) return;
    var c = d.querySelector('.mcPartidaCaja');
    if (!c) return;
    c.innerHTML = '';
    var h = document.createElement('div');
    h.textContent = 'Buscar partida';
    h.style.cssText = 'font:800 15px system-ui;margin-bottom:6px';
    c.appendChild(h);

    var n = reales();
    var info = document.createElement('div');
    info.textContent = 'Ahora mismo hay ' + n + ' jugador' + (n === 1 ? '' : 'es') + ' real' + (n === 1 ? '' : 'es') + ' en este mundo.';
    info.style.cssText = 'font:700 12px/1.35 system-ui;color:#9fb4d0;margin-bottom:4px';
    c.appendChild(info);

    var auto = document.createElement('div');
    auto.textContent = 'Los lugares que sobren los llenan los karts automaticos, al armar la parrilla.';
    auto.style.cssText = 'font:700 11px/1.35 system-ui;color:#7f93ad;margin-bottom:6px';
    c.appendChild(auto);

    if (carrera) {
      var est = document.createElement('div');
      var falta = Math.max(0, Math.round((carrera.t0 - Date.now()) / 1000));
      est.textContent = enCarrera
        ? ('Estas dentro. Salida en ' + falta + ' s, con ' + carrera.lista.length + ' jugador' + (carrera.lista.length === 1 ? '' : 'es') + ' real' + (carrera.lista.length === 1 ? '' : 'es') + '.')
        : 'Hay una carrera en marcha con ' + carrera.lista.length + ' jugador' + (carrera.lista.length === 1 ? '' : 'es') + '. Espera a la siguiente.';
      est.style.cssText = 'font:800 12px/1.35 system-ui;color:' + (enCarrera ? '#8f8' : '#fd5') + ';margin-bottom:6px';
      c.appendChild(est);
    } else {
      c.appendChild(boton('BUSCAR PARTIDA', '#2c7a3f', buscar));
    }
    if (!esPublico()) {
      var pr = document.createElement('div');
      pr.textContent = 'Estas en una sala privada: el emparejamiento automatico es solo del modo publico.';
      pr.style.cssText = 'font:700 11px/1.35 system-ui;color:#fd5;margin-top:8px';
      c.appendChild(pr);
    }
    c.appendChild(boton('Cerrar', '#1b2637', cierraPanel));
  }
  function abrePanel() {
    var d = document.getElementById('mcPartidaPanel');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcPartidaPanel';
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483004;display:flex;align-items:center;' +
        'justify-content:center;background:rgba(0,0,0,.55);padding:12px';
      var c = document.createElement('div');
      c.className = 'mcPartidaCaja';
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
    var d = document.getElementById('mcPartidaPanel');
    if (d) d.style.display = 'none';
  }

  // ---------- boton ----------
  function pintaBoton() {
    if (document.getElementById('mcPartidaBtn')) return;
    if (!document.body) return;
    if (!hayKart()) return;              // solo en mundos con carrera
    var b = document.createElement('button');
    b.id = 'mcPartidaBtn';
    b.setAttribute('aria-label', 'Buscar partida');
    b.textContent = 'BUSCAR PARTIDA';
    b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);' +
      'top:calc(max(4px,env(safe-area-inset-top)) + 52px);z-index:58;' +
      'background:rgba(10,16,26,.85);border:1px solid #2b6cb0;border-radius:10px;padding:4px 9px;' +
      'color:#9cc7ff;font:800 10px system-ui;cursor:pointer;pointer-events:auto;' +
      'touch-action:manipulation;white-space:nowrap';
    b.onclick = function (e) { if (e) e.stopPropagation(); abrePanel(); };
    document.body.appendChild(b);
  }
  setInterval(pintaBoton, 1500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pintaBoton);
  else pintaBoton();

  window.__mcPartida = {
    recibir: recibir,
    puedeMontar: puedeMontar,
    buscar: buscar,
    estado: function () {
      return { reales: reales(), carrera: carrera, enCarrera: enCarrera, cerradaHasta: cerradaHasta, publico: esPublico() };
    }
  };
})();
