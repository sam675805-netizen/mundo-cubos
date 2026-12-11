/* Mundo Cubos - TU PERSONAJE
   Personaje, ropa, peinado, estilo y mascota. Se guarda en el navegador (mc_avatar).
   La pantalla de iniciar lo dibuja; dentro del mundo se aplica al avatar 3D real. */
(function () {
  'use strict';
  if (window.PERSONAJE) return;

  var PALETA = {
    piel:     ['#f3cfa9', '#e0ac69', '#c68642', '#a9714b', '#8d5524', '#5c3a21'],
    pelo:     ['#2a2118', '#5a3a1a', '#8a5a2b', '#d9b44a', '#b03a2e', '#e8e8e8', '#3b2a6b'],
    camisa:   ['#2b2f3a', '#c62828', '#e8590c', '#f5c211', '#1f7a4d', '#0e717d', '#2a5db0', '#8e44ad', '#e8eefc'],
    pantalon: ['#25282f', '#192b3e', '#3b2f2a', '#4a4f5c', '#6b4a2a', '#111318', '#7d3c98'],
    zapatos:  ['#14161c', '#f2f2f2', '#c62828', '#2a5db0', '#7a5230', '#1f7a4d'],
    gorro:    ['', '#c62828', '#111318', '#f5c211', '#1f7a4d', '#2a5db0', '#e8eefc'],
    gafas:    ['', '#111318', '#f5c211', '#e8eefc', '#c62828']
  };

  /* Personajes: 'sam' es el modelo articulado (se le cambia ropa, pelo y accesorios).
     Los demas son muñecos de la biblioteca del juego, tal cual, sin cambios de ropa. */
  var PERSONAJES = [
    { id: 'sam', nombre: 'Sam', modelo: '', ropa: true, nota: 'Se le puede cambiar la ropa' },
    { id: 'robothead', nombre: 'Robot', modelo: 'biblioteca/models/av-robothead.glb', ropa: false },
    { id: 'skull', nombre: 'Calavera', modelo: 'biblioteca/models/av-skull.glb', ropa: false },
    { id: 'froggy', nombre: 'Rana', modelo: 'biblioteca/models/av-froggy.glb', ropa: false },
    { id: 'teddy', nombre: 'Osito', modelo: 'biblioteca/models/av-teddy.glb', ropa: false },
    { id: 'shark-person', nombre: 'Tiburón', modelo: 'biblioteca/models/av-shark-person.glb', ropa: false }
  ];

  /* Mascotas: cada una acompaña y da una ventaja de verdad. */
  var MASCOTAS = [
    { id: '', nombre: 'Ninguna', ventaja: '' },
    { id: 'buho', nombre: 'Búho', ventaja: 'Alumbra de noche' },
    { id: 'gatito', nombre: 'Gatito', ventaja: 'Te cura poco a poco' },
    { id: 'perro', nombre: 'Perro', ventaja: 'Ladra si hay un monstruo cerca' }
  ];

  var DEF = { v: 1, personaje: 'sam', piel: '#e0ac69', pelo: '#2a2118', camisa: '#2b2f3a',
    pantalon: '#192b3e', zapatos: '#14161c', gorro: '', gafas: '', mascota: '', visible: true };

  function hex(v, alt) { return /^#[0-9a-f]{6}$/i.test(v || '') ? String(v).toLowerCase() : alt; }
  function limpia(c) {
    c = c || {};
    return {
      v: 1,
      personaje: PERSONAJES.some(function (p) { return p.id === c.personaje; }) ? c.personaje : 'sam',
      piel: hex(c.piel, DEF.piel), pelo: hex(c.pelo, DEF.pelo), camisa: hex(c.camisa, DEF.camisa),
      pantalon: hex(c.pantalon, DEF.pantalon), zapatos: hex(c.zapatos, DEF.zapatos),
      gorro: hex(c.gorro, ''), gafas: hex(c.gafas, ''),
      mascota: MASCOTAS.some(function (m) { return m.id === c.mascota; }) ? c.mascota : '',
      visible: c.visible === false ? false : true   // mostrar u ocultar la mascota
    };
  }

  var actual = null, oyentes = [];
  function leer() {
    if (actual) return actual;
    var g = null;
    try { g = JSON.parse(localStorage.getItem('mc_avatar') || 'null'); } catch (e) {}
    actual = limpia(g || DEF);
    return actual;
  }
  function guardar(cfg) {
    actual = limpia(cfg || actual || DEF);
    try { localStorage.setItem('mc_avatar', JSON.stringify(actual)); } catch (e) {}
    for (var i = 0; i < oyentes.length; i++) { try { oyentes[i](actual); } catch (e) {} }
    aplicar3D(true);
    return actual;
  }
  function cambiar(campo, valor) { var c = limpia(leer()); c[campo] = valor; return guardar(c); }
  function alCambiar(f) { if (typeof f === 'function') { oyentes.push(f); try { f(leer()); } catch (e) {} } }
  function alAzar() {
    function uno(l) { return l[Math.floor(Math.random() * l.length)]; }
    return guardar({
      personaje: uno(PERSONAJES).id, piel: uno(PALETA.piel), pelo: uno(PALETA.pelo),
      camisa: uno(PALETA.camisa), pantalon: uno(PALETA.pantalon), zapatos: uno(PALETA.zapatos),
      gorro: Math.random() < 0.45 ? uno(PALETA.gorro) : '', gafas: Math.random() < 0.4 ? uno(PALETA.gafas) : '',
      mascota: uno(MASCOTAS).id
    });
  }

  function rgb(h) {
    h = String(h || '#fff').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.substr(0, 2), 16) || 0, parseInt(h.substr(2, 2), 16) || 0, parseInt(h.substr(4, 2), 16) || 0];
  }
  function hsl(h) {
    var c = rgb(h).map(function (v) { return v / 255; });
    var mx = Math.max.apply(null, c), mn = Math.min.apply(null, c), l = (mx + mn) / 2, s = 0, hu = 0;
    if (mx !== mn) {
      var d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === c[0]) hu = ((c[1] - c[2]) / d + (c[1] < c[2] ? 6 : 0)) / 6;
      else if (mx === c[1]) hu = ((c[2] - c[0]) / d + 2) / 6;
      else hu = ((c[0] - c[1]) / d + 4) / 6;
    }
    return [hu * 360, s * 100, l * 100];
  }
  function claro(h, k) { return 'rgb(' + rgb(h).map(function (v) { return Math.round(v + (255 - v) * k); }).join(',') + ')'; }
  function oscuro(h, k) { return 'rgb(' + rgb(h).map(function (v) { return Math.round(v * (1 - k)); }).join(',') + ')'; }

  window.PERSONAJE = {
    PALETA: PALETA, PERSONAJES: PERSONAJES, MASCOTAS: MASCOTAS, DEF: DEF,
    leer: leer, guardar: guardar, cambiar: cambiar, alAzar: alAzar, alCambiar: alCambiar,
    rgb: rgb, hsl: hsl, claro: claro, oscuro: oscuro,
    aplicar3D: function (f) { aplicar3D(f); },
    pedirPresentacion: function () { presentar = true; }
  };

  /* ================= avatar 3D ================= */
  var T3 = function () { return window.THREE; };
  var cacheTex = {}, firma = '', accesorios = [], muñeco = null, muñecoId = '', mascotaObj = null, mascotaId = '';

  function raiz() { var a = window.__samAvatar; return a && a.listo && a.obj ? a.obj : null; }
  function buscar(o, n) {
    var r = null;
    if (!o || !o.traverse) return null;
    o.traverse(function (x) {
      if (r) return;
      var s = x.name || '';
      if (s === n || s.slice(-(n.length + 1)) === ':' + n || s.slice(-(n.length + 1)) === '_' + n) r = x;
    });
    return r;
  }

  function tenida(map, hex1, hex2, corte) {
    var img = map && map.image;
    if (!img) return null;
    var k = (map.uuid || 'x') + hex1 + (hex2 || '') + (corte || '');
    if (cacheTex[k]) return cacheTex[k];
    var w = img.width || 256, h = img.height || 256;
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var g = cv.getContext('2d');
    try { g.drawImage(img, 0, 0, w, h); } catch (e) { return null; }
    var d;
    try { d = g.getImageData(0, 0, w, h); } catch (e) { return null; }
    var p = d.data, c1 = rgb(hex1), c2 = hex2 ? rgb(hex2) : c1, lim = corte || 0;
    for (var i = 0; i < p.length; i += 4) {
      var l = (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) / 255, c = c1, m = 0.10 + 0.95 * l;
      if (hex2 && l < lim) { c = c2; m = 0.45 + 0.95 * l; }
      p[i] = Math.min(255, c[0] * m); p[i + 1] = Math.min(255, c[1] * m); p[i + 2] = Math.min(255, c[2] * m);
    }
    g.putImageData(d, 0, 0);
    var T = T3(), tex = new T.Texture(cv);
    tex.flipY = map.flipY === undefined ? false : map.flipY;
    tex.wrapS = map.wrapS; tex.wrapT = map.wrapT;
    if (map.repeat) tex.repeat.copy(map.repeat);
    if (map.offset) tex.offset.copy(map.offset);
    if (T.sRGBEncoding !== undefined) tex.encoding = T.sRGBEncoding;
    tex.needsUpdate = true;
    cacheTex[k] = tex;
    return tex;
  }

  function pintar(malla, hex1, hex2, corte) {
    if (!malla || !malla.material) return;
    var ms = Array.isArray(malla.material) ? malla.material : [malla.material];
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      if (!m || !(m.__base || m.map)) continue;
      m.__base = m.__base || m.map;
      var t = tenida(m.__base, hex1, hex2, corte);
      if (!t) continue;
      m.map = t;
      if (m.color && m.color.setHex) m.color.setHex(0xffffff);
      m.needsUpdate = true;
    }
  }

  function quitar(lista) {
    for (var i = 0; i < lista.length; i++) {
      try { if (lista[i].parent) lista[i].parent.remove(lista[i]); } catch (e) {}
    }
    lista.length = 0;
  }

  function accesorios3D(obj, cfg) {
    quitar(accesorios);
    var T = T3();
    if (!T || (!cfg.gorro && !cfg.gafas)) return;
    var hueso = buscar(obj, 'Head') || buscar(obj, 'AvatarHead');
    var malla = buscar(obj, 'AvatarHead');
    if (!hueso || !malla) return;
    var caja = new T.Box3().setFromObject(malla), tam = new T.Vector3(), cen = new T.Vector3();
    caja.getSize(tam); caja.getCenter(cen);
    if (!tam.x) return;
    var w = tam.x, h = tam.y, d = tam.z, g = new T.Group();
    function caja3(w, h, d, col, x, y, z) {
      var m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: new T.Color(col) }));
      m.position.set(x, y, z); g.add(m);
    }
    if (cfg.gorro) {
      caja3(w * 1.10, h * 0.26, d * 1.10, cfg.gorro, 0, h * 0.26, 0);
      caja3(w * 1.04, h * 0.08, d * 0.62, cfg.gorro, 0, h * 0.17, d * 0.46);
    }
    if (cfg.gafas) {
      caja3(w * 0.40, h * 0.17, d * 0.12, cfg.gafas, -w * 0.22, h * 0.04, d * 0.58);
      caja3(w * 0.40, h * 0.17, d * 0.12, cfg.gafas, w * 0.22, h * 0.04, d * 0.58);
      caja3(w * 0.16, h * 0.05, d * 0.10, cfg.gafas, 0, h * 0.06, d * 0.58);
    }
    g.position.copy(cen);
    obj.updateMatrixWorld(true);
    if (hueso.attach) hueso.attach(g); else hueso.add(g);
    accesorios.push(g);
  }

  function aplicar3D(forzar) {
    var obj = raiz();
    if (!obj) return false;
    var cfg = leer();
    var f = [cfg.personaje, cfg.piel, cfg.pelo, cfg.camisa, cfg.pantalon, cfg.zapatos, cfg.gorro, cfg.gafas, cfg.mascota].join('|');
    if (!forzar && f === firma) return true;
    firma = f;

    /* personaje: si no es Sam, el muñeco de la biblioteca toma su lugar */
    var esSam = cfg.personaje === 'sam';
    obj.scale.setScalar(esSam ? (obj.__escalaSam || (obj.__escalaSam = obj.scale.x)) : 0.0001);
    if (esSam) {
      pintar(buscar(obj, 'outfit_top'), cfg.camisa);
      pintar(buscar(obj, 'outfit_bottom'), cfg.pantalon);
      pintar(buscar(obj, 'outfit_shoes'), cfg.zapatos);
      pintar(buscar(obj, 'AvatarBody'), cfg.piel);
      pintar(buscar(obj, 'AvatarHead'), cfg.piel, cfg.pelo, 0.52);
      accesorios3D(obj, cfg);
    } else {
      quitar(accesorios);
      ponerMuñeco(cfg.personaje);
    }
    ponerMascota(cfg.mascota);
    try { var w = window.__w; if (w && w.me) w.me.hue = Math.round(hsl(cfg.camisa)[0]); } catch (e) {}
    return true;
  }

  /* ---------- muñeco de la biblioteca ---------- */
  function ponerMuñeco(id) {
    if (muñecoId === id && muñeco) return;
    var T = T3(), a = window.__samAvatar;
    if (!T || !a || !a.escena) return;
    quitar([muñeco]);
    muñeco = null; muñecoId = id;
    var p = PERSONAJES.filter(function (x) { return x.id === id; })[0];
    if (!p || !p.modelo || !T.GLTFLoader) return;
    new T.GLTFLoader().load(p.modelo, function (gl) {
      try {
        var o = gl.scene;
        o.updateMatrixWorld(true);
        var caja = new T.Box3().setFromObject(o), alto = Math.max(0.001, caja.max.y - caja.min.y);
        var esc = 1.78 / alto;
        o.scale.setScalar(esc);
        o.updateMatrixWorld(true);
        var c2 = new T.Box3().setFromObject(o);
        o.position.y -= c2.min.y;
        o.traverse(function (m) { if (m.isMesh) { m.frustumCulled = false; m.castShadow = true; } });
        a.escena.add(o);
        muñeco = o;
        muñecoId = id;
        if (leer().personaje === id) firma = '';
      } catch (e) {}
    }, undefined, function () { muñeco = null; muñecoId = ''; });
  }

  /* ---------- mascota ---------- */
  function ponerMascota(id) {
    if (mascotaId === id && mascotaObj) return;
    var T = T3(), a = window.__samAvatar;
    mascotaId = id;
    quitar([mascotaObj]);
    mascotaObj = null;
    if (!T || !a || !a.escena || !id) return;
    var g = new T.Group();
    var c1 = id === 'buho' ? 0x8d6e63 : id === 'gatito' ? 0xffb74d : 0x795548;
    var c2 = id === 'buho' ? 0x4e342e : id === 'gatito' ? 0xffe0b2 : 0x3e2723;
    function caja(w, h, d, col, x, y, z) {
      var m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: col }));
      m.position.set(x, y, z); g.add(m); return m;
    }
    caja(0.34, 0.34, 0.34, c1, 0, 0.28, 0);
    caja(0.26, 0.24, 0.10, c2, 0, 0.30, 0.17);
    caja(0.08, 0.08, 0.03, 0xffffff, -0.07, 0.34, 0.23);
    caja(0.08, 0.08, 0.03, 0xffffff, 0.07, 0.34, 0.23);
    caja(0.05, 0.05, 0.03, 0x111111, -0.07, 0.34, 0.26);
    caja(0.05, 0.05, 0.03, 0x111111, 0.07, 0.34, 0.26);
    if (id === 'buho') { caja(0.12, 0.16, 0.10, c2, -0.12, 0.50, 0); caja(0.12, 0.16, 0.10, c2, 0.12, 0.50, 0); }
    else { caja(0.12, 0.12, 0.06, c1, -0.11, 0.50, 0); caja(0.12, 0.12, 0.06, c1, 0.11, 0.50, 0); }
    caja(0.10, 0.26, 0.10, c2, -0.10, 0.06, 0); caja(0.10, 0.26, 0.10, c2, 0.10, 0.06, 0);
    // ninguna mascota mas alta que el buho: 0,66 bloques
    try {
      var alto = new T.Box3().setFromObject(g).getSize(new T.Vector3()).y;
      if (alto > 0.66) g.scale.setScalar(0.66 / alto);
    } catch (e) {}
    g.traverse(function (o) { o.raycast = function () {}; });   // no intercepta toques ni rayos
    g.userData.noPick = true;
    a.escena.add(g);
    mascotaObj = g;
    if (id === 'buho') {
      var luz = new T.PointLight(0xffe082, 1.6, 14, 2);
      luz.position.set(0, 1.2, 0);
      g.add(luz);
      mascotaObj.__luz = luz;
    }
  }

  /* ---------- seguimiento por cuadro ---------- */
  var t0 = performance.now(), ultimo = 0;
  function cuadro() {
    requestAnimationFrame(cuadro);
    var ahora = performance.now();
    if (ahora - ultimo < 40) return;
    var dt = (ahora - ultimo) / 1000; ultimo = ahora;
    var w = window.__w, me = w && w.me;
    if (!me) return;
    var cfg = leer();
    if (cfg.personaje !== 'sam' && !muñeco) ponerMuñeco(cfg.personaje);
    if (cfg.mascota && !mascotaObj) ponerMascota(cfg.mascota);
    if (mascotaObj) mascotaObj.visible = cfg.visible !== false;
    var yaw = typeof me.yaw === 'number' ? me.yaw : 0;
    if (muñeco) {
      muñeco.position.x = me.x; muñeco.position.z = me.z; muñeco.position.y = me.y + (me.vy ? 0 : 0);
      muñeco.rotation.y = yaw + Math.PI;
      muñeco.position.y = me.y + Math.abs(Math.sin(ahora / 260)) * 0.06;
    }
    if (mascotaObj) {
      // detras y a la derecha del jugador, nunca delante de la camara.
      // distancia fija 3 bloques: 2.75 atras + 1.2 al lado -> 3.0
      var atras = 2.75, lado = 1.2;
      var bx = me.x - Math.sin(yaw) * atras + Math.cos(yaw) * lado + Math.cos(ahora / 700) * 0.12;
      var bz = me.z - Math.cos(yaw) * atras - Math.sin(yaw) * lado + Math.sin(ahora / 700) * 0.12;
      mascotaObj.position.set(bx, me.y + 0.04 + Math.sin(ahora / 380) * 0.05, bz);
      mascotaObj.rotation.y = yaw;
    }
    if (cfg.mascota === 'gatito' && me.hp !== undefined && me.hp < 20) {
      if (!window.__curaT || ahora - window.__curaT > 5000) { window.__curaT = ahora; try { me.hp = Math.min(20, me.hp + 1); } catch (e) {} }
    }
    if (cfg.mascota === 'perro' && w.mobs) {
      if (!window.__ladraT || ahora - window.__ladraT > 12000) {
        for (var i = 0; i < w.mobs.length; i++) {
          var m = w.mobs[i];
          if (m && Math.hypot(m.x - me.x, m.z - me.z) < 12) {
            window.__ladraT = ahora;
            try { window.dispatchEvent(new CustomEvent('mc:aviso', { detail: 'Tu perro ladra: hay un monstruo cerca' })); } catch (e) {}
            break;
          }
        }
      }
    }
  }

  var espera = setInterval(function () {
    if (raiz()) { aplicar3D(true); clearInterval(espera); requestAnimationFrame(cuadro); }
  }, 400);

  var presentar = false;
  window.addEventListener('mundo:iniciado', function () {
    aplicar3D(true);
    if (!presentar) return;
    presentar = false;
    var n = 0, iv = setInterval(function () {
      var a = window.__samAvatar;
      if (a && a.listo && a.obj) {
        clearInterval(iv);
        var antes = a.modo;
        a.modo = 2;
        setTimeout(function () { a.modo = antes === undefined ? 0 : antes; }, 4000);
      } else if (++n > 20) clearInterval(iv);
    }, 300);
  });
})();
