/* combate-hud.js — cuadro de controles estilo Fortnite movil, en vertical.
   Solo dibuja y mueve botones: cada boton empuja el boton real del juego,
   asi que ninguna funcion cambia ni se reescribe. */
(function () {
  'use strict';
  var MUNDO = (function () {
    try { return (new URLSearchParams(location.search).get('w') || 'principal').toLowerCase(); }
    catch (e) { return 'principal'; }
  })();
  if (MUNDO !== 'fortnite') return;

  var ICONO = {
    emotes: '<circle cx="12" cy="12" r="9" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="9" cy="10" r="1.3" fill="#fff"/><circle cx="15" cy="10" r="1.3" fill="#fff"/><path d="M8 14c1.2 1.8 2.7 2.6 4 2.6s2.8-.8 4-2.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    spray: '<rect x="8" y="8" width="7" height="12" rx="1.6" fill="none" stroke="#fff" stroke-width="1.7"/><path d="M11.5 8V6h3" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="17.5" cy="6.5" r="1" fill="#fff"/><circle cx="19.5" cy="9.5" r=".9" fill="#fff"/><circle cx="17.8" cy="12" r=".8" fill="#fff"/>',
    apuntar: '<circle cx="12" cy="12" r="6.2" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M12 2.6v3.4M12 18v3.4M2.6 12H6M18 12h3.4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="1.4" fill="#fff"/>',
    correr: '<circle cx="15.5" cy="5.6" r="2" fill="#fff"/><path d="M13.4 9.2l-3 2.2 1.4 3.1-2.6 4.1" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.4 9.2l3.4 1.6 2.2-1.4" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/><path d="M6 9.6h3.2M4.4 12.6h3" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".85"/>',
    agachar: '<circle cx="12" cy="5.4" r="2.1" fill="#fff"/><path d="M12 8v4.4l-3.6 3.2M12 12.4l3.8 3.2" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.6 19.4h8.8" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
    saltar: '<path d="M12 19V5.6" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><path d="M6.8 10.4L12 5l5.2 5.4" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    pin: '<path d="M12 21s6-5.6 6-10.2A6 6 0 006 10.8C6 15.4 12 21 12 21z" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="10.6" r="2.1" fill="#fff"/>',
    auto: '<text x="12" y="15.6" text-anchor="middle" font-family="system-ui,sans-serif" font-size="8.4" font-weight="800" fill="#fff">AUTO</text>',
    mochila: '<rect x="6.6" y="7.4" width="10.8" height="12" rx="2.4" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M9.4 7.4V6a2.6 2.6 0 015.2 0v1.4" fill="none" stroke="#fff" stroke-width="1.7"/><path d="M9 13h6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    arma: '<path d="M4.6 10.4h11.2l1.6 2.4h2v2.6h-3.2l-1.4-1.4H9.2v3.4H6.8v-3.4H4.6z" fill="#fff" opacity=".95"/>',
    chat: '<path d="M4.6 6.4h14.8v9.4h-7.6l-4 3v-3H4.6z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>',
    personaje: '<circle cx="12" cy="7.4" r="2.7" fill="#fff"/><path d="M6.6 20c0-3.4 2.4-5.6 5.4-5.6s5.4 2.2 5.4 5.6" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>',
    menu: '<path d="M5 7.6h14M5 12h14M5 16.4h14" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/>'
  };

  /* posiciones de la foto de Sam, en % del ancho y del alto; tamano en px */
  var BOTONES = [
    { id: 'emotes',  x: 65.5, y: 36.0, s: 24, accion: null, nota: 'sin accion: emotes no existe' },
    { id: 'spray',   x: 73.5, y: 36.0, s: 24, accion: null, nota: 'sin accion: spray no existe' },
    { id: 'apuntar', x: 80.5, y: 37.0, s: 26, accion: 'fntDisparo', nota: 'dispara' },
    { id: 'correr',  x: 87.5, y: 45.0, s: 24, accion: null, nota: 'sin accion: correr no existe' },
    { id: 'agachar', x: 94.5, y: 56.0, s: 24, accion: 'fntAgachar', nota: 'agacharse' },
    { id: 'saltar',  x: 90.0, y: 78.0, s: 29, accion: 'bJump', nota: 'salta' },
    { id: 'pin',     x: 77.0, y: 23.7, s: 30, accion: 'mm', nota: 'abre el mapa para marcar' },
    { id: 'auto',    x: 87.0, y: 28.3, s: 30, accion: null, nota: 'sin accion: AUTO no existe' },
    { id: 'mochila', x: 40.0, y: 89.0, s: 32, accion: 'bMenuBib', nota: 'abre la biblioteca' },
    { id: 'chat',    x: 95.0, y: 4.4, s: 26, accion: 'bChat', nota: 'chat' },
    { id: 'pers',    x: 95.0, y: 12.4, s: 26, accion: 'bVistaSam', nota: 'vista' },
    { id: 'menu',    x: 95.0, y: 17.8, s: 26, accion: 'bMenu', nota: 'menu' }
  ];
  var CASILLAS = [50.0, 58.3, 66.6, 74.9, 83.2];

  var CSS = '#fntDisparo,#fntAgachar,#fntRecargar,#fntCoger,#fntTirar,#fntBar,#fntMat,.mcdr-btn,#bChat,#bVistaSam,#bMenu,#bBuild,#bMenuBib{display:none !important}' +
    /* los de siempre que no estan en la foto (dron, acciones, salir, voz) se quedan, en una tira corta a la izquierda */
    '#bDron,#bAcc,#mcSalir,#bVoice,#bPos,#bTex,#ambQ,#bJump{position:fixed !important;left:8px !important;right:auto !important;width:40px !important;height:40px !important;font-size:9px !important;z-index:9 !important}' +
    '#bPos{top:30% !important}#bTex{top:calc(30% + 46px) !important}#ambQ{top:calc(30% + 92px) !important}#bDron{top:calc(30% + 138px) !important}#bAcc{top:calc(30% + 184px) !important}#mcSalir{top:calc(30% + 230px) !important}#bVoice{top:calc(30% + 276px) !important}#bJump{display:none !important}';

  /* la tira izquierda se fija en linea con !important: el modulo reescribe sus
     propias hojas y se comia la regla de #mcSalir */
  var TIRA = [['bPos', 0], ['bTex', 46], ['ambQ', 92], ['bDron', 138], ['bAcc', 184], ['mcSalir', 230], ['bVoice', 276]];
  function fijar() {
    TIRA.forEach(function (par) {
      var el = document.getElementById(par[0]);
      if (!el) return;
      el.style.setProperty('position', 'fixed', 'important');
      el.style.setProperty('left', '8px', 'important');
      el.style.setProperty('right', 'auto', 'important');
      el.style.setProperty('top', 'calc(30% + ' + par[1] + 'px)', 'important');
      el.style.setProperty('width', '40px', 'important');
      el.style.setProperty('height', '40px', 'important');
      el.style.setProperty('font-size', '9px', 'important');
      el.style.setProperty('z-index', '9', 'important');
    });
    var j = document.getElementById('bJump');
    if (j) j.style.setProperty('display', 'none', 'important');
  }

  function pulsar(id) {
    var t = document.getElementById(id);
    if (!t) return;
    ['pointerdown', 'pointerup', 'click'].forEach(function (n) {
      try {
        var ev = (n === 'click') ? new MouseEvent('click', { bubbles: true, cancelable: true })
          : new PointerEvent(n, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch', isPrimary: true });
        t.dispatchEvent(ev);
      } catch (err) {}
    });
  }

  function svg(k, s) {
    return '<svg viewBox="0 0 24 24" width="' + Math.round(s * 0.62) + '" height="' + Math.round(s * 0.62) + '" aria-hidden="true">' + (ICONO[k] || '') + '</svg>';
  }

  function circulo(cfg) {
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'mc' + cfg.id;
    b.setAttribute('data-mc', cfg.id);
    if (!cfg.accion) b.setAttribute('data-sin-accion', '1');
    b.style.cssText = 'position:absolute;left:' + cfg.x + '%;top:' + cfg.y + '%;width:' + cfg.s + 'px;height:' + cfg.s + 'px;' +
      'transform:translate(-50%,-50%);border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(12,24,44,.55);border:1.6px solid rgba(255,255,255,.55);box-shadow:0 2px 8px rgba(0,0,0,.35);' +
      'pointer-events:auto;touch-action:manipulation;' + (cfg.accion ? '' : 'opacity:.62;');
    b.innerHTML = svg(cfg.id, cfg.s);
    if (cfg.accion) {
      b.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        pulsar(cfg.accion);
      };
    }
    return b;
  }

  function casilla(i, x) {
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'mcSlot' + (i + 1);
    b.style.cssText = 'position:absolute;left:' + x + '%;top:89.5%;width:28px;height:28px;transform:translate(-50%,-50%);' +
      'border-radius:6px;padding:0;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(12,24,44,.6);border:2px solid rgba(255,255,255,.62);pointer-events:auto;touch-action:manipulation';
    b.innerHTML = '<span style="position:absolute;top:1px;left:3px;font:800 9px system-ui;color:#fff">' + (i + 1) + '</span>' + svg('arma', 30);
    b.onclick = function (e) {
      e.preventDefault(); e.stopPropagation();
      pulsar('fntS' + i);
    };
    return b;
  }

  function montar() {
    var capa = document.getElementById('mcFnt');
    if (!capa) {
      capa = document.createElement('div');
      capa.id = 'mcFnt';
      capa.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9';
      document.body.appendChild(capa);
    }
    var st = document.getElementById('mcFntCss');
    if (!st) {
      st = document.createElement('style');
      st.id = 'mcFntCss';
    }
    if (st.textContent !== CSS) st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
    if (!document.getElementById('mcmochila')) {
      var m = circulo(BOTONES[8]);
      m.id = 'mcmochila';
      m.setAttribute('data-mc', 'mochila');
      capa.appendChild(m);
    }
    BOTONES.forEach(function (cfg, i) {
      if (i === 8) return;
      if (!document.getElementById('mc' + cfg.id)) capa.appendChild(circulo(cfg));
    });
    CASILLAS.forEach(function (x, i) {
      if (!document.getElementById('mcSlot' + (i + 1))) capa.appendChild(casilla(i, x));
    });
    /* materiales: copia del contador del modulo, sin tocarlo */
    if (!document.getElementById('mcMat')) {
      var mm = document.createElement('div');
      mm.id = 'mcMat';
      mm.style.cssText = 'position:absolute;right:6px;top:19%;transform:translateY(-50%);font:800 10px/1.25 system-ui;color:#fff;text-align:right;text-shadow:0 1px 3px #000;pointer-events:none;white-space:pre';
      capa.appendChild(mm);
    }
    var mat = document.getElementById('mcMat');
    var src = document.getElementById('fntMat');
    if (mat && src) mat.textContent = (src.textContent || '').trim();
    fijar();
  }

  function inicio() {
    var n = 0;
    var iv = setInterval(function () {
      montar();
      if (++n > 900) clearInterval(iv);
    }, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicio);
  else inicio();
})();
