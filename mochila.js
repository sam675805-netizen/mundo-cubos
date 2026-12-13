/* Mundo Cubos - MOCHILA (inventario)
   Tres cosas que el probador encontro con clics de verdad a 800x360:
   A) el boton MOCHILA abria la tarjeta pero no la cerraba;
   B) el unico "Cerrar" quedaba fuera de la vista (tarjeta de 302 px con 607 de contenido);
   C) con la tarjeta desplazada, un clic real sobre "Cerrar" no disparaba nada.

   Este archivo no toca index.html, ni el pad, ni el chat: se engancha por fuera.
   - Cierra con el mismo boton MOCHILA (captura el pointerdown antes que el pad,
     asi el pad no la vuelve a abrir), con Escape y tocando el fondo.
   - Cierra en pointerdown sobre el boton, no en click: si la tarjeta se
     redibuja entre el down y el up, el clic se pierde y el pointerdown no.
   - Deja el "Cerrar" siempre a la vista: la cuadricula es lo que se desplaza.
   - Si el chat se abre con la mochila abierta, la mochila se cierra.
*/
(function () {
  'use strict';
  if (window.__mcMochila) return;
  window.__mcMochila = 1;

  function inv() { return document.getElementById('inv'); }
  function abierta() {
    var i = inv();
    return !!(i && i.style.display !== 'none' && i.style.display !== '' && i.offsetHeight > 0);
  }
  function cierra() {
    var i = inv();
    if (i) {
      /* display:none la saca del dibujo y de los toques (no puede recibir
         eventos), y se vacia la cuadricula para que no queden nodos viejos
         ni el scroll de la vez anterior. */
      i.style.display = 'none';
      var box = i.querySelector('.box');
      if (box) { try { box.scrollTop = 0; } catch (e) {} }
      var g = document.getElementById('invgrid');
      if (g) { try { g.scrollTop = 0; } catch (e) {} }
    }
    try { if (window.__w && window.__w.brk) window.__w.brk.holding = false; } catch (e) {}
  }

  /* ---------- estilo: cabecera fija, cuadricula con scroll, cierre a la vista ---------- */
  function estilo() {
    if (document.getElementById('mcMochilaEstilo')) return;
    var st = document.createElement('style');
    st.id = 'mcMochilaEstilo';
    st.textContent =
      '#inv .box{display:flex !important;flex-direction:column !important;overflow:hidden !important;' +
      'max-height:86vh !important;max-height:86dvh !important;box-sizing:border-box}' +
      '#inv h3{flex:0 0 auto}' +
      '#inv .grid{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;' +
      'padding-bottom:2px;overscroll-behavior:contain}' +
      '#inv .close{flex:0 0 auto;position:sticky;bottom:0;margin-top:10px !important;' +
      'box-shadow:0 -6px 12px #0006}' +
      '@media (max-height:420px){#inv .box{padding:10px !important;width:min(94vw,520px) !important}' +
      '#inv h3{margin:0 0 6px !important;font-size:14px !important}' +
      '#inv .close{padding:10px !important;font-size:16px !important;margin-top:8px !important}' +
      '#inv .grid{grid-template-columns:repeat(6,1fr) !important;gap:5px !important}}';
    document.head.appendChild(st);
  }

  /* ---------- cerrar: pointerdown en el propio boton, Escape y fondo ---------- */
  function engancha() {
    var i = inv();
    if (!i || i.__mcMochila) return !!i;
    i.__mcMochila = 1;
    /* pointerdown, no click: si la tarjeta se redibuja entre el down y el up el
       clic se pierde; el pointerdown llega igual. */
    i.addEventListener('pointerdown', function (e) {
      if (e.target && e.target.closest && e.target.closest('#invclose,.close')) { e.preventDefault(); cierra(); return; }
      if (e.target === i) cierra();               /* tocar el fondo oscuro */
    }, true);
    i.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('#invclose,.close')) { e.preventDefault(); cierra(); }
    }, true);
    return true;
  }

  /* ---------- tocar fuera cierra, caiga donde caiga el toque ----------
     En la pagina el toque en el fondo no llega a #inv: arriba hay pad y HUD.
     Se escucha en document y se cierra salvo que el toque sea dentro de la
     tarjeta o en el boton MOCHILA (ese lo maneja enganchaPad). */
  document.addEventListener('pointerdown', function (e) {
    if (!abierta()) return;
    var t = e.target;
    if (!t || !t.isConnected || !t.closest) return;
    if (t.closest('#inv .box,#invclose,.close')) return;
    if (t.closest('#padF [data-k="inventario"]')) return;
    cierra();
  }, true);

  /* ---------- el boton MOCHILA tambien cierra ---------- */
  function enganchaPad() {
    var b = document.querySelector('#padF [data-k="inventario"]');
    if (!b || b.__mcMochila) return !!b;
    b.__mcMochila = 1;
    /* captura: corre antes que el pointerdown del pad, y si la mochila esta
       abierta la cierra sin dejarlo abrirla otra vez */
    b.addEventListener('pointerdown', function (e) {
      if (!abierta()) return;
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      cierra();
    }, true);
    return true;
  }

  /* ---------- el chat no se abre encima: si aparece, la mochila se cierra ---------- */
  function vigilaChat() {
    var c = document.getElementById('mcChatUI');
    if (!c) return;
    var vis = c.style.display !== 'none' && c.offsetHeight > 0;
    if (vis && abierta()) cierra();
  }

  /* Escape: el juego y el pad escuchan en document; en window (captura) se
     corre antes que ellos, que es lo que faltaba. */
  function esc(e) {
    if (!abierta()) return;
    if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) { e.preventDefault(); cierra(); }
  }
  window.addEventListener('keydown', esc, true);
  window.addEventListener('keyup', esc, true);

  estilo();
  setInterval(function () { engancha(); enganchaPad(); vigilaChat(); }, 400);
  setInterval(estilo, 1500);
  document.addEventListener('DOMContentLoaded', function () { estilo(); engancha(); });

  window.__mcMochila = { abierta: abierta, cerrar: cierra };
})();

