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
    tit.style.cssText = 'font:800 10px system-ui;color:#fff;margin:0 0 4px';
    s.appendChild(tit);

    var g = document.createElement('div');
    g.style.cssText = 'display:grid;grid-template-columns:repeat(9,30px);gap:3px;justify-content:center';
    ids.forEach(function (id) {
      var t = T[id] || {};
      var c = document.createElement('div');
      /* v760 - casilla chica e igual que las de las secciones (34 px), para que
         la seccion de objetos nuevos no tape lo que hay debajo */
      c.style.cssText = 'position:relative;background:#2b3a52;border:2px solid #4a6a8a;border-radius:4px;' +
        'width:30px;height:30px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;overflow:hidden';
      c.title = t.n || ('Objeto ' + id);
      var nm = document.createElement('div');
      nm.textContent = t.n || ('Objeto ' + id);
      nm.style.cssText = 'font:700 6px/7px system-ui;color:#fff;text-align:center;max-width:32px;' +
        'overflow:hidden;white-space:nowrap;text-overflow:ellipsis';
      var cnt = document.createElement('div');
      cnt.textContent = inv[id] || 0;
      cnt.style.cssText = 'position:absolute;right:1px;bottom:0;font:800 9px/10px system-ui;color:#ffd34d;' +
        'text-shadow:0 1px 2px #000';
      var ic = icono(t, id);
      ic.style.width = '18px'; ic.style.height = '18px';
      c.appendChild(ic);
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

/* v728 - Sam: el objeto de la mano se veia en medio de la pantalla, encima
   de la cabeza. Se revierte completo el cambio de la v723 (el bloque
   OBJETO EN LA MANO): la mano vuelve a como estaba antes, sin textura ni
   escala tocadas. */
(function(){
'use strict';
if(window.__mc36v4) return; window.__mc36v4=1;
var NB=9, NI=27, MAX=64;
var M={barra:[],inv:[]};
function arr(n){var a=[],i;for(i=0;i<n;i++)a.push(null);return a;}
function W(){try{return window.__w}catch(e){return null}}
function TP(){var w=W();return (w&&w.TYPES)||{}}
function esH(id){return !!(TP()[id]||{}).tool}
var cargado=false;
function cargar(){
  var j=null; try{j=JSON.parse(localStorage.getItem('mc36')||'null');}catch(e){}
  if(j&&j.barra&&j.inv&&j.barra.length===NB&&j.inv.length===NI){M={barra:j.barra,inv:j.inv};cargado=true;return;}
  M.barra=arr(NB); M.inv=arr(NI); cargado=true;
  var w=W(), m=w&&w.me, mn=window.__mundoActual;
  var def=(window.MUNDOS&&window.MUNDOS.barra&&window.MUNDOS.barra[mn])||[];
  var i, id;
  for(i=0;i<NB&&i<def.length;i++){ id=def[i]|0; if(id&&esH(id)) M.barra[i]={id:id,n:1}; }
  if(m&&m.inv){ for(var k in m.inv){ id=+k; if(m.inv[id]>0) mete(id,m.inv[id]); } }
}
function guardar(){try{localStorage.setItem('mc36',JSON.stringify(M));}catch(e){}}
function totales(){var s={},i,e;for(i=0;i<NB;i++){e=M.barra[i];if(e)s[e.id]=(s[e.id]||0)+e.n;}for(i=0;i<NI;i++){e=M.inv[i];if(e)s[e.id]=(s[e.id]||0)+e.n;}return s;}
/* v733 - REGLA DE SAM PARA LA BARRA: UN SOLO HUECO POR TIPO DE OBJETO.
   Ese hueco aguanta hasta 64. Si lleva mas de 64 del mismo objeto, el
   excedente se guarda en la mochila y NO se abre otro hueco en la barra con
   el mismo objeto. La mochila si puede tener varios montones del mismo
   objeto, cada uno de hasta 64. */
function mete(id,n){
  var i,e,c;
  if(esH(id)){
    for(i=0;i<NB;i++){ if(M.barra[i]&&M.barra[i].id===id) return n; }  // ya tiene su hueco
    for(i=0;i<NB;i++){ if(!M.barra[i]){ M.barra[i]={id:id,n:1}; return Math.max(0,n-1); } }
    for(i=0;i<NI;i++){ if(!M.inv[i]){ M.inv[i]={id:id,n:1}; return Math.max(0,n-1); } }
    return n;
  }
  var enBarra=false;
  for(i=0;i<NB&&n>0;i++){ e=M.barra[i]; if(e&&e.id===id){ enBarra=true; if(e.n<MAX){ c=Math.min(MAX-e.n,n); e.n+=c; n-=c; } } }
  if(!enBarra){ for(i=0;i<NB;i++){ if(M.barra[i]&&M.barra[i].id===id){ enBarra=true; break; } } }
  for(i=0;i<NI&&n>0;i++){ e=M.inv[i]; if(e&&e.id===id&&e.n<MAX){ c=Math.min(MAX-e.n,n); e.n+=c; n-=c; } }
  /* si el objeto ya tiene su hueco en la barra, lo que sobre NO abre otro
     hueco igual en la barra: se va a la mochila (regla de Sam). */
  if(!enBarra){ for(i=0;i<NB&&n>0;i++){ if(!M.barra[i]){ c=Math.min(MAX,n); M.barra[i]={id:id,n:c}; n-=c; enBarra=true; } } }
  for(i=0;i<NI&&n>0;i++){ if(!M.inv[i]){ c=Math.min(MAX,n); M.inv[i]={id:id,n:c}; n-=c; } }
  return n;
}
/* Rehace la barra con un hueco por objeto y parte los montones de mas de 64
   (asi el 80 de Piedra queda en 64 + 16 en la mochila). */
function normaliza(){
  var lista=[],i,e;
  for(i=0;i<NB;i++){ e=M.barra[i]; if(e&&e.n>0) lista.push({id:e.id,n:e.n}); }
  for(i=0;i<NI;i++){ e=M.inv[i]; if(e&&e.n>0) lista.push({id:e.id,n:e.n}); }
  M.barra=arr(NB); M.inv=arr(NI);
  for(i=0;i<lista.length;i++) mete(lista[i].id,lista[i].n);
}
function sucio(){
  var visto={},i,e;
  for(i=0;i<NB;i++){ e=M.barra[i]; if(!e) continue; if(visto[e.id]) return true; visto[e.id]=1; if(e.n>MAX) return true; }
  for(i=0;i<NI;i++){ e=M.inv[i]; if(e&&e.n>MAX) return true; }
  return false;
}
function quita(id,n){
  var listas=[M.barra,M.inv],k,i,e,c;
  for(k=0;k<2&&n>0;k++)for(i=listas[k].length-1;i>=0&&n>0;i--){e=listas[k][i];if(e&&e.id===id){c=Math.min(e.n,n);e.n-=c;n-=c;if(e.n<=0)listas[k][i]=null;}}
}
function pintar(){
  var bs=document.querySelectorAll('#bar button'),i,j,b,e,kids,s,cd,nd;
  for(i=0;i<bs.length;i++){
    b=bs[i]; e=M.barra[i]||null;
    if(b.style.getPropertyPriority('display')==='important'||getComputedStyle(b).display==='none') b.style.setProperty('display','block','important');
    /* v734 - la barra enseñaba DOS numeros en el mismo hueco (el del motor y el
       mio: "8264"). Se esconde la etiqueta del motor y queda solo la mia; el
       icono del motor se queda tal cual. */
    kids=b.children;
    for(j=0;j<kids.length;j++){ cd=kids[j];
      if(cd.className==='mc36n') continue;
      if(cd.tagName==='CANVAS'||(cd.querySelector&&cd.querySelector('canvas'))) continue;
      var tx=(cd.textContent||'').trim();
      if(/^[0-9]+$/.test(tx)) cd.style.display='none';   // solo la etiqueta de numero
    }
    nd=b.querySelector('.mc36n');
    if(e){ if(!nd){ nd=document.createElement('div'); nd.className='mc36n'; nd.style.cssText='position:absolute;right:3px;bottom:1px;font:800 12px sans-serif;color:#fff;text-shadow:1px 1px 0 #000;pointer-events:none'; b.style.position='relative'; b.appendChild(nd);} nd.textContent=(esH(e.id)&&e.n<=1)?'':e.n; }
    else if(nd) nd.textContent='';
    b.style.opacity = e?1:.5;
  }
}
var ultimo='';
function tick(){
  var w=W(), m=w&&w.me; if(!m||!m.inv||!m.hot) return;
  if(!cargado) cargar();
  var mios=totales(), k, id, dif, inv=m.inv, sobra;
  for(k in inv){ id=+k; if(!(inv[id]>0))continue; dif=inv[id]-(mios[id]||0); if(dif>0){ sobra=mete(id,dif); if(sobra>0){ inv[id]-=sobra; if(inv[id]<=0) delete inv[id]; } } }
  mios=totales();
  for(k in mios){ id=+k; dif=(inv[id]||0)-mios[id]; if(dif<0) quita(id,-dif); }
  var tt=totales();
  for(k in inv){ id=+k; if((tt[id]||0)!==inv[id]){ if(tt[id]) inv[id]=tt[id]; else delete inv[id]; } }
  for(var i=0;i<NB;i++){ if(m.hot[i]&&esH(m.hot[i])&&!M.barra[i]) M.barra[i]={id:m.hot[i],n:1}; }
  for(var i2=0;i2<NB;i2++){ var e=M.barra[i2], id2=e?e.id:0; if(m.hot[i2]!==id2){ m.hot[i2]=id2; try{ m.dur[i2]=(TP()[id2]||{}).dur||0; }catch(e3){} } }
  if(sucio()) normaliza();
  pintar();
  var s=JSON.stringify(M); if(s!==ultimo){ ultimo=s; guardar(); }
}
setInterval(tick,400);
document.addEventListener('pointerdown',function(ev){
  var b=ev.target&&ev.target.closest?ev.target.closest('#bar button'):null; if(!b) return;
  var i=+b.dataset.i; if(isNaN(i)) return;
  try{ if(window.__juego&&__juego.slot) __juego.slot(i); }catch(e){}
},true);
/* v734 - el motor vuelve a esconder los huecos de las herramientas en cada
   cuadro (display:none !important) y por eso la barra salia con huecos en
   blanco y lo recogido no se veia. Aqui se vuelven a mostrar los 9, siempre. */
(function(){
  function muestra(){
    var bs=document.querySelectorAll('#bar button'), i, b;
    for(i=0;i<bs.length;i++){ b=bs[i];
      if(b.style.getPropertyValue('display')==='none') b.style.setProperty('display','block','important');
    }
    requestAnimationFrame(muestra);
  }
  requestAnimationFrame(muestra);
})();
window.__mc36Estado=function(){return {barra:M.barra,inv:M.inv,hot:(W()&&W().me.hot)||null,invMotor:(W()&&W().me.inv)||null};};
/* v737 - ARRASTRAR COMO MINECRAFT (Sam lo aprobo el 13 dic).
   Agarras un monton, se pega al dedo con su icono y su cantidad, y lo sueltas
   en un hueco de la barra o de la mochila. Hueco ocupado: se intercambian.
   Hueco vacio: se coloca y el origen queda vacio. Fuera de un hueco: regresa.
   Nada se borra y la cantidad no cambia. */
window.__mc36Mueve=function(a,b){
  if(!a||!b) return null;
  if(a.z===b.z && a.i===b.i) return null;
  var A=(a.z==='bar')?M.barra:M.inv, B=(b.z==='bar')?M.barra:M.inv;
  if(!A||!B) return null;
  if(a.i<0||a.i>=A.length||b.i<0||b.i>=B.length) return null;
  var ea=A[a.i]||null, eb=B[b.i]||null;
  window.__ultimoMueve={a:a, b:b, ea:ea?{id:ea.id,n:ea.n}:null, eb:eb?{id:eb.id,n:eb.n}:null};
  if(!ea) return null;
  if(eb && eb.id===ea.id && !esH(ea.id)){
    /* mismo objeto en el destino: se suman hasta 64 y el sobrante se queda
       en la mano, como en Minecraft */
    var c=Math.min(MAX-eb.n, ea.n);
    eb.n+=c; ea.n-=c;
    if(ea.n<=0) A[a.i]=null;
    normaliza(); guardar(); pintar();
    return ea.n>0 ? {quedo:{z:a.z, i:a.i, id:ea.id, n:ea.n}} : {quedo:null};
  }
  A[a.i]=eb; B[b.i]=ea;
  normaliza();           /* un solo hueco por objeto en la barra */
  guardar(); pintar();
  return {quedo:null};
};
/* atajo (Shift y clic / toque largo): el monton entero pasa a la otra zona */
window.__mc36Manda=function(z,i){
  var A=(z==='bar')?M.barra:M.inv, B=(z==='bar')?M.inv:M.barra;
  var e=A[i]; if(!e||!e.n) return false;
  var hueco=0,k,t,c;
  for(k=0;k<B.length;k++){ t=B[k]; if(!t) hueco+=MAX; else if(t.id===e.id) hueco+=(MAX-t.n); }
  if(hueco<=0) return false;                 /* no cabe: se queda donde esta */
  var mover=Math.min(hueco,e.n), resto=e.n-mover;
  for(k=0;k<B.length&&mover>0;k++){ t=B[k]; if(t&&t.id===e.id&&t.n<MAX){ c=Math.min(MAX-t.n,mover); t.n+=c; mover-=c; } }
  for(k=0;k<B.length&&mover>0;k++){ if(!B[k]){ c=Math.min(MAX,mover); B[k]={id:e.id,n:c}; mover-=c; } }
  if(resto>0) e.n=resto; else A[i]=null;
  normaliza(); guardar(); pintar();
  return true;
};
})();
/* ---- vista de los 27 huecos del inventario dentro de la mochila ---- */
(function(){
  function TP(){try{return window.__w.TYPES}catch(e){return {}}}
  function iconoDe(id,size){
    var T=TP(), n=(T[id]||{}).n, c=document.createElement('canvas');
    c.width=16;c.height=16;c.style.width='100%';c.style.height='100%';c.style.imageRendering='pixelated';
    try{
      var bs=document.querySelectorAll('#inv button, #invgrid button');
      for(var i=0;i<bs.length;i++){
        var cv=bs[i].querySelector('canvas');
        if(!cv) continue;
        var txt=(bs[i].textContent||'').trim();
        if(n&&txt.indexOf(n)>=0){ c.getContext('2d').drawImage(cv,0,0,16,16); return c; }
      }
    }catch(e){}
    var g=c.getContext('2d'), a=(T[id]||{}).avg||[.6,.6,.6];
    g.fillStyle='rgb('+Math.round(a[0]*255)+','+Math.round(a[1]*255)+','+Math.round(a[2]*255)+')';
    g.fillRect(0,0,16,16); g.strokeStyle='rgba(0,0,0,.45)'; g.strokeRect(.5,.5,15,15);
    return c;
  }
  function pinta(){
    var grid=document.getElementById('invgrid'), inv=document.getElementById('inv');
    if(!grid||!inv||getComputedStyle(inv).display==='none') return;
    var E=window.__mc36Estado?window.__mc36Estado():null; if(!E) return;
    var box=document.getElementById('mc36inv');
    if(!box){
      box=document.createElement('div'); box.id='mc36inv';
      box.style.cssText='grid-column:1/-1;display:grid;grid-template-columns:repeat(9,1fr);gap:3px;margin:4px 0 10px';
      var h=document.createElement('div'); h.textContent='Inventario (27)'; h.style.cssText='grid-column:1/-1;font:800 12px system-ui;color:#333'; box.appendChild(h);
      for(var i=0;i<27;i++){ var s=document.createElement('div'); s.dataset.s27=i; s.style.cssText='position:relative;aspect-ratio:1/1;border:2px solid #6b6b6b;background:#8b8b8b;display:flex;align-items:center;justify-content:center'; box.appendChild(s); }
      var ref = document.getElementById('mc36barra');
      grid.insertBefore(box, ref && ref.nextSibling ? ref.nextSibling : grid.firstChild);
    }
    for(var k=0;k<27;k++){
      var cel=box.querySelector('[data-s27="'+k+'"]'), e=E.inv[k];
      if(!cel) continue;
      var enMano27 = (window.__mc36ManoEn && window.__mc36ManoEn() === ('inv|' + k));
      var firma = enMano27 ? 'mano' : (e?(e.id+':'+e.n):'');
      if (enMano27) e = null;
      if(cel.dataset.f===firma) continue;
      cel.dataset.f=firma; cel.innerHTML='';
      if(e){ cel.appendChild(iconoDe(e.id)); var d=document.createElement('div'); d.textContent=e.n; d.style.cssText='position:absolute;right:2px;bottom:0;font:800 11px sans-serif;color:#fff;text-shadow:1px 1px 0 #000'; cel.appendChild(d); }
    }
  }
  setInterval(pinta,700);
  window.__mc36Pinta27=pinta;
})();

/* ============================================================
   EL OBJETO DE LA MANO YA NO TAPA LA PANTALLA - v732 (Sam, 13 dic)
   "El objeto de su mano en la cabeza... quitalo de la cabeza."
   Esa forma gris enorme era la caja del motor pegada a la camara
   (BoxGeometry 0.5 a medio metro): se veia como un bulto oscuro en medio de
   la pantalla. Aqui solo se achica; su sitio no se cambia.
   ============================================================ */
(function () {
  'use strict';
  if (window.__mcManoChico) return;
  window.__mcManoChico = 1;
  function W() { try { return window.__w; } catch (e) { return null; } }
  function tick() {
    var w = W(); if (!w || !w.camera) return;
    var cam = w.camera, i, c;
    for (i = 0; i < cam.children.length; i++) {
      c = cam.children[i];
      if (c.isMesh && c.geometry && c.geometry.type === 'BoxGeometry' && !c.__mcChico) {
        c.scale.set(0.3, 0.3, 0.3);
        c.__mcChico = 1;
      }
    }
  }
  setInterval(tick, 500);
})();

/* ============================================================
   LA CANTIDAD DE CADA HUECO, NO LA SUMA - v740 (Sam, 13 dic)
   En la ventana de la mochila el renglon de bloques sumaba barra + mochila
   (Piedra 82 = 64 de la barra + 18 de la mochila). Ahora ese renglon muestra
   lo que hay en el hueco de la barra; el sobrante se ve en su casilla del
   inventario de 27.
   ============================================================ */
(function () {
  'use strict';
  if (window.__mc36Paleta) return;
  window.__mc36Paleta = 1;
  function paso() {
    try {
      var g = document.getElementById('invgrid');
      if (!g || getComputedStyle(g).display === 'none') return;
      var E = window.__mc36Estado ? window.__mc36Estado() : null;
      if (!E) return;
      var T = (window.__w && window.__w.TYPES) || {}, porNombre = {}, k;
      for (k in T) { if (T[k] && T[k].n) porNombre[T[k].n] = +k; }
      var S = {}, i, e;
      for (i = 0; i < E.barra.length; i++) { e = E.barra[i]; if (e) S[e.id] = (S[e.id] || 0) + e.n; }
      var bs = g.querySelectorAll('button'), j;
      for (i = 0; i < bs.length; i++) {
        var b = bs[i], t = b.getAttribute('title') || '', id = porNombre[t];
        if (id === undefined) continue;
        var n = S[id] || 0, mio = null, kids = b.children;
        for (j = 0; j < kids.length; j++) {
          var lb = kids[j];
          if (lb.tagName === 'CANVAS') continue;
          if (lb.className === 'mc36p') { mio = lb; continue; }
          if (/^[0-9]+$/.test((lb.textContent || '').trim())) lb.style.display = 'none';
        }
        if (!mio) {
          mio = document.createElement('div');
          mio.className = 'mc36p';
          mio.style.cssText = 'position:absolute;left:1px;right:1px;top:1px;text-align:center;font:800 10px/11px sans-serif;color:#fff;text-shadow:1px 1px 0 #000;pointer-events:none';
          b.appendChild(mio);
        }
        var txt = n > 0 ? String(n) : '';
        if (mio.textContent !== txt) mio.textContent = txt;
      }
    } catch (err) { window.__mc36PaletaErr = String(err); }
  }
  setInterval(paso, 250);
  paso();
})();
/* ---- TOCAR PARA AGARRAR Y TOCAR PARA SOLTAR (como Minecraft) ---- */
(function () {
  'use strict';
  if (window.__mc36Tap) return;
  window.__mc36Tap = 1;
  /* v755 - la casilla de donde se levanta el monton se dibuja vacia mientras
     el monton esta en la mano (antes se veia en los dos sitios). */
  window.__mc36ManoEn = function () { return held ? (held.z + '|' + held.i) : ''; };
  var held = null, fant = null;

  function abierto() {
    var g = document.getElementById('invgrid');
    return !!(g && getComputedStyle(g).display !== 'none');
  }
  function celda(x, y) {
    var e = document.elementFromPoint(x, y);
    if (!e || !e.closest) return null;
    var b = e.closest('#bar button');
    if (b && b.dataset.i !== undefined) return { z: 'bar', i: +b.dataset.i, el: b };
    var c = e.closest('[data-s27]');
    if (c) return { z: 'inv', i: +c.dataset.s27, el: c };
    var v = e.closest('[data-b9]');
    if (v) return { z: 'bar', i: +v.dataset.b9, el: v };
    return null;
  }
  function datos(z, i) {
    var E = window.__mc36Estado ? window.__mc36Estado() : null;
    if (!E) return null;
    return ((z === 'bar') ? E.barra : E.inv)[i] || null;
  }
  function quitaFant() {
    if (fant && fant.parentNode) fant.parentNode.removeChild(fant);
    fant = null;
  }
  function pintaFant(x, y) {
    if (!fant) {
      var src = null;
      if (held.z === 'bar') src = document.querySelector('#bar button[data-i="' + held.i + '"]');
      else src = document.querySelector('#mc36inv [data-s27="' + held.i + '"]');
      var cv = src ? src.querySelector('canvas') : null;
      fant = document.createElement('div');
      fant.style.cssText = 'position:fixed;z-index:2147483600;width:44px;height:44px;pointer-events:none;opacity:.92;transform:translate(-50%,-50%);border:2px solid #3b3b3b;background:#8b8b8b;display:flex;align-items:center;justify-content:center';
      if (cv) {
        var c2 = document.createElement('canvas');
        c2.width = 16; c2.height = 16;
        c2.style.cssText = 'width:32px;height:32px;image-rendering:pixelated';
        try { c2.getContext('2d').drawImage(cv, 0, 0, 16, 16); } catch (e) {}
        fant.appendChild(c2);
      }
      var n = document.createElement('div');
      n.textContent = held.n;
      n.style.cssText = 'position:absolute;right:2px;bottom:0;font:800 12px sans-serif;color:#fff;text-shadow:1px 1px 0 #000';
      fant.appendChild(n);
      document.body.appendChild(fant);
    }
    fant.style.left = x + 'px';
    fant.style.top = y + 'px';
  }
  /* el motor abre la ventana con #inv { display:flex } y la cierra poniendo
     #inv { display:none } en el mismo toque de la barra. Aqui se vuelve a
     abrir despues de ese cierre, un instante mas tarde, para poder soltar. */
  function abreMochila() {
    var i = document.getElementById('inv');
    if (!i) return false;
    i.style.display = 'flex';
    i.style.pointerEvents = '';
    return true;
  }
  function reabre() { setTimeout(function () { if (!abierto()) abreMochila(); }, 90); }
  function devuelve() { held = null; quitaFant(); }
  function levanta(z, i, x, y) {
    var d = datos(z, i);
    if (!d) return false;
    held = { z: z, i: i, id: d.id, n: d.n };
    pintaFant(x, y);
    return true;
  }
  window.__mc36TocaBarra = function (i, x, y) {
    if (held) { sueltaEn('bar', i, x, y); return; }
    if (datos('bar', i)) levanta('bar', i, x, y);
    try { if (window.__juego && __juego.slot) __juego.slot(i); } catch (e) {}
  };
  function sueltaEn(z, i, fx, fy) {
    window.__ultimoSuelta={z:z, i:i, held:held?{z:held.z,i:held.i,n:held.n}:null};
    if (!held) return;
    if (held.z === z && held.i === i) { devuelve(); return; }
    var r = window.__mc36Mueve ? window.__mc36Mueve({ z: held.z, i: held.i }, { z: z, i: i }) : null;
    if (r && r.quedo) { held = { z: r.quedo.z, i: r.quedo.i, id: r.quedo.id, n: r.quedo.n }; quitaFant(); pintaFant(fx, fy); return; }
    devuelve();
  }
  document.addEventListener('pointermove', function (ev) {
    if (held && fant) pintaFant(ev.clientX, ev.clientY);
  }, true);
  /* con la mochila abierta, tocar la barra de abajo cerraba la ventana y no se
     podia soltar nada ahi. Se corta ese cierre: la barra sigue respondiendo
     porque el toque del hueco lo pone en la mano este mismo archivo. */
  /* el toque en la barra de abajo cierra la ventana de la mochila (lo hace el
     motor al final del toque). Con la mochila abierta, ese toque se queda en
     la mochila: no se deja pasar al motor, y el hueco lo pone en la mano este
     mismo archivo. Cerrar con la X sigue igual. */
  function corta(ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (abierto() && t.closest('#bar button')) { ev.stopPropagation(); ev.preventDefault(); }
  }
  ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend'].forEach(function (tn) {
    document.addEventListener(tn, corta, true);
  });
  document.addEventListener('pointerup', function (ev) {
    var c = celda(ev.clientX, ev.clientY);
    if (held) {
      if (c) sueltaEn(c.z, c.i, ev.clientX, ev.clientY);
      else devuelve();
      return;
    }
    if (!c || !abierto()) return;
    if (ev.shiftKey && window.__mc36Manda) { window.__mc36Manda(c.z, c.i); return; }
    if (datos(c.z, c.i)) {
      var ok = levanta(c.z, c.i, ev.clientX, ev.clientY);
      /* tocar la barra con la mochila abierta cierra la ventana: si acabas de
         agarrar algo de la barra, la ventana vuelve a abrirse para poder soltarlo */
      if (ok && c.z === 'bar') reabre();
    }
  }, true);
  setInterval(function () {
    if (abierto()) {
      document.querySelectorAll('#mc36inv [data-s27], #bar button').forEach(function (e) {
        e.style.touchAction = 'none';
      });
    }
  }, 600);
})();


