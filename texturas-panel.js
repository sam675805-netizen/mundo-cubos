/*!
 * texturas-panel.js - Mundo Cubos
 * Lista de texturas por tipo, encima de texturas-biblioteca.js.
 *
 *   __texPanel.abrir() / cerrar() / actualizar()
 *
 * Se pinta con __texturas.tipos() (no baja nada). Al desplegar un tipo se
 * llama a __texturas.abrir(tipo) y solo entonces se pide esa hoja. Al tocar
 * una variante, __texturas.elegir(tipo, id).
 */
(function () {
  'use strict';

  var COLS = 8, CS = 32;
  var abierto = false, ov = null, lista = null, cargando = {}, hojas = {};

  function css() {
    if (document.getElementById('texPanelCss')) return;
    var s = document.createElement('style');
    s.id = 'texPanelCss';
    s.textContent = [
      '#texPanelOv{position:fixed;inset:0;background:#000a;z-index:30;display:none;align-items:flex-end;justify-content:center}',
      '#texPanelOv.on{display:flex}',
      '#texPanel{width:100%;max-width:520px;max-height:84vh;background:#181818;color:#eee;border-radius:14px 14px 0 0;display:flex;flex-direction:column;font:600 14px system-ui,-apple-system,sans-serif;box-shadow:0 -6px 24px #000a}',
      '#texPanel .cab{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #2e2e2e}',
      '#texPanel .cab b{font:800 15px system-ui;flex:1}',
      '#texPanel .x{width:44px;height:44px;border-radius:10px;border:0;background:#2a2a2a;color:#fff;font:800 18px system-ui;padding:0}',
      '#texPanel .cuerpo{overflow:auto;-webkit-overflow-scrolling:touch;padding:8px 10px calc(14px + env(safe-area-inset-bottom))}',
      '#texPanel .juegos{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 10px}',
      '#texPanel .chip{min-height:40px;padding:0 12px;border-radius:10px;border:2px solid #333;background:#222;color:#ddd;font:700 13px system-ui;display:flex;align-items:center}',
      '#texPanel .chip.on{border-color:#4c8bf5;background:#1f4b8a;color:#fff}',
      '#texPanel .tipo{display:flex;align-items:center;gap:8px;width:100%;min-height:48px;padding:6px 8px;margin:3px 0;border-radius:10px;border:1px solid #2c2c2c;background:#212121;color:#eee;text-align:left;font:700 14px system-ui}',
      '#texPanel .tipo .nm{flex:1}',
      '#texPanel .tipo .est{font:600 12px system-ui;color:#9aa7b5;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '#texPanel .tipo .fl{color:#7f8c99;font:700 13px system-ui}',
      '#texPanel .grid{display:flex;flex-wrap:wrap;gap:6px;padding:6px 4px 12px 4px}',
      '#texPanel .sw{width:46px;height:46px;border-radius:8px;border:2px solid #3a3a3a;background:#111 center/cover no-repeat;padding:0;position:relative}',
      '#texPanel .sw.on{border-color:#4c8bf5;box-shadow:0 0 0 2px #4c8bfa55}',
      '#texPanel .sw.motor{display:flex;align-items:center;justify-content:center;font:800 11px system-ui;color:#cfd8e3;background:#2a2a2a}',
      '#texPanel .sw canvas{width:100%;height:100%;border-radius:6px;display:block;image-rendering:pixelated}',
      '#texPanel .vacio{color:#8b98a5;font:600 12px system-ui;padding:6px 8px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function T() { return window.__texturas; }

  function hoja(tipo, luego) {
    if (hojas[tipo]) { if (luego) luego(hojas[tipo]); return; }
    if (cargando[tipo]) return;
    cargando[tipo] = 1;
    var i = new Image();
    i.onload = function () { hojas[tipo] = i; cargando[tipo] = 0; if (luego) luego(i); };
    i.onerror = function () { cargando[tipo] = 0; };
    i.src = 'hoja-' + tipo + '.png';
  }

  function miniatura(tipo, k, img) {
    var cv = document.createElement('canvas');
    cv.width = cv.height = CS;
    var c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.drawImage(img, (k % COLS) * CS, Math.floor(k / COLS) * CS, CS, CS, 0, 0, CS, CS);
    return cv;
  }

  function nombreVariante(tipo, id) {
    var ts = T().tipos();
    for (var i = 0; i < ts.length; i++) if (ts[i].id === tipo) {
      for (var j = 0; j < ts[i].variantes.length; j++) if (ts[i].variantes[j].id === id) return ts[i].variantes[j].nombre;
    }
    return id;
  }

  function filaTipo(t) {
    var fila = document.createElement('div');
    var b = document.createElement('button');
    b.className = 'tipo';
    b.setAttribute('data-tipo', t.id);
    var nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = t.nombre;
    var est = document.createElement('span'); est.className = 'est';
    var fl = document.createElement('span'); fl.className = 'fl'; fl.textContent = '▾';
    b.appendChild(nm); b.appendChild(est); b.appendChild(fl);
    fila.appendChild(b);
    var grid = null;

    function pintaEstado() {
      var e = T().elegida(t.id);
      est.textContent = e ? nombreVariante(t.id, e) : 'motor';
      est.style.color = e ? '#8fd18f' : '#9aa7b5';
    }
    pintaEstado();

    function pintaGrid() {
      if (grid) { fila.removeChild(grid); grid = null; return; }
      grid = document.createElement('div'); grid.className = 'grid';
      var vac = document.createElement('div'); vac.className = 'vacio'; vac.textContent = 'Abriendo hoja…';
      grid.appendChild(vac);
      fila.appendChild(grid);
      T().abrir(t.id, function () {
        hoja(t.id, function (img) {
          if (!grid) return;
          grid.textContent = '';
          var mot = document.createElement('button');
          mot.className = 'sw motor'; mot.textContent = 'motor'; mot.title = 'Volver al motor';
          mot.addEventListener('click', function (e) {
            e.preventDefault(); e.stopPropagation();
            T().quitar(t.id); pintaEstado(); marcaMotor(); if (window.__recalcMapa) window.__recalcMapa();
          });
          grid.appendChild(mot);
          var actual = T().elegida(t.id);
          for (var k = 0; k < t.variantes.length; k++) {
            var v = t.variantes[k];
            var sw = document.createElement('button');
            sw.className = 'sw' + (actual === v.id ? ' on' : '');
            sw.title = v.nombre;
            sw.setAttribute('data-v', v.id);
            sw.appendChild(miniatura(t.id, k, img));
            (function (vv, kk, sww) {
              sww.addEventListener('click', function (e) {
                e.preventDefault(); e.stopPropagation();
                T().elegir(t.id, vv.id);
                pintaEstado();
                var on = grid.querySelectorAll('.sw.on');
                for (var q = 0; q < on.length; q++) on[q].classList.remove('on');
                sww.classList.add('on');
                if (window.__recalcMapa) window.__recalcMapa();
              });
            })(v, k, sw);
            grid.appendChild(sw);
          }
          function marcaMotor() {
            var on = grid.querySelectorAll('.sw.on');
            for (var q = 0; q < on.length; q++) on[q].classList.remove('on');
          }
        });
      });
    }

    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pintaGrid(); });
    return fila;
  }

  function pintaJuegos() {
    var caja = document.createElement('div'); caja.className = 'juegos';
    var l = T().lista();
    for (var i = 0; i < l.length; i++) {
      var j = l[i];
      var c = document.createElement('button');
      c.className = 'chip' + (T().actual() === j.id ? ' on' : '');
      c.textContent = j.nombre;
      c.setAttribute('data-juego', j.id);
      (function (jj, cc) {
        cc.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          T().poner(jj.id);
          var ch = caja.querySelectorAll('.chip');
          for (var q = 0; q < ch.length; q++) ch[q].classList.remove('on');
          cc.classList.add('on');
          actualizaFilas();
          if (window.__recalcMapa) window.__recalcMapa();
        });
      })(j, c);
      caja.appendChild(c);
    }
    return caja;
  }

  function actualizaFilas() {
    if (!lista) return;
    var bs = lista.querySelectorAll('.tipo');
    for (var i = 0; i < bs.length; i++) {
      var id = bs[i].getAttribute('data-tipo');
      var e = T().elegida(id), est = bs[i].querySelector('.est');
      est.textContent = e ? nombreVariante(id, e) : 'motor';
      est.style.color = e ? '#8fd18f' : '#9aa7b5';
    }
  }

  function monta() {
    if (ov) return;
    css();
    ov = document.createElement('div'); ov.id = 'texPanelOv';
    var p = document.createElement('div'); p.id = 'texPanel';
    var cab = document.createElement('div'); cab.className = 'cab';
    var tt = document.createElement('b'); tt.textContent = 'Texturas';
    var x = document.createElement('button'); x.className = 'x'; x.textContent = '×';
    x.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); cerrar(); });
    cab.appendChild(tt); cab.appendChild(x);
    var cuerpo = document.createElement('div'); cuerpo.className = 'cuerpo';
    lista = cuerpo;
    p.appendChild(cab); p.appendChild(cuerpo);
    ov.appendChild(p);
    ov.addEventListener('pointerdown', function (e) { if (e.target === ov) cerrar(); });
    document.body.appendChild(ov);
  }

  function rellena() {
    lista.textContent = '';
    lista.appendChild(pintaJuegos());
    var ts = T().tipos();
    for (var i = 0; i < ts.length; i++) lista.appendChild(filaTipo(ts[i]));
  }

  function abrir() {
    if (!T()) return;
    monta(); rellena();
    ov.classList.add('on'); abierto = true;
  }
  function cerrar() { if (ov) ov.classList.remove('on'); abierto = false; }
  function actualizar() { if (abierto) { rellena(); } }

  window.__texPanel = { abrir: abrir, cerrar: cerrar, actualizar: actualizar };

  /* el botón del juego abre la lista en vez de ciclar */
  function engancharBoton() {
    var b = document.getElementById('bTex');
    if (!b) { setTimeout(engancharBoton, 500); return; }
    if (b.getAttribute('data-panel') === '1') return;
    var n = b.cloneNode(true);
    n.setAttribute('data-panel', '1');
    n.textContent = 'Tex';
    n.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); abrir(); });
    b.parentNode.replaceChild(n, b);
  }
  if (document.readyState !== 'loading') engancharBoton(); else document.addEventListener('DOMContentLoaded', engancharBoton);
})();
