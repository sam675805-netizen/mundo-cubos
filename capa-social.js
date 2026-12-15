/* Mundo Cubos - BOTONES DE VOZ DEL CHAT (microfono y altavoz por separado)
   ------------------------------------------------------------------
   Sam: en la ventana del chat el microfono y el altavoz se prenden y se apagan
   cada uno por su lado. Aqui van los dos botones, mas el del audio del equipo,
   pegados a la barra de abajo de la ventana del chat (Mensajes | Contactos).

   - MIC: enciende o apaga el microfono de verdad del juego (window.__w). Prendido
     te oyen los cercanos o, en llamada, solo con quien hablas. Apagado no te oye
     nadie. Muestra MIC ON / MIC OFF.
   - ALTAVOZ: apaga lo que llega, sin tocar el microfono. Se apoya en el gancho
     __mcVozAltavoz que el motor consulta al repartir el audio; si el motor no lo
     tiene, el boton no miente: queda apagado y lo dice.
   - EQUIPO: solo aparece con equipo formado. Enciende el audio del equipo: solo
     se oye al equipo y solo el equipo te oye, sin importar la distancia.

   No toca controles ni mundos: se engancha solo a la ventana del chat. */
(function () {
  'use strict';
  if (window.__mcCapaSocial) return;
  window.__mcCapaSocial = 1;

  var altavozApagado = false;
  try { altavozApagado = localStorage.getItem('mc_altavoz') === '0'; } catch (e) {}

  /* el motor pregunta esto antes de repartir el audio que llega */
  window.__mcVozAltavoz = function () { return altavozApagado; };

  function w() { return window.__w || null; }
  function voz() {
    try { return (window.__w && typeof window.__w.estadoVoz === 'function') ? window.__w.estadoVoz() : null; } catch (e) { return null; }
  }
  function refresca() {
    try { if (window.__w && typeof window.__w.vozRutas === 'function') window.__w.vozRutas(); } catch (e) {}
  }
  function eq() { return window.__mcEquipoSocial || null; }

  function boton(id, etiqueta, titulo) {
    var b = document.createElement('button');
    b.id = id;
    b.title = titulo || etiqueta;
    b.setAttribute('aria-label', titulo || etiqueta);
    b.style.cssText = 'flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;padding:3px 1px;border:0;background:transparent;color:#cfe0f5;font:800 8.5px system-ui;cursor:pointer;white-space:nowrap';
    b.innerHTML = etiqueta;
    return b;
  }

  function pinta() {
    var v = voz();
    var micOn = !!(v && v.mic);
    var bm = document.getElementById('mcBtnMic');
    if (bm) {
      bm.innerHTML = (micOn
        ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#7dffa8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0"/><path d="M12 18v4"/></svg>'
        : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ff8f8f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0"/><path d="M12 18v4"/><path d="M3 3l18 18"/></svg>')
        + '<span>' + (micOn ? 'MIC ON' : 'MIC OFF') + '</span>';
      bm.style.color = micOn ? '#7dffa8' : '#ff8f8f';
    }
    var ba = document.getElementById('mcBtnAlt');
    if (ba) {
      ba.innerHTML = (altavozApagado
        ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ff8f8f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h3l5 4V5L7 9H4z"/><path d="M16 8l5 8M21 8l-5 8"/></svg>'
        : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#7dffa8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h3l5 4V5L7 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/><path d="M19 6a8.5 8.5 0 010 12"/></svg>')
        + '<span>' + (altavozApagado ? 'AUDIO OFF' : 'AUDIO ON') + '</span>';
      ba.style.color = altavozApagado ? '#ff8f8f' : '#7dffa8';
    }
    var be = document.getElementById('mcBtnEq');
    if (be) {
      var on = !!(eq() && eq().audio && eq().audio());
      var hayEquipo = !!(eq() && eq().equipo && eq().equipo());
      be.style.display = hayEquipo ? 'flex' : 'none';
      be.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="' + (on ? '#7dffa8' : '#cfe0f5') + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c0-3.5 2.9-5.6 6.5-5.6s6.5 2.1 6.5 5.6"/><circle cx="17.5" cy="9" r="2.5"/></svg>'
        + '<span>' + (on ? 'EQ ON' : 'EQ OFF') + '</span>';
      be.style.color = on ? '#7dffa8' : '#cfe0f5';
    }
  }

  function engancha() {
    var nav = document.getElementById('mcNav');
    if (!nav || nav.__mcCapa) return !!nav;
    nav.__mcCapa = true;

    var bm = boton('mcBtnMic', '<span>MIC</span>', 'Micrófono');
    bm.onclick = function (e) {
      if (e) { e.stopPropagation(); }
      try {
        if (!window.__w || typeof window.__w.toggleMicBocina !== 'function') { return; }
        window.__w.toggleMicBocina();
      } catch (x) {}
      setTimeout(pinta, 260);
      setTimeout(pinta, 900);
    };

    var ba = boton('mcBtnAlt', '<span>SONIDO</span>', 'Altavoz: lo que llega');
    ba.onclick = function (e) {
      if (e) { e.stopPropagation(); }
      altavozApagado = !altavozApagado;
      try { localStorage.setItem('mc_altavoz', altavozApagado ? '0' : '1'); } catch (x) {}
      refresca();
      pinta();
    };

    var be = boton('mcBtnEq', '<span>EQ</span>', 'Audio del equipo');
    be.style.display = 'none';
    be.onclick = function (e) {
      if (e) { e.stopPropagation(); }
      var E = eq();
      if (!E) return;
      var r = E.ponAudio(!(E.audio && E.audio()));
      if (r && !r.ok) {
        try { if (window.__mcChat && window.__mcChat.aviso) window.__mcChat.aviso(r.error); } catch (x) {}
      }
      pinta();
    };

    nav.appendChild(bm);
    nav.appendChild(ba);
    nav.appendChild(be);
    pinta();
    return true;
  }

  var iv = setInterval(function () { if (engancha()) { /* sigue vivo: la ventana se repinta */ } }, 800);
  document.addEventListener('click', function () { setTimeout(engancha, 60); setTimeout(pinta, 200); }, true);
  setInterval(pinta, 1500);
  try { if (eq()) eq().alCambiar(pinta); } catch (e) {}
  setTimeout(pinta, 2500);
})();
