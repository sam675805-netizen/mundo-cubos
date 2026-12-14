/* Mundo Cubos - brazos abajo en TODOS los avatares de la biblioteca.

   Por que existe:
   Los 21 GLB de escena-v2/models/av-*.glb vienen con cero clips de animacion y
   varios quedan en T-pose (brazos horizontales). El parche anterior
   (brazos-cactus.js) enganchaba THREE.GLTFLoader.prototype, pero la biblioteca
   (biblioteca/avatares.js) trae su propio GLTFLoader y ademas baja el archivo con
   fetch + parse, asi que ese enganche nunca se ejecutaba sobre los avatares.
   Tampoco medía nada: daba por hecho que el giro habia funcionado.

   Que hace:
   Toma cada avatar que la biblioteca registra en window.__avatares.puesto, mide
   la altura del hueso de la mano contra la del hombro y, solo si la mano no esta
   claramente por debajo del hombro, gira el hueso del brazo hasta dejarla abajo.
   Lo vuelve a comprobar cada ~120 ms: si el juego reescribe la pose, se corrige
   otra vez. Los avatares que ya traen los brazos abajo no se tocan.

   Diagnostico: window.__brazos.medir() devuelve las alturas medidas de cada avatar.
*/
(function () {
  'use strict';
  if (window.__brazos) return;

  var T = window.THREE;
  if (!T || !T.Vector3) return;

  var MARGEN = 0.20;          // metros: la mano tiene que quedar al menos esto debajo del hombro
  var CADA = 120;             // ms entre revisiones de la pose

  var estado = {
    revisiones: 0,
    avatares: {},             // id -> { nombre, hombroIzq, manoIzq, hombroDer, manoDer, bajo, corregido }
    corregidos: 0,
    ultima: 0,
    pausado: false,
    medir: medir,
    revisar: function () { pasar(true); return estado.avatares; },
    parar: function () { estado.pausado = true; },
    seguir: function () { estado.pausado = false; pasar(true); }
  };
  window.__brazos = estado;

  var cache = [];             // [{ raiz, huesos }]
  var vA = new T.Vector3(), vB = new T.Vector3(), vC = new T.Vector3();
  var qTmp = new T.Quaternion(), qPadre = new T.Quaternion();

  function norm(n) { return String(n || '').replace(/[^a-zA-Z]/g, '').toLowerCase(); }

  // Nombres reales en los GLB: mixamorig:LeftShoulder, LeftShoulder, vis_char_002:mixamorig:LeftShoulder...
  // three los deja como mixamorigLeftShoulder / LeftShoulder (le quita los dos puntos),
  // asi que se comparan por sufijo sin separadores.
  function buscarHuesos(raiz) {
    var b = { shI: null, shD: null, arI: null, arD: null, maI: null, maD: null };
    raiz.traverse(function (o) {
      if (!o.isBone) return;
      var n = norm(o.name);
      if (/leftshoulder$/.test(n)) b.shI = o;
      else if (/rightshoulder$/.test(n)) b.shD = o;
      else if (/leftarm$/.test(n)) b.arI = o;
      else if (/rightarm$/.test(n)) b.arD = o;
      else if (/lefthand$/.test(n)) b.maI = o;
      else if (/righthand$/.test(n)) b.maD = o;
    });
    if (!b.shI || !b.shD || !b.arI || !b.arD || !b.maI || !b.maD) return null;
    return b;
  }

  function altura(raiz, b) {
    raiz.updateMatrixWorld(true);
    raiz.getWorldPosition(vC);
    b.shI.getWorldPosition(vA);
    var shI = vA.y - vC.y;
    b.maI.getWorldPosition(vA);
    var maI = vA.y - vC.y;
    b.shD.getWorldPosition(vA);
    var shD = vA.y - vC.y;
    b.maD.getWorldPosition(vA);
    var maD = vA.y - vC.y;
    return { hombroIzq: shI, manoIzq: maI, hombroDer: shD, manoDer: maD };
  }

  // Gira el brazo (no el hombro: el hombro es la clavicula) para que la mano quede abajo.
  // La rotacion se calcula en espacio de mundo y se pasa al espacio del padre del hueso,
  // asi funciona con cualquier rig, escala o giro del modelo.
  function bajarBrazo(brazo, mano) {
    brazo.getWorldPosition(vA);
    mano.getWorldPosition(vB);
    var dx = vB.x - vA.x, dy = vB.y - vA.y, dz = vB.z - vA.z;
    var largo = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (largo < 1e-6) return false;
    dx /= largo; dy /= largo; dz /= largo;

    var lado = dx >= 0 ? 1 : -1;
    var tx = lado * 0.30, ty = -1, tz = 0;
    var tl = Math.sqrt(tx * tx + ty * ty + tz * tz);
    tx /= tl; ty /= tl; tz /= tl;

    if (dx * tx + dy * ty + dz * tz > 0.9995) return false;   // ya esta abajo

    var desde = new T.Vector3(dx, dy, dz), hasta = new T.Vector3(tx, ty, tz);
    qTmp.setFromUnitVectors(desde, hasta);
    brazo.parent.getWorldQuaternion(qPadre);
    var local = qPadre.clone().invert().multiply(qTmp).multiply(qPadre);
    brazo.quaternion.premultiply(local);
    brazo.updateMatrixWorld(true);
    return true;
  }

  function registrar(raiz) {
    for (var i = 0; i < cache.length; i++) if (cache[i].raiz === raiz) return cache[i];
    var b = buscarHuesos(raiz);
    if (!b) return null;
    var reg = { raiz: raiz, huesos: b };
    cache.push(reg);
    return reg;
  }

  function pasar(forzar) {
    var a = window.__avatares;
    if (!a || !a.puesto || typeof a.puesto.forEach !== 'function') return;
    var vivos = 0;
    a.puesto.forEach(function (v, id) {
      if (!v || !v.modelo) return;
      vivos++;
      var reg = registrar(v.modelo);
      if (!reg) return;
      var b = reg.huesos;
      var m = altura(reg.raiz, b);
      var bajo = (m.manoIzq < m.hombroIzq - MARGEN) && (m.manoDer < m.hombroDer - MARGEN);
      if (!bajo && !v.mixer) {              // si el modelo trae animacion propia, no se pelea con ella
        var c1 = bajarBrazo(b.arI, b.maI);
        var c2 = bajarBrazo(b.arD, b.maD);
        if (c1 || c2) {
          m = altura(reg.raiz, b);
          bajo = (m.manoIzq < m.hombroIzq - MARGEN) && (m.manoDer < m.hombroDer - MARGEN);
          estado.corregidos++;
        }
      }
      estado.avatares[id] = {
        nombre: v.nombre || '',
        hombroIzq: +m.hombroIzq.toFixed(3),
        manoIzq: +m.manoIzq.toFixed(3),
        hombroDer: +m.hombroDer.toFixed(3),
        manoDer: +m.manoDer.toFixed(3),
        bajo: bajo
      };
    });
    if (!vivos) cache.length = 0;
    estado.revisiones++;
    estado.ultima = Date.now();
  }

  function medir() { pasar(true); return estado.avatares; }

  function bucle() {
    var ahora = Date.now();
    if (!estado.pausado && ahora - (estado._t || 0) >= CADA) { estado._t = ahora; try { pasar(false); } catch (e) {} }
    requestAnimationFrame(bucle);
  }

  // arranca en cuanto exista la biblioteca de avatares
  var espera = setInterval(function () {
    if (window.__avatares && window.__avatares.puesto) {
      clearInterval(espera);
      try { pasar(true); } catch (e) {}
      requestAnimationFrame(bucle);
      try {
        var n = Object.keys(estado.avatares).length;
        if (n) console.log('[brazos] ' + n + ' avatares revisados, ' + estado.corregidos + ' corregidos');
      } catch (e) {}
    }
  }, 400);
})();
