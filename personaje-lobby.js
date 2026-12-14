/* Mundo Cubos - EL PERSONAJE ELEGIDO EN EL LOBBY
   ------------------------------------------------------------------
   El lobby dibuja su muñeco en un canvas 2D (lobby.js, funcion avatar()):
   siempre el muñeco de bloques, con la ropa de mc_avatar. Si Sam elige un
   personaje de la biblioteca (Rana, Robot, Calavera, Osito, Tiburon), ese
   canvas seguia enseñando el de bloques: el elegido solo salia al bailar.

   Esto dibuja el muñeco elegido en el mismo sitio y con la misma altura que
   el de bloques, para que el lobby y la vista previa de TU PERSONAJE enseñen
   al mismo personaje que camina en el mundo:
     - Carga el .glb del personaje (biblioteca/models/av-*.glb) una vez.
     - Lo pinta en un WebGL chiquito aparte y copia el cuadro al canvas 2D
       del lobby, asi no hay que tocar el dibujo del lobby.
     - Le baja los brazos de la T de reposo y lo gira despacio.
   Con "sam" elegido, o sin nada elegido, pinta() devuelve false y el lobby
   dibuja el muñeco de bloques como siempre. Si el .glb no carga, tambien
   devuelve false: se queda el de bloques, nunca un hueco.
   Se carga antes de lobby.js:
     <script src="personaje-lobby.js?v=1"></script>
*/
(function () {
  if (window.__personajeLobby) return;

  var P = {
    id: '', obj: null, esc: null, cam: null, ren: null,
    w: 256, h: 512, listo: false, fallo: false, t0: 0, girando: 0
  };

  function T3() { return window.THREE; }
  function PJ() { return window.PERSONAJE; }
  function cfg() { try { return PJ() && PJ().leer ? PJ().leer() : null; } catch (e) { return null; } }
  function modeloDe(id) {
    var L = (PJ() && PJ().PERSONAJES) || [];
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i].modelo || '';
    return '';
  }
  /* glTFLoader borra los ':' de los nombres: mixamorigLeftArm llega asi */
  function norm(n) {
    var s = String(n || '').toLowerCase();
    s = s.replace(/^[^:]*:/, '');
    var i = s.lastIndexOf('mixamorig');
    if (i >= 0) s = s.slice(i + 9);
    return s;
  }

  function cargar(id) {
    P.id = id; P.obj = null; P.listo = false; P.fallo = false;
    var T = T3(), url = modeloDe(id);
    if (!T || !url || !T.GLTFLoader) { P.fallo = true; return; }
    if (!P.ren) {
      try {
        P.ren = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
        P.ren.setPixelRatio(1);
        P.ren.setClearColor(0x000000, 0);
      } catch (e) { P.ren = null; P.fallo = true; return; }
      P.esc = new T.Scene();
      /* 14 dic - cara de frente = 1,00 (0,72 + 0,47 * 0,597 = 1,00) */
      var amb = new T.AmbientLight(0xffffff, 0.72); P.esc.add(amb);
      var d1 = new T.DirectionalLight(0xffffff, 0.47); d1.position.set(2, 5, 4); P.esc.add(d1);
      var d2 = new T.DirectionalLight(0xffffff, 0.18); d2.position.set(-3, 2, -2); P.esc.add(d2);
    }
    new T.GLTFLoader().load(url, function (gl) {
      try {
        if (P.id !== id) return;                       // ya eligio otro mientras cargaba
        var o = gl.scene;
        o.updateMatrixWorld(true);
        var caja = new T.Box3().setFromObject(o), alto = Math.max(0.001, caja.max.y - caja.min.y);
        o.scale.setScalar(1.78 / alto);
        o.updateMatrixWorld(true);
        var c2 = new T.Box3().setFromObject(o);
        o.position.y -= c2.min.y;                      // pies en y = 0
        o.position.x -= (c2.min.x + c2.max.x) / 2;     // centrado en horizontal
        o.position.z -= (c2.min.z + c2.max.z) / 2;
        o.traverse(function (m) { if (m.isMesh) m.frustumCulled = false; });
        bajarBrazos(o, T);
        o.updateMatrixWorld(true);
        var c3 = new T.Box3().setFromObject(o), tam = new T.Vector3();
        c3.getSize(tam);
        var sy = Math.max(0.001, tam.y), sx = Math.max(0.001, tam.x);
        P.h = 512; P.w = Math.max(160, Math.round(P.h * (sx / sy)));
        P.ren.setSize(P.w, P.h);
        var fov = 30, dist = (sy * 0.54) / Math.tan(fov * Math.PI / 360);
        P.cam = new T.PerspectiveCamera(fov, P.w / P.h, 0.05, 60);
        P.cam.position.set(0, sy * 0.52, dist);
        P.cam.lookAt(0, sy * 0.52, 0);
        P.esc.add(o);
        P.obj = o; P.listo = true; P.t0 = performance.now();
      } catch (e) { P.fallo = true; }
    }, undefined, function () { P.fallo = true; });
  }

  /* La pose de reposo de los av-*.glb es una T. Se bajan los brazos para que
     el personaje se vea de pie, como el muñeco de bloques del lobby.
     No se gira "a ojo" sobre un eje: se mide a donde apunta el brazo en el mundo
     (hombro -> codo) y se le pide que apunte hacia abajo. Asi da igual como este
     orientado el hueso en cada modelo. */
  function bajarBrazos(o, T) {
    var huesos = {};
    o.updateMatrixWorld(true);
    o.traverse(function (q) {
      if (!q.isBone) return;
      var k = norm(q.name);
      if (k && !huesos[k]) huesos[k] = q;
    });
    var v1 = new T.Vector3(), v2 = new T.Vector3();
    function bajar(h, c, izq) {
      var b = huesos[h], hijo = huesos[c];
      if (!b || !hijo || !b.parent) return;
      b.getWorldPosition(v1); hijo.getWorldPosition(v2);
      var act = v2.clone().sub(v1);
      if (act.lengthSq() < 1e-9) return;
      act.normalize();
      var quiere = new T.Vector3(izq ? 0.20 : -0.20, -1, 0.04).normalize();
      var giro = new T.Quaternion().setFromUnitVectors(act, quiere);
      var mundo = new T.Quaternion();
      b.getWorldQuaternion(mundo);
      var nuevo = giro.multiply(mundo);
      var padre = new T.Quaternion();
      b.parent.getWorldQuaternion(padre).invert();
      b.quaternion.copy(padre.multiply(nuevo));
      b.updateMatrixWorld(true);
    }
    bajar('leftarm', 'leftforearm', true);
    bajar('rightarm', 'rightforearm', false);
    bajar('leftforearm', 'lefthand', true);
    bajar('rightforearm', 'righthand', false);
    o.updateMatrixWorld(true);
  }

  /* pinta el elegido en el canvas 2D del lobby.
     Devuelve true si dibujo (el lobby no debe pintar su muñeco de bloques). */
  function pinta(ctx, w, h, bob, p) {
    var c = cfg();
    if (!c || !c.personaje || c.personaje === 'sam') return false;
    if (P.id !== c.personaje) { cargar(c.personaje); return false; }
    if (!P.listo || !P.obj || P.fallo) return false;

    var port = h > w;
    var Hh = port ? h * 0.17 : h * 0.66;
    var feet = (port ? h * 0.71 : h * 0.885) + (bob || 0);
    var alto = Hh * 0.87;                              // el de bloques mide Hh*0.87
    var ancho = alto * (P.w / P.h);

    var t = performance.now();
    P.obj.rotation.y = Math.PI + Math.sin(t / 2400) * 0.42;   // gira despacio

    try { P.ren.render(P.esc, P.cam); } catch (e) { return false; }

    var cx = w * 0.5;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.beginPath();
    ctx.ellipse(cx, feet + alto * 0.008, ancho * 0.30, alto * 0.026, 0, 0, 6.3);
    ctx.fill();
    ctx.drawImage(P.ren.domElement, cx - ancho / 2, feet - alto, ancho, alto);
    ctx.restore();
    return true;
  }

  window.__personajeLobby = {
    pinta: pinta,
    estado: function () {
      return { personaje: P.id, listo: P.listo, fallo: P.fallo, w: P.w, h: P.h };
    }
  };
})();
