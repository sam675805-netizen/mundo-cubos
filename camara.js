/* camara.js — boton de camara (foto y video) y galeria con mini reproductor.
   Autor: agente de lobby/paneles. 11 dic 2026.
   - Un solo boton; al tocarlo se elige FOTO o VIDEO.
   - La foto sale del canvas del juego (#gl) capturada dentro del frame dibujado:
     un toDataURL suelto sale negro porque el renderer no guarda el buffer.
   - El video usa captureStream + MediaRecorder, con mp4/h264 si el navegador lo
     soporta (iPhone/Safari) y webm si no; el formato real se ve en la galeria.
   - Lo capturado se guarda en IndexedDB y se ve en una galeria con mini reproductor.
   - El panel no tapa la pantalla y el juego se puede tocar por detras.
*/
(function () {
  if (window.__mcCamara) return;
  window.__mcCamara = true;

  var V = '1';
  var DB = 'mcCam', STORE = 'media';
  var grabando = null, chunks = [], recStart = 0;

  /* ---------- estilos ---------- */
  var css = document.createElement('style');
  css.id = 'mcCamCss';
  css.textContent = [
    '#camBtn{position:fixed;z-index:38;width:52px;height:52px;border-radius:50%;border:2px solid rgba(255,255,255,.35);',
    'background:rgba(8,12,20,.62);color:#fff;font:800 22px system-ui;display:flex;align-items:center;justify-content:center;',
    'box-shadow:0 4px 14px rgba(0,0,0,.5);cursor:pointer;touch-action:manipulation;padding:0}',
    '#camBtn:active{transform:scale(.94)}',
    '#camBtn .pt{position:absolute;right:2px;top:2px;min-width:16px;height:16px;border-radius:8px;box-sizing:border-box;background:#e33;',
    'color:#fff;font:800 11px system-ui;display:none;align-items:center;justify-content:center;padding:0 4px}',
    '#camMenu,#camGal{position:fixed;z-index:39;left:8px;top:8px;box-sizing:border-box;display:none;flex-direction:column;',
    'background:rgba(8,12,20,.62);border:2px solid rgba(255,255,255,.28);border-radius:14px;color:#fff;',
    'font:700 11px/1.25 system-ui,sans-serif;text-shadow:0 1px 2px rgba(0,0,0,.95),0 0 3px rgba(0,0,0,.75);',
    'box-shadow:0 8px 26px rgba(0,0,0,.55);overflow:hidden;padding:8px 9px 9px}',
    '#camMenu .cab,#camGal .cab{display:flex;align-items:center;gap:6px;margin-bottom:7px;flex:0 0 auto}',
    '#camMenu .cab b,#camGal .cab b{font:800 12px system-ui}',
    '#camMenu .cab .x,#camGal .cab .x{flex:0 0 auto;width:26px;height:24px;border-radius:7px;border:1px solid #3a4a66;',
    'background:#1b2637;color:#fff;font:800 13px system-ui;cursor:pointer;padding:0}',
    '#camMenu .op{display:flex;gap:7px;flex:0 0 auto}',
    '#camMenu .op button{flex:1 1 0;min-width:78px;padding:11px 6px;border-radius:10px;border:1px solid #3a4a66;',
    'background:linear-gradient(180deg,#22314a,#16202f);color:#fff;font:800 11px system-ui;cursor:pointer;',
    'display:flex;flex-direction:column;align-items:center;gap:4px}',
    '#camMenu .op button .ic{font-size:19px;line-height:1}',
    '#camMenu .pie{margin-top:7px;font:700 9.5px/1.25 system-ui;color:#c8d4e6}',
    '#camGal{max-height:min(62vh,420px);min-height:172px;width:min(94vw,430px)}',
    '#camGal .rej{flex:1 1 auto;min-height:104px;overflow-y:auto;-webkit-overflow-scrolling:touch;display:grid;',
    'grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px;touch-action:pan-y}',
    '#camGal .it{position:relative;aspect-ratio:4/3;border-radius:9px;overflow:hidden;border:1px solid #3a4a66;',
    'background:#0b1018;cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '#camGal .it img,#camGal .it video{width:100%;height:100%;object-fit:cover;display:block}',
    '#camGal .it .tg{position:absolute;right:3px;top:3px;background:rgba(0,0,0,.7);border-radius:6px;',
    'font:800 9px system-ui;padding:1px 5px}',
    '#camGal .vacio{color:#c8d4e6;font:700 10px system-ui;padding:12px 4px;text-align:center}',
    '#camGal .ver{position:absolute;inset:0;background:rgba(4,7,12,.96);display:none;flex-direction:column;',
    'align-items:center;justify-content:center;gap:8px;padding:8px;z-index:2}',
    '#camGal .ver.abierto{display:flex}',
    '#camGal .ver img,#camGal .ver video{max-width:100%;max-height:70%;border-radius:8px;background:#000}',
    '#camGal .ver .acc{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}',
    '#camGal .ver .acc button{padding:8px 10px;border-radius:8px;border:1px solid #3a4a66;background:#1b2637;',
    'color:#fff;font:800 10px system-ui;cursor:pointer}',
    '#camRec{position:fixed;left:50%;transform:translateX(-50%);top:8px;z-index:38;display:none;align-items:center;gap:6px;',
    'background:rgba(140,20,20,.85);color:#fff;border-radius:12px;padding:6px 10px;font:800 11px system-ui}',
    '#camRec .pt{width:9px;height:9px;border-radius:50%;background:#ff5a5a}'
  ].join('');
  (document.head || document.documentElement).appendChild(css);

  /* ---------- IndexedDB ---------- */
  function db() {
    return new Promise(function (ok, mal) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: 'id' }); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { mal(r.error); };
    });
  }
  function guarda(item) {
    return db().then(function (d) {
      return new Promise(function (ok, mal) {
        var t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(item);
        t.oncomplete = function () { ok(item); }; t.onerror = function () { mal(t.error); };
      });
    });
  }
  function lista() {
    return db().then(function (d) {
      return new Promise(function (ok, mal) {
        var out = [], t = d.transaction(STORE, 'readonly'), q = t.objectStore(STORE).openCursor();
        q.onsuccess = function () { var c = q.result; if (c) { out.push(c.value); c.continue(); } else ok(out.sort(function (a, b) { return b.ts - a.ts; })); };
        q.onerror = function () { mal(q.error); };
      });
    });
  }
  function borra(id) {
    return db().then(function (d) {
      return new Promise(function (ok) { var t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete(id); t.oncomplete = function () { ok(); }; });
    });
  }

  /* ---------- boton: se coloca en el primer hueco libre ---------- */
  function coloca() {
    var b = document.getElementById('camBtn');
    if (!b) return;
    var W = innerWidth, H = innerHeight, B = 52, M = 12;
    function visible(e) {
      if (!e) return false;
      var q = e.getBoundingClientRect();
      if (q.width < 6 || q.height < 6) return false;
      var cs = getComputedStyle(e);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0;
    }
    function caja(e) { var q = e.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height }; }
    /* la mira del centro no se toca nunca: 120x120 */
    var mira = { x: W / 2 - 60, y: H / 2 - 60, w: 120, h: 120 };
    var otros = [];
    document.querySelectorAll('button,[role=button],#stick,#hearts,#bar,#mm,#plist,#vozDock,#padF .pf,#padIzq,#padDer,#hotbar,.pbtn').forEach(function (e) {
      if (e.id === 'camBtn' || e.closest('#camMenu') || e.closest('#camGal')) return;
      if (!visible(e)) return;
      var q = caja(e);
      if (q.w * q.h > 0.22 * W * H) return;
      otros.push(q);
    });
    function choque(x, y) {
      var r = { x: x, y: y, w: B, h: B };
      if (r.x < mira.x + mira.w && r.x + r.w > mira.x && r.y < mira.y + mira.h && r.y + r.h > mira.y) return 'mira';
      for (var i = 0; i < otros.length; i++) {
        var q = otros[i];
        if (r.x < q.x + q.w + 6 && r.x + r.w + 6 > q.x && r.y < q.y + q.h + 6 && r.y + r.h + 6 > q.y) return 'boton';
      }
      return '';
    }
    /* 616 · Sam: "El boton de camara cambia de lugar, corrigelo. Regresa a su
       lugar al abrirlo, pero no debe cambiar de lugar". Antes se anclaba ENCIMA
       DE DISPARAR y, cuando ahi no cabia, subia por la columna derecha: de ahi
       que apareciera unas veces arriba y otras abajo, montado sobre DISPARAR.
       Ahora tiene un sitio fijo: arriba a la derecha, en su propia fila junto al
       canto, bajando solo lo justo si la fila de armas o la X estorban. */
    /* 635 · Sam: «se anda moviendo, no tiene por qué moverse para nada, debe
       estar estático». Se acabo la busqueda de hueco: sitio fijo arriba a la
       derecha, siempre el mismo, abra o no el menu. Solo se recoloca si la
       pantalla entera cambia de tamano, y aun asi mantiene la esquina. */
    var fx = Math.max(M, W - B - M), fy = M + 24;
    b.style.left = fx + 'px';
    b.style.top = fy + 'px';
    b.style.right = 'auto';
    b.style.bottom = 'auto';
    b.__coloc = -1;
    b.__choca = 'fijo';
    return;
    var cands = [];
    for (var k = 0; k < 18; k++) cands.push([W - B - M, M + k * 8]);
    /* si de verdad no cabe arriba (pantallas muy bajas), la misma columna mas abajo */
    for (var k2 = 0; k2 < 26; k2++) cands.push([W - B - M, Math.round(H * 0.62) - k2 * 8]);
    var elegido = null;
    for (var i2 = 0; i2 < cands.length && !elegido; i2++) {
      var cx = Math.max(M, Math.min(W - B - M, cands[i2][0]));
      var cy = Math.max(M, Math.min(H - B - M, cands[i2][1]));
      if (!choque(cx, cy)) elegido = { x: cx, y: cy };
    }
    if (!elegido) elegido = { x: Math.max(M, W - B - M), y: M };
    b.style.left = elegido.x + 'px';
    b.style.top = elegido.y + 'px';
    b.style.right = 'auto';
    b.style.bottom = 'auto';
    b.__coloc = otros.length;
    b.__choca = choque(elegido.x, elegido.y) || 'libre';
  }

  /* ---------- captura ---------- */
  function lienzo() { return document.getElementById('gl'); }
  function enFrame(fn) { return new Promise(function (ok) { requestAnimationFrame(function () { fn(); ok(); }); }); }

  function foto() {
    var cv = lienzo();
    if (!cv) return Promise.reject(new Error('sin canvas'));
    return enFrame(function () {}).then(function () {
      return new Promise(function (ok, mal) {
        try {
          var d = cv.toDataURL('image/jpeg', 0.9);
          if (!d || d.length < 5000) { mal(new Error('foto vacia')); return; }
          var bin = atob(d.split(',')[1]), arr = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          var blob = new Blob([arr], { type: 'image/jpeg' });
          guarda({ id: 'f' + Date.now(), tipo: 'foto', ts: Date.now(), blob: blob, mime: 'image/jpeg' })
            .then(function (it) { ok(it); });
        } catch (e) { mal(e); }
      });
    });
  }

  function tipoVideo() {
    var tipos = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp8', 'video/webm'];
    for (var i = 0; i < tipos.length; i++) {
      try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(tipos[i])) return tipos[i]; } catch (e) {}
    }
    return '';
  }

  function empiezaVideo() {
    var cv = lienzo();
    if (!cv || !cv.captureStream || !window.MediaRecorder) return false;
    var mime = tipoVideo();
    if (!mime) return false;
    var cs = cv.captureStream(30);
    try { chunks = []; grabando = new MediaRecorder(cs, mime ? { mimeType: mime } : undefined); } catch (e) { grabando = null; return false; }
    grabando.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    grabando.onstop = function () {
      var blob = new Blob(chunks, { type: mime || 'video/webm' });
      cs.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      guarda({ id: 'v' + Date.now(), tipo: 'video', ts: Date.now(), blob: blob, mime: mime || 'video/webm', dur: Math.round((Date.now() - recStart) / 1000) })
        .then(function () { pintaGaleria(); });
      grabando = null;
      var r = document.getElementById('camRec');
      if (r) r.style.display = 'none';
    };
    recStart = Date.now();
    grabando.start();
    var r = document.getElementById('camRec');
    if (!r) {
      r = document.createElement('div'); r.id = 'camRec';
      r.innerHTML = '<span class="pt"></span><span id="camRecT">REC 0:00</span>';
      document.body.appendChild(r);
    }
    r.style.display = 'flex';
    r.__t = setInterval(function () {
      var s = Math.round((Date.now() - recStart) / 1000);
      var t = document.getElementById('camRecT');
      if (t) t.textContent = 'REC ' + Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
    }, 500);
    return true;
  }
  function paraVideo() {
    if (!grabando) return;
    try { grabando.stop(); } catch (e) {}
    var r = document.getElementById('camRec');
    if (r && r.__t) { clearInterval(r.__t); r.__t = null; }
  }

  /* ---------- menus ---------- */
  function panelMenu() {
    var d = document.getElementById('camMenu');
    if (d) return d;
    d = document.createElement('div');
    d.id = 'camMenu';
    d.innerHTML = '<div class="cab"><b>Camara</b><button class="x" aria-label="Cerrar">✕</button></div>' +
      '<div class="op">' +
      '<button data-op="foto"><span class="ic">📷</span>FOTO</button>' +
      '<button data-op="video"><span class="ic">🎬</span>VIDEO</button>' +
      '<button data-op="gal"><span class="ic">🖼</span>GALERIA</button>' +
      '</div><div class="pie" id="camPie"></div>';
    document.body.appendChild(d);
    d.querySelector('.x').onclick = function (e) { e.stopPropagation(); cierra(d); };
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-op]');
      if (!b) return;
      e.stopPropagation();
      var op = b.getAttribute('data-op');
      if (op === 'foto') {
        foto().then(function () { aviso('Foto guardada'); pintaGaleria(); cierra(d); abreGaleria(); })
          .catch(function () { aviso('No se pudo tomar la foto'); });
      } else if (op === 'video') {
        if (grabando) { paraVideo(); aviso('Video guardado'); cierra(d); return; }
        if (empiezaVideo()) { aviso('Grabando'); cierra(d); } else { aviso('Este navegador no puede grabar video'); }
      } else if (op === 'gal') { cierra(d); abreGaleria(); }
    });
    var mime = tipoVideo();
    d.querySelector('#camPie').textContent = mime
      ? ('Video en ' + (mime.indexOf('mp4') >= 0 ? 'mp4 (se ve en iPhone)' : 'webm (puede no verse en iPhone)'))
      : 'Este navegador no puede grabar video; la foto si funciona.';
    return d;
  }

  function abreGaleria() {
    var d = document.getElementById('camGal');
    if (!d) {
      d = document.createElement('div');
      d.id = 'camGal';
      d.innerHTML = '<div class="cab"><b>Galeria</b><button class="x" aria-label="Cerrar">✕</button></div>' +
        '<div class="rej"></div><div class="ver"></div>';
      document.body.appendChild(d);
      d.querySelector('.x').onclick = function (e) { e.stopPropagation(); cierra(d); };
      d.addEventListener('click', function (e) { if (e.target === d) cierra(d); });
    }
    d.style.display = 'flex';
    pintaGaleria();
  }

  function pintaGaleria() {
    var d = document.getElementById('camGal');
    if (!d) return;
    var rej = d.querySelector('.rej');
    lista().then(function (items) {
      rej.innerHTML = '';
      var pt = document.getElementById('camBtnPt');
      if (pt) { pt.style.display = items.length ? 'flex' : 'none'; pt.textContent = items.length > 9 ? '9+' : String(items.length); }
      if (!items.length) { rej.innerHTML = '<div class="vacio">Todavia no hay fotos ni videos.</div>'; return; }
      items.forEach(function (it) {
        var c = document.createElement('div');
        c.className = 'it';
        var url = URL.createObjectURL(it.blob);
        if (it.tipo === 'foto') {
          var im = document.createElement('img'); im.src = url; im.alt = 'foto'; c.appendChild(im);
        } else {
          var v = document.createElement('video'); v.src = url; v.muted = true; v.playsInline = true; v.preload = 'metadata'; c.appendChild(v);
          var t = document.createElement('span'); t.className = 'tg'; t.textContent = '▶ ' + (it.dur || 0) + 's'; c.appendChild(t);
        }
        c.onclick = function (e) { e.stopPropagation(); ver(it, url); };
        rej.appendChild(c);
      });
    });
  }

  function ver(it, url) {
    var d = document.getElementById('camGal');
    var v = d.querySelector('.ver');
    v.innerHTML = '';
    var m;
    if (it.tipo === 'foto') { m = document.createElement('img'); m.src = url; }
    else { m = document.createElement('video'); m.src = url; m.controls = true; m.playsInline = true; m.autoplay = true; m.loop = true; }
    var acc = document.createElement('div'); acc.className = 'acc';
    var bCerrar = document.createElement('button'); bCerrar.textContent = 'Cerrar'; bCerrar.onclick = function (e) { e.stopPropagation(); v.classList.remove('abierto'); v.innerHTML = ''; };
    var bBajar = document.createElement('button'); bBajar.textContent = 'Guardar en el telefono';
    bBajar.onclick = function (e) {
      e.stopPropagation();
      var a = document.createElement('a');
      a.href = url;
      a.download = (it.tipo === 'foto' ? 'mundo-cubos-' : 'mundo-cubos-') + it.ts + (it.tipo === 'foto' ? '.jpg' : (it.mime && it.mime.indexOf('mp4') >= 0 ? '.mp4' : '.webm'));
      document.body.appendChild(a); a.click(); a.remove();
    };
    var bBorrar = document.createElement('button'); bBorrar.textContent = 'Borrar';
    bBorrar.onclick = function (e) {
      e.stopPropagation();
      borra(it.id).then(function () { v.classList.remove('abierto'); v.innerHTML = ''; pintaGaleria(); });
    };
    acc.appendChild(bCerrar); acc.appendChild(bBajar); acc.appendChild(bBorrar);
    v.appendChild(m); v.appendChild(acc);
    v.classList.add('abierto');
  }

  function cierra(d) { if (d) d.style.display = 'none'; }

  function aviso(t) {
    var a = document.getElementById('camAviso');
    if (!a) {
      a = document.createElement('div'); a.id = 'camAviso';
      a.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:18%;z-index:41;background:rgba(0,0,0,.85);' +
        'color:#fff;font:800 12px system-ui;padding:8px 14px;border-radius:12px;pointer-events:none;opacity:0;transition:opacity .18s';
      document.body.appendChild(a);
    }
    a.textContent = t; a.style.opacity = '1';
    clearTimeout(a.__t); a.__t = setTimeout(function () { a.style.opacity = '0'; }, 1800);
  }

  /* ---------- montaje ---------- */
  function monta() {
    if (document.getElementById('camBtn')) return;
    var b = document.createElement('button');
    b.id = 'camBtn';
    b.type = 'button';
    b.setAttribute('aria-label', 'Camara: foto, video y galeria');
    b.innerHTML = '📷<span class="pt" id="camBtnPt"></span>';
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var d = document.getElementById('camMenu');
      if (grabando) { paraVideo(); return; }
      if (d && getComputedStyle(d).display !== 'none') { cierra(d); return; }
      panelMenu().style.display = 'flex';
      coloca();
    }, true);
    document.body.appendChild(b);
    coloca();
    setTimeout(coloca, 1200);
    addEventListener('resize', function () { setTimeout(coloca, 120); });
    lista().then(function (items) {
      var pt = document.getElementById('camBtnPt');
      if (pt && items.length) { pt.style.display = 'flex'; pt.textContent = items.length > 9 ? '9+' : String(items.length); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monta);
  else monta();
  setInterval(monta, 1500);

  window.__camara = { foto: foto, empiezaVideo: empiezaVideo, paraVideo: paraVideo, lista: lista, tipoVideo: tipoVideo, coloca: coloca };
})();
