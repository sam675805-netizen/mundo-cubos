/* sello-juego.js — un solo sello chiquito con el juego, el mundo y la version.
   Sam (11 dic 21:57): «al jugar se ve a que juego es y la version» y en el lobby
   tambien el nombre del mundo seleccionado.
   Reusa #selloVersion (el «v60» que ya estaba abajo a la derecha) para no tener
   dos sellos distintos: este archivo lo rellena, lo mide y lo coloca.
   No toca el pad ni la capa comun: solo lee sus cajas para no pisarlas. */
(function () {
  'use strict';
  if (window.__selloJuegoCargado) return;
  window.__selloJuegoCargado = 1;

  var verNum = '';
  try { verNum = String(window.VERSION_JUEGO || '').replace(/^v/i, ''); } catch (e) {}
  if (!verNum) { try { verNum = String(window.__VER || ''); } catch (e) {} }

  var NOMBRES = {
    principal: 'Mundo principal', plano: 'Mundo plano', islas: 'Mundo de islas',
    desierto: 'Desierto', nieve: 'Mundo nevado', flotantes: 'Islas flotantes',
    pueblo: 'Pueblo de Cubos', mario: 'Mario Kart', mario2: 'Mario Kart · desierto',
    bob: 'Bob Esponja', re: 'Resident Evil', futurista: 'Mundo futurista',
    montanas: 'Mundo Montañas', inframundo: 'Inframundo', fortnite: 'Isla Fortnite',
    dragonball: 'Dragón Ball', pocoyo: 'Mundo Pocoyó', harry: 'Harry Potter',
    panales: 'Aventuras en pañales', backyardigans: 'Los Backyardigans',
    highland: 'Vereda de altura', canyon: 'Paso del cañón', cs2: 'Counter-Strike',
    warframe: 'Warframe', poe2: 'Path of Exile 2', gtavi: 'GTA VI', deadlock: 'Deadlock',
    realista: 'Mundo realista'
  };

  /* 13 dic - Sam: al terminar de actualizar, el sello seguia en la version
     vieja y no habia a quien creerle. El actualizador llama a esto y el sello
     se repinta solo, sin recargar. */
  window.__mcSelloVersion = function (v) {
    var n = String(v == null ? '' : v).replace(/^v/i, '').trim();
    if (n) verNum = n;
    return verNum;
  };

  var el = document.getElementById('selloVersion');
  if (!el) {
    el = document.createElement('div');
    el.id = 'selloVersion';
    document.body.appendChild(el);
  }
  el.setAttribute('aria-hidden', 'false');
  el.style.cssText = [
    'position:fixed', 'left:auto', 'right:2px', 'top:auto', 'bottom:1px',
    'z-index:2147483000', 'pointer-events:none', 'user-select:none', '-webkit-user-select:none',
    'background:rgba(0,0,0,.55)', 'color:#fff', 'padding:2px 6px', 'border-radius:5px',
    'font:700 10px/1.22 system-ui,-apple-system,Segoe UI,Roboto,sans-serif',
    'text-shadow:0 1px 2px #000', 'max-width:46vw', 'overflow:hidden',
    'display:block', 'visibility:visible', 'opacity:1', 'transform:none'
  ].join(';') + ';';

  var l1 = document.createElement('div');
  l1.style.cssText = 'font-size:10px;font-weight:800;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff';
  var l2 = document.createElement('div');
  l2.style.cssText = 'font-size:9px;font-weight:600;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#cfe4ff;opacity:.92';
  el.textContent = '';
  el.appendChild(l1);
  el.appendChild(l2);

  function limpiar(t) {
    t = String(t == null ? '' : t).replace(/^[^0-9A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/, '');
    t = t.replace(/\s*\([^)]*\)\s*$/, '');
    t = t.replace(/\s*·\s*CAMBIAR\s*$/i, '');
    t = t.replace(/\s+/g, ' ').trim();
    if (t.length > 24) t = t.slice(0, 23).trim() + '…';
    return t;
  }
  function claveMundo() {
    var k = '';
    try { k = (new URL(location.href)).searchParams.get('w') || ''; } catch (e) {}
    if (!k) { try { k = localStorage.getItem('mc_world') || ''; } catch (e) {} }
    if (!k) { try { k = window.__mundoActual || ''; } catch (e) {} }
    return k || 'principal';
  }
  function nombreDeClave(k) {
    try {
      var L = window.LISTA_MUNDOS;
      if (L && L.mundos) {
        for (var i = 0; i < L.mundos.length; i++) {
          if (L.mundos[i].clave === k) return limpiar(L.mundos[i].nombre);
        }
      }
    } catch (e) {}
    return limpiar(NOMBRES[k] || k.charAt(0).toUpperCase() + k.slice(1));
  }
  function mundoActual(lobby) {
    /* El nombre se saca de la clave (?w= o el mundo guardado), no del texto de
       #lbMundo: ese span a veces trae «Continuar en …» o viene recortado. */
    return nombreDeClave(claveMundo());
  }

  function caja(e) {
    if (!e) return null;
    try {
      var r = e.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return null;
      var cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return null;
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    } catch (err) { return null; }
  }
  function choca(a, b) {
    var m = 2;
    return (a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y);
  }

  var IDS_JUEGO = ['hud', 'plist', 'mm', 'mcSalir2', 'bFS', 'camBtn', 'bar', 'hearts', 'stick', 'bPos', 'status', 'mcChat', 'bMenu', 'bChat', 'bMic', 'bInv', 'bFly', 'bJump', 'bDown', 'mapov', 'camRec'];
  var IDS_LOBBY = ['lbProf', 'lbLogo', 'lbTopR', 'lbBars', 'lbBottom', 'lbMode', 'lbSlot', 'lbStart', 'lbList', 'lbChat', 'lbPanel', 'lbPanel2', 'lbPanel3', 'lbPanel4', 'lbPanel5'];

  function obstaculos(lobby) {
    var out = [];
    var ids = lobby ? IDS_LOBBY : IDS_JUEGO;
    for (var i = 0; i < ids.length; i++) {
      var c = caja(document.getElementById(ids[i]));
      if (c) out.push({ n: ids[i], r: c });
    }
    if (!lobby) {
      var pad = document.querySelectorAll('#padF .pf, #padF button, #padDer button');
      for (var j = 0; j < pad.length; j++) {
        var c2 = caja(pad[j]);
        if (c2) out.push({ n: 'pad:' + (pad[j].getAttribute('data-k') || j), r: c2 });
      }
    }
    return out;
  }

  function chocaPuntos(r) {
    /* Barrido fino: en cada punto del sello mira que hay debajo (el sello no
       recibe toques, asi que todo lo que salga es otra cosa). Sirve para los
       avisos propios de cada mundo, que no estan en la lista de arriba. */
    var pts = [[r.x + 3, r.y + 3], [r.x + r.w - 3, r.y + 3], [r.x + 3, r.y + r.h - 3], [r.x + r.w - 3, r.y + r.h - 3], [r.x + r.w / 2, r.y + r.h / 2]];
    for (var i = 0; i < pts.length; i++) {
      var st = null;
      try { st = document.elementsFromPoint(pts[i][0], pts[i][1]); } catch (e) { st = null; }
      if (!st) continue;
      for (var k = 0; k < st.length; k++) {
        var e = st[k];
        if (!e || e === el || el.contains(e) || e.contains(el)) continue;
        var tag = (e.tagName || '').toUpperCase();
        if (tag === 'HTML' || tag === 'BODY') continue;
        var b = e.getBoundingClientRect();
        if (b.width > innerWidth * 0.9 && b.height > innerHeight * 0.9) continue;
        return (e.id || e.className || tag) + '';
      }
    }
    return '';
  }

  var CAND = {
    juego: [
      /* 655 · Sam (12 dic): «el sello se movio de lugar... porque se andan moviendo,
         no debe pasar». El sello se colocaba solo y, cuando algo le tapaba la esquina
         de abajo a la derecha (el aviso rojo de error, por ejemplo), se iba a la
         izquierda encima de MOVERSE. Ahora insiste en la derecha: si hay algo en la
         esquina, sube lo justo hasta dejar de tocarlo. Solo si toda la columna derecha
         esta ocupada se va a otro lado. */
      { r: 2, b: 1 },    /* paisaje: esquina de abajo a la derecha, donde ya estaba el v60 */
      { r: 2, b: 34 },   /* la misma esquina, un poco mas arriba */
      { r: 2, b: 66 },
      { r: 2, b: 98 },
      { r: 2, b: 130 },
      { r: 2, t: 88 },   /* retrato: arriba a la derecha, debajo de la X y de pantalla completa */
      { l: 4, t: 110 },  /* debajo del minimapa */
      { l: 4, b: 60 }
    ],
    lobby: [
      { l: 35, t: 34 },  /* debajo de la ficha del jugador */
      { l: 16, t: 70 },
      { r: 2, t: 2 },
      { r: 2, t: 96 },
      { r: 2, b: 2 }
    ]
  };

  var estado = { texto: '', ancla: -1, rect: null, cruces: [], lobby: false };

  function aplicar(a) {
    el.style.setProperty('left', a.l != null ? a.l + 'px' : 'auto', 'important');
    el.style.setProperty('right', a.r != null ? a.r + 'px' : 'auto', 'important');
    el.style.setProperty('top', a.t != null ? a.t + 'px' : 'auto', 'important');
    el.style.setProperty('bottom', a.b != null ? a.b + 'px' : 'auto', 'important');
  }

  function medir() {
    var lb = document.getElementById('lobby');
    var lobby = false;
    try { lobby = !!(lb && getComputedStyle(lb).display !== 'none' && lb.getBoundingClientRect().height > 1); } catch (e) {}

    /* el lobby y los barridos de otros scripts apagan lo fixed: se reafirma */
    el.style.setProperty('display', 'block', 'important');
    el.style.setProperty('visibility', 'visible', 'important');
    el.style.setProperty('opacity', '1', 'important');

    var mundo = mundoActual(lobby);
    var meta = 'Mundo Cubos · v' + (verNum || '?');
    if (l1.textContent !== mundo) l1.textContent = mundo;
    if (l2.textContent !== meta) l2.textContent = meta;
    el.title = mundo + ' — ' + meta;

    var obs = obstaculos(lobby);
    var lista = lobby ? CAND.lobby : CAND.juego;
    var elegida = -1, cajaEl = null, cruces = [];
    for (var i = 0; i < lista.length; i++) {
      aplicar(lista[i]);
      var r = el.getBoundingClientRect();
      var m = { x: r.x, y: r.y, w: r.width, h: r.height };
      var mal = [];
      for (var j = 0; j < obs.length; j++) if (choca(m, obs[j].r)) mal.push(obs[j].n);
      if (!mal.length && !lobby) { var fino = chocaPuntos(m); if (fino) mal.push(fino); }
      if (!mal.length) { elegida = i; cajaEl = m; cruces = []; break; }
      if (elegida < 0) { cajaEl = m; cruces = mal; }
    }
    if (elegida < 0) elegida = 0;


    estado = {
      texto: l1.textContent + ' / ' + l2.textContent,
      mundo: mundo, version: verNum, lobby: lobby,
      ancla: elegida, rect: cajaEl, cruces: cruces,
      cajas: obs.length
    };
    return estado;
  }

  window.__selloJuego = {
    medir: medir,
    estado: function () { return estado; }
  };

  function arrancar() {
    medir();
    setInterval(medir, 900);
    window.addEventListener('resize', medir);
    window.addEventListener('orientationchange', function () { setTimeout(medir, 250); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', medir);
    document.addEventListener('fullscreenchange', function () { setTimeout(medir, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
