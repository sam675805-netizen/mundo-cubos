/* capa-comun.js — pieza compartida por todos los mundos.
   1. Suelo del manto con la textura del atlas + niebla/horizonte arreglados.
   2. Pantalla completa al tocar Jugar y bloqueo de orientacion en Android.
   3. Selector de capa de control: ?ctrl=lib (libreria) y ?ctrl=propio (la nuestra).
   4. Botones movibles por el jugador, guardados por mundo en el telefono.
   5. Postura compartida por MQTT (los demas ven si estas de pie, agachado o acostado). */
(function () {
  'use strict';
  if (window.__mcComun) return;
  var C = { version: 2, ultimo: 'arrancando', suelo: 0, ctrl: '', botones: 0, postura: 'local' };
  window.__mcComun = C;

  var params = new URLSearchParams(location.search);
  var MUNDO = (params.get('w') || localStorage.getItem('mc_world') || 'principal').toLowerCase();
  var CTRL = (params.get('ctrl') || localStorage.getItem('mc_ctrl') || 'propio').toLowerCase();
  if (CTRL !== 'lib') CTRL = 'propio';
  C.ctrl = CTRL;
  C.mundo = MUNDO;

  function $(id) { return document.getElementById(id); }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ============ 1. SUELO CON LA TEXTURA DEL ATLAS Y HORIZONTE ============ */
  var CIELO = 0x9ec8ea;
  var TESELA = 1.5; /* metros por tesela: un bloque de Minecraft */
  var TEJAS = { pasto: [0, 0], tierra: [3, 3], arena: [1, 1] };

  function texturaAtlas() {
    var A = window.__samAvatar;
    if (!A || !A.escena) return null;
    var hallada = null;
    A.escena.traverse(function (o) {
      if (hallada || !o.material) return;
      var m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (m && m.map && m.map.image && m.map.image.width > 8) hallada = m.map;
    });
    return hallada;
  }

  /* recorta una tesela del atlas en un lienzo propio, para que cada manto tenga
     un solo material y no el atlas entero repetido */
  function tesela(atlas, cual) {
    if (!atlas || !atlas.image) return null;
    var img = atlas.image;
    var lado = Math.floor(Math.min(img.width, img.height) / 6) || 64;
    var t = TEJAS[cual] || TEJAS.pasto;
    var c = document.createElement('canvas');
    c.width = lado; c.height = lado;
    var g = c.getContext('2d');
    try { g.drawImage(img, t[0] * lado, t[1] * lado, lado, lado, 0, 0, lado, lado); } catch (e) { return null; }
    var tex = new window.THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = window.THREE.RepeatWrapping;
    tex.magFilter = window.THREE.NearestFilter;
    tex.minFilter = window.THREE.NearestFilter;
    tex.needsUpdate = true;
    return tex;
  }

  /* altura del terreno solido en una columna, para saber que malla es suelo de verdad */
  function terrenoEn(x, z) {
    var w = window.__w;
    if (!w || typeof w.get !== 'function') return null;
    var sy = w.SY || 48, cx = Math.round(x), cz = Math.round(z);
    for (var y = sy - 1; y >= 0; y--) {
      var t = w.get(cx, y, cz);
      if (t === 1 || t === 2 || t === 3 || t === 12 || t === 13) return y;
    }
    return null;
  }

  /* Colores de suelo de verdad. 0x35507a estaba aqui y es el color del pantalon del
     muñeco del jugador (buildMeModel: pantsC '#35507a'): por eso se le escondian las
     piernas. Fuera de la lista. */
  var COLORES_SUELO = [0x308cce, 0x3d6fb0];
  function esColorSuelo(hex) { return COLORES_SUELO.indexOf(hex) >= 0; }

  /* Nada que cuelgue del muñeco del jugador se esconde nunca. */
  function esDelMuneco(o) {
    try {
      var p = o;
      for (var k = 0; k < 8 && p; k++) {
        var u = p.userData;
        if (u && u.headG && u.legL) return true;
        p = p.parent;
      }
    } catch (e) {}
    return false;
  }

  /* Lo que se esconde (losa flotante o placa duplicada) se apunta, y se vuelve a mirar
     cada poco: si la condicion deja de cumplirse, se muestra otra vez. Nada escondido
     para siempre. */
  var OCULTAS = [];
  function ocultarSuelo(o, tipo) {
    if (!o.visible) return;
    o.visible = false;
    OCULTAS.push({ o: o, tipo: tipo });
  }
  function revisarOcultas() {
    if (!OCULTAS.length) return;
    if (!window.__samAvatar || !window.__samAvatar.escena || !window.THREE) return;
    for (var i = OCULTAS.length - 1; i >= 0; i--) {
      var it = OCULTAS[i], o = it.o;
      if (!o || !o.parent) { OCULTAS.splice(i, 1); continue; }
      if (esDelMuneco(o)) { o.visible = true; OCULTAS.splice(i, 1); continue; }
      var debe = true;
      try {
        var m = o.material;
        var hex = (m && !Array.isArray(m) && m.color) ? m.color.getHex() : -1;
        if (it.tipo === 'placa') debe = esColorSuelo(hex);
        else {
          o.updateWorldMatrix(true, false);
          var b = new window.THREE.Box3().setFromObject(o);
          var cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
          var terr = terrenoEn(cx, cz);
          debe = (terr !== null && b.min.y > terr + 1.6);
        }
      } catch (e) { debe = true; }
      o.visible = debe;
      if (!debe) OCULTAS.splice(i, 1);
    }
  }

  function arreglarSuelo() {
    var A = window.__samAvatar;
    if (!A || !A.escena || !window.THREE) return false;
    var esc = A.escena;
    var atlas = texturaAtlas();
    var tp = tesela(atlas, 'pasto'), tt = tesela(atlas, 'tierra'), ta = tesela(atlas, 'arena');
    if (!tp) return false;
    var tocadas = 0;
    esc.traverse(function (o) {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes) return;
      if (esDelMuneco(o)) return;
      var pos = o.geometry.attributes.position;
      if (!pos) return;
      var n = pos.count;
      if (n !== 24 && n !== 4) return;
      var m = o.material;
      if (!m || Array.isArray(m)) return;
      var hex = m.color ? m.color.getHex() : -1;
      if (!esColorSuelo(hex)) return;
      if (n === 4) { ocultarSuelo(o, 'placa'); tocadas++; return; }
      if (o.__mcSuelo) return;

      /* Solo se texturiza y se deja ver el manto que hace de suelo: lo que esta por
         encima del terreno (losas flotando) no se pinta, se oculta. */
      try {
        o.updateWorldMatrix(true, false);
        var cajaMundo = new window.THREE.Box3().setFromObject(o);
        var cx = (cajaMundo.min.x + cajaMundo.max.x) / 2, cz = (cajaMundo.min.z + cajaMundo.max.z) / 2;
        var terr = terrenoEn(cx, cz);
        if (terr !== null && cajaMundo.min.y > terr + 1.6) { ocultarSuelo(o, 'losa'); tocadas++; return; }
        if (terr !== null && cajaMundo.max.y < terr - 2.5) { return; }
      } catch (e) {}

      o.geometry.computeBoundingBox();
      var caja = o.geometry.boundingBox;
      var ancho = Math.max(1, caja.max.x - caja.min.x);
      var fondo = Math.max(1, caja.max.z - caja.min.z);
      var alto = Math.max(0.5, caja.max.y - caja.min.y);

      function mat(tex, rx, ry) {
        var t = tex.clone();
        t.needsUpdate = true;
        t.wrapS = t.wrapT = window.THREE.RepeatWrapping;
        t.magFilter = window.THREE.NearestFilter;
        t.minFilter = window.THREE.NearestFilter;
        t.repeat.set(Math.max(1, rx), Math.max(1, ry));
        return new window.THREE.MeshLambertMaterial({ map: t });
      }
      var cara = mat(tt, ancho / TESELA, alto / TESELA);
      var arriba = mat(tp, ancho / TESELA, fondo / TESELA);
      var lista = [cara, cara, arriba, cara, cara, cara];
      if (o.geometry.groups && o.geometry.groups.length === 6) o.material = lista;
      else o.material = arriba;
      o.__mcSuelo = true;
      tocadas++;
    });
    niebla();
    C.suelo = tocadas;
    C.ultimo = 'suelo ' + tocadas;
    return tocadas > 0;
  }

  /* la niebla la reescribe ambiente.js cada frame: se vuelve a poner cada 400 ms */
  function niebla() {
    var A = window.__samAvatar;
    if (!A || !A.escena) return;
    var esc = A.escena;
    if (A.renderer && !A.renderer.__mcFogHook) {
      A.renderer.__mcFogHook = true;
      var orig = A.renderer.render;
      A.renderer.render = function (e, c) { try { nieblaDirecta(); } catch (x) {} return orig.call(A.renderer, e, c); };
    }
    try {
      if (esc.fog) { esc.fog.color.setHex(CIELO); esc.fog.near = 90; esc.fog.far = 260; }
      if (esc.background && esc.background.setHex) esc.background.setHex(CIELO);
    } catch (e) {}
  }

  function nieblaDirecta() {
    var A = window.__samAvatar;
    if (!A || !A.escena) return;
    try {
      if (A.escena.fog) { A.escena.fog.color.setHex(CIELO); A.escena.fog.near = 90; A.escena.fog.far = 260; }
      if (A.escena.background && A.escena.background.setHex) A.escena.background.setHex(CIELO);
    } catch (e) {}
  }

  /* ============ 2. PANTALLA COMPLETA Y HORIZONTAL ============ */
  function avisoGirar() {
    var d = $('mcGira');
    if (d) return d;
    d = document.createElement('div');
    d.id = 'mcGira';
    /* Sam (11 dic): el cartel NUNCA atrapa toques. El fondo no recibe eventos y el unico
       elemento que los recibe es el boton de seguir jugando, asi que el pad sigue vivo
       aunque el cartel aparezca. */
    d.style.cssText = 'position:fixed;inset:0;z-index:99998;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;background:#10161ddd;color:#fff;font:800 20px system-ui,sans-serif;text-align:center;padding:24px;pointer-events:none';
    var icono = document.createElement('div');
    icono.style.cssText = 'font-size:52px';
    icono.textContent = '\ud83d\udcf1\u21bb';
    var texto = document.createElement('div');
    texto.textContent = 'Se ve mejor en horizontal';
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Seguir jugando';
    b.style.cssText = 'pointer-events:auto;margin-top:6px;padding:12px 18px;border:0;border-radius:12px;background:#3a9a3a;color:#fff;font:800 16px system-ui,sans-serif;touch-action:manipulation';
    b.addEventListener('click', function (e) {
      try { e.preventDefault(); e.stopPropagation(); } catch (err) {}
      window.__giraNoMostrar = true;
      d.style.display = 'none';
    });
    d.appendChild(icono); d.appendChild(texto); d.appendChild(b);
    document.body.appendChild(d);
    return d;
  }

  function revisarOrientacion() {
    var d = avisoGirar();
    var vv = window.visualViewport;
    var w = Math.round(vv && vv.width ? vv.width : window.innerWidth);
    var h = Math.round(vv && vv.height ? vv.height : window.innerHeight);
    /* Sam (11 dic): el juego se juega en vertical. El cartel solo sale si de verdad no
       cabe (pantalla muy estrecha), nunca por estar en vertical, y nunca exige pantalla
       completa. Si el jugador lo quita, no vuelve en toda la sesion. */
    var estrecho = Math.min(w, h) < 300;
    var vertical = h > w;
    d.style.display = (vertical && estrecho && !window.__giraNoMostrar) ? 'flex' : 'none';
  }

  function pantallaCompleta() {
    var b = $('nmGo');
    if (!b || b.__mcFs) return;
    b.__mcFs = true;
    b.addEventListener('click', function () {
      try {
        var el = document.documentElement;
        var p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : (el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : null);
        /* 11 dic 21:30 · vuelve el bloqueo de orientacion de la v3, tal cual estaba. El
           commit d026322 (11 dic 20:00) lo quito al reescribir este archivo para el cartel
           y desde entonces el juego se queda en vertical. Sam: «Nunca debe entrar un juego
           en vertical, siempre en horizontal» (11 dic 21:21). El bloqueo se pide DENTRO del
           toque (gesto valido) y despues de que la pantalla completa este concedida. */
        var bloquear = function () {
          try {
            if (screen.orientation && screen.orientation.lock) {
              var r = screen.orientation.lock('landscape');
              if (r && r.catch) r.catch(function () {});
            }
          } catch (e) {}
          setTimeout(revisarOrientacion, 300);
        };
        if (p && p.then) p.then(bloquear).catch(bloquear); else bloquear();
      } catch (e) {}
    }, true);
    /* 11 dic 21:35 · lo unico que se anade al bloqueo de la v3: soltarlo al salir de
       pantalla completa. Sin esto el lock no se liberaba nunca (la v3 no llamaba a
       screen.orientation.unlock() en ningun sitio) y el telefono se quedaba pegado en
       horizontal. Salir del mundo no hace falta: cambiar de mundo recarga la pagina y el
       bloqueo se va con el documento. */
    var soltarBloqueo = function () {
      try {
        if (document.fullscreenElement || document.webkitFullscreenElement) return;
        if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
      } catch (e) {}
      setTimeout(revisarOrientacion, 300);
    };
    document.addEventListener('fullscreenchange', soltarBloqueo);
    document.addEventListener('webkitfullscreenchange', soltarBloqueo);
    addEventListener('resize', revisarOrientacion);
    addEventListener('orientationchange', function () { setTimeout(revisarOrientacion, 150); setTimeout(revisarOrientacion, 600); });
    try {
      if (window.visualViewport) {
        visualViewport.addEventListener('resize', revisarOrientacion);
        visualViewport.addEventListener('scroll', revisarOrientacion);
      }
    } catch (e) {}
    setInterval(revisarOrientacion, 400);
  }

  /* ============ 3. CAPA DE CONTROL: LIBRERIA O PROPIA ============ */
  function stickFalso() { return $('stick'); }

  function toque(tipo, x, y, id) {
    var s = stickFalso();
    if (!s) return;
    try {
      var t = new Touch({ identifier: id || 9001, target: s, clientX: x, clientY: y, pageX: x, pageY: y });
      s.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, changedTouches: [t], touches: tipo === 'touchend' ? [] : [t], targetTouches: tipo === 'touchend' ? [] : [t] }));
    } catch (e) {}
  }

  function montarCapaLib() {
    if ($('mcLibPad')) return;
    var pad = document.createElement('div');
    pad.id = 'mcLibPad';
    pad.style.cssText = 'position:fixed;left:14px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 46px);width:140px;height:140px;border-radius:50%;background:#0005;border:3px solid #ffffffaa;z-index:8;touch-action:none;display:none';
    var perilla = document.createElement('div');
    perilla.style.cssText = 'position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:#fff8;border:3px solid #fff;pointer-events:none';
    pad.appendChild(perilla);
    document.body.appendChild(pad);

    var activo = false, id = 9001;
    function centro() { var r = pad.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    function mover(x, y) {
      var c = centro(), dx = x - c.x, dy = y - c.y, r = Math.hypot(dx, dy), m = 56;
      if (r > m) { dx *= m / r; dy *= m / r; }
      perilla.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      var s = stickFalso();
      if (!s) return;
      var sr = s.getBoundingClientRect();
      toque('touchmove', sr.left + sr.width / 2 + dx, sr.top + sr.height / 2 + dy, id);
    }
    pad.addEventListener('touchstart', function (e) {
      e.preventDefault();
      activo = true;
      var t = e.changedTouches[0];
      var s = stickFalso();
      if (s) { var sr = s.getBoundingClientRect(); toque('touchstart', sr.left + sr.width / 2, sr.top + sr.height / 2, id); }
      mover(t.clientX, t.clientY);
    }, { passive: false });
    pad.addEventListener('touchmove', function (e) {
      if (!activo) return;
      e.preventDefault();
      var t = e.changedTouches[0];
      mover(t.clientX, t.clientY);
    }, { passive: false });
    function soltar(e) {
      if (!activo) return;
      activo = false;
      perilla.style.transform = 'translate(0,0)';
      toque('touchend', 0, 0, id);
    }
    pad.addEventListener('touchend', soltar);
    pad.addEventListener('touchcancel', soltar);

    var salto = document.createElement('button');
    salto.id = 'mcLibSalto';
    salto.textContent = '⤒';
    salto.style.cssText = 'position:fixed;right:22px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 66px);width:86px;height:86px;border-radius:50%;border:3px solid #fff8;background:#0007;color:#fff;font:900 34px system-ui;z-index:8;touch-action:none;display:none';
    salto.addEventListener('touchstart', function (e) {
      e.preventDefault();
      var b = $('bJump');
      if (b) b.click();
    }, { passive: false });
    document.body.appendChild(salto);
    C.padLib = { pad: pad, salto: salto };
  }

  function aplicarCapa() {
    var propio = CTRL === 'propio';
    var ids = ['stick', 'bJump', 'bDown', 'bFly', 'bMic', 'bInv'];
    if (!propio) {
      montarCapaLib();
      if (C.padLib) {
        C.padLib.pad.style.display = 'block';
        C.padLib.salto.style.display = 'block';
      }
      ids.forEach(function (i) { var e = $(i); if (e && !e.__mcPropio) e.style.display = 'none'; });
    } else if (C.padLib) {
      C.padLib.pad.style.display = 'none';
      C.padLib.salto.style.display = 'none';
    }
    C.ultimo = 'ctrl ' + CTRL;
  }

  /* boton visible en el telefono: cambia entre control propio y libreria y muestra cual esta activo */
  function pintarCtrl(b) {
    if (!b) return;
    b.innerHTML = '<span style="font-size:7px;opacity:.75;line-height:1">CONTROL</span>' +
      '<span style="font-size:10px;line-height:1.15">' + (CTRL === 'lib' ? 'librería' : 'propio') + '</span>';
    b.setAttribute('aria-label', 'Capa de control: ' + (CTRL === 'lib' ? 'librería' : 'propio'));
    b.style.background = CTRL === 'lib' ? '#6a3f8f' : '#2b4d7a';
  }

  function selectorCtrl() {
    if ($('mcCtrl')) return;
    var b = document.createElement('button');
    b.id = 'mcCtrl';
    b.style.cssText = 'position:fixed;right:8px;top:84px;width:78px;height:38px;border-radius:12px;border:3px solid #373737;background:#2b4d7a;color:#fff;font:800 9px system-ui,sans-serif;z-index:45;touch-action:manipulation;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0 3px;line-height:1.05;box-sizing:border-box';
    pintarCtrl(b);
    b.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      CTRL = CTRL === 'lib' ? 'propio' : 'lib';
      guardar('mc_ctrl', CTRL);
      pintarCtrl(b);
      var ids = ['stick', 'bJump', 'bDown', 'bFly', 'bMic', 'bInv'];
      ids.forEach(function (i) { var el = $(i); if (el) el.style.display = (CTRL === 'lib') ? 'none' : (i === 'stick' ? 'block' : 'flex'); });
      aplicarCapa();
    });
    document.body.appendChild(b);
  }

  /* ============ 4. BOTONES MOVIBLES, GUARDADOS POR MUNDO ============ */
  var CLAVE = 'mc_btnpos_' + MUNDO;
  function leerPos() {
    try { return JSON.parse(leer(CLAVE) || '{}') || {}; } catch (e) { return {}; }
  }
  function guardarPos(p) { guardar(CLAVE, JSON.stringify(p)); }

  function aplicarPos() {
    var p = leerPos(), n = 0;
    Object.keys(p).forEach(function (id) {
      var e = $(id);
      if (!e) return;
      e.style.left = p[id].x + 'px';
      e.style.top = p[id].y + 'px';
      e.style.right = 'auto';
      e.style.bottom = 'auto';
      n++;
    });
    C.botones = n;
  }

  function hacerMovibles() {
    var lista = Array.prototype.slice.call(document.querySelectorAll('.pbtn, #bPos, #bTex, #recBtn, #bMenu, #bChat'));
    lista.forEach(function (e) {
      if (!e || e.__mcMov) return;
      e.__mcMov = true;
      var t0 = 0, moviendo = false, ox = 0, oy = 0, timer = null;
      e.addEventListener('touchstart', function (ev) {
        var t = ev.touches[0];
        if (!t) return;
        t0 = performance.now();
        timer = setTimeout(function () {
          moviendo = true;
          var r = e.getBoundingClientRect();
          ox = t.clientX - r.left;
          oy = t.clientY - r.top;
          e.style.transition = 'none';
          e.style.opacity = '0.85';
        }, 520);
      }, { passive: true });
      e.addEventListener('touchmove', function (ev) {
        if (!moviendo) return;
        var t = ev.touches[0];
        if (!t) return;
        ev.preventDefault();
        var x = t.clientX - ox, y = t.clientY - oy;
        e.style.left = x + 'px';
        e.style.top = y + 'px';
        e.style.right = 'auto';
        e.style.bottom = 'auto';
      }, { passive: false });
      function fin() {
        if (timer) { clearTimeout(timer); timer = null; }
        if (!moviendo) return;
        moviendo = false;
        e.style.opacity = '';
        var r = e.getBoundingClientRect();
        var p = leerPos();
        p[e.id] = { x: Math.round(r.left), y: Math.round(r.top) };
        guardarPos(p);
        C.botones = Object.keys(p).length;
      }
      e.addEventListener('touchend', fin);
      e.addEventListener('touchcancel', fin);
    });
    aplicarPos();
  }

  /* ============ 5. POSTURA COMPARTIDA POR MQTT ============ */
  function posturaRed() {
    if (typeof mqtt === 'undefined') { C.postura = 'sin mqtt'; return; }
    var PFX = 'mundocubos-sam675805-v3';
    var yo = null;
    try { yo = window.__w && window.__w.me ? window.__w.me : null; } catch (e) {}
    if (!yo) { setTimeout(posturaRed, 1200); return; }
    var cli;
    try {
      cli = mqtt.connect('wss://broker.hivemq.com:8884/mqtt', { clientId: 'mcps_' + yo.id + '_' + Math.random().toString(36).slice(2, 6), clean: true, connectTimeout: 8000, reconnectPeriod: 3000 });
    } catch (e) { C.postura = 'sin conexion'; return; }
    C.postura = 'conectando';
    cli.on('connect', function () {
      C.postura = 'en linea';
      try { cli.subscribe(PFX + '/ps/+', { qos: 0 }); } catch (e) {}
    });
    cli.on('message', function (tema, cuerpo) {
      var trozos = tema.split('/');
      if (trozos[0] !== 'mundocubos-sam675805-v3' || trozos[1] !== 'ps') return;
      var quien = trozos[2];
      var p = parseInt(cuerpo.toString(), 10);
      if (isNaN(p)) return;
      try {
        var peers = window.__w && window.__w.peers;
        if (!peers) return;
        var par = peers.get ? peers.get(quien) : null;
        if (!par || !par.group) return;
        var obj = par.group;
        if (p === 2) { obj.rotation.x = Math.PI / 2; obj.position.y = par.y + 0.35; }
        else if (p === 1) { obj.rotation.x = 0; obj.position.y = par.y - 0.35; }
        else { obj.rotation.x = 0; obj.position.y = par.y; }
      } catch (e) {}
    });
    cli.on('error', function () { C.postura = 'error'; });
    setInterval(function () {
      try {
        var p = window.__postura ? window.__postura.get() : 0;
        cli.publish(PFX + '/ps/' + yo.id, String(p), { qos: 0, retain: true });
      } catch (e) {}
    }, 1500);
    addEventListener('pagehide', function () { try { cli.end(true); } catch (e) {} });
  }

  /* ============ ARRANQUE ============ */
  function arrancar() {
    var vueltas = 0;
    var iv = setInterval(function () {
      vueltas++;
      var listo = window.__samAvatar && window.__samAvatar.escena;
      if (listo) {
        if (!C.sueloOk && arreglarSuelo()) C.sueloOk = true;
      }
      if (vueltas > 40) { clearInterval(iv); }
    }, 700);
    pantallaCompleta();
    selectorCtrl();
    aplicarCapa();
    hacerMovibles();
    setInterval(revisarOcultas, 800);
    setTimeout(posturaRed, 2500);
    setInterval(niebla, 400);
    revisarOrientacion();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();

  C.rehacer = function () { arreglarSuelo(); aplicarCapa(); hacerMovibles(); };
})();