/* ---- la barra de 9 dentro de la ventana de la mochila (v747) ----
   Sam: en Minecraft de celular la barra se ve dentro del inventario y ahi se
   mueve todo. Estos 9 huecos son de este archivo: se agarra y se suelta aqui,
   y la barra de abajo del juego no se toca. */
(function () {
  'use strict';
  if (window.__mc36Barra9) return;
  window.__mc36Barra9 = 1;
  function pinta() {
    var g = document.getElementById('invgrid');
    if (!g || getComputedStyle(g).display === 'none') {
      var viejo = document.getElementById('mc36barra'); if (viejo) viejo.remove();
      return;
    }
    var E = window.__mc36Estado ? window.__mc36Estado() : null;
    if (!E) return;
    var caja = document.getElementById('mc36barra');
    if (!caja) {
      caja = document.createElement('div');
      caja.id = 'mc36barra';
      caja.style.cssText = 'grid-column:1/-1;display:grid;grid-template-columns:repeat(9,1fr);gap:3px;margin:0 0 10px';
      var h = document.createElement('div');
      h.textContent = 'Barra (9)';
      h.style.cssText = 'grid-column:1/-1;font:800 12px system-ui;color:#333';
      caja.appendChild(h);
      for (var i = 0; i < 9; i++) {
        var c = document.createElement('div');
        c.dataset.b9 = i;
        c.style.cssText = 'position:relative;aspect-ratio:1/1;border:2px solid #4a4a4a;background:#9a9a9a;display:flex;align-items:center;justify-content:center;touch-action:none';
        caja.appendChild(c);
      }
      g.insertBefore(caja, g.firstChild);
    }
    if (g.firstChild !== caja) { g.insertBefore(caja, g.firstChild); }
    for (var k = 0; k < 9; k++) {
      var cel = caja.querySelector('[data-b9="' + k + '"]');
      if (!cel) continue;
      var e = E.barra[k] || null;
      var enManoB = (window.__mc36ManoEn && window.__mc36ManoEn() === ('bar|' + k));
      var firma = enManoB ? 'mano' : (e ? (e.id + ':' + e.n) : '');
      if (enManoB) e = null;
      if (cel.dataset.f === firma) continue;
      cel.dataset.f = firma;
      cel.innerHTML = '';
      if (e) {
        var src = document.querySelector('#bar button[data-i="' + k + '"] canvas');
        var cv = document.createElement('canvas');
        cv.width = 16; cv.height = 16;
        cv.style.cssText = 'width:100%;height:100%;image-rendering:pixelated';
        if (src) { try { cv.getContext('2d').drawImage(src, 0, 0, 16, 16); } catch (er) {} }
        cel.appendChild(cv);
        var d = document.createElement('div');
        d.textContent = e.n;
        d.style.cssText = 'position:absolute;right:2px;bottom:0;font:800 11px sans-serif;color:#fff;text-shadow:1px 1px 0 #000';
        cel.appendChild(d);
      }
    }
  }
  setInterval(pinta, 350);
})();

