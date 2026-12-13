// Puente entre el control y el juego: stick a la izquierda, 19 botones a la derecha.
(function () {
  // Nombre publico para que el lobby enganche INICIAR sin trucos:
  // hace exactamente lo que el boton viejo del juego (clic en #nmGo).
  window.__entrarAlMundo = function () {
    try {
      if (typeof window.__startGame === 'function') {
        window.__startGame();
        try { window.__enMundo = true; window.dispatchEvent(new CustomEvent('mundo:iniciado')); } catch (e) {}
        return true;
      }
      if (typeof window.__entrarMundo === 'function') return window.__entrarMundo();
      var g = document.getElementById('nmGo');
      if (g && !g.disabled) { g.click(); return true; }
    } catch (e) {}
    return false;
  };

  if (window.__montarPad) return;
  var CLAVE = 'mundo-cubos:hud';
  function leer() { try { return localStorage.getItem(CLAVE) || 'fuera'; } catch (e) { return 'fuera'; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) {} }
  var estado = leer();
  var izq = null, der = null, boton = null, gear = null;

  var KEEP = { gl: 1, zone: 1, cross: 1, hearts: 1, bar: 1, mm: 1, dmg: 1, tip: 1, bPadHud: 1, bPadEdit: 1, padIzq: 1, padDer: 1, padMira: 1, padPanel: 1,
    mkSubir: 1, mkBajarte: 1, mkCtl: 1, mkMsg: 1, mkHud: 1,
    mcAviso: 1, mapaFFaviso: 1, mapov: 1, vozDock: 1, mcMute: 1, mcContador: 1, mcChatPanel1: 1, hudZone: 1, mapaFF: 1, mapaFFfuera: 1 };
  /* 11 dic 2026: el barrido estaba al reves. Escondia TODO lo position:fixed
     que no estuviera en una lista de excepciones, y esa lista se quedaba corta
     cada vez que alguien agregaba algo: el boton del dron, el aviso del chat,
     el mapa grande, "Subir al kart"... desaparecian a los 30 ms de crearse y
     se quedaban invisibles para siempre porque ademas marcaba cada cosa con
     __padOculto (el mismo flag que usaba para "no me lo toques").
     Ahora es LISTA BLANCA: solo se esconden estos ids, el HUD viejo que el pad
     nuevo reemplaza. Todo lo demas no se toca, y no se marca nada: si algo se
     tiene que esconder se decide en cada pasada, mirando como esta ahora. */
  var HUD_VIEJO = ['stick', 'bJump', 'bDown', 'bFly', 'bInv', 'bMic', 'bChat', 'bBuild',
    'bMenuBib', 'mcSalir', 'mcArmar', 'bDron', 'bAcc', 'bVistaSam', 'bPos', 'bTex',
    'recBtn', 'padMira', 'padPanel', 'status'];
  function limpiarHud() {
    if (!document.body.classList.contains('pad-limpio')) return;
    for (var i = 0; i < HUD_VIEJO.length; i++) {
      var e = document.getElementById(HUD_VIEJO[i]);
      if (!e || KEEP[e.id] || e.__padOculto) continue;
      /* el HUD del kart y la UI de drones nunca son HUD viejo */
      if (/^(mk|mcdr)/.test(e.id || '')) continue;
      if (getComputedStyle(e).display === 'none') continue;
      e.style.setProperty('display', 'none', 'important');
    }
  }
  /* 655 · Sam (12 dic 22:52): «en su telefono no aparece el icono de ambiente». Este
   barrido lo escondia con la pantalla limpia puesta, que es como viene de fabrica.
   El boton de ambiente ya no se esconde: es el unico para cambiar el ambiente. */
  var IDS_MUERTOS = ['bMenuBib','bChat','bVoice','bMenu','bBuild','bAcc','bDron','bTex','bPos','bVistaSam','recBtn','mcSalir','mcCtrl','bMic','bInv'];
  function reglaFija() {
    if (document.getElementById('padCss')) return;
    var st = document.createElement('style');
    st.id = 'padCss';
    st.textContent = 'body.pad-limpio #' + IDS_MUERTOS.join(',body.pad-limpio #') + '{display:none !important}';
    document.head.appendChild(st);
  }
  function vigilar() {
    if (window.__padObs) return;
    window.__padObs = new MutationObserver(function () { limpiarHud(); });
    window.__padObs.observe(document.body, { childList: true, subtree: true });
  }
  setInterval(limpiarHud, 300);

  function aplicar(v) {
    document.body.classList.toggle('pad-limpio', v === 'fuera');
    reglaFija(); vigilar();
    if (v === 'fuera') limpiarHud();
    guardar(v);
    if (boton) boton.textContent = v === 'fuera' ? '\u25a3' : '\u2630';
  }

  function botones(html, top) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = html;
    b.style.cssText = 'position:fixed;left:6px;top:calc(max(6px,env(safe-area-inset-top)) + ' + top + 'px);width:34px;height:34px;border-radius:17px;border:2px solid #fff6;background:#0007;color:#fff;font-size:16px;line-height:1;z-index:9;padding:0';
    return b;
  }

  function marco(id, css, src) {
    var f = document.createElement('iframe');
    f.id = id;
    f.src = src;
    f.setAttribute('aria-label', 'Control');
    f.style.cssText = css;
    document.body.appendChild(f);
    return f;
  }

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d) return;
    try {
      if (d.tipo === 'pad' && d.sticks && d.sticks.move) {
        var j = window.__joy;
        if (j) { j.x = d.sticks.move.x || 0; j.y = d.sticks.move.y || 0; }
      }
      if (d.tipo === 'accion') {
        var a = window.__accion;
        var k = d.accion, on = !!d.on;
        if (a) {
          if (k === 'saltar') a.salto(on);
          else if (k === 'agacharse') a.abajo(on);
          else if (k === 'disparar' && on && a.disparar) a.disparar();
          else if (k === 'picar' && on && a.picar) a.picar();
        }
      }
    } catch (err) {}
  });


  var ICO = {
    apuntar:'<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    saltar:'<path d="M12 20V5"/><path d="M6 11l6-6 6 6"/>',
    agacharse:'<path d="M12 4v15"/><path d="M6 13l6 6 6-6"/>',
    arrastrarse:'<path d="M4 8h10"/><path d="M4 14h16"/><path d="M16 5l4 3-4 3"/>',
    disparar:'<circle cx="12" cy="12" r="3"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
    picar:'<path d="M5 19L17 7"/><path d="M13 4c4 0 7 3 7 7-3-2-6-2-9 0"/>',
    construir:'<rect x="6" y="4" width="12" height="7" rx="1"/><path d="M12 11v9"/>',
    inventario:'<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V6a3 3 0 016 0v2"/>',
    recoger:'<path d="M8 20v-6l-2 2"/><path d="M8 14V7a2 2 0 014 0v7"/>',
    arma:'<path d="M6 18L18 6"/><path d="M14 4h6v6"/>',
    correr:'<circle cx="15" cy="5" r="2"/><path d="M8 21l3-5 3 2 2-6"/><path d="M5 12l4-3 4 1"/>',
    auto:'<path d="M6 8l5 4-5 4"/><path d="M13 8l5 4-5 4"/>',
    emote:'<circle cx="12" cy="12" r="8"/><path d="M9 10h.01M15 10h.01"/><path d="M8 15c1.5 1.5 6.5 1.5 8 0"/>',
    senalar:'<path d="M4 12h11"/><path d="M11 8l5 4-5 4"/>',
    marcar:'<path d="M12 21s6-6.5 6-11a6 6 0 10-12 0c0 4.5 6 11 6 11z"/><circle cx="12" cy="10" r="2"/>',
    deslizar:'<path d="M4 10h12"/><path d="M13 6l4 4-4 4"/><path d="M4 18h16"/>',
    menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    rumbo:'<circle cx="12" cy="12" r="8"/><path d="M9 15l2-4 4-2-2 4-4 2z"/>',
    materiales:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    recargar:'<path d="M4 12a8 8 0 0113.7-5.7"/><path d="M18 3v4h-4"/><path d="M20 12a8 8 0 01-13.7 5.7"/><path d="M6 21v-4h4"/>',
    curar:'<path d="M12 5v14M5 12h14"/>',
    evolucion:'<path d="M12 3l2.6 5.6L21 9.6l-4.6 4.2 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.6l6.4-1z"/>',
    saltar:'<path d="M12 20V9"/><path d="M8 12l4-4 4 4"/><path d="M6 20h12"/>'
  };
  var LISTA = [,
    ['inventario', 0.0775, 0.3583, 0.0563],
    ['materiales', 0.1938, 0.3639, 0.0563],
    ['curar', 0.0688, 0.5111, 0.0563],
    ['correr', 0.1531, 0.6278, 0.0563],
    ['menu', 0.1544, 0.7778, 0.0563],
    ['construir', 0.2687, 0.1528, 0.0563],
    ['arma', 0.7, 0.0833, 0.0563],
    ['apuntar', 0.7481, 0.4583, 0.0563],
    ['marcar', 0.8125, 0.5167, 0.0563],
    ['evolucion', 0.8812, 0.5764, 0.0563],
    ['picar', 0.7063, 0.5861, 0.0563],
    ['recargar', 0.775, 0.6667, 0.0563],
    ['saltar', 0.6375, 0.7889, 0.0563],
    ['disparar', 0.6969, 0.9028, 0.0563, '', '<g fill="#fff" stroke="none"><circle cx="10.5" cy="5.6" r="2.1"/><path d="M8.6 8.2l3.4-.9 2.2 3.1 3.9.4v2.1l-4.7-.4-2.4-1.6-1.2 3.1 3.3 2.2 3.4 3.2-1.4 1.5-3.9-3.5-3.6-1.9 1.2-4.4-1.4-1.7z"/><path d="M14.8 9.6h7.6v1.9h-7.6z"/><path d="M12.4 13.2l2.4 1.4 1.2 5.2-1.9.4-1.5-4.3-1.6-.9z"/><path d="M8.9 19.8h9.6v1.7H8.9z"/></g>'],
    ['arrastrarse', 0.7719, 0.9097, 0.0563],
    ['agacharse', 0.8938, 0.9097, 0.0563]
  ];
  function rejilla() {
    var g = document.getElementById('padDer');
    if (!g) {
      g = document.createElement('div');
      g.id = 'padDer';
      g.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:7';
      document.body.appendChild(g);
    }
    g.innerHTML = '';
    LISTA.forEach(function (it) {
      var k = it[0], fx = it[1], fy = it[2], sz = it[3];
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.accion = k;
      b.setAttribute('aria-label', k);
      b.style.cssText = 'position:fixed;left:0;top:0;transform:translate(-50%,-50%);width:0;height:0;border-radius:50%;border:0;background-color:transparent;background-image:url(/mundo-cubos/hud-final-1600x720.png?v=1);background-repeat:no-repeat;color:#fff;padding:0;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;box-sizing:border-box';
      b.dataset.fx = fx; b.dataset.fy = fy; b.dataset.sz = sz;
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.style.filter = 'brightness(1.6)'; mandar(k, 1); });
      b.addEventListener('pointerup', function (e) { e.preventDefault(); b.style.filter = ''; mandar(k, 0); });
      b.addEventListener('pointercancel', function () { b.style.filter = ''; mandar(k, 0); });
      g.appendChild(b);
    });
    colocar();
  }
  // Coloca cada boton contra el area VISIBLE de verdad (visualViewport), no
  // contra el lienzo ni contra vh, que en telefono se mete debajo de la barra
  // del navegador y saca el boton cortado. Se recalcula al girar o cambiar.
  function areaVisible() {
    var vv = window.visualViewport;
    var w = vv ? vv.width : window.innerWidth;
    var h = vv ? vv.height : window.innerHeight;
    var ox = vv ? vv.offsetLeft : 0;
    var oy = vv ? vv.offsetTop : 0;
    return { x: ox, y: oy, w: w, h: h };
  }
  function colocar() {
    var W = window.innerWidth, H = window.innerHeight;
    var k = W / 1600;                       // lamina dibujada al 100% del ancho
    var d = 0.0875 * W;                     // 140/1600 del ancho, cuadrado
    var bs = document.querySelectorAll('#padDer button');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      var fx = parseFloat(b.dataset.fx), fy = parseFloat(b.dataset.fy);
      if (isNaN(fx) || isNaN(fy)) continue;
      b.style.width = d + 'px';
      b.style.height = d + 'px';
      b.style.left = (fx * W) + 'px';
      b.style.top = (fy * H) + 'px';
      b.style.backgroundSize = (1600 * k) + 'px ' + (720 * k) + 'px';
      b.style.backgroundPosition = (-(fx * 1600 * k - d / 2)) + 'px ' + (-(fy * 720 * k - d / 2)) + 'px';
    }
    var m = document.getElementById('padMira');
    if (m) {
      var md = 0.11875 * W, mk = md / 190;
      m.style.width = md + 'px'; m.style.height = md + 'px';
      m.style.left = (0.7481 * W) + 'px'; m.style.top = (0.4583 * H) + 'px';
      m.style.backgroundSize = (1600 * mk) + 'px ' + (720 * mk) + 'px';
      m.style.backgroundPosition = (-(0.7481 * 1600 * mk - md / 2)) + 'px ' + (-(0.4583 * 720 * mk - md / 2)) + 'px';
    }
    var p = document.getElementById('padPanel');
    if (p) {
      var pw = 0.258 * W, ph = 0.262 * H, pk = pw / 412.8;
      p.style.width = pw + 'px'; p.style.height = ph + 'px';
      p.style.left = (0.742 * W) + 'px'; p.style.top = (0.068 * H) + 'px';
      p.style.backgroundSize = (1600 * pk) + 'px ' + (720 * pk) + 'px';
      p.style.backgroundPosition = (-(1187.2 * pk)) + 'px ' + (-(48.96 * pk)) + 'px';
    }
  }
  // Mira y panel: elementos propios, recortados de la misma lamina.
  function capaMira() {
    var m = document.getElementById('padMira');
    if (!m) {
      m = document.createElement('div'); m.id = 'padMira';
      m.style.cssText = 'position:fixed;left:0;top:0;transform:translate(-50%,-50%);background-image:url(/mundo-cubos/hud-final-1600x720.png?v=1);background-repeat:no-repeat;pointer-events:none;z-index:7';
      document.body.appendChild(m);
    }
  }
  function capaPanel() {
    var p = document.getElementById('padPanel');
    if (!p) {
      p = document.createElement('div'); p.id = 'padPanel';
      p.style.cssText = 'position:fixed;left:0;top:0;background-image:url(/mundo-cubos/hud-final-1600x720.png?v=1);background-repeat:no-repeat;z-index:7';
      document.body.appendChild(p);
      var huecos = [[0, 0.08, 0.08, 0.84, 0.44], [1, 0.06, 0.58, 0.42, 0.38], [2, 0.54, 0.58, 0.42, 0.38]];
      for (var i = 0; i < huecos.length; i++) {
        (function (n, l, t, w, h) {
          var z = document.createElement('button');
          z.type = 'button';
          z.setAttribute('aria-label', 'Arma ' + (n + 1));
          z.style.cssText = 'position:absolute;left:' + (l * 100) + '%;top:' + (t * 100) + '%;width:' + (w * 100) + '%;height:' + (h * 100) + '%;background:transparent;border:0;padding:0;pointer-events:auto;touch-action:none';
          z.addEventListener('pointerdown', function (e) {
            e.preventDefault();
            try { if (window.__juego && window.__juego.slot) window.__juego.slot(n); } catch (err) {}
            marcarHueco(n);
          });
          p.appendChild(z);
        })(huecos[i][0], huecos[i][1], huecos[i][2], huecos[i][3], huecos[i][4]);
      }
    }
  }
  // Solo se atenua lo que no esta puesto: nada dibujado de nuevo.
  function marcarHueco(n) {
    var p = document.getElementById('padPanel');
    if (!p) return;
    var zs = p.querySelectorAll('button');
    for (var i = 0; i < zs.length; i++) zs[i].style.opacity = (i === n ? '1' : '0.55');
  }
  window.__colocarPad = colocar;
  function reenganchar() {
    window.addEventListener('resize', colocar);
    window.addEventListener('orientationchange', function () { setTimeout(colocar, 120); });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', colocar);
      window.visualViewport.addEventListener('scroll', colocar);
    }
  }
  // Cuadricula de referencia: 16 columnas x 9 filas sobre toda la pantalla.
  // Apagada por defecto; se enciende con la tecla G o con window.__cuadricula().
  function cuadricula(on) {
    var g = document.getElementById('padGrid');
    if (!g) {
      g = document.createElement('div');
      g.id = 'padGrid';
      g.style.cssText = 'position:fixed;inset:0;z-index:8;pointer-events:none;display:none';
      var h = '';
      for (var c = 1; c < 16; c++) h += '<div style="position:absolute;left:' + (c * 100 / 16) + '%;top:0;bottom:0;width:1px;background:rgba(255,255,255,.14)"></div>';
      for (var r = 1; r < 9; r++) h += '<div style="position:absolute;top:' + (r * 100 / 9) + '%;left:0;right:0;height:1px;background:rgba(255,255,255,.14)"></div>';
      for (var c2 = 0; c2 < 16; c2++) h += '<div style="position:absolute;left:' + ((c2 + 0.5) * 100 / 16) + '%;top:2px;transform:translateX(-50%);font:600 10px system-ui;color:rgba(255,255,255,.5)">' + String.fromCharCode(65 + c2) + '</div>';
      for (var r2 = 0; r2 < 9; r2++) h += '<div style="position:absolute;top:' + ((r2 + 0.5) * 100 / 9) + '%;left:3px;transform:translateY(-50%);font:600 10px system-ui;color:rgba(255,255,255,.5)">' + (r2 + 1) + '</div>';
      g.innerHTML = h;
      document.body.appendChild(g);
    }
    g.style.display = on ? 'block' : 'none';
    return !!on;
  }
  window.__cuadricula = cuadricula;
  try {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'g' || e.key === 'G') {
        var g = document.getElementById('padGrid');
        cuadricula(!g || g.style.display === 'none');
      }
    });
  } catch (e) {}
  // Panel de armas dibujado, arriba a la derecha. Sustituye a la foto pegada.
  var ICO_ARMA = {
    rifle: '<path d="M2 10h13l3-3h4v3h-3l-2 3h-4l-1 4H8l1-4H5l-2 3H1z"/><path d="M9 10V8h4v2"/>',
    pistola: '<path d="M4 8h12v4h-3l-2 7h-4l2-7H4z"/><path d="M7 12v3"/>',
    cuchillo: '<path d="M6 18L18 6l1 1-3 7-8 6z"/><path d="M5 15l4 4"/>'
  };
  function panelArmas() {
    if (document.getElementById('padArmas')) return;
    var p = document.createElement('div');
    p.id = 'padArmas';
    p.style.cssText = 'position:fixed;left:74.2vw;top:6.1vh;width:25.8vw;height:35.6vh;border-radius:14px 0 0 14px;background:rgba(8,14,24,.55);border:1px solid rgba(255,255,255,.12);border-right:0;z-index:6;pointer-events:none;box-sizing:border-box';
    function hueco(ico, num, l, t, w, h) {
      var d = document.createElement('div');
      d.style.cssText = 'position:absolute;left:' + l + '%;top:' + t + '%;width:' + w + '%;height:' + h + '%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2%';
      var svg = '<svg viewBox="0 0 24 24" width="72%" height="72%" fill="none" stroke="rgba(255,255,255,.86)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ico + '</svg>';
      var n = document.createElement('span');
      n.textContent = num;
      n.style.cssText = 'font:700 12px system-ui;color:rgba(255,255,255,.86)';
      d.innerHTML = svg;
      d.appendChild(n);
      p.appendChild(d);
    }
    hueco(ICO_ARMA.rifle, '0', 8, 8, 84, 44);
    hueco(ICO_ARMA.pistola, '53', 6, 58, 42, 38);
    hueco(ICO_ARMA.cuchillo, '\u221e', 54, 58, 42, 38);
    document.body.appendChild(p);
  }
  // Esconde la foto pegada que arrastraba el fondo del otro juego: solo
  // elementos con imagen de fondo o <img> dentro de la zona del panel.
  function ocultarFotoPanel() {
    var W = window.innerWidth, H = window.innerHeight;
    var els = document.querySelectorAll('div,section,img,canvas');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.id === 'padArmas' || e.id === 'mm' || (e.closest && e.closest('#padArmas'))) continue;
      var r = e.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) continue;
      if (r.left / W < 0.70 || r.top / H > 0.45) continue;
      var s = getComputedStyle(e);
      var conImagen = (s.backgroundImage && s.backgroundImage !== 'none') || e.tagName === 'IMG';
      if (conImagen) e.style.visibility = 'hidden';
    }
  }
  window.__panelArmas = panelArmas;

  var autoOn = false, apuntando = false, chip = null;
  function aviso(txt) {
    if (!chip) {
      chip = document.createElement('div');
      chip.id = 'padChip';
      chip.style.cssText = 'position:fixed;left:50%;top:14vh;transform:translateX(-50%);background:#000a;color:#fff;padding:6px 12px;border-radius:14px;font:600 15px system-ui;z-index:9;pointer-events:none;display:none';
      document.body.appendChild(chip);
    }
    chip.textContent = txt;
    chip.style.display = 'block';
    clearTimeout(chip.__t);
    chip.__t = setTimeout(function () { chip.style.display = 'none'; }, 1400);
  }
  function ocultarChip() {
    if (chip) { clearTimeout(chip.__t); chip.style.display = 'none'; }
  }
  function pulsar(id) { var e = document.getElementById(id); if (e) { e.click(); return true; } return false; }
  function casillas() { return [...document.querySelectorAll('#bar button')]; }
  function siguienteArma() {
    var cs = casillas(); if (!cs.length) return false;
    var i = cs.findIndex(function (b) { return b.classList.contains('sel') || b.getAttribute('aria-pressed') === 'true'; });
    var n = cs[(i + 1) % cs.length]; n.click(); return true;
  }
  function tocarLienzo(tipo) {
    var c = document.querySelector('canvas'); if (!c) return false;
    var r = c.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    ['pointerdown', 'pointerup'].forEach(function (t) {
      c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerId: 1, pointerType: 'touch', isPrimary: true, button: tipo === 'fuego' ? 2 : 0, buttons: 1 }));
    });
    return true;
  }
  function materiales() {
    var cs = casillas();
    var n = cs.map(function (b) { return (b.title || '').replace('Casilla ', '') + ':' + (b.textContent || '0').trim(); }).join(' ');
    aviso('Materiales ' + (n || 'sin barra'));
    return true;
  }
  // ---------- Disparo ----------
  var balas = [], rafBalas = null, tiroTimer = null, cadencia = 160, audioCtx = null;
  function sonidoDisparo() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var t = audioCtx.currentTime;
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(680, t);
      o.frequency.exponentialRampToValueAtTime(120, t + 0.09);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + 0.13);
    } catch (e) {}
  }
  function dispararUno() {
    var T = window.__THREE__, av = window.__samAvatar;
    if (!T || !av || !av.camara || !av.escena) return false;
    var cam = av.camara;
    var dir = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).normalize();
    var p = cam.position.clone().addScaledVector(dir, 0.7);
    var bala = new T.Mesh(new T.SphereGeometry(0.07, 8, 8), new T.MeshBasicMaterial({ color: 0xffe066 }));
    bala.position.copy(p);
    av.escena.add(bala);
    var fog = new T.Mesh(new T.SphereGeometry(0.17, 6, 6), new T.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.8 }));
    fog.position.copy(p);
    av.escena.add(fog);
    balas.push({ m: bala, l: fog, d: dir, v: 26, t: 0 });
    sonidoDisparo();
    return true;
  }
  function animarBalas() {
    rafBalas = null;
    var av = window.__samAvatar;
    for (var i = balas.length - 1; i >= 0; i--) {
      var b = balas[i];
      b.m.position.addScaledVector(b.d, b.v * 0.016);
      b.t += 0.016;
      if (b.t < 0.2) b.l.scale.setScalar(1 + b.t * 4); else b.l.material.opacity = Math.max(0, 0.8 - (b.t - 0.2) * 1.2);
      if (b.t > 1.2 || !av || !av.escena) {
        try {
          av.escena.remove(b.m); av.escena.remove(b.l);
          b.m.geometry.dispose(); b.m.material.dispose();
          b.l.geometry.dispose(); b.l.material.dispose();
        } catch (e) {}
        balas.splice(i, 1);
      }
    }
    if (balas.length) rafBalas = requestAnimationFrame(animarBalas);
  }
  function fuego(on) {
    if (on) {
      if (!dispararUno()) { aviso('Disparar: sin juego'); return; }
      if (!rafBalas) rafBalas = requestAnimationFrame(animarBalas);
      clearInterval(tiroTimer);
      tiroTimer = setInterval(function () { if (!dispararUno()) { clearInterval(tiroTimer); tiroTimer = null; } }, cadencia);
    } else {
      clearInterval(tiroTimer); tiroTimer = null;
    }
  }
  window.__fuego = fuego;

  function mandar(k, v) {
    try {
      var a = window.__accion, p = window.__postura, j = window.__joy, cam = window.__samAvatar && window.__samAvatar.camara;
      if (k === 'saltar' && a) return a.salto(!!v);
      if (k === 'agacharse' && a) return a.abajo(!!v);
      if (k === 'disparar') { fuego(!!v); return; }
      if (!v) return;
      if (k === 'construir') { pulsar('bBuild'); aviso('Construir'); return; }
      if (k === 'inventario') { pulsar('bInv'); aviso('Inventario'); return; }
      if (k === 'menu') { pulsar('bMenu'); aviso('Menu'); return; }
      if (k === 'arma') { if (window.__juego) { var n2 = window.__juego.slot((window.__juego.slotActual() + 1) % 9); aviso('Arma: casilla ' + (n2 + 1)); } else siguienteArma(); return; }
      if (k === 'arrastrarse') { if (p) { p.set(p.get() === 2 ? 0 : 2); aviso('Arrastrarse: ' + (p.get() === 2 ? 'si' : 'no')); } return; }
      if (k === 'auto') { autoOn = !autoOn; if (j) j.y = autoOn ? -1 : 0; aviso('Correr solo: ' + (autoOn ? 'si' : 'no')); return; }
      if (k === 'apuntar') { apuntando = !apuntando; if (cam) cam.fov = apuntando ? 45 : 75, cam.updateProjectionMatrix(); aviso('Apuntar: ' + (apuntando ? 'si' : 'no')); return; }
      if (k === 'picar') { var ok = window.__juego && window.__juego.minar(); aviso(ok ? 'Pique: bloque roto' : 'Picar: nada delante'); return; }
      if (k === 'materiales') { materiales(); return; }
      if (k === 'correr') { var ok3 = window.__juego && window.__juego.empujar(0.35); aviso(ok3 ? 'Corriendo' : 'Correr: sin juego'); return; }
      if (k === 'recoger') { var ok5 = window.__juego && window.__juego.minar(); aviso(ok5 ? 'Recogido' : 'Recoger: nada cerca'); return; }
      if (k === 'emote') { aviso('Emote'); return; }
      if (k === 'senalar') { aviso('Senalando'); return; }
      if (k === 'marcar') {
        try {
          var T = window.__THREE__, jp = window.__juego && window.__juego.pos(), esc = window.__samAvatar && window.__samAvatar.escena;
          if (T && jp && esc) {
            var m = new T.Mesh(new T.ConeGeometry(0.6, 1.6, 12), new T.MeshBasicMaterial({ color: 0xffd23f }));
            m.position.set(jp.x, jp.y + 2.6, jp.z);
            m.rotation.x = Math.PI;
            esc.add(m);
            aviso('Lugar marcado en ' + Math.round(jp.x) + ',' + Math.round(jp.z));
          } else aviso('Marcar: sin escena');
        } catch (e) { aviso('Marcar: ' + e.message); }
        return;
      }
      if (k === 'deslizar') { var ok4 = window.__juego && window.__juego.empujar(0.9); aviso(ok4 ? 'Deslizandose' : 'Deslizar: sin juego'); return; }
      if (k === 'rumbo') { var p2 = window.__juego && window.__juego.pos(); aviso(p2 ? 'Rumbo: ' + Math.round(((p2.yaw * 180 / Math.PI) % 360 + 360) % 360) + ' grados' : 'Rumbo: sin juego'); return; }
    } catch (e) { aviso('Error: ' + (e && e.message)); }
  }
  function montar() {
    var base = 'sam-avatar/control/';
    if (!izq) izq = marco('padIzq', 'position:fixed;left:0;bottom:0;width:34vw;height:50vh;border:0;background:transparent;z-index:7;display:none;opacity:0', base + 'pad.html?v=6');
    rejilla();
    capaMira();
    capaPanel();
    var viejo = document.getElementById('stick');
    if (viejo) viejo.style.display = 'none';
    izq.style.display = 'block';
    if (boton) boton.style.display = 'block';
    if (gear) gear.style.display = 'block';
    aplicar(estado);
  }

  window.__montarPad = function () { montar(); };

  function arrancar() {
    if (window.__padArrancado) return;
    window.__padArrancado = true;
    boton = botones('\u25a3', 6);
    boton.id = 'bPadHud';
    boton.setAttribute('aria-label', 'Mostrar u ocultar botones del juego');
    boton.style.display = 'none';
    boton.addEventListener('click', function () { aplicar(document.body.classList.contains('pad-limpio') ? 'dentro' : 'fuera'); });
    document.body.appendChild(boton);

    gear = botones('\u2699', 46);
    gear.id = 'bPadEdit';
    gear.setAttribute('aria-label', 'Editar control');
    gear.style.display = 'none';
    document.body.appendChild(gear);
    reenganchar();

    // Monta SOLO cuando el juego avisa que entro al mundo: el index dispara
    // 'mundo:iniciado' y deja window.__enMundo = true. Sin toques ni sondeos.
    window.addEventListener('mundo:iniciado', function () { montar(); ocultarFotoPanel(); });
    if (window.__enMundo === true) { montar(); ocultarFotoPanel(); }

    // Solo se monta con el toque real en INICIAR/JUGAR. Sin sondeos por tiempo
    // ni respaldo: el lobby lo elige el jugador y no se fuerza nada.
  }
  window.__arrancarPad = arrancar;
  try {
    if (('ontouchstart' in window) || navigator.maxTouchPoints > 0) {
      if (document.readyState === 'complete') arrancar(); else addEventListener('load', arrancar);
    }
  } catch (e) {}
})();
