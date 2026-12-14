/* Mundo Cubos - EXPORTADOR GLB
   ------------------------------------------------------------------
   Escribe un archivo .glb (glTF 2.0 binario) con lo que se le pase: una
   jerarquia de huesos con sus mallas, la textura embebida y las animaciones.

   Por que existe: el juego trae cargador de glTF pero no exportador, y el
   generador de personajes tiene que entregar un GLB estandar que sirva en
   cualquier proyecto, no solo en Mundo Cubos.

   Que escribe:
   - Un nodo por hueso (con su traslacion) y un nodo de malla por pieza,
     colgado del hueso que le toca. Eso es un esqueleto valido en glTF.
   - Por malla: POSITION, NORMAL, TEXCOORD_0 e indices, con su material y la
     imagen de la textura embebida en el mismo archivo.
   - Animaciones: muestrea los AnimationClip que se le pasen (rotacion de cada
     hueso y, si el clip la trae, la posicion de la cadera) y las guarda como
     canales de nodo.
   - Opcional: renombra los huesos al esquema de Mixamo (mixamorig:Hips...) para
     que el archivo se entienda fuera del juego.

   Uso:
     var bytes = window.__glbExportar(objeto, { animaciones: [clip1, clip2], mixamo: true });
     window.__glbDescargar(bytes, 'personaje.glb');
*/
(function () {
  if (window.__glbExportar) return;

  function pad4(n) { return (n + 3) & ~3; }

  function textoABytes(s) {
    var b = new TextEncoder().encode(s);
    return b;
  }

  /* imagen de una textura -> bytes PNG */
  function imagenPNG(tex) {
    try {
      var img = tex && tex.image;
      if (!img) return null;
      var c = document.createElement('canvas');
      c.width = img.width || img.naturalWidth || 64;
      c.height = img.height || img.naturalHeight || 64;
      var x = c.getContext('2d');
      x.drawImage(img, 0, 0);
      /* El juego trata la piel como color lineal; los visores leen la textura
         como sRGB. Se le aplica la curva para que el archivo se vea igual. */
      if (tex.codificar !== false) {
        try {
          var id = x.getImageData(0, 0, c.width, c.height), px = id.data;
          var lut = new Uint8Array(256);
          for (var n = 0; n < 256; n++) {
            var v = n / 255;
            var e = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
            lut[n] = Math.max(0, Math.min(255, Math.round(e * 255)));
          }
          for (var p = 0; p < px.length; p += 4) { px[p] = lut[px[p]]; px[p + 1] = lut[px[p + 1]]; px[p + 2] = lut[px[p + 2]]; }
          x.putImageData(id, 0, 0);
        } catch (e2) { }
      }
      var url = c.toDataURL('image/png');
      var b64 = url.split(',')[1];
      var bin = atob(b64), a = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
      return { bytes: a, w: c.width, h: c.height };
    } catch (e) { return null; }
  }

  var MIXAMO = {
    Hips: 'mixamorigHips', Spine: 'mixamorigSpine', Neck: 'mixamorigNeck', Head: 'mixamorigHead',
    LeftArm: 'mixamorigLeftArm', LeftForeArm: 'mixamorigLeftForeArm', LeftHand: 'mixamorigLeftHand',
    RightArm: 'mixamorigRightArm', RightForeArm: 'mixamorigRightForeArm', RightHand: 'mixamorigRightHand',
    LeftUpLeg: 'mixamorigLeftUpLeg', LeftLeg: 'mixamorigLeftLeg', LeftFoot: 'mixamorigLeftFoot',
    RightUpLeg: 'mixamorigRightUpLeg', RightLeg: 'mixamorigRightLeg', RightFoot: 'mixamorigRightFoot'
  };


  /* ---------- version con piel (skin) de verdad ----------
     Une todas las piezas en UNA malla con pesos por vertice (cada vertice pegado
     a su hueso con peso 1) y escribe el skin con sus matrices inversas. Asi el
     GLB lleva esqueleto de glTF, no solo una jerarquia de nodos. */
  function exportarPiel(raiz, opciones, api) {
    var T = window.THREE;
    var trozos = [], vistas = [], accesos = [], nodos = [], materiales = [], texturas = [], imagenes = [];
    var bufLen = 0;
    function meter(bytes, destino) {
      var off = bufLen; trozos.push(bytes); bufLen += bytes.byteLength;
      var relleno = pad4(bufLen) - bufLen;
      if (relleno) { trozos.push(new Uint8Array(relleno)); bufLen += relleno; }
      vistas.push({ buffer: 0, byteOffset: off, byteLength: bytes.byteLength, target: destino });
      return vistas.length - 1;
    }
    function acceso(arr, tipo, comp, cuenta, destino, min, max) {
      var bytes = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
      var v = meter(bytes.slice(), destino);
      var a = { bufferView: v, componentType: comp, count: cuenta, type: tipo };
      if (min) a.min = min; if (max) a.max = max;
      accesos.push(a); return accesos.length - 1;
    }

    /* textura */
    var png = opciones.imagen ? api.imagenPNG({ image: opciones.imagen }) : null;
    var matIdx = -1;
    if (png) {
      var vb = meter(png.bytes.slice(), undefined);
      imagenes.push({ bufferView: vb, mimeType: 'image/png' });
      texturas.push({ sampler: 0, source: 0 });
      materiales.push({ name: 'piel', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 0.9 } });
      matIdx = 0;
    } else {
      materiales.push({ name: 'piel', pbrMetallicRoughness: { baseColorFactor: [0.8, 0.8, 0.8, 1], metallicFactor: 0, roughnessFactor: 0.9 } });
      matIdx = 0;
    }

    /* huesos: nodos en orden, con su jerarquia */
    raiz.updateMatrixWorld(true);
    var huesos = [];
    raiz.traverse(function (o) { if (o.isBone) huesos.push(o); });
    var nodoDe = new Map();
    var nodosHueso = [];
    for (var i = 0; i < huesos.length; i++) {
      var h = huesos[i], nombre = h.name;
      if (opciones.mixamo && api.MIXAMO[nombre]) nombre = api.MIXAMO[nombre];
      var p = new T.Vector3(), q = new T.Quaternion(), e = new T.Vector3();
      h.matrixWorld.decompose(p, q, e);
      var padre = h.parent && h.parent.isBone ? h.parent : null;
      var pp = new T.Vector3(), pq = new T.Quaternion(), pe = new T.Vector3();
      if (padre) padre.matrixWorld.decompose(pp, pq, pe);
      var pos = padre ? p.clone().sub(pp).applyQuaternion(pq.clone().invert()) : p.clone();
      var rot = padre ? pq.clone().invert().multiply(q) : q.clone();
      nodos.push({ name: nombre, translation: [+pos.x.toFixed(6), +pos.y.toFixed(6), +pos.z.toFixed(6)],
        rotation: [+rot.x.toFixed(6), +rot.y.toFixed(6), +rot.z.toFixed(6), +rot.w.toFixed(6)] });
      nodoDe.set(h, nodos.length - 1);
      nodosHueso.push(nodos.length - 1);
    }
    for (var j = 0; j < huesos.length; j++) {
      var hi = nodoDe.get(huesos[j]);
      var padreB = huesos[j].parent && huesos[j].parent.isBone ? huesos[j].parent : null;
      if (padreB) {
        var pi = nodoDe.get(padreB);
        nodos[pi].children = nodos[pi].children || [];
        nodos[pi].children.push(hi);
      }
    }

    /* una sola malla con pesos */
    var P = [], N = [], UV = [], J = [], W = [], IDX = [], vert = 0;
    var inv = new T.Matrix4();
    raiz.traverse(function (m) {
      if (!m.isMesh || !m.geometry) return;
      var g = m.geometry;
      var hueso = m.parent && m.parent.isBone ? m.parent : null;
      var idxHueso = hueso ? nodoDe.get(hueso) : nodosHueso[0];
      var posA = g.attributes.position, norA = g.attributes.normal, uvA = g.attributes.uv;
      var mundo = m.matrixWorld.clone();
      var rel = new T.Matrix4().copy(raiz.matrixWorld).invert().multiply(mundo);
      var nm = new T.Matrix3().getNormalMatrix(rel);
      var v = new T.Vector3(), n = new T.Vector3();
      for (var k = 0; k < posA.count; k++) {
        v.fromBufferAttribute(posA, k).applyMatrix4(rel);
        P.push(v.x, v.y, v.z);
        if (norA) { n.fromBufferAttribute(norA, k).applyMatrix3(nm).normalize(); N.push(n.x, n.y, n.z); }
        if (uvA) UV.push(uvA.getX(k), uvA.getY(k));
        J.push(idxHueso, 0, 0, 0);
        W.push(1, 0, 0, 0);
      }
      if (g.index) {
        for (var t = 0; t < g.index.count; t++) IDX.push(vert + g.index.getX(t));
      } else {
        for (var t2 = 0; t2 < posA.count; t2++) IDX.push(vert + t2);
      }
      vert += posA.count;
    });

    var posF = new Float32Array(P);
    var min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (var a = 0; a < posF.length; a += 3) for (var c = 0; c < 3; c++) { var val = posF[a + c]; if (val < min[c]) min[c] = val; if (val > max[c]) max[c] = val; }
    var attrs = {};
    attrs.POSITION = acceso(posF, 'VEC3', 5126, vert, 34962, min, max);
    if (N.length) attrs.NORMAL = acceso(new Float32Array(N), 'VEC3', 5126, vert, 34962);
    if (UV.length) attrs.TEXCOORD_0 = acceso(new Float32Array(UV), 'VEC2', 5126, vert, 34962);
    var jArr = new Uint16Array(J);
    attrs.JOINTS_0 = acceso(jArr, 'VEC4', 5123, vert, 34962);
    attrs.WEIGHTS_0 = acceso(new Float32Array(W), 'VEC4', 5126, vert, 34962);
    var idxArr = new Uint32Array(IDX);
    var idxAcc = acceso(idxArr, 'SCALAR', 5125, IDX.length, 34963);

    /* matrices inversas de reposo, en el orden de los nodos hueso */
    var ibm = new Float32Array(nodosHueso.length * 16);
    for (var b2 = 0; b2 < huesos.length; b2++) {
      var invM = new T.Matrix4().copy(huesos[b2].matrixWorld).invert();
      for (var cc = 0; cc < 16; cc++) ibm[b2 * 16 + cc] = invM.elements[cc];
    }
    var ibmAcc = acceso(ibm, 'MAT4', 5126, nodosHueso.length, undefined);
    var skin = { joints: nodosHueso, inverseBindMatrices: ibmAcc, skeleton: nodosHueso[0] };

    var mallaIdx = 0;
    var meshes = [{ name: 'personaje', primitives: [{ attributes: attrs, indices: idxAcc, material: matIdx, mode: 4 }] }];
    var nodoMalla = { name: 'personaje', mesh: mallaIdx, skin: 0 };

    /* animaciones (misma logica que la version sin piel) */
    var animaciones = [];
    var clips = opciones.animaciones || [];
    if (clips.length) {
      var muestras = opciones.fps || 12;
      for (var ci = 0; ci < clips.length; ci++) {
        var clip = clips[ci];
        var canales = [], samplers = [];
        var nFrames = Math.max(2, Math.round(clip.duration * muestras) + 1);
        var tArr = new Float32Array(nFrames);
        for (var f = 0; f < nFrames; f++) tArr[f] = clip.duration * f / (nFrames - 1);
        var tiempoIdx = acceso(tArr, 'SCALAR', 5126, nFrames, undefined, [0], [clip.duration]);
        for (var ti = 0; ti < clip.tracks.length; ti++) {
          var tr = clip.tracks[ti], partes = tr.name.split('.');
          if (partes[1] !== 'quaternion') continue;
          var objH = raiz.getObjectByName(partes[0]);
          if (!objH) continue;
          var nodoH = nodoDe.get(objH);
          if (nodoH === undefined) continue;
          var datos = new Float32Array(nFrames * 4);
          var interp = tr.createInterpolant(new Float32Array(4));
          for (var f2 = 0; f2 < nFrames; f2++) {
            var val2 = interp.evaluate(tArr[f2]);
            datos[f2 * 4] = val2[0]; datos[f2 * 4 + 1] = val2[1]; datos[f2 * 4 + 2] = val2[2]; datos[f2 * 4 + 3] = val2[3];
          }
          var acc2 = acceso(datos, 'VEC4', 5126, nFrames, undefined);
          samplers.push({ input: tiempoIdx, output: acc2, interpolation: 'LINEAR' });
          canales.push({ sampler: samplers.length - 1, target: { node: nodoH, path: 'rotation' } });
        }
        if (canales.length) animaciones.push({ name: clip.name || ('anim' + ci), channels: canales, samplers: samplers });
      }
    }

    /* raiz de la escena: un nodo con los huesos raiz y el nodo de malla */
    var raices = [];
    for (var r2 = 0; r2 < huesos.length; r2++) {
      var pb = huesos[r2].parent && huesos[r2].parent.isBone;
      if (!pb) raices.push(nodoDe.get(huesos[r2]));
    }
    var nodoRaiz = { name: 'personaje', children: raices.concat([nodos.length]) };
    nodos.push(nodoMalla);
    nodos.push(nodoRaiz);
    var raizIdx = nodos.length - 1;

    var binLen = bufLen;
    var bin = new Uint8Array(pad4(binLen));
    var off = 0;
    for (var tz = 0; tz < trozos.length; tz++) { bin.set(trozos[tz], off); off += trozos[tz].byteLength; }
    var gltf = {
      asset: { version: '2.0', generator: 'Mundo Cubos - generador de personajes' },
      scene: 0, scenes: [{ nodes: [raizIdx] }],
      nodes: nodos, meshes: meshes, skins: [skin],
      materials: materiales, textures: texturas, images: imagenes,
      samplers: [{ magFilter: 9728, minFilter: 9728, wrapS: 33071, wrapT: 33071 }],
      accessors: accesos, bufferViews: vistas, buffers: [{ byteLength: bin.length }]
    };
    if (animaciones.length) gltf.animations = animaciones;
    return api.empaquetar(gltf, bin);
  }

  function exportar(raiz, opciones) {
    if (opciones && opciones.piel) {
      return exportarPiel(raiz, opciones, { imagenPNG: imagenPNG, MIXAMO: MIXAMO, empaquetar: empaquetar });
    }
    opciones = opciones || {};
    var T = window.THREE;
    if (!T || !raiz) return null;

    var trozos = [];           // {bytes, tipo}
    var vistas = [], accesos = [], mallas = [], nodos = [], materiales = [], texturas = [], imagenes = [];
    var nodoDe = new Map();    // objeto -> indice de nodo
    var bufLen = 0;

    function meter(bytes, destino) {
      var off = bufLen;
      trozos.push(bytes);
      bufLen += bytes.byteLength;
      var relleno = pad4(bufLen) - bufLen;
      if (relleno) { trozos.push(new Uint8Array(relleno)); bufLen += relleno; }
      vistas.push({ buffer: 0, byteOffset: off, byteLength: bytes.byteLength, target: destino });
      return vistas.length - 1;
    }

    function accesoDeArray(arr, tipo, componente, cuenta, destino, min, max) {
      var bytes = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
      var v = meter(bytes.slice(), destino);
      var a = { bufferView: v, componentType: componente, count: cuenta, type: tipo };
      if (min) a.min = min;
      if (max) a.max = max;
      accesos.push(a);
      return accesos.length - 1;
    }

    /* ---------- textura y material ---------- */
    var tex = null;
    raiz.traverse(function (o) { if (!tex && o.isMesh && o.material && o.material.map) tex = o.material.map; });
    /* la imagen de la textura puede venir ya cargada desde fuera (opciones.imagen);
       si no, se usa la que traiga el material. */
    var png = null;
    if (opciones.imagen) png = imagenPNG({ image: opciones.imagen });
    if (!png && tex) png = imagenPNG(tex);
    var matIdx = -1;
    if (!png) {
      materiales.push({ name: 'piel', pbrMetallicRoughness: { baseColorFactor: [0.8, 0.8, 0.8, 1], metallicFactor: 0, roughnessFactor: 0.9 } });
      matIdx = 0;
    }
    if (png) {
      var vb = meter(png.bytes.slice(), undefined);
      imagenes.push({ bufferView: vb, mimeType: 'image/png' });
      texturas.push({ sampler: 0, source: 0 });
      materiales.push({
        name: 'piel', doubleSided: false,
        pbrMetallicRoughness: {
          baseColorTexture: { index: 0 },
          metallicFactor: 0, roughnessFactor: 0.9
        }
      });
      matIdx = 0;
    }

    /* ---------- geometria ---------- */
    function mallaDe(mesh) {
      var g = mesh.geometry;
      var pos = g.attributes.position;
      var nor = g.attributes.normal;
      var uv = g.attributes.uv;
      var idx = g.index;
      var posArr = new Float32Array(pos.array.length);
      posArr.set(pos.array);
      var min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (var i = 0; i < posArr.length; i += 3) {
        for (var k = 0; k < 3; k++) {
          var v = posArr[i + k];
          if (v < min[k]) min[k] = v;
          if (v > max[k]) max[k] = v;
        }
      }
      var attrs = {};
      attrs.POSITION = accesoDeArray(posArr, 'VEC3', 5126, pos.count, 34962, min, max);
      if (nor) {
        var nArr = new Float32Array(nor.array.length); nArr.set(nor.array);
        attrs.NORMAL = accesoDeArray(nArr, 'VEC3', 5126, nor.count, 34962);
      }
      if (uv) {
        /* glTF mide la V desde arriba y three desde abajo: se voltea para que
           la piel caiga en la misma cara que en el juego. */
        var uArr = new Float32Array(uv.array.length);
        for (var u0 = 0; u0 < uv.array.length; u0 += 2) {
          uArr[u0] = uv.array[u0];
          uArr[u0 + 1] = (opciones.voltearV === false) ? uv.array[u0 + 1] : 1 - uv.array[u0 + 1];
        }
        attrs.TEXCOORD_0 = accesoDeArray(uArr, 'VEC2', 5126, uv.count, 34962);
      }
      var prim = { attributes: attrs, mode: 4 };
      if (idx) {
        var iArr = new Uint32Array(idx.count);
        for (var j = 0; j < idx.count; j++) iArr[j] = idx.array[j];
        prim.indices = accesoDeArray(iArr, 'SCALAR', 5125, idx.count, 34963);
      }
      if (matIdx >= 0) prim.material = matIdx;
      mallas.push({ name: mesh.name || 'pieza', primitives: [prim] });
      return mallas.length - 1;
    }

    /* ---------- nodos: huesos y mallas ---------- */
    function recorrer(obj, padre) {
      var idx = nodos.length;
      var nombre = obj.name || ('nodo' + idx);
      if (opciones.mixamo && MIXAMO[nombre]) nombre = MIXAMO[nombre];
      var n = { name: nombre };
      var p = obj.position, q = obj.quaternion;
      if (p && (p.x || p.y || p.z)) n.translation = [+p.x.toFixed(6), +p.y.toFixed(6), +p.z.toFixed(6)];
      if (q && (q.x || q.y || q.z || q.w !== 1)) n.rotation = [+q.x.toFixed(6), +q.y.toFixed(6), +q.z.toFixed(6), +q.w.toFixed(6)];
      if (obj.isMesh && obj.geometry) n.mesh = mallaDe(obj);
      nodos.push(n);
      nodoDe.set(obj, idx);
      if (padre !== null && padre !== undefined) {
        var pn = nodos[padre];
        pn.children = pn.children || [];
        pn.children.push(idx);
      }
      var hijos = obj.children || [];
      for (var i = 0; i < hijos.length; i++) {
        if (hijos[i].isMesh || hijos[i].isBone || hijos[i].isGroup || hijos[i].isObject3D) recorrer(hijos[i], idx);
      }
      return idx;
    }
    var raizIdx = recorrer(raiz, null);

    /* ---------- animaciones ---------- */
    var animaciones = [];
    var clips = opciones.animaciones || [];
    if (clips.length) {
      var muestras = opciones.fps || 12;
      for (var ci = 0; ci < clips.length; ci++) {
        var clip = clips[ci];
        var porHueso = {};
        for (var t = 0; t < clip.tracks.length; t++) {
          var tr = clip.tracks[t];
          var partes = tr.name.split('.');
          var hueso = partes[0], prop = partes[1];
          if (prop !== 'quaternion' && prop !== 'position') continue;
          /* las pistas de posicion de los clips van en la escala del muñeco del
             juego; por defecto no se exportan para que el archivo se vea igual
             que el cuerpo generado. */
          if (prop === 'position' && !opciones.posiciones) continue;
          (porHueso[hueso] = porHueso[hueso] || {})[prop] = tr;
        }
        var canales = [], samplers = [], tiempos = null;
        var nFrames = Math.max(2, Math.round(clip.duration * muestras) + 1);
        var tArr = new Float32Array(nFrames);
        for (var f = 0; f < nFrames; f++) tArr[f] = clip.duration * f / (nFrames - 1);
        var tiempoIdx = accesoDeArray(tArr, 'SCALAR', 5126, nFrames, undefined, [0], [clip.duration]);
        var q = new T.Quaternion(), v = new T.Vector3();
        for (var nombreHueso in porHueso) {
          var obj = raiz.getObjectByName(nombreHueso);
          if (!obj) continue;
          var nodo = nodoDe.get(obj);
          if (nodo === undefined) continue;
          if (porHueso[nombreHueso].quaternion) {
            var datos = new Float32Array(nFrames * 4);
            /* r128 no trae getValueAtTime en las pistas: se muestrea con el
               interpolante propio de la pista. */
            var interpQ = porHueso[nombreHueso].quaternion.createInterpolant(new Float32Array(4));
            for (var f2 = 0; f2 < nFrames; f2++) {
              var val = interpQ.evaluate(tArr[f2]);
              datos[f2 * 4] = val[0]; datos[f2 * 4 + 1] = val[1]; datos[f2 * 4 + 2] = val[2]; datos[f2 * 4 + 3] = val[3];
            }
            var acc = accesoDeArray(datos, 'VEC4', 5126, nFrames, undefined);
            samplers.push({ input: tiempoIdx, output: acc, interpolation: 'LINEAR' });
            canales.push({ sampler: samplers.length - 1, target: { node: nodo, path: 'rotation' } });
          }
          if (porHueso[nombreHueso].position) {
            var d2 = new Float32Array(nFrames * 3);
            var interpP = porHueso[nombreHueso].position.createInterpolant(new Float32Array(3));
            for (var f3 = 0; f3 < nFrames; f3++) {
              var vp = interpP.evaluate(tArr[f3]);
              d2[f3 * 3] = vp[0]; d2[f3 * 3 + 1] = vp[1]; d2[f3 * 3 + 2] = vp[2];
            }
            var acc2 = accesoDeArray(d2, 'VEC3', 5126, nFrames, undefined);
            samplers.push({ input: tiempoIdx, output: acc2, interpolation: 'LINEAR' });
            canales.push({ sampler: samplers.length - 1, target: { node: nodo, path: 'translation' } });
          }
        }
        if (canales.length) animaciones.push({ name: clip.name || ('anim' + ci), channels: canales, samplers: samplers });
      }
    }

    /* ---------- binario ---------- */
    var binLen = bufLen;
    var bin = new Uint8Array(pad4(binLen));
    var off = 0;
    for (var b = 0; b < trozos.length; b++) { bin.set(trozos[b], off); off += trozos[b].byteLength; }

    var gltf = {
      asset: { version: '2.0', generator: 'Mundo Cubos - generador de personajes' },
      scene: 0,
      scenes: [{ nodes: [raizIdx] }],
      nodes: nodos,
      meshes: mallas,
      materials: materiales,
      textures: texturas,
      images: imagenes,
      samplers: [{ magFilter: 9728, minFilter: 9728, wrapS: 33071, wrapT: 33071 }],
      accessors: accesos,
      bufferViews: vistas,
      buffers: [{ byteLength: bin.length }]
    };
    if (animaciones.length) gltf.animations = animaciones;

    var json = textoABytes(JSON.stringify(gltf));
    var jsonPad = pad4(json.length);
    var total = 12 + 8 + jsonPad + 8 + bin.length;
    var salida = new Uint8Array(total);
    var dv = new DataView(salida.buffer);
    dv.setUint32(0, 0x46546C67, true);   // glTF
    dv.setUint32(4, 2, true);
    dv.setUint32(8, total, true);
    dv.setUint32(12, jsonPad, true);
    dv.setUint32(16, 0x4E4F534A, true);  // JSON
    salida.set(json, 20);
    for (var p = 20 + json.length; p < 20 + jsonPad; p++) salida[p] = 0x20;
    var o2 = 20 + jsonPad;
    dv.setUint32(o2, bin.length, true);
    dv.setUint32(o2 + 4, 0x004E4942, true);   // BIN
    salida.set(bin, o2 + 8);
    return salida;
  }

  function descargar(bytes, nombre) {
    try {
      var blob = new Blob([bytes], { type: 'model/gltf-binary' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = nombre || 'personaje.glb';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      return true;
    } catch (e) { return false; }
  }

  function empaquetar(gltf, bin) {
    var json = textoABytes(JSON.stringify(gltf));
    var jsonPad = pad4(json.length);
    var total = 12 + 8 + jsonPad + 8 + bin.length;
    var salida = new Uint8Array(total);
    var dv = new DataView(salida.buffer);
    dv.setUint32(0, 0x46546C67, true);
    dv.setUint32(4, 2, true);
    dv.setUint32(8, total, true);
    dv.setUint32(12, jsonPad, true);
    dv.setUint32(16, 0x4E4F534A, true);
    salida.set(json, 20);
    for (var p = 20 + json.length; p < 20 + jsonPad; p++) salida[p] = 0x20;
    var o2 = 20 + jsonPad;
    dv.setUint32(o2, bin.length, true);
    dv.setUint32(o2 + 4, 0x004E4942, true);
    salida.set(bin, o2 + 8);
    return salida;
  }

  window.__glbExportar = exportar;
  window.__glbDescargar = descargar;
})();
