/* Mundo Cubos - EL AVATAR ELEGIDO EN EL LOBBY, EN LA POSE DE LA FOTO
   ---------------------------------------------------------------
   Lo que hace: el avatar que el jugador eligio en TU PERSONAJE (mc_avatar)
   aparece en el lobby, al centro, mas grande y adelante, puesto en la pose
   de la foto (piernas abiertas, mano derecha en la cadera, brazo izquierdo
   relajado).

   La pose no es un clip de movimiento: son direcciones de hueso medidas en
   el mundo (brazo, antebrazo, muslo, columna, cuello). Por eso sirve para
   cualquier avatar de la biblioteca: solo necesita los nombres de los huesos,
   y los dos estilos de nombre del juego (LeftArm y mixamorigLeftArm) se
   resuelven con la misma busqueda. Los clips de mocap, en cambio, si tuercen
   a los av-*.glb; la pose no usa clips.

   Se pinta en el canvas 2D del lobby igual que personaje-lobby.js: se dibuja
   la escena 3D en un canvas aparte y se copia el cuadro al canvas del lobby.
   Hasta que el avatar carga, pinta() devuelve false y el lobby sigue con lo
   que tenia.

   Se carga con una linea al final del body, despues de personaje-lobby.js:
     <script src="lobby-pose-avatar.js?v=12" defer></script>
*/
(function () {
  if (window.__lobbyPoseAvatar) return;
  window.__lobbyPoseAvatar = 1;

  /* ---------- la pose de la foto (direcciones en el mundo) ----------
     Se midieron sobre el avatar del centro de la foto aprobada. */
  var POSE = {
    vertical: true,
    a: {
      L:  [0.287, -0.957, 0.048],   /* brazo izquierdo: colgando, un poco abierto */
      LF: [0.119, -0.988, 0.099],   /* antebrazo izquierdo: relajado */
      R:  [-0.572, -0.816, 0.081],  /* brazo derecho: hacia abajo y afuera */
      RF: [0.913, -0.203, 0.355]    /* antebrazo derecho: entra a la cadera */
    },
    p: {
      L: [0.215, -0.977, 0],        /* piernas abiertas */
      R: [-0.215, -0.977, 0]
    }
  };

  /* ajustes finos por avatar, para los cuerpos que no son humanos:
     se llenan midiendo donde cae la mano respecto a la cadera. */
  var AJUSTES = {
    /* traje ancho: si el brazo baja pegado, la mano se queda al centro del
       cuerpo; con el codo mas afuera la mano alcanza el costado de la cadera */
    astronaut: { a: { R: [-0.92, -0.34, 0.06] } },
    robothead: { a: { R: [-0.90, -0.36, 0.06] } }
  };

  /* encuadre: igual que el grupo, el muñeco ocupa ALTO de la figura del lobby */
  var ALTO = 1.78;            /* metros del avatar normalizado (alto) */
  var ANCHO = 1.30;           /* ancho maximo: un modelo ancho se encoge, no se aplasta */
  var ALTO_JUGADOR = 0.88;    /* fraccion del alto del muñeco del lobby */
  var FY = 0.90;              /* donde caen los pies dentro de la imagen */
  var MUNDO_ALTO = 2.80;      /* metros que entran en el alto de la imagen */

  var G = {
    listo: false, fallo: false, paso: 'arrancando', id: '',
    ren: null, esc: null, cam: null, obj: null, W: 600, H: 500
  };
  window.__lobbyPoseEstado = function () { return G; };

  /* los 26 avatares del selector (mismos ids y rutas que personaje.js).
     El lobby no carga personaje.js, asi que aqui va la tabla. */
  var MODELOS = {
    astronaut: 'biblioteca/models/av-astronaut.glb',
    'bao-samurai': 'biblioteca/models/av-bao-samurai.glb',
    'cactus-boy': 'biblioteca/models/av-cactus-boy.glb',
    'cool-alien': 'biblioteca/models/av-cool-alien.glb',
    'cool-bee': 'biblioteca/models/av-cool-bee.glb',
    'cool-pineapple': 'biblioteca/models/av-cool-pineapple.glb',
    'cool-taco': 'biblioteca/models/av-cool-taco.glb',
    crimsom: 'biblioteca/models/av-crimsom.glb',
    cyberpal: 'biblioteca/models/av-cyberpal.glb',
    eugenia: 'biblioteca/models/av-eugenia.glb',
    froggy: 'biblioteca/models/av-froggy.glb',
    juanita: 'biblioteca/models/av-juanita.glb',
    kiba: 'biblioteca/models/av-kiba.glb',
    'megan-the-fox': 'biblioteca/models/av-megan-the-fox.glb',
    'mushroom-fairy': 'biblioteca/models/av-mushroom-fairy.glb',
    'old-moustache': 'biblioteca/models/av-old-moustache.glb',
    robothead: 'biblioteca/models/av-robothead.glb',
    'shark-person': 'biblioteca/models/av-shark-person.glb',
    skull: 'biblioteca/models/av-skull.glb',
    teddy: 'biblioteca/models/av-teddy.glb',
    'two-tails': 'biblioteca/models/av-two-tails.glb',
    ember: 'biblioteca/models/avatar-ember.glb',
    kai: 'biblioteca/models/avatar-kai.glb',
    nova: 'escena-v2/models/avatar-nova.glb',
    sky: 'biblioteca/models/avatar-sky.glb'
  };

  /* personajes dibujados por codigo: mismos huesos que los de la biblioteca */
  var CODIGO = { sami: 1, rubia: 1 };
  /* tambien son 'de codigo' los personajes hechos en la seccion de personajes con
     una piel de 64x64: se arman con el mismo constructor, sin archivo que bajar. */
  function esCodigo(id) {
    if (!window.__avatarCodigo) return false;
    if (CODIGO[id]) return true;
    return !!(window.__avatarCodigo.tiene && window.__avatarCodigo.tiene(id));
  }

  function T3() { return window.THREE; }
  function guardado() {
    var g = null;
    try { g = JSON.parse(localStorage.getItem('mc_avatar') || 'null'); } catch (e) {}
    return g || {};
  }
  function idElegido() {
    var id = guardado().personaje || 'sam';
    return (id === 'sam' || MODELOS[id] || CODIGO[id] ||
      (window.__avatarCodigo && window.__avatarCodigo.tiene && window.__avatarCodigo.tiene(id))) ? id : 'sam';
  }
  function modeloDe(id) {
    /* 'sam' es el personaje de BLOQUES original de Minecraft: no es un .glb,
       lo dibuja el lobby con su propio codigo (y en el mundo tambien). Antes
       esta funcion le ponia el humano jugador.glb, y por eso el lobby enseñaba
       un humano cuando el elegido era Sam: el original de Minecraft nunca se
       veia. Devolver '' deja que el lobby pinte su muñeco de bloques. */
    if (id === 'sam') return '';
    /* la tabla de arriba manda: es la misma lista que personaje.js y evita que
       el manifiesto de la biblioteca devuelva una ruta que no existe (nova). */
    if (MODELOS[id]) return MODELOS[id];
    return '';
  }
  /* glTFLoader borra los ':' de los nombres: mixamorigLeftArm llega asi */
  function norm(n) {
    var s = String(n || '').toLowerCase();
    /* Los modelos de la biblioteca traen DOS prefijos: "vis_char_002:mixamorig:Hips".
       Antes se quitaba solo el primero y quedaba ":hips", que no coincidia con
       ningun hueso: por eso Alien y Carmesi se quedaban en cruz. */
    s = s.replace(/^.*mixamorig/, '');
    s = s.replace(/^[^:]*:/, '');
    s = s.replace(/^[:_]+/, '');
    return s;
  }
  /* los huesos se buscan por su nombre limpio: algunos modelos los traen con el
     nombre del archivo pegado adelante (vis_char_002mixamorigHips). Se arma el
     indice una vez por modelo y se consulta por el nombre normalizado. */
  function indiceHuesos(o) {
    if (o.userData && o.userData.__idxHuesos) return o.userData.__idxHuesos;
    var m = {};
    o.traverse(function (b) {
      if (!b.isBone) return;
      var k = norm(b.name).toLowerCase();
      if (k && !m[k]) m[k] = b;
    });
    if (o.userData) o.userData.__idxHuesos = m;
    return m;
  }
  function hueso(o, n) {
    if (!o) return null;
    var m = indiceHuesos(o), k = String(n).toLowerCase();
    if (m[k]) return m[k];
    return o.getObjectByName(n) || o.getObjectByName('mixamorig' + n) || null;
  }

  /* apuntar un hueso hacia una direccion del mundo (hueso -> hijo) */
  function apuntar(o, a, b, d) {
    var T = T3(), A = hueso(o, a), B = hueso(o, b);
    if (!T || !A || !B || !A.parent) return 0;
    o.updateMatrixWorld(true);
    var v1 = new T.Vector3(), v2 = new T.Vector3();
    A.getWorldPosition(v1); B.getWorldPosition(v2);
    var act = v2.clone().sub(v1);
    if (act.lengthSq() < 1e-9) return 0;
    act.normalize();
    var quiere = new T.Vector3(d[0], d[1], d[2]).normalize();
    var giro = new T.Quaternion().setFromUnitVectors(act, quiere);
    var mundo = new T.Quaternion();
    A.getWorldQuaternion(mundo);
    var nuevo = giro.multiply(mundo);
    var padre = new T.Quaternion();
    A.parent.getWorldQuaternion(padre).invert();
    A.quaternion.copy(padre.multiply(nuevo));
    A.updateMatrixWorld(true);
    return 1;
  }

  /* la mano va a la cadera de ESE cuerpo: se apunta el antebrazo al costado de
     la cadera medido en el modelo, no a una direccion fija. Asi funciona igual
     en un humano, en un perro o en un traje de astronauta ancho. */
  function manoALaCadera(o, lado) {
    var T = T3();
    if (!T) return 0;
    var suf = (lado === 'R') ? 'Right' : 'Left';
    var cadera = hueso(o, 'Hips'), codo = hueso(o, suf + 'ForeArm'), mano = hueso(o, suf + 'Hand');
    var ul = hueso(o, 'LeftUpLeg'), ur = hueso(o, 'RightUpLeg');
    if (!cadera || !codo || !mano) return 0;
    o.updateMatrixWorld(true);
    var pc = new T.Vector3(), pe = new T.Vector3(), pl = new T.Vector3(), pr = new T.Vector3();
    cadera.getWorldPosition(pc); codo.getWorldPosition(pe);
    var ancho = 0.30;
    if (ul && ur) { ul.getWorldPosition(pl); ur.getWorldPosition(pr); ancho = Math.abs(pl.x - pr.x); }
    var fuera = Math.max(0.06, ancho * 0.62 + 0.04);
    var meta = new T.Vector3(pc.x + (lado === 'R' ? -fuera : fuera), pc.y + 0.02, pc.z + 0.06);
    var d = meta.sub(pe);
    if (d.lengthSq() < 1e-9) return 0;
    d.normalize();
    return apuntar(o, suf + 'ForeArm', suf + 'Hand', [d.x, d.y, d.z]);
  }

  function posar(o, id) {
    var p = POSE, aj = AJUSTES[id] || {};
    /* Los cuerpos hechos por codigo (piel de 64x64) llevan los brazos a plomo:
       la pose de la foto abre los brazos y en estos cuerpos el hombro esta
       dentro del torso, asi que el brazo se despega. Derecho queda pegado. */
    var codigo = !!(o && o.userData && o.userData.__codigo);
    if (codigo) {
      p = { vertical: true, a: { L: [0.05, -1, 0], LF: [0, -1, 0], R: [-0.05, -1, 0], RF: [0, -1, 0] },
            p: { L: [0.215, -0.977, 0], R: [-0.215, -0.977, 0] } };
      aj = { rf: false };
    }
    var a = {}, k;
    for (k in p.a) a[k] = p.a[k];
    for (k in (aj.a || {})) a[k] = aj.a[k];
    var pier = {}, kk;
    for (kk in p.p) pier[kk] = p.p[kk];
    for (kk in (aj.p || {})) pier[kk] = aj.p[kk];
    var n = 0;
    if (p.vertical) {
      n += apuntar(o, 'Spine', 'Spine1', [0, 1, 0]);
      n += apuntar(o, 'Spine1', 'Spine2', [0, 1, 0]);
      n += apuntar(o, 'Neck', 'Head', [0, 1, 0]);
    }
    if (a.L)  n += apuntar(o, 'LeftArm', 'LeftForeArm', a.L);
    if (a.LF) n += apuntar(o, 'LeftForeArm', 'LeftHand', a.LF);
    if (a.R)  n += apuntar(o, 'RightArm', 'RightForeArm', a.R);
    /* la mano derecha va a la cadera: se apunta al costado de la cadera del
       propio modelo (si hay un ajuste fino para ese avatar, manda el ajuste) */
    if (aj.rf === false) n += apuntar(o, 'RightForeArm', 'RightHand', a.RF);
    else n += manoALaCadera(o, 'R');
    if (pier.L)  n += apuntar(o, 'LeftUpLeg', 'LeftLeg', pier.L);
    if (pier.R)  n += apuntar(o, 'RightUpLeg', 'RightLeg', pier.R);
    o.updateMatrixWorld(true);
    return n;
  }

  /* orientar el avatar sin tabla por modelo: se alinea la linea de los hombros
     con el eje x (la camara mira desde +z) y se decide el frente con los pies
     (los dedos van adelante). Asi da igual si el modelo nace mirando a un lado,
     al reves o de frente. */
  function orientar(o) {
    var T = T3();
    if (!T) return 0;
    function wp(n) {
      var b = hueso(o, n);
      if (!b) return null;
      var v = new T.Vector3();
      b.getWorldPosition(v);
      return v;
    }
    o.updateMatrixWorld(true);
    var la = wp('LeftArm'), ra = wp('RightArm'), giros = 0;
    if (la && ra) {
      var eje = ra.clone().sub(la);
      eje.y = 0;
      if (eje.lengthSq() > 1e-8) {
        /* el hombro izquierdo tiene que quedar del lado +x */
        var a0 = Math.atan2(eje.z, eje.x);
        o.rotation.y += a0 - Math.PI;
        o.updateMatrixWorld(true);
        giros++;
      }
    }
    /* frente: los dedos de los pies van adelante */
    var lf = wp('LeftFoot'), lt = wp('LeftToeBase'), rf = wp('RightFoot'), rt = wp('RightToeBase');
    var frente = new T.Vector3();
    if (lf && lt) frente.add(lt.clone().sub(lf));
    if (rf && rt) frente.add(rt.clone().sub(rf));
    frente.y = 0;
    if (frente.lengthSq() > 1e-8) {
      if (frente.z < 0) { o.rotation.y += Math.PI; giros++; }
      o.updateMatrixWorld(true);
    } else {
      var h = wp('Head'), le = wp('LeftEye'), re = wp('RightEye');
      if (h && le && re) {
        var cara = le.clone().add(re).multiplyScalar(0.5).sub(h);
        cara.y = 0;
        if (cara.lengthSq() > 1e-8 && cara.z < 0) { o.rotation.y += Math.PI; giros++; }
        o.updateMatrixWorld(true);
      }
    }
    return giros;
  }

  /* cuanto le falta a la mano derecha para llegar al costado de la cadera.
     Si el cuerpo no da (brazos cortos, traje ancho), se queda con su postura
     normal en vez de quedar con la mano flotando en el aire. */
  function alcanceMano(o) {
    var T = T3();
    if (!T) return 9;
    var cadera = hueso(o, 'Hips'), mano = hueso(o, 'RightHand');
    var ul = hueso(o, 'LeftUpLeg'), ur = hueso(o, 'RightUpLeg');
    if (!cadera || !mano) return 9;
    o.updateMatrixWorld(true);
    var pc = new T.Vector3(), pm = new T.Vector3(), pl = new T.Vector3(), pr = new T.Vector3();
    cadera.getWorldPosition(pc); mano.getWorldPosition(pm);
    var ancho = 0.30;
    if (ul && ur) { ul.getWorldPosition(pl); ur.getWorldPosition(pr); ancho = Math.abs(pl.x - pr.x); }
    var fuera = Math.max(0.06, ancho * 0.62 + 0.04);
    var meta = new T.Vector3(pc.x - fuera, pc.y + 0.02, pc.z + 0.06);
    return +meta.distanceTo(pm).toFixed(3);
  }

  /* brazos cortos o cuerpo ancho: la mano no llega al costado de la cadera.
     En vez de dejarlo con los brazos colgando y las piernas juntas, se abre el
     codo lo justo y se apunta el antebrazo al costado de la cintura: la mano
     queda donde alcanza de verdad (cadera, cintura o costado). No se estira ni
     se deforma ningun hueso; solo se elige la apertura del codo que deja la
     mano mas cerca, castigando el codo de gallina. Devuelve cuanto quedo lejos. */
  function posturaCerca(o) {
    var T = T3();
    if (!T) return 9;
    apuntar(o, 'LeftArm', 'LeftForeArm', [0.24, -1, 0.04]);
    apuntar(o, 'LeftForeArm', 'LeftHand', [0.10, -1, 0.05]);
    apuntar(o, 'LeftUpLeg', 'LeftLeg', POSE.p.L);
    apuntar(o, 'RightUpLeg', 'RightLeg', POSE.p.R);
    var cadera = hueso(o, 'Hips'), codo = hueso(o, 'RightForeArm'), mano = hueso(o, 'RightHand');
    var ul = hueso(o, 'LeftUpLeg'), ur = hueso(o, 'RightUpLeg');
    var la = hueso(o, 'LeftArm'), ra = hueso(o, 'RightArm');
    if (!cadera || !codo || !mano) { posturaNormal(o); return 9; }
    o.updateMatrixWorld(true);
    var pc = new T.Vector3(), pl = new T.Vector3(), pr = new T.Vector3(),
        pa = new T.Vector3(), pb = new T.Vector3();
    cadera.getWorldPosition(pc);
    var ancho = 0.30;
    if (ul && ur) { ul.getWorldPosition(pl); ur.getWorldPosition(pr); ancho = Math.abs(pl.x - pr.x); }
    /* el ancho del cuerpo se mide por las piernas, no por los hombros: hay
       modelos con los huesos de los brazos a 1,7 m uno del otro */
    var medio = Math.min(0.20, Math.max(0.09, ancho * 0.62 + 0.03));
    /* donde descansa la mano: costado de la cintura, algo mas arriba que la cadera */
    var meta = new T.Vector3(pc.x - medio, pc.y + 0.06, pc.z + 0.02);
    var mejorT = 0.35, mejorP = 1e9, i, t;
    for (i = 0; i <= 8; i++) {
      t = 0.06 + i * 0.05;
      apuntar(o, 'RightArm', 'RightForeArm', [-Math.sin(t), -Math.cos(t), 0.03]);
      o.updateMatrixWorld(true);
      var pe = new T.Vector3();
      codo.getWorldPosition(pe);
      var dir = meta.clone().sub(pe);
      if (dir.lengthSq() < 1e-9) dir.set(-0.3, -1, 0.05);
      dir.normalize();
      apuntar(o, 'RightForeArm', 'RightHand', [dir.x, dir.y, dir.z]);
      o.updateMatrixWorld(true);
      var pm = new T.Vector3();
      mano.getWorldPosition(pm);
      var fuera = Math.abs(pe.x - pc.x) - (medio + 0.14);
      var total = meta.distanceTo(pm) + (fuera > 0 ? fuera * 2 : 0);
      if (total < mejorP) { mejorP = total; mejorT = t; }
    }
    /* se queda el codo que deja la mano mas cerca del costado */
    apuntar(o, 'RightArm', 'RightForeArm', [-Math.sin(mejorT), -Math.cos(mejorT), 0.03]);
    o.updateMatrixWorld(true);
    var pe2 = new T.Vector3();
    codo.getWorldPosition(pe2);
    var d2 = meta.clone().sub(pe2);
    if (d2.lengthSq() < 1e-9) d2.set(-0.3, -1, 0.05);
    d2.normalize();
    apuntar(o, 'RightForeArm', 'RightHand', [d2.x, d2.y, d2.z]);
    o.updateMatrixWorld(true);
    var pm2 = new T.Vector3();
    mano.getWorldPosition(pm2);
    /* si el brazo quedo abierto de lado o la mano se fue para arriba, mejor
       los brazos abajo: una mano en la cadera falsa se nota mas que no tenerla */
    if (Math.abs(pm2.x - pc.x) > medio + 0.16 || (pm2.y - pc.y) > 0.34) {
      posturaNormal(o);
      return 9;
    }
    return +meta.distanceTo(pm2).toFixed(3);
  }

  /* postura normal: brazos abajo, como los deja personaje-lobby.js */
  function posturaNormal(o) {
    apuntar(o, 'LeftArm', 'LeftForeArm', [0.20, -1, 0.04]);
    apuntar(o, 'LeftForeArm', 'LeftHand', [0.14, -1, 0.05]);
    apuntar(o, 'RightArm', 'RightForeArm', [-0.20, -1, 0.04]);
    apuntar(o, 'RightForeArm', 'RightHand', [-0.14, -1, 0.05]);
    o.updateMatrixWorld(true);
  }

  var PIES = ['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'];
  function apoyar(o) {
    var T = T3();
    if (!T || !o) return;
    o.updateMatrixWorld(true);
    var v = new T.Vector3(), bajo = 1e9;
    for (var i = 0; i < PIES.length; i++) {
      var b = hueso(o, PIES[i]);
      if (b) { b.getWorldPosition(v); if (v.y < bajo) bajo = v.y; }
    }
    if (bajo > 1e8) return;
    o.position.y -= bajo;
    o.updateMatrixWorld(true);
  }

  /* deja la escena con UN solo avatar: quita todos los que se hayan puesto.
     Es la raiz del defecto de los personajes encimados. */
  function limpiarAvatares() {
    if (!G.esc) return;
    var fuera = [];
    G.esc.children.forEach(function (c) {
      if (c && c.userData && c.userData.__mcAvatar) fuera.push(c);
    });
    for (var i = 0; i < fuera.length; i++) {
      try { G.esc.remove(fuera[i]); } catch (e) {}
    }
    if (G.obj && G.obj.userData && G.obj.userData.__mcAvatar && G.obj.parent !== G.esc) G.obj = null;
  }

  /* bajar los brazos del T de reposo. Mismo criterio que personaje-lobby.js:
     se mide a donde apunta el hueso en el mundo y se le pide que apunte abajo.
     No se tocan columna, cuello, cabeza ni piernas: en los modelos que no
     traen esos huesos el muñeco se quedaba en cruz, y en los que si los traen
     la cabeza se despegaba. */
  function brazosAbajo(o) {
    var T = T3();
    if (!T || !o) return 0;
    var n = 0;
    var pares = [
      ['LeftArm', 'LeftForeArm', [0.20, -1, 0.04]],
      ['LeftForeArm', 'LeftHand', [0.14, -1, 0.05]],
      ['RightArm', 'RightForeArm', [-0.20, -1, 0.04]],
      ['RightForeArm', 'RightHand', [-0.14, -1, 0.05]]
    ];
    for (var i = 0; i < pares.length; i++) {
      var a = hueso(o, pares[i][0]), b = hueso(o, pares[i][1]);
      if (!a || !b) continue;
      n += apuntar(o, pares[i][0], pares[i][1], pares[i][2]);
    }
    o.updateMatrixWorld(true);
    return n;
  }

  function montarRenderer() {
    var T = T3();
    if (!T) { G.fallo = true; G.paso = 'sin THREE'; return false; }
    try {
      G.ren = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    } catch (e) { G.fallo = true; G.paso = 'sin WebGL'; return false; }
    G.ren.setPixelRatio(1);
    G.ren.setClearColor(0x000000, 0);
    G.ren.setSize(G.W, G.H);
    return true;
  }
  function montarEscena() {
    var T = T3();
    if (!montarRenderer()) return;
    G.esc = new T.Scene();
    var fov = 30, d = MUNDO_ALTO / (2 * Math.tan(fov * Math.PI / 360));
    G.cam = new T.PerspectiveCamera(fov, G.W / G.H, 0.1, 60);
    G.cam.position.set(0, 1.16, d);
    G.cam.lookAt(0, 1.02, 0);
    /* 14 dic - la luz sumaba 1,7 sobre una cara de frente (ambiente 1,0 mas
       direccional 1,15), y en three r128 sin conversion de color eso multiplica
       el color de la piel tal cual: la camiseta #444444 salia #737373 y la piel
       #BB8877 salia #FFE6CA. Ahora una cara de frente suma 1,00 justo
       (0,72 + 0,46 * 0,604 = 0,998) y el 3D pinta el mismo hex que el 2D; los
       lados quedan en 0,84-0,88 para que la caja se siga leyendo en 3D. */
    G.esc.add(new T.AmbientLight(0xffffff, 0.72));
    var d1 = new T.DirectionalLight(0xffffff, 0.46); d1.position.set(2.4, 5, 4.2); G.esc.add(d1);
    var d2 = new T.DirectionalLight(0x9fc4ff, 0.18); d2.position.set(-3, 2.4, -2.2); G.esc.add(d2);
    /* sombra suave en el piso */
    try {
      var m = new T.Mesh(new T.CircleGeometry(0.40, 24),
        new T.MeshBasicMaterial({ color: 0x000018, transparent: true, opacity: 0.22, depthWrite: false }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, 0.012, 0);
      G.esc.add(m);
    } catch (e) {}
    G.paso = 'escena lista';
  }

  /* la ruta del modelo sale del manifiesto de la biblioteca del juego.
     No hay lista propia de modelos. */
  var MANIFIESTO = null;
  function modeloDelManifiesto(id) {
    if (!MANIFIESTO) {
      MANIFIESTO = fetch('biblioteca/biblioteca.json', { cache: 'force-cache' })
        .then(function (r) { if (!r.ok) throw new Error('manifiesto ' + r.status); return r.json(); })
        .then(function (j) { return (j.items || []).filter(function (it) { return /\.glb$/i.test(it.archivo || ''); }); })
        .catch(function (e) { MANIFIESTO = null; throw e; });
    }
    return MANIFIESTO.then(function (items) {
      var clave = String(id).replace(/^av-/, '');
      for (var i = 0; i < items.length; i++) {
        var arc = String(items[i].archivo || '').split('/').pop().replace(/\.glb$/i, '');
        var eid = String(items[i].id || '').replace(/^av-/, '');
        if (arc === clave || eid === clave || arc === 'av-' + clave || arc === 'avatar-' + clave) return 'biblioteca/' + items[i].archivo;
      }
      return null;
    });
  }

  function cargarAvatar(id) {
    var T = T3(), url = modeloDe(id);
    G.id = id; G.viejo = G.obj; G.obj = null; G.listo = false; G.fallo = false;
    if (!T || !T.GLTFLoader) { G.fallo = true; G.paso = 'sin THREE o sin loader'; return Promise.resolve(false); }
    /* el modelo sale de la biblioteca del juego (misma cache, una sola descarga) */
    var cod = esCodigo(id);
    if (!url && !cod) { G.fallo = true; G.paso = 'sin modelo: lo pinta el lobby'; return Promise.resolve(false); }
    /* se carga la ruta de la tabla de arriba, punto. Antes se le preguntaba
       primero a la biblioteca y a su manifiesto, y para nova devolvian
       biblioteca/models/avatar-nova.glb, que no existe (el archivo esta en
       escena-v2/models/): la carga fallaba y Nova salia en negro. */
    var fuente = cod
      ? new Promise(function (ok, no) { try { ok({ scene: window.__avatarCodigo.crear(id, T) }); } catch (e) { no(e); } })
      : new Promise(function (ok, no) { new T.GLTFLoader().load(url, ok, undefined, no); });
    return new Promise(function (res) {
      fuente.then(function (gl) {
        try {
          if (G.id !== id) { res(false); return; }        /* ya eligio otro mientras cargaba */
          var o = gl.scene;
          o.updateMatrixWorld(true);
          var caja = new T.Box3().setFromObject(o), alto = Math.max(0.001, caja.max.y - caja.min.y);
          var anc = Math.max(0.001, caja.max.x - caja.min.x);
          /* se ajusta por alto Y por ancho: un modelo ancho (taco, tiburon)
             antes se escalaba solo por alto y salia gigante y aplastado */
          o.scale.setScalar(Math.min(ALTO / alto, ANCHO / anc));
          o.updateMatrixWorld(true);
          var c2 = new T.Box3().setFromObject(o);
          o.position.y -= c2.min.y;                        /* pies en y = 0 */
          o.position.x -= (c2.min.x + c2.max.x) / 2;       /* centrado */
          o.position.z -= (c2.min.z + c2.max.z) / 2;
          o.traverse(function (mm) { if (mm.isMesh) mm.frustumCulled = false; });
          o.rotation.y = 0;
          o.updateMatrixWorld(true);
          G.giros = orientar(o);
          /* POSE NATURAL, IGUAL PARA LOS 26: solo se bajan los brazos del T de
             reposo (hombro->codo y codo->mano apuntando abajo). Antes se
             movian columna, cuello, cabeza y piernas: en varios modelos eso
             dejaba la cabeza flotando y los brazos cruzados, y en los que no
             traen esos huesos el muñeco se quedaba en cruz. */
          brazosAbajo(o);
          G.pose = 'natural';
          apoyar(o);
          /* fuera TODOS los avatares que hubiera: antes solo se quitaba el
             ultimo, y si una carga se cruzaba con otra el modelo viejo se
             quedaba en la escena y los personajes salian encimados. */
          limpiarAvatares();
          G.viejo = null;
          if (!G.esc || !G.ren) { G.listo = false; G.paso = 'liberado mientras cargaba'; res(false); return; }
          o.userData.__mcAvatar = true;
          G.esc.add(o);
          G.obj = o;
          G.listo = true;
          G.paso = 'listo: ' + id;
          G.estuvoListo = true;
          soltarLobby();
          repintarPreview();
          res(true);
        } catch (e) { G.fallo = true; G.paso = 'error: ' + (e && e.message); res(false); }
      }).catch(function () { G.fallo = true; G.paso = 'no cargo ' + url; res(false); });
    });
  }

  /* la ventana TU PERSONAJE solo se redibuja al abrirla o al tocar una celda.
     Si el modelo termina de cargar despues, se queda el cuadro viejo: se toca
     la celda elegida para que el lobby la vuelva a pintar (mismo camino). */
  function repintarPreview() {
    try {
      var p = document.getElementById('lbPanel4');
      if (!p || getComputedStyle(p).display === 'none') return;
      var c = document.querySelector('#lbAvaFilas .pcel.on');
      if (c) c.click();
    } catch (e) {}
  }

  /* ---------- entrar al mundo: soltar GPU, canvas y Three ----------
     Mientras el mundo corre, la pose no debe seguir viva: su renderer y su
     contexto WebGL competian con el motor. Se suelta todo; si se vuelve al
     lobby, se reconstruye. */
  function mundoArriba() {
    if (!G.estuvoListo) return false;
    if (!G.vistoLobby) return false;      /* el lobby todavia no se ha visto entero */
    if (lobbyVisible()) return false;     /* con el lobby a la vista no estamos en el mundo */
    return true;                          /* lobby oculto y ya visto antes: el mundo */
  }
  function lobbyVisible() {
    var l = document.getElementById('lobby');
    if (!l) return false;
    var c = getComputedStyle(l);
    return c.display !== 'none' && c.visibility !== 'hidden' && c.opacity !== '0';
  }
  function liberar() {
    if (G.suelto) return;
    G.suelto = true;
    /* Dentro del mundo no queda nada del lobby: ni renderer, ni canvas, ni
       contexto WebGL, ni escena, ni camara, ni temporizadores. El modelo NO es
       nuestro: solo se suelta la referencia, se queda en la biblioteca. */
    try {
      var gl = G.ren && G.ren.getContext && G.ren.getContext();
      var ext = gl && gl.getExtension && gl.getExtension('WEBGL_lose_context');
      if (ext) { ext.loseContext(); G.contextoPerdido = true; }
    } catch (e) {}
    try { if (G.ren && G.ren.dispose) G.ren.dispose(); } catch (e) {}
    try { if (G.ren) G.ren.domElement = null; } catch (e) {}
    try {
      if (G.esc) G.esc.traverse(function (o) {
        if (!o.isMesh || o === G.obj) return;          /* el avatar no se toca: es del juego */
        try { if (o.geometry && o.geometry.dispose) o.geometry.dispose(); } catch (e) {}
        var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        for (var i = 0; i < ms.length; i++) {
          try { if (ms[i].map && ms[i].map.dispose) ms[i].map.dispose(); } catch (e) {}
          try { if (ms[i].dispose) ms[i].dispose(); } catch (e) {}
        }
      });
    } catch (e) {}
    if (G.ivAvatar) { clearInterval(G.ivAvatar); G.ivAvatar = null; }
    G.ren = null; G.esc = null; G.cam = null; G.obj = null; G.viejo = null;
    G.listo = false; G.paso = 'liberado al entrar al mundo';
  }
  function revisarMundo() {
    if (lobbyVisible()) G.vistoLobby = true;
    if (mundoArriba()) { if (!G.suelto) liberar(); return; }
    if (!G.ren && !G.reconstruyendo && G.arrancado && !G.fallo && !mundoArriba() && lobbyVisible()) {
      G.reconstruyendo = true;
      setTimeout(function () {
        G.reconstruyendo = false;
        G.suelto = false;
        montarEscena(); cargarAvatar(idElegido());
      }, 80);
    }
  }

  /* el lobby pregunta a __personajeLobby; se le contesta desde aqui */
  var previo = window.__personajeLobby;

  function pinta(ctx, w, h, bob, p) {
    if (!G.listo || G.fallo || !G.ren || !G.obj) return false;
    soltarLobby();
    try { G.ren.render(G.esc, G.cam); } catch (e) { return false; }
    var port = h > w;
    var Hh = port ? h * 0.34 : h * 0.66;
    var feet = (port ? h * 0.78 : h * 0.868) + (bob || 0);
    var alto = Hh * ALTO_JUGADOR;
    var imgH = alto * (MUNDO_ALTO / 1.70);
    var imgW = imgH * (G.W / G.H);
    var cx = port ? w * 0.5 : w * 0.52;
    var top = feet - FY * imgH;
    ctx.save();
    ctx.drawImage(G.ren.domElement, cx - imgW / 2, top, imgW, imgH);
    ctx.restore();
    return true;
  }

  function arrancar() {
    G.arrancado = true;
    G.paso = 'arrancando';
    var listo = function () {
      if (!T3() || !T3().GLTFLoader) {
        G.paso = 'cargando loader';
        var s = document.createElement('script');
        s.src = 'gltfloader.js?v=1';
        s.onload = function () { montarEscena(); cargarAvatar(idElegido()); };
        s.onerror = function () { G.fallo = true; G.paso = 'loader no cargo'; };
        document.head.appendChild(s);
        return;
      }
      montarEscena();
      cargarAvatar(idElegido());
    };
    if (!T3()) {
      G.paso = 'cargando three';
      var t = document.createElement('script');
      t.src = 'three.min.js?v=1';
      t.onload = listo;
      t.onerror = function () { G.fallo = true; G.paso = 'three no cargo'; };
      document.head.appendChild(t);
    } else listo();

    /* elegir en el selector cambia el avatar AL INSTANTE: se escucha el mismo
       aviso que usa el juego (PERSONAJE.alCambiar) en vez de esperar el
       vigilante de un segundo, que era el "selecciono uno y sale otro". */
    try {
      if (window.PERSONAJE && window.PERSONAJE.alCambiar) {
        window.PERSONAJE.alCambiar(function (c) {
          var id = (c && c.personaje) || 'sam';
          if (id !== G.id) cargarAvatar(id);
        });
      }
    } catch (e) {}

    /* si el jugador cambia de avatar (en otra pestana o al volver del selector),
       el lobby cambia con el: se vigila mc_avatar cada segundo */
    G.ivAvatar = setInterval(function () {
      if (!G.ren || G.suelto) return;        /* liberado: no se toca nada */
      var id = idElegido();
      if (id !== G.id) cargarAvatar(id);
    }, 1000);
  }

  /* para probar a mano: __lobbyPoseCambia('kiba') */
  window.__lobbyObj = function () { return G.obj; };
  window.__lobbyPoseCambia = function (id) { return cargarAvatar(id || idElegido()); };
  window.__lobbyPoseMedir = function () {
    var T = T3(), o = G.obj;
    if (!T || !o) return null;
    var out = { id: G.id, yaw: o.rotation.y, y: +o.position.y.toFixed(3), huesos: {} };
    o.updateMatrixWorld(true);
    var v = new T.Vector3();
    ['Hips', 'Head', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'LeftArm', 'RightArm',
     'LeftForeArm', 'RightForeArm', 'LeftUpLeg', 'RightUpLeg'].forEach(function (n) {
      var b = hueso(o, n);
      if (b) { b.getWorldPosition(v); out.huesos[n] = [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; }
    });
    var m = out.huesos;
    if (m.RightHand && m.Hips) out.manoDerechaCadera = +Math.sqrt(
      Math.pow(m.RightHand[0] - m.Hips[0], 2) + Math.pow(m.RightHand[1] - m.Hips[1], 2) +
      Math.pow(m.RightHand[2] - m.Hips[2], 2)).toFixed(3);
    return out;
  };

  window.__personajeLobby = {
    pinta: function (ctx, w, h, bob, p) {
      if (pinta(ctx, w, h, bob, p)) return true;
      if (previo && previo.pinta) { try { return previo.pinta(ctx, w, h, bob, p); } catch (e) { return false; } }
      return false;
    },
    estado: function () {
      return { pose: true, id: G.id, listo: G.listo, fallo: G.fallo, paso: G.paso,
        suelto: !!G.suelto, renderer: !!G.ren, escena: !!G.esc, modelo: !!G.obj,
        contextoPerdido: !!G.contextoPerdido, timers: (G.ivAvatar ? 1 : 0) };
    }
  };

  /* ---------- el lobby no se muestra hasta que la pose esta dibujada ----------
     inicio-directo.js marca body.lb-listo y quita la cortina en el mismo cuadro.
     Aqui se retiene esa marca hasta que la pose esta puesta: el fondo es el mismo
     color, asi que el jugador no ve un lobby a medias. Si la pose falla o tarda
     mas de 4,5 s, se suelta igual. */
  var retenido = false, soltadoPose = false;
  function retener() {
    if (soltadoPose || retenido) return;
    if (!document.body || !document.body.classList.contains('lb-listo')) return;
    retenido = true;
    try { document.body.classList.remove('lb-listo'); } catch (e) {}
  }
  function soltarLobby() {
    if (soltadoPose) return;
    soltadoPose = true;
    try { document.body.classList.add('lb-listo'); } catch (e) {}
  }
  function vigilarListo() {
    try {
      new MutationObserver(function () {
        if (!soltadoPose) retener();
        try { revisarMundo(); } catch (e) {}
      }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    retener();
    setTimeout(function () { if (!soltadoPose) soltarLobby(); }, 4500);
  }

  /* una sola instancia de Three: si el motor trae la suya, se adopta y se suelta la propia */
  var miThree = null;
  function adoptarThree() {
    var T = window.THREE;
    if (!T) return;
    if (!miThree) { miThree = T; return; }
    if (T === miThree) return;
    var tenia = !!G.ren;
    miThree = T;
    if (!tenia) return;
    /* si el mundo esta arriba o el lobby no se ve, no se vuelve a encender */
    if (mundoArriba() || !lobbyVisible()) { liberar(); return; }
    liberar(); G.fallo = false; G.suelto = false; montarEscena(); cargarAvatar(idElegido());
  }
  setInterval(adoptarThree, 300);

  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(arrancar, 0);
  else window.addEventListener('load', function () { setTimeout(arrancar, 0); });
  vigilarListo();
})();