/* ============================================================
   MOCHILA COMO MINECRAFT - v762 (Sam, 13 dic 2026)
   Sam, con captura de su telefono: "Todos muestran la misma seccion junta",
   "la barra de secciones no es lateral con iconos con nombres como en
   Minecraft", "Objetos nuevos sigue con tarjetas enormes", "la ventana de la
   mochila no deja ver la barra inferior".

   Como queda, sin tocar la barra de 9 del juego ni sus numeros:
   1) Columna de secciones a la izquierda, dentro de la misma ventana: cada
      una con el icono real de un bloque suyo y su nombre. La seccion activa
      se distingue sin leer (fondo naranja del motor + marco amarillo).
   2) Al tocar una seccion cambia la cuadricula completa: cada seccion muestra
      SOLO sus objetos. Si no hay ninguno, la cuadricula se ve vacia.
   3) Cuadricula de huecos chicos e iguales (30 px) en todas las secciones.
      Los nombres no agrandan la casilla.
   4) La ventana no tapa la barra de abajo del juego: su alto se corta justo
      antes de la barra, y lo que no cabe se desplaza dentro de la ventana.
   5) Los bloques extra de bloques-extra.js (arenisca, menas, escaleras,
      barandilla, hierro) no estan en las 6 secciones del motor: aqui se les
      asigna la suya, asi que no se cuelan en las demas. Sus botones siguen
      todos y siguen eligiendo el bloque.
   ============================================================ */
