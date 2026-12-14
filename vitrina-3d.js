/* Mundo Cubos - VITRINA 3D DE TU PERSONAJE (lobby)
   ------------------------------------------------------------------
   La vitrina del editor dibuja siempre el muñeco de bloques, aunque el jugador
   tenga elegida la Rana. Esto pone un canvas chiquito encima de esa vitrina y
   muestra el personaje de verdad: el glb de biblioteca/models/av-*.glb que el
   jugador eligio en TU PERSONAJE.

   - Respira todo el tiempo y cada 3,2 s hace el saludo con el brazo derecho.
   - Cambia solo al elegir otro personaje (lee window.PERSONAJE).
   - Se para al cerrar el panel y vuelve al abrirlo.
   - Si el glb no carga, tarda o el personaje es "sam" (que no tiene glb), el
     canvas se queda escondido y se ve la vitrina de siempre, nunca un cuadro vacio.

   No toca lobby.js ni el index: se engancha solo por DOM.
   Se carga con una linea al final del body:
     <script src="vitrina-3d.js?v=1" defer></script>
*/
(function () {
  if (window.__vitrina3D) return;
  window.__vitrina3D = 1;

  var V = { cv: null, ren: null, esc: null, cam: null, grupo: null, id: '', cargando: '', listo: false, raf: 0, t0: 0, huesos: null, base: null, fallo: {} };

  function T3() { return window.THREE; }
  function ahora() { return performance.now(); }
  function pers() { try { return window.PERSONAJE || null; } catch (e) { return null; } }

  function elegido() {
    var P = pers();
    if (!P || !P.leer) return null;
    var cfg = P.leer();
    var lista = P.PERSONAJES || [];
    for (var i = 0; i < lista.length; i++) if (lista[i].id === cfg.personaje) return lista[i];
    return null;
  }

  function vitrina() { return document.getElementById('lbAvaCv'); }

  function crearCanvas(padre) {
    if (V.cv && V.cv.parentNode === padre) return V.cv;
    if (V.cv && V.cv.parentNode) V.cv.parentNode.removeChild(V.cv);
    try { if (getComputedStyle(padre).position === 'static') padre.style.position = 'relative'; } catch (e) {}
    var c = document.createElement('canvas');
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none;border-radius:10px;' +
      'background:linear-gradient(180deg,#33436b,#141d33)';
    padre.appendChild(c);
    V.cv = c;
    return c;
  }

  function montar(padre) {
    var T = T3();
    if (!T || !T.WebGLRenderer || V.ren) return !!V.ren;
    try {
      var c = crearCanvas(padre);
      V.ren = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true });
      V.ren.setClearColor(0x000000, 0);
      V.esc = new T.Scene();
      V.cam = new T.PerspectiveCamera(34, 1, 0.1, 40);
      V.cam.position.set(0, 0.98, 3.35);
      V.cam.lookAt(0, 0.97, 0);
      /* 14 dic - cara de frente = 1,00 (0,72 + 0,55 * 0,508 = 0,999) */
      var amb = new T.AmbientLight(0xffffff, 0.72); V.esc.add(amb);
      var dir = new T.DirectionalLight(0xffffff, 0.55); dir.position.set(0.6, 1.4, 0.9); V.esc.add(dir);
      var dir2 = new T.DirectionalLight(0xffffff, 0.18); dir2.position.set(-0.8, 0.6, -0.7); V.esc.add(dir2);
      return true;
    } catch (e) { V.ren = null; return false; }
  }

  function tamano(padre) {
    var w = padre.clientWidth, h = padre.clientHeight;
    if (!w || !h || !V.ren) return false;
    var d = Math.min(2, window.devicePixelRatio || 1);
    if (V.cv.width !== Math.round(w * d) || V.cv.height !== Math.round(h * d)) {
      V.cv.width = Math.round(w * d); V.cv.height = Math.round(h * d);
      V.ren.setPixelRatio(1);
      V.ren.setSize(w, h, false);
    }
    V.cam.aspect = w / h; V.cam.updateProjectionMatrix();
    return true;
  }

  function norm(n) {
    var s = String(n || '').toLowerCase();
    s = s.replace(/^[^:]*:/, '');
    var i = s.lastIndexOf('mixamorig');
    if (i >= 0) s = s.slice(i + 9);
    return s;
  }

  function cargar(url, id) {
    var T = T3();
    if (!T || !T.GLTFLoader || V.fallo[id]) return false;
    if (V.cargando === id) return true;
    V.cargando = id; V.listo = false;
    if (V.cv) V.cv.style.display = 'none';          // mientras carga, se ve la vitrina de siempre
    try {
      new T.GLTFLoader().load(url, function (gl) {
        try {
          if (V.grupo) { V.esc.remove(V.grupo); V.grupo = null; }
          var g = new T.Group();
          var m = gl.scene;
          m.updateMatrixWorld(true);
          var caja = new T.Box3().setFromObject(m);
          var alto = Math.max(0.001, caja.max.y - caja.min.y);
          m.scale.setScalar(1.55 / alto);
          m.updateMatrixWorld(true);
          var c2 = new T.Box3().setFromObject(m);
          m.position.y -= c2.min.y;
          m.traverse(function (q) { if (q.isMesh) { q.frustumCulled = false; q.castShadow = false; } });
          m.rotation.y = Math.PI;                  // el glb viene de espaldas a la camara
          g.add(m);
          V.esc.add(g);
          V.grupo = g;
          V.huesos = null;
          V.id = id;
          V.listo = true;
          if (V.cv) V.cv.style.display = 'block';
        } catch (e) { V.fallo[id] = 1; V.listo = false; }
      }, undefined, function () {
        V.fallo[id] = 1; V.listo = false;
        if (V.cv) V.cv.style.display = 'none';
      });
      return true;
    } catch (e) { V.fallo[id] = 1; V.cargando = ''; return false; }
  }

  function buscarHuesos() {
    if (V.huesos || !V.grupo) return V.huesos;
    var h = { arm: null, fore: null, larm: null, lfore: null };
    V.grupo.traverse(function (q) {
      if (!q.isBone) return;
      var k = norm(q.name);
      if (k === 'rightarm' && !h.arm) h.arm = q;
      if (k === 'rightforearm' && !h.fore) h.fore = q;
      if (k === 'leftarm' && !h.larm) h.larm = q;
      if (k === 'leftforearm' && !h.lfore) h.lfore = q;
    });
    V.huesos = h;
    return h;
  }

  var V1 = null, V2 = null, V4 = null, QA = null, QB = null, QC = null, D = null;
  function memo() {
    var T = T3();
    if (!T || V1) return;
    V1 = new T.Vector3(); V2 = new T.Vector3(); V4 = new T.Vector3(); D = new T.Vector3();
    QA = new T.Quaternion(); QB = new T.Quaternion(); QC = new T.Quaternion();
  }

  /* gira el brazo para que apunte hacia 'dir' (en el mundo del canvas) */
  function apuntar(hueso, suHijo, dir) {
    if (!hueso || !suHijo || !hueso.parent) return;
    hueso.getWorldPosition(V1);
    suHijo.getWorldPosition(V2);
    var act = V4.copy(V2).sub(V1);      // ojo: no usar D, que es el vector que llega como destino
    if (act.lengthSq() < 1e-8) return;
    act.normalize();
    QA.setFromUnitVectors(act, dir);
    hueso.getWorldQuaternion(QB);
    QC.copy(QA).multiply(QB);
    hueso.parent.getWorldQuaternion(QB).invert();
    QC.premultiply(QB);
    hueso.quaternion.copy(QC);
    hueso.updateMatrixWorld(true);
  }

  function cuadro() {
    var c = vitrina();
    if (!c || !c.clientWidth) { V.raf = 0; return; }        // panel cerrado: se para
    var padre = c.parentNode;
    if (!V.ren && !montar(padre)) { V.raf = 0; return; }
    if (!tamano(padre)) { V.raf = requestAnimationFrame(cuadro); return; }
    if (!V.t0) V.t0 = ahora();

    var p = elegido();
    if (!p) { if (V.cv) V.cv.style.display = 'none'; V.raf = requestAnimationFrame(cuadro); return; }
    /* Solo se pide un GLB cuando el modelo es de verdad un archivo .glb.
       Sami y Rubia llevan modelo "codigo:sami" / "codigo:rubia", y el personaje
       que se arma con una piel lleva "piel:borrador": al pedirselos al cargador
       de GLB el navegador intentaba descargar esas rutas y llenaba la consola de
       errores CORS. Los cuerpos dibujados por codigo se ven con el preview de
       siempre, asi que aqui solo se apaga la vitrina 3D. */
    if (!/\.glb(\?|$)/i.test(String(p.modelo || ''))) {
      if (V.grupo) { try { V.esc.remove(V.grupo); } catch (e) {} V.grupo = null; }
      V.listo = false; V.id = p.id; V.cargando = null;
      if (V.cv) V.cv.style.display = 'none';
      V.raf = requestAnimationFrame(cuadro); return;
    }
    if (V.id !== p.id) cargar(p.modelo, p.id);

    if (V.listo && V.grupo) {
      var s = (ahora() - V.t0) / 1000;
      memo();
      var ciclo = s % 3.2, saludando = ciclo < 1.8;
      var h = buscarHuesos();
      // respira
      V.grupo.position.y = Math.sin(s * 1.6) * 0.012;
      V.grupo.rotation.y = Math.sin(s * 0.5) * 0.22;
      if (h && h.arm && h.fore) {
        // el glb viene en cruz: los brazos se bajan, y el derecho sube a saludar
        var k = (V.forzarK !== undefined) ? V.forzarK : (saludando ? Math.min(1, ciclo / 0.35) : 0);
        var temblor = saludando ? Math.sin(ciclo * 12) * 0.12 : 0;
        D.set(-0.30 - 0.15 * k + temblor, 1.45 * k - 1, 0.14).normalize();   // abajo en reposo, arriba al saludar
        apuntar(h.arm, h.fore, D);
      }
      if (h && h.larm && h.lfore) {
        D.set(0.45, -1, 0.12).normalize();
        apuntar(h.larm, h.lfore, D);
      }
      V.ren.render(V.esc, V.cam);
    }
    V.raf = requestAnimationFrame(cuadro);
  }

  function arranca() { if (!V.raf) { V.t0 = 0; V.raf = requestAnimationFrame(cuadro); } }

  /* si el jugador cambia de personaje, se recarga; si cierra el panel, se para */
  setInterval(function () {
    var c = vitrina();
    if (c && c.clientWidth) arranca();
  }, 600);

  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('[data-campo="personaje"],[data-cat],#lbAvaAzar')) {
      V.id = '';
      setTimeout(arranca, 60);
    }
  }, true);

  window.__vitrina3DAPI = {
    /* solo para pruebas: deja el brazo en una posicion fija (0 abajo, 1 arriba) */
    forzarBrazo: function (k) { V.forzarK = (k === null || k === undefined) ? undefined : Math.max(0, Math.min(1, +k)); return V.forzarK; },
    probar: function () {
      var T = T3(); if (!T) return null;
      memo();
      var h = buscarHuesos();
      if (!h || !h.arm || !h.fore) return { sin: true };
      h.arm.getWorldPosition(V1); h.fore.getWorldPosition(V2);
      var antes = D.copy(V2).sub(V1).clone();
      var esc = V.grupo ? V.grupo.scale.x : 1;
      var dir = new T.Vector3(0.45, -1, 0.12).normalize();
      apuntar(h.arm, h.fore, dir);
      h.arm.updateMatrixWorld(true);
      h.arm.getWorldPosition(V1); h.fore.getWorldPosition(V2);
      var desp = D.copy(V2).sub(V1).clone();
      return { antes: [+antes.x.toFixed(3), +antes.y.toFixed(3), +antes.z.toFixed(3)], largoAntes: +antes.length().toFixed(4),
               despues: [+desp.x.toFixed(3), +desp.y.toFixed(3), +desp.z.toFixed(3)], largoDesp: +desp.length().toFixed(4),
               q: [+h.arm.quaternion.x.toFixed(3), +h.arm.quaternion.y.toFixed(3), +h.arm.quaternion.z.toFixed(3), +h.arm.quaternion.w.toFixed(3)] };
    },
    estado: function () {
      var p = elegido();
      var h = V.huesos || {};
      return { personaje: p ? p.id : null, modelo: p ? p.modelo : '', listo: V.listo, cargando: V.cargando, fallo: !!V.fallo[V.id], corriendo: !!V.raf, canvas: !!(V.cv && V.cv.style.display === 'block'),
        huesos: { arm: !!h.arm, fore: !!h.fore, larm: !!h.larm, lfore: !!h.lfore },
        nombres: (function(){ var n=[]; if(V.grupo) V.grupo.traverse(function(q){ if(q.isBone && /arm/i.test(q.name||'')) n.push(q.name); }); return n.slice(0,6); })() };
    }
  };
})();
