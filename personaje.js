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
  /* Personajes: Sam y los 25 modelos descargados de la biblioteca. Los cuatro avatar-*
     pesan 5-8 MB y solo se abren cuando se eligen. ropa:false = el modelo va tal cual. */
  var PERSONAJES = [
    { id: 'sam', nombre: 'Sam', modelo: '', ropa: true, nota: 'Se le puede cambiar la ropa' },
    { id: 'sami', nombre: 'Sami', modelo: 'codigo:sami', ropa: false },
    { id: 'rubia', nombre: 'Rubia', modelo: 'codigo:rubia', ropa: false },
    { id: 'astronaut', nombre: 'Astronauta', modelo: 'biblioteca/models/av-astronaut.glb', ropa: false },
    { id: 'bao-samurai', nombre: 'Samurái Bao', modelo: 'biblioteca/models/av-bao-samurai.glb', ropa: false },
    { id: 'cactus-boy', nombre: 'Cactus', modelo: 'biblioteca/models/av-cactus-boy.glb', ropa: false },
    { id: 'cool-alien', nombre: 'Alien', modelo: 'biblioteca/models/av-cool-alien.glb', ropa: false },
    { id: 'cool-bee', nombre: 'Abeja', modelo: 'biblioteca/models/av-cool-bee.glb', ropa: false },
    { id: 'cool-pineapple', nombre: 'Piña', modelo: 'biblioteca/models/av-cool-pineapple.glb', ropa: false },
    { id: 'cool-taco', nombre: 'Taco', modelo: 'biblioteca/models/av-cool-taco.glb', ropa: false },
    { id: 'crimsom', nombre: 'Carmesí', modelo: 'biblioteca/models/av-crimsom.glb', ropa: false },
    { id: 'cyberpal', nombre: 'Cyberpal', modelo: 'biblioteca/models/av-cyberpal.glb', ropa: false },
    { id: 'eugenia', nombre: 'Eugenia', modelo: 'biblioteca/models/av-eugenia.glb', ropa: false },
    { id: 'froggy', nombre: 'Rana', modelo: 'biblioteca/models/av-froggy.glb', ropa: false },
    { id: 'juanita', nombre: 'Juanita', modelo: 'biblioteca/models/av-juanita.glb', ropa: false },
    { id: 'kiba', nombre: 'Kiba', modelo: 'biblioteca/models/av-kiba.glb', ropa: false },
    { id: 'megan-the-fox', nombre: 'Megan la Zorra', modelo: 'biblioteca/models/av-megan-the-fox.glb', ropa: false },
    { id: 'mushroom-fairy', nombre: 'Hada Hongo', modelo: 'biblioteca/models/av-mushroom-fairy.glb', ropa: false },
    { id: 'old-moustache', nombre: 'Bigote Viejo', modelo: 'biblioteca/models/av-old-moustache.glb', ropa: false },
    { id: 'robothead', nombre: 'Robot', modelo: 'biblioteca/models/av-robothead.glb', ropa: false },
    { id: 'shark-person', nombre: 'Tiburón', modelo: 'biblioteca/models/av-shark-person.glb', ropa: false },
    { id: 'skull', nombre: 'Calavera', modelo: 'biblioteca/models/av-skull.glb', ropa: false },
    { id: 'teddy', nombre: 'Osito', modelo: 'biblioteca/models/av-teddy.glb', ropa: false },
    { id: 'two-tails', nombre: 'Dos Colas', modelo: 'biblioteca/models/av-two-tails.glb', ropa: false },
    { id: 'steve', nombre: 'Steve', modelo: 'biblioteca/models/av-steve.glb', ropa: false },
    { id: 'creeper', nombre: 'Creeper', modelo: 'biblioteca/models/av-creeper.glb', ropa: false },
    { id: 'skeleton', nombre: 'Esqueleto', modelo: 'biblioteca/models/av-skeleton.glb', ropa: false },
    { id: 'enderman', nombre: 'Enderman', modelo: 'biblioteca/models/av-enderman.glb', ropa: false },
    { id: 'zombie', nombre: 'Zombi', modelo: 'biblioteca/models/av-zombie.glb', ropa: false },
    { id: 'ember', nombre: 'Ember', modelo: 'biblioteca/models/avatar-ember.glb', ropa: false },
    { id: 'kai', nombre: 'Kai', modelo: 'biblioteca/models/avatar-kai.glb', ropa: false },
    { id: 'nova', nombre: 'Nova', modelo: 'escena-v2/models/avatar-nova.glb', ropa: false },
    { id: 'sky', nombre: 'Sky', modelo: 'biblioteca/models/avatar-sky.glb', ropa: false }
  ];
  /* Personajes hechos en la seccion de personajes con una piel de 64x64: cuerpo
     articulado estandar + la piel. Se guardan en el telefono (mc_pieles) y salen
     aqui solos, asi que aparecen en el selector y se pueden elegir como los demas. */
  (function () {
    try {
      var g = JSON.parse(localStorage.getItem('mc_pieles') || '{}') || {};
      for (var k in g) {
        if (!g[k] || !g[k].piel) continue;
        PERSONAJES.push({ id: k, nombre: g[k].nombre || k, modelo: 'piel:' + k, ropa: false });
      }
    } catch (e) {}
  })();
  PERSONAJES = [PERSONAJES[0]].concat(PERSONAJES.slice(1).sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); }));

  /* Mascotas: cada una acompaña y da una ventaja de verdad. */
  /* Mascotas: los 21 modelos descargados de la biblioteca. Ninguna mascota se dibuja por codigo:
     cada una carga su .glb la primera vez que se elige. */
  /* Mascotas: los 21 modelos descargados. Ninguna se dibuja por codigo.
     escala = alto en bloques al ponerse (el personaje mide 1,85). Base 0,85: de la
     rodilla a la cintura. Una mascota puede declarar otra escala si su naturaleza lo
     pide (o una evolucion futura) sin tocar el resto del codigo. */
  var MASCOTAS = [
    { id: '', nombre: 'Ninguna', modelo: '', escala: 0 },
    { id: 'astronaut', nombre: 'Astronauta', modelo: 'biblioteca/models/av-astronaut.glb', escala: 1.80 },
    { id: 'bao-samurai', nombre: 'Samurái Bao', modelo: 'biblioteca/models/av-bao-samurai.glb', escala: 1.70 },
    { id: 'cactus-boy', nombre: 'Cactus', modelo: 'biblioteca/models/av-cactus-boy.glb', escala: 1.70 },
    { id: 'cool-alien', nombre: 'Alien', modelo: 'biblioteca/models/av-cool-alien.glb', escala: 1.75 },
    { id: 'cool-bee', nombre: 'Abeja', modelo: 'biblioteca/models/av-cool-bee.glb', escala: 0.15 },
    { id: 'cool-pineapple', nombre: 'Piña', modelo: 'biblioteca/models/av-cool-pineapple.glb', escala: 0.30 },
    { id: 'cool-taco', nombre: 'Taco', modelo: 'biblioteca/models/av-cool-taco.glb', escala: 0.15 },
    { id: 'crimsom', nombre: 'Carmesí', modelo: 'biblioteca/models/av-crimsom.glb', escala: 1.75 },
    { id: 'cyberpal', nombre: 'Cyberpal', modelo: 'biblioteca/models/av-cyberpal.glb', escala: 1.75 },
    { id: 'eugenia', nombre: 'Eugenia', modelo: 'biblioteca/models/av-eugenia.glb', escala: 1.80 },
    { id: 'froggy', nombre: 'Rana', modelo: 'biblioteca/models/av-froggy.glb', escala: 0.15 },
    { id: 'juanita', nombre: 'Juanita', modelo: 'biblioteca/models/av-juanita.glb', escala: 1.75 },
    { id: 'kiba', nombre: 'Kiba', modelo: 'biblioteca/models/av-kiba.glb', escala: 0.60 },
    { id: 'megan-the-fox', nombre: 'Megan la Zorra', modelo: 'biblioteca/models/av-megan-the-fox.glb', escala: 0.40 },
    { id: 'mushroom-fairy', nombre: 'Hada Hongo', modelo: 'biblioteca/models/av-mushroom-fairy.glb', escala: 0.40 },
    { id: 'old-moustache', nombre: 'Bigote Viejo', modelo: 'biblioteca/models/av-old-moustache.glb', escala: 1.75 },
    { id: 'robothead', nombre: 'Robot', modelo: 'biblioteca/models/av-robothead.glb', escala: 0.80 },
    { id: 'shark-person', nombre: 'Tiburón', modelo: 'biblioteca/models/av-shark-person.glb', escala: 1.60, mide: 'largo' },
    { id: 'skull', nombre: 'Calavera', modelo: 'biblioteca/models/av-skull.glb', escala: 1.70 },
    { id: 'teddy', nombre: 'Osito', modelo: 'biblioteca/models/av-teddy.glb', escala: 0.45 },
    { id: 'two-tails', nombre: 'Dos Colas', modelo: 'biblioteca/models/av-two-tails.glb', escala: 0.30 }
,
    { id: 'ember', nombre: 'Ember', modelo: 'biblioteca/models/avatar-ember.glb', escala: 1.80 },
    { id: 'kai', nombre: 'Kai', modelo: 'biblioteca/models/avatar-kai.glb', escala: 1.80 },
    { id: 'nova', nombre: 'Nova', modelo: 'escena-v2/models/avatar-nova.glb', escala: 1.80 },
    { id: 'sky', nombre: 'Sky', modelo: 'biblioteca/models/avatar-sky.glb', escala: 1.80 }
  ];
  MASCOTAS = [MASCOTAS[0]].concat(MASCOTAS.slice(1).sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); }));

  var DEF = { v: 1, personaje: 'sam', piel: '#e0ac69', pelo: '#2a2118', camisa: '#2b2f3a',
    pantalon: '#192b3e', zapatos: '#14161c', gorro: '', gafas: '', mascota: '', visible: true, elegida: false };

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
      visible: c.visible === false ? false : true,  // mostrar u ocultar la mascota
      elegida: c.elegida === true                   // ya eligio mascota (aunque sea "Ninguna")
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
  function cambiar(campo, valor) { var c = limpia(leer()); c[campo] = valor; if (campo === 'mascota') c.elegida = true; return guardar(c); }
  function alCambiar(f) { if (typeof f === 'function') { oyentes.push(f); try { f(leer()); } catch (e) {} } }
  function alAzar() {
    function uno(l) { return l[Math.floor(Math.random() * l.length)]; }
    return guardar({
      personaje: uno(PERSONAJES).id, piel: uno(PALETA.piel), pelo: uno(PALETA.pelo),
      camisa: uno(PALETA.camisa), pantalon: uno(PALETA.pantalon), zapatos: uno(PALETA.zapatos),
      gorro: Math.random() < 0.45 ? uno(PALETA.gorro) : '', gafas: Math.random() < 0.4 ? uno(PALETA.gafas) : '',
      mascota: uno(MASCOTAS).id, elegida: true
    });
  }

  /* Al iniciar: si nunca eligio mascota, el lobby abre el selector.
     Plan B (si el selector no se puede abrir o se cierra sin elegir): una al azar. */
  function necesitaMascota() { return leer().elegida !== true; }
  function mascotaAzar() {
    var lista = MASCOTAS.slice(1);
    var m = lista[Math.floor(Math.random() * lista.length)] || MASCOTAS[0];
    cambiar('mascota', m.id);
    return m.id;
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

  /* ===== Trajes =====
     Lista para que otro mundo (o el editor) ponga un traje sin tocar este archivo.
     Forma de cada traje:
       { clave: 'arana', nombre: 'Traje de arana', mundo: 'arana',
         colores: { piel: '#f0c9a0', camisa: '#c8102e', pantalon: '#1b3fa0' } }
     Campos validos en colores: piel, pelo, camisa, pantalon, zapatos, gorro, gafas.
     Uso:
       window.PERSONAJE_TRAJES                    -> la lista
       window.PERSONAJE.aplicarTraje('arana')     -> pone esos colores y los guarda
       window.PERSONAJE.trajeActual()             -> clave del traje puesto, o ''
       window.PERSONAJE.agregaTraje({...})        -> mete un traje nuevo en caliente
     Los colores de cada traje tambien se suman a PERSONAJE.PALETA, asi que el editor
     normal (lobby.js lee PALETA) los muestra como muestras sin cambiar lobby.js. */
  var TRAJES = [
    { clave: 'arana', nombre: 'Traje de arana', mundo: 'arana',
      colores: { piel: '#f0c9a0', camisa: '#c8102e', pantalon: '#1b3fa0' } }
  ];
  function meteEnPaleta(col) {
    if (!col) return;
    for (var k in col) {
      if (!col.hasOwnProperty(k) || !PALETA[k]) continue;
      var v = hex(col[k], '');
      if (v && PALETA[k].indexOf(v) < 0) PALETA[k].push(v);
    }
  }
  function trajePor(clave) {
    var c = String(clave == null ? '' : clave).toLowerCase();
    for (var i = 0; i < TRAJES.length; i++) if (String(TRAJES[i].clave).toLowerCase() === c) return TRAJES[i];
    return null;
  }
  function aplicarTraje(clave) {
    var t = (clave && typeof clave === 'object') ? clave : trajePor(clave);
    if (!t || !t.colores) return null;
    var c = limpia(leer()), k;
    for (k in t.colores) if (t.colores.hasOwnProperty(k) && DEF.hasOwnProperty(k)) c[k] = t.colores[k];
    meteEnPaleta(t.colores);
    return guardar(c);
  }
  function trajeActual() {
    var c = leer(), i, k;
    for (i = 0; i < TRAJES.length; i++) {
      var col = TRAJES[i].colores || {}, ok = true, hay = false;
      for (k in col) {
        if (!col.hasOwnProperty(k) || !DEF.hasOwnProperty(k)) continue;
        hay = true;
        if (String(c[k]) !== hex(col[k], '')) { ok = false; break; }
      }
      if (ok && hay) return TRAJES[i].clave;
    }
    return '';
  }
  function agregaTraje(t) {
    if (!t || !t.clave) return null;
    var ya = trajePor(t.clave);
    if (ya) {
      if (t.nombre) ya.nombre = t.nombre;
      if (t.mundo) ya.mundo = t.mundo;
      if (t.colores) ya.colores = t.colores;
      meteEnPaleta(ya.colores);
      return ya;
    }
    var n = { clave: String(t.clave), nombre: t.nombre || String(t.clave), mundo: t.mundo || '', colores: t.colores || {} };
    TRAJES.push(n);
    meteEnPaleta(n.colores);
    return n;
  }
  for (var _t = 0; _t < TRAJES.length; _t++) meteEnPaleta(TRAJES[_t].colores);
  window.PERSONAJE_TRAJES = TRAJES;

  window.PERSONAJE = {
    PALETA: PALETA, PERSONAJES: PERSONAJES, MASCOTAS: MASCOTAS, DEF: DEF,
    TRAJES: TRAJES,
    leer: leer, guardar: guardar, cambiar: cambiar, alAzar: alAzar, alCambiar: alCambiar,
    rgb: rgb, hsl: hsl, claro: claro, oscuro: oscuro,
    trajes: function () { return TRAJES.slice(); },
    aplicarTraje: aplicarTraje, trajeActual: trajeActual, agregaTraje: agregaTraje,
    aplicar3D: function (f) { aplicar3D(f); },
    necesitaMascota: necesitaMascota,
    alturaMascota: alturaMascota,
    etapa: etapaDe,
    subirEtapa: subirEtapa,
    misionesHechas: misionesHechas,
    mascotaAzar: mascotaAzar,
    /* el muñeco de biblioteca que se ve ahora en el mundo (o null). Es el bueno:
       si hay cargas cruzadas puede haber mas de uno en la escena. */
    muneco3D: function () { return (muñeco && muñeco.parent) ? muñeco : null; },
    pedirPresentacion: function () { presentar = true; }
  };

  /* ================= avatar 3D ================= */
  var T3 = function () { return window.THREE; };
  var cacheTex = {}, firma = '', accesorios = [], muñeco = null, muñecoId = '', mascotaObj = null, mascotaId = '';
  /* todos los muñecos de biblioteca que se han puesto en la escena: si una carga
     se cruza con otra, se quitan los viejos y nunca quedan dos encimados. */
  var muñecos = [], cargandoId = '';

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
    pintaMunecoHtml(true);
    var f = [cfg.personaje, cfg.piel, cfg.pelo, cfg.camisa, cfg.pantalon, cfg.zapatos, cfg.gorro, cfg.gafas, cfg.mascota].join('|');
    if (!forzar && f === firma) return true;
    firma = f;

    /* personaje: si no es Sam, el muñeco de la biblioteca toma su lugar */
    var esSam = cfg.personaje === 'sam';
    /* La escala buena de Sam se guarda la primera vez que se ve el muñeco a tamaño
       normal, ANTES de encogerlo. Antes se guardaba la que hubiera en ese momento:
       si la partida arrancaba con un muñeco de biblioteca (encogido a 0.0001), se
       quedaba con 0.0001 para siempre y al volver a Sam el articulado no se veia.
       Nunca se cachea una escala menor a 0.01; sin dato bueno se usa 1. */
    var escAhora = obj.scale.x;
    if (escAhora > 0.01 && !(obj.__escalaSam > 0.01)) obj.__escalaSam = escAhora;
    obj.scale.setScalar(esSam ? (obj.__escalaSam > 0.01 ? obj.__escalaSam : 1) : 0.0001);
    if (esSam) {
      if (muñeco || muñecos.length) { quitar(muñecos); muñeco = null; muñecoId = ''; cargandoId = ''; }   // al volver a Sam se va el muñeco de la biblioteca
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
    if (cargandoId === id) return;                 // ya hay una carga de este mismo en camino
    quitar(muñecos);                               // ninguno viejo se queda en la escena
    muñeco = null; muñecoId = id; cargandoId = id;
    var p = PERSONAJES.filter(function (x) { return x.id === id; })[0];
    if (!p || !p.modelo) return;
    var esCodigo = p.modelo.indexOf('codigo:') === 0;
    var esPiel = p.modelo.indexOf('piel:') === 0;      /* cuerpo estandar + piel 64x64 */
    if (!esCodigo && !esPiel && !T.GLTFLoader) return;
    window.__cargandoM = id;   // el lobby muestra "cargando" mientras baja el modelo
    /* el modelo se coloca igual si viene de la biblioteca o si lo dibuja el codigo:
       misma escala, mismos pies en el suelo, misma marca de "es el muneco puesto". */
    function colocar(gl) {
      try {
        var o = gl.scene;
        o.updateMatrixWorld(true);
        var caja = new T.Box3().setFromObject(o), alto = Math.max(0.001, caja.max.y - caja.min.y);
        var esc = 1.85 / alto;   // mismo alto que el personaje: 1,85
        o.scale.setScalar(esc);
        o.updateMatrixWorld(true);
        var c2 = new T.Box3().setFromObject(o);
        o.position.y -= c2.min.y;
        o.traverse(function (m) { if (m.isMesh) { m.frustumCulled = false; m.castShadow = true; } });
        quitar(muñecos);                         // por si llego tarde y ya hay otro
        o.visible = !camaraDentro();              // si se carga con la camara dentro, no se ve
        a.escena.add(o);
        muñecos.push(o);
        muñeco = o;
        muñecoId = id;
        cargandoId = '';
        window.__cargandoM = '';
        if (leer().personaje === id) firma = '';
      } catch (e) { cargandoId = ''; }
    }
    if (esCodigo || esPiel) {
      var hecho = null;
      try { hecho = window.__avatarCodigo ? window.__avatarCodigo.crear(esPiel ? p.modelo.slice(5) : p.modelo, T) : null; } catch (e) { hecho = null; }
      if (hecho) colocar({ scene: hecho });
      else { cargandoId = ''; muñeco = null; muñecoId = ''; window.__cargandoM = ''; }
      return;
    }
    new T.GLTFLoader().load(p.modelo, colocar, undefined, function () { muñeco = null; muñecoId = ''; cargandoId = ''; window.__cargandoM = ''; });
  }

  /* ---------- mascota ---------- */
  function mascotaPor(id) {
    for (var i = 0; i < MASCOTAS.length; i++) if (MASCOTAS[i].id === id) return MASCOTAS[i];
    return null;
  }
  /* Tamano real por especie (1 bloque = 1 metro, el personaje mide 1,85) y evolucion:
     x1,25 y x1,55 sobre la talla real, con tope practico de 1,80. La etapa entra cuando exista. */
  var EVO = [1, 1.25, 1.55];
  function alturaMascota(id, etapa) {
    var m = mascotaPor(id);
    if (!m) return 0;
    var base = m.escala > 0 ? m.escala : 0.85;
    var k = EVO[etapa | 0] || 1;
    /* 15 dic - Sam: "me aparecen 2 personajes en el juego al usar emotes". No era un
       clon: era la mascota. La tabla de mascotas trae varios modelos con escala de
       persona (Bigote Viejo 1,75, Ember 1,80...), y el tope de aqui era 1,80, o sea
       el 97% del alto del jugador (1,85): la mascota se veia como un segundo
       personaje de pie al lado, y encima en su pose de reposo con los brazos
       abiertos, que parece un emote. El comentario de la tabla ya decia cual es la
       medida buena: base 0,85, de la rodilla a la cintura. El tope pasa a 0,95:
       sigue habiendo mascotas grandes y pequenas, pero ninguna se confunde con
       una persona. */
    return Math.min(0.95, +(base * k).toFixed(3));   // tope: nunca del alto de una persona
  }
  /* ---------- evolucion de la mascota ----------
     La etapa vive aparte (mc_mascotas_evo) para no tocar mc_avatar: quien ya tenia
     su mascota guardada entra igual, en etapa 0. Sube al completar misiones con
     esa mascota puesta: 3 misiones para la etapa 1, 8 para la 2. */
  var CLAVE_EVO = 'mc_mascotas_evo', UMBRAL = [0, 3, 8];
  function evoLeer() {
    try { var g = JSON.parse(localStorage.getItem(CLAVE_EVO) || 'null'); if (g && typeof g === 'object') return g; } catch (e) {}
    return {};
  }
  function evoGuardar(o) { try { localStorage.setItem(CLAVE_EVO, JSON.stringify(o)); } catch (e) {} }
  function etapaDe(id) {
    var e = evoLeer()[id];
    var n = e && e.etapa ? e.etapa | 0 : 0;
    return n < 0 ? 0 : (n > 2 ? 2 : n);
  }
  function misionesHechas() {
    try {
      var m = JSON.parse(localStorage.getItem('mc_misiones') || 'null');
      if (!m || !m.hechas) return 0;
      var n = 0;
      for (var k in m.hechas) if (m.hechas[k] === true) n++;
      return n;
    } catch (e) { return 0; }
  }
  var creciendo = 0;
  function avisoEvo(t) {
    var d = document.getElementById('mcAvisoEvo');
    if (!d) {
      d = document.createElement('div');
      d.id = 'mcAvisoEvo';
      d.style.cssText = 'position:fixed;left:50%;bottom:13%;transform:translateX(-50%);z-index:60;' +
        'font:800 15px system-ui,sans-serif;color:#fff;background:rgba(10,14,22,.7);padding:5px 11px;' +
        'border-radius:8px;pointer-events:none;opacity:0;transition:opacity .25s';
      document.body.appendChild(d);
    }
    d.textContent = t; d.style.opacity = '1';
    clearTimeout(d.__t); d.__t = setTimeout(function () { d.style.opacity = '0'; }, 3000);
  }
  function subirEtapa(id) {
    var et = etapaDe(id);
    if (et >= 2 || !id) return et;
    var e = evoLeer(); e[id] = { etapa: et + 1, misiones: misionesHechas() }; evoGuardar(e);
    var m = mascotaPor(id);
    ponerMascota(id, true);                 // se vuelve a poner con la altura nueva
    creciendo = performance.now();          // crece en 1 s, sin bloquear el movimiento
    avisoEvo('¡' + (m ? m.nombre : id) + ' evolucionó! ' + alturaMascota(id, et + 1).toFixed(2).replace('.', ',') + ' de alto');
    return et + 1;
  }
  var ultimoChequeoEvo = 0;
  function revisarEvolucion(ahora) {
    if (ahora - ultimoChequeoEvo < 2000) return;
    ultimoChequeoEvo = ahora;
    var c = leer();
    if (!c.mascota) return;
    var et = etapaDe(c.mascota);
    if (et >= 2) return;
    if (misionesHechas() >= UMBRAL[et + 1]) subirEtapa(c.mascota);
  }

  var mascotaFallo = '';
  function ponerMascota(id, forzar) {
    if (!forzar && mascotaId === id && (mascotaObj || mascotaFallo === id)) return;
    var T = T3(), a = window.__samAvatar;
    mascotaId = id; mascotaFallo = '';
    quitar([mascotaObj]);
    mascotaObj = null;
    if (!T || !a || !a.escena || !id) return;
    var m = mascotaPor(id);
    if (!m || !m.modelo || !T.GLTFLoader) { mascotaFallo = id; return; }
    var token = id;
    window.__cargandoPet = id;
    /* El modelo se carga solo cuando se elige: el selector no abre los 21 a la vez. */
    new T.GLTFLoader().load(m.modelo, function (gl) {
      if (mascotaId !== token) return;          // cambió de mascota mientras cargaba
      var obj = gl.scene || (gl.scenes && gl.scenes[0]);
      if (!obj) { mascotaFallo = token; return; }
      var caja = new T.Box3().setFromObject(obj);
      var alto = m.mide === 'largo'
        ? Math.max(0.001, Math.max(caja.max.z - caja.min.z, caja.max.x - caja.min.x))
        : Math.max(0.001, caja.max.y - caja.min.y);
      var altoPuesto = alturaMascota(token, etapaDe(token));   // alto de la tabla x etapa
      obj.scale.setScalar(altoPuesto / alto);
      caja.setFromObject(obj);
      obj.position.set(-(caja.min.x + caja.max.x) / 2, -caja.min.y, -(caja.min.z + caja.max.z) / 2);
      obj.traverse(function (o) {
        if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; }
        o.raycast = function () {};             // no intercepta toques ni rayos
      });
      var medido = new T.Box3().setFromObject(obj);
      window.__mascotasAlto = window.__mascotasAlto || {};
      window.__mascotasAlto[token] = +(medido.max.y - medido.min.y).toFixed(3);
      var cont = new T.Group();
      cont.add(obj);
      cont.userData.noPick = true;
      a.escena.add(cont);
      mascotaObj = cont;
      if (window.__cargandoPet === token) window.__cargandoPet = '';
    }, undefined, function () { if (window.__cargandoPet === token) window.__cargandoPet = ''; if (mascotaId === token) { mascotaFallo = token; mascotaObj = null; } });
  }

  /* En primera persona la camara queda DENTRO de la cabeza del muñeco elegido:
     lo unico que se ve es el interior de su boca, una banda de color de lado a
     lado de la pantalla (con la rana, roja). El articulado y el de cajas ya se
     esconden solos; el de la biblioteca no, porque el motor no lo conoce.
     Dos condiciones, y basta con una: camara en primera persona (camView 0 y modo 0),
     o camara a menos de medio metro de la cabeza del muñeco. La segunda cubre el
     caso de que el juego deje la camara dentro aunque cambie el modo. */
  var huesoCabeza = null, cabezaDe = null, vCabeza = null, vCam = null;
  function camaraDentro() {
    var w = window.__w, a = window.__samAvatar;
    var cv = (w && typeof w.camView === 'number') ? w.camView : 0;
    var md = (a && typeof a.modo === 'number') ? a.modo : 0;
    if (cv === 0 && md === 0) return true;
    var cam = w && w.camera, T = T3();
    if (!cam || !T || !muñeco || !muñeco.parent) return false;
    if (cabezaDe !== muñeco) {
      cabezaDe = muñeco; huesoCabeza = null;
      try {
        muñeco.traverse(function (q) {
          if (!huesoCabeza && q.isBone && /head$/i.test(String(q.name || '').replace(/^.*:/, ''))) huesoCabeza = q;
        });
      } catch (e) {}
    }
    vCabeza = vCabeza || new T.Vector3();
    vCam = vCam || new T.Vector3();
    (huesoCabeza || muñeco).getWorldPosition(vCabeza);
    cam.getWorldPosition(vCam);
    return vCabeza.distanceTo(vCam) < 0.55;
  }

  /* La camara nunca puede quedar dentro del cuerpo. No basta con la primera
     persona: en tercera, si el juego acerca la camara (o sube el jugador), las
     piezas del modelo tapan la pantalla. El radio no es fijo: se calcula con el
     alto real del modelo visible, y nunca baja de 2,5 bloques. */
  var altoCuerpo = 1.85, altoCuerpoT = 0, escondiBase = false;
  function cuerpoTapando() {
    var w = window.__w, a = window.__samAvatar, T = T3();
    var me = w && w.me;
    if (!T || !me) return false;
    var cam = (w && w.camera) || (a && (a.camara || a.cam)) || null;
    if (!cam || !cam.getWorldPosition) return false;
    var ahora = performance.now();
    if (ahora - altoCuerpoT > 1000) {
      altoCuerpoT = ahora;
      var cuerpo = (muñeco && muñeco.visible) ? muñeco : (a && a.obj);
      if (cuerpo) {
        try {
          var c = new T.Box3().setFromObject(cuerpo);
          var h = c.max.y - c.min.y;
          if (h > 0.2 && h < 6) altoCuerpo = h;
        } catch (e) {}
      }
    }
    var radio = Math.max(2.5, altoCuerpo * 1.35);
    vCam = vCam || new T.Vector3();
    cam.getWorldPosition(vCam);
    var dx = vCam.x - me.x, dy = vCam.y - (me.y + altoCuerpo * 0.55), dz = vCam.z - me.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) < radio;
  }

  /* Esconder el cuerpo del juego. Poner .visible=false no sirve: el juego lo
     vuelve a poner visible en cada cuadro (comprobado en la pagina servida). Se
     esconde por capas, que el juego no toca, y se devuelve exactamente la capa
     que tenia cada malla. Se le reconoce por su marca: Group con userData.headG
     y userData.legL (el buildMeModel del index). */
  var cuerpoJuego = null, cuerpoJuegoT = 0, tapadoAhora = false, cuerpoTapadoRef = null;
  function buscarCuerpoJuego() {
    var a = window.__samAvatar, sc = a && a.escena, hallado = null;
    try {
      if (sc) sc.traverse(function (o) {
        if (hallado || !o.isGroup || !o.userData) return;
        if (o.userData.headG && o.userData.legL) hallado = o;
      });
    } catch (e) {}
    if (hallado) return hallado;
    /* El cuerpo generico del juego vive en la escena del mundo, que no siempre es
       la de __samAvatar. La camara del juego cuelga de esa escena, asi que se
       busca desde ella. (13 dic: sin esto no se encontraba y el cuerpo generico
       se dibujaba encima del elegido en tercera persona.) */
    try {
      var w = window.__w, cw = w && w.camera;
      var esc2 = cw && cw.parent ? cw.parent : null;
      if (esc2 && esc2 !== sc) esc2.traverse(function (o) {
        if (hallado || !o.isGroup || !o.userData) return;
        if (o.userData.headG && o.userData.legL) hallado = o;
      });
    } catch (e) {}
    if (hallado) return hallado;
    // otras versiones: el cuerpo cuelga de __samAvatar.avatar o de .obj
    if (a && a.avatar && a.avatar.isObject3D) return a.avatar;
    return (a && a.obj) || null;
  }
  function esconderCuerpo(ocultar) {
    var ahora = performance.now();
    if (ocultar && (!cuerpoJuego || ahora - cuerpoJuegoT > 2000)) {
      cuerpoJuegoT = ahora;
      var nuevo = buscarCuerpoJuego();
      if (nuevo) cuerpoJuego = nuevo;
    }
    if (!cuerpoJuego) return;
    if (ocultar === tapadoAhora && cuerpoTapadoRef === cuerpoJuego) return;
    var previo = cuerpoTapadoRef;
    if (previo && previo !== cuerpoJuego) devolverCuerpo(previo);
    tapadoAhora = ocultar;
    cuerpoTapadoRef = ocultar ? cuerpoJuego : null;
    try {
      if (ocultar) cuerpoJuego.traverse(function (o) {
        if (!o.isMesh) return;
        if (o.__mcCapa === undefined) o.__mcCapa = o.layers.mask;
        o.layers.set(31);
      });
      else devolverCuerpo(cuerpoJuego);
    } catch (e) {}
  }
  function devolverCuerpo(g) {
    try {
      g.traverse(function (o) {
        if (o.isMesh && o.__mcCapa !== undefined) { o.layers.mask = o.__mcCapa; o.__mcCapa = undefined; }
      });
    } catch (e) {}
  }

  /* ---------- postura: de pie, agachado y cuerpo a tierra ----------
     index.html expone window.__postura (0 de pie, 1 agacha, 2 acosta) y la postura
     solo mueve la caja de colision, la altura de los ojos, la velocidad y el salto:
     el cuerpo se ve igual en los tres estados. Aqui se dibuja la pose.
     Ojo: el juego reescribe en cada cuadro la rotacion de las piernas y los brazos
     (medido: puse legL en 0,8 y 350 ms despues estaba otra vez en 0), asi que
     escribir desde un rAF no sirve: la pose se aplica justo antes de dibujar,
     envolviendo renderer.render. De pie no se toca nada: la animacion de caminar
     y saltar del juego sigue mandando. */
  var poseCuerpo = null, poseAplicada = -1, poseEnvoltura = false;
  function cuerpoBase() {
    var a = window.__samAvatar, sc = a && a.escena, hallado = null;
    try {
      if (sc) sc.traverse(function (o) {
        if (hallado || !o.isGroup || !o.userData) return;
        if (o.userData.headG && o.userData.legL) hallado = o;
      });
    } catch (e) {}
    return hallado;
  }
  function girar(parte, x, y, z) {
    if (!parte || !parte.rotation) return;
    parte.rotation.x = x; parte.rotation.y = y || 0; parte.rotation.z = z || 0;
  }
  /* El index arma cada pierna como UNA caja de 0,24 x 0,68 x 0,26 centrada en
     y = -0,34, colgando de un Group en la cadera: no hay rodilla. Aqui se parte
     en dos sin tocar index.html: la caja original se queda como muslo (se
     encoge a la mitad, asi los colores y los trajes que ya se pintan siguen
     cayendo en ella) y de su punta cuelga una rodilla con la pantorrilla, con
     el mismo material. Con la rodilla en 0 la pierna queda igual que antes. */
  var posePiernas = null;
  function armaPiernas(g) {
    if (posePiernas) return posePiernas;
    var T = T3();
    if (!T || !g) return null;
    var u = g.userData || {}, lista = [];
    ['legL', 'legR'].forEach(function (k) {
      var lg = u[k];
      if (!lg || !lg.children || !lg.children.length) return;
      var muslo = lg.children[0];
      if (!muslo || !muslo.geometry) return;
      /* si ya se armo (el archivo se inyecto dos veces) se reusa la rodilla */
      var ya = null;
      for (var i = 0; i < lg.children.length; i++) {
        var c = lg.children[i];
        if (c && c.isGroup && c.userData && c.userData.mcKnee) ya = c;
      }
      if (ya) { lista.push({ muslo: muslo, rodilla: ya, pant: ya.children[0] }); return; }
      muslo.scale.y = 0.5;
      muslo.position.y = -0.17;
      var rodilla = new T.Group();
      rodilla.position.y = -0.34;
      rodilla.userData.mcKnee = true;
      var pant = new T.Mesh(new T.BoxGeometry(0.24, 0.34, 0.26), muslo.material);
      pant.position.y = -0.17;
      rodilla.add(pant);
      lg.add(rodilla);
      lista.push({ muslo: muslo, rodilla: rodilla, pant: pant });
    });
    posePiernas = lista.length ? lista : null;
    return posePiernas;
  }
  function doblaRodillas(radianes) {
    if (!posePiernas) return;
    for (var i = 0; i < posePiernas.length; i++) {
      var p = posePiernas[i];
      if (!p || !p.rodilla) continue;
      p.rodilla.rotation.x = radianes;
      if (p.pant && p.muslo && p.pant.material !== p.muslo.material) p.pant.material = p.muslo.material;
    }
  }
  function aplicaPose() {
    var P = window.__postura;
    if (!P || typeof P.get !== 'function') return;
    var p = P.get() | 0;
    /* de pie: si ya esta devuelto, no se toca nada mas */
    if (p === 0 && poseAplicada === 0) return;
    if (!poseCuerpo) poseCuerpo = cuerpoBase();
    var g = poseCuerpo;
    if (!g) return;
    var u = g.userData || {};
    armaPiernas(g);
    if (p === 0) {
      /* de pie: se devuelve el cuerpo como estaba y no se vuelve a tocar */
      girar(u.legL, 0); girar(u.legR, 0); girar(u.armL, 0); girar(u.armR, 0); girar(u.headG, 0);
      doblaRodillas(0);
      g.rotation.x = 0;
      poseAplicada = 0;
      return;
    }
    /* agachado y cuerpo a tierra se reaplican en cada cuadro: el juego reescribe
       las rotaciones de las piernas y los brazos aunque el jugador este quieto */
    if (p === 1) {
      /* agachado de verdad: la cadera gira 1,2 rad adelante y la rodilla -2,4
         atras, asi el pie se queda en el piso con la cadera 43 cm mas baja y
         el torso vertical. El grupo baja a mano 0,43 (no se deja al juego,
         que baja 0,45 pero con la pierna entera estirada). */
      girar(u.legL, 1.2); girar(u.legR, 1.2);
      doblaRodillas(-2.4);
      girar(u.armL, -0.55); girar(u.armR, -0.55);
      girar(u.headG, 0.15);
      g.rotation.x = 0;
      var me1 = window.__w && window.__w.me;
      if (me1 && typeof me1.y === 'number') g.position.y = me1.y - 0.355;
      poseAplicada = 1;
      return;
    }
    /* cuerpo a tierra: el cuerpo entero horizontal, de pecho, girando el grupo
       sobre los pies (el origen del grupo esta en los pies) */
    girar(u.legL, 0.05); girar(u.legR, 0.05);
    doblaRodillas(0);
    girar(u.armL, 0.15); girar(u.armR, 0.15);
    girar(u.headG, -0.35);
    g.rotation.x = -Math.PI / 2;
    var me2 = window.__w && window.__w.me;
    if (me2 && typeof me2.y === 'number') g.position.y = me2.y + 0.235;
    poseAplicada = 2;
  }
  function engancharPose() {
    if (poseEnvoltura) return;
    var a = window.__samAvatar, w = window.__w;
    var rend = (a && a.renderer) || (w && w.renderer) || null;
    if (!rend || typeof rend.render !== 'function') return;
    var original = rend.render;
    rend.render = function (escena, camara) {
      try { aplicaPose(); } catch (e) {}
      return original.apply(rend, arguments);
    };
    poseEnvoltura = true;
  }

  /* ---------- el muñeco que camina (el del juego, no el glb) ----------
     El index dibuja su propio muñeco de cajas para el jugador local (buildMeModel):
     camisa por me.hue y colores fijos piel #e8b98f, pelo #4a3220, pantalon #35507a.
     Por eso el que caminaba no se parecia al que elegias. Aqui se le ponen los
     colores de mc_avatar. Se le reconoce por su marca: un Group con
     userData {headG, armL, armR, legL, legR, ph}. */
  var munecoHtml = null, firmaHtml = '';
  function buscaMunecoHtml() {
    var a = window.__samAvatar, esc = a && a.escena, r = null;
    if (!esc || !esc.traverse) return null;
    esc.traverse(function (o) {
      if (r) return;
      var u = o.userData;
      if (o.type === 'Group' && u && u.headG && u.armL && u.armR && u.legL && u.legR) r = o;
    });
    return r;
  }
  function pintaMalla(malla, color) {
    if (!malla || !malla.material) return;
    var ms = Array.isArray(malla.material) ? malla.material : [malla.material];
    for (var i = 0; i < ms.length; i++) if (ms[i] && ms[i].color) ms[i].color.set(color);
  }
  function pintaMunecoHtml(forzar) {
    var cfg = leer();
    var f = [cfg.personaje, cfg.piel, cfg.pelo, cfg.camisa, cfg.pantalon].join('|');
    if (!forzar && f === firmaHtml && munecoHtml && munecoHtml.parent) return;
    if (!munecoHtml || !munecoHtml.parent) munecoHtml = buscaMunecoHtml();
    if (!munecoHtml) return;
    firmaHtml = f;
    var u = munecoHtml.userData;
    var torso = munecoHtml.children[0];
    pintaMalla(torso, cfg.camisa);
    if (u.armL && u.armL.children[0]) pintaMalla(u.armL.children[0], cfg.camisa);
    if (u.armR && u.armR.children[0]) pintaMalla(u.armR.children[0], cfg.camisa);
    if (u.legL && u.legL.children[0]) pintaMalla(u.legL.children[0], cfg.pantalon);
    if (u.legR && u.legR.children[0]) pintaMalla(u.legR.children[0], cfg.pantalon);
    if (u.armL && u.armL.children[1]) pintaMalla(u.armL.children[1], cfg.piel);
    if (u.armR && u.armR.children[1]) pintaMalla(u.armR.children[1], cfg.piel);
    var cabeza = u.headG && u.headG.children[0];
    if (cabeza && Array.isArray(cabeza.material)) {
      var mm = cabeza.material;   // [lado, lado, pelo, lado, cara, pelo]; la cara lleva su textura
      for (var i = 0; i < mm.length; i++) {
        if (!mm[i] || !mm[i].color) continue;
        if (i === 4) continue;
        mm[i].color.set(i === 2 || i === 5 ? cfg.pelo : cfg.piel);
      }
    }
    /* Si elegiste un muñeco de la biblioteca (Rana, Robot, Calavera...), el de cajas
       se encoge a nada: el que camina es el elegido. Con Sam vuelve a su tamano. */
    var bib = cfg.personaje !== 'sam';
    munecoHtml.scale.setScalar(bib ? 0.0001 : 1);
  }

  /* ---------- la mascota camina sola ----------
     Antes la mascota no tenia posicion propia: en cada cuadro se colocaba a 1,15
     bloques detras y 1,55 al lado del jugador, con dos senos. Por eso parecia
     colgada del hombro y atravesaba paredes. Ahora tiene su posicion en el mundo
     y llega a su sitio caminando: arranca y frena con el jugador, corre si se
     aleja, rodea lo que se le cruza, sube escalones de un bloque y, si se pierde,
     aparece cerca. La animacion tambien es suya: los .glb de la biblioteca no
     traen clips, pero si el esqueleto de Mixamo, asi que se le mueven las piernas
     y los brazos al ritmo de los pasos. */
  var PET = {
    id: '', listo: false, x: 0, y: 0, z: 0, yaw: 0, vy: 0, vel: 0, suelo: true,
    fase: 0, modo: 'quieta', atasco: 0, lado: 1, rodeoT: 0, alto: 0.85, lejos: 0,
    huesos: null, base: null, oculta: false, mirar: 0, mirarT: 0, ax: 0, az: 0,
    tAx: 0, vueltas: 0, dMin: 999, tCerca: 0
  };
  var petEjeX = null, petQ = null, petV = null, petV2 = null, petDir = null;

  /* Un bloque solido ocupa la celda de los pies y la de arriba: solidBox(x,y,z,r)
     prueba justo esas dos. Con y = los pies, la celda de abajo se prueba restando
     una milesima. */
  function petLibre(x, y, z, r) {
    var w = window.__w;
    if (!w || !w.solidBox) return true;
    try { return !w.solidBox(x, y, z, r); } catch (e) { return true; }
  }
  function petPisa(x, y, z, r) {
    var w = window.__w;
    if (!w || !w.solidBox) return true;
    try { return w.solidBox(x, y - 0.001, z, r); } catch (e) { return true; }
  }
  /* Suelo mas cercano a esa altura en esa columna (escalon arriba o borde abajo). */
  function petAltura(px, py, pz, r) {
    for (var d = 0; d <= 4; d++) {
      if (petLibre(px, py + d, pz, r) && petPisa(px, py + d, pz, r)) return py + d;
      if (d && petLibre(px, py - d, pz, r) && petPisa(px, py - d, pz, r)) return py - d;
    }
    return null;
  }
  /* Primer sitio con piso alrededor del punto pedido: para aparecer y para el
     arranque, nunca dentro de una pared ni en el aire. */
  function petSitio(px, py, pz, r) {
    for (var i = 0; i < 16; i++) {
      var ang = i * 0.79, rad = i === 0 ? 0 : 0.45 + i * 0.32;
      var x = px + Math.cos(ang) * rad, z = pz + Math.sin(ang) * rad;
      var y = petAltura(x, py, z, r);
      if (y !== null) return { x: x, y: y, z: z };
    }
    return { x: px, y: py, z: pz };
  }
  function petGiraHacia(actual, meta, k) {
    var d = meta - actual;
    while (d > Math.PI) d -= 6.283185307;
    while (d < -Math.PI) d += 6.283185307;
    return actual + d * k;
  }
  function petHuesos() {
    if (PET.huesos) return PET.huesos;
    var T = T3();
    if (!T || !mascotaObj) return null;
    var h = null;
    try {
      mascotaObj.traverse(function (o) {
        if (!o.isBone) return;
        var n = String(o.name || '').replace(/^.*:/, '');
        if (!h) h = {};
        if (/^LeftUpLeg$/i.test(n)) h.musloI = o;
        else if (/^RightUpLeg$/i.test(n)) h.musloD = o;
        else if (/^LeftLeg$/i.test(n)) h.rodillaI = o;
        else if (/^RightLeg$/i.test(n)) h.rodillaD = o;
        else if (/^LeftArm$/i.test(n)) h.brazoI = o;
        else if (/^RightArm$/i.test(n)) h.brazoD = o;
        else if (/^Tail01$/i.test(n)) h.cola = o;
      });
    } catch (e) { h = null; }
    if (!h || (!h.musloI && !h.musloD)) { PET.huesos = null; return null; }
    PET.huesos = h;
    PET.base = {};
    for (var k in h) if (h[k] && h[k].quaternion) PET.base[k] = h[k].quaternion.clone();
    return PET.huesos;
  }
  /* Gira un hueso sobre su eje X local partiendo de la pose original del modelo,
     asi no se acumula el giro de un cuadro en otro. */
  function petGira(hueso, base, ang) {
    if (!hueso || !base || !petQ) return;
    petQ.setFromAxisAngle(petEjeX, ang);
    hueso.quaternion.copy(base).multiply(petQ);
  }
  function petAnimar(dt) {
    var T = T3();
    if (!T) return;
    petQ = petQ || new T.Quaternion();
    petEjeX = petEjeX || new T.Vector3(1, 0, 0);
    var v = PET.vel;
    var andando = v > 0.35;
    /* el paso va mas rapido cuanto mas corre; quieta solo respira */
    PET.fase += (andando ? (1.2 + Math.min(v, 8) * 1.45) : 1.1) * dt;
    var amp = Math.min(1, v / 4.2);
    var h = petHuesos();
    var sw = Math.sin(PET.fase);
    if (h && PET.base) {
      petGira(h.musloI, PET.base.musloI, sw * 0.78 * amp);
      petGira(h.musloD, PET.base.musloD, -sw * 0.78 * amp);
      petGira(h.rodillaI, PET.base.rodillaI, Math.max(0, -sw) * 0.95 * amp);
      petGira(h.rodillaD, PET.base.rodillaD, Math.max(0, sw) * 0.95 * amp);
      petGira(h.brazoI, PET.base.brazoI, -sw * 0.45 * amp);
      petGira(h.brazoD, PET.base.brazoD, sw * 0.45 * amp);
      /* el golpe: el brazo derecho sube y baja de golpe, por encima del paso */
      if (PET.golpeHasta && performance.now() < PET.golpeHasta) {
        var kg = 1 - (PET.golpeHasta - performance.now()) / 420;
        petGira(h.brazoD, PET.base.brazoD, -1.25 + Math.sin(kg * 3.1416) * 1.1);
      }
      if (h.cola) petGira(h.cola, PET.base.cola, Math.sin(PET.fase * 0.6) * (0.22 + amp * 0.15));
    }
  }
  /* Primera persona: si la mascota queda delante de la camara y cerca, se esconde
     para que no tape la pantalla. Detras no se esconde: ahi no se ve. */
  function petTapaCamara(alto) {
    var w = window.__w, T = T3();
    if (!T || !w) return false;
    var cam = w.camera;
    if (!cam || !cam.getWorldPosition) return false;
    petV = petV || new T.Vector3();
    petV2 = petV2 || new T.Vector3();
    petDir = petDir || new T.Vector3();
    cam.getWorldPosition(petV);
    var dx = PET.x - petV.x, dy = (PET.y + alto * 0.5) - petV.y, dz = PET.z - petV.z;
    var dc = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (dc < 1.15) return true;                 // la camara esta dentro o pegada
    var primera = (typeof w.camView === 'number' ? w.camView : 0) === 0;
    if (!primera) return false;
    /* En primera persona la mascota camina al lado: a menos de 2,6 m de la camara
       se esconde, este delante o al costado. Asi no se mete en la cara cuando te
       giras ni tapa la pantalla, y en tercera no se esconde nada. */
    if (dc < 2.6) return true;
    if (dc > 3.4) return false;
    try { cam.getWorldDirection(petDir); } catch (e) { return false; }
    var adelante = (dx * petDir.x + dy * petDir.y + dz * petDir.z) / (dc || 1);
    return adelante > 0.35;
  }

  /* 15 dic - Sam: "ademas ayudan en ataques". Busca un bicho hostil cerca del
     jugador para que la mascota vaya a por el. Los hostiles son los que la tabla
     de bichos del motor marca con hostile:1 (zombie, arana, dragon); se leen de
     window.__w.mobs, que el motor ya publica, sin tocar el motor. */
  var PET_HOSTILES = { zombie: 1, spider: 1, dragon: 1 };
  function petHostil(me) {
    try {
      var w = window.__w;
      if (!w || !w.mobs || !me) return null;
      var mejor = null, mejorD = 6.5;
      for (var i = 0; i < w.mobs.length; i++) {
        var o = w.mobs[i];
        if (!o || !PET_HOSTILES[o.kind]) continue;
        if (o.hp !== undefined && o.hp <= 1) continue;
        var d = Math.sqrt((o.x - me.x) * (o.x - me.x) + (o.z - me.z) * (o.z - me.z));
        if (d < mejorD) { mejor = o; mejorD = d; }
      }
      return mejor;
    } catch (e) { return null; }
  }
  /* El golpe de la mascota: empuja y desgasta, pero nunca deja al bicho en 0.
     El motor solo entierra a un bicho por su cuenta desde su propia funcion de
     dano, que no esta publicada, asi que desde aqui se baja la vida con un piso
     de 1: se nota el golpe (destello y empujon) y el jugador remata. */
  function petGolpe(hostil) {
    if (!hostil) return false;
    try {
      hostil.flash = 0.3;
      if (hostil.hp !== undefined) hostil.hp = Math.max(1, hostil.hp - 2);
      var ax = hostil.x - PET.x, az = hostil.z - PET.z, ar = Math.sqrt(ax * ax + az * az) || 1;
      hostil.kx = ax / ar * 4.5;
      hostil.kz = az / ar * 4.5;
      hostil.vy = 2.2;
      return true;
    } catch (e) { return false; }
  }
  function mascotaTick(ahora, dt, me, yaw) {
    var cfg = leer();
    if (!mascotaObj) { PET.listo = false; PET.id = ''; PET.huesos = null; PET.base = null; return; }
    if (!(dt > 0)) dt = 0.04;
    if (dt > 0.1) dt = 0.1;
    var alto = 0.85;
    try { if (window.__mascotasAlto && window.__mascotasAlto[mascotaId]) alto = window.__mascotasAlto[mascotaId]; } catch (e) {}
    PET.alto = alto;
    var r = Math.max(0.16, Math.min(0.42, alto * 0.30));   // radio de la caja que choca

    if (!PET.listo || PET.id !== mascotaId) {
      var p0 = petSitio(me.x + Math.sin(yaw) * 0.55 + Math.cos(yaw) * 2.05, me.y,
        me.z + Math.cos(yaw) * 0.55 - Math.sin(yaw) * 2.05, r);
      PET.id = mascotaId; PET.listo = true;
      PET.x = p0.x; PET.y = p0.y; PET.z = p0.z;
      PET.yaw = yaw + Math.PI; PET.vy = 0; PET.vel = 0; PET.fase = 0;
      PET.atasco = 0; PET.rodeoT = 0; PET.huesos = null; PET.base = null;
      PET.ax = PET.x; PET.az = PET.z; PET.tAx = 0;
    }

    /* 1. A donde quiere llegar: detras y a un lado, nunca encima del jugador. */
    /* A un lado y apenas detras: con la camara en tercera la mascota tiene que
       quedar EN CUADRO. Detras del jugador se metia justo donde va la camara y no
       se veia (medido: visible=true en la escena y fuera de la pantalla). */
    var atras = 0.55, lado = 2.05;
    var tx = me.x + Math.sin(yaw) * atras + Math.cos(yaw) * lado;
    var tz = me.z + Math.cos(yaw) * atras - Math.sin(yaw) * lado;
    /* 15 dic - Sam: "deben tener movimiento y vida propia acompanando al
       personaje, no verse como algo pegado... ademas ayudan en ataques".
       Dos destinos nuevos, encima del de siempre (al lado del jugador):
         - si hay un hostil cerca, va a por el y le pega;
         - si el jugador lleva un rato quieto, se da una vuelta de dos o tres
           bloques y vuelve, en vez de quedarse clavada en el sitio. */
    var hostil = petHostil(me);
    var jugQuieto = ((me.vx || 0) * (me.vx || 0) + (me.vz || 0) * (me.vz || 0)) < 0.25;
    if (hostil) {
      var angH = Math.atan2(PET.x - hostil.x, PET.z - hostil.z);
      tx = hostil.x + Math.sin(angH) * 1.1;
      tz = hostil.z + Math.cos(angH) * 1.1;
      PET.paseo = null; PET.quietoT = 0;
    } else if (jugQuieto && PET.vel < 0.4) {
      PET.quietoT = (PET.quietoT || 0) + dt;
      if (PET.paseo) {
        tx = PET.paseo.x; tz = PET.paseo.z;
        var faltaPaseo = Math.sqrt((tx - PET.x) * (tx - PET.x) + (tz - PET.z) * (tz - PET.z));
        if (faltaPaseo < 0.5 || ahora > PET.paseo.hasta) {
          PET.paseo = null;
          PET.paseoT = ahora + 1800 + Math.random() * 2600;
        }
      } else if (PET.quietoT > 1.8 && ahora > (PET.paseoT || 0)) {
        var angP = Math.random() * 6.283185307, radP = 2 + Math.random() * 1.0;
        var pxP = me.x + Math.sin(angP) * radP, pzP = me.z + Math.cos(angP) * radP;
        if (petLibre(pxP, PET.y, pzP, r) && petPisa(pxP, PET.y, pzP, r)) {
          PET.paseo = { x: pxP, z: pzP, hasta: ahora + 3200 };
          PET.quietoT = 0;
          tx = pxP; tz = pzP;
        } else PET.paseoT = ahora + 900;
      }
    } else {
      PET.quietoT = 0;
      PET.paseo = null;
    }
    var dxp = me.x - PET.x, dzp = me.z - PET.z;
    var distJug = Math.sqrt(dxp * dxp + dzp * dzp);
    var dx = tx - PET.x, dz = tz - PET.z;
    var distT = Math.sqrt(dx * dx + dz * dz);

    /* 2. Velocidad: camina cerca, corre si te alejas, frena cuando llega. */
    var velJug = 0;
    try { velJug = Math.sqrt((me.vx || 0) * (me.vx || 0) + (me.vz || 0) * (me.vz || 0)); } catch (e) {}
    var objetivo = 0;
    /* camina un poco mas lento que el jugador (4,8): se queda atras de verdad y
       cuando la distancia pasa de 2,6 corre para alcanzarte. Si corres, corre. */
    if (distT > 0.42) objetivo = (distT > 2.6 || velJug > 5.2) ? 7.4 : 4.6;
    if (distJug > 12) objetivo = 8.4;
    if (distT > 0.42 && distJug > 1.2) {
      var acel = objetivo > PET.vel ? 13 : 24;   // arranca suave, frena antes
      var paso = acel * dt, dif = objetivo - PET.vel;
      PET.vel += Math.max(-paso, Math.min(paso, dif));
    } else PET.vel = Math.max(0, PET.vel - 24 * dt);
    if (PET.vel < 0.02) PET.vel = 0;

    /* 3. Direccion, con rodeo: se prueba el angulo directo y despues abrirse a un
       lado. El lado elegido se mantiene un rato para no zigzaguear en la esquina. */
    var ang = distT > 0.001 ? Math.atan2(dx, dz) : PET.yaw;
    if (PET.rodeoT > 0) PET.rodeoT -= dt;
    var ladoAct = PET.lado || 1;
    var desvio = [0, 0.5, 1.0, 1.5, 2.0, 2.5];
    var orden = [0];
    for (var i = 1; i < desvio.length; i++) {
      orden.push(desvio[i] * ladoAct);
      orden.push(-desvio[i] * ladoAct);
    }
    var sonda = Math.max(0.32, PET.vel * dt + 0.22);
    var mejor = null, escalon = false, desvioUsado = 0;
    for (var j = 0; j < orden.length; j++) {
      var a = ang + orden[j];
      var nx = PET.x + Math.sin(a) * sonda, nz = PET.z + Math.cos(a) * sonda;
      /* no se tira por un barranco si el jugador esta cerca: prefiere rodear */
      var hayPiso = petPisa(nx, PET.y, nz, r) || petPisa(nx, PET.y - 1, nz, r);
      if (petLibre(nx, PET.y, nz, r) && (hayPiso || distJug > 6)) { mejor = a; escalon = false; desvioUsado = orden[j]; break; }
      if (petLibre(nx, PET.y + 1, nz, r) && petPisa(nx, PET.y + 1, nz, r)) {
        mejor = a; escalon = true; desvioUsado = orden[j]; break;
      }
    }
    if (mejor !== null && desvioUsado) {
      if (PET.rodeoT <= 0) { PET.lado = desvioUsado > 0 ? 1 : -1; PET.rodeoT = 1.1; }
    } else if (mejor !== null && PET.rodeoT <= 0) PET.lado = ladoAct;

    if (mejor === null) {
      /* sin salida: salta si cabe (escalon de un bloque) y, si tampoco, gira
         buscando hueco. Nunca se queda empujando la pared. */
      PET.vel = 0;
      PET.atasco += dt;
      if (PET.suelo && petLibre(PET.x, PET.y + 1, PET.z, r) && PET.vy <= 0) PET.vy = 8;
      PET.yaw += 1.8 * dt * (PET.lado || 1);
      PET.modo = 'atascada';
    } else {
      if (escalon) { PET.y += 1; PET.vy = 0; }      // escalon de un bloque
      var vx = Math.sin(mejor) * PET.vel, vz = Math.cos(mejor) * PET.vel;
      /* eje por eje: resbala por la pared en vez de clavarse de frente */
      var px = PET.x + vx * dt;
      if (petLibre(px, PET.y, PET.z, r)) PET.x = px;
      var pz = PET.z + vz * dt;
      if (petLibre(PET.x, PET.y, pz, r)) PET.z = pz;
      if (PET.vel > 0.4) {
        PET.yaw = petGiraHacia(PET.yaw, Math.atan2(vx, vz), Math.min(1, dt * 12));
        PET.atasco = 0;
      }
      PET.modo = PET.vel > 6 ? 'corriendo' : (PET.vel > 0.4 ? 'caminando' : 'quieta');
    }

    /* 4. Gravedad: se cae si el borde no tiene piso y se acomoda al aterrizar. */
    if (petPisa(PET.x, PET.y, PET.z, r)) {
      PET.vy = 0; PET.suelo = true;
      var red = Math.round(PET.y);
      if (Math.abs(PET.y - red) < 0.25) PET.y = red;
    } else {
      PET.suelo = false;
      PET.vy -= 26 * dt;
      PET.y += PET.vy * dt;
      if (petPisa(PET.x, PET.y, PET.z, r)) { PET.y = Math.floor(PET.y) + 1; PET.vy = 0; PET.suelo = true; }
    }
    /* en el agua flota en la superficie en vez de hundirse */
    try {
      var w = window.__w;
      if (w && w.get && w.get(Math.floor(PET.x), Math.floor(PET.y + 0.25), Math.floor(PET.z)) === 10) {
        PET.vy = 0; PET.y += Math.min(1.4, 1.6 * dt);
      }
    } catch (e) {}

    /* 5. Si se pierde: sin avance durante un rato, o muy lejos, o se cayo del
       mundo. Aparece cerca del jugador, en un sitio libre, sin quedarse atorada. */
    if (PET.ax === undefined) { PET.ax = PET.x; PET.az = PET.z; PET.tAx = 0; }
    if (Math.sqrt((PET.x - PET.ax) * (PET.x - PET.ax) + (PET.z - PET.az) * (PET.z - PET.az)) > 0.6) {
      PET.ax = PET.x; PET.az = PET.z; PET.tAx = 0;
    } else PET.tAx += dt;
    if (distJug > 8) PET.lejos = (PET.lejos || 0) + dt; else PET.lejos = 0;
    /* si la distancia al jugador no baja en 2,5 s, se acerca apareciendo: es la
       red que evita que se quede atorada detras de una loma o de una pared */
    if (distJug <= 3 || distJug < (PET.dMin || 999) - 0.25) { PET.dMin = distJug; PET.tCerca = 0; }
    else PET.tCerca = (PET.tCerca || 0) + dt;
    var caida = Math.abs(me.y - PET.y) > 3.5;   // se quedo arriba o abajo de un barranco
    var perdida = distJug > 22 || PET.y < -4 || (PET.lejos > 1.2) ||
      (PET.tAx > 2.5 && distJug > 3.5) || (PET.atasco > 1.8 && distJug > 4) ||
      (PET.tCerca > 2.5 && distJug > 3) || (caida && PET.atasco > 0.8);
    if (perdida) {
      var ps = petSitio(tx, me.y, tz, r);
      PET.x = ps.x; PET.y = ps.y; PET.z = ps.z;
      PET.vy = 0; PET.vel = 0; PET.atasco = 0; PET.tAx = 0; PET.lejos = 0; PET.tCerca = 0; PET.dMin = 999;
      PET.ax = PET.x; PET.az = PET.z;
      PET.yaw = yaw + Math.PI;
      PET.vueltas = (PET.vueltas || 0) + 1;
      if (perdida && window.__mascota) window.__mascota.ultimaAparicion = ahora;
    }

    /* 5b. El golpe: si esta pegado al bicho, pega. Enfriamiento largo (6 s) para
       que ayude sin desequilibrar, y gesto de brazo para que se le vea pegar. */
    if (hostil) {
      var dBicho = Math.sqrt((hostil.x - PET.x) * (hostil.x - PET.x) + (hostil.z - PET.z) * (hostil.z - PET.z));
      if (dBicho < 1.45 && ahora > (PET.golpeT || 0)) {
        PET.golpeT = ahora + 6000;
        PET.golpeHasta = ahora + 420;
        PET.yaw = Math.atan2(hostil.x - PET.x, hostil.z - PET.z);
        if (petGolpe(hostil) && window.__mascota) {
          window.__mascota.ultimoGolpe = ahora;
          window.__mascota.golpes = (window.__mascota.golpes || 0) + 1;
        }
      }
    }

    /* 6. Se dibuja: el vaiven es solo del cuerpo, la posicion es la del mundo. */
    var kvel = Math.min(1, PET.vel / 4.2);
    var bob = Math.sin(PET.fase * 2) * (PET.vel > 0.35 ? 0.035 * kvel : 0.008);
    mascotaObj.position.set(PET.x, PET.y + bob, PET.z);
    if (mascotaObj.rotation.order !== 'YXZ') mascotaObj.rotation.order = 'YXZ';
    mascotaObj.rotation.y = PET.yaw;
    mascotaObj.rotation.x = -0.10 * Math.min(1, PET.vel / 6.5);
    mascotaObj.rotation.z = Math.sin(PET.fase) * 0.05 * kvel;
    petAnimar(dt);

    /* 7. Que no tape la camara (primera persona ni camara dentro del modelo). */
    PET.oculta = petTapaCamara(alto);
    mascotaObj.visible = cfg.visible !== false && !PET.oculta;

    if (creciendo) {
      var kc = Math.min(1, (ahora - creciendo) / 1000);
      mascotaObj.scale.setScalar(0.55 + 0.45 * kc);
      if (kc >= 1) { creciendo = 0; mascotaObj.scale.setScalar(1); }
    } else if (mascotaObj.scale.x !== 1) mascotaObj.scale.setScalar(1);
  }

  /* Para medir desde fuera (pruebas en la pagina servida): posicion real de la
     mascota, distancia al jugador y a la camara, y si camina, corre o esta quieta. */
  window.__mascota = {
    estado: function () {
      var w = window.__w, me = w && w.me;
      var d = null, dc = null;
      if (me) d = Math.sqrt((PET.x - me.x) * (PET.x - me.x) + (PET.z - me.z) * (PET.z - me.z));
      try {
        var T = T3(), cam = w && w.camera;
        if (T && cam && cam.getWorldPosition) {
          var v = new T.Vector3(); cam.getWorldPosition(v);
          dc = Math.sqrt((PET.x - v.x) * (PET.x - v.x) + (PET.y + PET.alto * 0.5 - v.y) * (PET.y + PET.alto * 0.5 - v.y) + (PET.z - v.z) * (PET.z - v.z));
        }
      } catch (e) {}
      return {
        id: PET.id, listo: PET.listo, x: +PET.x.toFixed(2), y: +PET.y.toFixed(2), z: +PET.z.toFixed(2),
        yaw: +PET.yaw.toFixed(2), vel: +PET.vel.toFixed(2), modo: PET.modo,
        dist: d === null ? null : +d.toFixed(2), distCam: dc === null ? null : +dc.toFixed(2),
        visible: !!(mascotaObj && mascotaObj.visible), oculta: !!PET.oculta,
        alto: PET.alto, huesos: !!PET.huesos, apariciones: PET.vueltas || 0,
        /* 15 dic - para poder probar desde la pagina servida la vida propia y el ataque */
        paseo: !!PET.paseo, golpes: (window.__mascota && window.__mascota.golpes) || 0,
        ultimoGolpe: (window.__mascota && window.__mascota.ultimoGolpe) || 0
      };
    },
    /* devuelve la posicion de la mascota al sitio de arranque (para repetir pruebas) */
    reiniciar: function () { PET.listo = false; PET.id = ''; return true; }
  };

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
    pintaMunecoHtml();
    if (cfg.personaje !== 'sam' && !muñeco) ponerMuñeco(cfg.personaje);
    if (cfg.mascota !== mascotaId) ponerMascota(cfg.mascota);
    var yaw = typeof me.yaw === 'number' ? me.yaw : 0;
    /* La comprobacion corre SIEMPRE, no solo cuando hay muñeco de la biblioteca:
       con el avatar normal (personaje 'sam') el que tapa la camara es el cuerpo
       del juego, y ese caso es justo el del defecto. */
    var cerca = cuerpoTapando();
    var tapando = camaraDentro() || cerca;
    /* Sam (13 dic): si el elegido se esta viendo, el cuerpo generico del juego no
       se dibuja. Antes solo se escondia cuando la camara estaba encima, y en
       tercera persona salian los dos cuerpos en el mismo sitio: el generico tapaba
       al elegido y parecia que el personaje no se habia puesto. */
    esconderCuerpo(cerca || !!(muñeco && muñeco.visible));
    if (muñeco) {
      muñeco.visible = !tapando;               // con la camara dentro no se ve su propio cuerpo
      muñeco.position.x = me.x; muñeco.position.z = me.z;
      muñeco.rotation.y = yaw + Math.PI;
      /* Montado: el elegido se sube al lomo de la montura (monturas.js le dice
         la altura del lomo). Sin montura: camina en el suelo como siempre. */
      var mon = null;
      try { mon = window.__monturas && window.__monturas.montado ? window.__monturas : null; } catch (e) {}
      if (mon) {
        /* La altura del jinete la manda monturas.js: publica cuerpoY, que es lo que
           ya escribio en el cuerpo del juego (p.y + lomo - 0,62). Aqui solo se lee.
           Antes personaje.js la recalculaba con -0,95: 0,33 bloques mas abajo y el
           elegido se hundia en el lomo. */
        muñeco.position.y = (typeof mon.cuerpoY === 'number' && mon.cuerpoY) ? mon.cuerpoY
          : me.y + (mon.lomo || 1.3) - 0.62;
      } else muñeco.position.y = me.y + Math.abs(Math.sin(ahora / 260)) * 0.06;
    }
    mascotaTick(ahora, dt, me, yaw);
    revisarEvolucion(ahora);
  }

  var espera = setInterval(function () {
    if (raiz()) { aplicar3D(true); engancharPose(); clearInterval(espera); requestAnimationFrame(cuadro); }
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