/* ============================================================
   MOCHILA - 13 dic 2026 (v710)
   Sam, tres cosas: "se ocultaron las opciones que ya tenía la mochila",
   "los bloques no son los reales, ni los colores" y "desaparece luego de
   iniciarse bien".

   Qué pasaba: la rejilla de 698-701 tapaba la mochila del motor. El motor ya
   tiene 6 secciones (Herramientas, Naturales, Maderas, Piedras, Decoración,
   Huevos) y pinta cada bloque con su textura real. Aquella rejilla las ocultaba
   y enseñaba solo lo que llevas encima, con un color inventado por número.

   Ahora NO se tapa nada: la mochila del motor se queda tal cual, con sus
   secciones, sus texturas, sus cantidades y su botón "PONER EN LA BARRA".
   Lo único que se AÑADE es una sección al final para los objetos que el motor
   no tiene en sus listas (Cuero, Silla, Botiquín, Manzana, Picos...), con su
   icono propio y su cantidad, para que el objeto nuevo no quede suelto.
   ============================================================ */
(function () {
  'use strict';
  if (window.__mcMochilaReal) return;
  window.__mcMochilaReal = 1;

  /* las 6 secciones del motor, con los bloques que ya pinta cada una */
  var PALETA = [16, 17, 18, 1, 2, 3, 5, 6, 10, 14, 4, 11, 25, 3, 7, 12, 19, 20, 21, 23, 24,
                8, 22, 9, 13, 26, 27, 28, 29, 15, 30, 32, 33, 34, 35, 36, 37, 38, 39];

  function W() { try { return window.__w; } catch (e) { return null; } }
  function caja() { return document.getElementById('inv'); }
  function rejilla() { return document.getElementById('invgrid'); }
  function abierta() {
    var i = caja();
    return !!(i && i.offsetHeight > 0 && getComputedStyle(i).display !== 'none');
  }

  /* la sección nueva va después de la rejilla del motor, antes de Cerrar */
  function seccion() {
    var g = rejilla();
    if (!g || !g.parentNode) return null;
    var s = document.getElementById('mcMochilaNuevos');
    if (!s) {
      s = document.createElement('div');
      s.id = 'mcMochilaNuevos';
      s.style.cssText = 'margin-top:12px';
      g.parentNode.insertBefore(s, g.nextSibling);
    }
    return s;
  }

  /* Atlas propio del módulo de bloques extra: 64x64, 4x4 casillas de 16 px.
     De ahí sale la textura REAL de Arenisca, menas, oro, diamante, escaleras,
     barandilla e hierro: la misma cara que se ve al ponerlos en el mundo.
     (Estos bloques no tienen casilla en el atlas del motor: TYPES.tiles = -1.) */
  var TILE_EXTRA = { 40: 0, 41: 3, 42: 4, 43: 5, 44: 6, 45: 7, 46: 8, 47: 8, 48: 8, 49: 8,
                     50: 10, 51: 10, 52: 10, 53: 10, 54: 12, 56: 13, 57: 14 };
  var atlasExtra = null;
  function buscaAtlas() {
    if (atlasExtra) return atlasExtra;
    var w = W(), sc = null;
    if (!w) return null;
    try { sc = (w.camera && w.camera.parent) || null; } catch (e) {}
    if (!sc) return null;
    try {
      sc.traverse(function (o) {
        if (atlasExtra) return;
        var m = o.material;
        if (!m) return;
        var ms = Array.isArray(m) ? m : [m];
        for (var i = 0; i < ms.length && !atlasExtra; i++) {
          var im = ms[i] && ms[i].map && ms[i].map.image;
          if (im && im.width === 64 && im.height === 64) atlasExtra = im;
        }
      });
    } catch (e) {}
    return atlasExtra;
  }
  function iconoExtra(id) {
    var a = buscaAtlas(), ti = TILE_EXTRA[id];
    if (!a || ti === undefined) return null;
    var c = document.createElement('canvas');
    c.width = c.height = 34;
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(a, (ti % 4) * 16, Math.floor(ti / 4) * 16, 16, 16, 0, 0, 34, 34);
    c.style.cssText = 'border-radius:4px;border:1px solid #0006;image-rendering:pixelated';
    return c;
  }

  function icono(t, id) {
    var ex = iconoExtra(id);
    if (ex) return ex;
    var d = document.createElement('div');
    d.style.cssText = 'width:34px;height:34px;border-radius:4px;background-size:contain;' +
      'background-repeat:no-repeat;background-position:center;image-rendering:pixelated;border:1px solid #0006';
    if (t && typeof t.icono === 'string') { d.style.backgroundImage = 'url("' + t.icono + '")'; return d; }
    /* sin icono propio: el color medio REAL del bloque (TYPES[id].avg es [r,g,b] de 0 a 1) */
    var a = t && t.avg;
    if (a && a.length >= 3) {
      d.style.background = 'rgb(' + Math.round(a[0] * 255) + ',' + Math.round(a[1] * 255) + ',' + Math.round(a[2] * 255) + ')';
    } else { d.style.background = '#6b7a8c'; }
    return d;
  }

  var firmaVieja = '';
  function pintar() {
    var s = seccion(), w = W();
    if (!s || !w || !w.me) return;
    var inv = w.me.inv || {}, T = w.TYPES || {};
    var creativo = w.me.mode === 'creative';
    var ids = [];
    Object.keys(inv).forEach(function (k) {
      var id = Number(k);
      if (inv[id] > 0 && PALETA.indexOf(id) < 0) ids.push(id);
    });
    /* en creativo el motor enseña todos los bloques: la sección nueva también
       enseña todos los objetos que no caben en sus 6 secciones */
    if (creativo) {
      Object.keys(T).forEach(function (k) {
        var id = Number(k), t = T[id];
        if (!t || t.oculto) return;
        if (PALETA.indexOf(id) >= 0) return;
        if (typeof t.icono !== 'string') return;
        if (ids.indexOf(id) < 0) ids.push(id);
      });
    }
    ids.sort(function (a, b) { return a - b; });
    /* 713 - Sam: "se mueve a lo loco la mochila". Repintar cada 400 ms cambiaba
       el alto del panel y la hacia saltar. Ahora solo se repinta si de verdad
       cambio algo (objetos o cantidades); si no, se deja quieta. */
    var firma = ids.map(function (id) { return id + 'x' + (inv[id] || 0); }).join(',');
    if (firma === firmaVieja && s.__mcPintado) return;
    firmaVieja = firma;
    s.__mcPintado = 1;
    s.innerHTML = '';
    if (!ids.length) { s.style.display = 'none'; return; }
    s.style.display = 'block';

    var tit = document.createElement('div');
    tit.textContent = 'Objetos nuevos';
    tit.style.cssText = 'font:800 13px system-ui;color:#fff;margin:0 0 6px';
    s.appendChild(tit);

    var g = document.createElement('div');
    g.style.cssText = 'display:grid;grid-template-columns:repeat(5,1fr);gap:6px';
    ids.forEach(function (id) {
      var t = T[id] || {};
      var c = document.createElement('div');
      c.style.cssText = 'position:relative;background:#2b3a52;border:3px solid #4a6a8a;border-radius:6px;' +
        'padding:5px 4px;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:62px';
      var nm = document.createElement('div');
      nm.textContent = t.n || ('Objeto ' + id);
      nm.style.cssText = 'font:700 10px system-ui;color:#fff;text-align:center;line-height:1.15;' +
        'word-break:break-word;padding-bottom:12px';
      var cnt = document.createElement('div');
      cnt.textContent = inv[id] || 0;
      cnt.style.cssText = 'position:absolute;right:3px;bottom:1px;font:800 12px system-ui;color:#ffd34d;' +
        'text-shadow:0 1px 2px #000';
      c.appendChild(icono(t, id));
      c.appendChild(nm);
      c.appendChild(cnt);
      g.appendChild(c);
    });
    s.appendChild(g);
  }

  /* el pad abre la mochila con __w.buildInv(), que es el pintor del motor. Si
     alguna vez no llegó a pintar (rejilla vacía), se pide aquí: la mochila del
     motor tiene que verse siempre, no solo cuando llevas algo encima. */
  setInterval(function () {
    var s = document.getElementById('mcMochilaNuevos');
    if (!abierta()) { if (s) s.style.display = 'none'; return; }
    var g = rejilla();
    if (g && g.children.length === 0) {
      var w = W();
      if (w && typeof w.buildInv === 'function') { try { w.buildInv(); } catch (e) {} }
    }
    pintar();
  }, 400);

  window.__mcMochilaReal = { pintar: pintar };
})();

