/* Mundo Cubos - SECCION DE PERSONAJES ARTICULADOS (dentro del juego)
   ------------------------------------------------------------------
   Sam (13 dic): el personaje no se mete a mano; entra por aqui. La seccion toma
   una piel de 64x64 (el formato de siempre), arma el cuerpo articulado con los
   16 huesos que ya usa el juego, lo deja ver y mover, y lo guarda para elegirlo
   en TU PERSONAJE y jugarlo en el mundo.

   Lo que NO se duplica:
   - El cuerpo lo arma avatares-codigo.js (crearPiel), el mismo constructor que
     usan los otros personajes dibujados por codigo, con los mismos nombres de
     hueso (Hips, Spine, Neck, Head, LeftArm...).
   - El dibujo lo hace el preview del lobby (lobby-pose-avatar.js); la seccion
     copia esos pixeles a su lienzo. Un solo dibujante en todo el juego.
   - Los movimientos salen de los clips de mocap que ya trae el juego
     (window.MOVS.datos), aplicados con THREE.AnimationMixer sobre los huesos del
     cuerpo. No hay animacion nueva.

   Lo que se guarda vive en el telefono:
     mc_pieles      = {id: {nombre, piel}}
     mc_pieles_mini = {id: miniatura}
   personaje.js los mete en la lista de personajes al arrancar, asi que salen en
   el selector como los demas.
*/
(function () {
  if (window.__seccionPersonajes) return;
  window.__seccionPersonajes = 1;

  var CLAVE = 'mc_pieles', CLAVE_MINI = 'mc_pieles_mini', BORRADOR = 'borrador';
  var nuevo = null;                    // {piel, nombre} de la piel cargada
  var panel = null, cv = null, nota = null, lista = null, entrada = null, campo = null, avisoVacio = null;

  function leer(clave) {
    try { return JSON.parse(localStorage.getItem(clave) || '{}') || {}; } catch (e) { return {}; }
  }
  function escribir(clave, o) {
    try { localStorage.setItem(clave, JSON.stringify(o)); return true; } catch (e) { return false; }
  }
  function decir(t) { if (nota) nota.textContent = t || ''; }

  /* Las miniaturas de las pieles guardadas tienen que estar puestas ANTES de que
     lobby596.js arme DATOS_MINI, por eso esto corre al cargar el archivo. */
  window.__MINI_C = window.__MINI_C || {};
  (function () {
    var mini = leer(CLAVE_MINI);
    for (var k in mini) if (mini[k]) window.__MINI_C[k] = mini[k];
  })();

  /* ---------------- ver el cuerpo: con el preview del lobby ---------------- */
  function ponerEnLobby(piel, nombre) {
    var P = window.PERSONAJE;
    if (!P || !P.PERSONAJES || !P.leer || !P.guardar) return false;
    var g = leer(CLAVE);
    g[BORRADOR] = { nombre: nombre || 'Borrador', piel: piel };
    escribir(CLAVE, g);
    var l = P.PERSONAJES, hay = false;
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].id === BORRADOR) hay = true;
    if (!hay) l.push({ id: BORRADOR, nombre: nombre || 'Borrador', modelo: 'piel:' + BORRADOR, ropa: false });
    var c = P.leer(); c.personaje = BORRADOR; P.guardar(c);
    var cat = document.querySelector('#lbAvaCat .cat.on');
    if (cat) cat.click();
    return true;
  }

  /* ---------------- el cuerpo se pinta AQUI, no copiando el lobby ----------------
     Sam (13 dic): generaba y la pantalla no cambiaba hasta salir de la
     aplicacion y volver a entrar. La causa: este lienzo copiaba los pixeles del
     preview del lobby, y el lobby deja de pintar cuando la seccion lo tapa (su
     lienzo se queda en visibility:hidden o con tamaño cero). Se copiaba un
     cuadro vacio: el cuerpo existia, pero no se veia.
     Ahora la seccion arma el cuerpo con avatares-codigo.js y lo dibuja con su
     propio THREE en un lienzo aparte que se vuelca al visible. No depende de
     que el lobby este pintando. */
  var V3 = { ren: null, esc: null, cam: null, cv: null, obj: null, clave: '', t0: 0 };

  function montarV3() {
    var T = window.THREE;
    if (V3.ren) return true;
    if (!T || !T.WebGLRenderer) return false;
    try {
      V3.cv = document.createElement('canvas');
      V3.cv.width = 256; V3.cv.height = 256;
      V3.ren = new T.WebGLRenderer({ canvas: V3.cv, antialias: true, alpha: true });
      V3.ren.setPixelRatio(1);
      V3.ren.setSize(256, 256, false);
      V3.esc = new T.Scene();
      V3.cam = new T.PerspectiveCamera(30, 1, 0.1, 100);
      V3.cam.position.set(0, 1.02, 3.15);
      V3.cam.lookAt(0, 0.98, 0);
      /* 14 dic - misma cuenta que el lobby: cara de frente = 1,00
         (0,72 + 0,47 * 0,593 = 0,999) para que pinte el hex de la piel. */
      V3.esc.add(new T.AmbientLight(0xffffff, 0.72));
      var d1 = new T.DirectionalLight(0xffffff, 0.47); d1.position.set(0.7, 1.6, 1.3); V3.esc.add(d1);
      var d2 = new T.DirectionalLight(0xffffff, 0.18); d2.position.set(-0.9, 0.7, -0.8); V3.esc.add(d2);
      return true;
    } catch (e) { V3.ren = null; return false; }
  }

  function cuerpoV3() {
    if (!nuevo || !nuevo.piel) return null;
    if (V3.obj && V3.clave === nuevo.piel) return V3.obj;
    var T = window.THREE;
    if (!T || !window.__avatarCodigo || !window.__avatarCodigo.crearPiel) return null;
    var o = null;
    try { o = window.__avatarCodigo.crearPiel(T, nuevo.piel, nuevo.nombre || 'Personaje'); } catch (e) { o = null; }
    if (!o) return null;
    if (V3.obj) { try { V3.esc.remove(V3.obj); } catch (e) {} }
    o.updateMatrixWorld(true);
    var caja = new T.Box3().setFromObject(o);
    var alto = Math.max(0.001, caja.max.y - caja.min.y);
    o.scale.setScalar(1.9 / alto);
    o.updateMatrixWorld(true);
    var c2 = new T.Box3().setFromObject(o);
    o.position.y -= c2.min.y;
    o.position.x -= (c2.min.x + c2.max.x) / 2;
    o.position.z -= (c2.min.z + c2.max.z) / 2;
    /* 14 dic - Sam: el cuerpo salia cortado por abajo (los pies no entraban).
       La camara estaba clavada en una posicion y no sabia cuanto mide la figura.
       Ahora se encuadra con la altura real y un margen: la figura entera, con
       aire arriba y abajo, sea cual sea el personaje. */
    var altoF = 1.9;
    var fov = V3.cam.fov * Math.PI / 180;
    var dist = (altoF * 1.24 / 2) / Math.tan(fov / 2);
    V3.cam.position.set(0, altoF / 2, dist);
    V3.cam.lookAt(0, altoF / 2, 0);
    V3.cam.updateProjectionMatrix();
    o.traverse(function (q) { if (q.isMesh) q.frustumCulled = false; });
    V3.esc.add(o);
    V3.obj = o; V3.clave = nuevo.piel; V3.t0 = Date.now();
    return o;
  }

  /* Un cuadro. Devuelve false cuando no se pudo pintar (panel cerrado, lienzo
     sin tamaño todavia, sin cuerpo): quien llama reintenta en el frame siguiente. */
  /* 14 dic - Sam: en su telefono el recuadro salia NEGRO. Si el dibujo 3D no
     arranca (WebGL que no da, contexto perdido, o el cuerpo no se puede armar),
     se pinta el muñeco en 2D con la propia piel de 64x64: siempre se ve algo. */
  var V2 = { img: null, clave: '', listo: false };
  function dibujar2D() {
    if (!cv || !V2.img || !V2.listo) return false;
    var c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.imageSmoothingEnabled = false;
    var S = 6, W = cv.width, H = cv.height;
    /* el muñeco con el acomodo clasico de 64x64: cabeza, torso, brazos, piernas */
    var alto = (8 + 12 + 12) * S, x0 = Math.round((W - 8 * S) / 2), y0 = Math.round((H - alto) / 2);
    var t = function (sx, sy, sw, sh, dx, dy, dw, dh) {
      try { c.drawImage(V2.img, sx, sy, sw, sh, dx, dy, dw, dh); } catch (e) {}
    };
    t(8, 8, 8, 8, x0, y0, 8 * S, 8 * S);                       /* cabeza, de frente */
    t(20, 20, 8, 12, x0, y0 + 8 * S, 8 * S, 12 * S);            /* torso */
    t(44, 20, 4, 12, x0 - 4 * S, y0 + 8 * S, 4 * S, 12 * S);    /* brazo */
    t(36, 52, 4, 12, x0 + 8 * S, y0 + 8 * S, 4 * S, 12 * S);    /* brazo */
    t(4, 20, 4, 12, x0, y0 + 20 * S, 4 * S, 12 * S);            /* pierna */
    t(20, 52, 4, 12, x0 + 4 * S, y0 + 20 * S, 4 * S, 12 * S);   /* pierna */
    return true;
  }
  function pintar2D() {
    if (!cv || !nuevo || !nuevo.piel) return false;
    if (!V2.img || V2.clave !== nuevo.piel) {
      V2.clave = nuevo.piel; V2.listo = false;
      var im = new Image();
      im.onload = function () { V2.listo = true; dibujar2D(); };
      im.onerror = function () { V2.listo = false; };
      im.src = nuevo.piel;
      V2.img = im;
      return false;
    }
    if (!V2.listo) return false;
    return dibujar2D();
  }

  function pintarCuerpo() {
    if (!panel || !panel.classList.contains('on')) return false;
    if (!cv || !cv.clientWidth || !cv.clientHeight) return false;
    /* el aviso de "no hay nada" solo cuando de verdad no hay piel elegida */
    if (avisoVacio) avisoVacio.classList.toggle('oculto', !!(nuevo && nuevo.piel));
    if (!nuevo || !nuevo.piel) return false;
    if (V3.roto || !montarV3() || !cuerpoV3()) return pintar2D();
    try {
      var t = (Date.now() - V3.t0) / 1000;
      V3.obj.rotation.y = Math.sin(t * 0.6) * 0.35;
      V3.ren.render(V3.esc, V3.cam);
      var c = cv.getContext('2d');
      c.clearRect(0, 0, cv.width, cv.height);
      c.drawImage(V3.cv, 0, 0, cv.width, cv.height);
      /* el 3D puede "pintar" un cuadro vacio: se mira una vez y, si no hay
         nada, se pasa al muñeco 2D para que el recuadro nunca quede negro */
      if (!V3.verificado) {
        V3.verificado = 1;
        try {
          var d = c.getImageData(0, 0, cv.width, cv.height).data, hay = 0;
          for (var i = 3; i < d.length; i += 4) { if (d[i] > 8) { hay++; if (hay > 300) break; } }
          if (hay <= 300) { V3.roto = 1; return pintar2D(); }
        } catch (e) {}
      }
      return true;
    } catch (e) { V3.roto = 1; return pintar2D(); }
  }

  function copiarPreview() { return pintarCuerpo(); }

  var copiando = 0;

  function seguirPreview(on) {
    if (copiando) { cancelAnimationFrame(copiando); copiando = 0; }
    if (!on) return;
    (function bucle() {
      if (!panel || !panel.classList.contains('on')) { copiando = 0; return; }
      pintarCuerpo();
      copiando = requestAnimationFrame(bucle);
    })();
  }

  /* El telefono puede dejar de pintar al cambiar de aplicacion, al volver a la
     pagina o al volver a una ventana. Al volver se repinta varias veces. */
  function repintarYa() {
    if (!panel || !panel.classList.contains('on')) return;
    var n = 0;
    (function otra() { pintarCuerpo(); if (++n < 10) setTimeout(otra, 60); })();
  }
  document.addEventListener('visibilitychange', repintarYa);
  window.addEventListener('pageshow', repintarYa);
  window.addEventListener('focus', repintarYa);

  /* ---------------- de cualquier imagen a una piel del cuerpo ----------------
     Sam (13 dic): no se rechaza ninguna imagen. Si ya viene en el mapa clasico de
     64x64 se usa tal cual. Si no (una foto, otro tamaño, jpg o webp), se arma una
     piel de 64x64 a partir de ella: la cara se lleva al trozo de la cara, y el
     resto del cuerpo toma los colores de la propia imagen (pelo arriba, ropa al
     centro, piernas abajo). Asi cualquier imagen sirve de entrada. */
  /* busca la cara en la foto: devuelve el cuadro que hay que llevar a la cara
     de la piel. Si no encuentra tono de piel, usa el centro de la mitad alta. */
  function recorteCara(img) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    var tw = 64, th = Math.max(8, Math.round(64 * h / Math.max(1, w)));
    var t = document.createElement('canvas'); t.width = tw; t.height = th;
    var tx = t.getContext('2d');
    tx.drawImage(img, 0, 0, tw, th);
    var d = tx.getImageData(0, 0, tw, th).data;
    var minx = 1e9, miny = 1e9, maxx = -1, maxy = -1, n = 0;
    var limite = Math.round(th * 0.75);
    for (var y = 0; y < limite; y++) {
      for (var x = 0; x < tw; x++) {
        var i = (y * tw + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
        if (a < 40) continue;
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        if (r > 95 && g > 40 && b > 20 && mx - mn > 15 && Math.abs(r - g) > 15 && r > g && r > b) {
          n++;
          if (x < minx) minx = x; if (x > maxx) maxx = x;
          if (y < miny) miny = y; if (y > maxy) maxy = y;
        }
      }
    }
    var esc = w / tw, caja;
    if (n > tw * th * 0.03 && maxx > minx && maxy > miny) {
      caja = { cx: (minx + maxx) / 2 * esc, cy: (miny + maxy) / 2 * esc,
               lado: Math.max(maxx - minx, maxy - miny) * esc * 1.7 };
    } else {
      caja = { cx: w / 2, cy: h * 0.35, lado: Math.min(w, h) * 0.6 };
    }
    var lado = Math.max(8, Math.min(caja.lado, Math.min(w, h)));
    return { sx: Math.max(0, Math.min(w - lado, caja.cx - lado / 2)),
             sy: Math.max(0, Math.min(h - lado, caja.cy - lado / 2)), lado: lado };
  }

  function pielDesdeImagen(img) {
    var W = 64, H = 64;
    if (img.naturalWidth === 64 && img.naturalHeight === 64) return img.src;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    function rect(px, py, pw, ph, color) { x.fillStyle = color; x.fillRect(px, py, pw, ph); }
    /* color medio de una zona de la imagen */
    function medio(x0, y0, x1, y1) {
      var w = Math.max(1, Math.round((x1 - x0) * img.naturalWidth)), h = Math.max(1, Math.round((y1 - y0) * img.naturalHeight));
      var t = document.createElement('canvas'); t.width = Math.max(1, Math.min(24, w)); t.height = Math.max(1, Math.min(24, h));
      var tx = t.getContext('2d');
      tx.drawImage(img, Math.round(x0 * img.naturalWidth), Math.round(y0 * img.naturalHeight), w, h, 0, 0, t.width, t.height);
      var d = tx.getImageData(0, 0, t.width, t.height).data, r = 0, g = 0, b = 0, n = 0;
      for (var i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      if (!n) return '#808080';
      return 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b / n) + ')';
    }
    var pelo = medio(0.15, 0.0, 0.85, 0.22);
    var ropa = medio(0.15, 0.45, 0.85, 0.75);
    var piernas = medio(0.2, 0.8, 0.8, 1.0);
    var mangas = medio(0.0, 0.45, 0.15, 0.7);
    var calzado = medio(0.25, 0.93, 0.75, 1.0);
    /* cabeza: cara al trozo de la cara, resto pelo */
    rect(8, 0, 8, 8, pelo); rect(16, 0, 8, 8, pelo);
    rect(0, 8, 8, 8, pelo); rect(16, 8, 8, 8, pelo); rect(24, 8, 8, 8, pelo);
    try { x.drawImage(img, 8, 8, 8, 8); } catch (e) { rect(8, 8, 8, 8, medio(0.25, 0.1, 0.75, 0.5)); }
    /* cuerpo */
    rect(20, 16, 8, 4, ropa); rect(28, 16, 8, 4, ropa);
    rect(16, 20, 4, 12, ropa); rect(20, 20, 8, 12, ropa); rect(28, 20, 4, 12, ropa); rect(32, 20, 8, 12, ropa);
    /* brazos */
    [[40, 16], [32, 48]].forEach(function (b) {
      rect(b[0] + 4, b[1], 4, 4, mangas); rect(b[0] + 8, b[1], 4, 4, mangas);
      rect(b[0], b[1] + 4, 4, 12, mangas); rect(b[0] + 4, b[1] + 4, 4, 12, mangas);
      rect(b[0] + 8, b[1] + 4, 4, 12, mangas); rect(b[0] + 12, b[1] + 4, 4, 12, mangas);
    });
    /* piernas y calzado */
    [[0, 16], [16, 48]].forEach(function (b) {
      rect(b[0] + 4, b[1], 4, 4, piernas); rect(b[0] + 8, b[1], 4, 4, piernas);
      rect(b[0], b[1] + 4, 4, 12, piernas); rect(b[0] + 4, b[1] + 4, 4, 12, piernas);
      rect(b[0] + 8, b[1] + 4, 4, 12, piernas); rect(b[0] + 12, b[1] + 4, 4, 12, piernas);
      rect(b[0], b[1] + 13, 4, 3, calzado); rect(b[0] + 4, b[1] + 13, 4, 3, calzado);
      rect(b[0] + 8, b[1] + 13, 4, 3, calzado); rect(b[0] + 12, b[1] + 13, 4, 3, calzado);
    });
    /* la piel generada sale siempre opaca: una foto con transparencia dejaria
       brazos y piernas con agujeros. */
    try {
      var id = x.getImageData(0, 0, W, H), px = id.data;
      for (var p = 3; p < px.length; p += 4) px[p] = 255;
      x.putImageData(id, 0, 0);
    } catch (e2) { }
    return c.toDataURL('image/png');
  }

  /* ---------------- movimientos: los clips de mocap del juego ---------------- */
  var MIX = { mixer: null, obj: null, accion: null, raf: 0, reloj: null, clip: '' };

  function pararMovimiento() {
    try { if (MIX.accion) MIX.accion.stop(); } catch (e) {}
    if (MIX.mixer) { try { MIX.mixer.uncacheRoot(MIX.obj); } catch (e) {} }
    if (MIX.raf) { cancelAnimationFrame(MIX.raf); MIX.raf = 0; }
    MIX.mixer = null; MIX.obj = null; MIX.accion = null; MIX.clip = '';
  }

  /* arma un AnimationClip con los datos del juego, cambiando los nombres de hueso
     de los clips por los del cuerpo (Hips, Spine, LeftArm...). */
  function clipDe(nombre) {
    var T = window.THREE, M = window.MOVS;
    if (!T || !M || !M.datos) return null;
    var d = M.datos[nombre];
    if (!d || !d.bones || !d.times) return null;
    var G = window.__lobbyPoseEstado ? window.__lobbyPoseEstado() : null;
    var obj = G && G.obj;
    if (!obj) return null;
    var hay = {};
    obj.traverse(function (o) { if (o.isBone) hay[String(o.name).toLowerCase()] = o.name; });
    var tr = [];
    for (var k in d.bones) {
      var norm = String(k).toLowerCase().replace(/^.*:/, '');
      var i = norm.lastIndexOf('mixamorig');
      if (i >= 0) norm = norm.slice(i + 9);
      var destino = hay[norm];
      if (!destino) continue;
      tr.push(new T.QuaternionKeyframeTrack(destino + '.quaternion', d.times, d.bones[k]));
    }
    if (tr.length < 6) return null;
    return { clip: new T.AnimationClip(nombre, d.dur, tr), obj: obj };
  }

  var pidiendoMovs = false;
  function cargarMovs() {
    if (window.MOVS || pidiendoMovs) return;
    pidiendoMovs = true;
    var sc = document.createElement('script');
    sc.src = 'sam-avatar/movimientos.js?v=1';
    sc.onload = function () { pidiendoMovs = false; };
    sc.onerror = function () { pidiendoMovs = false; };
    document.head.appendChild(sc);
  }

  function tocarMovimiento(nombre) {
    var T = window.THREE, M = window.MOVS;
    if (!M) {
      /* el motor de movimientos del juego se carga solo cuando se usa */
      cargarMovs();
      var yo = nombre, esperas = 0;
      var iv0 = setInterval(function () {
        esperas++;
        if (window.MOVS) { clearInterval(iv0); tocarMovimiento(yo); }
        else if (esperas > 40) { clearInterval(iv0); decir('No se pudo cargar el motor de movimientos.'); }
      }, 150);
      decir('Cargando los movimientos del juego...');
      return;
    }
    if (!T) { decir('Falta el dibujante.'); return; }
    pararMovimiento();
    decir('Preparando "' + nombre + '"...');
    /* MOVS carga sus paquetes la primera vez que se le pide un clip */
    try { if (M.tocar) M.tocar(nombre, { max: 1 }); } catch (e) {}
    var intentos = 0;
    var iv = setInterval(function () {
      intentos++;
      var c = clipDe(nombre);
      if (c) {
        clearInterval(iv);
        try {
          MIX.obj = c.obj;
          MIX.mixer = new T.AnimationMixer(c.obj);
          MIX.accion = MIX.mixer.clipAction(c.clip);
          MIX.accion.setLoop(T.LoopRepeat, Infinity);
          MIX.accion.play();
          MIX.reloj = new T.Clock();
          MIX.clip = nombre;
          var paso = function () {
            if (!MIX.mixer) return;
            MIX.mixer.update(MIX.reloj.getDelta());
            MIX.raf = requestAnimationFrame(paso);
          };
          paso();
          decir('Movimiento "' + nombre + '" sobre el cuerpo generado.');
        } catch (e) { decir('No se pudo aplicar el movimiento: ' + (e && e.message)); }
        return;
      }
      if (intentos > 80) { clearInterval(iv); decir('Ese movimiento no esta disponible en el juego.'); }
    }, 120);
  }

  /* ---------------- exportar a GLB ----------------
     Sale un glTF 2.0 binario con el esqueleto, la textura embebida y las
     animaciones de los movimientos aplicados. Sirve fuera del juego. */
  function exportarGLB() {
    if (!nuevo || !nuevo.piel) { decir('Primero carga una imagen.'); return; }
    /* el nombre se toma al exportar, no al cargar la imagen */
    if (campo && (campo.value || '').trim()) nuevo.nombre = campo.value.trim();
    if (!window.__glbExportar) { decir('Falta el exportador.'); return; }
    decir('Preparando el GLB...');
    /* la textura tiene que estar cargada antes de empaquetarla */
    var img = new Image();
    img.onload = function () { exportarConImagen(img); };
    img.onerror = function () { decir('No se pudo leer la textura para exportar.'); };
    img.src = nuevo.piel;
  }

  function exportarConImagen(img) {
    var T = window.THREE;
    var o = null;
    try { o = window.__avatarCodigo.crearPiel(T, nuevo.piel, nuevo.nombre || 'Personaje'); } catch (e) { o = null; }
    if (!o) { decir('No se pudo armar el cuerpo.'); return; }
    o.updateMatrixWorld(true);
    var clips = [];
    ['CMU_Wave_A', 'CMU_Dance_A'].forEach(function (n) {
      try { var c = clipDe(n); if (c && c.clip) clips.push(c.clip); } catch (e) {}
    });
    var bytes = null;
    var porQue = '';
    try { bytes = window.__glbExportar(o, { animaciones: clips, mixamo: true, imagen: img, piel: false }); }
    catch (e) { bytes = null; porQue = (e && e.message) || String(e); }
    if (!bytes) { decir('No se pudo exportar el GLB' + (porQue ? (': ' + porQue) : '.')); return; }
    var nombre = (nuevo.nombre || 'personaje').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'personaje';
    window.__glbDescargar(bytes, nombre + '.glb');
    decir('GLB exportado: ' + (bytes.length / 1024).toFixed(1) + ' KB, con esqueleto de 16 huesos' +
      (clips.length ? (' y ' + clips.length + ' animaciones') : ' y sin animaciones') + '.');
    window.__ultimoGLB = bytes;
  }

  /* ---------------- la lista de personajes con piel ---------------- */
  function repintarLista() {
    if (!lista) return;
    var g = leer(CLAVE), mini = leer(CLAVE_MINI), h = '';
    for (var k in g) {
      if (!g[k] || !g[k].piel || k === BORRADOR) continue;
      h += '<div class="sp-it"><img src="' + (mini[k] || '') + '" alt=""><b>' + (g[k].nombre || k) + '</b>' +
        '<div class="tap sp-uso" data-id="' + k + '">Usar</div>' +
        '<div class="tap sp-borrar" data-id="' + k + '">Quitar</div></div>';
    }
    lista.innerHTML = h || '<div class="sp-vacio">Todavía no hay ninguno. Carga una piel de 64x64.</div>';
  }

  function idNuevo(nombre) {
    var base = String(nombre || 'piel').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'piel';
    var g = leer(CLAVE), k = base, n = 2;
    while (g[k]) { k = base + '-' + n; n++; }
    return k;
  }

  /* agrega el personaje a la lista del juego, lo elige y refresca el selector */
  function poner(id) {
    var P = window.PERSONAJE, g = leer(CLAVE)[id];
    if (!P || !P.leer || !P.guardar || !g) { decir('No se pudo poner.'); return; }
    try {
      var l = P.PERSONAJES || [], hay = false;
      for (var i = 0; i < l.length; i++) if (l[i] && l[i].id === id) hay = true;
      if (!hay) l.push({ id: id, nombre: g.nombre || id, modelo: 'piel:' + id, ropa: false });
      var c = P.leer(); c.personaje = id; P.guardar(c);
      var cat = document.querySelector('#lbAvaCat .cat.on');
      if (cat) cat.click();
      var mini = leer(CLAVE_MINI)[id];
      if (mini) {
        var cel = document.querySelector('#lbAvaFilas .pcel[data-valor="' + id + '"] .pimg');
        if (cel) { cel.className = 'pimg'; cel.style.backgroundImage = 'url(\'' + mini + '\')'; cel.style.backgroundSize = 'contain'; cel.style.backgroundPosition = 'center'; }
      }
    } catch (e) { decir('No se pudo poner.'); }
  }

  /* ---------------- panel ---------------- */
  var CSS = '' +
    '#spPanel{position:fixed;inset:0;z-index:2147483000;display:none;visibility:visible;background:rgba(4,7,14,.96);' +
    'color:#e8eefc;font-family:system-ui,Segoe UI,Roboto,sans-serif;overflow:auto;padding:12px 14px 20px}' +
    '#spPanel.on{display:block;visibility:visible}' +
    '#spPanel h4{margin:2px 0 8px;font-size:14px;letter-spacing:.08em}' +
    '#spPanel .sp-x{position:fixed;right:14px;bottom:20px;width:56px;height:56px;line-height:54px;text-align:center;' +
    'font-size:22px;cursor:pointer;z-index:2147483600;background:#1b2740;border:1px solid #3a4c6e;border-radius:12px;' +
    'color:#e8eefc;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    '#spPanel .sp-fila{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}' +
    '#spPanel label.sp-file{display:inline-block;padding:8px 11px;border:1px solid #2b3a55;border-radius:10px;background:#121a2a;cursor:pointer}' +
    '#spPanel label.sp-file input{display:none}' +
    '#spPanel input[type=text]{padding:8px 10px;border-radius:10px;border:1px solid #2b3a55;background:#0d1524;color:#e8eefc;min-width:170px}' +
    '#spPanel .tap{padding:8px 11px;border:1px solid #2b3a55;border-radius:10px;background:#16213a;cursor:pointer;font-size:13px}' +
    '#spPanel button.sp-x,#spPanel button.tap{font-family:inherit;color:#e8eefc;' +
    '-webkit-appearance:none;appearance:none;margin:0}' +
    '#spPanel button.sp-x{font-size:22px;padding:0}' +
    '#spPanel button.tap{font-size:13px}' +
    '#spPanel canvas{background:#0a1120;border:1px solid #22304a;border-radius:12px;display:block;width:170px;height:170px}' +
    '#spPanel .sp-nota{min-height:18px;color:#9fd0ff;font-size:12px;margin-top:4px}' +
    '#spPanel .sp-it{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #1b2438;font-size:13px}' +
    '#spPanel .sp-it img{width:40px;height:40px;image-rendering:pixelated;background:#0a1120;border-radius:8px}' +
    '#spPanel .sp-vacio{color:#8b9ab5;font-size:12px;padding:6px 0}' +
    '#spPanel .sp-movs{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}' +
    '#spPanel #spCvCaja{position:relative;width:170px;height:170px;flex:0 0 auto}' +
    '#spPanel #spCvVacio{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;' +
    'text-align:center;padding:10px;font:600 11px system-ui,Segoe UI,Roboto,sans-serif;color:#8b9ab5;pointer-events:none}' +
    '#spPanel #spCvVacio.oculto{display:none}' +
    '#spPanel #spFotoBloque{display:none;margin-top:10px;padding:10px;border:1px solid #22304a;border-radius:12px;background:#0b1421}' +
    '#spPanel #spFotoBloque.on{display:block}';

  function montarPanel() {
    if (panel) return panel;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    panel = document.createElement('div');
    panel.id = 'spPanel';
    panel.innerHTML = '<button type="button" class="sp-x" id="spCerrar">&#10005;</button>' +
      '<h4>PERSONAJES ARTICULADOS</h4>' +
      '<div class="sp-fila"><label class="sp-file">Cargar piel 64x64<input type="file" id="spFile" accept="image/png,image/*"></label>' +
      '<input type="text" id="spNombre" placeholder="Nombre del personaje" autocomplete="off"></div>' +
      '<div class="sp-fila" style="align-items:flex-start">' +
        '<div id="spCvCaja"><canvas id="spCv" width="256" height="256"></canvas>' +
          '<div id="spCvVacio">Elige una foto o carga una piel 64x64</div></div>' +
        '<div style="flex:1;min-width:200px">' +
          '<div class="sp-movs"><button type="button" class="tap" id="spSaludar">SALUDAR</button><button type="button" class="tap" id="spBailar">BAILAR</button><button type="button" class="tap" id="spParar">PARAR</button></div>' +
          '<div class="sp-fila"><button type="button" class="tap" id="spProbar">Ver</button><button type="button" class="tap" id="spGuardar">Guardar y poner</button>' +
          '<button type="button" class="tap" id="spExportar">Exportar GLB</button>' +
          '<button type="button" class="tap" id="spPielFoto">Crear desde una foto</button></div>' +
          '<div class="sp-nota" id="spNota"></div>' +
          /* 14 dic - Sam: la foto se convierte en personaje AQUI, en esta misma
             pantalla. Antes el boton abria otra pagina (piel-foto.html); ahora
             se abre este bloque y la piel sale al lado, lista para usar. */
          '<div id="spFotoBloque">' +
            '<div class="sp-fila"><label class="sp-file" id="spFotoElegir">Elegir una foto<input type="file" id="spFotoFile" accept="image/*"></label>' +
            '<button type="button" class="tap" id="spFotoUsar" style="display:none">Usar esta piel</button>' +
            '<button type="button" class="tap" id="spFotoCerrar">Cerrar</button></div>' +
            '<div class="sp-fila" style="align-items:flex-start">' +
              '<img id="spFotoVista" alt="" style="display:none;width:96px;height:96px;image-rendering:pixelated;' +
              'background:#0a1120;border:1px solid #22304a;border-radius:8px">' +
              '<div id="spFotoTexto" style="flex:1;min-width:160px;font-size:12px;color:#9fd0ff;line-height:1.35">' +
              'Elige una foto donde se vea la persona entera: la convierto en la piel del personaje.</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<h4 style="margin-top:12px">HECHOS CON PIEL</h4>' +
      '<div id="spLista"></div>';
    document.body.appendChild(panel);
    cv = panel.querySelector('#spCv');
    avisoVacio = panel.querySelector('#spCvVacio');
    nota = panel.querySelector('#spNota');
    lista = panel.querySelector('#spLista');
    entrada = panel.querySelector('#spFile');
    campo = panel.querySelector('#spNombre');

    /* Sam (13 dic): "no tengo forma de salir, la X no funciona". En el telefono
       el click no siempre llega (el lobby maneja el toque) y la X era de 20
       pixeles arriba a la derecha, donde en su telefono puede quedar debajo de
       la barra de la propia app. Se agranda a 56 pixeles, se pone abajo a la
       derecha (donde llega el pulgar y no hay barra de app), fija por encima de
       todo, y se cierra con
       click, touchend y pointerup, y es un <button> de verdad porque dentro de
       la app (WebView) el click sobre un div no siempre llega. */
    var cerrar = function (e) {
      if (e) { try { e.preventDefault(); e.stopPropagation(); } catch (err) {} }
      try {
        panel.classList.remove('on');
        panel.style.setProperty('display', 'none', 'important');
        seguirPreview(false);
        pararMovimiento();
        window.__spAbierta = 0;
        /* Sam (13 dic): al cerrar, la etiqueta del boton se quedaba en
           'ABRIENDO...'. Se restablece aqui, que es el unico camino de cierre. */
        var bb = document.getElementById('spAbrir');
        if (bb) bb.textContent = 'CREAR PERSONAJE CON UNA FOTO';
      } catch (err) {}
      return false;
    };
    window.__spCerrar = cerrar;
    ['spCerrar'].forEach(function (id) {
      var b = panel.querySelector('#' + id);
      if (!b) return;
      b.addEventListener('click', cerrar);
      b.addEventListener('touchend', cerrar, { passive: false });
      b.addEventListener('pointerup', cerrar);
    });
    /* red de seguridad: cualquier toque que caiga sobre la X o sobre VOLVER,
       aunque el evento no llegue al elemento, cierra igual. */
    ['touchend', 'pointerup', 'click'].forEach(function (tipo) {
      document.addEventListener(tipo, function (e) {
        if (!panel || !panel.classList.contains('on')) return;
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('#spCerrar')) cerrar(e);
      }, true);
    });
    panel.querySelector('#spProbar').addEventListener('click', function () {
      if (!nuevo || !nuevo.piel) { decir('Primero carga una piel de 64x64.'); return; }
      ponerEnLobby(nuevo.piel, nuevo.nombre);
      decir('Cuerpo armado con los 16 huesos. Se ve de pie y se mueve, igual que en el lobby.');
    });
    panel.querySelector('#spExportar').addEventListener('click', function () { exportarGLB(); });
    /* 13 dic - Sam quiere el generador de piel desde foto alcanzable desde aqui,
       junto a los demas botones de la seccion, sin menus nuevos.
       14 dic - y dentro de la misma pantalla: el boton ya no abre otra pagina,
       abre el bloque de la foto. La conversion la hace motor-foto.js, que es
       parte del juego (window.__pielDesdeFoto). */
    var bPielFoto = panel.querySelector('#spPielFoto');
    var bloqueFoto = panel.querySelector('#spFotoBloque');
    var fotoFile = panel.querySelector('#spFotoFile');
    var fotoVista = panel.querySelector('#spFotoVista');
    var fotoTexto = panel.querySelector('#spFotoTexto');
    var fotoUsar = panel.querySelector('#spFotoUsar');
    var pielDeFoto = null;

    function fotoDecir(t) { if (fotoTexto) fotoTexto.textContent = t || ''; }

    /* 14 dic - Sam: «esa ventana que está afuera, métela en el juego y elimina
       la otra». La ventana buena es piel-foto.html (HUMANO / MINECRAFT). Se
       muestra adentro, a pantalla completa, con el MISMO archivo: no se
       reescribe nada. El bloque de conversion de aqui adentro deja de usarse. */
    if (bPielFoto) bPielFoto.addEventListener('click', function () {
      var vieja = document.getElementById('spPielFotoCapa');
      if (vieja) vieja.remove();
      if (bloqueFoto) bloqueFoto.classList.remove('on');
      var capa = document.createElement('div');
      capa.id = 'spPielFotoCapa';
      /* 14 dic - el juego deja transformaciones en body, asi que un fixed dentro
         de body se ancla a body y queda detras del panel. Se cuelga del html y se
         ancla a la ventana con vw/vh. */
      capa.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:2147483647;background:#0b0f1a;display:flex;flex-direction:column';
      var barra = document.createElement('div');
      barra.style.cssText = 'flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;background:#16223a;color:#fff;font:800 13px system-ui;border-bottom:1px solid #2a3d5c';
      var tit = document.createElement('div');
      tit.textContent = 'Crear personaje desde una foto';
      var cerrarCapa = document.createElement('button');
      cerrarCapa.type = 'button';
      cerrarCapa.id = 'spPielFotoCerrar';
      cerrarCapa.textContent = '✕ Volver';
      cerrarCapa.style.cssText = 'padding:6px 12px;border-radius:8px;border:1px solid #91a7c7;background:#253957;color:#fff;font:800 13px system-ui;cursor:pointer';
      cerrarCapa.addEventListener('click', function () {
        capa.remove();
        try { repintarLista(); } catch (e) {}
      });
      var marco = document.createElement('iframe');
      marco.id = 'spPielFotoMarco';
      marco.src = 'piel-foto.html';
      marco.style.cssText = 'flex:1 1 auto;width:100%;height:100%;border:0;background:#0b0f1a';
      barra.append(tit, cerrarCapa);
      capa.append(barra, marco);
      (document.documentElement||document.body).appendChild(capa);
      /* piel-foto.html ya sabe que esta adentro: cuando pulsa su propio
         «Volver» manda este mensaje al padre en vez de navegar a index.html. */
      var alRecibir = function (ev) {
        try {
          if (!ev || !ev.data || ev.data.tipo !== 'mundo-cubos:volver') return;
          if (capa.parentNode) capa.remove();
          try { repintarLista(); } catch (e) {}
          removeEventListener('message', alRecibir);
        } catch (e) {}
      };
      addEventListener('message', alRecibir);
    });
    var bFotoCerrar = panel.querySelector('#spFotoCerrar');
    if (bFotoCerrar) bFotoCerrar.addEventListener('click', function () {
      if (bloqueFoto) bloqueFoto.classList.remove('on');
    });

    if (fotoFile) fotoFile.addEventListener('change', function () {
      var f = fotoFile.files && fotoFile.files[0];
      if (!f) return;
      var motor = window.__pielDesdeFoto;
      if (!motor || !motor.desdeFoto) { fotoDecir('Falta el conversor de fotos del juego (motor-foto.js).'); return; }
      pielDeFoto = null;
      if (fotoUsar) fotoUsar.style.display = 'none';
      if (fotoVista) { fotoVista.style.display = 'block'; fotoVista.src = ''; }
      fotoDecir('Mirando la foto...');
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          if (fotoVista) fotoVista.src = String(fr.result);
          fotoDecir('Sacando la figura y midiendo los colores...');
          var t0 = Date.now();
          motor.desdeFoto(img).then(function (r) {
            if (!r || !r.piel) {
              fotoDecir('No encontre una figura en esa foto. Proba con una donde se vea la persona entera, de cuerpo completo.');
              return;
            }
            pielDeFoto = r.piel;
            if (fotoVista) fotoVista.src = r.piel;
            /* 14 dic - Sam: el panel decia "la piel ya esta" y HECHOS CON PIEL
               quedaba vacio. Ahora la foto deja el personaje guardado y puesto
               en el acto: la lista y el cuerpo se llenan juntos. */
            var nombre = (campo.value || '').trim() || 'Personaje de foto';
            nuevo = { piel: r.piel, nombre: nombre };
            if (campo && !campo.value) campo.value = nombre;
            ponerEnLobby(nuevo.piel, nuevo.nombre);
            try { pintarCuerpo(); } catch (e) {}
            var idNuevoHecho = guardarPiel(nombre);
            if (idNuevoHecho) {
              if (fotoUsar) fotoUsar.style.display = 'none';
              fotoDecir('Listo: "' + nombre + '" guardado y puesto (' +
                (r.conPuntos ? 'medido en el cuerpo' : 'medido por proporciones') +
                ', ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s).');
              decir('Personaje creado desde la foto: "' + nombre + '". Ya sale en HECHOS CON PIEL y en TU PERSONAJE.');
              try { if (cv && cv.scrollIntoView) cv.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (e) {}
            } else {
              if (fotoUsar) fotoUsar.style.display = '';
              fotoDecir('La piel salio bien pero no se pudo guardar en el telefono. Toca "Usar esta piel" para reintentar.');
            }
          }).catch(function (e) {
            fotoDecir('No se pudo convertir la foto: ' + ((e && e.message) || e));
          });
        };
        img.onerror = function () { fotoDecir('Esa foto no se pudo leer.'); };
        img.src = String(fr.result);
      };
      fr.onerror = function () { fotoDecir('Esa foto no se pudo leer.'); };
      fr.readAsDataURL(f);
    });

    /* la piel de la foto entra en el MISMO flujo que una piel cargada a mano:
       se arma el cuerpo al lado, se ve, y "Guardar y poner" la deja en el juego */
    /* este boton solo se ve si el guardado automatico fallo: reintenta y deja
       el personaje puesto, igual que el camino normal */
    if (fotoUsar) fotoUsar.addEventListener('click', function () {
      if (!pielDeFoto) { fotoDecir('Primero elegi una foto.'); return; }
      var nombre = (campo.value || '').trim() || 'Personaje de foto';
      nuevo = { piel: pielDeFoto, nombre: nombre };
      if (campo && !campo.value) campo.value = nombre;
      ponerEnLobby(nuevo.piel, nuevo.nombre);
      try { pintarCuerpo(); } catch (e) {}
      if (guardarPiel(nombre)) {
        fotoUsar.style.display = 'none';
        fotoDecir('Guardado: "' + nombre + '". Ya sale en HECHOS CON PIEL y en TU PERSONAJE.');
        decir('Personaje creado desde la foto: "' + nombre + '". Ya sale en HECHOS CON PIEL y en TU PERSONAJE.');
      } else {
        fotoDecir('No se pudo guardar en el telefono.');
      }
    });
    panel.querySelector('#spSaludar').addEventListener('click', function () { tocarMovimiento('CMU_Wave_A'); });
    panel.querySelector('#spBailar').addEventListener('click', function () { tocarMovimiento('CMU_Dance_A'); });
    panel.querySelector('#spParar').addEventListener('click', function () { pararMovimiento(); decir('Movimiento parado.'); });
    /* 14 dic - una sola forma de guardar, para que el boton y la foto hagan
       exactamente lo mismo: mc_pieles + miniatura + poner en TU PERSONAJE. */
    function guardarPiel(nombre) {
      if (!nuevo || !nuevo.piel) return null;
      nombre = String(nombre || '').trim() || 'Personaje con piel';
      nuevo.nombre = nombre;
      var id = idNuevo(nombre);
      var g = leer(CLAVE); g[id] = { nombre: nombre, piel: nuevo.piel };
      if (!escribir(CLAVE, g)) { decir('No se pudo guardar en el telefono.'); return null; }
      /* la miniatura sale del cuerpo YA pintado: si se copia antes, queda vacia */
      try { pintarCuerpo(); } catch (e) {}
      var miniUri = null;
      try { miniUri = cv ? cv.toDataURL('image/png') : null; } catch (e) { miniUri = null; }
      if (miniUri) { var mini = leer(CLAVE_MINI); mini[id] = miniUri; escribir(CLAVE_MINI, mini); window.__MINI_C[id] = miniUri; }
      repintarLista();
      poner(id);
      return id;
    }
    panel.querySelector('#spGuardar').addEventListener('click', function () {
      if (!nuevo || !nuevo.piel) { decir('Primero carga una piel de 64x64.'); return; }
      var nombre = (campo.value || '').trim() || 'Personaje con piel';
      if (guardarPiel(nombre)) decir('Guardado como "' + nombre + '". Ya sale en TU PERSONAJE.');
    });
    panel.querySelector('#spLista').addEventListener('click', function (e) {
      var t = e.target.closest('[data-id]');
      if (!t) return;
      var id = t.getAttribute('data-id');
      if (t.classList.contains('sp-borrar')) {
        var g = leer(CLAVE); delete g[id]; escribir(CLAVE, g);
        var m = leer(CLAVE_MINI); delete m[id]; escribir(CLAVE_MINI, m); delete window.__MINI_C[id];
        repintarLista(); decir('Quitado.');
        return;
      }
      if (t.classList.contains('sp-uso')) {
        var gg = leer(CLAVE)[id];
        if (gg) { nuevo = { piel: gg.piel, nombre: gg.nombre }; campo.value = gg.nombre || ''; ponerEnLobby(gg.piel, gg.nombre); }
        poner(id);
        decir('Puesto: se ve en el lobby y en el mundo.');
      }
    });
    entrada.addEventListener('change', function () {
      var f = entrada.files && entrada.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var propia = (img.naturalWidth === 64 && img.naturalHeight === 64);
          var piel = null;
          try { piel = pielDesdeImagen(img); } catch (e) { piel = null; }
          if (!piel) { decir('Esa imagen no se pudo preparar como piel.'); return; }
          nuevo = { piel: piel, nombre: (campo.value || '').trim() || f.name.replace(/\.[a-z0-9]+$/i, '') };
          if (!campo.value) campo.value = nuevo.nombre;
          ponerEnLobby(nuevo.piel, nuevo.nombre);
          decir(propia
            ? 'Piel de 64x64 cargada. El cuerpo esta armado al lado: si te gusta, "Guardar y poner".'
            : 'Imagen de ' + img.naturalWidth + 'x' + img.naturalHeight + ' convertida en piel de 64x64. El cuerpo esta armado al lado: si te gusta, "Guardar y poner".');
          /* el cuerpo recien armado y el aviso tienen que verse sin desplazar */
          try {
            if (cv && cv.scrollIntoView) cv.scrollIntoView({ block: 'center', inline: 'nearest' });
            if (nota && nota.scrollIntoView) nota.scrollIntoView({ block: 'nearest' });
          } catch (e) {}
        };
        img.onerror = function () { decir('Esa imagen no se pudo leer.'); };
        img.src = String(fr.result);
      };
      fr.readAsDataURL(f);
    });
    return panel;
  }

  function abrir() {
    montarPanel();
    panel.classList.add('on');
    /* el lobby deja los paneles en visibility:hidden cuando abre el suyo; se
       fuerza aqui para que la seccion se vea siempre por encima. */
    try {
      panel.style.setProperty('visibility', 'visible', 'important');
      panel.style.setProperty('display', 'block', 'important');
      panel.style.setProperty('opacity', '1', 'important');
    } catch (e) {}
    repintarLista();
    decir('');
    /* 14 dic - al abrir con personajes ya guardados se muestra el ultimo: el
       recuadro no queda vacio para quien ya tiene uno */
    if (!nuevo) {
      var gs = leer(CLAVE), ult = null;
      for (var ks in gs) if (gs[ks] && gs[ks].piel && ks !== BORRADOR) ult = gs[ks];
      if (ult) {
        nuevo = { piel: ult.piel, nombre: ult.nombre || 'Personaje' };
        if (campo && !campo.value) campo.value = nuevo.nombre;
      }
    }
    seguirPreview(true);
    /* el panel es fijo y tapa la pantalla, pero en un telefono el panel del
       selector puede estar desplazado: se lleva la seccion a la vista y se
       vuelve al principio para que se vea el titulo, la carga y el cuerpo. */
    try {
      panel.scrollTop = 0;
      if (panel.scrollIntoView) panel.scrollIntoView({ block: 'start', inline: 'start' });
      var cab = panel.querySelector('h4');
      if (cab && cab.scrollIntoView) cab.scrollIntoView({ block: 'start' });
      window.__spAbierta = Date.now();
    } catch (e) {}
  }
  window.__seccionPersonajesAbrir = abrir;

  /* ---------------- entrada en el menu ----------------
     El boton va pegado al cuerpo de la pagina, no dentro del panel del
     selector: en vertical el juego gira ese panel con una transformacion y
     cualquier cosa metida dentro acaba fuera de la pantalla. Como elemento
     fijo se ve en las dos orientaciones. */
  var boton = null;
  function crearBoton() {
    if (boton) return boton;
    boton = document.createElement('div');
    boton.id = 'spAbrir';
    boton.textContent = 'CREAR PERSONAJE CON UNA FOTO';
    /* el lobby esconde con visibility:hidden todo lo que no es suyo: hay que
       forzar la visibilidad, igual que hace el panel de la seccion. */
    boton.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:10px;z-index:2147482995;' +
      'display:none;visibility:visible !important;opacity:1 !important;padding:12px 18px;border:1px solid #3f6ea8;border-radius:12px;' +
      'background:linear-gradient(180deg,#2b6fc4,#1b4c8a);color:#fff;font:700 14px system-ui,Segoe UI,Roboto,sans-serif;' +
      'text-align:center;cursor:pointer;box-shadow:0 6px 18px #0009;max-width:min(92vw,520px)';
    boton.addEventListener('click', function (ev) {
      try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
      boton.textContent = 'ABRIENDO...';
      abrir();
    });
    document.body.appendChild(boton);
    return boton;
  }

  /* Sam (14 dic): el boton azul salia encima de TU PERSONAJE y tapaba el titulo,
     y dentro de esa ventana ya esta el mismo camino ("Crear desde una foto").
     Ahora vive en el lobby, debajo de la cabecera, y se esconde en cuanto hay
     una ventana abierta (TU PERSONAJE o el panel de la seccion). */
  function sincronizarBoton() {
    crearBoton();
    var q = document.getElementById('lbPanel4');
    var abierto = false;
    if (q) {
      var cs = getComputedStyle(q);
      var rr = q.getBoundingClientRect();
      abierto = cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity || 1) > 0.05 &&
                rr.width > 8 && rr.height > 8;
    }
    var seccionAbierta = !!(panel && panel.classList.contains('on'));
    /* Sam (14 dic): dentro del mundo este boton no pinta nada; solo existe en el
       lobby y solo con la ventana TU PERSONAJE abierta. Se mira lo mismo que usa
       el lobby para saber si ya entramos al mundo (#me empieza con "Eres:"). */
    var enMundo = false;
    try {
      if (window.__enMundo === true) enMundo = true;
      var me = document.getElementById('me');
      if (me && /^Eres:/.test(me.textContent || '')) enMundo = true;
      var lob = document.getElementById('lobby');
      if (lob) {
        var cl = getComputedStyle(lob);
        if (cl.display === 'none' || cl.visibility === 'hidden') enMundo = true;
      }
    } catch (e) {}
    var mostrar = abierto && !seccionAbierta && !enMundo;
    boton.style.setProperty('display', mostrar ? 'block' : 'none', 'important');
    if (!mostrar) return;
    boton.style.setProperty('visibility', 'visible', 'important');
    /* debajo de la cabecera: se toma el borde de abajo de lo que vive arriba */
    var y = 0;
    ['lbProf', 'lbLogo', 'lbTopR'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (r.height > 4 && r.bottom > y) y = r.bottom;
    });
    boton.style.top = Math.round((y || 44) + 8) + 'px';
  }

  setInterval(sincronizarBoton, 400);
  sincronizarBoton();

  /* ganchos para las pruebas automaticas */
  window.__pielDeImagen = function (img) { try { return pielDesdeImagen(img); } catch (e) { return null; } };
  window.__recorteCara = function (img) { try { return recorteCara(img); } catch (e) { return null; } };
})();

