/* botiquin.js — 13 dic 2026
   ------------------------------------------------------------------------
   Sam: la curación como en Free Fire y Minecraft a la vez.
     · Botiquines repartidos por el paisaje que se recogen al pasar (Free Fire).
     · Hierbas y hongos que se recogen del mundo y curan poco al instante.
     · El botiquín se aplica en 4 segundos; si te pegan, se corta y no cura.
     · La piedra ya no cura.
   v4 (13 dic 2026):
     · La manzana al romper hojas ya no entra sola a la mochila: sale del bloque
       de la hoja, cae al suelo y se recoge al pasar por encima (como Minecraft).
     · La escama del dragón sale SOLO cuando el dragón muere (vida <= 0), no
       cuando desaparece o se va volando. El motor avisa con mc:mobmuere.

   Este archivo NO toca el motor: usa lo que el juego ya expone en window.__w
   (me, get, addInv, refreshBar, drawHearts, hurt) y pone sus propias mallas en
   la escena. El botón CURAR del pad pregunta aquí con window.__mcCurar.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcBotiquin) return;
  window.__mcBotiquin = true;

  /* 15 dic 2026 - Sam: en la pista se recogen botiquines y hierbas, que son del
     mundo principal. En los mundos de kart este archivo no pone NADA: ni
     botiquines, ni hierbas, ni manzanas. En los demás mundos sigue igual. */
  try {
    var __wm = '';
    try { __wm = (window.__w && window.__w.WORLD) || ''; } catch (e1) {}
    if (!__wm) { try { __wm = new URLSearchParams(location.search).get('w') || ''; } catch (e2) {} }
    if (/^mario[0-9]?$/.test(__wm)) {
      window.__mcBotiquinPuestos = function () { return 0; };
      window.__mcBotiquinKart = true;
      return;
    }
  } catch (e) {}

  var ID_KIT = 90, ID_YERBA = 91, ID_MANZANA = 92, ID_DORADA = 93, ID_ESCAMA = 94, ID_POCION = 95;
  var HOJAS = 6, ORO = 24, PROB_MANZANA = 0.08;   /* 24 = Oro de verdad (el 22 era Cristal azul) */
  var CURA_KIT = 8, CURA_YERBA = 2, SEGUNDOS_KIT = 4, PAUSA_YERBA = 1000;
  var KITS_CERCA = 3, YERBAS_CERCA = 8, RADIO_APARICION = 34;

  var svgKit = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" fill="#f2f2f2"/><rect x="1" y="4" width="14" height="9" fill="#f7f7f7" stroke="#9a9a9a"/><rect x="6.5" y="5.6" width="3" height="6.4" fill="#d21f1f"/><rect x="4.6" y="7.5" width="6.8" height="2.6" fill="#d21f1f"/></svg>');
  var svgYerba = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" fill="#0000"/><path d="M8 15V7" stroke="#3f7a2a" stroke-width="1.6"/><path d="M8 8C8 4 5 2 2 2c0 4 3 6 6 6z" fill="#4f9c33"/><path d="M8 9c0-3 3-5 6-5 0 3-3 5-6 5z" fill="#63b842"/></svg>');

  var svgManzana = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="9.5" r="5" fill="#c62828"/><rect x="7.4" y="2.4" width="1.2" height="3" fill="#6d4c41"/><path d="M8.6 4.2c1.6-.9 3.2-.5 3.8.2-1.4.7-2.9.6-3.8-.2z" fill="#4caf50"/></svg>');
  var svgDorada = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="9.4" r="5.2" fill="#ffd23f" stroke="#7a5a00" stroke-width="0.9"/><circle cx="6.2" cy="7.8" r="1.3" fill="#fff6c2"/><rect x="7.4" y="2.2" width="1.2" height="3" fill="#7a5a00"/><path d="M8.6 4.1c1.7-1 3.4-.5 4 .3-1.5.7-3 .6-4-.3z" fill="#8bd94a"/></svg>');
  var svgEscama = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M8 1.2l5.2 4.3-1.7 7.6L8 14.8 4.5 13.1 2.8 5.5z" fill="#7ee787" stroke="#0b3d14" stroke-width="0.9"/><path d="M8 3.8l3.1 2.7-1 4.8L8 12.4 6 11.3 5 6.5z" fill="#34d399"/></svg>');
  var svgPocion = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect x="6.5" y="1.4" width="3" height="2.2" fill="#bdbdbd" stroke="#4a4a4a" stroke-width="0.7"/><path d="M6.3 3.6h3.4v3.2l2.3 4.6a2.7 2.7 0 0 1-2.4 3.9H6.4a2.7 2.7 0 0 1-2.4-3.9l2.3-4.6z" fill="#f3f3f3" stroke="#4a4a4a" stroke-width="0.9"/><path d="M5.2 9.1l2.1-4.2h1.4l2.1 4.2a2.1 2.1 0 0 1-1.9 2.7H7.1a2.1 2.1 0 0 1-1.9-2.7z" fill="#ff4fa3"/></svg>');

  function w() { try { return window.__w; } catch (e) { return null; } }
  function me() { var W = w(); return W && W.me ? W.me : null; }
  function escena() { try { var W = w(); return W && W.camera && W.camera.parent ? W.camera.parent : null; } catch (e) { return null; } }

  /* ---------- objetos nuevos en la mochila ---------- */
  function registrarTipos() {
    var W = w(); if (!W || !W.TYPES) return false;
    if (!W.TYPES[ID_KIT]) W.TYPES[ID_KIT] = { n: 'Botiquín', icono: svgKit };
    if (!W.TYPES[ID_YERBA]) W.TYPES[ID_YERBA] = { n: 'Hierba medicinal', icono: svgYerba };
    if (!W.TYPES[ID_MANZANA]) W.TYPES[ID_MANZANA] = { n: 'Manzana', icono: svgManzana };
    if (!W.TYPES[ID_DORADA]) W.TYPES[ID_DORADA] = { n: 'Manzana dorada', icono: svgDorada };
    if (!W.TYPES[ID_ESCAMA]) W.TYPES[ID_ESCAMA] = { n: 'Escama de dragón', icono: svgEscama };
    if (!W.TYPES[ID_POCION]) W.TYPES[ID_POCION] = { n: 'Poción de regeneración', icono: svgPocion };
    return true;
  }

  /* ---------- aviso corto en pantalla ---------- */
  var toast = null, tT = null;
  function aviso(txt, color) {
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'mcBotiquinAviso';
      toast.style.cssText = 'position:fixed;left:50%;bottom:22%;transform:translateX(-50%);z-index:2147483003;' +
        'background:rgba(0,0,0,.78);color:#fff;font:700 13px system-ui,sans-serif;padding:7px 14px;' +
        'border-radius:14px;pointer-events:none;opacity:0;transition:opacity .15s;white-space:nowrap';
      document.body.appendChild(toast);
    }
    toast.style.color = color || '#fff';
    toast.textContent = txt;
    toast.style.opacity = '1';
    clearTimeout(tT);
    tT = setTimeout(function () { toast.style.opacity = '0'; }, 1500);
  }

  /* ---------- barra de los 4 segundos ---------- */
  var barra = null, relleno = null, textoBarra = null;
  function pintarBarra(pct, etiqueta) {
    if (!barra) {
      barra = document.createElement('div');
      barra.id = 'mcCurarBarra';
      barra.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(6px,env(safe-area-inset-bottom)) + 96px);' +
        'width:180px;height:14px;border-radius:8px;background:rgba(0,0,0,.6);border:2px solid rgba(255,255,255,.65);' +
        'overflow:hidden;z-index:2147483002;pointer-events:none;display:none';
      relleno = document.createElement('div');
      relleno.style.cssText = 'height:100%;width:0%;background:#2fd16a;transition:width .1s linear';
      textoBarra = document.createElement('div');
      textoBarra.style.cssText = 'position:absolute;left:0;right:0;top:-16px;text-align:center;font:800 11px system-ui;color:#fff;text-shadow:0 1px 2px #000';
      barra.appendChild(relleno);
      barra.appendChild(textoBarra);
      document.body.appendChild(barra);
    }
    barra.style.display = 'block';
    relleno.style.width = Math.max(0, Math.min(100, pct)) + '%';
    textoBarra.textContent = etiqueta || '';
  }
  function ocultarBarra() { if (barra) barra.style.display = 'none'; }

  /* ---------- la curación con tiempo ---------- */
  var curando = false, noCortable = false, t0 = 0, temporizador = null, ultimaYerba = 0;

  function inventario() { var m = me(); return m && m.inv ? m.inv : null; }
  function cuantos(id) { var i = inventario(); return i ? (i[id] || 0) : 0; }
  function gastar(id, n) {
    var i = inventario(); if (!i) return false;
    if ((i[id] || 0) < n) return false;
    i[id] = (i[id] || 0) - n;
    if (i[id] <= 0) { try { delete i[id]; } catch (e) { i[id] = 0; } }
    try { w().refreshBar(); } catch (e) {}
    return true;
  }

  function curarVida(n) {
    var m = me(); if (!m) return;
    var mx = m.hpMax || 20;
    m.hp = Math.min(mx, (m.hp || 0) + n);
    try { w().drawHearts(); } catch (e) {}
    try { w().refreshBar(); } catch (e) {}
  }

  function cortar(motivo) {
    if (!curando) return;
    curando = false; noCortable = false;
    clearInterval(temporizador); temporizador = null;
    ocultarBarra();
    aviso(motivo || 'Curacion cortada', '#ff9b9b');
  }

  function empezarKit() {
    var m = me(); if (!m || curando) return false;
    if ((m.hp || 0) >= (m.hpMax || 20)) { aviso('Vida al maximo (' + m.hp + '/' + (m.hpMax || 20) + ')'); return true; }
    if (!gastar(ID_KIT, 1)) return false;
    curando = true; t0 = performance.now();
    aviso('Aplicando botiquín...', '#bfe9c6');
    temporizador = setInterval(function () {
      if (!curando) return;
      var pct = (performance.now() - t0) / (SEGUNDOS_KIT * 1000) * 100;
      var falta = Math.max(0, SEGUNDOS_KIT - (performance.now() - t0) / 1000);
      pintarBarra(pct, 'Curando ' + falta.toFixed(1) + 's');
      if (pct >= 100) {
        curando = false; clearInterval(temporizador); temporizador = null;
        ocultarBarra();
        curarVida(CURA_KIT);
        aviso('Botiquin aplicado +' + CURA_KIT, '#bff5c0');
      }
    }, 100);
    return true;
  }

  function comerYerba() {
    var m = me(); if (!m) return false;
    if (performance.now() - ultimaYerba < PAUSA_YERBA) return true;
    if ((m.hp || 0) >= (m.hpMax || 20)) { aviso('Vida al maximo (' + m.hp + '/' + (m.hpMax || 20) + ')'); return true; }
    if (!gastar(ID_YERBA, 1)) return false;
    ultimaYerba = performance.now();
    curarVida(CURA_YERBA);
    aviso('Hierba +' + CURA_YERBA + ' (' + me().hp + '/' + (me().hpMax || 20) + ')', '#bff5c0');
    return true;
  }

  /* ---------- nivel 2: comer manzana (poco a poco) ---------- */
  var comiendo = false;
  function comerManzana() {
    var m = me(); if (!m || comiendo || curando) return false;
    if (!gastar(ID_MANZANA, 1)) return false;
    comiendo = true;
    var t0m = performance.now(), ultimo = 0;
    aviso('Comiendo manzana...', '#ffe0a3');
    var iv = setInterval(function () {
      var seg = (performance.now() - t0m) / 1000;
      pintarBarra(seg / 5 * 100, 'Comiendo ' + Math.max(0, 5 - seg).toFixed(1) + 's');
      if (seg - ultimo >= 1 && ultimo < 5) {
        ultimo++;
        var mm = me();
        if (mm && mm.hp < (mm.hpMax || 20)) curarVida(1);
      }
      if (seg >= 5) { clearInterval(iv); comiendo = false; ocultarBarra(); aviso('Manzana comida', '#bff5c0'); }
    }, 100);
    return true;
  }

  /* ---------- nivel 4: manzana dorada (1.6 s, no se corta) ---------- */
  function comerDorada() {
    var m = me(); if (!m || curando || comiendo) return false;
    if (!gastar(ID_DORADA, 1)) return false;
    curando = true; noCortable = true; t0 = performance.now();
    aviso('Comiendo manzana dorada...', '#ffe680');
    temporizador = setInterval(function () {
      if (!curando) return;
      var pct = (performance.now() - t0) / 1600 * 100;
      pintarBarra(pct, 'Dorada ' + Math.max(0, 1.6 - (performance.now() - t0) / 1000).toFixed(1) + 's');
      if (pct >= 100) {
        curando = false; noCortable = false; clearInterval(temporizador); temporizador = null; ocultarBarra();
        curarVida(12);
        aviso('Manzana dorada +12', '#ffe680');
      }
    }, 100);
    return true;
  }

  /* ---------- nivel 5: poción de regeneración (no se corta) ---------- */
  function beberPocion() {
    var m = me(); if (!m || curando || comiendo) return false;
    if (!gastar(ID_POCION, 1)) return false;
    curando = true; noCortable = true; t0 = performance.now();
    aviso('Bebiendo pocion...', '#f0b6ff');
    temporizador = setInterval(function () {
      if (!curando) return;
      var pct = (performance.now() - t0) / 2000 * 100;
      pintarBarra(pct, 'Pocion ' + Math.max(0, 2 - (performance.now() - t0) / 1000).toFixed(1) + 's');
      if (pct >= 100) {
        curando = false; noCortable = false; clearInterval(temporizador); temporizador = null; ocultarBarra();
        var n = 0;
        var iv2 = setInterval(function () {
          curarVida(1); n++;
          if (n >= 10) { clearInterval(iv2); aviso('Regeneracion terminada +10', '#f0b6ff'); }
        }, 1000);
        aviso('Regeneracion: +1 por segundo', '#f0b6ff');
      }
    }, 100);
    return true;
  }

  /* el botón CURAR del pad entra por aquí */
  window.__mcCurar = {
    curando: function () { return curando; },
    usar: function () {
      if (curando || comiendo) { aviso('Ya te estas curando'); return true; }
      var m = me(); if (!m) return false;
      var lleno = (m.hp || 0) >= (m.hpMax || 20);
      if (lleno) {
        if (cuantos(ID_MANZANA) > 0 && gastar(ID_MANZANA, 1)) { aviso('Manzana comida (ya estabas al maximo)'); return true; }
        aviso('Vida al maximo (' + m.hp + '/' + (m.hpMax || 20) + ')');
        return true;
      }
      if (cuantos(ID_POCION) > 0) return beberPocion();
      if (cuantos(ID_DORADA) > 0) return comerDorada();
      if (cuantos(ID_KIT) > 0) return empezarKit();
      if (cuantos(ID_YERBA) > 0) return comerYerba();
      if (cuantos(ID_MANZANA) > 0) return comerManzana();
      aviso('No tienes con que curarte', '#ffd9a0');
      return true;
    }
  };

  /* si te pegan, se corta */
  function engancharDano() {
    var W = w(); if (!W || typeof W.hurt !== 'function' || W.hurt.__mcBotiquin) return false;
    var original = W.hurt;
    var envuelto = function () {
      if (curando && !noCortable) cortar('Te pegaron: curacion cortada');
      return original.apply(this, arguments);
    };
    envuelto.__mcBotiquin = true;
    W.hurt = envuelto;
    return true;
  }

  /* ---------- botiquines y hierbas en el paisaje ---------- */
  var puestos = [];   /* {tipo, g, x, y, z} */

  function mallaKit() {
    var g = new THREE.Group();
    var blanco = new THREE.MeshLambertMaterial({ color: 0xf4f4f4 });
    var rojo = new THREE.MeshLambertMaterial({ color: 0xd21f1f });
    var caja = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.42), blanco);
    caja.position.y = 0.19;
    g.add(caja);
    var c1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.44), rojo);
    c1.position.set(0, 0.19, 0);
    g.add(c1);
    var c2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.44), rojo);
    c2.position.set(0, 0.19, 0);
    g.add(c2);
    return g;
  }
  function mallaYerba() {
    var g = new THREE.Group();
    var tallo = new THREE.MeshLambertMaterial({ color: 0x3f7a2a });
    var hoja = new THREE.MeshLambertMaterial({ color: 0x63b842 });
    var t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), tallo);
    t.position.y = 0.17; g.add(t);
    for (var i = 0; i < 3; i++) {
      var h = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.12), hoja);
      h.position.set(0, 0.18 + i * 0.08, 0);
      h.rotation.y = i * 1.05;
      h.rotation.z = 0.35;
      g.add(h);
    }
    return g;
  }

  function mallaManzana() {
    var g = new THREE.Group();
    var rojo = new THREE.MeshLambertMaterial({ color: 0xc0392b });
    var cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), rojo);
    cuerpo.position.y = 0.17; g.add(cuerpo);
    var palo = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.04), new THREE.MeshLambertMaterial({ color: 0x6b4a2a }));
    palo.position.y = 0.4; g.add(palo);
    var hoja = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.1), new THREE.MeshLambertMaterial({ color: 0x3f8f2a }));
    hoja.position.set(0.07, 0.4, 0); hoja.rotation.z = 0.4; g.add(hoja);
    return g;
  }

  function soltarManzana(x, y, z) {
    var es = escena(); if (!es || !window.THREE) return;
    var g = mallaManzana();
    g.position.set(x + 0.5, y + 0.3, z + 0.5);
    es.add(g);
    puestos.push({ tipo: 'manzana', g: g, x: x + 0.5, y: y + 0.3, z: z + 0.5, vy: 0, cae: true });
  }

  /* la manzana cae hasta el suelo y ahí se queda hasta que pasas por encima */
  function caer() {
    var W = w(); if (!W) return;
    for (var i = 0; i < puestos.length; i++) {
      var p = puestos[i];
      if (!p.cae) continue;
      var bajo = W.get(Math.floor(p.x), Math.floor(p.y - 0.02), Math.floor(p.z));
      if (bajo && bajo !== 11) {
        p.cae = false;
        p.y = Math.floor(p.y - 0.02) + 1;
        p.g.position.y = p.y;
        continue;
      }
      p.vy -= 0.9;
      if (p.vy < -6) p.vy = -6;
      p.y += p.vy * 0.1;
      p.g.position.y = p.y;
      if (p.y < 2) { try { p.g.parent && p.g.parent.remove(p.g); } catch (e) {} puestos.splice(i, 1); i--; }
    }
  }

  function superficie(x, z) {
    var W = w(); if (!W) return null;
    for (var y = 46; y > 2; y--) {
      var b = W.get(x, y, z);
      if (b && b !== 11 && b !== 0) {          /* 11 = agua */
        if (W.get(x, y + 1, z) === 0 && W.get(x, y + 2, z) === 0) return y + 1;
        return null;
      }
    }
    return null;
  }

  function cuantosTipo(tipo) { var n = 0; for (var i = 0; i < puestos.length; i++) if (puestos[i].tipo === tipo) n++; return n; }

  function poner(tipo) {
    var W = w(), m = me(), es = escena();
    if (!W || !m || !es || !window.THREE) return false;
    var ang = Math.random() * 6.283, dist = 10 + Math.random() * (RADIO_APARICION - 10);
    var x = Math.floor(m.x + Math.cos(ang) * dist), z = Math.floor(m.z + Math.sin(ang) * dist);
    var y = superficie(x, z);
    if (y === null) return false;
    var g = tipo === 'kit' ? mallaKit() : mallaYerba();
    g.position.set(x + 0.5, y, z + 0.5);
    es.add(g);
    puestos.push({ tipo: tipo, g: g, x: x + 0.5, y: y, z: z + 0.5 });
    return true;
  }

  /* 15 dic 2026 - Sam: en la pista de karts no va ni un botiquin ni una hierba.
     La comprobacion de arriba solo acierta cuando el mundo viene en la
     direccion; en el juego normal el mundo se elige en el lobby y aqui todavia
     no existe window.__w, asi que la medida en la pagina viva daba
     __mcBotiquinKart = false y los objetos salian igual. Ahora se comprueba en
     cada pasada, cuando el mundo ya se sabe, y si es de kart se retira lo que
     hubiera puesto. En los demas mundos no cambia nada. */
  function esMundoKart() {
    var ww = '';
    try { ww = (window.__w && window.__w.WORLD) || ''; } catch (e) {}
    if (!ww) { try { ww = localStorage.getItem('mc_world') || ''; } catch (e) {} }
    if (!ww) { try { ww = new URLSearchParams(location.search).get('w') || ''; } catch (e) {} }
    return /^mario[0-9]?$/.test(ww);
  }
  function retirarTodo() {
    for (var i = 0; i < puestos.length; i++) { try { puestos[i].g.parent && puestos[i].g.parent.remove(puestos[i].g); } catch (e) {} }
    puestos.length = 0;
  }
  function repartir() {
    if (esMundoKart()) {
      window.__mcBotiquinKart = true;
      if (puestos.length) retirarTodo();
      return;
    }
    window.__mcBotiquinKart = false;
    var m = me(); if (!m) return;
    var intentos = 0;
    while (cuantosTipo('kit') < KITS_CERCA && intentos++ < 8) poner('kit');
    intentos = 0;
    while (cuantosTipo('yerba') < YERBAS_CERCA && intentos++ < 10) poner('yerba');
  }

  function recoger() {
    var m = me(), W = w();
    if (!m || !W) return;
    for (var i = puestos.length - 1; i >= 0; i--) {
      var p = puestos[i];
      var d = Math.hypot(p.x - m.x, p.z - m.z);
      if (d > 42) { try { p.g.parent && p.g.parent.remove(p.g); } catch (e) {} puestos.splice(i, 1); continue; }
      if (d < 1.3 && Math.abs(p.y - m.y) < 2.2 && !p.cae) {
        var idP = p.tipo === 'kit' ? ID_KIT : (p.tipo === 'manzana' ? ID_MANZANA : ID_YERBA);
        try { W.addInv(idP, 1); } catch (e) {}
        try { p.g.parent && p.g.parent.remove(p.g); } catch (e) {}
        puestos.splice(i, 1);
        aviso(p.tipo === 'kit' ? 'Botiquín recogido' : (p.tipo === 'manzana' ? 'Manzana recogida' : 'Hierba recogida'), '#bff5c0');
      }
    }
  }

  /* los objetos giran despacio para que se vean */
  function girar() {
    for (var i = 0; i < puestos.length; i++) {
      try { puestos[i].g.rotation.y += 0.02; } catch (e) {}
    }
  }

  /* ---------- manzanas dentro de los cofres (como Minecraft) ---------- */
  var COMESTIBLES = [ID_MANZANA, ID_DORADA, ID_POCION, ID_ESCAMA, ID_KIT, ID_YERBA];
  function claveCofre(x, y, z) { return x + ',' + y + ',' + z; }
  function sembrarCofre(x, y, z) {
    var W = w(); if (!W || !W.chests || typeof W.chests.get !== 'function') return;
    var k = claveCofre(x, y, z);
    var arr = W.chests.get(k);
    if (!arr) { arr = new Array(9).fill(0); W.chests.set(k, arr); }
    for (var i = 0; i < 9; i++) if (arr[i] === ID_MANZANA) return;
    var libres = [];
    for (var j = 0; j < 9; j++) if (!arr[j]) libres.push(j);
    if (!libres.length) return;
    var n = 1 + (Math.random() < 0.35 ? 1 : 0);
    for (var q = 0; q < n && q < libres.length; q++) arr[libres[q]] = ID_MANZANA;
  }
  function clicCofre() {
    var W = w(), m = me();
    if (!W || !m || !m.hot) return;
    var s = m.slot, id = m.hot[s];
    if (COMESTIBLES.indexOf(id) < 0) return;
    m.hot[s] = 0;
    m.inv[id] = (m.inv[id] || 0) + 1;
    try { W.refreshBar(); } catch (e) {}
    try { if (W.drawHearts) W.drawHearts(); } catch (e) {}
    aviso('Guardado en la mochila: ' + ((W.TYPES[id] || {}).n || id), '#cfe9ff');
  }
  function engancharCofres() {
    var W = w(); if (!W || typeof W.openChest !== 'function' || W.openChest.__mcBotiquin) return false;
    var original = W.openChest;
    var envuelto = function (x, y, z) {
      try { sembrarCofre(x, y, z); } catch (e) {}
      var r = original.apply(this, arguments);
      try {
        var g = document.getElementById('chgrid');
        if (g && !g.__mcBotiquin) { g.__mcBotiquin = true; g.addEventListener('click', clicCofre); }
      } catch (e) {}
      return r;
    };
    envuelto.__mcBotiquin = true;
    W.openChest = envuelto;
    return true;
  }

  /* ---------- fabricar: ahora SOLO en la mesa de recetas ----------
     La fabricación automática se quitó (Sam: «quita lo automático»).
     Las recetas viven en bloques-extra.js (pestaña Recetas):
       oro + manzana -> manzana dorada
       escama + 2 hierbas -> poción
     Aquí solo quedan los EFECTOS: comer la dorada y beber la poción. */

  /* ---------- manzanas al romper hojas: caen al mundo ---------- */
  var HOJAS_BLOQUE = 6;
  function engancharRomper() {
    if (window.__mcRomperHojas) return true;
    window.__mcRomperHojas = true;
    addEventListener('mc:romper', function (ev) {
      var d = ev && ev.detail;
      if (!d || d.b !== HOJAS_BLOQUE) return;
      if (Math.random() < PROB_MANZANA) {
        soltarManzana(d.x, d.y, d.z);
        aviso('Cayo una manzana', '#ffb3b3');
      }
    });
    return true;
  }

  /* ---------- escama solo cuando el dragón muere de verdad ---------- */
  function engancharMuerte() {
    if (window.__mcMuerteDragon) return true;
    window.__mcMuerteDragon = true;
    addEventListener('mc:mobmuere', function (ev) {
      var d = ev && ev.detail;
      if (!d || d.kind !== 'dragon') return;
      if (!(d.hp <= 0)) return;      /* se fue volando o desapareció: no suelta nada */
      try { w().addInv(ID_ESCAMA, 1); } catch (e) {}
      aviso('El dragón soltó una escama', '#9be7a4');
    });
    return true;
  }

  var listo = false;
  function arrancar() {
    var W = w();
    if (!W || !W.me || !escena()) return false;
    registrarTipos();
    engancharDano();
    engancharCofres();
    engancharRomper();
    engancharMuerte();
    repartir();
    listo = true;
    return true;
  }

  /* medicion: cuantos objetos hay puestos ahora mismo, en cualquier mundo */
  window.__mcBotiquinPuestos = function () { return puestos.length; };

  var intentos = 0;
  (function esperar() {
    if (arrancar()) return;
    if (++intentos < 600) setTimeout(esperar, 300);
  })();

  setInterval(function () {
    if (!listo) { arrancar(); return; }
    engancharDano();
    engancharCofres();
    repartir();
    recoger();
    girar();
    caer();
  }, 700);
})();