/* ============================================================
   BARRA RÁPIDA - 13 dic 2026
   Sam: recoge un botiquín, sale "Botiquín recogido", pero no aparece en la
   barra de abajo.

   Por qué: en el motor la barra de abajo (me.hot) NO es la mochila. Es una
   lista fija de 9 huecos por mundo (MUNDOS.barra), y lo que recoges solo entra
   en la mochila (me.inv). Nunca se pone en la barra.

   Regla de Sam, igual que Minecraft: lo recogido entra en la barra si hay un
   hueco libre, y si no, se queda en la mochila.
   ============================================================ */
(function () {
  'use strict';
  if (window.__mcBarraAuto) return;
  window.__mcBarraAuto = 1;

  function W() { try { return window.__w; } catch (e) { return null; } }

  var puestos = {};          // ids que puso esta barra, para retirarlos al agotarse

  /* 711 - Sam: "te dije no dejes que cambien los iconos". La version anterior
     de esta barra vaciaba los huecos de las HERRAMIENTAS (pico, hacha, pala),
     porque las herramientas no estan en la mochila y parecian "gastadas". Aqui
     se devuelven: si el mundo trae una herramienta en un hueco, esa herramienta
     vuelve a su sitio; y un hueco vacio recupera lo que el mundo ponia en el.
     Un hueco ocupado por algo que NO es herramienta se respeta tal cual. */
  var reparadoEn = null;
  function reparar(w, m, T) {
    var M = window.MUNDOS, mn = window.__mundoActual;
    if (!M || !M.barra || reparadoEn === mn) return;
    var def = M.barra[mn];
    if (!def || !def.length) return;
    var cambio = false;
    for (var j = 0; j < def.length && j < m.hot.length; j++) {
      var id = def[j];
      if (!id || m.hot[j] === id) continue;
      var t = T[id] || {};
      if (m.hot[j] && !t.tool) continue;        // hueco ocupado por otra cosa: se respeta
      m.hot[j] = id;
      try { m.dur[j] = t.dur || 0; } catch (e) {}
      cambio = true;
    }
    reparadoEn = mn;
    if (cambio) { try { if (typeof w.refreshBar === 'function') w.refreshBar(); } catch (e) {} }
  }

  function tick() {
    var w = W(), m = w && w.me;
    if (!m || !m.hot || !m.inv) return;
    var inv = m.inv, hot = m.hot, T = w.TYPES || {};
    reparar(w, m, T);
    /* 707 - Sam: la barra y la mochila son la misma lista de objetos vista de
       dos formas. Un hueco que muestra algo que ya NO llevas (porque se gasto o
       porque el mundo lo puso de ejemplo con cero) no debe ocupar sitio: se
       vacia, y ese hueco queda libre para lo que recojas. */
    for (var j = 0; j < hot.length; j++) {
      var hj = hot[j];
      if (!hj) continue;
      var th = T[hj] || {};
      /* 711 - Sam: "no dejes que cambien los iconos". Las HERRAMIENTAS que
         trae el mundo (pico, hacha, pala) viven en la barra y NUNCA entran en
         la mochila: aqui no se pueden vaciar, se quedan donde estan. Solo se
         vacia un hueco que muestra algo que si se lleva y ya se gasto. */
      if (th.tool || th.sinBarra) continue;
      if (!(inv[hj] > 0)) { hot[j] = 0; delete puestos[hj]; }
    }
    var faltan = [];
    for (var k in inv) {
      if (!Object.prototype.hasOwnProperty.call(inv, k)) continue;
      var id = Number(k);
      if (!(inv[id] > 0)) continue;
      if (hot.indexOf(id) >= 0) continue;              // ya esta en la barra
      if ((T[id] || {}).tool) continue;                // las herramientas no van a la barra
      faltan.push(id);
    }
    if (!faltan.length) return;
    var hueco = -1;
    for (var i = 0; i < hot.length; i++) { if (!hot[i]) { hueco = i; break; } }
    if (hueco < 0) return;                              // sin hueco: se queda en la mochila
    faltan.sort(function (a, b) { return a - b; });
    hot[hueco] = faltan[0];
    puestos[faltan[0]] = 1;
    try { if (typeof w.refreshBar === 'function') w.refreshBar(); } catch (e) {}
  }

  setInterval(tick, 700);
  window.__mcBarraAutoEstado = function () {
    var m = W() && W().me;
    return m ? { hot: m.hot.slice(0, 9), inv: m.inv } : null;
  };
})();

