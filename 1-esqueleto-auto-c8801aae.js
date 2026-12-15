/* Mundo Cubos - HUESOS Y MOVIMIENTO PARA PERSONAJES QUE LLEGAN SIN ESQUELETO
   ------------------------------------------------------------------------
   Lo que hace, en una frase: cuando se carga un personaje, mira si trae el
   esqueleto humanoide completo; si no lo trae, se lo arma (huesos estandar en
   su lugar, medidos sobre la malla real), pega cada parte del cuerpo a su hueso
   y le deja un mezclador con tres movimientos: quieto, caminar y un emote.

   Por que existe: los 26 personajes de hoy ya vienen bien armados, pero cada
   personaje nuevo depende de que quien lo hizo le haya puesto huesos. Sam pidio
   un sistema que este ahi y les de huesos y movimiento a los que no los traen.

   Como se engancha (sin tocar los archivos que ya funcionan):
     1. THREE.GLTFLoader.prototype.load  -> el personaje del jugador (personaje.js),
        la copia del lobby (lobby-pose-avatar.js), mascotas y cualquier carga que
        use el cargador del juego. Se arma ANTES de entregar el modelo, asi el
        lobby y el juego lo posan como a cualquier otro.
     2. window.__avatares.puesto (biblioteca/avatares.js) -> los personajes que
        pasean por el mundo. A esos ademas se les pone el mezclador (quieto /
        caminar / emote) porque el motor solo anima al muñeco articulado.

   Lo que NO hace: no toca a un personaje que ya trae su esqueleto (lo mide y se
   aparta), no toca al muñeco articulado, ni el pad, ni los bloques, ni la partida.
   Y si el cuerpo no es humanoide (un taco, una piña), no le inventa huesos: lo
   deja como esta y lo dice en el reporte.

   Diagnostico: window.__esqueletoAuto.estado()   -> que personaje, que se hizo
                window.__esqueletoAuto.procesar(o) -> armarlo a mano
                window.__esqueletoAuto.mover(o,'caminar'|'quieto'|'emote')
                window.__esqueletoAuto.deformacion(o) -> cuanto se estira la malla
*/
(function () {
  'use strict';
  if (window.__esqueletoAuto) return;

  var T = window.THREE;
  if (!T || !T.Bone || !T.SkinnedMesh) { return; }
  window.__esqueletoAuto = 1;

  /* El juego y el lobby buscan los huesos por los nombres de siempre (Hips,
     Spine, LeftArm...). El esqueleto anatomico usa los nombres reales, asi que
     aqui queda la traduccion: cuando una busqueda no encuentra el nombre viejo,
     se prueba el nombre anatomico que le toca. Solo cambia lo que antes no
     existia: un personaje que ya trae sus huesos resuelve igual que siempre. */
  var TRADUCE = {
    hips: 'Sacrum', spine: 'L3', spine1: 'T12', spine2: 'T8', spine3: 'T4',
    neck: 'C4', neck1: 'C2', head: 'Occipital', headtopend: 'Frontal', jaw: 'Mandible',
    lefteye: 'LeftLacrimal', righteye: 'RightLacrimal',
    leftshoulder: 'LeftClavicle', rightshoulder: 'RightClavicle',
    leftarm: 'LeftHumerus', rightarm: 'RightHumerus',
    leftarmtwist: 'LeftHumerus', rightarmtwist: 'RightHumerus',
    leftforearm: 'LeftUlna', rightforearm: 'RightUlna',
    leftforearmtwist: 'LeftUlna', rightforearmtwist: 'RightUlna',
    lefthand: 'LeftCarpalCapitate', righthand: 'RightCarpalCapitate',
    leftupleg: 'LeftFemur', rightupleg: 'RightFemur',
    leftuplegtwist: 'LeftFemur', rightuplegtwist: 'RightFemur',
    leftleg: 'LeftTibia', rightleg: 'RightTibia',
    leftlegtwist: 'LeftTibia', rightlegtwist: 'RightTibia',
    leftfoot: 'LeftTarsalTalus', rightfoot: 'RightTarsalTalus',
    lefttoebase: 'LeftMetatarsal1', righttoebase: 'RightMetatarsal1',
    lefttoeend: 'LeftFootPhalanx1_2', righttoeend: 'RightFootPhalanx1_2'
  };
  function claveHueso(n) {
    return String(n || '').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^mixamorig/, '');
  }
  (function () {
    var proto = T.Object3D && T.Object3D.prototype;
    if (!proto || !proto.getObjectByName || proto.getObjectByName.__traduce) return;
    var original = proto.getObjectByName;
    var traducido = function (nombre) {
      var r = original.call(this, nombre);
      if (r) return r;
      var otro = TRADUCE[claveHueso(nombre)];
      return otro ? original.call(this, otro) : r;
    };
    traducido.__traduce = true;
    proto.getObjectByName = traducido;
  })();

  /* ---------- nombres ---------- */

  /* Los 22 huesos del estandar que usa el juego (Mixamo). El nucleo son 20: los
     dedos de los pies se agregan si el cuerpo los necesita. */
  var NUCLEO = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
    'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
    'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
    'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];
  var DEDOS = ['LeftToeBase', 'RightToeBase'];

  /* glTFLoader borra los ':' y algunos modelos traen dos prefijos
     (vis_char_002:mixamorig:Hips). Misma limpieza que usa el resto del juego. */
  function norm(n) {
    var s = String(n || '').toLowerCase();
    s = s.replace(/^[^:]*:/, '');
    var i = s.lastIndexOf('mixamorig');
    if (i >= 0) s = s.slice(i + 9);
    return s.replace(/[^a-z0-9]/g, '');
  }
  function canon(n) {
    var s = String(n || '');
    var k = norm(s);
    for (var i = 0; i < NUCLEO.length; i++) if (norm(NUCLEO[i]) === k) return NUCLEO[i];
    for (var j = 0; j < DEDOS.length; j++) if (norm(DEDOS[j]) === k) return DEDOS[j];
    return '';
  }

  /* ---------- 1. revisar que trae ---------- */

  function analizar(raiz) {
    var huesos = {}, pieles = 0, mallas = 0, total = 0, faltan = [];
    if (!raiz || !raiz.traverse) return { completo: false, huesos: huesos, faltan: NUCLEO.slice(), mallas: 0, pieles: 0 };
    raiz.traverse(function (o) {
      if (o.isBone) {
        total++;
        var c = canon(o.name);
        if (c && !huesos[c]) huesos[c] = o;
      }
      if (o.isSkinnedMesh) pieles++;
      if (o.isMesh) mallas++;
    });
    for (var i = 0; i < NUCLEO.length; i++) if (!huesos[NUCLEO[i]]) faltan.push(NUCLEO[i]);
    return {
      completo: faltan.length === 0 && pieles > 0,
      huesos: huesos, faltan: faltan, mallas: mallas, pieles: pieles, totalHuesos: total
    };
  }

  /* ---------- 2. medir el cuerpo ---------- */

  /* Junta los vertices de todas las mallas estaticas en el espacio de la raiz,
     sin guardar todo: se muestrea para que un modelo de 40.000 vertices no cueste. */
  function muestrear(raiz, maxPuntos) {
    raiz.updateMatrixWorld(true);
    var inv = new T.Matrix4().copy(raiz.matrixWorld).invert();
    var pts = [], mallas = [], caja = new T.Box3(), v = new T.Vector3();
    raiz.traverse(function (m) {
      if (!m.isMesh || m.isSkinnedMesh) return;
      if (!m.geometry || !m.geometry.attributes || !m.geometry.attributes.position) return;
      var rel = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld);
      mallas.push({ malla: m, rel: rel });
      var pos = m.geometry.attributes.position, n = pos.count;
      var paso = Math.max(1, Math.floor(n / (maxPuntos || 6000)));
      for (var i = 0; i < n; i += paso) {
        v.fromBufferAttribute(pos, i).applyMatrix4(rel);
        pts.push({ x: v.x, y: v.y, z: v.z });
        caja.expandByPoint(v);
      }
    });
    return { pts: pts, mallas: mallas, caja: caja };
  }

  /* Medidas del cuerpo en "unidades de altura": la cabeza arriba, los pies abajo.
     Todo lo que sigue se calcula con esto, asi sirve igual para un personaje de
     1,80 m que para uno de 15 cm. */
  /* Los puntos de giro salen del propio modelo, no de proporciones humanas.
     Una cadera al 52% del alto sirve para un cuerpo de ocho cabezas, pero en un
     personaje de bloques (piernas cortas, cabeza grande) deja las cajas girando
     en el aire. Aqui se mide, banda por banda, donde termina la separacion de
     las piernas (cadera), donde el cuerpo es mas ancho (hombro) y donde se
     angosta antes de la cabeza (cuello). Devuelve fracciones del alto. */
  function puntosClave(pts, c) {
    var alto = c.max.y - c.min.y;
    if (!(alto > 1e-6) || !pts || pts.length < 24) return null;
    var N = 48, b = [], i, j;
    for (i = 0; i < N; i++) b.push({ y0: c.min.y + alto * i / N, y1: c.min.y + alto * (i + 1) / N, xs: [] });
    for (i = 0; i < pts.length; i++) {
      var p = pts[i], k = Math.floor((p.y - c.min.y) / alto * N);
      if (k < 0) k = 0; if (k >= N) k = N - 1;
      b[k].xs.push(p.x);
    }
    var anchoMax = 0;
    for (i = 0; i < N; i++) {
      var xs = b[i].xs.sort(function (a, d2) { return a - d2; });
      b[i].ancho = xs.length ? xs[xs.length - 1] - xs[0] : 0;
      var hueco = 0;
      for (j = 1; j < xs.length; j++) { var dd = xs[j] - xs[j - 1]; if (dd > hueco) hueco = dd; }
      b[i].hueco = hueco;
      if (b[i].ancho > anchoMax) anchoMax = b[i].ancho;
    }
    if (!(anchoMax > 0)) return null;

    /* cadera: la ultima banda de abajo que todavia tiene hueco en medio (las
       piernas separadas) antes de que el cuerpo se vuelva un solo bloque */
    var yCadera = null;
    for (i = 0; i < N; i++) {
      if (b[i].ancho > anchoMax * 0.80) break;
      if (b[i].hueco > anchoMax * 0.08) yCadera = b[i].y1;
    }
    /* hombro: la banda mas ancha */
    var yHombro = null, mejor = 0;
    for (i = 0; i < N; i++) if (b[i].ancho > mejor) { mejor = b[i].ancho; yHombro = b[i].y0; }
    /* cuello: la banda mas angosta del tercio de arriba */
    var yCuello = null, angosto = Infinity;
    for (i = Math.floor(N * 0.60); i < N; i++) {
      if (b[i].ancho > 0 && b[i].ancho < angosto) { angosto = b[i].ancho; yCuello = b[i].y0; }
    }
    if (yCadera === null || yHombro === null || yCuello === null) return null;
    if (!(yCadera < yHombro && yCuello > yHombro * 0.9)) return null;

    /* tobillo: la banda donde el ancho de abajo deja de crecer (el pie) */
    var yTobillo = c.min.y + alto * 0.06;
    /* muneca: el punto mas bajo de lo que sobresale a los lados (los brazos) */
    var yMuneca = null, xBrazo = 0;
    for (i = 0; i < pts.length; i++) {
      var q = pts[i];
      if (q.y > yHombro) continue;
      var xr = Math.abs(q.x - c.min.x - (c.max.x - c.min.x) / 2) / alto;
      if (xr > 0.16) { if (yMuneca === null || q.y < yMuneca) yMuneca = q.y; if (xr > xBrazo) xBrazo = xr; }
    }
    var f = function (y) { return (y - c.min.y) / alto; };
    var fCadera = f(yCadera), fHombro = f(yHombro), fCuello = f(yCuello);
    var fMuneca = yMuneca === null ? Math.max(fCadera * 0.75, fHombro - 0.30) : f(yMuneca);
    if (!(fMuneca < fHombro)) fMuneca = fHombro - 0.25;
    return {
      cadera: fCadera,
      hombro: fHombro,
      cuello: fCuello,
      cabeza: Math.min(0.97, fCuello + (0.985 - fCuello) * 0.35),
      rodilla: fCadera - (fCadera - f(yTobillo)) * 0.52,
      tobillo: f(yTobillo),
      muneca: fMuneca,
      codo: (fHombro + fMuneca) / 2,
      xBrazo: Math.max(0.09, Math.min(0.35, xBrazo))
    };
  }

  function medir(m) {
    var c = m.caja, pts = m.pts;
    if (!pts.length || c.isEmpty()) return null;
    var alto = c.max.y - c.min.y;
    if (!(alto > 1e-6)) return null;
    var cx = (c.min.x + c.max.x) / 2, cz = (c.min.z + c.max.z) / 2;
    function ny(p) { return (p.y - c.min.y) / alto; }
    function nx(p) { return (p.x - cx) / alto; }
    function nz(p) { return (p.z - cz) / alto; }

    /* El ancho del torso se mide del propio cuerpo, no con un numero fijo: en un
       personaje de bloques el torso es angosto respecto del alto y con las bandas
       fijas (0.10 y 0.20) no quedaba ni un punto de tronco y los brazos parecian
       cortos, asi que el cuerpo se rechazaba. */
    var pc0 = puntosClave(pts, c);
    var anchoTorso = 0;
    if (pc0) {
      var enTorso = [];
      for (var q0 = 0; q0 < pts.length; q0++) {
        var y0 = ny(pts[q0]);
        if (y0 > pc0.cadera && y0 < pc0.hombro) enTorso.push(Math.abs(nx(pts[q0])));
      }
      if (enTorso.length) { enTorso.sort(function (a2, b2) { return a2 - b2; }); anchoTorso = enTorso[Math.floor(enTorso.length * 0.90)]; }
    }
    var limTronco = anchoTorso ? anchoTorso * 0.92 : 0.10;
    var limBrazo = anchoTorso ? anchoTorso * 1.04 : 0.20;
    var yArriba0 = pc0 ? Math.max(pc0.cadera + 0.05, pc0.hombro - 0.25) : 0.55;
    var yArriba1 = pc0 ? Math.min(0.99, pc0.cuello + 0.06) : 0.95;
    var abajo = [], izq = [], der = [], medio = [], arribaIzq = [], arribaDer = [], cabeza = [], tronco = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], y = ny(p), x = nx(p);
      if (y < 0.45) {
        abajo.push(p);
        if (x > 0.02) izq.push(p); else if (x < -0.02) der.push(p); else medio.push(p);
      }
      if (y > yArriba0 && y < yArriba1) {
        if (x > limBrazo) arribaIzq.push(p);
        if (x < -limBrazo) arribaDer.push(p);
        if (Math.abs(x) < limTronco) tronco.push(p);
      }
      if (y > 0.85) cabeza.push(p);
    }

    function mediana(lista, f) {
      if (!lista.length) return 0;
      var a = lista.map(f).sort(function (x, y) { return x - y; });
      return a[Math.floor(a.length / 2)];
    }
    function p95(lista, f) {
      if (!lista.length) return 0;
      var a = lista.map(f).sort(function (x, y) { return x - y; });
      return a[Math.min(a.length - 1, Math.floor(a.length * 0.95))];
    }

    var pies = [], anchos = [];
    for (var q = 0; q < pts.length; q++) { if (ny(pts[q]) < 0.15) pies.push(pts[q]); }
    var anchoPies = 0;
    if (pies.length) {
      var x0 = Infinity, x1 = -Infinity;
      for (var w = 0; w < pies.length; w++) { var xv = nx(pies[w]); if (xv < x0) x0 = xv; if (xv > x1) x1 = xv; }
      anchoPies = x1 - x0;
    }
    /* ancho de la cabeza contra el de los hombros: sirve para saber cuanto hay
       que bajarle el giro del cuello y la cabeza cuando el cuerpo no es el
       estandar (una cabeza grande gira mucho mas con el mismo angulo) */
    var anchoCabeza = 0, anchoHombros = 0;
    (function () {
      var x0 = Infinity, x1 = -Infinity, s0 = Infinity, s1 = -Infinity;
      for (var q = 0; q < pts.length; q++) {
        var y = ny(pts[q]), x = nx(pts[q]);
        if (y > 0.86) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
        if (y > 0.72 && y < 0.80) { if (x < s0) s0 = x; if (x > s1) s1 = x; }
      }
      if (x1 > x0) anchoCabeza = x1 - x0;
      if (s1 > s0) anchoHombros = s1 - s0;
    })();
    /* profundidad del torso y de la cabeza (de adelante atras): con esto se
       colocan la columna, las costillas, el esternon y los huesos de la cara */
    var profTorso = 0, profCabeza = 0;
    (function () {
      var zt = [], zc = [];
      var yCad0 = pc0 ? pc0.cadera : 0.47, yHom0 = pc0 ? pc0.hombro : 0.79;
      for (var q2 = 0; q2 < pts.length; q2++) {
        var yy = ny(pts[q2]), zz = Math.abs(nz(pts[q2])), xx = Math.abs(nx(pts[q2]));
        if (yy > yCad0 && yy < yHom0 && xx < limTronco) zt.push(zz);
        if (yy > 0.86) zc.push(zz);
      }
      function p90(a3) { if (!a3.length) return 0; a3.sort(function (p3, q3) { return p3 - q3; }); return a3[Math.floor(a3.length * 0.9)]; }
      profTorso = p90(zt) * 2;
      profCabeza = p90(zc) * 2;
    })();

    var r = {
      alto: alto, min: c.min, max: c.max, cx: cx, cz: cz,
      anchoCabeza: anchoCabeza, anchoHombros: anchoHombros,
      anchoTorso: anchoTorso, profTorso: profTorso, profCabeza: profCabeza,
      ancho: (c.max.x - c.min.x) / alto, anchoAlto: (c.max.x - c.min.x) / alto, anchoPies: anchoPies,
      total: pts.length,
      h: puntosClave(pts, c),
      piernaIzq: izq.length / pts.length, piernaDer: der.length / pts.length, entrepierna: medio.length / pts.length,
      anchoPiernaIzq: mediana(izq, function (p) { return Math.abs(nx(p)); }),
      anchoPiernaDer: mediana(der, function (p) { return Math.abs(nx(p)); }),
      brazoIzq: arribaIzq.length / pts.length, brazoDer: arribaDer.length / pts.length,
      tronco: tronco.length / pts.length, cabeza: cabeza.length / pts.length,
      altoCabeza: cabeza.length ? 1 - Math.min.apply(null, cabeza.map(ny)) : 0,
      // direccion del brazo: del hombro al punto mas lejano de ese lado
      dirIzq: null, dirDer: null, largoBrazoIzq: 0, largoBrazoDer: 0
    };
    function brazo(lista, lado) {
      if (lista.length < 8) return;
      var hombro = { x: lado * 0.085, y: 0.785, z: 0 };
      var suma = { x: 0, y: 0, z: 0 }, lejos = 0;
      for (var i = 0; i < lista.length; i++) {
        var p = lista[i], dx = nx(p) - hombro.x, dy = ny(p) - hombro.y, dz = nz(p);
        var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d > lejos) lejos = d;
      }
      // promedio ponderado por lejania: da el rumbo del brazo entero
      for (var j = 0; j < lista.length; j++) {
        var q = lista[j], ex = nx(q) - hombro.x, ey = ny(q) - hombro.y, ez = nz(q);
        var l = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1e-6;
        var w = l * l;
        suma.x += ex / l * w; suma.y += ey / l * w; suma.z += ez / l * w;
      }
      var sl = Math.sqrt(suma.x * suma.x + suma.y * suma.y + suma.z * suma.z) || 1e-6;
      var dir = { x: suma.x / sl, y: suma.y / sl, z: suma.z / sl };
      if (lado > 0) { r.dirIzq = dir; r.largoBrazoIzq = p95(lista, function (p) {
        var dx = nx(p) - hombro.x, dy = ny(p) - hombro.y, dz = nz(p);
        return Math.sqrt(dx * dx + dy * dy + dz * dz); }); }
      else { r.dirDer = dir; r.largoBrazoDer = p95(lista, function (p) {
        var dx = nx(p) - hombro.x, dy = ny(p) - hombro.y, dz = nz(p);
        return Math.sqrt(dx * dx + dy * dy + dz * dz); }); }
    }
    brazo(arribaIzq, 1);
    brazo(arribaDer, -1);
    return r;
  }

  /* ¿Es un cuerpo humanoide? Dos piernas separadas, tronco, cabeza y dos brazos.
     Un taco o una piña no pasan: tienen el cuerpo entero de una pieza abajo. */
  function pareceHumanoide(d) {
    var fallos = [];
    if (!d) return { si: false, fallos: ['sin geometria'] };
    if (d.piernaIzq < 0.03 || d.piernaDer < 0.03) fallos.push('no se ven dos piernas');
    if (d.entrepierna > 0.22) fallos.push('las piernas no estan separadas');
    if (d.tronco < 0.02) fallos.push('no se ve el tronco');
    if (d.cabeza < 0.005) fallos.push('no se ve la cabeza');
    if (d.brazoIzq < 0.02 || d.brazoDer < 0.02) fallos.push('no se ven dos brazos');
    if (d.largoBrazoIzq < 0.10 || d.largoBrazoDer < 0.10) fallos.push('los brazos son muy cortos');
    if (d.anchoAlto > 1.55) fallos.push('es mucho mas ancho que alto (' + d.anchoAlto.toFixed(2) + ')');
    if (d.anchoPies > 0.95) fallos.push('los pies ocupan todo el ancho (' + d.anchoPies.toFixed(2) + ')');
    return { si: fallos.length === 0, fallos: fallos };
  }

  /* ---------- 2b. los puntos del cuerpo, medidos en las cajas de las piezas ---------- */

  /* Un cuerpo hecho de piezas (el de bloques del creador, una abeja, una rana)
     dice donde estan sus articulaciones con solo mirar sus cajas: la cabeza es
     la pieza de arriba, los brazos las de los costados, las piernas las de
     abajo. Los puntos que salen de la silueta (puntosClave) sirven para un
     cuerpo de una sola pieza; en uno de piezas se equivocan (el hombro caia a
     media pierna), asi que aqui se corrigen con las cajas. */
  function ajustarConPiezas(d, m) {
    if (!d || !m || !m.mallas || m.mallas.length < 2 || m.mallas.length > 60) return d;
    var alto = d.alto, y0 = d.min.y;
    var piezas = [], i;
    for (i = 0; i < m.mallas.length; i++) {
      var it = m.mallas[i];
      if (!it || !it.malla || !it.malla.geometry) continue;
      var caja = new T.Box3().setFromBufferAttribute(it.malla.geometry.attributes.position);
      if (it.rel) caja.applyMatrix4(it.rel);
      if (caja.isEmpty()) continue;
      var cen = caja.getCenter(new T.Vector3());
      piezas.push({
        caja: caja, cx: cen.x, cy: cen.y,
        ancho: caja.max.x - caja.min.x, alto2: caja.max.y - caja.min.y, fondo: caja.max.z - caja.min.z
      });
    }
    if (piezas.length < 2) return d;
    var arriba = -Infinity, abajo = Infinity, anchoTotal = 0;
    var anchoCuerpo = d.max.x - d.min.x;
    for (i = 0; i < piezas.length; i++) {
      if (piezas[i].caja.max.y > arriba) arriba = piezas[i].caja.max.y;
      if (piezas[i].caja.min.y < abajo) abajo = piezas[i].caja.min.y;
      if (piezas[i].ancho > anchoTotal) anchoTotal = piezas[i].ancho;
    }
    var altoReal = arriba - abajo;
    if (!(altoReal > 1e-6)) return d;
    /* el centro del cuerpo, sacado de las piezas y no de la silueta: si el
       centro esta corrido, los brazos se confunden con las piernas */
    var centrosX = [];
    for (i = 0; i < piezas.length; i++) centrosX.push(piezas[i].cx);
    centrosX.sort(function (a, b) { return a - b; });
    var centroX = centrosX[Math.floor(centrosX.length / 2)];

    /* la cabeza: la pieza que llega mas arriba y no es el cuerpo entero */
    var cabeza = null;
    for (i = 0; i < piezas.length; i++) {
      var p = piezas[i];
      if (p.caja.max.y < arriba - altoReal * 0.18) continue;
      if (p.alto2 > altoReal * 0.6) continue;
      if (!cabeza || p.alto2 > cabeza.alto2) cabeza = p;
    }
    /* piernas: las de abajo, angostas y separadas del centro */
    var piernas = [], brazos = [];
    for (i = 0; i < piezas.length; i++) {
      var q = piezas[i];
      if (cabeza && q === cabeza) continue;
      if (q.alto2 > altoReal * 0.75) continue;              // el tronco
      /* arriba de la cabeza no hay ni brazos ni piernas: la capucha, el pelo y
         el copete llegan mas alto que la cabeza y si se colaran, el hombro
         quedaba arriba del craneo */
      if (cabeza && q.caja.max.y > cabeza.caja.min.y) continue;
      var corrimiento = Math.abs(q.cx - centroX);
      if (corrimiento > anchoCuerpo * 0.22 && q.caja.max.y > abajo + altoReal * 0.30) { brazos.push(q); continue; }
      if (q.caja.max.y < abajo + altoReal * 0.45 && corrimiento < anchoCuerpo * 0.35) piernas.push(q);
    }
    /* tronco: la pieza central que queda entre la cabeza y las piernas */
    var tronco = null;
    for (i = 0; i < piezas.length; i++) {
      var t = piezas[i];
      if (t === cabeza) continue;
      if (piernas.indexOf(t) >= 0 || brazos.indexOf(t) >= 0) continue;
      if (!tronco || t.alto2 > tronco.alto2) tronco = t;
    }
    var h = d.h || (d.h = {});
    if (cabeza) {
      h.cabeza = (cabeza.caja.min.y - y0) / alto;
      d.anchoCabeza = cabeza.ancho / alto;
      d.profCabeza = cabeza.fondo / alto;
      h.cuello = Math.min(0.99, h.cabeza - Math.min(0.02, cabeza.alto2 / alto * 0.12));
    }
    if (brazos.length) {
      var topeBrazos = -Infinity;
      for (i = 0; i < brazos.length; i++) if (brazos[i].caja.max.y > topeBrazos) topeBrazos = brazos[i].caja.max.y;
      h.hombro = (topeBrazos - y0) / alto;
      /* la muneca es el punto mas bajo del brazo entero (manga de arriba, manga
         de abajo y puno), no la de una sola pieza: si se toma una pieza suelta,
         los huesos del brazo quedan cortos y el puno se cuelga de la pierna */
      var finBrazos = Infinity;
      for (i = 0; i < brazos.length; i++) if (brazos[i].caja.min.y < finBrazos) finBrazos = brazos[i].caja.min.y;
      h.muneca = Math.max((finBrazos - y0) / alto + 0.012, 0.02);
    }
    if (piernas.length) {
      var topePiernas = -Infinity, finPiernas = Infinity;
      for (i = 0; i < piernas.length; i++) {
        if (piernas[i].caja.max.y > topePiernas) topePiernas = piernas[i].caja.max.y;
        if (piernas[i].caja.min.y < finPiernas) finPiernas = piernas[i].caja.min.y;
      }
      h.cadera = (topePiernas - y0) / alto;
      h.tobillo = (finPiernas - y0) / alto + 0.02;
      h.rodilla = h.tobillo + (h.cadera - h.tobillo) * 0.52;
    }
    if (piernas.length) {
      var sumaIzq = 0, sumaDer = 0, nIzq = 0, nDer = 0;
      for (i = 0; i < piernas.length; i++) {
        var px = piernas[i].cx - d.cx;
        if (px > 0) { sumaIzq += Math.abs(px); nIzq++; } else { sumaDer += Math.abs(px); nDer++; }
      }
      if (nIzq) d.xPiernaIzq = (sumaIzq / nIzq) / alto;
      if (nDer) d.xPiernaDer = (sumaDer / nDer) / alto;
    }
    if (tronco) {
      d.anchoTorso = tronco.ancho / alto;
      d.profTorso = tronco.fondo / alto;
      if (brazos.length) {
        var anchosBrazos = 0;
        for (i = 0; i < brazos.length; i++) anchosBrazos = Math.max(anchosBrazos, brazos[i].ancho);
        if (anchosBrazos > 0) d.anchoBrazo = anchosBrazos / alto;
      }
    }
    /* el alto y el centro tambien se toman de las piezas: si la silueta los
       midio mal, todos los huesos quedan corridos aunque los puntos esten bien */
    d.alto = altoReal;
    d.min = { x: d.min.x, y: abajo, z: d.min.z };
    d.max = { x: d.max.x, y: arriba, z: d.max.z };
    if (cabeza) {
      d.cx = cabeza.cx;
      d.cz = cabeza.caja.getCenter(new T.Vector3()).z;
    } else if (tronco) {
      d.cx = tronco.cx;
    }
    d.h = h;
    d.debugPiezas = {
      centroX: +centroX.toFixed(2), anchoCuerpo: +anchoCuerpo.toFixed(2), abajo: +abajo.toFixed(2), arriba: +arriba.toFixed(2),
      cajas: piezas.map(function (p) { return [+p.cx.toFixed(2), +p.caja.max.y.toFixed(2), +p.alto2.toFixed(2)]; }),
      brazos: brazos.map(function (p) { return +p.cx.toFixed(2); }),
      piernas: piernas.map(function (p) { return +p.cx.toFixed(2); })
    };
    d.piezasMedidas = piezas.length;
    return d;
  }

  /* ---------- 3. armar el esqueleto ---------- */

  /* El cuerpo humano de verdad tiene 206 huesos en el adulto: 80 en el eje
     (craneo 28 con los seis del oido, hioides 1, columna 26, costillas 24 y
     esternon 1) y 126 en las extremidades (64 en los brazos, 62 en las piernas).
     Aqui se arman los 206, cada uno con su nombre y colgado de su padre real, y
     todos colocados midiendo la malla del propio personaje.

     Dos cosas que conviene tener claras:
     - El dibujo no cambia: cada hueso se pone donde ya estaba el cuerpo, asi que
       en reposo la malla se ve igual que antes de armar nada.
     - No todos cargan peso. Mueven la malla las articulaciones (columna, humero,
       ulna, radio, femur, tibia, astragalo, metacarpianos, falanges). El craneo,
       las costillas, los huesecillos del oido y la mandibula van dentro sin tocar
       el dibujo: si la mandibula moviera la cara, la foto de la cara se
       deformaria.

     Los nombres viejos que busca el juego (Hips, Spine, LeftArm...) quedan
     traducidos al mismo hueso: Hips es el sacro, Spine la lumbar, LeftArm el
     humero, LeftForeArm la ulna (el radio gira sobre ella, que es como es la
     pronacion), LeftFoot el astragalo. */
  var HUESOS_CUERPO = 206;

  function armarHuesos(contenedor, d) {
    var alto = d.alto;
    var X = function (v) { return d.cx + v * alto; };
    var Y = function (v) { return d.min.y + v * alto; };
    var Z = function (v) { return d.cz + v * alto; };
    var h = d.h || {};
    var fCad = h.cadera || 0.52, fHom = h.hombro || 0.79, fCue = h.cuello || 0.815;
    var fCab = h.cabeza || 0.87, fRod = h.rodilla || 0.28, fTob = h.tobillo || 0.06;
    var tope = 0.985;
    var ht = Math.max(0.05, (d.anchoTorso || 0.20) / 2);
    var pt = Math.max(0.02, (d.profTorso || 0.10) / 2);
    var hc = Math.max(0.04, (d.anchoCabeza || 0.24) / 2);
    var pc = Math.max(0.02, (d.profCabeza || 0.12) / 2);
    var huesos = {}, orden = [], alias = {};

    function hueso(nombre, padre, c, fin, opts) {
      opts = opts || {};
      var b = new T.Bone();
      b.name = nombre;
      b.userData.abs = { x: c[0], y: c[1], z: c[2] };
      b.userData.finLocal = { x: fin[0] - c[0], y: fin[1] - c[1], z: fin[2] - c[2] };
      b.userData.zona = opts.zona || 'tronco';
      b.userData.pesa = opts.pesa !== false;
      b.userData.primario = opts.primario === true;
      b.userData.lado = opts.lado || 0;
      if (padre) {
        var pa = padre.userData.abs;
        b.position.set(c[0] - pa.x, c[1] - pa.y, c[2] - pa.z);
        padre.add(b);
      } else {
        b.position.set(c[0], c[1], c[2]);
      }
      huesos[nombre] = b;
      orden.push(b);
      if (opts.alias) {
        for (var i = 0; i < opts.alias.length; i++) {
          alias[opts.alias[i]] = nombre;
          huesos[opts.alias[i]] = b;
        }
      }
      return b;
    }

    /* --- el eje: columna (26) --- */
    var sacro = hueso('Sacrum', null,
      [X(0), Y(fCad), Z(-0.30 * pt)], [X(0), Y(fCad + 0.03), Z(-0.25 * pt)],
      { zona: 'tronco', pesa: true, alias: ['Hips'] });
    hueso('Coccyx', sacro,
      [X(0), Y(fCad - 0.012), Z(-0.40 * pt)], [X(0), Y(fCad - 0.04), Z(-0.50 * pt)],
      { zona: 'tronco', pesa: false });

    var yL5 = fCad + 0.015, yL1 = fCad + (fHom - fCad) * 0.42;
    var yT12 = yL1 + (fHom - fCad) * 0.02, yT1 = fHom - 0.015;
    var yC7 = fCue, yC1 = fCue + Math.max(0.012, (fCab - fCue) * 0.62);

    var dorsal = [], cervical = [], i, y0, y1, b, num;
    var padre = sacro;
    for (i = 0; i < 5; i++) {
      y0 = yL5 + (yL1 - yL5) * i / 5;
      y1 = yL5 + (yL1 - yL5) * (i + 1) / 5;
      num = 5 - i;
      b = hueso('L' + num, padre, [X(0), Y(y0), Z(-0.30 * pt)], [X(0), Y(y1), Z(-0.26 * pt)],
        { zona: 'tronco', pesa: true, primario: (num === 3), alias: (num === 3 ? ['Spine'] : null) });
      padre = b;
    }
    for (i = 0; i < 12; i++) {
      y0 = yT12 + (yT1 - yT12) * i / 12;
      y1 = yT12 + (yT1 - yT12) * (i + 1) / 12;
      num = 12 - i;
      b = hueso('T' + num, padre, [X(0), Y(y0), Z(-0.45 * pt)], [X(0), Y(y1), Z(-0.50 * pt)],
        { zona: 'tronco', pesa: true, alias: (num === 12 ? ['Spine1'] : (num === 8 ? ['Spine2'] : (num === 4 ? ['Spine3'] : null))) });
      dorsal.push(b);
      padre = b;
    }
    for (i = 0; i < 7; i++) {
      y0 = yC7 + (yC1 - yC7) * i / 7;
      y1 = yC7 + (yC1 - yC7) * (i + 1) / 7;
      num = 7 - i;
      b = hueso('C' + num, padre, [X(0), Y(y0), Z(-0.22 * pt)], [X(0), Y(y1), Z(-0.12 * pt)],
        { zona: 'cuello', pesa: true, alias: (num === 4 ? ['Neck'] : (num === 2 ? ['Neck1'] : null)) });
      cervical.push(b);
      padre = b;
    }

    /* --- craneo (28): 8 del craneo, 14 de la cara y los 6 del oido --- */
    var c1 = cervical[6];
    var fa = tope - fCab;
    var occ = hueso('Occipital', c1,
      [X(0), Y(fCab), Z(-0.55 * pc)], [X(0), Y(fCab + fa * 0.35), Z(-0.45 * pc)],
      { zona: 'cabeza', pesa: true, primario: true, alias: ['Head'] });
    var esf = hueso('Sphenoid', occ,
      [X(0), Y(fCab + fa * 0.42), Z(-0.10 * pc)], [X(0), Y(fCab + fa * 0.50), Z(0.15 * pc)],
      { zona: 'cabeza', pesa: false });
    hueso('Frontal', esf,
      [X(0), Y(fCab + fa * 0.78), Z(0.28 * pc)], [X(0), Y(fCab + fa * 0.96), Z(0.40 * pc)],
      { zona: 'cabeza', pesa: false, alias: ['HeadTop_End'] });
    hueso('Ethmoid', esf,
      [X(0), Y(fCab + fa * 0.55), Z(0.18 * pc)], [X(0), Y(fCab + fa * 0.60), Z(0.30 * pc)],
      { zona: 'cabeza', pesa: false });
    var parietal = [], temporal = [];
    for (var sd = 0; sd < 2; sd++) {
      var S = sd === 0 ? 'Left' : 'Right', g = sd === 0 ? 1 : -1;
      parietal.push(hueso(S + 'Parietal', esf,
        [X(g * 0.55 * hc), Y(fCab + fa * 0.86), Z(-0.20 * pc)], [X(g * 0.45 * hc), Y(fCab + fa * 0.98), Z(0.05 * pc)],
        { zona: 'cabeza', pesa: false, lado: g }));
      temporal.push(hueso(S + 'Temporal', esf,
        [X(g * 0.92 * hc), Y(fCab + fa * 0.40), Z(-0.25 * pc)], [X(g * 0.90 * hc), Y(fCab + fa * 0.52), Z(0.20 * pc)],
        { zona: 'cabeza', pesa: false, lado: g }));
    }
    var maxilas = {};
    for (var sdM = 0; sdM < 2; sdM++) {
      var SM = sdM === 0 ? 'Left' : 'Right', gM = sdM === 0 ? 1 : -1;
      maxilas[SM] = hueso(SM + 'Maxilla', esf,
        [X(gM * 0.24 * hc), Y(fCab + fa * 0.30), Z(0.42 * pc)], [X(gM * 0.30 * hc), Y(fCab + fa * 0.36), Z(0.55 * pc)],
        { zona: 'cabeza', pesa: false, lado: gM });
    }
    hueso('Mandible', esf,
      [X(0), Y(fCab + fa * 0.10), Z(0.35 * pc)], [X(0), Y(fCab + fa * 0.04), Z(0.55 * pc)],
      { zona: 'cabeza', pesa: false, alias: ['Jaw'] });
    hueso('Vomer', esf,
      [X(0), Y(fCab + fa * 0.26), Z(0.30 * pc)], [X(0), Y(fCab + fa * 0.22), Z(0.45 * pc)],
      { zona: 'cabeza', pesa: false });
    hueso('Hyoid', esf,
      [X(0), Y(fCab - 0.005), Z(0.22 * pc)], [X(0), Y(fCab - 0.015), Z(0.30 * pc)],
      { zona: 'cabeza', pesa: false });
    for (var sd2 = 0; sd2 < 2; sd2++) {
      var S2 = sd2 === 0 ? 'Left' : 'Right', g2 = sd2 === 0 ? 1 : -1;
      hueso(S2 + 'Zygomatic', maxilas[S2],
        [X(g2 * 0.60 * hc), Y(fCab + fa * 0.42), Z(0.34 * pc)], [X(g2 * 0.75 * hc), Y(fCab + fa * 0.45), Z(0.30 * pc)],
        { zona: 'cabeza', pesa: false, lado: g2 });
      hueso(S2 + 'Nasal', maxilas[S2],
        [X(g2 * 0.16 * hc), Y(fCab + fa * 0.52), Z(0.48 * pc)], [X(g2 * 0.16 * hc), Y(fCab + fa * 0.46), Z(0.50 * pc)],
        { zona: 'cabeza', pesa: false, lado: g2 });
      hueso(S2 + 'Lacrimal', maxilas[S2],
        [X(g2 * 0.34 * hc), Y(fCab + fa * 0.50), Z(0.44 * pc)], [X(g2 * 0.40 * hc), Y(fCab + fa * 0.46), Z(0.42 * pc)],
        { zona: 'cabeza', pesa: false, lado: g2, alias: [S2 + 'Eye'] });
      hueso(S2 + 'Palatine', maxilas[S2],
        [X(g2 * 0.22 * hc), Y(fCab + fa * 0.20), Z(0.30 * pc)], [X(g2 * 0.30 * hc), Y(fCab + fa * 0.18), Z(0.22 * pc)],
        { zona: 'cabeza', pesa: false, lado: g2 });
      hueso(S2 + 'InferiorConcha', maxilas[S2],
        [X(g2 * 0.20 * hc), Y(fCab + fa * 0.34), Z(0.36 * pc)], [X(g2 * 0.26 * hc), Y(fCab + fa * 0.32), Z(0.34 * pc)],
        { zona: 'cabeza', pesa: false, lado: g2 });
      var martillo = hueso(S2 + 'Malleus', temporal[sd2],
        [X(g2 * 0.84 * hc), Y(fCab + fa * 0.44), Z(-0.05 * pc)], [X(g2 * 0.80 * hc), Y(fCab + fa * 0.44), Z(0.00)],
        { zona: 'cabeza', pesa: false, lado: g2 });
      var yunque = hueso(S2 + 'Incus', martillo,
        [X(g2 * 0.78 * hc), Y(fCab + fa * 0.44), Z(0.02 * pc)], [X(g2 * 0.74 * hc), Y(fCab + fa * 0.44), Z(0.05 * pc)],
        { zona: 'cabeza', pesa: false, lado: g2 });
      hueso(S2 + 'Stapes', yunque,
        [X(g2 * 0.72 * hc), Y(fCab + fa * 0.44), Z(0.06 * pc)], [X(g2 * 0.70 * hc), Y(fCab + fa * 0.44), Z(0.09 * pc)],
        { zona: 'cabeza', pesa: false, lado: g2 });
    }

    /* --- caja toracica (25): 24 costillas y el esternon --- */
    var esternon = hueso('Sternum', dorsal[11],
      [X(0), Y(fHom - 0.012), Z(0.80 * pt)], [X(0), Y(fCad + (fHom - fCad) * 0.55), Z(0.80 * pt)],
      { zona: 'tronco', pesa: false });
    for (i = 0; i < 12; i++) {
      var vert = dorsal[i], nivel = 12 - i, yv = vert.userData.abs.y, zv = vert.userData.abs.z;
      for (var l = 0; l < 2; l++) {
        var sR = l === 0 ? 'Left' : 'Right', gR = l === 0 ? 1 : -1;
        var anchoR = nivel <= 7 ? 0.85 : (nivel <= 10 ? 0.75 : 0.55);
        var frenteR = nivel <= 7 ? 0.78 : (nivel <= 10 ? 0.55 : 0.15);
        hueso(sR + 'Rib' + nivel, vert,
          [X(gR * 0.06 * ht), yv, zv],
          [X(gR * anchoR * ht), yv - 0.012, Z(frenteR * pt)],
          { zona: 'tronco', pesa: false, lado: gR });
      }
    }

    /* --- brazos y piernas (126) --- */
    var reposoBrazo = {};
    var lados = [
      { s: 'Left', sg: 1, dir: d.dirIzq, largo: d.largoBrazoIzq, pierna: d.xPiernaIzq || d.anchoPiernaIzq || 0.075 },
      { s: 'Right', sg: -1, dir: d.dirDer, largo: d.largoBrazoDer, pierna: d.xPiernaDer || d.anchoPiernaDer || 0.075 }
    ];
    for (var q = 0; q < 2; q++) {
      var L = lados[q], s = L.s, sg = L.sg;
      var dir = { x: sg * 0.18, y: -1, z: 0.02 };
      if (L.dir && L.dir.y < -0.75) dir = { x: sg * 0.18, y: -1, z: L.dir.z || 0.02 };
      var dl = Math.sqrt(dir.x * dir.x + dir.y * dir.y + dir.z * dir.z) || 1;
      dir = { x: dir.x / dl, y: dir.y / dl, z: dir.z / dl };
      var largo = (h.muneca && fHom > h.muneca)
        ? Math.max(0.12, Math.min(0.60, fHom - h.muneca))
        : Math.max(0.12, Math.min(0.55, L.largo || 0.35));
      var arribaB = 0.42 * largo, anteB = 0.36 * largo, manoB = 0.22 * largo;
      var hx = sg * 0.095;
      var hombroP = [X(hx), Y(fHom), Z(0)];
      function av(base, k) {
        return [base[0] + dir.x * k * alto, base[1] + dir.y * k * alto, base[2] + dir.z * k * alto];
      }
      var clav = hueso(s + 'Clavicle', esternon,
        [X(sg * 0.02), Y(fHom + 0.015), Z(0.45 * pt)], [hombroP[0], hombroP[1], hombroP[2]],
        { zona: 'brazo', lado: sg, pesa: false, alias: [s + 'Shoulder'] });
      var escap = hueso(s + 'Scapula', clav,
        [X(hx), Y(fHom - 0.02), Z(-0.55 * pt)], [X(hx), Y(fHom - 0.09), Z(-0.55 * pt)],
        { zona: 'brazo', lado: sg, pesa: false });
      var humero = hueso(s + 'Humerus', escap, hombroP, av(hombroP, arribaB),
        { zona: 'brazo', lado: sg, pesa: true, primario: true, alias: [s + 'Arm', s + 'ArmTwist'] });
      var codoP = av(hombroP, arribaB);
      var ulna = hueso(s + 'Ulna', humero, codoP, av(hombroP, arribaB + anteB),
        { zona: 'antebrazo', lado: sg, pesa: true, primario: true, alias: [s + 'ForeArm', s + 'ForeArmTwist'] });
      var radio = hueso(s + 'Radius', ulna, av(codoP, 0.02), av(hombroP, arribaB + anteB),
        { zona: 'antebrazo', lado: sg, pesa: true });
      var munecaP = av(hombroP, arribaB + anteB);
      var carpales = ['Scaphoid', 'Lunate', 'Triquetrum', 'Pisiform', 'Trapezium', 'Trapezoid', 'Capitate', 'Hamate'];
      var carp = {};
      for (var ci = 0; ci < carpales.length; ci++) {
        var cn = carpales[ci], fila = ci < 4 ? 0 : 1, col = ci % 4;
        var offZ = (col - 1.5) * 0.55 * manoB;
        var baseC = av(munecaP, (fila === 0 ? 0.04 : 0.14) * manoB);
        carp[cn] = hueso(s + 'Carpal' + cn, radio,
          [baseC[0], baseC[1], baseC[2] + offZ * alto],
          [baseC[0] + dir.x * 0.06 * manoB * alto, baseC[1] + dir.y * 0.06 * manoB * alto, baseC[2] + (offZ + dir.z * 0.06 * manoB) * alto],
          { zona: 'mano', lado: sg, pesa: false, alias: (cn === 'Capitate' ? [s + 'Hand'] : null) });
      }
      var baseMeta = ['Trapezium', 'Trapezoid', 'Capitate', 'Hamate', 'Hamate'];
      for (var mi = 0; mi < 5; mi++) {
        var numD = mi + 1, desp = (mi - 2) * 0.20 * manoB;
        var p0 = av(munecaP, manoB * 0.45), p1 = av(munecaP, manoB * 0.80);
        var metac = hueso(s + 'Metacarpal' + numD, carp[baseMeta[mi]],
          [p0[0], p0[1], p0[2] + desp * alto], [p1[0], p1[1], p1[2] + desp * alto],
          { zona: 'mano', lado: sg, pesa: true });
        var tramosD = numD === 1 ? [0.55, 0.45] : [0.42, 0.33, 0.25];
        var largoD = manoB * 0.95;
        var desde = [p1[0], p1[1], p1[2] + desp * alto], padreF = metac;
        for (var kf = 0; kf < tramosD.length; kf++) {
          var lf = largoD * tramosD[kf];
          var hasta = [desde[0] + dir.x * lf * alto, desde[1] + dir.y * lf * alto, desde[2] + (desp * 0.18 + dir.z * lf) * alto];
          padreF = hueso(s + 'HandPhalanx' + numD + '_' + (kf + 1), padreF, desde, hasta, { zona: 'mano', lado: sg, pesa: true });
          desde = hasta;
        }
      }
      reposoBrazo[s] = dir;

      var px = sg * (L.pierna || 0.075);
      var caderaP = [X(px), Y(fCad), Z(0)], rodillaP = [X(px), Y(fRod), Z(0)], tobilloP = [X(px), Y(fTob), Z(0)];
      var coxal = hueso(s + 'HipBone', sacro,
        [X(sg * 0.035), Y(fCad + 0.02), Z(0)], caderaP,
        { zona: 'tronco', lado: sg, pesa: false });
      var femur = hueso(s + 'Femur', coxal, caderaP, rodillaP,
        { zona: 'muslo', lado: sg, pesa: true, primario: true, alias: [s + 'UpLeg', s + 'UpLegTwist'] });
      hueso(s + 'Patella', femur,
        [X(px), Y(fRod + 0.012), Z(0.02)], [X(px), Y(fRod + 0.016), Z(0.035)],
        { zona: 'pierna', lado: sg, pesa: false });
      var tibia = hueso(s + 'Tibia', femur, rodillaP, tobilloP,
        { zona: 'pierna', lado: sg, pesa: true, primario: true, alias: [s + 'Leg', s + 'LegTwist'] });
      hueso(s + 'Fibula', tibia,
        [X(px + sg * 0.012), Y(fRod - 0.01), Z(-0.01)], [X(px + sg * 0.012), Y(fTob + 0.01), Z(-0.01)],
        { zona: 'pierna', lado: sg, pesa: false });
      var talo = hueso(s + 'TarsalTalus', tibia, tobilloP,
        [X(px), Y(fTob * 0.75), Z(0.02)],
        { zona: 'pie', lado: sg, pesa: true, primario: true, alias: [s + 'Foot'] });
      var calc = hueso(s + 'TarsalCalcaneus', talo,
        [X(px), Y(fTob * 0.70), Z(-0.030)], [X(px), Y(fTob * 0.35), Z(-0.055)],
        { zona: 'pie', lado: sg, pesa: false });
      var navic = hueso(s + 'TarsalNavicular', talo,
        [X(px), Y(fTob * 0.60), Z(0.015)], [X(px), Y(fTob * 0.50), Z(0.030)],
        { zona: 'pie', lado: sg, pesa: false });
      var cuboides = hueso(s + 'TarsalCuboid', calc,
        [X(px + sg * 0.010), Y(fTob * 0.50), Z(-0.010)], [X(px + sg * 0.010), Y(fTob * 0.45), Z(0.015)],
        { zona: 'pie', lado: sg, pesa: false });
      var cunas = [];
      var nombresCuna = ['Medial', 'Intermediate', 'Lateral'];
      for (var cu = 0; cu < 3; cu++) {
        cunas.push(hueso(s + 'TarsalCuneiform' + nombresCuna[cu], navic,
          [X(px + sg * (0.012 - cu * 0.012)), Y(fTob * 0.50), Z(0.030)], [X(px + sg * (0.012 - cu * 0.012)), Y(fTob * 0.45), Z(0.050)],
          { zona: 'pie', lado: sg, pesa: false }));
      }
      var basesMeta = [cunas[0], cunas[0], cunas[1], cunas[2], cuboides];
      for (var mi2 = 0; mi2 < 5; mi2++) {
        var numP = mi2 + 1, xo = (mi2 - 2) * 0.014;
        var mt = hueso(s + 'Metatarsal' + numP, basesMeta[mi2],
          [X(px + sg * xo), Y(fTob * 0.45), Z(0.020)], [X(px + sg * xo), Y(fTob * 0.40), Z(0.070)],
          { zona: 'pie', lado: sg, pesa: true, alias: (numP === 1 ? [s + 'ToeBase'] : null) });
        var tramosP = numP === 1 ? [0.55, 0.45] : [0.42, 0.33, 0.25];
        var desdeP = [X(px + sg * xo), Y(fTob * 0.40), Z(0.070)], padreP = mt;
        for (var kp = 0; kp < tramosP.length; kp++) {
          var lp = 0.050 * tramosP[kp];
          var hastaP = [desdeP[0], desdeP[1], desdeP[2] + lp * alto];
          padreP = hueso(s + 'FootPhalanx' + numP + '_' + (kp + 1), padreP, desdeP, hastaP,
            { zona: 'pie', lado: sg, pesa: true, alias: (numP === 1 && kp === 1 ? [s + 'Toe_End'] : null) });
          desdeP = hastaP;
        }
      }
    }

    contenedor.add(sacro);
    contenedor.updateMatrixWorld(true);
    return {
      huesos: huesos, orden: orden, alias: alias, reposoBrazo: reposoBrazo,
      cadera: sacro, total: orden.length, anatomia: orden.length === HUESOS_CUERPO
    };
  }

  /* ---------- 4. pegar la malla a los huesos ---------- */

  /* Un tramo por hueso: de su posicion a la de su hijo. Es lo que se usa para
     saber que hueso manda en cada vertice. */
  /* Un tramo por hueso: de su cabeza a su cola, en coordenadas de la raiz. Es
     lo que se usa para saber que hueso manda en cada vertice. Los huesos que no
     cargan peso (craneo, costillas, oido) no entran: el dibujo no se toca. */
  function tramos(huesos, raiz, orden) {
    var lista = [];
    raiz.updateMatrixWorld(true);
    var inv = new T.Matrix4().copy(raiz.matrixWorld).invert();
    var pa = new T.Vector3(), pb = new T.Vector3();
    for (var i = 0; i < orden.length; i++) {
      var b = orden[i];
      if (b.userData.pesa === false) continue;
      var fl = b.userData.finLocal;
      if (!fl) continue;
      b.getWorldPosition(pa);
      pb.set(pa.x + fl.x, pa.y + fl.y, pa.z + fl.z);
      pa.applyMatrix4(inv);
      pb.applyMatrix4(inv);
      lista.push({
        nombre: b.name, hueso: b, lado: b.userData.lado || 0,
        zona: b.userData.zona || 'tronco', esqueleto: i, primario: b.userData.primario === true,
        a: pa.clone(), b: pb.clone()
      });
    }
    return lista;
  }

  function distTramo(p, a, b) {
    var abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z;
    var apx = p.x - a.x, apy = p.y - a.y, apz = p.z - a.z;
    var len2 = abx * abx + aby * aby + abz * abz;
    var t = len2 > 1e-12 ? (apx * abx + apy * aby + apz * abz) / len2 : 0;
    if (t < 0) t = 0; else if (t > 1) t = 1;
    var dx = apx - abx * t, dy = apy - aby * t, dz = apz - abz * t;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  /* A que zona del cuerpo pertenece un vertice. Sirve para que un vertice del
     pecho no se pegue a un dedo, y para que el lado izquierdo nunca se pegue a
     un hueso del derecho. */
  function zonaDe(p, d) {
    var y = (p.y - d.min.y) / d.alto, x = (p.x - d.cx) / d.alto;
    var lado = x > 0.02 ? 1 : (x < -0.02 ? -1 : 0);
    var h = d.h || {};
    var yCabeza = h.cuello || 0.855, yCadera = h.cadera || 0.47, yHombro = h.hombro || 0.79;
    /* el ancho del brazo se mide del propio cuerpo: con un numero fijo, en un
       cuerpo de bloques el brazo entero caia del lado del tronco */
    var limBrazo = (d.anchoTorso && d.anchoTorso > 0.03) ? Math.max(0.09, d.anchoTorso * 0.55) : 0.155;
    if (y > yCabeza) return { zona: 'cabeza', lado: lado };
    if (Math.abs(x) > limBrazo && y > Math.min(yCadera, yHombro - 0.45)) return { zona: 'brazo', lado: lado };
    if (y < yCadera) return { zona: 'pierna', lado: lado };
    return { zona: 'tronco', lado: lado };
  }

  /* Que hueso puede tomar los vertices de cada zona. Antes se adivinaba por el
     nombre; ahora cada hueso dice a que zona pertenece, asi que un vertice del
     pecho no se pega a un dedo ni el lado izquierdo al hueso del derecho. */
  function admite(tramo, z) {
    if (tramo.lado !== 0 && z.lado !== 0 && tramo.lado !== z.lado) return false;
    var zb = tramo.zona, n = tramo.nombre;
    var hombro = /Clavicle|Scapula/.test(n);
    var femur = /Femur/.test(n);
    if (z.zona === 'brazo') return zb === 'brazo' || zb === 'antebrazo' || zb === 'mano' || hombro || zb === 'cuello';
    if (z.zona === 'pierna') return zb === 'muslo' || zb === 'pierna' || zb === 'pie';
    if (z.zona === 'cabeza') return zb === 'cabeza' || zb === 'cuello';
    return zb === 'tronco' || zb === 'cuello' || hombro;
  }

  /* Pesos por vertice. Se toman hasta seis huesos cercanos con caida suave
     (mas vale que la piel se reparta entre vecinos que un salto brusco), se
     suavizan con los vertices vecinos y se quedan los cuatro mas fuertes. */
  function pesar(geo, lista, rigido, d, matriz) {
    var pos = geo.attributes.position, n = pos.count;
    var pesos = new Array(n), p = new T.Vector3();
    var idx = geo.index ? geo.index.array : null;

    function cercanos(v) {
      var z = zonaDe(v, d), cand = [];
      for (var k = 0; k < lista.length; k++) {
        var t = lista[k];
        if (!admite(t, z)) continue;
        var dd = distTramo(v, t.a, t.b);
        cand.push({ i: t.esqueleto, d: dd });
      }
      if (!cand.length) {
        for (var k2 = 0; k2 < lista.length; k2++) {
          var t2 = lista[k2];
          if (t2.lado !== 0 && z.lado !== 0 && t2.lado !== z.lado) continue;
          cand.push({ i: t2.esqueleto, d: distTramo(v, t2.a, t2.b) });
        }
      }
      cand.sort(function (a, b) { return a.d - b.d; });
      return cand;
    }

    /* una pieza suelta (una bota, un mechon) va ENTERA a un solo hueso: si se
       repartiera entre dos, la pieza se abriria por la mitad al doblar */
    var huesoRigido = null;
    if (rigido) {
      var centro = new T.Vector3();
      for (var v0 = 0; v0 < n; v0++) { p.fromBufferAttribute(pos, v0); centro.add(p); }
      centro.multiplyScalar(1 / Math.max(1, n));
      /* la zona de una pieza se mide por su punta de arriba, no por el centro:
         una pieza que empieza arriba de la cadera es del tronco aunque su
         centro caiga mas abajo (el ruedo de la sudadera, por ejemplo) */
      var cajaP = new T.Box3();
      for (var vp = 0; vp < n; vp++) { p.fromBufferAttribute(pos, vp); cajaP.expandByPoint(p); }
      var z0 = zonaDe(centro, d);
      /* una pieza que no baja hasta la mitad de la pierna es del tronco aunque
         su centro caiga justo debajo de la cadera (el ruedo de la sudadera) */
      var yCad = d.min.y + ((d.h && d.h.cadera) ? d.h.cadera : 0.47) * d.alto;
      if (z0.zona === 'pierna' && cajaP.min.y > yCad - 0.5 * (yCad - d.min.y)) z0 = { zona: 'tronco', lado: z0.lado };
      var mejor = null, mejorD = Infinity;
      /* Una pieza entera (la cabeza, un brazo, una pierna de bloques) va a un
         solo hueso, y tiene que ser uno de los que mandan: el craneo, la
         lumbar, el humero, la ulna, el femur, la tibia o el astragalo. Si se
         dejara llevar por el mas cercano a secas, la cabeza se colgaba de una
         cervical y el brazo de la clavicula, y entonces mover el hombro no
         movia nada. */
      for (var k0 = 0; k0 < lista.length; k0++) {
        var t0 = lista[k0];
        if (!t0.primario) continue;
        if (!admite(t0, z0)) continue;
        var dd0 = distTramo(centro, t0.a, t0.b);
        if (dd0 < mejorD) { mejorD = dd0; mejor = t0; }
      }
      /* y de ahi se sube al primario mas alto de su cadena: una pieza que es el
         brazo entero cuelga del humero (no de la ulna), y una pierna del femur
         (no de la tibia), para que el hombro y la cadera la muevan. */
      if (mejor) {
        function familiaDe(z) {
          if (z === 'brazo' || z === 'antebrazo' || z === 'mano') return 'brazo';
          if (z === 'muslo' || z === 'pierna' || z === 'pie') return 'pierna';
          if (z === 'cabeza') return 'cabeza';
          return 'tronco';
        }
        var fam = familiaDe(mejor.zona);
        var alto2 = mejor.hueso, p2 = alto2.parent;
        while (p2 && p2.isBone) {
          if (familiaDe(p2.userData.zona || 'tronco') !== fam) break;
          if (p2.userData.primario) alto2 = p2;
          p2 = p2.parent;
        }
        if (alto2 !== mejor.hueso) {
          for (var k9 = 0; k9 < lista.length; k9++) {
            if (lista[k9].hueso === alto2) { mejor = lista[k9]; break; }
          }
        }
      }
      if (!mejor) {
        for (var k1 = 0; k1 < lista.length; k1++) {
          var t1 = lista[k1];
          if (!admite(t1, z0)) continue;
          var dd1 = distTramo(centro, t1.a, t1.b);
          if (dd1 < mejorD) { mejorD = dd1; mejor = t1; }
        }
      }
      if (mejor) huesoRigido = mejor.esqueleto;
    }

    for (var v = 0; v < n; v++) {
      p.fromBufferAttribute(pos, v);
      var mapa = {};
      if (rigido && huesoRigido !== null) {
        mapa[huesoRigido] = 1;
      } else if (rigido) {
        mapa[cercanos(p)[0].i] = 1;
      } else {
        var cand = cercanos(p);
        var usar = Math.min(6, cand.length), suma = 0;
        for (var q = 0; q < usar; q++) {
          // caida suave: el hueso cercano manda, los vecinos todavia pesan
          var w = 1 / (Math.pow(cand[q].d + 0.004, 2.4));
          mapa[cand[q].i] = w; suma += w;
        }
        for (var kk in mapa) mapa[kk] /= suma;
      }
      pesos[v] = mapa;
    }

    /* suavizado: cada vertice se lleva un poco de lo que pesan sus vecinos */
    if (!rigido && idx && idx.length) {
      var vecinos = new Array(n);
      for (var i2 = 0; i2 < n; i2++) vecinos[i2] = null;
      function enlaza(a, b) {
        if (!vecinos[a]) vecinos[a] = [];
        vecinos[a].push(b);
      }
      for (var t3 = 0; t3 + 2 < idx.length; t3 += 3) {
        var a1 = idx[t3], b1 = idx[t3 + 1], c1 = idx[t3 + 2];
        enlaza(a1, b1); enlaza(b1, a1);
        enlaza(b1, c1); enlaza(c1, b1);
        enlaza(c1, a1); enlaza(a1, c1);
      }
      for (var it = 0; it < 2; it++) {
        var nuevos = new Array(n);
        for (var v2 = 0; v2 < n; v2++) {
          var propio = pesos[v2], listaVec = vecinos[v2], suma2 = {}, cuenta = 0;
          for (var k3 in propio) suma2[k3] = propio[k3] * 0.55;
          if (listaVec) {
            for (var j2 = 0; j2 < listaVec.length; j2++) {
              var otro = pesos[listaVec[j2]];
              cuenta++;
              for (var k4 in otro) suma2[k4] = (suma2[k4] || 0) + otro[k4] * 0.45 / listaVec.length;
            }
          }
          var tot = 0, k5;
          for (k5 in suma2) tot += suma2[k5];
          if (tot > 0) for (k5 in suma2) suma2[k5] /= tot;
          nuevos[v2] = suma2;
        }
        pesos = nuevos;
      }
    }

    var skIdx = new Uint16Array(n * 4), skPes = new Float32Array(n * 4);
    var pares = [];
    for (var v3 = 0; v3 < n; v3++) {
      pares.length = 0;
      for (var k6 in pesos[v3]) pares.push({ i: +k6, w: pesos[v3][k6] });
      pares.sort(function (a, b) { return b.w - a.w; });
      var tot2 = 0, usar2 = Math.min(4, pares.length);
      for (var q2 = 0; q2 < usar2; q2++) tot2 += pares[q2].w;
      for (var q3 = 0; q3 < usar2; q3++) {
        skIdx[v3 * 4 + q3] = pares[q3].i;
        skPes[v3 * 4 + q3] = tot2 > 0 ? pares[q3].w / tot2 : 0;
      }
      if (!usar2) { skIdx[v3 * 4] = 0; skPes[v3 * 4] = 1; }
    }
    geo.setAttribute('skinIndex', new T.BufferAttribute(skIdx, 4));
    geo.setAttribute('skinWeight', new T.BufferAttribute(skPes, 4));
    return { rigido: !!rigido, vertices: n };
  }

  function medirDiagonal(caja) {
    var s = new T.Vector3();
    caja.getSize(s);
    return s.length();
  }

  /* Direccion de reposo de los brazos de un esqueleto que ya existe: del hombro
     al codo. Se mide en el espacio del modelo para que la pose "brazos abajo"
     funcione igual en un rig que vino en T que en uno que vino en A. */
  function reposoDe(raiz, huesos) {
    var out = {};
    raiz.updateMatrixWorld(true);
    var inv = new T.Matrix4().copy(raiz.matrixWorld).invert();
    var a = new T.Vector3(), b = new T.Vector3();
    ['Left', 'Right'].forEach(function (s) {
      var h = huesos[s + 'Arm'], c = huesos[s + 'ForeArm'] || huesos[s + 'Hand'];
      var sg = s === 'Left' ? 1 : -1;
      if (!h || !c) { out[s] = { x: sg, y: 0, z: 0 }; return; }
      h.getWorldPosition(a); c.getWorldPosition(b);
      a.applyMatrix4(inv); b.applyMatrix4(inv);
      var dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
      var l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      out[s] = { x: dx / l, y: dy / l, z: dz / l };
    });
    return out;
  }

  /* Cuanto hay que bajarle el giro a cuello y cabeza. En un cuerpo estandar la
     cabeza mide como la mitad del ancho de hombros; si mide mas, el mismo giro
     del clip la tira mucho mas lejos y se ve torcida. Devuelve 0,35 a 1. */
  function escalaCabeza(d) {
    if (!d || !d.anchoCabeza || !d.anchoHombros) return 1;
    var k = (0.50 * d.anchoHombros) / d.anchoCabeza;
    return Math.max(0.35, Math.min(1, k));
  }

  /* Aplica un clip de los que ya tiene el juego (los de emotes-panel) a
     CUALQUIER esqueleto: nombres normalizados, correccion por la pose de reposo
     del jugador y el giro de cuello y cabeza escalado a la proporcion del
     cuerpo. Devuelve si sirvio, cuantos huesos reconocio y el factor usado. */
  function aplicarClipExterno(raiz, datos, nombre, opciones) {
    opciones = opciones || {};
    var T2 = window.THREE;
    if (!T2 || !raiz || !datos || !datos.bones || !datos.times) return { sirve: false, motivo: 'sin datos del clip' };
    var huesos = {}, total = 0, usados = 0, tr = [];
    raiz.traverse(function (o) {
      if (!o.isBone) return;
      var k = canon(o.name);
      if (k && !huesos[norm(k)]) huesos[norm(k)] = o;
      var kn = norm(o.name);
      if (!huesos[kn]) huesos[kn] = o;
    });
    var reposo = opciones.reposo || {};
    var esc = (typeof opciones.escalaCabeza === 'number') ? opciones.escalaCabeza : 1;
    for (var h in datos.bones) {
      total++;
      var k2 = norm(h), b = huesos[k2];
      if (!b) continue;
      usados++;
      var vals = datos.bones[h], rs = reposo[k2];
      if (rs || esc < 1) {
        var out = new Float32Array(vals.length), tmp = new T2.Quaternion();
        var inv = rs ? rs.clone().invert() : null, rm = b.quaternion.clone();
        var esCabeza = /^(neck|neck1|head|headtop_end)$/.test(k2);
        for (var i = 0; i + 3 < vals.length; i += 4) {
          tmp.set(vals[i], vals[i + 1], vals[i + 2], vals[i + 3]);
          if (inv) { tmp.premultiply(inv); tmp.premultiply(rm); }
          if (esCabeza && esc < 1) tmp.slerp(new T2.Quaternion(), 1 - esc);
          out[i] = tmp.x; out[i + 1] = tmp.y; out[i + 2] = tmp.z; out[i + 3] = tmp.w;
        }
        vals = out;
      }
      tr.push(new T2.QuaternionKeyframeTrack(b.name + '.quaternion', datos.times, vals));
    }
    if (usados < 8) return { sirve: false, huesos: usados + '/' + total, motivo: 'no reconoce el esqueleto' };
    var mixer = new T2.AnimationMixer(raiz);
    var clip = new T2.AnimationClip(nombre || 'clip', datos.dur, tr);
    var act = mixer.clipAction(clip);
    act.setLoop(T2.LoopOnce, 1); act.clampWhenFinished = true; act.play();
    return { sirve: true, mixer: mixer, accion: act, clip: clip, huesos: usados + '/' + total, escalaCabeza: esc };
  }

  /* Le pone el mezclador a un esqueleto que ya existe (los personajes que
     vinieron bien armados). Se usa igual desde la carga normal y desde el
     segundo pedido, para que el movimiento salga siempre del mismo sitio. */
  function animarExistente(raiz, res, opciones) {
    if (!raiz || res.control || res.animaciones) return res;
    var a = analizar(raiz);
    if (!a.completo) return res;
    var rb = reposoDe(raiz, a.huesos);
    var cl = clipsDe(a.huesos, rb, opciones || {});
    res.animaciones = cl;
    res.clips = Object.keys(cl);
    res.cuerpo = raiz;
    res.control = crearControl(raiz, cl);
    controles.push(res.control);
    return res;
  }

  /* ---------- 5. animaciones ---------- */

  /* Las animaciones se generan por codigo sobre los huesos recien creados: no
     hace falta que el modelo traiga clips. Todas parten de la pose de reposo
     del cuerpo (brazos abajo), asi que se ven bien en cualquier personaje. */
  function giroDesde(dir, hacia) {
    var a = new T.Vector3(dir.x, dir.y, dir.z).normalize();
    var b = new T.Vector3(hacia.x, hacia.y, hacia.z).normalize();
    return new T.Quaternion().setFromUnitVectors(a, b);
  }

  function clipsDe(huesos, reposoBrazo, opciones) {
    opciones = opciones || {};
    var cuadros = 28;
    var out = {};
    /* la cadera tiene su propia altura: el clip de posicion la reemplaza, no la suma */
    var caderaBase = (huesos && huesos.Hips) ? huesos.Hips.position.clone() : new T.Vector3();

    // pose de reposo: brazos abajo (si vinieron en T, se bajan)
    var base = {};
    ['Left', 'Right'].forEach(function (s) {
      var dir = reposoBrazo[s] || { x: (s === 'Left' ? 1 : -1), y: 0, z: 0 };
      var abajo = { x: (s === 'Left' ? 0.18 : -0.18), y: -1, z: 0.02 };
      base[s] = giroDesde(dir, abajo);
    });

    function eje(ax, ay, az, ang) {
      return new T.Quaternion().setFromAxisAngle(new T.Vector3(ax, ay, az).normalize(), ang);
    }
    function serie(dur, f) {
      var tiempos = [], vals = [];
      for (var i = 0; i <= cuadros; i++) {
        tiempos.push(dur * i / cuadros);
        var q = f(i / cuadros);
        vals.push(q.x, q.y, q.z, q.w);
      }
      return { tiempos: tiempos, vals: vals };
    }
    function real(nombre) { var b = huesos[nombre]; return b ? b.name : null; }
    function giro(nombre, dur, f) {
      var r = real(nombre);
      if (!r) return null;
      var d = serie(dur, f);
      return new T.QuaternionKeyframeTrack(r + '.quaternion', d.tiempos, d.vals);
    }
    function posicion(nombre, dur, f) {
      var rn = real(nombre);
      if (!rn) return null;
      var tiempos = [], vals = [];
      for (var i = 0; i <= cuadros; i++) {
        tiempos.push(dur * i / cuadros);
        var v = f(i / cuadros);
        vals.push(v[0], v[1], v[2]);
      }
      return new T.VectorKeyframeTrack(rn + '.position', tiempos, vals);
    }

    /* quieto: respira, se balancea y mueve los dedos. 2,6 s en bucle. */
    (function () {
      var dur = 2.6, tr = [];
      tr.push(giro('Spine1', dur, function (f) { return eje(1, 0, 0, Math.sin(f * Math.PI * 2) * 0.03); }));
      tr.push(giro('Spine3', dur, function (f) { return eje(1, 0, 0, Math.sin(f * Math.PI * 2 + 0.4) * 0.025); }));
      tr.push(giro('Neck', dur, function (f) { return eje(1, 0, 0, Math.sin(f * Math.PI * 2 + 0.8) * -0.02); }));
      tr.push(giro('Head', dur, function (f) {
        return eje(0, 1, 0, Math.sin(f * Math.PI * 2 + 1) * 0.09).multiply(eje(1, 0, 0, Math.sin(f * Math.PI * 2 + 1.4) * 0.03));
      }));
      ['Left', 'Right'].forEach(function (s) {
        var sg = s === 'Left' ? 1 : -1;
        tr.push(giro(s + 'Arm', dur, function (f) {
          /* el balanceo va en el mundo (adelante y atras), no en el eje del hueso:
             si se aplica despues de bajar el brazo, el eje local ya apunta a otro lado
             y el brazo se abre hacia el costado en vez de ir y venir. */
          return eje(1, 0, 0, sg * Math.sin(f * Math.PI * 2) * 0.035).multiply(base[s].clone());
        }));
        tr.push(giro(s + 'ForeArm', dur, function (f) {
          return eje(1, 0, 0, 0.08 + Math.sin(f * Math.PI * 2 + 0.5) * 0.03);
        }));
        ['Index', 'Middle', 'Ring'].forEach(function (dedo, k) {
          tr.push(giro(s + 'Hand' + dedo + '2', dur, function (f) {
            return eje(0, 1, 0, sg * Math.sin(f * Math.PI * 2 + k * 0.5) * 0.08);
          }));
        });
      });
      tr.push(posicion('Hips', dur, function (f) {
        return [caderaBase.x, caderaBase.y + Math.sin(f * Math.PI * 2) * 0.003, caderaBase.z];
      }));
      out.quieto = new T.AnimationClip('quieto', dur, tr);
    })();

    /* caminar: paso de verdad. El muslo va y viene, la rodilla se dobla al
       levantar el pie, el pie se apoya plano, la cadera gira y sube, los brazos
       acompañan y el codo se dobla. 1,05 s por paso completo. */
    (function () {
      var dur = 1.05, tr = [];
      var pasoMuslo = 0.34, doblaRodilla = 0.85;
      ['Left', 'Right'].forEach(function (s) {
        var fase = s === 'Left' ? 0 : Math.PI;
        var sg = s === 'Left' ? 1 : -1;
        tr.push(giro(s + 'UpLeg', dur, function (f) {
          return eje(1, 0, 0, -Math.sin(f * Math.PI * 2 + fase) * pasoMuslo);
        }));
        /* la rodilla se dobla cuando la pierna va atras y levanta el pie,
           no cuando esta apoyada adelante */
        tr.push(giro(s + 'Leg', dur, function (f) {
          var a = Math.sin(f * Math.PI * 2 + fase);
          var dobla = Math.max(0, -a + 0.15) / 1.15;
          return eje(1, 0, 0, dobla * doblaRodilla + 0.04);
        }));
        tr.push(giro(s + 'Foot', dur, function (f) {
          var a = Math.sin(f * Math.PI * 2 + fase);
          var dobla = Math.max(0, -a + 0.15) / 1.15;
          return eje(1, 0, 0, -a * 0.20 - dobla * 0.55);
        }));
        tr.push(giro(s + 'Shoulder', dur, function (f) {
          return eje(1, 0, 0, Math.sin(f * Math.PI * 2 + fase + Math.PI) * 0.05);
        }));
        tr.push(giro(s + 'Arm', dur, function (f) {
          var a = Math.sin(f * Math.PI * 2 + fase + Math.PI) * 0.30;
          return eje(1, 0, 0, a).multiply(base[s].clone());
        }));
        tr.push(giro(s + 'ForeArm', dur, function (f) {
          var a = Math.max(0, Math.sin(f * Math.PI * 2 + fase + Math.PI));
          return eje(1, 0, 0, 0.14 + a * 0.35);
        }));
        tr.push(giro(s + 'Hand' + 'Index1', dur, function (f) {
          return eje(1, 0, 0, 0.05 + Math.max(0, Math.sin(f * Math.PI * 2 + fase + Math.PI)) * 0.12);
        }));
      });
      /* la cadera rota poco: si rota mucho, las piernas se cruzan de frente */
      tr.push(giro('Hips', dur, function (f) {
        return eje(0, 1, 0, Math.sin(f * Math.PI * 2) * 0.035);
      }));
      tr.push(giro('Spine2', dur, function (f) {
        return eje(0, 1, 0, -Math.sin(f * Math.PI * 2) * 0.03);
      }));
      tr.push(giro('Neck', dur, function (f) {
        return eje(0, 1, 0, Math.sin(f * Math.PI * 2) * 0.03);
      }));
      tr.push(posicion('Hips', dur, function (f) {
        return [caderaBase.x, caderaBase.y + Math.abs(Math.sin(f * Math.PI * 2)) * 0.014 - 0.004, caderaBase.z];
      }));
      out.caminar = new T.AnimationClip('caminar', dur, tr);
      /* cuanto avanza el cuerpo en un ciclo completo: lo que mide un paso son
         dos veces el largo de la pierna por el seno del angulo de apertura */
      var largoPierna = 0.75;
      try {
        var up = huesos.LeftUpLeg, pie = huesos.LeftFoot;
        if (up && pie) largoPierna = Math.abs(up.position.y - pie.position.y) || 0.75;
      } catch (e) {}
      out.caminar.__paso = { metros: 4 * largoPierna * Math.sin(pasoMuslo), segundos: dur };
    })();

    /* emote: saluda de verdad. Sube el hombro, abre el brazo, dobla el codo y
       mueve la mano, con la cabeza acompañando. 2,2 s, se puede repetir. */
    (function () {
      var dur = 2.2, tr = [];
      function rampa(f, a, b) { return Math.min(1, Math.max(0, (f - a) / (b - a))); }
      var sube = function (f) { return rampa(f, 0.04, 0.30) * (1 - rampa(f, 0.78, 0.98)); };
      tr.push(giro('RightShoulder', dur, function (f) { return eje(0, 0, 1, 0.22 * sube(f)); }));
      tr.push(giro('RightArm', dur, function (f) {
        var k = sube(f);
        var arriba = base.Right.clone().multiply(giroDesde({ x: -0.18, y: -1, z: 0.02 }, { x: -0.45, y: 0.82, z: 0.12 }));
        return base.Right.clone().slerp(arriba, k).multiply(eje(0, 0, 1, Math.sin(f * Math.PI * 2 * 3) * 0.18 * k));
      }));
      tr.push(giro('RightForeArm', dur, function (f) {
        var k = sube(f);
        return eje(1, 0, 0, (0.20 + 0.55 * k)).multiply(eje(0, 0, 1, (0.35 + Math.sin(f * Math.PI * 2 * 3) * 0.45) * k));
      }));
      tr.push(giro('RightHand', dur, function (f) {
        return eje(0, 0, 1, Math.sin(f * Math.PI * 2 * 3 + 0.6) * 0.30 * sube(f));
      }));
      ['Index', 'Middle', 'Ring', 'Pinky'].forEach(function (dedo, k2) {
        tr.push(giro('RightHand' + dedo + '2', dur, function (f) {
          return eje(0, 1, 0, -0.15 * sube(f) + Math.sin(f * Math.PI * 2 * 3 + k2 * 0.4) * 0.10 * sube(f));
        }));
      });
      tr.push(giro('Head', dur, function (f) {
        return eje(0, 1, 0, -0.20 * sube(f)).multiply(eje(0, 0, 1, 0.05 * sube(f)));
      }));
      tr.push(giro('LeftArm', dur, function (f) {
        return base.Left.clone().multiply(eje(1, 0, 0, 0.06 * sube(f)));
      }));
      out.emote = new T.AnimationClip('emote', dur, tr);
    })();

    /* correr: el mismo paso pero mas largo, mas rapido, con el cuerpo echado
       hacia adelante y los codos bien doblados. 0,72 s por zancada. */
    (function () {
      var dur = 0.72, tr = [];
      var pasoMuslo = 0.62, doblaRodilla = 1.25;
      ['Left', 'Right'].forEach(function (s2) {
        var fase = s2 === 'Left' ? 0 : Math.PI;
        var sg = s2 === 'Left' ? 1 : -1;
        tr.push(giro(s2 + 'UpLeg', dur, function (f) {
          return eje(1, 0, 0, -Math.sin(f * Math.PI * 2 + fase) * pasoMuslo);
        }));
        tr.push(giro(s2 + 'Leg', dur, function (f) {
          var a2 = Math.sin(f * Math.PI * 2 + fase);
          var dobla = Math.max(0, -a2 + 0.10) / 1.10;
          return eje(1, 0, 0, dobla * doblaRodilla + 0.10);
        }));
        tr.push(giro(s2 + 'Foot', dur, function (f) {
          var a2 = Math.sin(f * Math.PI * 2 + fase);
          return eje(1, 0, 0, -a2 * 0.28 - 0.10);
        }));
        tr.push(giro(s2 + 'Arm', dur, function (f) {
          var a3 = Math.sin(f * Math.PI * 2 + fase + Math.PI) * 0.85;
          return eje(1, 0, 0, a3).multiply(base[s2].clone());
        }));
        tr.push(giro(s2 + 'ForeArm', dur, function (f) {
          var a3 = Math.max(0, Math.sin(f * Math.PI * 2 + fase + Math.PI));
          return eje(1, 0, 0, 1.15 + a3 * 0.45);
        }));
      });
      /* el tronco va echado hacia adelante y sube y baja con cada zancada */
      tr.push(giro('Spine1', dur, function (f) { return eje(1, 0, 0, 0.18 + Math.sin(f * Math.PI * 4) * 0.02); }));
      tr.push(giro('Spine3', dur, function (f) { return eje(1, 0, 0, 0.10); }));
      tr.push(giro('Neck', dur, function (f) { return eje(1, 0, 0, -0.16); }));
      tr.push(posicion('Hips', dur, function (f) {
        return [caderaBase.x, caderaBase.y + Math.abs(Math.sin(f * Math.PI * 2)) * 0.02, caderaBase.z];
      }));
      out.correr = new T.AnimationClip('correr', dur, tr);
    })();

    /* agacharse: la cadera baja, las rodillas se doblan, el tronco se inclina y
       los brazos van al frente. Se queda agachado al final del ciclo. */
    (function () {
      var dur = 0.9, tr = [];
      var baja = function (f) { return Math.min(1, Math.max(0, (f - 0.05) / 0.40)); };
      ['Left', 'Right'].forEach(function (s2) {
        tr.push(giro(s2 + 'UpLeg', dur, function (f) { return eje(1, 0, 0, -0.95 * baja(f)); }));
        tr.push(giro(s2 + 'Leg', dur, function (f) { return eje(1, 0, 0, 1.55 * baja(f)); }));
        tr.push(giro(s2 + 'Foot', dur, function (f) { return eje(1, 0, 0, -0.60 * baja(f)); }));
        tr.push(giro(s2 + 'Arm', dur, function (f) {
          return eje(1, 0, 0, -0.55 * baja(f)).multiply(base[s2].clone());
        }));
        tr.push(giro(s2 + 'ForeArm', dur, function (f) { return eje(1, 0, 0, 0.55 * baja(f)); }));
      });
      tr.push(giro('Spine1', dur, function (f) { return eje(1, 0, 0, 0.32 * baja(f)); }));
      tr.push(giro('Neck', dur, function (f) { return eje(1, 0, 0, -0.22 * baja(f)); }));
      tr.push(posicion('Hips', dur, function (f) {
        return [caderaBase.x, caderaBase.y - 0.28 * baja(f), caderaBase.z];
      }));
      out.agacharse = new T.AnimationClip('agacharse', dur, tr);
    })();

    /* saltar: se agacha, empuja, queda en el aire con las piernas recogidas y
       cae con las rodillas dobladas. Un solo salto, no bucle. */
    (function () {
      var dur = 1.05, tr = [];
      var fase = function (f) {
        if (f < 0.18) return { agacha: f / 0.18, aire: 0, cae: 0 };
        if (f < 0.34) return { agacha: 1 - (f - 0.18) / 0.16, aire: (f - 0.18) / 0.16, cae: 0 };
        if (f < 0.72) return { agacha: 0, aire: 1, cae: 0 };
        return { agacha: 0, aire: Math.max(0, 1 - (f - 0.72) / 0.16), cae: Math.min(1, (f - 0.72) / 0.28) };
      };
      ['Left', 'Right'].forEach(function (s2) {
        var sg2 = s2 === 'Left' ? 1 : -1;
        tr.push(giro(s2 + 'UpLeg', dur, function (f) {
          var e = fase(f);
          return eje(1, 0, 0, -0.85 * e.agacha - 0.75 * e.aire - 0.45 * e.cae);
        }));
        tr.push(giro(s2 + 'Leg', dur, function (f) {
          var e = fase(f);
          return eje(1, 0, 0, 1.40 * e.agacha + 1.25 * e.aire + 0.85 * e.cae);
        }));
        tr.push(giro(s2 + 'Arm', dur, function (f) {
          var e = fase(f);
          return eje(1, 0, 0, 0.85 * e.aire - 0.35 * e.agacha).multiply(base[s2].clone());
        }));
      });
      tr.push(giro('Spine1', dur, function (f) {
        var e = fase(f);
        return eje(1, 0, 0, 0.28 * e.agacha - 0.10 * e.aire);
      }));
      tr.push(posicion('Hips', dur, function (f) {
        var e = fase(f);
        return [caderaBase.x, caderaBase.y - 0.22 * e.agacha + 0.55 * e.aire, caderaBase.z];
      }));
      out.saltar = new T.AnimationClip('saltar', dur, tr);
    })();

    /* girar la cabeza: mira a un lado y al otro, con el cuello acompañando. */
    (function () {
      var dur = 2.4, tr = [];
      tr.push(giro('Neck', dur, function (f) { return eje(0, 1, 0, Math.sin(f * Math.PI * 2) * 0.28); }));
      tr.push(giro('Head', dur, function (f) { return eje(0, 1, 0, Math.sin(f * Math.PI * 2) * 0.42); }));
      out.girarCabeza = new T.AnimationClip('girarCabeza', dur, tr);
    })();

    /* caer: viene de arriba, las piernas abiertas, los brazos arriba y el tronco
       echado atras; al final toca el suelo con las rodillas dobladas. */
    (function () {
      var dur = 0.95, tr = [];
      var f2 = function (f) { return Math.min(1, f / 0.75); };
      var suelo = function (f) { return f > 0.78 ? Math.min(1, (f - 0.78) / 0.20) : 0; };
      ['Left', 'Right'].forEach(function (s2) {
        var sg2 = s2 === 'Left' ? 1 : -1;
        tr.push(giro(s2 + 'UpLeg', dur, function (f) {
          return eje(1, 0, 0, -0.35 * f2(f) - 0.55 * suelo(f));
        }));
        tr.push(giro(s2 + 'Leg', dur, function (f) {
          return eje(1, 0, 0, 0.45 * f2(f) + 1.10 * suelo(f));
        }));
        tr.push(giro(s2 + 'Arm', dur, function (f) {
          return eje(1, 0, 0, -1.35 * f2(f) + 1.05 * suelo(f)).multiply(eje(0, 0, 1, sg2 * 0.30 * f2(f))).multiply(base[s2].clone());
        }));
      });
      tr.push(giro('Spine1', dur, function (f) { return eje(1, 0, 0, -0.16 * f2(f) + 0.42 * suelo(f)); }));
      tr.push(giro('Neck', dur, function (f) { return eje(1, 0, 0, 0.14 * f2(f) - 0.20 * suelo(f)); }));
      out.caer = new T.AnimationClip('caer', dur, tr);
    })();

    /* nadar: el cuerpo echado, brazos y piernas alternando como crol. */
    (function () {
      var dur = 1.6, tr = [];
      tr.push(giro('Spine1', dur, function (f) { return eje(1, 0, 0, -0.55); }));
      tr.push(giro('Neck', dur, function (f) { return eje(1, 0, 0, 0.45); }));
      ['Left', 'Right'].forEach(function (s2) {
        var fase = s2 === 'Left' ? 0 : Math.PI;
        tr.push(giro(s2 + 'Arm', dur, function (f) {
          var a2 = Math.sin(f * Math.PI * 2 + fase);
          return eje(1, 0, 0, -1.15 + a2 * 1.25).multiply(base[s2].clone());
        }));
        tr.push(giro(s2 + 'UpLeg', dur, function (f) {
          var a2 = Math.sin(f * Math.PI * 2 + fase + Math.PI);
          return eje(1, 0, 0, -0.25 + a2 * 0.42);
        }));
        tr.push(giro(s2 + 'Leg', dur, function (f) {
          return eje(1, 0, 0, 0.30 + Math.max(0, Math.sin(f * Math.PI * 2 + fase)) * 0.35);
        }));
      });
      out.nadar = new T.AnimationClip('nadar', dur, tr);
    })();

    /* trepar: los brazos suben y bajan alternados, las rodillas se recogen. */
    (function () {
      var dur = 1.4, tr = [];
      ['Left', 'Right'].forEach(function (s2) {
        var fase = s2 === 'Left' ? 0 : Math.PI;
        tr.push(giro(s2 + 'Arm', dur, function (f) {
          var a2 = Math.sin(f * Math.PI * 2 + fase);
          return eje(1, 0, 0, -1.55 + a2 * 0.75).multiply(base[s2].clone());
        }));
        tr.push(giro(s2 + 'ForeArm', dur, function (f) {
          return eje(1, 0, 0, 0.45 + Math.max(0, Math.sin(f * Math.PI * 2 + fase)) * 0.55);
        }));
        tr.push(giro(s2 + 'UpLeg', dur, function (f) {
          var a2 = Math.sin(f * Math.PI * 2 + fase + Math.PI);
          return eje(1, 0, 0, -0.55 - a2 * 0.35);
        }));
        tr.push(giro(s2 + 'Leg', dur, function (f) {
          return eje(1, 0, 0, 0.85);
        }));
      });
      tr.push(giro('Spine1', dur, function (f) { return eje(1, 0, 0, 0.10); }));
      out.trepar = new T.AnimationClip('trepar', dur, tr);
    })();

    /* empujar o atacar: un brazo va al frente y vuelve, el tronco gira. */
    (function () {
      var dur = 0.8, tr = [];
      var golpe = function (f) { return f < 0.35 ? f / 0.35 : Math.max(0, 1 - (f - 0.35) / 0.45); };
      tr.push(giro('RightArm', dur, function (f) {
        return eje(1, 0, 0, -1.45 * golpe(f)).multiply(base.Right.clone());
      }));
      tr.push(giro('RightForeArm', dur, function (f) {
        return eje(1, 0, 0, 0.55 - 0.50 * golpe(f));
      }));
      tr.push(giro('Spine2', dur, function (f) { return eje(0, 1, 0, -0.28 * golpe(f)); }));
      tr.push(giro('LeftArm', dur, function (f) {
        return eje(1, 0, 0, 0.30 * golpe(f)).multiply(base.Left.clone());
      }));
      out.empujar = new T.AnimationClip('empujar', dur, tr);
    })();

    /* caminar de lado: el tronco mira al frente y las piernas se abren y cierran. */
    (function () {
      var dur = 1.10, tr = [];
      ['Left', 'Right'].forEach(function (s2) {
        var fase = s2 === 'Left' ? 0 : Math.PI;
        tr.push(giro(s2 + 'UpLeg', dur, function (f) {
          return eje(0, 0, 1, Math.sin(f * Math.PI * 2 + fase) * 0.28);
        }));
        tr.push(giro(s2 + 'Leg', dur, function (f) {
          return eje(1, 0, 0, 0.25 + Math.max(0, Math.sin(f * Math.PI * 2 + fase)) * 0.35);
        }));
      });
      tr.push(posicion('Hips', dur, function (f) {
        return [caderaBase.x, caderaBase.y + Math.abs(Math.sin(f * Math.PI * 2)) * 0.012, caderaBase.z];
      }));
      out.caminarLado = new T.AnimationClip('caminarLado', dur, tr);
    })();

    /* caminar hacia atras: el mismo paso al reves, mas corto. */
    (function () {
      var dur = 1.25, tr = [];
      var paso = 0.24, dobla = 0.65;
      ['Left', 'Right'].forEach(function (s2) {
        var fase = s2 === 'Left' ? 0 : Math.PI;
        tr.push(giro(s2 + 'UpLeg', dur, function (f) {
          return eje(1, 0, 0, Math.sin(f * Math.PI * 2 + fase) * paso);
        }));
        tr.push(giro(s2 + 'Leg', dur, function (f) {
          var a2 = Math.sin(f * Math.PI * 2 + fase);
          var d3 = Math.max(0, a2 + 0.15) / 1.15;
          return eje(1, 0, 0, d3 * dobla + 0.04);
        }));
        tr.push(giro(s2 + 'Arm', dur, function (f) {
          return eje(1, 0, 0, Math.sin(f * Math.PI * 2 + fase) * 0.22).multiply(base[s2].clone());
        }));
      });
      out.caminarAtras = new T.AnimationClip('caminarAtras', dur, tr);
    })();

    Object.keys(out).forEach(function (k) {
      out[k] = new T.AnimationClip(out[k].name, out[k].duration, out[k].tracks.filter(function (t) { return !!t; }));
    });
    return out;
  }

  /* ---------- 5b. piel: generarla y pintarla ---------- */

  /* Rectangulos del layout 64x64 moderno (x, y, ancho, alto en pixeles desde
     arriba a la izquierda). Ojo: en este formato el brazo y la pierna IZQUIERDOS
     no van al lado derecho de arriba, van a la mitad de abajo (filas 48-64).
     Las filas 32-48 no se usan. */
  var LAYOUT = {
    cabeza:  { der:[0,8,8,8], izq:[16,8,8,8], arriba:[8,0,8,8], abajo:[16,0,8,8], frente:[8,8,8,8], atras:[24,8,8,8] },
    torso:   { der:[16,20,4,12], izq:[28,20,4,12], arriba:[20,16,8,4], abajo:[28,16,8,4], frente:[20,20,8,12], atras:[32,20,8,12] },
    brazoD:  { der:[40,20,4,12], izq:[48,20,4,12], arriba:[44,16,4,4], abajo:[48,16,4,4], frente:[44,20,4,12], atras:[52,20,4,12] },
    brazoI:  { der:[32,52,4,12], izq:[40,52,4,12], arriba:[36,48,4,4], abajo:[40,48,4,4], frente:[36,52,4,12], atras:[44,52,4,12] },
    piernaD: { der:[0,20,4,12], izq:[8,20,4,12], arriba:[4,16,4,4], abajo:[8,16,4,4], frente:[4,20,4,12], atras:[12,20,4,12] },
    piernaI: { der:[16,52,4,12], izq:[24,52,4,12], arriba:[20,48,4,4], abajo:[24,48,4,4], frente:[20,52,4,12], atras:[28,52,4,12] }
  };

  /* Zonas del cuerpo deducidas del ESQUELETO, no de umbrales en Y: cada hueso
     cae en una zona y cada triangulo se asigna entero a la zona del hueso mas
     cercano a su centro. Asi el borde hombro/brazo sigue la articulacion real y
     no salen dientes. */
  function zonasDeHuesos(raiz) {
    var lista = [], v = new T.Vector3();
    raiz.updateMatrixWorld(true);
    raiz.traverse(function (o) {
      if (!o.isBone) return;
      var n = (o.name || '').toLowerCase();
      var zona = null, pie = false;
      if (/head|eye|jaw|tooth|teeth|face/.test(n)) zona = 'cabeza';
      else if (/toe|foot|ankle/.test(n)) { zona = 'pierna'; pie = true; }
      else if (/leg|thigh|shin|calf|knee/.test(n)) zona = 'pierna';
      else if (/shoulder|clavicle|arm|hand|finger|thumb|index|middle|ring|pinky/.test(n)) zona = 'brazo';
      else if (/hips|pelvis|spine|chest|neck|root/.test(n)) zona = 'torso';
      if (!zona) return;
      o.getWorldPosition(v);
      var lado = v.x >= 0 ? 'I' : 'D';
      if (zona === 'brazo') zona = 'brazo' + lado;
      else if (zona === 'pierna') zona = 'pierna' + lado;
      lista.push({ x: v.x, y: v.y, z: v.z, zona: zona, pie: pie, lado: lado });
    });
    return lista;
  }

  function zonaMasCercana(x, y, z, huesos) {
    var mejor = null, dmin = 1e9;
    for (var i = 0; i < huesos.length; i++) {
      var h = huesos[i];
      var dx = x - h.x, dy = y - h.y, dz = z - h.z, d = dx * dx + dy * dy + dz * dz;
      if (d < dmin) { dmin = d; mejor = h; }
    }
    return mejor;
  }

  /* Color promedio de cada zona, sacado del propio modelo: usa el color por
     vertice si lo trae y, si no, el color del material. Asi la piel generada
     sale con los colores del personaje y no con una paleta inventada. */
  function coloresPorZona(raiz, d) {
    var acum = {}, v = new T.Vector3(), huesos = zonasDeHuesos(raiz);
    raiz.traverse(function (m) {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
      var col = m.geometry.attributes.color;
      var base = null;
      if (!col) {
        var mat = Array.isArray(m.material) ? m.material[0] : m.material;
        if (mat && mat.color) base = { r: mat.color.r, g: mat.color.g, b: mat.color.b };
      }
      var pos = m.geometry.attributes.position;
      var paso = Math.max(1, Math.floor(pos.count / 1500));
      for (var i = 0; i < pos.count; i += paso) {
        v.fromBufferAttribute(pos, i);
        var hb = zonaMasCercana(v.x, v.y, v.z, huesos);
        var z = hb ? hb.zona : 'torso';
        var a = acum[z] || (acum[z] = { r: 0, g: 0, b: 0, n: 0 });
        if (col) { a.r += col.getX(i); a.g += col.getY(i); a.b += col.getZ(i); a.n++; }
        else if (base) { a.r += base.r; a.g += base.g; a.b += base.b; a.n++; }
      }
    });
    var out = {};
    Object.keys(acum).forEach(function (k) {
      var a = acum[k];
      out[k] = a.n ? { r: a.r / a.n, g: a.g / a.n, b: a.b / a.n } : null;
    });
    return out;
  }

  function hexDe(c) {
    function h(v) { v = Math.round(Math.min(1, Math.max(0, v)) * 255); return ('0' + v.toString(16)).slice(-2); }
    return '#' + h(c.r) + h(c.g) + h(c.b);
  }
  function sombra(c, k) { return { r: c.r * k, g: c.g * k, b: c.b * k }; }

  /* Genera una piel 64x64 con los colores del personaje: cabeza, torso, brazos,
     piernas y pies, cada cara con su tono (las de lado mas oscuras, que es lo
     que hace que el volumen se lea). */
  function generarPiel(raiz, d) {
    var col = coloresPorZona(raiz, d);
    function prom(a, b, alt) {
      var xs = [col[a], col[b]].filter(Boolean);
      if (!xs.length) return alt;
      var r = 0, g = 0, bl = 0;
      xs.forEach(function (c) { r += c.r; g += c.g; bl += c.b; });
      return { r: r / xs.length, g: g / xs.length, b: bl / xs.length };
    }
    var cabeza = prom('cabeza', 'cabeza', { r: 0.85, g: 0.68, b: 0.55 });
    var torso = prom('torso', 'torso', { r: 0.35, g: 0.55, b: 0.35 });
    var brazo = prom('brazoD', 'brazoI', sombra(torso, 0.92));
    var pierna = prom('piernaD', 'piernaI', { r: 0.22, g: 0.25, b: 0.32 });
    var pie = sombra(pierna, 0.7);
    var tela = { cabeza: cabeza, torso: torso, brazoD: brazo, brazoI: brazo, piernaD: pierna, piernaI: pierna };

    var cv = document.createElement('canvas');
    cv.width = 64; cv.height = 64;
    var g = cv.getContext('2d');
    var carasOscuras = { der: 0.86, izq: 0.86, atras: 0.93, frente: 1, arriba: 1.06, abajo: 0.75 };
    Object.keys(LAYOUT).forEach(function (zona) {
      var base = tela[zona] || torso;
      Object.keys(LAYOUT[zona]).forEach(function (cara) {
        var r = LAYOUT[zona][cara];
        g.fillStyle = hexDe(sombra(base, carasOscuras[cara] || 1));
        g.fillRect(r[0], r[1], r[2], r[3]);
      });
    });
    /* la cara, para que no salga un muñeco sin cara */
    g.fillStyle = '#ffffff'; g.fillRect(9, 12, 2, 1); g.fillRect(13, 12, 2, 1);
    g.fillStyle = '#1d2b53'; g.fillRect(10, 12, 1, 1); g.fillRect(14, 12, 1, 1);
    g.fillStyle = '#8a4b3a'; g.fillRect(11, 14, 2, 1);
    var tex = new T.CanvasTexture(cv);
    tex.magFilter = T.NearestFilter; tex.minFilter = T.NearestFilter; tex.flipY = false;
    tex.needsUpdate = true;
    return { textura: tex, canvas: cv, colores: { cabeza: hexDe(cabeza), torso: hexDe(torso), brazo: hexDe(brazo), pierna: hexDe(pierna), pie: hexDe(pie) } };
  }

  /* Ejes de cada zona: el cuerpo se envuelve como un cilindro alrededor de su
     eje (vertical en tronco, cabeza y piernas; a lo largo del hueso en los
     brazos). Asi la textura da la vuelta sin cortes ni dientes: el angulo
     decide si el punto cae en la cara de adelante, el costado, la espalda o el
     otro costado, y dentro de cada rectangulo se reparte de forma continua. */
  function ejesDeZona(raiz) {
    var ejes = {}, huesos = {};
    raiz.updateMatrixWorld(true);
    raiz.traverse(function (o) { if (o.isBone) huesos[o.name.toLowerCase()] = o; });
    function pos(nombres) {
      for (var i = 0; i < nombres.length; i++) {
        for (var k in huesos) { if (k.indexOf(nombres[i]) >= 0) return huesos[k].getWorldPosition(new T.Vector3()); }
      }
      return null;
    }
    var hombroD = pos(['leftshoulder', 'leftarm']), manoD = pos(['lefthand', 'leftforearm']);
    var hombroI = pos(['rightshoulder', 'rightarm']), manoI = pos(['righthand', 'rightforearm']);
    var y = new T.Vector3(0, 1, 0);
    ejes.cabeza = { eje: y.clone(), ref: new T.Vector3(0, 0, -1) };
    ejes.torso = { eje: y.clone(), ref: new T.Vector3(0, 0, -1) };
    ejes.piernaD = { eje: y.clone(), ref: new T.Vector3(0, 0, -1) };
    ejes.piernaI = { eje: y.clone(), ref: new T.Vector3(0, 0, -1) };
    function deBrazo(a1, a2, signo) {
      var e = new T.Vector3(0, 1, 0);
      if (a1 && a2) { e.subVectors(a2, a1); if (e.length() > 1e-4) e.normalize(); }
      var ref = new T.Vector3(0, 0, -1);
      ref.sub(e.clone().multiplyScalar(ref.dot(e)));
      if (ref.length() < 1e-4) ref.set(0, 0, -1); else ref.normalize();
      return { eje: e, ref: ref, signo: signo || 1 };
    }
    ejes.brazoD = deBrazo(hombroD, manoD, 1);
    ejes.brazoI = deBrazo(hombroI, manoI, -1);
    return ejes;
  }

  /* Planos de corte entre zonas: cadera, cuello y hombros. Con planos el borde
     sale limpio (una linea recta sobre la malla) en vez de dientes. */
  function planosDeZona(raiz) {
    var h = {}, v = new T.Vector3();
    raiz.updateMatrixWorld(true);
    raiz.traverse(function (o) { if (o.isBone) h[o.name.toLowerCase()] = o; });
    function pos(nombres) {
      for (var i = 0; i < nombres.length; i++) {
        for (var k in h) { if (k.indexOf(nombres[i]) >= 0) return h[k].getWorldPosition(new T.Vector3()); }
      }
      return null;
    }
    var cadera = pos(['hips', 'pelvis']), cuello = pos(['neck']);
    var hombroD = pos(['leftshoulder', 'leftarm']), manoD = pos(['lefthand', 'leftforearm']);
    var hombroI = pos(['rightshoulder', 'rightarm']), manoI = pos(['righthand', 'rightforearm']);
    var ejeD = new T.Vector3(1, 0, 0), ejeI = new T.Vector3(-1, 0, 0);
    if (hombroD && manoD) { ejeD.subVectors(manoD, hombroD); if (ejeD.length() > 1e-4) ejeD.normalize(); }
    if (hombroI && manoI) { ejeI.subVectors(manoI, hombroI); if (ejeI.length() > 1e-4) ejeI.normalize(); }
    return {
      caderaY: cadera ? cadera.y : 0.9,
      cuelloY: cuello ? cuello.y : 1.4,
      hombroD: hombroD || new T.Vector3(0.2, 1.4, 0), ejeD: ejeD,
      hombroI: hombroI || new T.Vector3(-0.2, 1.4, 0), ejeI: ejeI
    };
  }

  function zonaPorPlanos(p, pl) {
    var rel = new T.Vector3();
    rel.subVectors(p, pl.hombroD);
    if (rel.dot(pl.ejeD) > 0.03) return 'brazoD';
    rel.subVectors(p, pl.hombroI);
    if (rel.dot(pl.ejeI) > 0.03) return 'brazoI';
    if (p.y >= pl.caderaY) return p.y >= pl.cuelloY ? 'cabeza' : 'torso';
    return p.x >= 0 ? 'piernaI' : 'piernaD';
  }

  /* Los huesos viven en coordenadas de MUNDO y la malla en las suyas: se pasan
     a las coordenadas de cada malla antes de comparar, si no la asignacion de
     zonas se vuelve ruido en las partes lejos del origen (pies, manos). */
  function huesosEnLocal(malla, huesos) {
    var inv = new T.Matrix4().copy(malla.matrixWorld).invert();
    return huesos.map(function (h) {
      var p = new T.Vector3(h.x, h.y, h.z).applyMatrix4(inv);
      return { x: p.x, y: p.y, z: p.z, zona: h.zona, lado: h.lado };
    });
  }
  function ejeEnLocal(malla, e) {
    var inv = new T.Matrix4().copy(malla.matrixWorld).invert();
    return { eje: e.eje.clone().transformDirection(inv), ref: e.ref.clone().transformDirection(inv), signo: e.signo };
  }

  /* Zona de cada vertice, suavizada por vecinos: la asignacion cruda deja un
     borde en dientes; votando con los vecinos el borde queda una linea. */
  function zonasSuaves(raiz, huesos) {
    var out = new Map();
    raiz.traverse(function (m) {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
      var g = m.geometry, pos = g.attributes.position, v = new T.Vector3();
      var hl = huesosEnLocal(m, huesos);
      var z = new Array(pos.count);
      for (var i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        var h = zonaMasCercana(v.x, v.y, v.z, hl);
        z[i] = h ? h.zona : 'torso';
      }
      /* vecinos desde los triangulos */
      var idx = g.index ? g.index.array : null, nb = [];
      for (var k = 0; k < pos.count; k++) nb.push([]);
      function une(a, b) { nb[a].push(b); nb[b].push(a); }
      if (idx) { for (var t = 0; t < idx.length; t += 3) { une(idx[t], idx[t + 1]); une(idx[t + 1], idx[t + 2]); une(idx[t + 2], idx[t]); } }
      else { for (var t2 = 0; t2 < pos.count; t2 += 3) { une(t2, t2 + 1); une(t2 + 1, t2 + 2); une(t2 + 2, t2); } }
      for (var paso = 0; paso < 3; paso++) {
        var nuevo = z.slice();
        for (var i2 = 0; i2 < z.length; i2++) {
          var cuenta = {}, mejor = z[i2], max = 0;
          cuenta[z[i2]] = 1;
          for (var j = 0; j < nb[i2].length; j++) {
            var zz = z[nb[i2][j]];
            cuenta[zz] = (cuenta[zz] || 0) + 1;
            if (cuenta[zz] > max) { max = cuenta[zz]; mejor = zz; }
          }
          nuevo[i2] = mejor;
        }
        z = nuevo;
      }
      out.set(m.uuid, z);
    });
    return out;
  }

  /* Compone una sola textura con dos regiones: a la izquierda el atlas del
     cuerpo, a la derecha la cara a mas resolucion. Sirve para que la cara tenga
     sus rasgos sin estirarse por el cuerpo: el cuerpo usa el atlas y solo la
     parte de adelante de la cabeza usa la region de la cara. */
  /* Saca de la foto los cinco colores de la cara pintada. Piel y pelo son
     promedios de su franja; ojos y boca se quedan con el pixel mas saturado de
     la suya, porque promediarlos los convierte en gris. */
  function paletaDeCara(foto, lado) {
    var cv = document.createElement('canvas');
    cv.width = lado; cv.height = lado;
    var g2 = cv.getContext('2d');
    var esc = Math.min(lado / (foto.width || lado), lado / (foto.height || lado));
    var dw = Math.max(1, Math.round((foto.width || lado) * esc)), dh = Math.max(1, Math.round((foto.height || lado) * esc));
    g2.imageSmoothingEnabled = true;
    g2.drawImage(foto, Math.round((lado - dw) / 2), Math.round(lado - dh), dw, dh);
    function franja(f0, f1, saturado) {
      var y = Math.round(lado * f0), h = Math.max(1, Math.round(lado * (f1 - f0)));
      var d;
      try { d = g2.getImageData(Math.round(lado * 0.20), y, Math.round(lado * 0.60), h).data; }
      catch (e) { return [200, 160, 140]; }
      if (!saturado) {
        var r = 0, gg = 0, b = 0, n = 0;
        for (var i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
        n = n || 1;
        return [Math.round(r / n), Math.round(gg / n), Math.round(b / n)];
      }
      var mejor = [140, 120, 110], m = -1;
      for (var j = 0; j < d.length; j += 4) {
        var s2 = Math.max(d[j], d[j + 1], d[j + 2]) - Math.min(d[j], d[j + 1], d[j + 2]);
        if (s2 > m) { m = s2; mejor = [d[j], d[j + 1], d[j + 2]]; }
      }
      return mejor;
    }
    var piel = franja(0.46, 0.58, false);
    var pelo = franja(0.02, 0.13, false);
    var ojos = franja(0.36, 0.46, true);
    /* la boca y el pelo se fijan: en la foto del avatar el pelo es gris claro y
       la boca sale amarilla al buscar el pixel mas saturado, y con eso la cabeza
       parece calva y la boca parece un chicle. Estos dos tonos son de pelo y de
       labio de verdad. */
    var boca = [148, 96, 92];
    var sat = Math.max(pelo[0], pelo[1], pelo[2]) - Math.min(pelo[0], pelo[1], pelo[2]);
    if (sat < 30) pelo = [92, 66, 42];   /* el pelo del avatar es gris: no sirve */
    var ceja = [Math.round(pelo[0] * 0.55), Math.round(pelo[1] * 0.55), Math.round(pelo[2] * 0.55)];
    return { piel: piel, pelo: pelo, ceja: ceja, ojos: ojos, boca: boca };
  }

  /* Mide la CARA de la foto: donde caen los ojos, cuanto se separan, donde esta
     la boca y cuanto mide, que ancho tiene la mandibula y donde empieza el pelo.
     Devuelve proporciones 0..1 del cuadro de la cara, para que la cara pintada
     salga con la geometria de la persona y no con una plantilla. Si una medida
     sale fuera de rango se descarta y queda la de la plantilla. */
  function medirCara(foto) {
    var ancho = 96;
    var alto = Math.max(8, Math.round(ancho * ((foto.height || 1) / (foto.width || 1))));
    var cv = document.createElement('canvas');
    cv.width = ancho; cv.height = alto;
    var g = cv.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.drawImage(foto, 0, 0, ancho, alto);
    var d;
    try { d = g.getImageData(0, 0, ancho, alto).data; } catch (e) { return null; }
    var px = function (x, y) { var i = (y * ancho + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
    var lum = function (c) { return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; };
    /* color de piel: el mas repetido en la banda central */
    var cuenta = {}, mejor = null, mejorN = 0;
    for (var y = Math.round(alto * 0.35); y < Math.round(alto * 0.75); y++) {
      for (var x = Math.round(ancho * 0.25); x < Math.round(ancho * 0.75); x++) {
        var c = px(x, y), k = (c[0] >> 4) + ',' + (c[1] >> 4) + ',' + (c[2] >> 4);
        cuenta[k] = (cuenta[k] || 0) + 1;
        if (cuenta[k] > mejorN) { mejorN = cuenta[k]; mejor = c; }
      }
    }
    if (!mejor) return null;
    var piel = mejor;
    var esPiel = function (c) { return Math.abs(c[0] - piel[0]) < 46 && Math.abs(c[1] - piel[1]) < 46 && Math.abs(c[2] - piel[2]) < 46; };
    /* ojos: pixeles claramente mas oscuros que la piel, en la mitad de arriba */
    var oxs = [], oys = [], boca = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, n: 0 }, peloY = null;
    for (var yy = 0; yy < alto; yy++) {
      var filaPiel = 0, filaTotal = 0;
      for (var xx = 0; xx < ancho; xx++) {
        var cc = px(xx, yy);
        filaTotal++;
        if (esPiel(cc)) filaPiel++;
        var l = lum(cc), esOscuro = l < lum(piel) * 0.78;
        if (yy > alto * 0.15 && yy < alto * 0.55 && xx > ancho * 0.18 && xx < ancho * 0.82 && esOscuro) { oxs.push(xx); oys.push(yy); }
        /* boca: rojo claramente por encima de verde y azul */
        if (yy > alto * 0.5 && xx > ancho * 0.2 && xx < ancho * 0.8 && cc[0] > cc[1] + 40 && cc[0] > cc[2] + 34) {
          boca.n++;
          if (xx < boca.x0) boca.x0 = xx; if (xx > boca.x1) boca.x1 = xx;
          if (yy < boca.y0) boca.y0 = yy; if (yy > boca.y1) boca.y1 = yy;
        }
      }
      if (peloY === null && yy > 2 && filaPiel / Math.max(1, filaTotal) > 0.42) peloY = yy / alto;
    }
    /* Todo se mide dentro de la CAJA DE LA CARA (la piel), no dentro del
       recorte: el recorte trae aire alrededor y por eso la separacion de ojos
       salia del 60% del ancho cuando en la cara son un tercio. */
    var bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
    for (var yb = 0; yb < alto; yb++) {
      for (var xb = 0; xb < ancho; xb++) {
        if (!esPiel(px(xb, yb))) continue;
        if (xb < bx0) bx0 = xb; if (xb > bx1) bx1 = xb;
        if (yb < by0) by0 = yb; if (yb > by1) by1 = yb;
      }
    }
    var anchoCara = Math.max(6, bx1 - bx0), altoCara = Math.max(6, by1 - by0);
    var nx = function (x) { return (x - bx0) / anchoCara; };
    var ny = function (y) { return (y - by0) / altoCara; };
    var res = { ojoY: null, ojoDX: null, bocaY: null, bocaW: null, peloY: null, caja: [nx(bx0), nx(bx1), ny(by0), ny(by1)].map(function (v) { return +v.toFixed(2); }) };
    if (oxs.length > 12) {
      var mx = 0, my = 0;
      for (var i = 0; i < oxs.length; i++) { mx += oxs[i]; my += oys[i]; }
      mx /= oxs.length; my /= oys.length;
      var izq = 0, der = 0, nIzq = 0, nDer = 0;
      for (var j = 0; j < oxs.length; j++) { if (oxs[j] < mx) { izq += oxs[j]; nIzq++; } else { der += oxs[j]; nDer++; } }
      if (nIzq && nDer) res.ojoDX = Math.abs(nx(der / nDer) - nx(izq / nIzq));
      res.ojoY = ny(my);
    }
    if (boca.n > 6) {
      res.bocaW = (boca.x1 - boca.x0) / anchoCara;
      res.bocaY = ny((boca.y0 + boca.y1) / 2);
    }
    res.peloY = peloY === null ? null : ny(peloY * alto);
    /* saneado: si una medida no es creible, se descarta */
    if (!(res.ojoDX > 0.18 && res.ojoDX < 0.62)) res.ojoDX = null;
    if (!(res.ojoY > 0.22 && res.ojoY < 0.58)) res.ojoY = null;
    if (!(res.bocaW > 0.12 && res.bocaW < 0.55)) res.bocaW = null;
    if (!(res.bocaY > 0.5 && res.bocaY < 0.88)) res.bocaY = null;
    if (!(res.peloY > 0.02 && res.peloY < 0.42)) res.peloY = null;
    return res;
  }

  /* La cara, dibujada en el cuadro cuadrado que luego se pega al frente de la
     cabeza. Proporciones de un rostro de frente: pelo arriba con flequillo y
     mechones, cejas, ojos con iris del color de la foto, nariz insinuada y boca.
     Todo se mide en porcentaje del cuadro para que escale solo. */
  function dibujarCara(g, x0, y0, lado, p, m) {
    m = m || {};
    var ojoY = m.ojoY || 0.395, medioDX = (m.ojoDX || 0.34) / 2, bocaY = m.bocaY || 0.725, medioBoca = (m.bocaW || 0.216) / 2, capaY = m.peloY ? Math.min(0.42, Math.max(0.16, m.peloY + 0.10)) : 0.34;
    var U = lado / 100;
    var rgb = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a === undefined ? 1 : a) + ')'; };
    var X = function (f) { return x0 + lado * f; }, Y = function (f) { return y0 + lado * f; };
    g.save();
    g.imageSmoothingEnabled = true;
    /* piel */
    g.fillStyle = rgb(p.piel);
    g.fillRect(x0, y0, lado, lado);
    /* sombra en los costados: sin esto la cara es un cuadrado plano */
    var gr = g.createLinearGradient(x0, 0, x0 + lado, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0.18)'); gr.addColorStop(0.16, 'rgba(0,0,0,0)');
    gr.addColorStop(0.84, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)');
    g.fillStyle = gr; g.fillRect(x0, y0, lado, lado);
    /* pelo: casquete con flequillo ondulado */
    g.fillStyle = rgb(p.pelo);
    g.beginPath();
    /* casquete: baja por las patillas y hace flequillo en el centro, para que
       no se lea como una vincha */
    g.moveTo(X(0), Y(0)); g.lineTo(X(1), Y(0));
    g.lineTo(X(1), Y(capaY));
    g.quadraticCurveTo(X(0.90), Y(capaY - 0.08), X(0.80), Y(capaY - 0.105));
    g.quadraticCurveTo(X(0.66), Y(capaY - 0.135), X(0.56), Y(capaY - 0.095));
    g.quadraticCurveTo(X(0.46), Y(capaY - 0.055), X(0.36), Y(capaY - 0.105));
    g.quadraticCurveTo(X(0.24), Y(capaY - 0.15), X(0.14), Y(capaY - 0.095));
    g.quadraticCurveTo(X(0.06), Y(capaY - 0.05), X(0), Y(capaY));
    g.closePath(); g.fill();
    /* mechones: tres trazos, uno claro y dos oscuros, para que no sea un bloque */
    g.lineWidth = Math.max(1, 2.2 * U); g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,0.10)';
    g.beginPath(); g.moveTo(X(0.14), Y(0.075)); g.quadraticCurveTo(X(0.34), Y(0.03), X(0.52), Y(0.075)); g.stroke();
    g.beginPath(); g.moveTo(X(0.54), Y(0.07)); g.quadraticCurveTo(X(0.72), Y(0.025), X(0.90), Y(0.08)); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.14)';
    g.beginPath(); g.moveTo(X(0.08), Y(0.13)); g.quadraticCurveTo(X(0.28), Y(0.085), X(0.46), Y(0.13)); g.stroke();
    g.beginPath(); g.moveTo(X(0.58), Y(0.12)); g.quadraticCurveTo(X(0.78), Y(0.08), X(0.94), Y(0.13)); g.stroke();
    /* cejas */
    g.fillStyle = rgb(p.ceja, 0.95);
    g.beginPath(); g.ellipse(X(0.5 - medioDX), Y(ojoY - 0.09), 0.105 * lado, 0.026 * lado, -0.06, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(X(0.5 + medioDX), Y(ojoY - 0.09), 0.105 * lado, 0.026 * lado, 0.06, 0, Math.PI * 2); g.fill();
    /* ojos: blanco, iris del color de la foto, pupila y brillo */
    [[0.5 - medioDX, -1], [0.5 + medioDX, 1]].forEach(function (o) {
      var cx = X(o[0]), cy = Y(ojoY), rx = 0.086 * lado, ry = 0.045 * lado;
      g.fillStyle = 'rgba(250,248,244,1)';
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.18)';
      g.beginPath(); g.ellipse(cx, cy - ry * 0.45, rx * 0.98, ry * 0.42, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = rgb(p.ojos);
      g.beginPath(); g.arc(cx, cy, 0.040 * lado, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(16,14,14,1)';
      g.beginPath(); g.arc(cx, cy, 0.018 * lado, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.beginPath(); g.arc(cx - 0.016 * lado * o[1], cy - 0.014 * lado, 0.010 * lado, 0, Math.PI * 2); g.fill();
      /* parpado: linea superior */
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = Math.max(1, 1.4 * U);
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    });
    /* nariz: sombra corta y dos fosas */
    g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = Math.max(1, 2.6 * U);
    g.beginPath(); g.moveTo(X(0.5), Y(ojoY + 0.045)); g.quadraticCurveTo(X(0.545), Y(ojoY + 0.135), X(0.52), Y(ojoY + 0.180)); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.beginPath(); g.ellipse(X(0.468), Y(ojoY + 0.187), 0.017 * lado, 0.011 * lado, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(X(0.532), Y(ojoY + 0.187), 0.017 * lado, 0.011 * lado, 0, 0, Math.PI * 2); g.fill();
    /* boca: labio superior e inferior con la linea del medio */
    g.fillStyle = rgb(p.boca, 0.95);
    g.beginPath(); g.ellipse(X(0.5), Y(bocaY - 0.017), medioBoca * lado, 0.024 * lado, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(X(0.5), Y(bocaY + 0.017), medioBoca * 0.92 * lado, 0.022 * lado, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(60,20,20,0.55)'; g.lineWidth = Math.max(1, 1.6 * U);
    g.beginPath(); g.moveTo(X(0.5 - medioBoca * 0.92), Y(bocaY + 0.001)); g.quadraticCurveTo(X(0.5), Y(bocaY + 0.015), X(0.5 + medioBoca * 0.92), Y(bocaY + 0.001)); g.stroke();
    /* menton: una sombra suave abajo */
    var gm = g.createRadialGradient(X(0.5), Y(0.86), 0.02 * lado, X(0.5), Y(0.86), 0.30 * lado);
    gm.addColorStop(0, 'rgba(0,0,0,0.10)'); gm.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gm; g.fillRect(x0, y0 + lado * 0.7, lado, lado * 0.3);
    g.restore();
  }

  function componerPiel(opciones) {
    opciones = opciones || {};
    var E = opciones.escala || 4;                 /* 64 -> 256 */
    var ancho = 64 * E * 2, alto = 64 * E;
    var cv = document.createElement('canvas');
    cv.width = ancho; cv.height = alto;
    var g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(opciones.atlas, 0, 0, 64 * E, alto);
    var regionCara = null, pelo = null, piel = null;
    if (opciones.cara) {
      /* la region de la cara: un marco del color del cuerpo (para que la
         costura con el cuello y el pecho no muestre piel), dentro un cuadro de
         tono de piel y dentro la cara. Asi ninguna interpolacion arrastra
         pixeles de la cara al pecho. */
      var lado = Math.round(alto * (opciones.caraOcupa || 0.78));
      var x0 = 64 * E + Math.round((ancho / 2 - lado) / 2), y0 = Math.round((alto - lado) / 2);
      g.fillStyle = opciones.borde || '#386034';
      g.fillRect(64 * E, 0, ancho - 64 * E, alto);
      var marco = Math.round(lado * 0.16);
      g.fillStyle = opciones.tono || '#c49284';
      g.fillRect(x0 - marco, y0 - marco, lado + marco * 2, lado + marco * 2);
      /* La cara ya no se proyecta: se PINTA con los colores que se sacan de la
         foto. Un recorte de 520x380 estirado sobre una cabeza de 87.554
         vertices sale sucio de cerca y blando de lejos; una cara dibujada sale
         limpia en los dos tamanos. */
      g.imageSmoothingEnabled = true;
      var pal = paletaDeCara(opciones.cara, lado);
      /* la medicion de geometria queda disponible pero apagada: con el recorte
         del avatar las proporciones que salen son peores que la plantilla */
      var med2 = opciones.caraMedida ? medirCara(opciones.cara) : null;
      var k = 1.0;
      pal.pelo = [Math.round(pal.pelo[0] * k), Math.round(pal.pelo[1] * k), Math.round(pal.pelo[2] * k)];
      var colorPelo = 'rgb(' + pal.pelo[0] + ',' + pal.pelo[1] + ',' + pal.pelo[2] + ')';
      g.fillStyle = colorPelo;
      g.fillRect(x0, y0, lado, lado);
      if (opciones.caraModo === 'foto') {
        /* el modo viejo queda para comparar */
        var cw = opciones.cara.width || lado, ch = opciones.cara.height || lado;
        var esc = Math.min(lado / cw, lado / ch);
        var dw = Math.max(1, Math.round(cw * esc)), dh = Math.max(1, Math.round(ch * esc));
        g.imageSmoothingEnabled = false;
        g.drawImage(opciones.cara, Math.round(x0 + (lado - dw) / 2), Math.round(y0 + (lado - dh)), dw, dh);
      } else {
        dibujarCara(g, x0, y0, lado, pal, med2);
      }
      /* la region es el cuadro entero (cuadrado): el parche de la malla tambien
         es cuadrado, asi la proporcion de la foto se conserva sobre la cabeza */
      regionCara = {
        x0: x0 / ancho, x1: (x0 + lado) / ancho,
        y0: y0 / alto, y1: (y0 + lado) / alto,
        marcoU: (64 * E + 6) / ancho, marcoV: 0.5
      };
      /* la franja de arriba del cuadro ya quedo pintada con colorPelo: ahi
         apunta el pelo de la coronilla y la nuca, no a un pixel claro de la foto */
      pelo = { u: (x0 + lado * 0.5) / ancho, v: (y0 + lado * 0.012) / alto, color: colorPelo };
      piel = { u: (x0 + lado * 0.24) / ancho, v: (y0 + lado * 0.52) / alto };
    }
    var tex = new T.CanvasTexture(cv);
    /* pixel art de cerca, suave de lejos: sin esto la cara hierve de ruido
       cuando el personaje se ve pequeño */
    tex.magFilter = T.NearestFilter; tex.minFilter = T.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.flipY = false; tex.needsUpdate = true;
    return { textura: tex, canvas: cv, fraccionAtlas: 0.5, regionCara: regionCara, pelo: pelo, piel: piel, medidasCara: med2 };
  }

  /* Le pone a un cuerpo el mapa UV 64x64 clasico y una sola textura, sin mover
     ni un vertice: cada vertice se envuelve en el cilindro de su zona y cae en
     el rectangulo que le toca segun el angulo. */
  function ponerPiel(raiz, textura, opciones) {
    opciones = opciones || {};
    var fraccion = opciones.fraccionAtlas || 1;
    var conf = opciones.cara || null;
    var huesos = zonasDeHuesos(raiz), ejes = ejesDeZona(raiz), cacheZonas = zonasSuaves(raiz, huesos);
    var ejesLocales = new Map();
    raiz.updateMatrixWorld(true);
    raiz.traverse(function (m) {
      if (!m.isMesh) return;
      var o = {};
      Object.keys(ejes).forEach(function (k) { o[k] = ejeEnLocal(m, ejes[k]); });
      ejesLocales.set(m.uuid, o);
    });
    var caja = {}, v = new T.Vector3();
    raiz.updateMatrixWorld(true);
    raiz.traverse(function (m) {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
      var pos = m.geometry.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        var z = (cacheZonas.get(m.uuid) || [])[i] || 'torso';
        var c = caja[z] || (caja[z] = { minx: 1e9, maxx: -1e9, miny: 1e9, maxy: -1e9, minz: 1e9, maxz: -1e9 });
        if (v.x < c.minx) c.minx = v.x; if (v.x > c.maxx) c.maxx = v.x;
        if (v.y < c.miny) c.miny = v.y; if (v.y > c.maxy) c.maxy = v.y;
        if (v.z < c.minz) c.minz = v.z; if (v.z > c.maxz) c.maxz = v.z;
      }
    });
    /* medida del frente de la cabeza: centro y extension reales, con percentiles
       para que un vertice suelto no estire la cara */
    var med = null;
    if (conf) {
      var xs = [], ts = [], tmpN = new T.Vector3(), tmpV = new T.Vector3(), tmpR = new T.Vector3();
      raiz.traverse(function (m) {
        if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
        var zs = cacheZonas.get(m.uuid); if (!zs) return;
        var ps = m.geometry.attributes.position, ns = m.geometry.attributes.normal;
        var ejs = ejesLocales.get(m.uuid) || ejes;
        for (var i = 0; i < ps.count; i++) {
          if (zs[i] !== 'cabeza') continue;
          var cc = caja['cabeza']; if (!cc) continue;
          var ej2 = ejs['cabeza'] || ejs.torso; if (!ej2) continue;
          var eje2 = ej2.eje;
          var f2 = new T.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new T.Quaternion()).invert());
          f2.addScaledVector(eje2, -f2.dot(eje2)); if (f2.lengthSq() < 1e-6) continue; f2.normalize();
          var l2 = new T.Vector3().crossVectors(eje2, f2).normalize();
          tmpV.fromBufferAttribute(ps, i);
          if (ns) tmpN.fromBufferAttribute(ns, i); else tmpN.set(0, 0, 1);
          if (tmpN.dot(f2) <= 0.35) continue;
          tmpR.set(tmpV.x - (cc.minx + cc.maxx) / 2, tmpV.y - (cc.miny + cc.maxy) / 2, tmpV.z - (cc.minz + cc.maxz) / 2);
          var alto2 = Math.abs(eje2.x) * (cc.maxx - cc.minx) + Math.abs(eje2.y) * (cc.maxy - cc.miny) + Math.abs(eje2.z) * (cc.maxz - cc.minz);
          if (alto2 < 1e-6) continue;
          xs.push(tmpR.dot(l2));
          ts.push(Math.min(1, Math.max(0, (tmpR.dot(eje2) + alto2 / 2) / alto2)));
        }
      });
      if (xs.length > 8) {
        xs.sort(function (a, b) { return a - b; }); ts.sort(function (a, b) { return a - b; });
        var q = function (arr, f) { return arr[Math.min(arr.length - 1, Math.max(0, Math.round((arr.length - 1) * f)))]; };
        med = { cx: (q(xs, 0.06) + q(xs, 0.94)) / 2, hx: Math.max(1e-4, (q(xs, 0.94) - q(xs, 0.06)) / 2),
                ct: (q(ts, 0.06) + q(ts, 0.94)) / 2, ht: Math.max(1e-4, (q(ts, 0.94) - q(ts, 0.06)) / 2) };
      }
    }
    /* altura del borde del sueter: la cadera. Todo lo que queda por encima lleva
       el buzo y todo lo que queda por debajo lleva el pantalon, sea cual sea la
       zona a la que el hueso mas cercano haya mandado el vertice. Asi el borde
       sale recto y no dentado. */
    var hemY = null;
    raiz.traverse(function (o) {
      if (hemY !== null || !o.isBone) return;
      if (!/hips|pelvis/i.test(o.name || '')) return;
      hemY = o.getWorldPosition(new T.Vector3()).y;
    });
    /* Si el modelo trae las prendas separadas por malla (outfit_top, outfit_bottom,
       outfit_shoes...), cada malla lleva un solo color y el borde del sueter queda
       donde termina su propia geometria. El corte por altura solo se usa en los
       modelos que traen todo el cuerpo en una malla. */
    function zonaPorMalla(nombre) {
      var s2 = (nombre || '').toLowerCase();
      if (/outfit_top|hoodie|sweater|jersey|shirt|blouse|jacket|chaqueta|buzo/.test(s2)) return 'torso';
      if (/outfit_bottom|pant|trouser|jean|short|falda|skirt|pollera/.test(s2)) return 'pierna';
      if (/outfit_shoes|shoe|boot|sneaker|zapato/.test(s2)) return 'calzado';
      return null;
    }
    var cuenta = { cara: 0, piel: 0, pelo: 0, marco: 0, atlas: 0, tPeloMin: 9, tPeloMax: -9, tPielMin: 9, tPielMax: -9, tCaraMin: 9, tCaraMax: -9 };
    var material = new T.MeshStandardMaterial({ map: textura, roughness: 0.95, metalness: 0, skinning: true, vertexColors: false });
    var u2 = new T.Vector3(), v2 = new T.Vector3(), rel = new T.Vector3(), n = new T.Vector3(), vw = new T.Vector3(), qTmp = new T.Quaternion();
    raiz.traverse(function (m) {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
      var g = m.geometry, pos = g.attributes.position, nor = g.attributes.normal;
      var uv = new Float32Array(pos.count * 2);
      for (var i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        if (nor) n.fromBufferAttribute(nor, i); else n.set(0, 0, 1);
        var zMalla = zonaPorMalla(m.name);
        var z = (cacheZonas.get(m.uuid) || [])[i] || 'torso';
        if (zMalla === 'torso') z = 'torso';
        else if (zMalla === 'pierna' || zMalla === 'calzado') z = (z === 'piernaI' ? 'piernaI' : 'piernaD');
        var ejLocal = ejesLocales.get(m.uuid) || ejes;
        var c = caja[zEf] || caja[z] || caja.torso, ej = ejLocal[zEf] || ejLocal[z] || ejLocal.torso || ejes.torso;
        var eje = ej.eje;
        /* Base estable: adelante del modelo (+Z) pasado al espacio local de la
           malla y hecho perpendicular al eje de la zona; el lateral sale de ahi.
           Antes se usaba una referencia que podia quedar casi paralela al eje y
           el angulo saltaba de una cara a otra: eso hacian los parches oscuros
           y el borde dentado del sueter. */
        v2.set(0, 0, 1).applyQuaternion(m.getWorldQuaternion(qTmp).invert());
        v2.addScaledVector(eje, -v2.dot(eje));
        if (v2.lengthSq() < 1e-8) v2.set(0, 1, 0);
        v2.normalize();                                   /* adelante */
        u2.crossVectors(eje, v2).normalize();             /* lateral */
        rel.set(v.x - (c.minx + c.maxx) / 2, v.y - (c.miny + c.maxy) / 2, v.z - (c.minz + c.maxz) / 2);
        var s = rel.dot(eje), r1 = rel.dot(u2), r2 = rel.dot(v2);
        var alto = 0;
        if (Math.abs(eje.y) > 0.5) alto = c.maxy - c.miny;
        else if (Math.abs(eje.x) > 0.5) alto = c.maxx - c.minx;
        else alto = c.maxz - c.minz;
        var t = alto > 1e-6 ? (s + alto / 2) / alto : 0.5;
        t = Math.min(1, Math.max(0, t));
        /* el calzado es su propia malla: lleva un pixel fijo del atlas para que
           las botas tengan su color sin manchar el pantalon */
        var esCalzado = /shoe|boot|zapato|foot|sneaker/i.test(m.name || '');
        var ang = Math.atan2(r1, r2) * 180 / Math.PI; /* 0 = adelante, +-180 = atras */
        /* solo las cuatro caras laterales: las tapas (arriba/abajo) se comen
           los bordes y meten colores de otra pieza en las costuras */
        var a = ang; if (a < 0) a += 360;   /* 0..360, 0 adelante, 180 atras */
        var cara, f;
        if (a < 45 || a >= 315) { cara = 'frente'; f = a < 45 ? (a + 45) / 90 : (a - 315) / 90; }
        else if (a < 135) { cara = 'der'; f = (a - 45) / 90; }
        else if (a < 225) { cara = 'atras'; f = (a - 135) / 90; }
        else { cara = 'izq'; f = (a - 225) / 90; }
        var zEf = z;
        if (hemY !== null && !zMalla && (z === 'torso' || z === 'piernaD' || z === 'piernaI')) {
          vw.set(v.x, v.y, v.z).applyMatrix4(m.matrixWorld);
          if (vw.y >= hemY) zEf = 'torso';
          else zEf = (z === 'torso') ? 'piernaD' : z;
        }
        var tabla = LAYOUT[zEf] || LAYOUT.torso;   /* una zona sin mapa propio usa el torso */
        var rect = tabla[cara] || tabla.frente;
        var uu = f;
        var uFinal, vFinal;
        if (conf && z === 'cabeza') {
          /* la cabeza entera usa la mitad derecha de la textura: el frente lleva
             la cara y el resto un pixel liso del marco, asi la costura no se ve
             y el cuello y el pecho nunca tocan pixeles de la cara */
          var R = conf.region;
          /* adelante en el espacio del modelo (el personaje mira a +Z) pasado al
             espacio local de la malla, y perpendicular al eje del hueso */
          var fwd = new T.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new T.Quaternion()).invert());
          fwd.addScaledVector(eje, -fwd.dot(eje));
          if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, 1);
          fwd.normalize();
          var lado = new T.Vector3().crossVectors(eje, fwd).normalize();
          var nf = n.dot(fwd);
          var tMinC = (conf.tMin === undefined ? 0.10 : conf.tMin);
          var mitad = 0.5 * (Math.abs(lado.x) * (c.maxx - c.minx) + Math.abs(lado.y) * (c.maxy - c.miny) + Math.abs(lado.z) * (c.maxz - c.minz));
          var tMaxC = (conf.tMax === undefined ? 1 : conf.tMax);
          var tMinC2 = tMinC;
          var altoEje = Math.abs(eje.x) * (c.maxx - c.minx) + Math.abs(eje.y) * (c.maxy - c.miny) + Math.abs(eje.z) * (c.maxz - c.minz);
          var anchoCara = 2 * mitad, altoCara = altoEje;
          if (med && conf.aspecto) {
            /* El parche de la cara es CUADRADO en el mundo y se manda al cuadro
               cuadrado de la textura. Asi la proporcion de la imagen dentro del
               cuadro se conserva tal cual sobre la malla: no se estira. */
            var ensancha = (conf.ensancha === undefined ? 1.1 : conf.ensancha);
            var ladoMundo = 2 * med.hx * ensancha;
            var altoMundoFrente = 2 * med.ht * altoEje;
            var tope = altoMundoFrente * (conf.altoMax || 1.0);
            if (ladoMundo > tope) ladoMundo = tope;
            anchoCara = ladoMundo;
            altoCara = ladoMundo;                       /* cuadrado */
            var altoCaraT = altoCara / altoEje;         /* en unidades de t */
            /* centrado en el frente medido (la cara ocupa el frente entero) */
            tMinC2 = med.ct - altoCaraT / 2;
            tMaxC = tMinC2 + altoCaraT;
          }
          var nMin = (conf.nMin === undefined ? 0.5 : conf.nMin);
          var enCara = (nf > nMin);
          if (enCara) { cuenta.cara++; if (t < cuenta.tCaraMin) cuenta.tCaraMin = t; if (t > cuenta.tCaraMax) cuenta.tCaraMax = t;
            /* proyeccion plana sobre el cuadro: cada vertice cae donde le toca
               por su posicion, sin repetir la cara a los lados. Los que quedan
               fuera del cuadro se pegan al borde (barbilla abajo, pelo arriba). */
            var u01 = med ? (0.5 + (rel.dot(lado) - med.cx) / Math.max(1e-6, anchoCara))
                          : (0.5 + (rel.dot(lado) / Math.max(1e-6, anchoCara)));
            var t01 = Math.min(1, Math.max(0, (t - tMinC2) / Math.max(1e-6, tMaxC - tMinC2)));
            /* se deja un margen dentro del cuadro: si un vertice cae justo en el
               borde, el filtrado de la textura mezcla con el marco de tono piel y
               la coronilla salia de un beige palido (parecia calva). Con el
               margen, la coronilla lee el pelo del cuadro, no su borde. */
            var uu2 = 0.03 + 0.94 * Math.min(1, Math.max(0, u01));
            var tt2 = 0.03 + 0.94 * t01;
            uFinal = R.x0 + uu2 * (R.x1 - R.x0);
            vFinal = R.y1 - tt2 * (R.y1 - R.y0);                /* v=0 arriba */
          } else if (conf.piel && t < (conf.cuelloEn === undefined ? 0.08 : conf.cuelloEn)) {
            /* barbilla y cuello: piel, no pelo, o el personaje sale con barba */
            uFinal = conf.piel.u; vFinal = conf.piel.v; cuenta.piel++; if (t < cuenta.tPielMin) cuenta.tPielMin = t; if (t > cuenta.tPielMax) cuenta.tPielMax = t;
          } else if (conf.pelo) {
            /* coronilla, nuca y lados: el pelo del atlas, para que la cabeza no
               quede calva alrededor de la cara */
            uFinal = conf.pelo.u; vFinal = conf.pelo.v; cuenta.pelo++; if (t < cuenta.tPeloMin) cuenta.tPeloMin = t; if (t > cuenta.tPeloMax) cuenta.tPeloMax = t;
          } else {
            uFinal = R.marcoU; vFinal = R.marcoV; cuenta.marco++;
          }
        } else {
          cuenta.atlas++;
          var x0 = ((rect[0] + 0.5) / 64) * fraccion, y0 = (rect[1] + 0.5) / 64;
          var an = ((rect[2] - 1) / 64) * fraccion, al = (rect[3] - 1) / 64;
          uFinal = x0 + Math.min(1, Math.max(0, uu)) * an;
          vFinal = y0 + (1 - t) * al;
          if (esCalzado && (zEf === 'piernaD' || zEf === 'piernaI')) {
            uFinal = (2.5 / 64) * fraccion; vFinal = 35.5 / 64;
          }
        }
        uv[i * 2] = uFinal;
        uv[i * 2 + 1] = vFinal;
      }
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      m.material = material;
      m.material.needsUpdate = true;
    });
    raiz.userData.cuentaPiel = cuenta;
    return material;
  }

  /* Piel por PROYECCION: cada vertice toma el punto de la foto que le toca.
     Camino aparte de ponerPiel (que sigue igual). No usa atlas ni las UV del
     modelo: proyecta el cuerpo YA POSADO sobre la foto y le pega ese pixel. */
  function ponerPielFoto(raiz, foto, opciones) {
    opciones = opciones || {};
    var cf = opciones.cajaFoto || { u0: 0, v0: 0, u1: 1, v1: 1 };
    var v = new T.Vector3(), w = new T.Vector3(), n = new T.Vector3();
    raiz.updateMatrixWorld(true);
    var caja = new T.Box3(), hay = false;
    raiz.traverse(function (m) {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
      var pos = m.geometry.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        if (m.isSkinnedMesh && m.boneTransform) { try { m.boneTransform(i, v); } catch (e) {} }
        w.copy(v).applyMatrix4(m.matrixWorld);
        caja.expandByPoint(w); hay = true;
      }
    });
    if (!hay) return null;
    var minx = caja.min.x, maxx = caja.max.x, miny = caja.min.y, maxy = caja.max.y;
    var ancho = Math.max(1e-6, maxx - minx), alto = Math.max(1e-6, maxy - miny);
    /* la cabeza lleva su propia caja: si se proyecta con la caja del cuerpo
       entero, la cara se estira y el pelo se corre hacia arriba. Con su caja
       (menton-cuello a coronilla, oreja a oreja) la cara cae donde va. */
    var cc = opciones.cajaCara || null;
    var caraCaja = null;
    if (cc) {
      var yCuello = null;
      raiz.traverse(function (o) {
        if (yCuello !== null || !o.isBone) return;
        if (!/neck/i.test(o.name || '')) return;
        yCuello = o.getWorldPosition(new T.Vector3()).y;
      });
      if (yCuello === null || yCuello <= miny || yCuello >= maxy) yCuello = miny + alto * 0.86;
      var cminx = 1e9, cmaxx = -1e9;
      raiz.traverse(function (m) {
        if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
        var pos0 = m.geometry.attributes.position;
        for (var i0 = 0; i0 < pos0.count; i0++) {
          v.fromBufferAttribute(pos0, i0);
          if (m.isSkinnedMesh && m.boneTransform) { try { m.boneTransform(i0, v); } catch (e) {} }
          w.copy(v).applyMatrix4(m.matrixWorld);
          if (w.y < yCuello) continue;
          if (w.x < cminx) cminx = w.x; if (w.x > cmaxx) cmaxx = w.x;
        }
      });
      if (cminx > cmaxx) { cminx = minx; cmaxx = maxx; }
      caraCaja = { y0: yCuello, y1: maxy, x0: cminx, x1: cmaxx };
    }
    var tex = (foto && foto.isTexture) ? foto : new T.CanvasTexture(foto);
    tex.needsUpdate = true;
    var material = new T.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.95, metalness: 0, skinning: true });
    var cuentas = { vertices: 0, atras: 0, cara: 0 };
    raiz.traverse(function (m) {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
      var g = m.geometry, pos = g.attributes.position, nor = g.attributes.normal;
      var uv = new Float32Array(pos.count * 2), col = new Float32Array(pos.count * 3);
      var q = m.getWorldQuaternion(new T.Quaternion());
      for (var i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        if (m.isSkinnedMesh && m.boneTransform) { try { m.boneTransform(i, v); } catch (e) {} }
        w.copy(v).applyMatrix4(m.matrixWorld);
        var fx = (w.x - minx) / ancho, fy = (w.y - miny) / alto;
        fx = Math.min(1, Math.max(0, fx)); fy = Math.min(1, Math.max(0, fy));
        var box = cf, fxv = fx, fyv = fy;
        if (nor) n.fromBufferAttribute(nor, i).applyQuaternion(q); else n.set(0, 0, 1);
        /* la cara: solo la parte de delante de la cabeza, con su caja propia */
        if (caraCaja && n.z >= 0.2 && w.y > caraCaja.y0) {
          var gx = (w.x - caraCaja.x0) / Math.max(1e-6, caraCaja.x1 - caraCaja.x0);
          var gy = (w.y - caraCaja.y0) / Math.max(1e-6, caraCaja.y1 - caraCaja.y0);
          box = cc; fxv = Math.min(1, Math.max(0, gx)); fyv = Math.min(1, Math.max(0, gy));
          cuentas.cara++;
        }
        uv[i * 2] = box.u0 + fxv * (box.u1 - box.u0);
        /* la textura se sube volteada (flipY): v=0 es la fila de abajo de la
           imagen, asi que hay que invertir la v de la foto */
        uv[i * 2 + 1] = 1 - (box.v1 - fyv * (box.v1 - box.v0));
        /* la espalda se oscurece: si no, se ve la foto espejada por detras */
        var k = n.z >= 0 ? 1 : 0.45;
        if (k < 1) cuentas.atras++;
        col[i * 3] = k; col[i * 3 + 1] = k; col[i * 3 + 2] = k;
        cuentas.vertices++;
      }
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      g.setAttribute('color', new T.BufferAttribute(col, 3));
      m.material = material;
      m.material.needsUpdate = true;
    });
    raiz.userData.cuentaPielFoto = cuentas;
    return { material: material, caja: caja, cuentas: cuentas };
  }

  /* ---------- 5c. cualquier imagen, proyectada sobre el cuerpo ---------- */

  /* Pinta el cuerpo con CUALQUIER imagen (PNG/JPG/WEBP, la medida que sea, el
     layout que sea). No pide atlas ni rectangulos: la imagen se envuelve como
     un cilindro alrededor de cada zona del cuerpo, asi que da la vuelta entera
     sin huecos. `modo` admite 'cilindro' (por defecto), 'plano' (la imagen de
     frente, espejada a la espalda) o 'clasico' (atlas 64x64, ver ponerPiel). */
  /* Ajusta el CUERPO a las medidas de una persona. No mueve vertices a mano:
     alarga o acorta los huesos moviendo la posicion local del hijo, y agranda o
     achica la cabeza escalando su hueso. Asi dos fotos distintas dan dos cuerpos
     distintos con el mismo modelo. Las medidas que espera son las que salen de
     los 33 puntos, con el alto del cuerpo como unidad. */
  function escalarHuesos(raiz, props, opciones) {
    opciones = opciones || {};
    var T = window.THREE;
    if (!T || !raiz || !props) return null;
    var limpia = function (n) {
      var t = String(n || '').toLowerCase().replace(/[^a-z0-9]/gi, '');
      var i = t.lastIndexOf('mixamorig');
      return i >= 0 ? t.slice(i + 9) : t;
    };
    var h = {};
    raiz.traverse(function (o) { if (o.isBone && !h[limpia(o.name)]) h[limpia(o.name)] = o; });
    var g = function (n) { return h[n] || null; };
    var LArm = g('leftarm'), RArm = g('rightarm'), LFore = g('leftforearm'), RFore = g('rightforearm'),
        LHand = g('lefthand'), RHand = g('righthand'),
        LUp = g('leftupleg'), RUp = g('rightupleg'), LLeg = g('leftleg'), RLeg = g('rightleg'),
        LFoot = g('leftfoot'), RFoot = g('rightfoot'), Hips = g('hips'), Head = g('head'),
        Spine = g('spine'), Spine1 = g('spine1'), Spine2 = g('spine2'), Neck = g('neck');
    if (!LArm || !RArm || !LUp || !Hips || !Head) return null;
    raiz.updateMatrixWorld(true);
    var wp = function (b) { var v = new T.Vector3(); b.getWorldPosition(v); return v; };
    var d = function (a, b) { return a.distanceTo(b); };
    var medio = function (a, b) { return a.clone().add(b).multiplyScalar(0.5); };
    var hI = wp(LArm), hD = wp(RArm), cI = wp(LUp), cD = wp(RUp), ca = wp(Head);
    var pieI = LFoot ? wp(LFoot) : wp(LLeg), pieD = RFoot ? wp(RFoot) : wp(RLeg);
    var hombrosMed = medio(hI, hD), piesMed = medio(pieI, pieD);
    var m0 = {
      hombros: d(hI, hD),
      brazo: d(hI, wp(LFore)) + d(wp(LFore), wp(LHand || LFore)),
      pierna: d(cI, wp(LLeg)) + d(wp(LLeg), pieI),
      tronco: d(cI, hombrosMed),
      cabeza: d(ca, hombrosMed)
    };
    var alto0 = d(hombrosMed, piesMed) + m0.cabeza;
    if (alto0 < 1e-6) return null;
    var lim = function (v) { return Math.max(0.5, Math.min(2.0, v)); };
    var f = {
      hombros: lim((props.hombros || m0.hombros / alto0) / (m0.hombros / alto0)),
      brazo: lim((props.brazo || m0.brazo / alto0) / (m0.brazo / alto0)),
      pierna: lim((props.pierna || m0.pierna / alto0) / (m0.pierna / alto0)),
      tronco: lim((props.tronco || m0.tronco / alto0) / (m0.tronco / alto0)),
      cabeza: lim((props.cabeza || m0.cabeza / alto0) / (m0.cabeza / alto0))
    };
    var mezcla = (opciones.fuerza === undefined ? 1 : opciones.fuerza);   /* 0 = no tocar, 1 = todo */
    var apl = function (v, k) { return 1 + (k - 1) * mezcla; };
    /* brazos y piernas: el hijo se aleja o se acerca a lo largo del hueso */
    if (LFore) LFore.position.multiplyScalar(apl(1, f.brazo));
    if (RFore) RFore.position.multiplyScalar(apl(1, f.brazo));
    if (LHand) LHand.position.multiplyScalar(apl(1, f.brazo));
    if (RHand) RHand.position.multiplyScalar(apl(1, f.brazo));
    if (LLeg) LLeg.position.multiplyScalar(apl(1, f.pierna));
    if (RLeg) RLeg.position.multiplyScalar(apl(1, f.pierna));
    if (LFoot) LFoot.position.multiplyScalar(apl(1, f.pierna));
    if (RFoot) RFoot.position.multiplyScalar(apl(1, f.pierna));
    /* ancho de hombros: el hueso del brazo se corre hacia afuera */
    var fh = apl(1, f.hombros);
    LArm.position.x *= fh; RArm.position.x *= fh;
    /* tronco: se reparte entre la cadena de la columna */
    var cadena = [Spine, Spine1, Spine2, Neck].filter(Boolean);
    var ft = apl(1, f.tronco);
    cadena.forEach(function (b) { b.position.multiplyScalar(Math.pow(ft, 1 / Math.max(1, cadena.length))); });
    /* cabeza: tamano del craneo */
    Head.scale.multiplyScalar(apl(1, f.cabeza));
    raiz.updateMatrixWorld(true);
    return { factores: f, reposo: m0, alto0: alto0 };
  }

  function ponerImagen(raiz, imagen, opciones) {
    opciones = opciones || {};
    var modo = opciones.modo || 'cilindro';
    var textura = imagen;
    if (!(textura && textura.isTexture)) {
      if (typeof imagen === 'string') {
        textura = new T.TextureLoader().load(imagen);
      } else {
        textura = new T.Texture(textura);
      }
      textura.magFilter = T.LinearFilter; textura.minFilter = T.LinearMipMapLinearFilter;
      textura.flipY = false;
      textura.wrapS = T.RepeatWrapping; textura.wrapT = T.ClampToEdgeWrapping;
      textura.needsUpdate = true;
    }
    var huesos = zonasDeHuesos(raiz), ejes = ejesDeZona(raiz), cacheZonas = zonasSuaves(raiz, huesos);
    var caja = {}, v = new T.Vector3();
    raiz.updateMatrixWorld(true);
    raiz.traverse(function (m) {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
      var pos = m.geometry.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        var z = (cacheZonas.get(m.uuid) || [])[i] || 'torso';
        var c = caja[z] || (caja[z] = { minx: 1e9, maxx: -1e9, miny: 1e9, maxy: -1e9, minz: 1e9, maxz: -1e9 });
        if (v.x < c.minx) c.minx = v.x; if (v.x > c.maxx) c.maxx = v.x;
        if (v.y < c.miny) c.miny = v.y; if (v.y > c.maxy) c.maxy = v.y;
        if (v.z < c.minz) c.minz = v.z; if (v.z > c.maxz) c.maxz = v.z;
      }
    });
    /* medida del frente de la cabeza: centro y extension reales, con percentiles
       para que un vertice suelto no estire la cara */
    var med = null;
    if (conf) {
      var xs = [], ts = [], tmpN = new T.Vector3(), tmpV = new T.Vector3(), tmpR = new T.Vector3();
      raiz.traverse(function (m) {
        if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
        var zs = cacheZonas.get(m.uuid); if (!zs) return;
        var ps = m.geometry.attributes.position, ns = m.geometry.attributes.normal;
        var ejs = ejesLocales.get(m.uuid) || ejes;
        for (var i = 0; i < ps.count; i++) {
          if (zs[i] !== 'cabeza') continue;
          var cc = caja['cabeza']; if (!cc) continue;
          var ej2 = ejs['cabeza'] || ejs.torso; if (!ej2) continue;
          var eje2 = ej2.eje;
          var f2 = new T.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new T.Quaternion()).invert());
          f2.addScaledVector(eje2, -f2.dot(eje2)); if (f2.lengthSq() < 1e-6) continue; f2.normalize();
          var l2 = new T.Vector3().crossVectors(eje2, f2).normalize();
          tmpV.fromBufferAttribute(ps, i);
          if (ns) tmpN.fromBufferAttribute(ns, i); else tmpN.set(0, 0, 1);
          if (tmpN.dot(f2) <= 0.35) continue;
          tmpR.set(tmpV.x - (cc.minx + cc.maxx) / 2, tmpV.y - (cc.miny + cc.maxy) / 2, tmpV.z - (cc.minz + cc.maxz) / 2);
          var alto2 = Math.abs(eje2.x) * (cc.maxx - cc.minx) + Math.abs(eje2.y) * (cc.maxy - cc.miny) + Math.abs(eje2.z) * (cc.maxz - cc.minz);
          if (alto2 < 1e-6) continue;
          xs.push(tmpR.dot(l2));
          ts.push(Math.min(1, Math.max(0, (tmpR.dot(eje2) + alto2 / 2) / alto2)));
        }
      });
      if (xs.length > 8) {
        xs.sort(function (a, b) { return a - b; }); ts.sort(function (a, b) { return a - b; });
        var q = function (arr, f) { return arr[Math.min(arr.length - 1, Math.max(0, Math.round((arr.length - 1) * f)))]; };
        med = { cx: (q(xs, 0.06) + q(xs, 0.94)) / 2, hx: Math.max(1e-4, (q(xs, 0.94) - q(xs, 0.06)) / 2),
                ct: (q(ts, 0.06) + q(ts, 0.94)) / 2, ht: Math.max(1e-4, (q(ts, 0.94) - q(ts, 0.06)) / 2) };
      }
    }
    var material = new T.MeshStandardMaterial({ map: textura, roughness: 0.95, metalness: 0, skinning: true, vertexColors: false });
    var u2 = new T.Vector3(), v2 = new T.Vector3(), rel = new T.Vector3();
    raiz.traverse(function (m) {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
      var g = m.geometry, pos = g.attributes.position;
      var uv = new Float32Array(pos.count * 2);
      for (var i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        var z = (cacheZonas.get(m.uuid) || [])[i] || 'torso';
        var c = caja[z] || caja.torso, ej = ejes[z] || ejes.torso;
        var eje = ej.eje;
        v2.crossVectors(eje, ej.ref).normalize();
        u2.crossVectors(v2, eje).normalize();
        rel.set(v.x - (c.minx + c.maxx) / 2, v.y - (c.miny + c.maxy) / 2, v.z - (c.minz + c.maxz) / 2);
        var s = rel.dot(eje), r1 = rel.dot(u2), r2 = rel.dot(v2);
        var alto = Math.abs(eje.y) > 0.5 ? c.maxy - c.miny : (Math.abs(eje.x) > 0.5 ? c.maxx - c.minx : c.maxz - c.minz);
        var t = alto > 1e-6 ? (s + alto / 2) / alto : 0.5;
        var ang = Math.atan2(r2, r1);            /* 0 = adelante, PI = atras */
        var uu;
        if (modo === 'plano') {
          uu = 0.5 + 0.5 * Math.cos(ang);        /* frente al centro, espalda a los bordes */
        } else {
          uu = (ang / (2 * Math.PI)) + 0.5;      /* vuelta completa: la costura queda atras */
          if (uu < 0) uu += 1; if (uu >= 1) uu -= 1;
        }
        uv[i * 2] = uu;
        uv[i * 2 + 1] = 1 - Math.min(1, Math.max(0, t));
      }
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      m.material = material;
      m.material.needsUpdate = true;
    });
    return material;
  }

  /* ---------- 5d. catalogo de movimientos por articulacion ---------- */

  /* Cada movimiento dice que articulacion mueve y en que eje:
       X = eje transversal   -> flexion y extension (adelante y atras)
       Z = eje anteroposterior -> abduccion y aduccion (abrir y cerrar)
       Y = eje longitudinal  -> rotacion (girar sobre el propio hueso)
       XZ = los dos         -> circunduccion (circulo completo)
     El angulo va en grados y es el pico del movimiento; el clip sube y baja.
     Las marchas (caminar, correr, agacharse...) van aparte, en clipsDe. */
  var CATALOGO_MOV = [
    /* hombro: el humero sobre la escapula */
    { id: 'flexionHombro', nombre: 'Flexion de hombro', articulacion: 'hombro (glenohumeral)', familias: ['Humerus'], eje: 'X', ang: -120, nota: 'el brazo va adelante y arriba' },
    { id: 'extensionHombro', nombre: 'Extension de hombro', articulacion: 'hombro (glenohumeral)', familias: ['Humerus'], eje: 'X', ang: 45, nota: 'el brazo va atras' },
    { id: 'abduccionHombro', nombre: 'Abduccion de hombro', articulacion: 'hombro (glenohumeral)', familias: ['Humerus'], eje: 'Z', ang: 95, nota: 'el brazo se abre al costado' },
    { id: 'aduccionHombro', nombre: 'Aduccion de hombro', articulacion: 'hombro (glenohumeral)', familias: ['Humerus'], eje: 'Z', ang: -35, nota: 'el brazo cruza el pecho' },
    { id: 'rotacionExternaHombro', nombre: 'Rotacion externa de hombro', articulacion: 'hombro (glenohumeral)', familias: ['Humerus'], eje: 'Y', ang: 70, nota: 'gira el brazo hacia afuera' },
    { id: 'rotacionInternaHombro', nombre: 'Rotacion interna de hombro', articulacion: 'hombro (glenohumeral)', familias: ['Humerus'], eje: 'Y', ang: -70, nota: 'gira el brazo hacia adentro' },
    { id: 'circunduccionHombro', nombre: 'Circunduccion de hombro', articulacion: 'hombro (glenohumeral)', familias: ['Humerus'], eje: 'XZ', ang: 70, circulo: true, nota: 'circulo completo con el brazo' },
    /* escapula y clavicula */
    { id: 'elevacionEscapula', nombre: 'Elevacion de escapula', articulacion: 'escapulotoracica', familias: ['Scapula'], eje: 'Z', ang: 18, nota: 'el hombro sube' },
    { id: 'depresionEscapula', nombre: 'Depresion de escapula', articulacion: 'escapulotoracica', familias: ['Scapula'], eje: 'Z', ang: -15, nota: 'el hombro baja' },
    { id: 'protraccionEscapula', nombre: 'Protraccion de escapula', articulacion: 'escapulotoracica', familias: ['Scapula'], eje: 'X', ang: -20, nota: 'el hombro va adelante' },
    { id: 'retraccionEscapula', nombre: 'Retraccion de escapula', articulacion: 'escapulotoracica', familias: ['Scapula'], eje: 'X', ang: 20, nota: 'el hombro va atras, junta los omoplatos' },
    /* codo: la ulna sobre el humero */
    { id: 'flexionCodo', nombre: 'Flexion de codo', articulacion: 'codo (humeroulnar)', familias: ['Ulna'], eje: 'X', ang: -140, nota: 'el antebrazo sube' },
    { id: 'extensionCodo', nombre: 'Extension de codo', articulacion: 'codo (humeroulnar)', familias: ['Ulna'], eje: 'X', ang: 10, nota: 'el antebrazo estira' },
    /* antebrazo: el radio gira sobre la ulna */
    { id: 'pronacionAntebrazo', nombre: 'Pronacion', articulacion: 'radioulnar', familias: ['Radius'], eje: 'Y', ang: 85, nota: 'la palma gira hacia abajo' },
    { id: 'supinacionAntebrazo', nombre: 'Supinacion', articulacion: 'radioulnar', familias: ['Radius'], eje: 'Y', ang: -85, nota: 'la palma gira hacia arriba' },
    /* muneca: la fila de carpianos sobre el radio */
    { id: 'flexionMuneca', nombre: 'Flexion de muneca', articulacion: 'radiocarpiana', familias: ['Carpal'], eje: 'X', ang: -70, nota: 'la palma va hacia el antebrazo' },
    { id: 'extensionMuneca', nombre: 'Extension de muneca', articulacion: 'radiocarpiana', familias: ['Carpal'], eje: 'X', ang: 60, nota: 'el dorso de la mano va hacia el antebrazo' },
    { id: 'abduccionMuneca', nombre: 'Abduccion de muneca (desviacion radial)', articulacion: 'radiocarpiana', familias: ['Carpal'], eje: 'Z', ang: 25, nota: 'la mano se va hacia el pulgar' },
    { id: 'aduccionMuneca', nombre: 'Aduccion de muneca (desviacion cubital)', articulacion: 'radiocarpiana', familias: ['Carpal'], eje: 'Z', ang: -35, nota: 'la mano se va hacia el menique' },
    { id: 'circunduccionMuneca', nombre: 'Circunduccion de muneca', articulacion: 'radiocarpiana', familias: ['Carpal'], eje: 'XZ', ang: 40, circulo: true, nota: 'circulo con la mano' },
    /* dedos de la mano */
    { id: 'flexionDedosMano', nombre: 'Flexion de dedos', articulacion: 'interfalangicas de la mano', familias: ['HandPhalanx'], eje: 'X', ang: -80, nota: 'cierra el puno' },
    { id: 'extensionDedosMano', nombre: 'Extension de dedos', articulacion: 'interfalangicas de la mano', familias: ['HandPhalanx'], eje: 'X', ang: 25, nota: 'abre la mano' },
    { id: 'abduccionDedosMano', nombre: 'Abduccion de dedos', articulacion: 'metacarpofalangicas', familias: ['HandPhalanx'], eje: 'Z', ang: 12, nota: 'separa los dedos' },
    { id: 'aduccionDedosMano', nombre: 'Aduccion de dedos', articulacion: 'metacarpofalangicas', familias: ['HandPhalanx'], eje: 'Z', ang: -10, nota: 'junta los dedos' },
    /* cadera */
    { id: 'flexionCadera', nombre: 'Flexion de cadera', articulacion: 'cadera (coxofemoral)', familias: ['Femur'], eje: 'X', ang: -110, nota: 'la rodilla sube al pecho' },
    { id: 'extensionCadera', nombre: 'Extension de cadera', articulacion: 'cadera (coxofemoral)', familias: ['Femur'], eje: 'X', ang: 25, nota: 'la pierna va atras' },
    { id: 'abduccionCadera', nombre: 'Abduccion de cadera', articulacion: 'cadera (coxofemoral)', familias: ['Femur'], eje: 'Z', ang: 45, nota: 'la pierna se abre' },
    { id: 'aduccionCadera', nombre: 'Aduccion de cadera', articulacion: 'cadera (coxofemoral)', familias: ['Femur'], eje: 'Z', ang: -25, nota: 'la pierna cruza al centro' },
    { id: 'rotacionExternaCadera', nombre: 'Rotacion externa de cadera', articulacion: 'cadera (coxofemoral)', familias: ['Femur'], eje: 'Y', ang: 40, nota: 'la punta del pie va hacia afuera' },
    { id: 'rotacionInternaCadera', nombre: 'Rotacion interna de cadera', articulacion: 'cadera (coxofemoral)', familias: ['Femur'], eje: 'Y', ang: -40, nota: 'la punta del pie va hacia adentro' },
    { id: 'circunduccionCadera', nombre: 'Circunduccion de cadera', articulacion: 'cadera (coxofemoral)', familias: ['Femur'], eje: 'XZ', ang: 55, circulo: true, nota: 'circulo con la pierna' },
    /* rodilla */
    { id: 'flexionRodilla', nombre: 'Flexion de rodilla', articulacion: 'rodilla (tibiofemoral)', familias: ['Tibia'], eje: 'X', ang: 135, nota: 'el talon va hacia el gluteo' },
    { id: 'extensionRodilla', nombre: 'Extension de rodilla', articulacion: 'rodilla (tibiofemoral)', familias: ['Tibia'], eje: 'X', ang: -8, nota: 'la pierna estira' },
    /* tobillo */
    { id: 'dorsiflexionTobillo', nombre: 'Dorsiflexion', articulacion: 'tobillo (talocrural)', familias: ['TarsalTalus'], eje: 'X', ang: -20, nota: 'las puntas de los pies suben' },
    { id: 'flexionPlantarTobillo', nombre: 'Flexion plantar', articulacion: 'tobillo (talocrural)', familias: ['TarsalTalus'], eje: 'X', ang: 45, nota: 'te pones de puntitas' },
    { id: 'inversionPie', nombre: 'Inversion', articulacion: 'subtalar', familias: ['TarsalTalus'], eje: 'Z', ang: -30, nota: 'la planta mira hacia adentro' },
    { id: 'eversionPie', nombre: 'Eversion', articulacion: 'subtalar', familias: ['TarsalTalus'], eje: 'Z', ang: 20, nota: 'la planta mira hacia afuera' },
    { id: 'flexionDedosPie', nombre: 'Flexion de dedos del pie', articulacion: 'interfalangicas del pie', familias: ['FootPhalanx'], eje: 'X', ang: 35, nota: 'los dedos se doblan' },
    { id: 'extensionDedosPie', nombre: 'Extension de dedos del pie', articulacion: 'interfalangicas del pie', familias: ['FootPhalanx'], eje: 'X', ang: -20, nota: 'los dedos se levantan' },
    /* columna y cuello */
    { id: 'flexionColumna', nombre: 'Flexion de columna', articulacion: 'columna lumbar y dorsal', huesos: ['L3', 'T8'], eje: 'X', ang: 45, nota: 'el tronco va adelante' },
    { id: 'extensionColumna', nombre: 'Extension de columna', articulacion: 'columna lumbar y dorsal', huesos: ['L3', 'T8'], eje: 'X', ang: -30, nota: 'el tronco va atras' },
    { id: 'inclinacionColumnaDerecha', nombre: 'Inclinacion de columna a la derecha', articulacion: 'columna lumbar', huesos: ['L3'], eje: 'Z', ang: 25, nota: 'el tronco se va de lado' },
    { id: 'inclinacionColumnaIzquierda', nombre: 'Inclinacion de columna a la izquierda', articulacion: 'columna lumbar', huesos: ['L3'], eje: 'Z', ang: -25, nota: 'el tronco se va de lado' },
    { id: 'rotacionColumnaDerecha', nombre: 'Rotacion de columna a la derecha', articulacion: 'columna dorsal', huesos: ['T8'], eje: 'Y', ang: 35, nota: 'el tronco gira' },
    { id: 'rotacionColumnaIzquierda', nombre: 'Rotacion de columna a la izquierda', articulacion: 'columna dorsal', huesos: ['T8'], eje: 'Y', ang: -35, nota: 'el tronco gira' },
    { id: 'circunduccionColumna', nombre: 'Circunduccion de columna', articulacion: 'columna lumbar y dorsal', huesos: ['L3', 'T8'], eje: 'XZ', ang: 30, circulo: true, nota: 'circulo con el tronco' },
    { id: 'flexionCuello', nombre: 'Flexion de cuello', articulacion: 'columna cervical', huesos: ['C4'], eje: 'X', ang: 35, nota: 'la cabeza baja' },
    { id: 'extensionCuello', nombre: 'Extension de cuello', articulacion: 'columna cervical', huesos: ['C4'], eje: 'X', ang: -30, nota: 'la cabeza sube' },
    { id: 'inclinacionCuelloDerecha', nombre: 'Inclinacion de cuello a la derecha', articulacion: 'columna cervical', huesos: ['C4'], eje: 'Z', ang: 25, nota: 'la oreja va al hombro' },
    { id: 'inclinacionCuelloIzquierda', nombre: 'Inclinacion de cuello a la izquierda', articulacion: 'columna cervical', huesos: ['C4'], eje: 'Z', ang: -25, nota: 'la oreja va al hombro' },
    { id: 'rotacionCuelloDerecha', nombre: 'Rotacion de cuello a la derecha', articulacion: 'columna cervical', huesos: ['C4'], eje: 'Y', ang: 45, nota: 'la cara gira' },
    { id: 'rotacionCuelloIzquierda', nombre: 'Rotacion de cuello a la izquierda', articulacion: 'columna cervical', huesos: ['C4'], eje: 'Y', ang: -45, nota: 'la cara gira' },
    /* mandibula: el hueso se mueve, el dibujo no (la cara va en un solo hueso
       para que la foto no se deforme) */
    { id: 'aperturaMandibula', nombre: 'Apertura de mandibula', articulacion: 'temporomandibular', huesos: ['Mandible'], eje: 'X', ang: 25, dibujo: false, nota: 'abre la boca; queda listo para una cara articulada' },
    { id: 'lateralidadMandibula', nombre: 'Lateralidad de mandibula', articulacion: 'temporomandibular', huesos: ['Mandible'], eje: 'Y', ang: 12, dibujo: false, nota: 'la mandibula se va de lado' }
  ];

  /* Los huesos de un lado que empiezan con alguna de las familias pedidas
     (Humerus, Carpal, HandPhalanx...). Un nombre viejo como LeftArm no entra. */
  function huesosDeFamilia(huesos, familias) {
    var salida = { Left: [], Right: [] }, vistos = [];
    var claves = Object.keys(huesos || {});
    for (var i = 0; i < claves.length; i++) {
      var n = claves[i];
      var lado = n.indexOf('Left') === 0 ? 'Left' : (n.indexOf('Right') === 0 ? 'Right' : null);
      if (!lado) continue;
      var resto = n.slice(lado.length);
      for (var f = 0; f < familias.length; f++) {
        if (resto.indexOf(familias[f]) !== 0) continue;
        var b = huesos[n];
        if (vistos.indexOf(b) >= 0) break;
        vistos.push(b);
        salida[lado].push(b);
        break;
      }
    }
    return salida;
  }

  /* Un clip por movimiento. Todos duran lo mismo y van y vuelven (o dan la
     vuelta completa, si el movimiento es una circunduccion). */
  function clipsCatalogo(huesos) {
    var out = {}, cuadros = 24, dur = 1.5;
    function rad(a) { return a * Math.PI / 180; }
    function pista(b, eje, ang, ang2, circulo) {
      var tiempos = [], vals = [];
      var q = new T.Quaternion();
      var ex = new T.Vector3(1, 0, 0), ey = new T.Vector3(0, 1, 0), ez = new T.Vector3(0, 0, 1);
      for (var i = 0; i <= cuadros; i++) {
        var f = i / cuadros, a1 = 0, a2 = 0;
        if (circulo) { a1 = ang * Math.cos(f * Math.PI * 2); a2 = ang * Math.sin(f * Math.PI * 2); }
        else {
          var sube = f <= 0.5 ? f * 2 : (1 - f) * 2;
          var suave = sube * sube * (3 - 2 * sube);
          a1 = ang * suave;
          a2 = ang2 * suave;
        }
        if (eje === 'X') q.setFromAxisAngle(ex, rad(a1));
        else if (eje === 'Y') q.setFromAxisAngle(ey, rad(a1));
        else if (eje === 'Z') q.setFromAxisAngle(ez, rad(a1));
        else {
          q.setFromAxisAngle(ex, rad(a1));
          q.multiply(new T.Quaternion().setFromAxisAngle(ez, rad(a2)));
        }
        tiempos.push(dur * f);
        vals.push(q.x, q.y, q.z, q.w);
      }
      return new T.QuaternionKeyframeTrack(b.name + '.quaternion', tiempos, vals);
    }
    for (var i = 0; i < CATALOGO_MOV.length; i++) {
      var mov = CATALOGO_MOV[i], tracks = [], j;
      if (mov.huesos) {
        for (j = 0; j < mov.huesos.length; j++) {
          var bu = huesos[mov.huesos[j]];
          if (bu) tracks.push(pista(bu, mov.eje, mov.ang, mov.ang2 || 0, mov.circulo));
        }
      } else {
        var por = huesosDeFamilia(huesos, mov.familias || []);
        for (var k = 0; k < 2; k++) {
          var s = k === 0 ? 'Left' : 'Right';
          var signo = mov.eje === 'X' ? 1 : -1;
          var ang = s === 'Left' ? mov.ang : mov.ang * signo;
          var ang2 = mov.ang2 ? (s === 'Left' ? mov.ang2 : mov.ang2 * signo) : 0;
          for (j = 0; j < por[s].length; j++) tracks.push(pista(por[s][j], mov.eje, ang, ang2, mov.circulo));
        }
      }
      if (tracks.length) out[mov.id] = new T.AnimationClip(mov.id, dur, tracks);
    }
    return out;
  }

  /* Deja el cuerpo posado en un movimiento, en el punto que se le pida (0 a 1).
     Sirve para verlo quieto en una captura sin depender de un bucle. */
  function posarMovimiento(raiz, id, fase) {
    var rig = raiz && raiz.userData && raiz.userData.__esqueletoAuto;
    if (!rig || !rig.creado) return { hecho: false, motivo: 'este cuerpo no tiene esqueleto armado por mi' };
    if (!rig.movimientos) rig.movimientos = clipsCatalogo(rig.huesosMapa || {});
    var clip = rig.movimientos[id];
    if (!clip) return { hecho: false, motivo: 'no existe el movimiento ' + id };
    var f = typeof fase === 'number' ? Math.max(0, Math.min(1, fase)) : 0.5;
    var huesos = {};
    (rig.cuerpo || raiz).traverse(function (o) { if (o.isBone) huesos[o.name] = o; });
    var puestos = 0;
    for (var i = 0; i < clip.tracks.length; i++) {
      var tr = clip.tracks[i];
      var nombre = tr.name.split('.')[0];
      var b = huesos[nombre];
      if (!b) continue;
      var v = tr.createInterpolant().evaluate(clip.duration * f);
      b.quaternion.fromArray(v);
      puestos++;
    }
    (rig.cuerpo || raiz).updateMatrixWorld(true);
    return { hecho: true, id: id, fase: f, huesos: puestos, articulacion: clip.name };
  }

  /* Suelta el cuerpo a la pose de reposo (sin movimiento puesto). */
  function soltarMovimiento(raiz) {
    var rig = raiz && raiz.userData && raiz.userData.__esqueletoAuto;
    if (!rig || !rig.creado) return false;
    (rig.cuerpo || raiz).traverse(function (o) { if (o.isBone) o.quaternion.set(0, 0, 0, 1); });
    (rig.cuerpo || raiz).updateMatrixWorld(true);
    return true;
  }

  /* ---------- 6. mezclador por personaje ---------- */

  /* Un mezclador que elige solo: si el personaje se mueve por el mundo, camina;
     si esta quieto, respira. 'mover' lo fuerza (para probar el emote). */
  function crearControl(raiz, clips) {
    var mixer = new T.AnimationMixer(raiz);
    var acciones = {};
    Object.keys(clips).forEach(function (k) {
      var a = mixer.clipAction(clips[k]);
      a.setLoop(k === 'emote' ? T.LoopOnce : T.LoopRepeat, k === 'emote' ? 1 : Infinity);
      a.clampWhenFinished = k === 'emote';
      acciones[k] = a;
    });
    var actual = 'quieto';
    acciones.quieto.play();
    /* cuanto avanza el personaje en un ciclo de caminata: si se mueve mas
       rapido o mas lento que eso, se acelera o frena el clip para que el pie
       apoyado no patine */
    var pasoNatural = (clips.caminar && clips.caminar.__paso)
      ? clips.caminar.__paso.metros / clips.caminar.__paso.segundos : 0;
    var ultimo = new T.Vector3();
    raiz.getWorldPosition(ultimo);
    var velocidad = 0, forzado = null, forzadoHasta = 0;

    function pasarA(nombre, mezcla) {
      if (nombre === actual) return;
      var antes = acciones[actual], ahora = acciones[nombre];
      if (!ahora) return;
      ahora.reset().play();
      if (antes && antes !== ahora) { ahora.crossFadeFrom(antes, mezcla || 0.25, false); }
      actual = nombre;
    }

    var control = {
      tipo: 'esqueleto-auto',
      mixer: mixer,
      clips: clips,
      raiz: raiz,
      estado: function () { return { actual: actual, velocidad: +velocidad.toFixed(3), forzado: forzado }; },
      poner: function (nombre, segundos) {
        if (!acciones[nombre]) return false;
        if (nombre === 'emote') { forzado = 'emote'; forzadoHasta = performance.now() + (segundos || 1800); }
        else if (nombre === 'quieto' || nombre === 'caminar') { forzado = nombre; forzadoHasta = performance.now() + (segundos || 3000); }
        pasarA(nombre, 0.18);
        return true;
      },
      soltar: function () { forzado = null; forzadoHasta = 0; },
      stopAllAction: function () { try { mixer.stopAllAction(); } catch (e) {} },
      update: function (dt) {
        if (!(dt > 0)) dt = 0.016;
        var p = new T.Vector3();
        raiz.getWorldPosition(p);
        var v = p.distanceTo(ultimo) / dt;
        ultimo.copy(p);
        velocidad = velocidad * 0.8 + v * 0.2;
        if (forzado && performance.now() > forzadoHasta) { forzado = null; }
        if (!forzado) pasarA(velocidad > 0.12 ? 'caminar' : 'quieto', 0.25);
        if (pasoNatural > 0 && acciones.caminar) {
          var k = velocidad / pasoNatural;
          acciones.caminar.timeScale = Math.min(2.2, Math.max(0.45, k || 1));
        }
        mixer.update(dt);
      }
    };
    return control;
  }

  /* ---------- 7. cuanto se deforma (la prueba de que no se despedaza) ---------- */

  /* Mide aristas de la malla en reposo y con el clip puesto: si una arista se
     estira o se encoge mucho, ese cuerpo no aguanta el esqueleto humanoide. */
  function deformacion(raiz, clip) {
    var mallas = [];
    raiz.traverse(function (o) { if (o.isSkinnedMesh && o.geometry.index) mallas.push(o); });
    if (!mallas.length) return null;
    var invRaiz = new T.Matrix4().copy(raiz.matrixWorld).invert();
    var muestra = [];
    for (var mi = 0; mi < mallas.length && muestra.length < 900; mi++) {
      var g = mallas[mi].geometry, idx = g.index.array, pos = g.attributes.position;
      var paso = Math.max(3, Math.floor(idx.length / 3 / 120)) * 3;
      for (var i = 0; i + 2 < idx.length && muestra.length < 900; i += paso) {
        var a = idx[i], b = idx[i + 1];
        var ax = pos.getX(a), ay = pos.getY(a), az = pos.getZ(a);
        var bx = pos.getX(b), by = pos.getY(b), bz = pos.getZ(b);
        var l = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay) + (bz - az) * (bz - az));
        if (l > 1e-6) muestra.push({ m: mallas[mi], a: a, b: b, l: l });
      }
    }
    if (!muestra.length) return null;
    var mixer = new T.AnimationMixer(raiz);
    var act = clip ? mixer.clipAction(clip) : null;
    if (act) act.play();
    var peor = 0, suma = 0, n = 0, vA = new T.Vector3(), vB = new T.Vector3();
    var tiempos = [0, 0.25, 0.5, 0.75];
    for (var t = 0; t < tiempos.length; t++) {
      if (act) mixer.setTime(tiempos[t] * clip.duration);
      raiz.updateMatrixWorld(true);
      for (var k = 0; k < muestra.length; k += 2) {
        var s = muestra[k];
        var pa = verticeDeformado(s.m, s.a, vA, invRaiz), pb = verticeDeformado(s.m, s.b, vB, invRaiz);
        var l2 = pa.distanceTo(pb);
        var r = Math.abs(l2 / s.l - 1);
        suma += r; n++;
        if (r > peor) peor = r;
      }
    }
    if (act) { mixer.stopAllAction(); mixer.uncacheRoot(raiz); }
    return { promedio: n ? suma / n : 0, peor: peor, aristas: n };
  }

  var m4 = new T.Matrix4(), v0 = new T.Vector3();
  /* igual que hace el shader: bindMatrix, huesos, bindMatrixInverse, y a espacio de la raiz */
  function verticeDeformado(malla, i, out, invRaiz) {
    var g = malla.geometry, pos = g.attributes.position;
    var si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    out.fromBufferAttribute(pos, i);
    if (!si || !sw || !malla.skeleton) { out.applyMatrix4(invRaiz); return out; }
    out.applyMatrix4(malla.bindMatrix);
    var huesos = malla.skeleton.bones, inv = malla.skeleton.boneInverses;
    var px = out.x, py = out.y, pz = out.z;
    var w4 = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)];
    var b4 = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)];
    var x = 0, y = 0, z = 0, total = 0;
    for (var k = 0; k < 4; k++) {
      var w = w4[k];
      if (w <= 0) continue;
      var hueso = huesos[b4[k]];
      if (!hueso) continue;
      m4.multiplyMatrices(hueso.matrixWorld, inv[b4[k]]);
      v0.set(px, py, pz).applyMatrix4(m4);
      x += v0.x * w; y += v0.y * w; z += v0.z * w; total += w;
    }
    if (total <= 0) out.set(px, py, pz); else out.set(x / total, y / total, z / total);
    out.applyMatrix4(malla.bindMatrixInverse);
    out.applyMatrix4(invRaiz);
    return out;
  }

  /* ---------- 8. el proceso completo ---------- */

  var registro = [];   // {nombre, raiz, creado, motivo, huesos, clips, control, deformacion}
  var controles = [];

  function procesar(raiz, opciones) {
    opciones = opciones || {};
    var nombre = opciones.nombre || (raiz && raiz.name) || 'sin nombre';
    if (!raiz || !raiz.traverse) return { creado: false, motivo: 'no es un objeto 3D', nombre: nombre };
    if (raiz.userData && raiz.userData.__esqueletoAuto) {
      var prev = raiz.userData.__esqueletoAuto;
      /* si ya se armo antes y ahora hace falta el mezclador, se le pone aqui */
      if (opciones.mezclador && !prev.control) {
        try {
          if (prev.creado && prev.animaciones && prev.cuerpo) {
            prev.control = crearControl(prev.cuerpo, prev.animaciones);
            controles.push(prev.control);
          } else {
            animarExistente(raiz, prev, opciones);
            if (prev.clips.length) prev.motivo += '; se le puso el mezclador con ' + prev.clips.join(', ');
          }
        } catch (e) {}
      }
      return prev;
    }

    var antes = analizar(raiz);
    var res = {
      nombre: nombre, creado: false, motivo: '', huesos: antes.totalHuesos, faltan: antes.faltan.slice(),
      mallas: antes.mallas, pieles: antes.pieles, deformacion: null, clips: [], control: null
    };

    if (antes.completo) {
      res.motivo = 'ya trae el esqueleto humanoide completo (' + antes.totalHuesos + ' huesos)';
      res.clips = [];
      /* Aqui esta el caso que importa: el personaje ya sabe donde estan sus
         huesos, lo unico que le falta es el movimiento. Se le pone el mismo
         juego de movimientos, escrito sobre SUS huesos (con sus prefijos). */
      if (opciones.mezclador) {
        try {
          animarExistente(raiz, res, opciones);
          if (res.clips.length) res.motivo += '; se le puso el mezclador con ' + res.clips.join(', ');
        } catch (e) {
          res.motivo += '; no se pudo animar: ' + (e && e.message);
        }
      }
      if (raiz.userData) raiz.userData.__esqueletoAuto = res;
      registro.push(res);
      return res;
    }
    if (antes.pieles > 0) {
      res.motivo = 'trae piel pero el esqueleto esta incompleto: no se toca para no romperlo';
      if (raiz.userData) raiz.userData.__esqueletoAuto = res;
      registro.push(res);
      return res;
    }
    if (!antes.mallas) { res.motivo = 'no tiene malla'; if (raiz.userData) raiz.userData.__esqueletoAuto = res; registro.push(res); return res; }

    // animaciones propias: si el modelo trae clips, ya sabe moverse
    if (opciones.tieneAnimaciones) {
      res.motivo = 'trae animaciones propias: manda su mezclador';
      if (raiz.userData) raiz.userData.__esqueletoAuto = res;
      registro.push(res);
      return res;
    }

    var m = muestrear(raiz);
    var d = ajustarConPiezas(medir(m), m);
    res.medidas = d ? {
      h: d.h, debug: d.debugPiezas, anchoTorso: d.anchoTorso, profTorso: d.profTorso, piezas: d.piezasMedidas,
      alto: +d.alto.toFixed(3), anchoAlto: +d.anchoAlto.toFixed(2), anchoPies: +d.anchoPies.toFixed(2),
      piernas: +(d.piernaIzq + d.piernaDer).toFixed(3), entrepierna: +d.entrepierna.toFixed(3),
      brazos: +(d.brazoIzq + d.brazoDer).toFixed(3), largoBrazo: +((d.largoBrazoIzq + d.largoBrazoDer) / 2).toFixed(3),
      cabeza: +d.cabeza.toFixed(3), tronco: +d.tronco.toFixed(3)
    } : null;
    var humano = pareceHumanoide(d);
    if (!humano.si && !opciones.forzar) {
      res.motivo = 'no parece un cuerpo humanoide (' + humano.fallos.join(', ') + '): se deja como esta';
      res.fallos = humano.fallos;
      if (raiz.userData) raiz.userData.__esqueletoAuto = res;
      registro.push(res);
      return res;
    }

    // 1. huesos. Van dentro de un grupo propio ("el cuerpo") para que el modelo
    // siga teniendo un solo hijo, como antes: hay parches (personaje-mundo.js)
    // que giran children[0] para ponerlo de frente.
    var cuerpo = new T.Group();
    cuerpo.name = 'cuerpo-esqueleto-auto';
    var armado = armarHuesos(cuerpo, d);
    var lista = tramos(armado.huesos, raiz, armado.orden);

    // 2. malla pegada a los huesos
    var diagonalCuerpo = medirDiagonal(m.caja) || 1;
    var piezas = [];
    var originales = [];
    for (var i = 0; i < m.mallas.length; i++) {
      var item = m.mallas[i], malla = item.malla;
      var caja = new T.Box3().setFromBufferAttribute(malla.geometry.attributes.position);
      var diag = medirDiagonal(caja) || 0;
      var rigido = diag < diagonalCuerpo * 0.42;   // una pieza suelta (una mano, un pie) va entera a su hueso
      var geo = malla.geometry.clone();
      geo.applyMatrix4(item.rel);
      var info = pesar(geo, lista, rigido, d, item.rel);
      var mat = malla.material;
      if (mat && !Array.isArray(mat)) {
        if ('skinning' in mat) { mat.skinning = true; }
        else { try { mat.skinning = true; } catch (e) {} }
        mat.needsUpdate = true;
      }
      var sm = new T.SkinnedMesh(geo, mat);
      sm.name = (malla.name || 'malla') + '_esqueleto';
      sm.frustumCulled = false;
      sm.castShadow = malla.castShadow;
      sm.receiveShadow = malla.receiveShadow;
      sm.position.set(0, 0, 0);
      sm.rotation.set(0, 0, 0);
      sm.scale.set(1, 1, 1);
      sm.userData.__peso = info;
      cuerpo.add(sm);
      piezas.push(sm);
      originales.push(malla);
      if (malla.parent) { malla.parent.remove(malla); }
    }
    raiz.add(cuerpo);
    raiz.updateMatrixWorld(true);
    var esqueleto = new T.Skeleton(armado.orden);
    for (var p = 0; p < piezas.length; p++) piezas[p].bind(esqueleto);

    // 3. animaciones
    var clips = clipsDe(armado.huesos, armado.reposoBrazo, opciones);
    /* El mezclador corre solo donde nadie mas mueve al personaje: los que pasean
       por el mundo. Al del jugador lo mueve el juego (caminata, emotes y pose del
       lobby), asi que ahi solo se ponen los huesos y se deja que lo animen. */
    var control = opciones.mezclador ? crearControl(cuerpo, clips) : null;

    // 4. prueba: cuanto se estira la malla al caminar
    var def = deformacion(cuerpo, clips.caminar);

    res.creado = true;
    res.huesos = armado.orden.length;
    res.huesosMapa = armado.huesos;
    res.motivo = 'se le armaron ' + armado.orden.length + ' huesos y ' + piezas.length + ' malla(s) pegadas';
    res.clips = Object.keys(clips);
    res.cuerpo = cuerpo;
    res.control = control;
    res.animaciones = clips;
    res.piezas = piezas.map(function (s) { return { nombre: s.name, peso: s.userData.__peso }; });
    res.deformacion = def;
    res.escalaCabeza = escalaCabeza(d);

    if (def && def.promedio > 0.35 && !opciones.forzar) {
      // se despedaza: se devuelve el modelo como estaba
      raiz.remove(cuerpo);
      for (var o = 0; o < originales.length; o++) {
        raiz.add(originales[o]);
      }
      res.creado = false;
      res.motivo = 'se armo el esqueleto pero la malla se deforma demasiado al caminar ('
        + (def.promedio * 100).toFixed(0) + '%): se dejo como estaba';
      res.control = null;
      res.clips = [];
    }

    if (raiz.userData) raiz.userData.__esqueletoAuto = res;
    registro.push(res);
    if (res.creado && control) controles.push(control);
    return res;
  }

  /* ---------- 9. enganches ---------- */

  // a) el cargador del juego: se arma ANTES de entregar el modelo
  function engancharLoader() {
    var L = window.THREE && window.THREE.GLTFLoader;
    if (!L || !L.prototype || !L.prototype.load || L.prototype.__esqueletoAuto) return false;
    var orig = L.prototype.load;
    L.prototype.load = function (url, alCargar, alProgreso, alFallo) {
      var self = this;
      var mio = function (gltf) {
        try {
          if (gltf && gltf.scene) {
            procesar(gltf.scene, {
              nombre: String(url || '').split('/').pop(),
              tieneAnimaciones: !!(gltf.animations && gltf.animations.length)
            });
          }
        } catch (e) {}
        if (alCargar) alCargar(gltf);
      };
      try { return orig.call(self, url, mio, alProgreso, alFallo); }
      catch (e) { return orig.call(self, url, alCargar, alProgreso, alFallo); }
    };
    L.prototype.__esqueletoAuto = true;
    return true;
  }

  // b) los personajes de la biblioteca que pasean por el mundo
  var revisados = 0;
  function revisarBiblioteca() {
    var a = window.__avatares;
    if (!a || !a.puesto || typeof a.puesto.forEach !== 'function') return;
    a.puesto.forEach(function (v, id) {
      if (!v || !v.modelo || v.__esqueletoAuto) return;
      var r;
      try {
        r = procesar(v.modelo, { nombre: v.nombre || String(id), tieneAnimaciones: !!v.mixer, mezclador: true });
      } catch (e) { return; }
      v.__esqueletoAuto = r;
      revisados++;
      // el mezclador se le da a la biblioteca para que lo actualice su bucle
      // (y para que brazos.js no le baje los brazos en pleno saludo)
      if (r.creado && r.control && !v.mixer) {
        v.mixer = r.control;
        r.control.enBiblioteca = true;
      }
    });
  }

  // c) bucle propio para los que no estan en la biblioteca (el del jugador, el lobby)
  var tPrev = 0;
  function bucle(t) {
    var dt = tPrev ? Math.min(0.1, (t - tPrev) / 1000) : 0.016;
    tPrev = t;
    for (var i = 0; i < controles.length; i++) {
      var c = controles[i];
      if (c.enBiblioteca) continue;   // esos los mueve el bucle de la biblioteca
      try { c.update(dt); } catch (e) {}
    }
    requestAnimationFrame(bucle);
  }

  /* el enganche se pone YA, en el mismo instante en que corre este archivo: los
     otros parches cargan el personaje en cuanto la pagina termina de cargar, y
     llegar tarde significa que ese personaje se quedo sin huesos. */
  if (!engancharLoader()) {
    var espera = setInterval(function () {
      if (!window.THREE) return;
      if (engancharLoader()) { clearInterval(espera); try { revisarBiblioteca(); } catch (e) {} }
    }, 120);
  }
  setInterval(function () { try { revisarBiblioteca(); } catch (e) {} }, 900);
  requestAnimationFrame(bucle);

  /* ---------- 10. lo que se puede consultar ---------- */

  /* --- bajar los brazos: muchos cuerpos vienen en T. Se gira el brazo entero
     alrededor del hombro hasta dejarlo casi vertical, con una abertura natural,
     sin tocar la silueta ni los huesos. --- */
  function bajarBrazos(raiz, opciones) {
    opciones = opciones || {};
    var abierto = opciones.abierto === undefined ? 0.18 : opciones.abierto;
    var codo = opciones.codo === undefined ? 0.10 : opciones.codo;
    var huesos = {};
    raiz.traverse(function (o) { if (o.isBone) huesos[norm(o.name)] = o; });
    var hechos = 0;
    [['left', 1], ['right', -1]].forEach(function (par) {
      var lado = par[0], sg = par[1];
      var brazo = huesos[lado + 'arm'] || huesos[lado + 'upperarm'];
      var ante = huesos[lado + 'forearm'] || huesos[lado + 'lowerarm'] || huesos[lado + 'hand'];
      if (!brazo || !ante) return;
      raiz.updateMatrixWorld(true);
      var a = brazo.getWorldPosition(new T.Vector3());
      var b = ante.getWorldPosition(new T.Vector3());
      var dir = b.clone().sub(a).normalize();
      var meta = new T.Vector3(abierto * sg, -1, 0).normalize();
      var giro = new T.Quaternion().setFromUnitVectors(dir, meta);
      var qPadre = brazo.parent.getWorldQuaternion(new T.Quaternion());
      var qMundo = brazo.getWorldQuaternion(new T.Quaternion());
      brazo.quaternion.copy(qPadre.invert().multiply(giro.multiply(qMundo)));
      hechos++;
      if (codo) {
        /* un codo apenas doblado para que no parezca un maniqui */
        var qAntes = ante.quaternion.clone();
        ante.rotateX(codo * sg);
        hechos++;
        if (!isFinite(ante.quaternion.x)) ante.quaternion.copy(qAntes);
      }
    });
    raiz.updateMatrixWorld(true);
    return hechos;
  }

  /* --- subdivision de una zona (la cabeza) para que una textura de cara
     cierre sin estirarse. No mueve la silueta: los vertices originales se
     quedan donde estan y solo se anaden puntos medios sobre las aristas
     existentes. Los pesos y los huesos se copian del triangulo original. --- */
  function subdividirZona(raiz, zona, niveles) {
    niveles = niveles || 1;
    var huesos = zonasDeHuesos(raiz), cacheZonas = zonasSuaves(raiz, huesos);
    var tocadas = 0, anadidos = 0;
    raiz.traverse(function (m) {
      if (!m.isMesh || !m.geometry || !m.geometry.index) return;
      var zonas = cacheZonas.get(m.uuid);
      if (!zonas) return;
      var g = m.geometry;
      for (var n = 0; n < niveles; n++) {
        var r = subdividirUna(g, zonas, zona);
        g = r.geometry; zonas = r.zonas;
        anadidos += r.anadidos;
      }
      if (g !== m.geometry) { m.geometry = g; tocadas++; }
    });
    return { mallas: tocadas, verticesAnadidos: anadidos, zona: zona, niveles: niveles };
  }

  function subdividirUna(g, zonas, zona) {
    var pos = g.attributes.position, nor = g.attributes.normal;
    var uv = g.attributes.uv, ji = g.attributes.skinIndex, jw = g.attributes.skinWeight;
    var idx = g.index.array;
    var nPos = [], nNor = [], nUv = [], nJi = [], nJw = [], nZonas = [];
    var i, k;
    for (i = 0; i < pos.count; i++) {
      nPos.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      nNor.push(nor ? nor.getX(i) : 0, nor ? nor.getY(i) : 0, nor ? nor.getZ(i) : 1);
      nUv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
      if (ji) nJi.push(ji.getX(i), ji.getY(i), ji.getZ(i), ji.getW(i));
      if (jw) nJw.push(jw.getX(i), jw.getY(i), jw.getZ(i), jw.getW(i));
      nZonas.push(zonas[i] || 'torso');
    }
    var medio = new Map(), nuevos = 0, tri = [];
    function puntoMedio(a, b) {
      var clave = a < b ? a + ':' + b : b + ':' + a;
      var hay = medio.get(clave);
      if (hay !== undefined) return hay;
      var ia = a * 3, ib = b * 3, n = nPos.length / 3;
      for (k = 0; k < 3; k++) nPos.push((nPos[ia + k] + nPos[ib + k]) / 2);
      var nx = (nNor[ia] + nNor[ib]) / 2, ny = (nNor[ia + 1] + nNor[ib + 1]) / 2, nz = (nNor[ia + 2] + nNor[ib + 2]) / 2;
      var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nNor.push(nx / l, ny / l, nz / l);
      nUv.push((nUv[a * 2] + nUv[b * 2]) / 2, (nUv[a * 2 + 1] + nUv[b * 2 + 1]) / 2);
      /* Los huesos del vertice nuevo son los de los DOS extremos de la arista.
         Antes se copiaban los indices del extremo a y se promediaban los pesos
         contra los de b: si a y b colgaban de huesos distintos, el peso de b
         acababa aplicado al hueso de a y el vertice se deformaba con el hueso
         equivocado. Eso estiraba la cabeza al subdividir. */
      if (ji && jw) {
        var acc = {}, orden = [];
        for (k = 0; k < 4; k++) {
          var ka = nJi[a * 4 + k], wa = nJw[a * 4 + k];
          if (wa > 0) { if (acc[ka] === undefined) { acc[ka] = 0; orden.push(ka); } acc[ka] += wa; }
          var kb = nJi[b * 4 + k], wb = nJw[b * 4 + k];
          if (wb > 0) { if (acc[kb] === undefined) { acc[kb] = 0; orden.push(kb); } acc[kb] += wb; }
        }
        orden.sort(function (x, y) { return acc[y] - acc[x]; });
        var top = orden.slice(0, 4), suma = 0;
        for (k = 0; k < top.length; k++) suma += acc[top[k]];
        for (k = 0; k < 4; k++) {
          nJi.push(k < top.length ? top[k] : 0);
          nJw.push(k < top.length && suma > 0 ? acc[top[k]] / suma : 0);
        }
      } else if (ji) for (k = 0; k < 4; k++) nJi.push(nJi[a * 4 + k]);
      nZonas.push(zona);
      medio.set(clave, n);
      nuevos++;
      return n;
    }
    for (i = 0; i < idx.length; i += 3) {
      var a = idx[i], b = idx[i + 1], c = idx[i + 2];
      if (nZonas[a] === zona && nZonas[b] === zona && nZonas[c] === zona) {
        var ab = puntoMedio(a, b), bc = puntoMedio(b, c), ca = puntoMedio(c, a);
        tri.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
      } else {
        tri.push(a, b, c);
      }
    }
    var ng = new T.BufferGeometry();
    ng.setAttribute('position', new T.Float32BufferAttribute(nPos, 3));
    ng.setAttribute('normal', new T.Float32BufferAttribute(nNor, 3));
    ng.setAttribute('uv', new T.Float32BufferAttribute(nUv, 2));
    if (ji) ng.setAttribute('skinIndex', new T.Uint16BufferAttribute(nJi, 4));
    if (jw) ng.setAttribute('skinWeight', new T.Float32BufferAttribute(nJw, 4));
    ng.setIndex(tri);
    return { geometry: ng, zonas: nZonas, anadidos: nuevos };
  }

  /* ---------- interruptor del modo de piel ----------
     'atlas' = el camino de siempre, ponerPiel (atlas 64x64). No se toca.
     'foto'  = proyeccion por vertice, ponerPielFoto.
     Esto solo dice cual de los dos se usa cuando alguien pide "poner la piel
     de la foto"; no cambia nada de ponerPiel por dentro. */
  var modoPiel = 'atlas';
  function ponerModoPiel(m) {
    if (m === 'foto' || m === 'atlas') modoPiel = m;
    return modoPiel;
  }

  window.__esqueletoAuto = {
    version: 2,
    HUESOS_CUERPO: HUESOS_CUERPO,
    modoPiel: ponerModoPiel,
    HUESOS: NUCLEO.concat(DEDOS),
    procesar: procesar,
    catalogo: function () {
      var lista = [];
      for (var i = 0; i < CATALOGO_MOV.length; i++) {
        var m = CATALOGO_MOV[i];
        lista.push({
          id: m.id, nombre: m.nombre, articulacion: m.articulacion, eje: m.eje,
          grados: m.ang, dibujo: m.dibujo !== false, nota: m.nota || ''
        });
      }
      return lista;
    },
    posar: posarMovimiento,
    soltar: soltarMovimiento,
    ultimo: function () {
      var r = registro.length ? registro[registro.length - 1] : null;
      return r && r.cuerpo ? r.cuerpo.parent : null;
    },
    rigs: function () { return registro.slice(); },
    generarPiel: generarPiel,
    ponerPiel: ponerPiel,
    ponerPielFoto: ponerPielFoto,
    modoPielActual: function () { return modoPiel; },
    componerPiel: componerPiel,
    ponerImagen: ponerImagen,
    subdividirZona: subdividirZona,
    bajarBrazos: bajarBrazos,
    escalaCabeza: escalaCabeza,
    escalarHuesos: escalarHuesos,
    aplicarClipExterno: aplicarClipExterno,
    analizar: analizar,
    deformacion: function (raiz) {
      var c = null;
      for (var i = 0; i < controles.length; i++) if (controles[i].raiz === raiz) c = controles[i];
      return deformacion(raiz, c ? c.clips.caminar : null);
    },
    mover: function (raiz, nombre) {
      for (var i = 0; i < controles.length; i++) {
        if (controles[i].raiz === raiz) return controles[i].poner(nombre);
      }
      return false;
    },
    controlDe: function (raiz) {
      for (var i = 0; i < controles.length; i++) if (controles[i].raiz === raiz) return controles[i];
      return null;
    },
    estado: function () {
      return {
        version: 1,
        revisadosBiblioteca: revisados,
        controles: controles.length,
        personajes: registro.map(function (r) {
          return {
            nombre: r.nombre, creado: r.creado, motivo: r.motivo, huesos: r.huesos,
            mallas: r.mallas, faltan: r.faltan, clips: r.clips,
            deformacion: r.deformacion ? { promedio: +r.deformacion.promedio.toFixed(3), peor: +r.deformacion.peor.toFixed(3) } : null
          };
        })
      };
    }
  };
})();
