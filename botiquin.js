/* botiquin.js — 13 dic 2026
   ------------------------------------------------------------------------
   Sam: la curación como en Free Fire y Minecraft a la vez.
     · Botiquines repartidos por el paisaje que se recogen al pasar (Free Fire).
     · Hierbas y hongos que se recogen del mundo y curan poco al instante.
     · El botiquín se aplica en 4 segundos; si te pegan, se corta y no cura.
     · La piedra ya no cura.

   Este archivo NO toca el motor: usa lo que el juego ya expone en window.__w
   (me, get, addInv, refreshBar, drawHearts, hurt) y pone sus propias mallas en
   la escena. El botón CURAR del pad pregunta aquí con window.__mcCurar.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcBotiquin) return;
  window.__mcBotiquin = true;

  var ID_KIT = 90, ID_YERBA = 91;
  var CURA_KIT = 8, CURA_YERBA = 2, SEGUNDOS_KIT = 4, PAUSA_YERBA = 1000;
  var KITS_CERCA = 3, YERBAS_CERCA = 8, RADIO_APARICION = 34;

  var svgKit = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" fill="#f2f2f2"/><rect x="1" y="4" width="14" height="9" fill="#f7f7f7" stroke="#9a9a9a"/><rect x="6.5" y="5.6" width="3" height="6.4" fill="#d21f1f"/><rect x="4.6" y="7.5" width="6.8" height="2.6" fill="#d21f1f"/></svg>');
  var svgYerba = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" fill="#0000"/><path d="M8 15V7" stroke="#3f7a2a" stroke-width="1.6"/><path d="M8 8C8 4 5 2 2 2c0 4 3 6 6 6z" fill="#4f9c33"/><path d="M8 9c0-3 3-5 6-5 0 3-3 5-6 5z" fill="#63b842"/></svg>');

  function w() { try { return window.__w; } catch (e) { return null; } }
  function me() { var W = w(); return W && W.me ? W.me : null; }
  function escena() { try { var W = w(); return W && W.camera && W.camera.parent ? W.camera.parent : null; } catch (e) { return null; } }

  /* ---------- objetos nuevos en la mochila ---------- */
  function registrarTipos() {
    var W = w(); if (!W || !W.TYPES) return false;
    if (!W.TYPES[ID_KIT]) W.TYPES[ID_KIT] = { n: 'Botiquin', icono: svgKit };
    if (!W.TYPES[ID_YERBA]) W.TYPES[ID_YERBA] = { n: 'Hierba medicinal', icono: svgYerba };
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
  var curando = false, t0 = 0, temporizador = null, ultimaYerba = 0;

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
    curando = false;
    clearInterval(temporizador); temporizador = null;
    ocultarBarra();
    aviso(motivo || 'Curacion cortada', '#ff9b9b');
  }

  function empezarKit() {
    var m = me(); if (!m || curando) return false;
    if ((m.hp || 0) >= (m.hpMax || 20)) { aviso('Vida al maximo (' + m.hp + '/' + (m.hpMax || 20) + ')'); return true; }
    if (!gastar(ID_KIT, 1)) return false;
    curando = true; t0 = performance.now();
    aviso('Aplicando botiquin...', '#bfe9c6');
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

  /* el botón CURAR del pad entra por aquí */
  window.__mcCurar = {
    curando: function () { return curando; },
    usar: function () {
      if (curando) { aviso('Ya te estas curando'); return true; }
      if (cuantos(ID_KIT) > 0) return empezarKit();
      if (cuantos(ID_YERBA) > 0) return comerYerba();
      aviso('No tienes botiquin ni hierbas', '#ffd9a0');
      return true;
    }
  };

  /* si te pegan, se corta */
  function engancharDano() {
    var W = w(); if (!W || typeof W.hurt !== 'function' || W.hurt.__mcBotiquin) return false;
    var original = W.hurt;
    var envuelto = function () {
      if (curando) cortar('Te pegaron: curacion cortada');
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

  function repartir() {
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
      if (d < 1.3 && Math.abs(p.y - m.y) < 2.2) {
        try { W.addInv(p.tipo === 'kit' ? ID_KIT : ID_YERBA, 1); } catch (e) {}
        try { p.g.parent && p.g.parent.remove(p.g); } catch (e) {}
        puestos.splice(i, 1);
        aviso(p.tipo === 'kit' ? 'Botiquin recogido' : 'Hierba recogida', '#bff5c0');
      }
    }
  }

  /* los objetos giran despacio para que se vean */
  function girar() {
    for (var i = 0; i < puestos.length; i++) {
      try { puestos[i].g.rotation.y += 0.02; } catch (e) {}
    }
  }

  var listo = false;
  function arrancar() {
    var W = w();
    if (!W || !W.me || !escena()) return false;
    registrarTipos();
    engancharDano();
    repartir();
    listo = true;
    return true;
  }

  var intentos = 0;
  (function esperar() {
    if (arrancar()) return;
    if (++intentos < 600) setTimeout(esperar, 300);
  })();

  setInterval(function () {
    if (!listo) { arrancar(); return; }
    engancharDano();
    repartir();
    recoger();
    girar();
  }, 700);
})();