/* ============================================================
   OBJETO EN LA MANO - 13 dic 2026 (v723)
   Sam: "el objeto que el personaje tiene en la mano sale como un bloque negro
   enorme en vez de salir el pico o el hacha".

   Por que: el motor tiene en la camara una caja de 0.5 sin material ni textura
   (color nulo, sin mapa): se ve negra, sea cual sea el objeto.

   Aqui se le pone a esa caja la textura REAL del objeto seleccionado, sacada del
   mismo icono que el motor ya pinta en la barra de abajo (16x16 del atlas). Las
   herramientas y los objetos van como placa plana, los bloques como cubo, y
   cambia en cuanto cambias de hueco.
   ============================================================ */
(function () {
  'use strict';
  if (window.__mcMano) return;
  window.__mcMano = 1;

  function W() { try { return window.__w; } catch (e) { return null; } }

  var malla = null, idVisto = null, tex = null;

  function buscaMalla() {
    var w = W();
    if (!w || !w.camera || !window.THREE) return null;
    var cam = w.camera, cp = cam.position, sc = cam.parent, out = null;
    if (!sc) return null;
    try {
      sc.traverse(function (o) {
        if (out || !o.isMesh || !o.geometry) return;
        var p = new THREE.Vector3();
        o.getWorldPosition(p);
        if (p.distanceTo(cp) < 0.12 && o.geometry.type === 'BoxGeometry') out = o;
      });
    } catch (e) {}
    return out;
  }

  /* el icono que el motor ya dibuja para el hueco elegido: es la textura real */
  function canvasDelHueco(w) {
    var slot = w.me.slot | 0;
    var b = document.querySelector('#bar button[data-i="' + slot + '"]');
    var c = b && b.querySelector('canvas');
    return c || null;
  }

  function aplica() {
    var w = W();
    if (!w || !w.me || !window.THREE) return;
    if (!malla || !malla.parent) { malla = buscaMalla(); if (!malla) return; }
    var id = w.me.hot[w.me.slot] || 0;
    if (id === idVisto) return;
    var T = w.TYPES || {}, t = T[id] || {};
    var cv = canvasDelHueco(w);
    var mat = null;
    if (cv) {
      tex = new THREE.CanvasTexture(cv);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
    } else if (typeof t.icono === 'string') {
      var im = new Image();
      tex = new THREE.Texture(im);
      im.onload = function () { tex.needsUpdate = true; };
      im.src = t.icono;
      mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
    }
    if (!mat) return;
    try { if (malla.material && malla.material.dispose) malla.material.dispose(); } catch (e) {}
    malla.material = mat;
    /* herramienta u objeto: placa plana como en Minecraft. Bloque: cubo. */
    var plano = !!(t.tool || typeof t.icono === 'string');
    malla.scale.set(1, 1, plano ? 0.12 : 1);
    idVisto = id;
  }

  setInterval(aplica, 400);
  window.__mcManoEstado = function () {
    var w = W();
    return { malla: !!malla, id: malla ? (w && w.me ? w.me.hot[w.me.slot] : null) : null, textura: !!(tex && tex.image) };
  };
})();