(function () {
  'use strict';
  if (window.__mc760) return;
  window.__mc760 = 1;

  var CEL = 30;   /* lado de cada casilla, igual en todas las secciones */

  /* seccion de cada bloque extra (ids 40-57 de bloques-extra.js) */
  var SECC_EXTRA = { 40: 'Piedras', 41: 'Piedras', 42: 'Piedras', 43: 'Piedras',
                     44: 'Piedras', 45: 'Piedras', 46: 'Piedras', 47: 'Piedras',
                     48: 'Piedras', 49: 'Piedras', 50: 'Maderas', 51: 'Maderas',
                     52: 'Maderas', 53: 'Maderas', 54: 'Maderas',
                     56: 'Piedras', 57: 'Piedras' };

  function caja() { return document.getElementById('inv'); }
  function rejilla() { return document.getElementById('invgrid'); }

  var ICONOS = {};        /* nombre de seccion -> dataURL de su icono */
  var probadas = {};      /* secciones ya intentadas, para no repetir */
  var cosechando = false;

  function estilo() {
    if (document.getElementById('mc760Estilo')) return;
    var st = document.createElement('style');
    st.id = 'mc760Estilo';
    st.textContent =
      '#inv .box{padding:8px !important;width:min(96vw,460px) !important;overflow:hidden !important}' +
      '#inv h3{margin:0 0 4px !important;font-size:12px !important;padding-right:36px}' +
      '#mcSecCuerpo{display:flex !important;gap:6px !important;flex:1 1 auto !important;min-height:0 !important;align-items:stretch !important}' +
      '#mcSecCol{display:flex !important;flex-direction:column !important;gap:4px !important;flex:0 0 96px !important;width:96px !important;' +
        'overflow-y:auto !important;margin:0 !important;overscroll-behavior:contain !important}' +
      '#mcSecCol>button{display:flex !important;flex-direction:row !important;align-items:center !important;gap:4px !important;' +
        'width:100% !important;text-align:left !important;font:800 9px/10px system-ui !important;padding:3px 4px !important;' +
        'border-width:2px !important;border-radius:5px !important;overflow:hidden !important}' +
      '#mcSecDer{flex:1 1 auto !important;min-width:0 !important;display:flex !important;flex-direction:column !important;' +
        'overflow-y:auto !important;overscroll-behavior:contain !important}' +
      '#inv .grid{grid-template-columns:repeat(9,' + CEL + 'px) !important;gap:3px !important;' +
        'justify-content:center !important;align-content:start !important;overflow:visible !important}' +
      '#inv .grid button{aspect-ratio:1 !important;min-height:0 !important;width:' + CEL + 'px !important;height:' + CEL + 'px !important;' +
        'padding:1px !important;border-width:2px !important;overflow:hidden !important}' +
      '#inv .grid button>div{font:800 6px/7px sans-serif !important;bottom:0 !important;padding:0 1px !important}' +
      '#invgrid>#mc36barra{order:1}' +
      '#invgrid>#mcSecTit{order:2}' +
      '#invgrid>button,#invgrid>#mcxInvHead{order:3}' +
      '#invgrid>#mc36inv{order:4}' +
      '#mc36barra,#mc36inv{grid-template-columns:repeat(9,' + CEL + 'px) !important;gap:3px !important;justify-content:center !important;margin:0 0 5px !important}' +
      '#mc36barra>div,#mc36inv>div{width:' + CEL + 'px !important;height:' + CEL + 'px !important}' +
      '#mc36barra>div:first-child,#mc36inv>div:first-child{width:auto !important;height:auto !important}' +
      '#mcMochilaNuevos{margin-top:4px !important}' +
      '#mcMochilaNuevos>div:last-child{grid-template-columns:repeat(9,' + CEL + 'px) !important;gap:3px !important;justify-content:center !important}';
    document.head.appendChild(st);
  }

  /* el div sin id que el motor pone antes de la cuadricula: las 6 secciones */
  function contenedorPestanas() {
    /* ya armada la ventana, la columna es esta */
    var col = document.getElementById('mcSecCol');
    if (col && col.querySelectorAll('button').length >= 2) return col;
    var g = rejilla();
    if (!g || !g.parentNode) return null;
    var kids = g.parentNode.children, i, c, bs;
    for (i = 0; i < kids.length; i++) {
      c = kids[i];
      /* la columna se reconoce por su id: al armarla se le pone #mcSecCol */
      if (c === g || c.tagName !== 'DIV') continue;
      if (c.id && c.id !== 'mcSecCol') continue;
      bs = c.querySelectorAll('button');
      if (bs.length >= 2 && bs.length <= 8) return c;
    }
    return null;
  }
  function pestanas() {
    var c = contenedorPestanas();
    return c ? Array.prototype.slice.call(c.querySelectorAll('button')) : [];
  }

  /* la ventana se arma una vez: columna de secciones a la izquierda y, a la
     derecha, la cuadricula con la barra de 9, la seccion y el inventario */
  function arma() {
    var i = caja();
    if (!i) return;
    var box = i.querySelector('.box');
    var g = rejilla();
    var tabs = contenedorPestanas();
    if (!box || !g || !tabs) return;
    if (box.querySelector('#mcSecCuerpo')) return;
    var cuerpo = document.createElement('div');
    cuerpo.id = 'mcSecCuerpo';
    var der = document.createElement('div');
    der.id = 'mcSecDer';
    box.insertBefore(cuerpo, tabs);
    cuerpo.appendChild(tabs);
    cuerpo.appendChild(der);
    tabs.id = 'mcSecCol';
    der.appendChild(g);
    var s = document.getElementById('mcMochilaNuevos');
    if (s) der.appendChild(s);
  }

  var ultimaActiva = '';
  function activa() {
    var bs = pestanas(), i, b, bg;
    for (i = 0; i < bs.length; i++) {
      b = bs[i];
      bg = getComputedStyle(b).backgroundColor || '';
      if (bg === 'rgb(196, 122, 26)') { ultimaActiva = (b.textContent || '').trim(); return ultimaActiva; }
    }
    return ultimaActiva;
  }

  /* el icono de cada seccion se saca del propio motor: se abre su cuadricula
     un instante, se copia el dibujo del primer bloque y se vuelve a la que
     estaba. Todo en el mismo instante, antes de que se dibuje la ventana. */
  function cosecha() {
    if (cosechando) return;
    var bs = pestanas();
    if (!bs.length) return;
    var orig = activa() || '';
    var falta = false, k;
    for (k = 0; k < bs.length; k++) {
      var nm = (bs[k].textContent || '').trim();
      if (!ICONOS[nm] && !probadas[nm]) { falta = true; break; }
    }
    if (!falta) return;
    cosechando = true;
    try {
      bs.forEach(function (b) {
        var n = (b.textContent || '').trim();
        if (ICONOS[n] || probadas[n]) return;
        probadas[n] = 1;
        try { b.click(); } catch (e) {}
        var g = rejilla();
        var f = g && g.querySelector('button:not([data-mcx])');
        var cv = f && f.querySelector('canvas');
        if (cv) {
          try {
            var c = document.createElement('canvas');
            c.width = c.height = 18;
            c.getContext('2d').drawImage(cv, 0, 0, 18, 18);
            ICONOS[n] = c.toDataURL();
          } catch (e) {}
        }
      });
      var back = null;
      for (k = 0; k < bs.length; k++) { if ((bs[k].textContent || '').trim() === orig) { back = bs[k]; break; } }
      if (!back) back = bs[0];
      if (back) { try { back.click(); } catch (e) {} }
    } finally { cosechando = false; }
  }

  /* la columna: icono y nombre, y la seccion activa marcada */
  function pintaColumna(act) {
    var bs = pestanas(), i, b, n, cv;
    for (i = 0; i < bs.length; i++) {
      b = bs[i];
      n = (b.textContent || '').trim();
      cv = b.querySelector('canvas.mcico');
      if (!cv && ICONOS[n]) {
        var im = new Image();
        im.className = 'mcico';
        im.width = 18; im.height = 18;
        im.style.cssText = 'width:18px;height:18px;image-rendering:pixelated;flex:0 0 18px;border-radius:3px;border:1px solid #0006';
        im.src = ICONOS[n];
        b.insertBefore(im, b.firstChild);
      }
      if (n === act) {
        b.style.boxShadow = '0 0 0 2px #f5c211 inset';
        b.style.opacity = '1';
      } else {
        b.style.boxShadow = 'none';
        b.style.opacity = '.9';
      }
    }
  }

  /* cada seccion muestra solo sus objetos */
  function filtra(act) {
    var g = rejilla();
    if (!g || !act) return 0;
    var bs = g.querySelectorAll('button[data-mcx]'), i, b, sec, vistos = 0;
    for (i = 0; i < bs.length; i++) {
      b = bs[i];
      sec = SECC_EXTRA[+b.dataset.mcx] || '';
      if (sec === act) { b.style.display = ''; vistos++; }
      else { b.style.display = 'none'; }
    }
    var h = document.getElementById('mcxInvHead');
    if (h) h.style.display = 'none';
    /* los del motor que si son de la seccion */
    var propios = g.querySelectorAll('button:not([data-mcx])');
    for (i = 0; i < propios.length; i++) { if (propios[i].style.display !== 'none') vistos++; }
    return vistos;
  }

  /* renglon que dice que seccion estas viendo y cuantos objetos tiene */
  function titulo(act, n) {
    var g = rejilla();
    if (!g) return;
    var t = document.getElementById('mcSecTit');
    if (!t) {
      t = document.createElement('div');
      t.id = 'mcSecTit';
      t.style.cssText = 'grid-column:1/-1;font:800 10px/12px system-ui;color:#333;margin:2px 0 0';
      g.appendChild(t);
    }
    var txt = act + ' · ' + n + (n === 1 ? ' objeto' : ' objetos');
    if (t.textContent !== txt) t.textContent = txt;
  }

  /* la ventana no tapa la barra de abajo del juego */
  function alto() {
    var i = caja();
    if (!i) return;
    var box = i.querySelector('.box');
    if (!box) return;
    var bar = document.getElementById('bar');
    var br = bar ? bar.getBoundingClientRect() : null;
    if (!br || br.height <= 0) return;
    var r = box.getBoundingClientRect();
    if (r.height <= 0) return;
    var centro = r.top + r.height / 2;
    var maxH = Math.floor(2 * (br.top - 8 - centro));
    if (maxH < 160) maxH = 160;
    if (box.__mc760h !== maxH) {
      box.__mc760h = maxH;
      box.style.setProperty('max-height', maxH + 'px', 'important');
    }
  }

  function paso() {
    var i = caja();
    if (!i || getComputedStyle(i).display === 'none') return;
    estilo();
    arma();
    alto();
    cosecha();
    var act = activa();
    pintaColumna(act);
    if (act) titulo(act, filtra(act));
  }

  /* al cambiar de seccion el motor borra la cuadricula entera: se vuelve a
     pasar enseguida para que no quede un hueco en blanco */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (!t.closest('#mcSecCol')) return;
    setTimeout(paso, 0); setTimeout(paso, 60); setTimeout(paso, 200);
  }, true);

  setInterval(paso, 300);
  window.__mc760Estado = function () {
    return { activa: activa(), iconos: Object.keys(ICONOS), extra: SECC_EXTRA };
  };
})();
