/* Mundo Cubos - EL PERSONAJE ELEGIDO CAMINA POR EL MUNDO
   ------------------------------------------------------------------
   El personaje que Sam elige en TU PERSONAJE (la rana, el robot, la calavera...)
   ya reemplaza al muñeco articulado cuando esta quieto, pero al caminar se
   quedaba rigido en cruz: la caminata que trae el juego se la aplica el motor
   solo al articulado, con rotaciones de brazos y piernas.

   Esto le pasa esa misma caminata al muñeco elegido, sin inventar animacion:
     - Lee la pose de los huesos del articulado (que sigue ahi, escondido, y el
       motor lo anima igual) y apunta los brazos y las piernas del muñeco a la
       misma direccion.
     - Cadera, columna, cuello y cabeza se copian corregidas por la pose de
       reposo (q = reposoMuñeco * reposoArticulado^-1 * qArticulado), porque los
       dos esqueletos no arrancan en la misma pose.
   Con "sam" elegido, o sin nada elegido, no hace nada: se ve el articulado como
   siempre. Mientras hay un emote manda el mezclador de emotes-panel.js y esto se
   queda quieto. No toca el pad, ni el lobby, ni el index.
   Se carga con una linea al final del body, despues de emotes-panel.js:
     <script src="personaje-mundo.js?v=1"></script>
*/
(function () {
  if (window.__personajeMundo) return;
  window.__personajeMundo = 1;

  var P = {
    mune: null, bd: null, bf: null, rest: {}, emote: false,
    tEmote: 0, gancho: false, girado: null
  };

  function AV() { return window.__samAvatar; }
  function mundo() { return window.__w && window.__w.me ? window.__w.me : null; }
  function ahora() { return performance.now(); }
  function T3() { return window.THREE; }

  function cfg() {
    try { if (window.PERSONAJE && window.PERSONAJE.leer) return window.PERSONAJE.leer(); } catch (e) {}
    try {
      var g = JSON.parse(localStorage.getItem('mc_avatar') || 'null');
      if (g && typeof g.personaje === 'string') return g;
    } catch (e) {}
    return null;
  }
  function esBiblioteca() {
    var c = cfg();
    return !!(c && c.personaje && c.personaje !== 'sam');
  }

  /* glTFLoader borra los ':' de los nombres: mixamorig:Hips llega como mixamorigHips */
  function norm(n) {
    var s = String(n || '').toLowerCase();
    s = s.replace(/^[^:]*:/, '');
    var i = s.lastIndexOf('mixamorig');
    if (i >= 0) s = s.slice(i + 9);
    return s;
  }

  /* el muñeco de la biblioteca: el unico hijo de la escena con piel y huesos pegado al jugador */
  function buscarMune() {
    var a = AV(), m = mundo();
    /* personaje.js expone el muñeco que tiene puesto: es el bueno aunque haya
       otro igual en la escena (una carga cruzada) o un jugador encima. */
    try {
      var PJ = window.PERSONAJE;
      var r = PJ && PJ.muneco3D ? PJ.muneco3D() : null;
      if (r) return r;
    } catch (e) {}
    if (!a || !a.escena || !m) return null;
    var mejor = null, mejorD = 0.8;
    var hijos = a.escena.children || [];
    for (var i = 0; i < hijos.length; i++) {
      var o = hijos[i];
      if (!o || o === a.obj || o.isSprite || o.isLight || o.isCamera || o.isPoints || o.isLine) continue;
      if (!(o.isMesh || o.isGroup || o.type === 'Object3D')) continue;
      if (!o.scale || o.scale.x < 0.01) continue;          // el articulado queda a 0.0001
      var d = Math.hypot(o.position.x - m.x, o.position.z - m.z);
      if (d > mejorD) continue;
      var piel = 0, huesos = 0;
      try { o.traverse(function (q) { if (q.isSkinnedMesh) piel++; if (q.isBone) huesos++; }); } catch (e) {}
      if (!piel || huesos < 6) continue;
      mejor = o; mejorD = d;
    }
    return mejor;
  }

  function mapa(o) {
    var m = {};
    try {
      o.traverse(function (q) {
        if (!q.isBone) return;
        var k = norm(q.name);
        if (k && !m[k]) m[k] = q;
      });
    } catch (e) {}
    return m;
  }

  var V1 = null, V2 = null, V3 = null, QA = null, QB = null, QC = null, D1 = null;
  function memo() {
    var T = T3();
    if (!T || V1) return;
    V1 = new T.Vector3(); V2 = new T.Vector3(); V3 = new T.Vector3(); D1 = new T.Vector3();
    QA = new T.Quaternion(); QB = new T.Quaternion(); QC = new T.Quaternion();
  }

  /* Direccion en el mundo desde el hueso a su hijo. Se le quita la escala de la raiz:
     el articulado esta a escala 0.0001 (escondido) y si no, sus brazos miden 0.00003
     y la direccion se pierde. La escala es uniforme, asi que la direccion no cambia. */
  function direccion(raiz, h1, h2, out) {
    if (!h1 || !h2 || !out) return null;
    h1.getWorldPosition(V1);
    h2.getWorldPosition(V2);
    out.copy(V2).sub(V1);
    var s = raiz && raiz.scale ? raiz.scale.x : 1;
    if (s > 0 && s !== 1) out.multiplyScalar(1 / s);
    if (out.lengthSq() < 1e-12) return null;
    return out.normalize();
  }

  /* gira el hueso del muñeco para que apunte hacia 'dir' (direccion en el mundo) */
  function apuntar(hueso, suHijo, dir, raiz) {
    if (!hueso || !suHijo || !dir || !hueso.parent) return;
    var act = direccion(raiz, hueso, suHijo, V3);
    if (!act) return;
    if (act.dot(dir) > 0.99995) return;
    QA.setFromUnitVectors(act, dir);
    hueso.getWorldQuaternion(QB);
    QC.copy(QA).multiply(QB);                 // nueva orientacion en el mundo
    hueso.parent.getWorldQuaternion(QB).invert();
    QC.premultiply(QB);                       // pasada al espacio de su padre
    hueso.quaternion.copy(QC);
    hueso.updateMatrixWorld(true);
  }

  /* copia la rotacion de un hueso del articulado, corregida por la pose de reposo */
  function copiarLocal(bd, bf) {
    if (!bd || !bf) return;
    var q0 = bd.userData && bd.userData.q0;
    if (!q0) return;
    var k = bf.uuid;
    if (!P.rest[k]) P.rest[k] = bf.quaternion.clone();
    QA.copy(q0).invert().multiply(bd.quaternion);   // cuanto se movio respecto a su reposo
    QC.copy(P.rest[k]).multiply(QA);                // aplicado al reposo del muñeco
    bf.quaternion.copy(QC);
  }

  /* el modelo de la biblioteca viene mirando al reves que el articulado */
  function girarModelo(f) {
    if (!f || P.girado === f) return;
    var hijo = f.children && f.children[0];
    if (!hijo) return;
    hijo.rotation.y = (hijo.userData.__y0 === undefined ? (hijo.userData.__y0 = hijo.rotation.y) : hijo.userData.__y0) + Math.PI;
    P.girado = f;
  }

  function montado() {
    try { return !!(window.__monturas && window.__monturas.montado); } catch (e) { return false; }
  }

  /* Pose de montar: muslos adelante, pantorrillas abajo y brazos algo al frente.
     Se aplica sobre la pose de reposo de cada hueso (no encima de la caminata). */
  function sentar(bf) {
    var T = T3(); if (!T) return;
    var giros = [
      ['leftupleg', -1.15], ['rightupleg', -1.15],
      ['leftleg', 1.25], ['rightleg', 1.25],
      ['leftarm', -0.45], ['rightarm', -0.45],
      ['leftforearm', -0.35], ['rightforearm', -0.35]
    ];
    for (var i = 0; i < giros.length; i++) {
      var b = bf[giros[i][0]]; if (!b) continue;
      var k = b.uuid;
      if (!P.rest[k]) P.rest[k] = b.quaternion.clone();
      var q = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), giros[i][2]);
      b.quaternion.copy(P.rest[k]).multiply(q);
    }
    ['hips', 'spine', 'spine1', 'spine2', 'neck', 'head'].forEach(function (k) {
      var b = bf[k]; if (!b || !P.rest[b.uuid]) return;
      b.quaternion.copy(P.rest[b.uuid]);
    });
  }

  function paso() {
    var a = AV(), m = mundo();
    if (!a || !a.obj || !m) return;
    if (!esBiblioteca()) { P.mune = null; return; }      // con "sam" manda el motor
    memo();
    if (!T3()) return;
    if (!P.mune || !P.mune.parent) P.mune = buscarMune();
    var f = P.mune;
    if (!f || f === a.obj) return;

    /* Mientras hay un emote NO se sale: el clip lo reproduce MOVS en el articulado
       (que es para quien esta hecho) y aqui se sigue espejando la pose, brazos y
       piernas, igual que en la caminata. Antes se salia y el emote lo hacia
       emotes-panel.js copiandole los cuaterniones al muñeco con una correccion de
       pose de reposo que en los muñecos de la biblioteca salia mal: los brazos se
       le metian dentro del torso y las manos desaparecian. El torso se queda como
       esta porque MOVS anula userData.q0 mientras dura el clip y copiarLocal no
       tiene de donde corregir; para un saludo de pie y de frente es lo que se quiere. */

    girarModelo(f);
    var d = a.obj;
    d.updateMatrixWorld(true);
    if (!P.bd) P.bd = mapa(d);
    if (!P.bf || P.bf.__de !== f) { P.bf = mapa(f); P.bf.__de = f; }
    var bd = P.bd, bf = P.bf;

    // montado: el elegido va sentado en el lomo, no caminando
    if (montado()) { sentar(bf); return; }

    // brazos y piernas: mismo rumbo que los del articulado (asi se ve la caminata)
    var pares = [
      ['leftarm', 'leftforearm'], ['rightarm', 'rightforearm'],
      ['leftupleg', 'leftleg'], ['rightupleg', 'rightleg'],
      ['leftforearm', 'lefthand'], ['rightforearm', 'righthand'],
      ['leftleg', 'leftfoot'], ['rightleg', 'rightfoot']
    ];
    for (var i = 0; i < pares.length; i++) {
      var dir = direccion(d, bd[pares[i][0]], bd[pares[i][1]], D1);
      if (P.forzar && (pares[i][0] === 'leftarm' || pares[i][0] === 'rightarm')) dir = P.forzar;
      if (dir) apuntar(bf[pares[i][0]], bf[pares[i][1]], dir, f);
    }
    // torso, cuello y cabeza: copiados de su pose de reposo
    ['hips', 'spine', 'spine1', 'spine2', 'neck', 'head'].forEach(function (k) {
      copiarLocal(bd[k], bf[k]);
    });
  }

  function enganchar() {
    var a = AV();
    if (!a || !a.renderer || a.renderer.__pmHook) return;
    var orig = a.renderer.render.bind(a.renderer);
    a.renderer.render = function (e, c) {
      var r = orig(e, c);
      try { paso(); } catch (x) {}
      return r;
    };
    a.renderer.__pmHook = true;
    P.gancho = true;
  }

  var espera = setInterval(function () {
    var a = AV();
    if (a && a.renderer && a.obj) { enganchar(); if (P.gancho) clearInterval(espera); }
  }, 400);

  window.__personajeMundoAPI = {
    estado: function () {
      var f = P.mune, a = AV();
      return {
        biblioteca: esBiblioteca(), mune: !!f, gancho: P.gancho, emote: P.emote,
        huesosMune: P.bf ? Object.keys(P.bf).length : 0,
        huesosDoll: P.bd ? Object.keys(P.bd).length : 0,
        escalaDoll: a && a.obj ? +a.obj.scale.x.toFixed(4) : null
      };
    },
    paso: paso,
    /* solo para pruebas: apunta los brazos a una direccion fija (0,1,0 = arriba) */
    forzarBrazos: function (x, y, z) { P.forzar = (x === null) ? null : new (T3().Vector3)(x, y, z).normalize(); return !!P.forzar; },
    /* solo para pruebas: direcciones de brazos y piernas en el mundo */
    dirs: function () {
      memo();
      var a = AV(); if (!a || !a.obj || !P.bd || !P.bf) return null;
      a.obj.updateMatrixWorld(true);
      var o = {}, T = T3();
      [['leftarm','leftforearm'],['rightarm','rightforearm'],['leftupleg','leftleg'],['rightupleg','rightleg']].forEach(function (p) {
        var dd = direccion(a.obj, P.bd[p[0]], P.bd[p[1]], new T.Vector3());
        var df = direccion(P.mune, P.bf[p[0]], P.bf[p[1]], new T.Vector3());
        o[p[0]] = {
          doll: dd ? [+dd.x.toFixed(2), +dd.y.toFixed(2), +dd.z.toFixed(2)] : null,
          mune: df ? [+df.x.toFixed(2), +df.y.toFixed(2), +df.z.toFixed(2)] : null,
          tiene: [!!P.bd[p[0]], !!P.bd[p[1]], !!P.bf[p[0]], !!P.bf[p[1]]]
        };
      });
      o.nombresDoll = Object.keys(P.bd).filter(function(k){return /arm|hand|upleg|leg/.test(k);}).slice(0,14);
      o.nombresMune = Object.keys(P.bf).filter(function(k){return /arm|hand|upleg|leg/.test(k);}).slice(0,14);
      return o;
    }
  };
})();
