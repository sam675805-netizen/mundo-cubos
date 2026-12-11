/* Mundo Cubos - brazos caidos SOLO para el avatar Cactus Boy.
   Ese GLB (biblioteca/models/av-cactus-boy.glb) viene sin clips de animacion y en
   T-pose: la mano queda a la altura del hombro. Sin clips nada lo baja.
   Se giran los hombros 63 grados en Z. No toca ningun otro modelo:
   los otros 20 avatares de la biblioteca tienen el mismo defecto y se dejan como
   estan hasta que Sam decida si quiere el cambio en todos.
*/
(function () {
  var GRADOS = 63 * Math.PI / 180;
  var OBJETIVO = 'cactus';

  function esCactus(txt) { return (txt || '').toLowerCase().indexOf(OBJETIVO) >= 0; }

  function bajar(root) {
    if (!root || root.userData.__brazosCaidos) return false;
    var tocados = 0;
    root.traverse(function (o) {
      var n = o.name || '';
      if (/LeftShoulder$/.test(n)) { o.rotation.z += GRADOS; tocados++; }
      else if (/RightShoulder$/.test(n)) { o.rotation.z -= GRADOS; tocados++; }
    });
    if (!tocados) return false;
    root.userData.__brazosCaidos = 1;
    return true;
  }

  function aplicar(gltf) {
    try {
      var clips = (gltf && gltf.animations) || [];
      if (clips.length === 0 && gltf.scene) bajar(gltf.scene);
    } catch (e) {}
  }

  function enganchar() {
    var T = window.THREE;
    if (!T || !T.GLTFLoader || T.GLTFLoader.prototype.__brazosCactus) return false;
    var P = T.GLTFLoader.prototype;

    var origLoad = P.load;
    P.load = function (url, onLoad, onProgress, onError) {
      var self = this;
      return origLoad.call(this, url, function (gltf) {
        if (esCactus(url)) aplicar(gltf);
        if (onLoad) onLoad(gltf);
      }, onProgress, onError);
    };

    var origParse = P.parse;
    P.parse = function (data, path, onLoad, onError) {
      var pista = path || this.resourcePath || this.path || '';
      return origParse.call(this, data, path, function (gltf) {
        if (esCactus(pista)) aplicar(gltf);
        if (onLoad) onLoad(gltf);
      }, onError);
    };

    P.__brazosCactus = 1;
    return true;
  }

  if (!enganchar()) {
    var t = setInterval(function () { if (enganchar()) clearInterval(t); }, 200);
    setTimeout(function () { clearInterval(t); }, 20000);
  }

  if (!window.__brazosCactusVigia) {
    window.__brazosCactusVigia = setInterval(function () {
      var A = window.__avatares;
      if (!A || !A.escena) return;
      A.escena.traverse(function (o) {
        if (o.userData && o.userData.__brazosCaidos) return;
        var n = (o.name || '') + '|' + ((o.userData && (o.userData.url || o.userData.src)) || '');
        if (!esCactus(n)) return;
        bajar(o);
      });
    }, 1000);
  }
})();
