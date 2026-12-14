/* aviso-franja.js v1 — una sola franja de avisos, arriba y chica.
   No cambia la logica del juego: los avisos se siguen creando igual que antes.
   Aqui solo se ocultan los globos viejos, que tapaban el centro de la pantalla,
   y su texto se copia a una franja unica arriba: un aviso a la vez, el nuevo
   reemplaza al anterior y se va solo a los pocos segundos.
   El aviso de version nueva se queda hasta que se recargue (prio 2). */
(function () {
  'use strict';
  if (window.__franja) return;

  var D = document;
  var OCULTAR = '#tip,#mapaFFaviso,#mapaFFfuera,#ambAviso,#camAviso,#elevAviso,#pcAviso,#mcVozAviso,#mcCifAviso,.mcdr-aviso';
  var CSS =
    OCULTAR + '{display:none!important}' +
    '#avisoFranja{position:fixed;left:50%;transform:translateX(-50%);top:6px;' +
      'top:calc(max(4px,env(safe-area-inset-top)) + 2px);' +
      'max-width:min(calc(100vw - 210px),60vw);box-sizing:border-box;' +
      'padding:3px 9px;border-radius:9px;background:rgba(12,16,22,.82);' +
      'border:1px solid rgba(255,255,255,.24);color:#fff;' +
      'font:700 11px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;' +
      'text-align:center;text-shadow:0 1px 0 #000;z-index:9998;' +
      'pointer-events:none;overflow:hidden;display:-webkit-box;' +
      '-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word}' +
    '#avisoFranja.af-rojo{background:rgba(150,20,20,.92);border-color:#ff8a8a}' +
    '#avisoFranja.af-click{pointer-events:auto;cursor:pointer}';

  /* que aviso es cada elemento y cuanto dura: los mismos tiempos de antes */
  var PORID = {
    tip:          {ms: 3500},
    mapaFFaviso:  {ms: 4200},
    mapaFFfuera:  {prio: 1, persist: true, rojo: true},
    ambAviso:     {ms: 1400},
    elevAviso:    {ms: 2200},
    camAviso:     {ms: 1800},
    pcAviso:      {ms: 1100},
    mcVozAviso:   {ms: 2200},
    mcCifAviso:   {ms: 4200}
  };
  var PORCLASE = {'mcdr-aviso': {ms: 1800}};

  var el = null, actual = null, timer = 0, vigia = 0;

  function asegurar() {
    if (!D.getElementById('avisoFranjaCss')) {
      var st = D.createElement('style');
      st.id = 'avisoFranjaCss';
      st.textContent = CSS;
      (D.head || D.documentElement).appendChild(st);
    }
    if (el && el.parentNode) return;
    el = D.createElement('div');
    el.id = 'avisoFranja';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.style.display = 'none';
    el.addEventListener('click', function () {
      if (!actual || !actual.onClick) return;
      try { actual.onClick(); } catch (e) {}
    });
    (D.body || D.documentElement).appendChild(el);
  }

  function sitio() {
    /* en apaisado el centro de arriba lo ocupan la fila de armas y el boton de
       camara: la franja baja justo debajo. En vertical va pegada al borde. */
    var apaisado = window.innerWidth > window.innerHeight;
    el.style.top = apaisado
      ? 'calc(max(4px,env(safe-area-inset-top)) + 60px)'
      : 'calc(max(4px,env(safe-area-inset-top)) + 2px)';
  }

  function pinta() {
    asegurar();
    sitio();
    if (!actual) {
      el.style.display = 'none';
      el.className = '';
      el.textContent = '';
      return;
    }
    el.className = (actual.rojo ? 'af-rojo ' : '') + (actual.onClick ? 'af-click' : '');
    if (el.textContent !== actual.txt) el.textContent = actual.txt;
    el.style.display = '-webkit-box';
  }

  function poner(txt, o) {
    txt = String(txt == null ? '' : txt).replace(/\s+/g, ' ').trim();
    if (!txt) return;
    o = o || {};
    var prio = o.prio || 0;
    if (actual && actual.prio > prio) return;                 /* manda el aviso importante */
    if (actual && actual.txt === txt && actual.src === o.src) return;   /* mismo aviso: no se repinta */
    actual = {txt: txt, prio: prio, src: o.src || '', rojo: !!o.rojo, onClick: o.onClick || null, estado: o.estado || null};
    pinta();
    vigilar();
    clearTimeout(timer);
    if (!o.persist) timer = setTimeout(function () { actual = null; pinta(); }, o.ms || 3200);
  }

  function soltar(src) {          /* el juego cerro ese aviso */
    if (actual && actual.src === src) { clearTimeout(timer); actual = null; pinta(); }
  }

  /* avisos persistentes que cambian con el estado (version nueva: dentro del
     mundo no se ofrece recargar, en el menu si) */
  function vigilar() {
    clearInterval(vigia);
    vigia = 0;
    if (!actual || !actual.estado) return;
    vigia = setInterval(function () {
      if (!actual || !actual.estado) { clearInterval(vigia); vigia = 0; return; }
      var e = null;
      try { e = actual.estado(); } catch (err) { return; }
      if (!e) return;
      var txt = e.txt || actual.txt, clic = e.onClick || null;
      if (txt === actual.txt && clic === actual.onClick) return;
      actual.txt = txt;
      actual.onClick = clic;
      pinta();
    }, 1200);
  }

  function reglaDe(n) {
    if (!n || n.nodeType !== 1) return null;
    if (n.id && PORID[n.id]) return {sel: '#' + n.id, o: PORID[n.id]};
    if (n.classList) {
      for (var c in PORCLASE) if (n.classList.contains(c)) return {sel: '.' + c, o: PORCLASE[c]};
    }
    return null;
  }

  function mirar(n) {
    var r = reglaDe(n);
    if (!r) return;
    var o = r.o, txt = n.textContent || '';
    if (n.style && n.style.display === 'none') { soltar(r.sel); return; }
    if (!txt.trim()) return;
    poner(txt, {prio: o.prio || 0, ms: o.ms, persist: o.persist, rojo: o.rojo, src: r.sel});
  }

  function lote(recs) {
    for (var i = 0; i < recs.length; i++) {
      var rec = recs[i], t = rec.target;
      if (el && t && el.contains(t)) continue;
      if (rec.type === 'childList') {
        for (var j = 0; j < rec.addedNodes.length; j++) mirar(rec.addedNodes[j]);
        mirar(t.nodeType === 1 ? t : t.parentNode);
      } else if (rec.type === 'characterData') {
        mirar(t.parentNode);
      } else {
        mirar(t);
      }
    }
  }

  function arrancar() {
    asegurar();
    try {
      new MutationObserver(lote).observe(D.documentElement,
        {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style']});
    } catch (e) {}
    var t = D.getElementById('tip');   /* el aviso que ya estaba puesto al cargar */
    if (t && (t.textContent || '').trim()) poner(t.textContent, {ms: 5000, src: '#tip'});
  }

  window.addEventListener('resize', function () { try { if (el) sitio(); } catch (e) {} });
  window.addEventListener('orientationchange', function () { try { if (el) sitio(); } catch (e) {} });
  window.__franja = function (txt, o) { poner(txt, o || {}); };
  window.__franja.quitar = function () { clearTimeout(timer); clearInterval(vigia); vigia = 0; actual = null; pinta(); };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
