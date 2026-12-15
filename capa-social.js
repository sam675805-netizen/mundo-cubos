/* Mundo Cubos - BOTONES DE VOZ DEL CHAT (microfono y altavoz por separado)
   ------------------------------------------------------------------
   Sam: en la ventana del chat el microfono y el altavoz se prenden y se apagan
   cada uno por su lado.

   16 dic - POR QUE ESTE ARCHIVO CAMBIO. Los botones se reescribian enteros cada
   1.5 s (y con cada toque) para pintar su estado, y la barra del chat se rehacia
   cuando llegaba un mensaje. Resultado: el control se movia y, si el dedo caia
   justo en ese cambio, el toque no llegaba a nada. Ahora:
     - los botones se crean UNA vez y no se vuelven a crear,
     - si la ventana del chat rehace su barra, los MISMOS nodos se mudan a la nueva,
     - el estado se pinta cambiando solo el texto de una etiqueta de ancho fijo y
       el color, nunca rehaciendo el boton,
     - el area tactil es el boton entero, con touch-action:manipulation.

   - MIC: enciende o apaga el microfono de verdad del juego (window.__w).
   - ALTAVOZ: apaga lo que llega, sin tocar el microfono (gancho __mcVozAltavoz).
   - EQUIPO: solo con equipo formado. Su hueco se reserva siempre, para que el
     resto de la barra no se corra cuando alguien forma equipo.
*/
(function () {
  'use strict';
  if (window.__mcCapaSocial) return;
  window.__mcCapaSocial = 1;

  var altavozApagado = false;
  try { altavozApagado = localStorage.getItem('mc_altavoz') === '0'; } catch (e) {}

  /* el motor pregunta esto antes de repartir el audio que llega */
  window.__mcVozAltavoz = function () { return altavozApagado; };

  var MIC_SVG = '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0"/><path d="M12 18v4"/>';
  var ALT_SVG = '<path d="M4 9v6h3l5 4V5L7 9H4z"/><path class="ond" d="M16.5 8.5a5 5 0 010 7"/><path class="ond" d="M19 6a8.5 8.5 0 010 12"/>';
  var EQ_SVG  = '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c0-3.5 2.9-5.6 6.5-5.6s6.5 2.1 6.5 5.6"/><circle cx="17.5" cy="9" r="2.5"/>';

  var nodos = {};      // los mismos botones, siempre
  var firma = '';      // ultimo estado pintado

  function w() { return window.__w || null; }
  function voz() {
    try { return (window.__w && typeof window.__w.estadoVoz === 'function') ? window.__w.estadoVoz() : null; } catch (e) { return null; }
  }
  function refresca() {
    try { if (window.__w && typeof window.__w.vozRutas === 'function') window.__w.vozRutas(); } catch (e) {}
  }
  function eq() { return window.__mcEquipoSocial || null; }
  function hayEquipo() { try { return !!(eq() && eq().equipo && eq().equipo()); } catch (e) { return false; } }
  function eqOn() { try { return !!(eq() && eq().audio && eq().audio()); } catch (e) { return false; } }

  function creaBoton(id, titulo, paths) {
    var b = document.createElement('button');
    b.id = id;
    b.type = 'button';
    b.title = titulo;
    b.setAttribute('aria-label', titulo);
    b.style.cssText = 'flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;' +
      'padding:3px 1px;border:0;background:transparent;color:#cfe0f5;font:800 8.5px system-ui;cursor:pointer;' +
      'white-space:nowrap;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
    b.innerHTML =
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto">' + paths +
      '<path class="tache" d="M3 3l18 18" style="display:none"/></svg>' +
      '<span class="lb" style="display:inline-block;width:46px;text-align:center;white-space:nowrap;overflow:hidden"></span>';
    return b;
  }

  function pinta(force) {
    var v = voz();
    var micOn = !!(v && v.mic);
    var enEq = hayEquipo(), onEq = eqOn();
    var sig = (micOn ? '1' : '0') + (altavozApagado ? '1' : '0') + (enEq ? '1' : '0') + (onEq ? '1' : '0');
    if (!force && sig === firma) return;
    firma = sig;

    var bm = nodos.mic;
    if (bm) {
      bm.querySelector('.lb').textContent = micOn ? 'MIC ON' : 'MIC OFF';
      bm.style.color = micOn ? '#7dffa8' : '#ff8f8f';
      bm.querySelector('.tache').style.display = micOn ? 'none' : '';
      bm.setAttribute('aria-pressed', micOn ? 'true' : 'false');
    }
    var ba = nodos.alt;
    if (ba) {
      ba.querySelector('.lb').textContent = altavozApagado ? 'AUDIO OFF' : 'AUDIO ON';
      ba.style.color = altavozApagado ? '#ff8f8f' : '#7dffa8';
      ba.querySelector('.tache').style.display = altavozApagado ? '' : 'none';
      var ondas = ba.querySelectorAll('.ond');
      for (var i = 0; i < ondas.length; i++) ondas[i].style.display = altavozApagado ? 'none' : '';
      ba.setAttribute('aria-pressed', altavozApagado ? 'false' : 'true');
    }
    var be = nodos.eq;
    if (be) {
      // el hueco se reserva siempre: visibility en vez de display, para que la barra
      // no se corra cuando alguien forma equipo
      be.style.visibility = enEq ? 'visible' : 'hidden';
      be.style.pointerEvents = enEq ? 'auto' : 'none';
      be.querySelector('.lb').textContent = onEq ? 'EQ ON' : 'EQ OFF';
      be.style.color = onEq ? '#7dffa8' : '#cfe0f5';
      be.setAttribute('aria-pressed', onEq ? 'true' : 'false');
    }
  }

  function engancha() {
    var nav = document.getElementById('mcNav');
    if (!nav) return false;

    if (!nodos.mic) {
      nodos.mic = creaBoton('mcBtnMic', 'Micrófono', MIC_SVG);
      nodos.alt = creaBoton('mcBtnAlt', 'Altavoz: lo que llega', ALT_SVG);
      nodos.eq  = creaBoton('mcBtnEq', 'Audio del equipo', EQ_SVG);
      nodos.eq.style.visibility = 'hidden';
      nodos.eq.style.pointerEvents = 'none';

      nodos.mic.onclick = function (e) {
        if (e) { e.stopPropagation(); }
        try {
          if (!window.__w || typeof window.__w.toggleMicBocina !== 'function') return;
          window.__w.toggleMicBocina();
        } catch (x) {}
        setTimeout(function () { pinta(true); }, 260);
        setTimeout(function () { pinta(true); }, 1100);
      };
      nodos.alt.onclick = function (e) {
        if (e) { e.stopPropagation(); }
        altavozApagado = !altavozApagado;
        try { localStorage.setItem('mc_altavoz', altavozApagado ? '0' : '1'); } catch (x) {}
        refresca();
        pinta(true);
      };
      nodos.eq.onclick = function (e) {
        if (e) { e.stopPropagation(); }
        var E = eq();
        if (!E) return;
        var r = E.ponAudio(!(E.audio && E.audio()));
        if (r && !r.ok) {
          try { if (window.__mcChat && window.__mcChat.aviso) window.__mcChat.aviso(r.error); } catch (x) {}
        }
        pinta(true);
      };
    }

    // si la ventana rehizo su barra, los MISMOS nodos se mudan a la nueva
    if (nav.__mcCapa !== nodos.mic) {
      nav.appendChild(nodos.mic);
      nav.appendChild(nodos.alt);
      nav.appendChild(nodos.eq);
      nav.__mcCapa = nodos.mic;
      pinta(true);
    }
    return true;
  }

  setInterval(engancha, 600);
  setInterval(function () { pinta(false); }, 900);
  document.addEventListener('click', function () { setTimeout(engancha, 40); }, true);
  try { if (eq()) eq().alCambiar(function () { pinta(true); }); } catch (e) {}
  setTimeout(function () { engancha(); pinta(true); }, 1200);
})();
