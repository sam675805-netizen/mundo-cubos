/* Mundo Cubos - AVISO DE LLAMADA (entrar desde el aviso de la app)
   ------------------------------------------------------------------
   La app entrega el toque de dos formas:
     - con la app cerrada: abre index.html con
       ?mc_llamada=<cid>&mc_de=<id de quien llama>&mc_mundo=<mundo>
     - con la app ya abierta: llama a window.__mcAvisoAbierto(cid, mundo)

   Lo que hace este archivo, y nada mas:
     - Lee esos parametros y abre el mundo que toca (una sola vez, sin quedarse en bucle).
     - Si la llamada TODAVIA esta sonando en esta pagina, ofrece "Entrar a la llamada",
       que usa el aceptar de siempre del motor. No toca la voz ni el WebRTC: solo llama
       a lo que ya existe.
     - Si la llamada ya no esta (el que llama se rinde a los 30 s), sale solo el aviso
       de "te llamo" y NO promete entrar: no hay nada a lo que entrar.

   Con la app cerrada nunca hay llamada viva, asi que ahi el aviso es informativo. */
(function () {
  'use strict';
  if (window.__mcAvisoLlamada) return;
  window.__mcAvisoLlamada = 1;

  var cid = '', de = '', mundo = '';
  // el arranque directo reescribe la direccion en ~1 s y se lleva los parametros,
  // asi que el <head> los guarda en sessionStorage y aqui se leen de ahi.
  try {
    var q = new URLSearchParams(location.search);
    cid = q.get('mc_llamada') || '';
    de = q.get('mc_de') || '';
    mundo = q.get('mc_mundo') || '';
  } catch (e) {}
  try {
    if (!cid) cid = sessionStorage.getItem('mc_llamada') || '';
    if (!de) de = sessionStorage.getItem('mc_llamada_de') || '';
    if (!mundo) mundo = sessionStorage.getItem('mc_llamada_mundo') || '';
  } catch (e) {}

  function nombreDe(id) {
    try {
      var p = window.__w && window.__w.peers;
      if (p && p.get) { var v = p.get(id); if (v && v.name) return v.name; }
    } catch (e) {}
    return 'Alguien';
  }
  function motor() { try { return window.__w || null; } catch (e) { return null; } }
  function voz() {
    var m = motor();
    try { return (m && m.estadoVoz) ? m.estadoVoz() : null; } catch (e) { return null; }
  }
  function vivo() {
    var v = voz();
    if (!v) return false;
    if (v.callState !== 'ringing') return false;
    if (de && v.callPeer && v.callPeer !== de) return false;
    return true;
  }

  function panel(titulo, texto, conEntrar) {
    var d = document.getElementById('mcAvisoLlamada');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcAvisoLlamada';
      d.style.cssText = 'position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:2147483008;' +
        'width:min(92vw,340px);background:#0d1420;border:1px solid #2c3a52;border-radius:14px;' +
        'padding:14px;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.7)';
      document.body.appendChild(d);
    }
    d.innerHTML = '';
    var h = document.createElement('div');
    h.textContent = titulo;
    h.style.cssText = 'font:800 15px system-ui;margin-bottom:6px';
    d.appendChild(h);
    var p = document.createElement('div');
    p.textContent = texto;
    p.style.cssText = 'font:700 12px/1.35 system-ui;color:#9fb4d0;margin-bottom:10px';
    d.appendChild(p);

    function cierra() { d.style.display = 'none'; }

    if (conEntrar) {
      var si = document.createElement('button');
      si.textContent = 'Entrar a la llamada';
      si.style.cssText = 'width:100%;padding:12px;border-radius:10px;border:1px solid #3a4a66;background:#2c7a3f;color:#fff;font:800 14px system-ui;cursor:pointer';
      si.onclick = function () {
        try { var m = motor(); if (m && m.aceptarLlamada) m.aceptarLlamada(); } catch (e) {}
        cierra();
      };
      d.appendChild(si);
    }
    var no = document.createElement('button');
    no.textContent = 'Cerrar';
    no.style.cssText = 'width:100%;padding:12px;margin-top:8px;border-radius:10px;border:1px solid #3a4a66;background:#1b2637;color:#fff;font:800 14px system-ui;cursor:pointer';
    no.onclick = cierra;
    d.appendChild(no);
    d.style.display = 'block';
  }

  function muestra(cual) {
    var quien = de ? nombreDe(de) : 'Alguien';
    if (vivo()) {
      panel(quien + ' te esta llamando', 'La llamada sigue sonando. Puedes entrar o dejarla.', true);
    } else if (cual === 'cerrada') {
      panel('Te llamo ' + quien, 'Cuando abriste la pagina, la llamada ya se habia cortado. No hay nada a lo que entrar.', false);
    } else {
      panel('Te llamo ' + quien, 'La llamada ya no esta activa.', false);
    }
  }

  // 1) si el aviso trae mundo y no es el que esta abierto, se abre ese mundo una vez
  if (cid) {
    var abrirMundo = false;
    try {
      var actual = (window.__mundoActual || localStorage.getItem('mc_world') || 'principal');
      abrirMundo = !!(mundo && mundo !== actual);
    } catch (e) {}
    if (abrirMundo) {
      try {
        if (!sessionStorage.getItem('mc_aviso_mundo')) {
          sessionStorage.setItem('mc_aviso_mundo', mundo);
          location.href = location.origin + location.pathname + '?w=' + encodeURIComponent(mundo);
          return;
        }
      } catch (e) {}
    }
  }

  // 2) el aviso, en cuanto haya mundo (o a los 12 s aunque no lo haya)
  var pintado = false;
  function intenta() {
    if (pintado || !cid) return;
    var listo = false;
    try { listo = !!(window.__w && window.__w.me); } catch (e) {}
    if (!listo && performance.now() < 12000) return;
    pintado = true;
    muestra('cerrada');
  }
  setInterval(intenta, 700);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', intenta);
  else intenta();

  // 3) la app ya estaba abierta: le avisa por aqui
  window.__mcAvisoAbierto = function (c, m) {
    if (c) cid = String(c);
    if (m) mundo = String(m);
    pintado = true;
    muestra('abierta');
  };
})();
