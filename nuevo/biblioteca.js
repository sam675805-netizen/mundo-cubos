/*! biblioteca.js - Mundo Cubos
 *  Biblioteca del menu: piezas, texturas, packs y avatares a demanda.
 *  No pide nada al arrancar: el manifiesto y las miniaturas se piden al abrir.
 *  Si algo falla, avisa y el juego sigue igual.  __biblioteca.abrir() / cerrar()
 */
(function () {
  if (window.__biblioteca) return;
  var ov = null, cuerpo = null, tabsEl = null, manifiesto = null, cargando = false, tab = 'texturas';
  var CATS = [
    { id: 'texturas', nombre: 'Texturas', listo: true },
    { id: 'piezas', nombre: 'Piezas', listo: false },
    { id: 'packs', nombre: 'Packs', listo: false },
    { id: 'avatares', nombre: 'Avatares', listo: false }
  ];
  function T() { return window.__texturas || null; }
  function aviso(t) {
    try {
      var d = document.createElement('div');
      d.textContent = t;
      d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(14px,env(safe-area-inset-bottom)) + 14px);z-index:80;background:rgba(0,0,0,.82);color:#fff;font:700 12px system-ui,sans-serif;padding:8px 14px;border-radius:10px;pointer-events:none';
      document.body.appendChild(d);
      setTimeout(function () { d.remove(); }, 1800);
    } catch (e) {}
  }
  function chip() {
    if (document.getElementById('bBib')) return;
    var b = document.createElement('button');
    b.id = 'bBib';
    b.setAttribute('aria-label', 'Biblioteca');
    b.textContent = 'Biblioteca';
    b.style.cssText = 'position:fixed;left:8px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 10px);z-index:36;padding:7px 11px;border-radius:12px;border:2px solid #2b2b2b;background:#1f4b8a;color:#fff;font:800 12px system-ui,sans-serif;touch-action:manipulation;display:none';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); abrir(); });
    document.body.appendChild(b);
    var vis = function () {
      try {
        var sel = document.getElementById('wsel');
        var enMenu = !!sel && sel.offsetParent !== null;
        b.style.display = enMenu ? 'block' : 'none';
      } catch (e) {}
    };
    vis(); setInterval(vis, 600);
  }
  function fila(html, css) {
    var d = document.createElement('div');
    if (css) d.style.cssText = css;
    if (html != null) d.innerHTML = html;
    return d;
  }
  function monta() {
    if (ov) return;
    ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0a0c0e;display:none;flex-direction:column;padding:calc(max(10px,env(safe-area-inset-top))) 12px calc(max(10px,env(safe-area-inset-bottom)))';
    var cab = document.createElement('div');
    cab.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px';
    var tt = document.createElement('div');
    tt.textContent = 'Biblioteca';
    tt.style.cssText = 'color:#fff;font:800 16px system-ui,sans-serif';
    var x = document.createElement('button');
    x.textContent = '\u00d7';
    x.style.cssText = 'width:38px;height:38px;border-radius:10px;border:2px solid #333;background:#1b1e22;color:#fff;font:800 18px system-ui,sans-serif';
    x.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); cerrar(); });
    cab.appendChild(tt); cab.appendChild(x);
    tabsEl = document.createElement('div');
    tabsEl.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px';
    cuerpo = document.createElement('div');
    cuerpo.style.cssText = 'flex:1;overflow:auto;-webkit-overflow-scrolling:touch';
    ov.appendChild(cab); ov.appendChild(tabsEl); ov.appendChild(cuerpo);
    ov.addEventListener('pointerdown', function (e) { if (e.target === ov) cerrar(); });
    document.body.appendChild(ov);
  }
  function pintaTabs() {
    tabsEl.innerHTML = '';
    CATS.forEach(function (c) {
      var b = document.createElement('button');
      b.textContent = c.nombre + (c.listo ? '' : ' \u00b7 pronto');
      b.disabled = !c.listo;
      b.style.cssText = 'padding:7px 11px;border-radius:10px;border:2px solid ' + (tab === c.id ? '#3f7fd0' : '#2b2b2b') + ';background:' + (tab === c.id ? '#1f4b8a' : '#15181b') + ';color:' + (c.listo ? '#fff' : '#777') + ';font:800 12px system-ui,sans-serif';
      if (c.listo) b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); tab = c.id; pinta(); });
      tabsEl.appendChild(b);
    });
  }
  function pinta() {
    pintaTabs();
    cuerpo.innerHTML = '';
    if (tab === 'texturas') return pintaTexturas();
    cuerpo.appendChild(fila('<div style="color:#aaa;font:600 13px system-ui,sans-serif;padding:10px">Esta categor\u00eda llega con el manifiesto de la biblioteca.</div>'));
  }
  function pintaTexturas() {
    var t = T();
    if (!t) {
      cuerpo.appendChild(fila('<div style="color:#f88;font:700 13px system-ui,sans-serif;padding:10px">La biblioteca de texturas no est\u00e1 disponible.</div>'));
      return;
    }
    var tipos = [];
    try { tipos = t.tipos() || []; } catch (e) { tipos = []; }
    if (!tipos.length) {
      cuerpo.appendChild(fila('<div style="color:#aaa;font:600 13px system-ui,sans-serif;padding:10px">No hay texturas cargadas.</div>'));
      return;
    }
    var el = t.elegidas ? t.elegidas() : {};
    tipos.forEach(function (tp) {
      var r = document.createElement('div');
      r.style.cssText = 'margin:0 0 8px;border:2px solid #23262a;border-radius:12px;background:#101214;overflow:hidden';
      var cab = document.createElement('button');
      var nom = tp.nombre || tp.id;
      var el2 = el[tp.id];
      var nomVar = '';
      if (el2) (tp.variantes || []).forEach(function (v) { if (v.id === el2) nomVar = v.nombre; });
      cab.innerHTML = '<span style="float:right;color:' + (nomVar ? '#8fd18f' : '#888') + ';font-weight:700">' + (nomVar ? nomVar : 'motor') + '</span>' + nom;
      cab.style.cssText = 'display:block;width:100%;text-align:left;padding:12px;border:0;background:transparent;color:#fff;font:800 13px system-ui,sans-serif';
      var cont = document.createElement('div');
      cont.style.cssText = 'display:none;padding:0 10px 10px;flex-wrap:wrap;gap:6px';
      (tp.variantes || []).forEach(function (v) {
        var b = document.createElement('button');
        b.textContent = v.nombre || v.id;
        b.style.cssText = 'padding:7px 10px;border-radius:9px;border:2px solid ' + (el2 === v.id ? '#3f7fd0' : '#2b2b2b') + ';background:' + (el2 === v.id ? '#1f4b8a' : '#171a1d') + ';color:#fff;font:700 11px system-ui,sans-serif;text-align:left';
        b.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          try {
            t.elegir(tp.id, v.id);
            aviso(nom + ': ' + (v.nombre || v.id));
            pintaTexturas();
          } catch (err) { aviso('No se pudo aplicar ' + (v.nombre || v.id)); }
        });
        cont.appendChild(b);
      });
      cab.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        cont.style.display = cont.style.display === 'none' ? 'flex' : 'none';
      });
      r.appendChild(cab); r.appendChild(cont);
      cuerpo.appendChild(r);
    });
  }
  function abrir() { monta(); ov.style.display = 'flex'; pinta(); }
  function cerrar() { if (ov) ov.style.display = 'none'; }
  window.__biblioteca = { abrir: abrir, cerrar: cerrar, manifiesto: function () { return manifiesto; } };
  if (document.readyState !== 'loading') chip(); else document.addEventListener('DOMContentLoaded', chip);
})();
