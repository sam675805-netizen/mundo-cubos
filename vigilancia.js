/*!
 * vigilancia.js - Mundo Cubos
 * Camaras fijas de vigilancia en el pueblo, su marca en el mapa, la pantalla
 * del cine mostrando lo que captan, reconocimiento simulado de personas y
 * objetos (IA), drones por usuario de varios tipos y las gradas escalonadas
 * de la sala del cine.
 *
 *   CUBOS_VIGILANCIA.montar(api) -> { empezar(), parar(), estado(), ... }
 *
 * api (todo opcional; por defecto se lee de window.__w):
 *   escena()       -> escena de three.js
 *   yo()           -> jugador local
 *   mobs()         -> aldeanos y animales
 *   bots()         -> otros jugadores simulados
 *   peers()        -> jugadores conectados de verdad (Map)
 *   bloque(x,y,z)  -> id del bloque
 *   poner(x,y,z,t) -> pone un bloque
 *   camara()       -> camara del juego
 *   mundo()        -> nombre del mundo
 *
 * No toca dinero, cuentas ni red. No rompe nada si el mundo no es el pueblo:
 * se queda esperando.
 */
(function () {
  'use strict';

  var VERSION = 1;

  // ------------------------------- ajustes --------------------------------
  var ANCHO_FEED = 640, ALTO_FEED = 200, ASPECTO = ANCHO_FEED / ALTO_FEED;
  var FPS_FEED = 8, FPS_FEED_LEJOS = 2, DIST_FEED_LEJOS = 70;
  var SEG_POR_CAMARA = 8;              // cada cuanto cambia la camara del cine
  var CICLO_DRON = 1;                  // multiplicador de velocidad

  // Camaras fijas, atornilladas a la pared de un edificio del pueblo.
  //   ancla: [x, z, y] = celda de pared (ladrillo, madera, piedra labrada...) y
  //          la de abajo tambien de pared. Nunca hojas, tronco, tierra ni aire.
  //   cara:  lado por el que sale la mensula, hacia la calle que vigila.
  //   mira:  punto de la calle que vigila.
  // La cabeza queda 1 bloque sobre el ancla (6 a 10 sobre la calle) y a 2
  // bloques de la pared como maximo. Ninguna camara tiene poste al piso.
  var CAMARAS = [
    { n: 'Plaza',             ancla: [77, 190, 20], cara: 'S', mira: [79, 15.6, 200] },
    { n: 'Calle principal',   ancla: [98, 190, 22], cara: 'O', mira: [88, 15.6, 200] },
    { n: 'Entrada del cine',  ancla: [80, 190, 20], cara: 'S', mira: [80, 15.6, 195] },
    { n: 'Taquilla',          ancla: [85, 190, 20], cara: 'S', mira: [85, 15.6, 198] },
    { n: 'Tienda',            ancla: [54, 202, 21], cara: 'E', mira: [66, 15.6, 204] },
    { n: 'Restaurante',       ancla: [54, 208, 21], cara: 'E', mira: [62, 15.6, 207] },
    { n: 'Camino de entrada', ancla: [54, 216, 21], cara: 'E', mira: [68, 15.6, 216] }
  ];
  for (var _i = 0; _i < CAMARAS.length; _i++) { CAMARAS[_i].x = CAMARAS[_i].ancla[0]; CAMARAS[_i].z = CAMARAS[_i].ancla[1]; }
  var SUELO_PUEBLO = 14;

  // Sitios que la "IA" reconoce como objetos (no se mueven).
  var OBJETOS = [
    { n: 'Fuente',       x: 80,  y: 15.4, z: 200, alto: 2.2, ancho: 3.2 },
    { n: 'Letrero CINE', x: 80,  y: 20.7, z: 190.6, alto: 3.6, ancho: 15 },
    { n: 'Taquilla',     x: 85,  y: 15.2, z: 198.5, alto: 2.0, ancho: 2.4 },
    { n: 'Tienda',       x: 66,  y: 15.2, z: 200, alto: 2.6, ancho: 8 },
    { n: 'Banca',        x: 74,  y: 15.2, z: 210, alto: 1.0, ancho: 2.4 }
  ];

  var NOMBRES_ALDEANO = ['Rosa', 'Julian', 'Lucia', 'Fermin', 'Marisol', 'Chuy', 'Elena', 'Nacho',
    'Tomas', 'Pancha', 'Beto', 'Nieves', 'Ramon', 'Sole'];

  var COLOR_TIPO = {
    jugador: '#4be1ff',
    aldeano: '#ffd34b',
    animal: '#b9f27c',
    objeto: '#ff8f4b'
  };

  var TIPOS_DRON = {
    vigilancia: { n: 'Vigilancia', color: 0x2f6bd8, radio: 9,  alto: 17, vel: 0.20, led: 0x59a8ff },
    reparto:    { n: 'Reparto',    color: 0xd8762f, radio: 7,  alto: 14, vel: 0.32, led: 0xffa53a },
    recreativo: { n: 'Recreativo', color: 0xd83a8a, radio: 5,  alto: 13, vel: 0.55, led: 0xff4bd0 },
    tripulado:  { n: 'Tripulado',  color: 0x2f9e5a, radio: 11, alto: 19, vel: 0.12, led: 0x7dff8a }
  };

  // ------------------------------ utilidades -------------------------------
  function ahora() { return performance.now(); }
  function el(tag, css, txt) {
    var n = document.createElement(tag);
    if (css) n.style.cssText = css;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function caja(w, h, d, color, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: color }));
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }
  function limitar(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function semilla(txt) {
    var h = 2166136261, i;
    for (i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function ruido(t) { return (Math.sin(t * 12.9898) * 43758.5453) % 1; }
  function textura(titulo, subtitulo) {
    var cv = document.createElement('canvas');
    cv.width = 512; cv.height = 128;
    var g = cv.getContext('2d');
    g.clearRect(0, 0, 512, 128);
    g.fillStyle = 'rgba(8,10,14,.82)';
    g.fillRect(0, 0, 512, 128);
    g.strokeStyle = '#59a8ff'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 122);
    g.fillStyle = '#fff'; g.font = 'bold 46px system-ui,sans-serif'; g.textAlign = 'left';
    g.fillText(titulo, 24, 58);
    g.fillStyle = '#ff4b4b'; g.beginPath(); g.arc(34, 92, 12, 0, 6.3); g.fill();
    g.fillStyle = '#ffd9d9'; g.font = 'bold 34px system-ui,sans-serif';
    g.fillText(subtitulo, 56, 104);
    var t = new THREE.CanvasTexture(cv);
    t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
    return t;
  }
  function etiqueta3d(tex, ancho) {
    var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    s.scale.set(ancho || 2.6, (ancho || 2.6) / 4, 1);
    return s;
  }

  // -------------------------------- montaje --------------------------------
  var unica = null;

  function montar(api) {
    if (unica) return unica;
    api = api || {};
    var W = function () { return (api.datos && api.datos()) || window.__w || null; };
    function escena() {
      if (api.escena) return api.escena();
      var w = W(); if (!w) return null;
      try { return (w.camera && w.camera.parent) || null; } catch (e) { return null; }
    }
    function yo() { if (api.yo) return api.yo(); var w = W(); return w ? w.me : null; }
    function listaMobs() { if (api.mobs) return api.mobs() || []; var w = W(); return (w && w.mobs) || []; }
    function listaBots() { if (api.bots) return api.bots() || []; var w = W(); return (w && w.bots) || []; }
    function listaPeers() {
      if (api.peers) return api.peers() || [];
      var w = W(), out = [];
      try { if (w && w.peers) w.peers.forEach(function (p, id) { if (p && p.name) out.push({ id: id, name: p.name, x: p.x, y: p.y, z: p.z, hue: p.hue, seen: p.seen }); }); } catch (e) { }
      return out;
    }
    function bloque(x, y, z) {
      if (api.bloque) return api.bloque(x, y, z);
      var w = W(); try { return w ? w.get(x, y, z) : 0; } catch (e) { return 0; }
    }
    function poner(x, y, z, t) {
      if (api.poner) return api.poner(x, y, z, t);
      var w = W(); try { return w ? w.setBlock(x, y, z, t) : false; } catch (e) { return false; }
    }
    function nombreMundo() {
      if (api.mundo) return api.mundo();
      var w = W(); try { return (w && w.WORLD) || ''; } catch (e) { return ''; }
    }

    var cams = [], drones = [], tic = null, t0 = ahora(), ultimo = ahora();
    var feed = null, gradas = null, mapa = null, errores = [];
    var activa = 0, ultimoCambio = ahora(), proximoRender = 0, ledOn = true, ultimoLed = ahora();

    function fallo(donde, e) {
      var msg = donde + ': ' + (e && e.message ? e.message : e);
      if (errores.length < 20 && errores.indexOf(msg) < 0) errores.push(msg);
    }

    // ============================== CAMARAS ================================
    function sueloEn(x, z) {
      for (var y = 40; y >= 0; y--) if (bloque(x, y, z)) return y + 1;
      return 14;
    }

    var PARED = { 7: 1, 11: 1, 19: 1, 20: 1, 21: 1, 23: 1, 25: 1 };   // bloques de edificio
    var CARAS = { S: [0, 1], N: [0, -1], E: [1, 0], O: [-1, 0] };
    var BRAZO = 2;          // largo maximo de la mensula, en bloques
    var hechas = {};

    function caraDe(c) { return CARAS[c.cara] || CARAS.S; }
    function esPared(x, y, z) { return !!PARED[bloque(x, y, z)]; }

    // El ancla sirve si es pared, la de abajo tambien, y el lado por el que sale
    // la mensula esta libre de bloques hasta la punta del brazo.
    function anclaSirve(x, z, y, dir) {
      if (!esPared(x, y, z)) return false;
      if (!esPared(x, y - 1, z)) return false;
      for (var k = 1; k <= BRAZO; k++) {
        if (bloque(x + dir[0] * k, y, z + dir[1] * k) !== 0) return false;
        if (bloque(x + dir[0] * k, y + 1, z + dir[1] * k) !== 0) return false;
      }
      return true;
    }

    // Si el ancla no sirve (bloque cambiado o trozo sin cargar), se busca la pared
    // de edificio mas cercana, a menos de 8 bloques, con la misma regla.
    function buscarAncla(c) {
      var dir = caraDe(c), a = c.ancla;
      if (anclaSirve(a[0], a[1], a[2], dir)) return a;
      var mejor = null, r, dx, dz, dy, y;
      for (r = 1; r <= 8; r++) {
        for (dx = -r; dx <= r; dx++) for (dz = -r; dz <= r; dz++) {
          if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
          for (dy = -1; dy <= 1; dy++) {
            y = a[2] + dy;
            if (y < SUELO_PUEBLO + 6 || y > SUELO_PUEBLO + 10) continue;
            if (!anclaSirve(a[0] + dx, a[1] + dz, y, dir)) continue;
            var d = Math.abs(dx) + Math.abs(dz);
            if (!mejor || d < mejor.d) mejor = { x: a[0] + dx, z: a[1] + dz, y: y, d: d };
          }
        }
        if (mejor) break;
      }
      return mejor ? [mejor.x, mejor.z, mejor.y] : null;
    }

    function construirCamaras() {
      var sc = escena();
      if (!sc || cams.length >= CAMARAS.length) return;
      var faltan = false;
      for (var i = 0; i < CAMARAS.length; i++) {
        if (hechas[i]) continue;
        var c = CAMARAS[i];
        try {
          var a = buscarAncla(c);
          // Sin pared cargada la camara espera: nunca se construye a nivel del piso.
          if (!a) { faltan = true; continue; }
          var dir = caraDe(c);
          var ax = a[0], az = a[1], ay = a[2];
          var yCam = ay + 1;                        // 6 a 10 bloques sobre la calle
          var hx = ax + 0.5 + dir[0] * (BRAZO + 0.5), hz = az + 0.5 + dir[1] * (BRAZO + 0.5);
          var rot = Math.atan2(dir[0], dir[1]);     // el grupo da la cara a la calle
          hechas[i] = 1;
          c.ancla = [ax, az, ay]; c.x = ax; c.z = az; c.alto = yCam - SUELO_PUEBLO;
          var g = new THREE.Group();
          g.position.set(ax + 0.5, 0, az + 0.5);
          g.rotation.y = rot;
          // placa atornillada a la cara de la pared
          g.add(caja(0.9, 0.9, 0.12, 0x54585f, 0, ay + 0.5, 0.5));
          g.add(caja(0.18, 0.18, 0.24, 0x6e737b, 0, ay + 1.0, 0.6));
          // mensula: brazo corto, 2 bloques como maximo, pegado a la pared
          g.add(caja(0.13, 0.13, BRAZO, 0x6e737b, 0, ay + 1.0, 0.5 + BRAZO / 2));
          var riostra = caja(0.09, 0.09, 1.1, 0x6e737b, 0, ay + 0.62, 0.95);
          riostra.rotation.x = -0.75; g.add(riostra);
          var cabeza = new THREE.Group();
          cabeza.position.set(0, ay + 1.05, 0.5 + BRAZO);
          cabeza.add(caja(1.05, 0.8, 0.62, 0x23262b, 0, 0, 0));
          cabeza.add(caja(1.12, 0.12, 0.7, 0x2f333a, 0, 0.44, 0.02));
          cabeza.add(caja(0.34, 0.34, 0.1, 0x1b2a38, 0, -0.02, 0.34));
          cabeza.add(caja(0.2, 0.2, 0.06, 0x8fd8ff, 0, -0.02, 0.4));
          var led = caja(0.14, 0.14, 0.14, 0xff2a2a, 0.34, 0.26, 0.32);
          cabeza.add(led);
          cabeza.add(caja(0.12, 0.12, 0.12, 0x9aa1aa, -0.42, 0.3, 0.28));
          var dist = Math.hypot(c.mira[0] - hx, c.mira[2] - hz);
          cabeza.rotation.x = Math.atan2(yCam - c.mira[1], Math.max(0.6, dist));
          g.add(cabeza);
          var texOn = textura('CAM ' + (i + 1 < 10 ? '0' : '') + (i + 1), 'REC'),
              texOff = textura('CAM ' + (i + 1 < 10 ? '0' : '') + (i + 1), '   ');
          var rotulo = etiqueta3d(texOn, 2.6);
          rotulo.position.set(0, yCam + 1.05, 0.5 + BRAZO);
          rotulo.renderOrder = 5;
          g.add(rotulo);
          sc.add(g);
          var cam = new THREE.PerspectiveCamera(40, ASPECTO, 0.2, 400);
          cam.position.set(hx, yCam, hz);
          cam.lookAt(c.mira[0], c.mira[1], c.mira[2]);
          cams.push({
            def: c, n: c.n, i: i, g: g, led: led, rotulo: rotulo, cam: cam,
            texOn: texOn, texOff: texOff, grabando: true, vistos: 0
          });
        } catch (e) { fallo('camara ' + (i + 1), e); hechas[i] = 0; faltan = true; }
      }
      if (faltan) setTimeout(function () { try { construirCamaras(); } catch (e) { fallo('reintento camaras', e); } }, 1200);
    }

    // ========================= PANTALLA Y SEÑAL ============================
    function pantallaCine() {
      var sc = escena();
      if (!sc) return null;
      var encontrada = null;
      try {
        sc.traverse(function (o) {
          if (encontrada || !o.isMesh || !o.geometry || !o.geometry.parameters) return;
          var p = o.geometry.parameters;
          if (Math.abs((p.width || 0) - 11) < 0.6 && Math.abs((p.height || 0) - 3.44) < 0.4) encontrada = o;
        });
      } catch (e) { fallo('pantalla', e); }
      return encontrada;
    }

    function crearFeed() {
      if (feed) return feed;
      try {
        var gl = document.createElement('canvas');
        gl.width = ANCHO_FEED; gl.height = ALTO_FEED;
        var ren = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true, alpha: false });
        ren.setPixelRatio(1);
        ren.setSize(ANCHO_FEED, ALTO_FEED, false);
        var lienzo = document.createElement('canvas');
        lienzo.width = ANCHO_FEED; lienzo.height = ALTO_FEED;
        var ctx = lienzo.getContext('2d');
        var tex = new THREE.CanvasTexture(lienzo);
        tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
        feed = { gl: gl, ren: ren, lienzo: lienzo, ctx: ctx, tex: tex, malla: null, ultimo: 0 };
        return feed;
      } catch (e) { fallo('senal', e); return null; }
    }

    function engancharPantalla() {
      var f = crearFeed();
      if (!f) return false;
      var m = pantallaCine();
      if (!m) return false;
      try {
        if (m.material.map !== f.tex) {
          m.material.map = f.tex;
          m.material.color = new THREE.Color(0xffffff);
          m.material.needsUpdate = true;
        }
        f.malla = m;
        return true;
      } catch (e) { fallo('enganchar pantalla', e); return false; }
    }

    // --------------------------- reconocimiento ----------------------------
    function nombreAldeano(m) {
      var s = semilla(String(m.id || m.kind || 'x'));
      return NOMBRES_ALDEANO[s % NOMBRES_ALDEANO.length];
    }
    function tipoDeMob(m) { return m.kind === 'villager' ? 'aldeano' : 'animal'; }
    function nombreDeMob(m) {
      if (m.kind === 'villager') return nombreAldeano(m);
      var n = { cow: 'Vaca', sheep: 'Oveja', pig: 'Cerdo', zombie: 'Zombi', spider: 'Arana',
        unicorn: 'Unicornio', dragon: 'Dragon' }[m.kind];
      return n || 'Animal';
    }

    function entidades() {
      var out = [], me = yo(), i, b, p;
      try {
        if (me) out.push({ nombre: (me.name || 'Jugador'), tipo: 'jugador', x: me.x, y: me.y, z: me.z, alto: 1.9, clave: 'yo' });
        var bots = listaBots();
        for (i = 0; i < bots.length; i++) {
          b = bots[i];
          if (!b || b.caido || typeof b.x !== 'number') continue;
          out.push({ nombre: b.name || ('Jugador ' + (i + 1)), tipo: 'jugador', x: b.x, y: b.y, z: b.z, alto: 1.9, clave: 'b' + i });
        }
        var prs = listaPeers();
        for (i = 0; i < prs.length; i++) {
          p = prs[i];
          if (!p || typeof p.x !== 'number') continue;
          out.push({ nombre: p.name || 'Jugador', tipo: 'jugador', x: p.x, y: p.y || 14, z: p.z, alto: 1.9, clave: 'p' + i });
        }
        var ms = listaMobs();
        for (i = 0; i < ms.length; i++) {
          b = ms[i];
          if (!b || typeof b.x !== 'number') continue;
          var alto = b.kind === 'villager' ? 1.85 : (b.kind === 'dragon' ? 2.4 : 1.35);
          out.push({ nombre: nombreDeMob(b), tipo: tipoDeMob(b), x: b.x, y: b.y, z: b.z, alto: alto, clave: 'm' + (b.id || i) });
        }
      } catch (e) { fallo('entidades', e); }
      return out;
    }

    function dentroDeCamara(cam, x, y, z) {
      var v = new THREE.Vector3(x, y, z);
      var d = cam.position.distanceTo(v);
      if (d > 46 || d < 1) return null;
      var p = v.clone().project(cam);
      if (p.z > 1 || p.z < -1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05) return null;
      return { ndc: p, dist: d };
    }

    function hayVista(cam, x, y, z) {
      var n = 7, i, t, px, py, pz;
      for (i = 1; i < n; i++) {
        t = i / n;
        px = cam.position.x + (x - cam.position.x) * t;
        py = cam.position.y + (y - cam.position.y) * t;
        pz = cam.position.z + (z - cam.position.z) * t;
        if (bloque(Math.floor(px), Math.floor(py), Math.floor(pz))) return false;
      }
      return true;
    }

    // Devuelve las detecciones de la camara activa, en pixeles del feed.
    function detectar(cam) {
      var res = [], lista = entidades(), i, e, d, altoPx, anchoPx, cx, cy, conf;
      var fovRad = cam.fov * Math.PI / 180;
      for (i = 0; i < lista.length; i++) {
        e = lista[i];
        d = dentroDeCamara(cam, e.x, e.y + e.alto * 0.5, e.z);
        if (!d) continue;
        if (!hayVista(cam, e.x, e.y + e.alto * 0.5, e.z)) continue;
        altoPx = e.alto * (ALTO_FEED / 2) / (Math.tan(fovRad / 2) * d.dist);
        if (altoPx < 5) continue;
        anchoPx = altoPx * 0.55;
        cx = (d.ndc.x * 0.5 + 0.5) * ANCHO_FEED;
        cy = (-d.ndc.y * 0.5 + 0.5) * ALTO_FEED;
        conf = 0.86 + Math.abs(ruido(semilla(e.clave) + Math.floor(ahora() / 900))) * 0.12;
        res.push({ nombre: e.nombre, tipo: e.tipo, x: cx, y: cy, ancho: anchoPx, alto: altoPx,
          conf: Math.min(0.99, conf), dist: d.dist });
      }
      // objetos fijos
      for (i = 0; i < OBJETOS.length; i++) {
        var o = OBJETOS[i];
        d = dentroDeCamara(cam, o.x, o.y + o.alto * 0.4, o.z);
        if (!d) continue;
        if (!hayVista(cam, o.x, o.y + o.alto * 0.4, o.z)) continue;
        altoPx = o.alto * (ALTO_FEED / 2) / (Math.tan(fovRad / 2) * d.dist);
        if (altoPx < 8) continue;
        res.push({ nombre: o.n, tipo: 'objeto',
          x: (d.ndc.x * 0.5 + 0.5) * ANCHO_FEED, y: (-d.ndc.y * 0.5 + 0.5) * ALTO_FEED,
          ancho: o.ancho * (ALTO_FEED / 2) / (Math.tan(fovRad / 2) * d.dist),
          alto: altoPx, conf: 0.9, dist: d.dist });
      }
      res.sort(function (a, b) { return a.dist - b.dist; });
      return res;
    }

    function marco(g, d, color) {
      var x = d.x - d.ancho / 2, y = d.y - d.alto / 2, w = d.ancho, h = d.alto;
      var b = Math.min(w, h) * 0.22;
      g.strokeStyle = color; g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, y + b); g.lineTo(x, y); g.lineTo(x + b, y);
      g.moveTo(x + w - b, y); g.lineTo(x + w, y); g.lineTo(x + w, y + b);
      g.moveTo(x, y + h - b); g.lineTo(x, y + h); g.lineTo(x + b, y + h);
      g.moveTo(x + w - b, y + h); g.lineTo(x + w, y + h); g.lineTo(x + w, y + h - b);
      g.stroke();
      g.globalAlpha = 0.16; g.fillStyle = color; g.fillRect(x, y, w, h); g.globalAlpha = 1;
      var txt = d.nombre.toUpperCase() + '  ' + Math.round(d.conf * 100) + '%';
      g.font = 'bold 12px system-ui,sans-serif';
      var tw = g.measureText(txt).width + 10;
      var bx = Math.min(Math.max(0, x), ANCHO_FEED - tw);
      var by = Math.max(0, y - 17);
      g.fillStyle = 'rgba(6,10,14,.86)'; g.fillRect(bx, by, tw, 15);
      g.fillStyle = color; g.fillRect(bx, by, 3, 15);
      g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(txt, bx + 7, by + 8);
    }

    function pintarFeed() {
      var f = feed; if (!f) return;
      var cam = cams[activa]; if (!cam) return;
      var sc = escena(); if (!sc) return;
      try {
        var propio = cam.g;
        propio.visible = false;
        f.ren.render(sc, cam.cam);
        propio.visible = true;
      } catch (e) { fallo('render senal', e); return; }
      var g = f.ctx, W2 = ANCHO_FEED, H2 = ALTO_FEED;
      g.drawImage(f.gl, 0, 0, W2, H2);
      // detecciones
      var dets = detectar(cam.cam);
      var i, personas = 0, animales = 0, objetos = 0;
      for (i = 0; i < dets.length; i++) {
        marco(g, dets[i], COLOR_TIPO[dets[i].tipo] || '#fff');
        if (dets[i].tipo === 'objeto') objetos++;
        else if (dets[i].tipo === 'animal') animales++;
        else personas++;
      }
      cam.vistos = personas;
      // marco y datos de la camara
      g.fillStyle = 'rgba(4,7,10,.72)';
      g.fillRect(0, 0, W2, 26);
      g.fillRect(0, H2 - 22, W2, 22);
      g.textBaseline = 'middle'; g.textAlign = 'left';
      g.fillStyle = '#fff'; g.font = 'bold 14px system-ui,sans-serif';
      g.fillText('CAM ' + (cam.i + 1 < 10 ? '0' : '') + (cam.i + 1) + '  ' + cam.n.toUpperCase(), 10, 13);
      g.textAlign = 'right';
      g.fillStyle = ledOn ? '#ff4040' : '#7a2020';
      g.beginPath(); g.arc(W2 - 92, 13, 5, 0, 6.3); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 13px system-ui,sans-serif';
      g.fillText('REC  ' + hora(), W2 - 10, 13);
      g.textAlign = 'left';
      g.fillStyle = '#9fd8ff'; g.font = 'bold 12px system-ui,sans-serif';
      g.fillText('IA: ' + personas + ' personas · ' + animales + ' animales · ' + objetos + ' objetos', 10, H2 - 11);
      g.textAlign = 'right';
      g.fillStyle = '#8fa2b4'; g.font = 'bold 11px system-ui,sans-serif';
      g.fillText('VIGILANCIA · CUBOS', W2 - 10, H2 - 11);
      // scanlines
      g.globalAlpha = 0.06; g.fillStyle = '#000';
      for (i = 0; i < H2; i += 4) g.fillRect(0, i, W2, 1);
      g.globalAlpha = 1;
      f.tex.needsUpdate = true;
      f.ultimo = ahora();
    }

    function hora() {
      var d = new Date();
      function dd(n) { return (n < 10 ? '0' : '') + n; }
      return dd(d.getHours()) + ':' + dd(d.getMinutes()) + ':' + dd(d.getSeconds());
    }

    // ============================== DRONES =================================
    function duenos() {
      var out = [], me = yo(), i, b, prs = listaPeers();
      try {
        if (me) out.push({ nombre: me.name || 'Tu', obj: me, hue: me.hue == null ? 200 : me.hue, yo: true });
        var bots = listaBots();
        for (i = 0; i < bots.length; i++) {
          b = bots[i];
          if (!b || typeof b.x !== 'number') continue;
          out.push({ nombre: b.name || ('Jugador ' + (i + 1)), obj: b, hue: b.hue == null ? 40 : b.hue, yo: false });
        }
        for (i = 0; i < prs.length; i++) {
          if (typeof prs[i].x !== 'number') continue;
          out.push({ nombre: prs[i].name || 'Jugador', obj: prs[i], hue: prs[i].hue == null ? 160 : prs[i].hue, yo: false });
        }
      } catch (e) { fallo('duenos', e); }
      return out;
    }

    function modeloDron(tipo, hue) {
      var g = new THREE.Group(), rotores = [], cfg = TIPOS_DRON[tipo] || TIPOS_DRON.recreativo;
      var cuerpo = cfg.color, oscuro = 0x22252a, claro = 0xdfe6ee;
      var escala = tipo === 'recreativo' ? 0.62 : (tipo === 'tripulado' ? 1.25 : 1);
      var ancho = 1.15 * escala, largo = 1.15 * escala;
      g.add(caja(ancho * 0.62, 0.34 * escala, largo * 0.62, cuerpo, 0, 0, 0));
      g.add(caja(ancho * 0.34, 0.12 * escala, largo * 0.34, oscuro, 0, 0.2 * escala, 0));
      var brazos = [[1, 1], [1, -1], [-1, 1], [-1, -1]], i, br;
      for (i = 0; i < 4; i++) {
        br = brazos[i];
        var bx = br[0] * ancho * 0.46, bz = br[1] * largo * 0.46;
        var brazo = caja(0.1 * escala, 0.08 * escala, ancho * 0.52, oscuro, bx * 0.5, 0, bz * 0.5);
        brazo.rotation.y = Math.atan2(br[0], br[1]);
        g.add(brazo);
        g.add(caja(0.16 * escala, 0.12 * escala, 0.16 * escala, claro, bx, 0.02, bz));
        var rotor = caja(0.62 * escala, 0.03, 0.09 * escala, 0x9aa4b0, bx, 0.1 * escala, bz);
        rotor.userData.vel = 0.9 + Math.random() * 0.3;
        g.add(rotor); rotores.push(rotor);
      }
      g.add(caja(0.1, 0.1, 0.1, cfg.led, 0, -0.2 * escala, 0.3 * escala));
      if (tipo === 'vigilancia') {
        var domo = new THREE.Mesh(new THREE.SphereGeometry(0.26 * escala, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshBasicMaterial({ color: 0x1a2430 }));
        domo.rotation.x = Math.PI;
        domo.position.set(0, -0.22 * escala, 0.1);
        g.add(domo);
        g.add(caja(0.1, 0.1, 0.06, 0x8fd8ff, 0, -0.3 * escala, 0.28));
        g.add(caja(0.04, 0.5, 0.04, 0x9aa4b0, 0.3 * escala, 0.42 * escala, -0.2));
        var led2 = caja(0.12, 0.12, 0.12, cfg.led, 0.3 * escala, 0.68 * escala, -0.2);
        g.add(led2);
      } else if (tipo === 'reparto') {
        g.add(caja(0.42 * escala, 0.36 * escala, 0.42 * escala, 0xc98a3a, 0, -0.42 * escala, 0));
        g.add(caja(0.06, 0.24, 0.06, 0x6a6f77, 0.16 * escala, -0.18 * escala, 0.16 * escala));
        g.add(caja(0.06, 0.24, 0.06, 0x6a6f77, -0.16 * escala, -0.18 * escala, -0.16 * escala));
        g.add(caja(0.44 * escala, 0.05, 0.06, 0xe8e8e8, 0, -0.26 * escala, 0.22 * escala));
      } else if (tipo === 'tripulado') {
        g.add(caja(0.5 * escala, 0.1 * escala, 0.5 * escala, oscuro, 0, 0.22 * escala, 0));
        g.add(caja(0.34 * escala, 0.34 * escala, 0.3 * escala, 0x3f6fa8, 0, 0.44 * escala, 0));
        g.add(caja(0.28 * escala, 0.26 * escala, 0.26 * escala, 0xd8a878, 0, 0.72 * escala, 0));
        g.add(caja(0.3 * escala, 0.08 * escala, 0.3 * escala, 0x2a3a52, 0, 0.86 * escala, 0));
        g.add(caja(0.08, 0.2 * escala, 0.08, 0x3f6fa8, 0.18 * escala, 0.36 * escala, 0.1));
        g.add(caja(0.08, 0.2 * escala, 0.08, 0x3f6fa8, -0.18 * escala, 0.36 * escala, 0.1));
      } else {
        var anillo = caja(0.9 * escala, 0.05, 0.05, cfg.led, 0, 0.18 * escala, 0.3 * escala);
        g.add(anillo);
        g.add(caja(0.05, 0.05, 0.9 * escala, cfg.led, 0.3 * escala, 0.18 * escala, 0));
        g.add(caja(0.05, 0.05, 0.9 * escala, cfg.led, -0.3 * escala, 0.18 * escala, 0));
      }
      g.userData.rotores = rotores;
      return g;
    }

    function crearDrones() {
      var sc = escena();
      if (!sc || drones.length) return;
      var ds = duenos(), orden = ['vigilancia', 'reparto', 'recreativo', 'tripulado'];
      for (var i = 0; i < ds.length; i++) {
        var d = ds[i];
        for (var k = 0; k < 3; k++) {
          var tipo = orden[(i + k) % orden.length];
          var cfg = TIPOS_DRON[tipo];
          try {
            var g = modeloDron(tipo, d.hue);
            sc.add(g);
            drones.push({
              tipo: tipo, cfg: cfg, dueno: d, g: g,
              fase: (i * 1.7 + k * 2.1) % 6.283,
              radio: cfg.radio * (0.85 + 0.3 * ((i + k) % 3) / 2),
              alto: cfg.alto + (k % 2) * 1.2,
              vel: cfg.vel * CICLO_DRON,
              giro: 0, x: 0, y: 0, z: 0, id: 'DRN-' + (i + 1) + (k + 1)
            });
          } catch (e) { fallo('dron ' + tipo, e); }
        }
      }
    }

    function moverDrones(t) {
      for (var i = 0; i < drones.length; i++) {
        var d = drones[i], o = d.dueno.obj;
        if (!o || typeof o.x !== 'number') continue;
        var ang = d.fase + t * d.vel;
        var r = d.radio;
        var vaiven = d.tipo === 'recreativo' ? 2.2 : 0.9;
        d.x = o.x + Math.cos(ang) * r;
        d.z = o.z + Math.sin(ang) * r;
        d.y = (o.y || 14) + d.alto + Math.sin(t * 1.6 + d.fase) * vaiven * 0.5;
        // si le toca volar dentro de un edificio, sube por encima del techo
        var xi = Math.floor(d.x), zi = Math.floor(d.z), techoY = -1, yy;
        for (yy = Math.floor(d.y); yy <= d.y + 11; yy++) if (bloque(xi, yy, zi)) techoY = yy;
        if (techoY > 0) d.y = techoY + 2.4;
        d.g.position.set(d.x, d.y, d.z);
        d.giro = -ang - Math.PI / 2;
        d.g.rotation.y = d.giro;
        d.g.rotation.z = Math.sin(t * 1.1 + d.fase) * 0.06;
        var rots = d.g.userData.rotores || [];
        for (var k = 0; k < rots.length; k++) rots[k].rotation.y += rots[k].userData.vel * 0.55;
      }
    }

    // ======================= GRADAS DEL CINE (escalonadas) ==================
    // Sala del pueblo: x 74..86, z 170..189, suelo y=13, techo y=20.
    var NIVELES = [
      { z0: 170, z1: 172, s: 14 },
      { z0: 173, z1: 175, s: 15 },
      { z0: 176, z1: 178, s: 16 },
      { z0: 179, z1: 184, s: 17 },
      { z0: 185, z1: 189, s: 16 }
    ];
    var FILAS_ASIENTO = [
      { z: 171, s: 14 }, { z: 174, s: 15 }, { z: 177, s: 16 },
      { z: 180, s: 17 }, { z: 183, s: 17 }
    ];
    var B_HORMIGON = 21, B_TERRACOTA = 23, B_MADERA = 25, B_NEON = 26;

    function crearColaGradas() {
      var cola = [], i, x, z, y, n;
      for (i = 0; i < NIVELES.length; i++) {
        n = NIVELES[i];
        for (z = n.z0; z <= n.z1; z++) {
          for (y = 14; y < n.s; y++) for (x = 74; x <= 86; x++) cola.push([x, y, z, B_HORMIGON]);
        }
        // filo luminoso del escalon (borde delantero)
        if (n.s > 14) for (x = 74; x <= 86; x++) cola.push([x, n.s - 1, n.z0, B_NEON]);
      }
      for (i = 0; i < FILAS_ASIENTO.length; i++) {
        var f = FILAS_ASIENTO[i];
        for (x = 74; x <= 86; x++) {
          if (x >= 79 && x <= 81) continue;               // pasillo central
          if (x % 2 !== 0) continue;                      // hueco entre butacas
          cola.push([x, f.s, f.z, B_TERRACOTA]);           // butaca
          cola.push([x, f.s, f.z + 1, B_MADERA]);          // respaldo
        }
      }
      return cola;
    }

    function construirGradas() {
      if (gradas) return;
      if (nombreMundo() !== 'pueblo') return;
      // la sala tiene que existir ya
      if (bloque(74, 13, 180) !== 19 || bloque(80, 20, 180) !== 19) return;
      if (bloque(75, 15, 176) === B_HORMIGON && bloque(75, 14, 171) === B_TERRACOTA) {
        gradas = { hechas: true, puestas: 0, total: 0, yaEstaba: true };
        return;
      }
      var cola = crearColaGradas();
      gradas = { hechas: false, cola: cola, puestas: 0, total: cola.length, yaEstaba: false };
    }

    function pasoGradas() {
      if (!gradas || gradas.hechas) return;
      var lote = 48, n = 0, it;
      while (n < lote && gradas.cola.length) {
        it = gradas.cola.shift();
        try { poner(it[0], it[1], it[2], it[3]); } catch (e) { fallo('gradas', e); }
        gradas.puestas++; n++;
      }
      if (!gradas.cola.length) gradas.hechas = true;
    }

    // ============================== MAPA ===================================
    function marcar(c, X, Y, color, borde, grande, txt) {
      c.fillStyle = color;
      c.strokeStyle = borde || '#000';
      c.lineWidth = 1;
      c.beginPath(); c.rect(X - (grande ? 3 : 2), Y - (grande ? 3 : 2), grande ? 6 : 4, grande ? 6 : 4);
      c.fill(); c.stroke();
      if (txt) {
        c.fillStyle = '#fff'; c.font = 'bold 9px system-ui,sans-serif'; c.textAlign = 'left';
        c.fillText(txt, X + 5, Y + 3);
      }
    }
    function punto(c, X, Y, color, grande) {
      c.fillStyle = color; c.strokeStyle = '#000'; c.lineWidth = 1;
      c.beginPath(); c.arc(X, Y, grande ? 3.2 : 2.2, 0, 6.3); c.fill(); c.stroke();
    }
    function dibujarMarcas(c, esc, ox, oy, grande) {
      var i, X, Y;
      for (i = 0; i < cams.length; i++) {
        X = (cams[i].def.x + 0.5) * esc - ox;
        Y = (cams[i].def.z + 0.5) * esc - oy;
        if (X < -6 || Y < -6 || X > 400 || Y > 400) continue;
        marcar(c, X, Y, '#4be1ff', '#062a38', grande, grande ? ('C' + (i + 1)) : null);
      }
      for (i = 0; i < drones.length; i++) {
        X = drones[i].x * esc - ox; Y = drones[i].z * esc - oy;
        if (X < -6 || Y < -6 || X > 400 || Y > 400) continue;
        var col = '#' + ('000000' + drones[i].cfg.color.toString(16)).slice(-6);
        punto(c, X, Y, col, grande);
      }
    }
    function pintarMapa() {
      try {
        var w = W(); if (!w || !w.me) return;
        var mm = document.getElementById('mm');
        if (mm) {
          var c = mm.getContext('2d');
          var k = 100 / 64;
          var sx = Math.max(0, Math.min(320 - 64, w.me.x - 32));
          var sz = Math.max(0, Math.min(320 - 64, w.me.z - 32));
          dibujarMarcas(c, k, sx * k, sz * k, false);
        }
        var big = document.getElementById('mapBig');
        if (big && big.getBoundingClientRect().width > 0) {
          var c2 = big.getContext('2d');
          dibujarMarcas(c2, 1, 0, 0, true);
        }
      } catch (e) { fallo('mapa', e); }
    }

    // ============================== BUCLE ==================================
    function rotarCamara() {
      if (!cams.length) return;
      if (ahora() - ultimoCambio > SEG_POR_CAMARA * 1000) {
        ultimoCambio = ahora();
        activa = (activa + 1) % cams.length;
        if (feed) feed.cambio = ahora();
      }
    }

    function latido() {
      var t = (ahora() - t0) / 1000;
      try {
        if (!cams.length) { construirCamaras(); if (!cams.length) return; }
        if (!drones.length) crearDrones();
        construirGradas();
        pasoGradas();
        moverDrones(t);
        pintarMapa();
        engancharPantalla();
        var me = yo();
        var dist = 999;
        if (me) dist = Math.hypot(me.x - 80, me.z - 178);
        var fps = dist < DIST_FEED_LEJOS ? FPS_FEED : FPS_FEED_LEJOS;
        if (feed && ahora() - feed.ultimo > 1000 / fps) { rotarCamara(); pintarFeed(); }
        if (ahora() - ultimoLed > 620) {
          ultimoLed = ahora(); ledOn = !ledOn;
          for (var i = 0; i < cams.length; i++) {
            try {
              cams[i].led.material.color.setHex(ledOn ? 0xff2a2a : 0x3a0a0a);
              cams[i].rotulo.material.map = ledOn ? cams[i].texOn : cams[i].texOff;
            } catch (e) { }
          }
        }
      } catch (e) { fallo('latido', e); }
    }

    function empezar() {
      if (tic) return { ok: true, ya: true };
      crearFeed();
      t0 = ahora();
      latido();
      tic = setInterval(latido, 40);
      return { ok: true, camaras: cams.length, drones: drones.length };
    }
    function parar() {
      if (tic) { clearInterval(tic); tic = null; }
      return { ok: true };
    }

    unica = {
      version: VERSION,
      empezar: empezar,
      parar: parar,
      camaras: function () { return cams.length; },
      drones: function () { return drones.length; },
      reconstruirGradas: function () { gradas = null; },
      // utilidades de prueba: ver lo que capta una camara y recolocarla en vivo
      vista: function (i) {
        var c = cams[i];
        if (!c || !feed) return null;
        try {
          c.g.visible = false;
          feed.ren.render(escena(), c.cam);
          c.g.visible = true;
          var cv = document.createElement('canvas');
          cv.width = 320; cv.height = 100;
          cv.getContext('2d').drawImage(feed.gl, 0, 0, 320, 100);
          return cv;
        } catch (e) { fallo('vista', e); return null; }
      },
      moverCamara: function (i, def) {
        var c = cams[i]; if (!c || !def) return null;
        var d = c.def;
        if (def.x != null) d.x = def.x; if (def.z != null) d.z = def.z;
        if (def.alto != null) d.alto = def.alto; if (def.mira) d.mira = def.mira;
        var suelo = sueloEn(d.x, d.z);
        c.g.position.set(d.x + 0.5, suelo, d.z + 0.5);
        c.g.rotation.y = Math.atan2(d.mira[0] - d.x, d.mira[2] - d.z);
        c.cam.position.set(d.x + 0.5, suelo + d.alto + 0.55, d.z + 0.5);
        c.cam.lookAt(d.mira[0], d.mira[1], d.mira[2]);
        return { n: d.n, x: d.x, z: d.z, alto: d.alto, mira: d.mira };
      },
      estado: function () {
        return {
          activo: !!tic,
          camaraActiva: cams[activa] ? cams[activa].n : null,
          camaras: cams.map(function (c) {
            return { n: c.n, x: c.def.x, z: c.def.z, alto: c.def.alto, grabando: !!c.grabando, personas: c.vistos };
          }),
          drones: drones.map(function (d) {
            return { id: d.id, tipo: d.tipo, dueno: d.dueno.nombre,
              x: +d.x.toFixed(1), y: +d.y.toFixed(1), z: +d.z.toFixed(1) };
          }),
          gradas: gradas ? { hechas: gradas.hechas, puestas: gradas.puestas, total: gradas.total } : null,
          pantalla: feed && feed.malla ? true : false,
          errores: errores.slice()
        };
      }
    };
    return unica;
  }

  window.CUBOS_VIGILANCIA = { version: VERSION, montar: montar };

  // arranque automatico: en cuanto el juego tenga escena, se monta solo.
  // Se puede apagar con window.CUBOS_VIGILANCIA_AUTO = false antes de cargar.
  (function auto() {
    if (window.CUBOS_VIGILANCIA_AUTO === false) return;
    if (window.__vigilancia) return;
    var intentos = 0;
    function esperar() {
      var w = window.__w;
      if (w && w.me && w.camera && w.camera.parent) {
        try {
          var m = montar({});
          m.empezar();
          window.__vigilancia = m;
          return;
        } catch (e) { }
      }
      if (++intentos < 900) setTimeout(esperar, 200);
    }
    if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(esperar, 300);
    else window.addEventListener('DOMContentLoaded', function () { setTimeout(esperar, 300); });
  })();
})();
