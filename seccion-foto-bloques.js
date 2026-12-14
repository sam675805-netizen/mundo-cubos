/* Mundo Cubos - SECCION "FOTO A FIGURA DE BLOQUES" (dentro del juego)
   ------------------------------------------------------------------
   Sam (14 dic): quiere la herramienta adentro del juego, no como pagina aparte.
   Esta seccion toma una foto del telefono, recorta la figura sola (sin clic),
   la convierte en bloques con los colores de la foto y la deja ver en 3D,
   girandola con el dedo.

   Lo que NO toca:
   - No cambia el generador de pieles (piel-foto.html) ni seccion-personajes.js.
   - No toca el lobby, ni el pad, ni index.html mas alla de una linea de script.
   - Carga sola su propio panel y su propio boton, igual que seccion-personajes.js.

   Piezas que usa, todas publicas y gratis:
   - THREE del propio juego (window.THREE). No se importa otro three.
   - onnxruntime-web 1.23.0 y el modelo u2netp.onnx, desde CDN. Se bajan la
     primera vez y quedan en cache del navegador.
*/
(function () {
  if (window.__seccionFotoBloques) return;
  window.__seccionFotoBloques = 1;

  var ORT_URL = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.0/dist/ort.wasm.min.mjs';
  var ORT_BASE = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.0/dist/';
  var MODELO = 'https://huggingface.co/nfa04/u2netp-onnx/resolve/main/u2netp.onnx';
  var MAXSIDE = 1000;      // la foto se reduce a esto antes de procesar
  var SEG = 320;           // entrada del modelo de recorte
  var KCOL = 14;           // colores de la paleta

  var panel = null, lona = null, estado = null, aviso = null, tabsEl = null,
      ctlEl = null, salida = null, rango = null, rangoVal = null, boton = null;
  var ort = null, sesion = null, cargando = null;
  var ultimo = null;       // ultimo recorte, para rehacer con otro tamano
  var cuadricula = 40, rejillaManual = false;

  function decir(t, malo) {
    if (!estado) return;
    estado.textContent = t || '';
    estado.className = malo ? 'mal' : '';
  }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function $(id) { return document.getElementById(id); }

  /* ---------------- modelo de recorte ---------------- */
  function cargarModelo() {
    if (sesion) return Promise.resolve(sesion);
    if (cargando) return cargando;
    cargando = import(ORT_URL).then(function (mod) {
      ort = mod;
      ort.env.wasm.wasmPaths = ORT_BASE;
      ort.env.wasm.numThreads = 1;
      ort.env.logLevel = 'error';
      return ort.InferenceSession.create(MODELO, {
        executionProviders: ['wasm'], graphOptimizationLevel: 'all'
      });
    }).then(function (s) {
      sesion = s;
      return s;
    }).catch(function (e) {
      cargando = null;
      throw e;
    });
    return cargando;
  }

  /* ---------------- utilidades de imagen ---------------- */
  function aTensor(lona, S) {
    var c = mk(S, S), x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(lona, 0, 0, S, S);
    var d = x.getImageData(0, 0, S, S).data;
    var out = new Float32Array(3 * S * S);
    var me = [0.485, 0.456, 0.406], sd = [0.229, 0.224, 0.225];
    for (var i = 0; i < S * S; i++) {
      out[i] = (d[i * 4] / 255 - me[0]) / sd[0];
      out[S * S + i] = (d[i * 4 + 1] / 255 - me[1]) / sd[1];
      out[2 * S * S + i] = (d[i * 4 + 2] / 255 - me[2]) / sd[2];
    }
    return new ort.Tensor('float32', out, [1, 3, S, S]);
  }

  function kmeans(colores, k, vueltas) {
    k = Math.min(k, colores.length);
    vueltas = vueltas || 10;
    var orden = colores.slice().sort(function (a, b) {
      return (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]);
    });
    var cent = [], i, c;
    for (i = 0; i < k; i++) cent.push(orden[Math.floor((i + 0.5) * orden.length / k)].slice());
    var asigna = new Int32Array(colores.length);
    for (var v = 0; v < vueltas; v++) {
      for (i = 0; i < colores.length; i++) {
        var mejor = 0, md = Infinity;
        for (c = 0; c < k; c++) {
          var dx = colores[i][0] - cent[c][0], dy = colores[i][1] - cent[c][1], dz = colores[i][2] - cent[c][2];
          var d = dx * dx + dy * dy + dz * dz;
          if (d < md) { md = d; mejor = c; }
        }
        asigna[i] = mejor;
      }
      var suma = [];
      for (c = 0; c < k; c++) suma.push([0, 0, 0, 0]);
      for (i = 0; i < colores.length; i++) {
        var a = asigna[i];
        suma[a][0] += colores[i][0]; suma[a][1] += colores[i][1]; suma[a][2] += colores[i][2]; suma[a][3]++;
      }
      for (c = 0; c < k; c++) {
        if (suma[c][3]) cent[c] = [suma[c][0] / suma[c][3], suma[c][1] / suma[c][3], suma[c][2] / suma[c][3]];
      }
    }
    return { cent: cent, asigna: asigna };
  }

  /* islas del recorte: sirve para quedarse con la figura mas grande */
  function islas(mask, W, H) {
    var etiqueta = new Int32Array(W * H), pila = new Int32Array(W * H), lista = [], i;
    for (i = 0; i < W * H; i++) etiqueta[i] = -1;
    for (i = 0; i < W * H; i++) {
      if (!mask[i] || etiqueta[i] !== -1) continue;
      var id = lista.length, sp = 0, area = 0;
      var minX = W, minY = H, maxX = -1, maxY = -1;
      pila[sp++] = i; etiqueta[i] = id;
      while (sp) {
        var p = pila[--sp]; area++;
        var x = p % W, y = (p / W) | 0;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        var q;
        if (x > 0) { q = p - 1; if (mask[q] && etiqueta[q] === -1) { etiqueta[q] = id; pila[sp++] = q; } }
        if (x < W - 1) { q = p + 1; if (mask[q] && etiqueta[q] === -1) { etiqueta[q] = id; pila[sp++] = q; } }
        if (y > 0) { q = p - W; if (mask[q] && etiqueta[q] === -1) { etiqueta[q] = id; pila[sp++] = q; } }
        if (y < H - 1) { q = p + W; if (mask[q] && etiqueta[q] === -1) { etiqueta[q] = id; pila[sp++] = q; } }
      }
      lista.push({ id: id, area: area, minX: minX, minY: minY, maxX: maxX, maxY: maxY });
    }
    return { etiqueta: etiqueta, lista: lista };
  }

  /* ---------------- recorte: foto -> figura sola ---------------- */
  function recortar(img, W, H) {
    return cargarModelo().then(function (s) {
      var base = mk(W, H);
      base.getContext('2d').drawImage(img, 0, 0, W, H);
      var entrada = aTensor(base, SEG);
      var alimentar = {};
      alimentar[s.inputNames[0]] = entrada;
      return s.run(alimentar).then(function (salida) {
        var o = salida[s.outputNames[0]];
        var bruto = o.data;
        var mw = o.dims[o.dims.length - 1], mh = o.dims[o.dims.length - 2];
        var mn = Infinity, mx = -Infinity, i;
        for (i = 0; i < bruto.length; i++) {
          if (bruto[i] < mn) mn = bruto[i];
          if (bruto[i] > mx) mx = bruto[i];
        }
        var chico = mk(mw, mh), cx = chico.getContext('2d');
        var im = cx.createImageData(mw, mh);
        for (i = 0; i < mw * mh; i++) {
          var v = Math.max(0, Math.min(255, Math.round((bruto[i] - mn) / Math.max(1e-6, mx - mn) * 255)));
          im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v;
          im.data[i * 4 + 3] = 255;
        }
        cx.putImageData(im, 0, 0);

        var lonaM = mk(W, H), mx2 = lonaM.getContext('2d');
        mx2.imageSmoothingQuality = 'high';
        mx2.drawImage(chico, 0, 0, W, H);
        var md = mx2.getImageData(0, 0, W, H).data;

        var recorte = mk(W, H), rx = recorte.getContext('2d');
        rx.drawImage(base, 0, 0);
        var id = rx.getImageData(0, 0, W, H);
        var mask = new Uint8Array(W * H);
        var minX = W, minY = H, maxX = -1, maxY = -1;
        for (var y = 0; y < H; y++) {
          for (var x = 0; x < W; x++) {
            var p = y * W + x;
            if (md[p * 4] > 128) {
              mask[p] = 1;
              if (x < minX) minX = x; if (x > maxX) maxX = x;
              if (y < minY) minY = y; if (y > maxY) maxY = y;
            } else {
              id.data[p * 4 + 3] = 0;
            }
          }
        }
        rx.putImageData(id, 0, 0);
        if (maxX < 0) throw new Error('No encontré una figura en la foto. Prueba con el objeto más centrado o con más contraste.');

        /* varias islas: me quedo con la mas grande y aviso */
        var nota = '';
        var r = islas(mask, W, H);
        if (r.lista.length > 1) {
          r.lista.sort(function (a, b) { return b.area - a.area; });
          var queda = r.lista[0];
          for (var k = 0; k < W * H; k++) {
            if (mask[k] && r.etiqueta[k] !== queda.id) { mask[k] = 0; id.data[k * 4 + 3] = 0; }
          }
          rx.putImageData(id, 0, 0);
          minX = queda.minX; minY = queda.minY; maxX = queda.maxX; maxY = queda.maxY;
          var otras = 0;
          for (var j = 1; j < r.lista.length; j++) if (r.lista[j].area > queda.area * 0.10) otras++;
          if (otras) nota = 'Esta foto tiene varias figuras. Tomé la más grande. Para que salga limpia, recorta la foto y deja una sola.';
        }
        if (!nota && (maxX - minX + 1) > 2.2 * (maxY - minY + 1)) {
          nota = 'Parece una foto con varias figuras en fila. Así sale todo junto y aplastado. Usa una foto con una sola figura.';
        }

        return { lona: recorte, datos: id, mask: mask, minX: minX, minY: minY, maxX: maxX, maxY: maxY, W: W, H: H, aviso: nota };
      });
    });
  }

  /* ---------------- bloques: rejilla + colores ---------------- */

  /* tamano del bloque de la foto: autocorrelacion del borde de los bloques */
  function medirBloque(c) {
    var W = c.W, H = c.H, id = c.datos, mask = c.mask;
    var minX = c.minX, minY = c.minY, maxX = c.maxX, maxY = c.maxY;
    var bw = maxX - minX + 1;
    var e = new Float32Array(W), x, y;
    for (x = minX + 1; x <= maxX; x++) {
      var suma = 0, n = 0;
      for (y = minY; y <= maxY; y += 2) {
        var i = y * W + x;
        if (!mask[i] || !mask[i - 1]) continue;
        suma += Math.abs(id.data[i * 4] - id.data[(i - 1) * 4]) +
                Math.abs(id.data[i * 4 + 1] - id.data[(i - 1) * 4 + 1]);
        n++;
      }
      e[x] = n ? suma / n : 0;
    }
    var mejor = 0, mejorL = 0, L;
    var tope = Math.min(40, Math.round(bw / 3));
    for (L = 7; L <= tope; L++) {
      var sc = 0, nn = 0;
      for (x = minX + L; x <= maxX; x++) { sc += e[x] * e[x - L]; nn++; }
      sc = nn ? sc / nn : 0;
      if (sc > mejor) { mejor = sc; mejorL = L; }
    }
    return mejorL;
  }

  function armarVoxeles(c, GRID) {
    var W = c.W, H = c.H, id = c.datos, mask = c.mask;
    var bw = c.maxX - c.minX + 1, bh = c.maxY - c.minY + 1;
    var cols = bw >= bh ? GRID : Math.max(4, Math.round(GRID * bw / bh));
    var rows = bh >= bw ? GRID : Math.max(4, Math.round(GRID * bh / bw));
    var cw = bw / cols, ch = bh / rows;
    var celdas = [], r, cc;
    for (r = 0; r < rows; r++) {
      for (cc = 0; cc < cols; cc++) {
        var x0 = c.minX + cc * cw, y0 = c.minY + r * ch;
        var sr = 0, sg = 0, sb = 0, n = 0, tot = 0;
        for (var y = Math.floor(y0); y < Math.min(H, Math.ceil(y0 + ch)); y++) {
          for (var x = Math.floor(x0); x < Math.min(W, Math.ceil(x0 + cw)); x++) {
            tot++;
            var p = y * W + x;
            if (!mask[p]) continue;
            sr += id.data[p * 4]; sg += id.data[p * 4 + 1]; sb += id.data[p * 4 + 2]; n++;
          }
        }
        if (!n || n / Math.max(1, tot) < 0.35) continue;
        celdas.push({ c: cc, r: r, color: [sr / n, sg / n, sb / n] });
      }
    }
    /* color dominante por celda: gana el color que mas aparece, sin promediar distintos */
    var porCelda = new Int32Array(cols * rows).fill(-1), i3;
    celdas.forEach(function (celda, i) { porCelda[celda.r * cols + celda.c] = i; });
    var votos = celdas.map(function () { return new Map(); });
    for (var rv = 0; rv < rows; rv++) {
      for (var cv = 0; cv < cols; cv++) {
        var iv = porCelda[rv * cols + cv];
        if (iv < 0) continue;
        var mapa = votos[iv];
        var xa = Math.floor(c.minX + cv * cw), xb = Math.min(W, Math.floor(c.minX + (cv + 1) * cw));
        var ya = Math.floor(c.minY + rv * ch), yb = Math.min(H, Math.floor(c.minY + (rv + 1) * ch));
        for (var yy = ya; yy < yb; yy++) {
          for (var xx = xa; xx < xb; xx++) {
            var pp = yy * W + xx;
            if (!mask[pp]) continue;
            var RR = id.data[pp * 4], GG = id.data[pp * 4 + 1], BB = id.data[pp * 4 + 2];
            var kk = ((RR >> 4) << 8) | ((GG >> 4) << 4) | (BB >> 4);
            var vv = mapa.get(kk);
            if (!vv) { vv = { n: 0, r: 0, g: 0, b: 0 }; mapa.set(kk, vv); }
            vv.n++; vv.r += RR; vv.g += GG; vv.b += BB;
          }
        }
      }
    }
    celdas.forEach(function (celda, i) {
      var mejor = null;
      votos[i].forEach(function (v) { if (!mejor || v.n > mejor.n) mejor = v; });
      celda.q = mejor
        ? [Math.round(mejor.r / mejor.n), Math.round(mejor.g / mejor.n), Math.round(mejor.b / mejor.n)]
        : [Math.round(celda.color[0]), Math.round(celda.color[1]), Math.round(celda.color[2])];
    });

    /* volumen medido de la silueta: cabeza, cuerpo y piernas con su propio fondo.
       Asi al girar la figura sigue teniendo cuerpo y no se vuelve una lamina. */
    var ocup = new Uint8Array(cols * rows), k1;
    celdas.forEach(function (celda) { ocup[celda.r * cols + celda.c] = 1; });
    var filas = [], rr2, cc2;
    for (rr2 = 0; rr2 < rows; rr2++) {
      var x0 = 1e9, x1 = -1, tramos = 0, dentro = false;
      for (cc2 = 0; cc2 < cols; cc2++) {
        if (ocup[rr2 * cols + cc2]) {
          if (cc2 < x0) x0 = cc2;
          if (cc2 > x1) x1 = cc2;
          if (!dentro) { tramos++; dentro = true; }
        } else dentro = false;
      }
      filas.push({ x0: x0 === 1e9 ? null : x0, x1: x1 < 0 ? null : x1,
                   w: x1 >= x0 ? x1 - x0 + 1 : 0, tramos: tramos });
    }
    var cuello = Math.round(rows * 0.30), mejor = -1, rn;
    for (rn = Math.round(rows * 0.12); rn <= Math.round(rows * 0.48); rn++) {
      var wa = filas[rn - 1] ? filas[rn - 1].w : 0, wb = filas[rn] ? filas[rn].w : 0;
      if (wa - wb > mejor) { mejor = wa - wb; cuello = rn; }
    }
    var cadera = Math.round(rows * 0.72);
    for (rn = Math.round(rows * 0.55); rn < Math.round(rows * 0.95); rn++) {
      if (filas[rn] && filas[rn].tramos >= 2) { cadera = rn; break; }
    }
    if (cadera <= cuello + 2) cadera = Math.min(rows - 2, cuello + Math.round(rows * 0.35));

    function bandaDe(r) { return r < cuello ? 0 : (r < cadera ? 1 : 2); }
    var bandas = [
      { r0: 0, r1: cuello, f: 0.92 },
      { r0: cuello, r1: cadera, f: 0.58 },
      { r0: cadera, r1: rows, f: 0.62 }
    ];
    bandas.forEach(function (b, bi) {
      var wmax = 0, cr = 0, cg = 0, cb = 0, n = 0;
      celdas.forEach(function (celda) {
        if (bandaDe(celda.r) !== bi) return;
        var f2 = filas[celda.r];
        if (f2 && f2.w > wmax) wmax = f2.w;
        cr += celda.q[0]; cg += celda.q[1]; cb += celda.q[2]; n++;
      });
      b.d = Math.max(3, Math.min(28, Math.round((wmax || cols) * b.f)));
      b.color = n ? [Math.round(cr / n), Math.round(cg / n), Math.round(cb / n)] : [130, 130, 130];
    });

    var voxeles = [];
    celdas.forEach(function (celda) {
      var bi = bandaDe(celda.r), b = bandas[bi];
      var d = b.d, z0 = -Math.floor(d / 2), z1 = z0 + d - 1, zz;
      var piernas = bi === 2;
      for (zz = z0; zz <= z1; zz++) {
        if (piernas && d >= 6 && Math.abs(zz) < 1) continue;
        voxeles.push({ x: celda.c, y: rows - 1 - celda.r, z: zz,
                       color: (zz === z1) ? celda.q : b.color });
      }
    });
    return { voxeles: voxeles, cols: cols, rows: rows };
  }

  /* ---------------- dibujo 3D (con el THREE del juego) ---------------- */
  var R3 = { ren: null, esc: null, cam: null, malla: null, base: null, luz: null,
             yaw: 34, pitch: 24, W: 1, H: 1, D: 1 };

  function montarR3() {
    var T = window.THREE;
    if (R3.ren) return true;
    if (!T || !T.WebGLRenderer) return false;
    try {
      R3.ren = new T.WebGLRenderer({ canvas: lona, antialias: false, preserveDrawingBuffer: true, alpha: false });
    } catch (e) {
      R3.ren = null;
      return false;
    }
    R3.ren.setClearColor(0xf2f2f2, 1);
    R3.esc = new T.Scene();
    R3.base = new T.MeshBasicMaterial({ color: 0xffffff });
    R3.luz = new T.MeshLambertMaterial({ color: 0xffffff });
    R3.esc.add(new T.HemisphereLight(0xffffff, 0x999999, 2.4));
    var d1 = new T.DirectionalLight(0xffffff, 1.6); d1.position.set(-1, 2, 3); R3.esc.add(d1);
    var d2 = new T.DirectionalLight(0xffffff, 0.8); d2.position.set(2, 1, -3); R3.esc.add(d2);
    return true;
  }

  function hacerMalla(vox, cols, rows) {
    var T = window.THREE;
    if (!montarR3()) return false;
    if (R3.malla) { R3.esc.remove(R3.malla); R3.malla.geometry.dispose(); R3.malla = null; }
    var geo = new T.BoxGeometry(1, 1, 1);
    R3.malla = new T.InstancedMesh(geo, R3.base, vox.length);
    var mu = new T.Object3D(), col = new T.Color();
    var maxZ = -1e9, minZ = 1e9, i;
    for (i = 0; i < vox.length; i++) {
      if (vox[i].z > maxZ) maxZ = vox[i].z;
      if (vox[i].z < minZ) minZ = vox[i].z;
    }
    var zc = (maxZ + minZ) / 2;
    for (i = 0; i < vox.length; i++) {
      var v = vox[i];
      mu.position.set(v.x - cols / 2 + 0.5, v.y - rows / 2 + 0.5, v.z - zc + 0.5);
      mu.updateMatrix();
      R3.malla.setMatrixAt(i, mu.matrix);
      col.setRGB(v.color[0] / 255, v.color[1] / 255, v.color[2] / 255);
      R3.malla.setColorAt(i, col);
    }
    R3.malla.instanceMatrix.needsUpdate = true;
    if (R3.malla.instanceColor) R3.malla.instanceColor.needsUpdate = true;
    R3.esc.add(R3.malla);
    R3.W = cols; R3.H = rows; R3.D = maxZ - minZ + 1;
    return true;
  }

  function medioAlto(aspecto) {
    var alto = Math.sqrt(R3.H * R3.H + R3.D * R3.D) / 2;
    var ancho = Math.sqrt(R3.W * R3.W + R3.D * R3.D) / 2;
    return Math.max(alto, ancho / aspecto) * 1.06;
  }

  function dibujar() {
    if (!R3.ren || !R3.malla) return;
    var T = window.THREE;
    var w = lona.clientWidth || 320;
    var h = Math.round(w * 760 / 660);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (lona.width !== Math.round(w * dpr) || lona.height !== Math.round(h * dpr)) {
      R3.ren.setPixelRatio(dpr);
      R3.ren.setSize(w, h, false);
    }
    var aspecto = w / h;
    var mitad = medioAlto(aspecto);
    R3.cam = new T.OrthographicCamera(-mitad * aspecto, mitad * aspecto, mitad, -mitad, 0.1, 2000);
    var R = Math.max(R3.W, R3.H, R3.D) * 3 + 30;
    var yr = R3.yaw * Math.PI / 180, pr = R3.pitch * Math.PI / 180;
    R3.cam.position.set(R * Math.sin(yr) * Math.cos(pr), R * Math.sin(pr), R * Math.cos(yr) * Math.cos(pr));
    R3.cam.lookAt(new T.Vector3(0, 0, 0));
    /* sin luces: los colores de la foto tienen que salir exactos, las luces del juego los lavan */
    R3.malla.material = R3.base;
    R3.ren.render(R3.esc, R3.cam);
  }

  function instantanea() {
    var T = window.THREE;
    if (!R3.ren || !R3.malla) return null;
    var w = 1320, h = 1520;
    var previo = R3.ren.getSize();
    R3.ren.setPixelRatio(1);
    R3.ren.setSize(w, h, false);
    var aspecto = w / h, mitad = medioAlto(aspecto);
    R3.cam.left = -mitad * aspecto; R3.cam.right = mitad * aspecto;
    R3.cam.top = mitad; R3.cam.bottom = -mitad;
    R3.cam.updateProjectionMatrix();
    R3.ren.render(R3.esc, R3.cam);
    var c = mk(w, h);
    c.getContext('2d').drawImage(R3.ren.domElement, 0, 0);
    R3.ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    R3.ren.setSize(previo.x, previo.y, false);
    dibujar();
    return c;
  }

  /* ---------------- el panel ---------------- */
  var CSS = '' +
    '#sfbPanel{position:fixed;inset:0;z-index:2147483647;background:#0f1115;color:#eee;display:none;' +
    'overflow-y:auto;-webkit-overflow-scrolling:touch;padding:calc(12px + env(safe-area-inset-top)) 14px calc(20px + env(safe-area-inset-bottom));' +
    'font:16px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;visibility:visible !important;opacity:1 !important}' +
    '#sfbPanel.on{display:block}' +
    '#sfbPanel *{box-sizing:border-box}' +
    '#sfbPanel h4{margin:0;font-size:15px;letter-spacing:.5px;color:#8fe3a8}' +
    '#sfbCabeza{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}' +
    '#sfbCerrar{border:0;background:#232830;color:#ddd;font:700 16px system-ui;width:38px;height:38px;border-radius:12px}' +
    '#sfbSub{color:#9aa3ad;font-size:13px;margin:0 0 12px}' +
    '#sfbPick,#sfbAgain,#sfbSave{display:block;width:100%;padding:15px;border:0;border-radius:14px;' +
    'font:700 16px system-ui;text-align:center}' +
    '#sfbPick{background:#2ecc71;color:#06210f}' +
    '#sfbAgain,#sfbSave{background:#232830;color:#ddd;font-size:15px;padding:13px}' +
    '#sfbPick:disabled{opacity:.5}' +
    '#sfbStatus{color:#9aa3ad;font-size:13px;min-height:20px;margin:10px 2px 0}' +
    '#sfbStatus.mal{color:#ff8b8b}' +
    '#sfbStage{display:none;margin-top:10px;border-radius:16px;overflow:hidden;background:#f2f2f2}' +
    '#sfbStage.on{display:block}' +
    '#sfbView{display:block;width:100%;height:auto;touch-action:none}' +
    '#sfbWarn{display:none;margin-top:10px;padding:11px 13px;border-radius:12px;background:#3a2f12;' +
    'color:#ffd479;font-size:13px;border:1px solid #5a4a1c}' +
    '#sfbWarn.on{display:block}' +
    '#sfbDrag{display:none;text-align:center;color:#79818b;font-size:12px;margin-top:6px}' +
    '#sfbDrag.on{display:block}' +
    '#sfbTabs{display:none;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}' +
    '#sfbTabs.on{display:grid}' +
    '#sfbTabs button{padding:9px 0;border:0;border-radius:10px;background:#232830;color:#b9c0c8;font:600 13px system-ui}' +
    '#sfbTabs button.on{background:#3a424e;color:#fff}' +
    '#sfbCtl{display:none;align-items:center;gap:10px;margin-top:14px;color:#9aa3ad;font-size:13px}' +
    '#sfbCtl.on{display:flex}' +
    '#sfbCtl input{flex:1;accent-color:#2ecc71}' +
    '#sfbOut{display:none;gap:8px;margin-top:12px}' +
    '#sfbOut.on{display:flex}' +
    '#sfbOut>*{flex:1}';

  function montarPanel() {
    if (panel) return panel;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    panel = document.createElement('div');
    panel.id = 'sfbPanel';
    panel.innerHTML =
      '<div id="sfbCabeza"><h4>FOTO A FIGURA DE BLOQUES</h4>' +
      '<button id="sfbCerrar" aria-label="Cerrar">\u2715</button></div>' +
      '<p id="sfbSub">Elige una foto. Se recorta sola y sale en bloques con los colores de la foto. Funciona con criaturas, animales u objetos, no solo personas.</p>' +
      '<button id="sfbPick">ELEGIR FOTO</button>' +
      '<input type="file" id="sfbFile" accept="image/*" style="display:none">' +
      '<div id="sfbStatus"></div>' +
      '<div id="sfbStage"><canvas id="sfbView"></canvas></div>' +
      '<div id="sfbWarn"></div>' +
      '<div id="sfbDrag">Arrastra sobre la figura para girarla</div>' +
      '<div id="sfbTabs">' +
        '<button data-v="iso" class="on">3/4</button>' +
        '<button data-v="front">Frente</button>' +
        '<button data-v="side">Lado</button>' +
        '<button data-v="back">Espalda</button>' +
      '</div>' +
      '<div id="sfbCtl"><span>Bloques</span><input type="range" id="sfbRango" min="20" max="56" step="2" value="40"><span id="sfbRangoVal">40</span></div>' +
      '<div id="sfbOut"><button id="sfbSave">GUARDAR PNG</button><button id="sfbAgain">OTRA FOTO</button></div>';
    document.body.appendChild(panel);

    lona = $('sfbView'); estado = $('sfbStatus'); aviso = $('sfbWarn');
    tabsEl = $('sfbTabs'); ctlEl = $('sfbCtl'); salida = $('sfbOut');
    rango = $('sfbRango'); rangoVal = $('sfbRangoVal');
    return panel;
  }

  /* ---------------- flujo: foto -> figura ---------------- */
  function pintar(c, grid) {
    cuadricula = grid;
    var v = armarVoxeles(c, grid);
    if (!hacerMalla(v.voxeles, v.cols, v.rows)) {
      decir('No pude dibujar en 3D en este navegador.', true);
      return;
    }
    $('sfbStage').classList.add('on');
    $('sfbTabs').classList.add('on');
    $('sfbDrag').classList.add('on');
    $('sfbCtl').classList.add('on');
    $('sfbOut').classList.add('on');
    $('sfbRangoVal').textContent = String(grid);
    var w = $('sfbWarn');
    if (c.aviso) { w.textContent = c.aviso; w.classList.add('on'); } else { w.classList.remove('on'); }
    ver('iso');
  }

  var ANGULOS = { iso: [34, 24], front: [0, 0], side: [90, 0], back: [180, 0] };
  var vista = 'iso';
  function ver(nombre) {
    vista = nombre;
    var a = ANGULOS[nombre] || ANGULOS.iso;
    R3.yaw = a[0]; R3.pitch = a[1];
    var bs = tabsEl.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) bs[i].className = (bs[i].getAttribute('data-v') === nombre) ? 'on' : '';
    dibujar();
  }

  function procesar(archivo) {
    if (!archivo) return;
    $('sfbStage').classList.remove('on');
    $('sfbTabs').classList.remove('on');
    $('sfbDrag').classList.remove('on');
    $('sfbCtl').classList.remove('on');
    $('sfbOut').classList.remove('on');
    aviso.classList.remove('on');
    decir('Leyendo la foto…');

    var leer = window.createImageBitmap
      ? createImageBitmap(archivo)
      : new Promise(function (res, rej) {
          var im = new Image();
          im.onload = function () { res(im); };
          im.onerror = rej;
          im.src = URL.createObjectURL(archivo);
        });

    leer.then(function (bmp) {
      var ancho = bmp.width, alto = bmp.height;
      var esc = Math.min(1, MAXSIDE / Math.max(ancho, alto));
      var W = Math.max(32, Math.round(ancho * esc)), H = Math.max(32, Math.round(alto * esc));
      var base = mk(W, H);
      base.getContext('2d').drawImage(bmp, 0, 0, W, H);
      if (bmp.close) bmp.close();
      decir('Recortando la figura…');
      return recortar(base, W, H);
    }).then(function (c) {
      ultimo = c;
      decir('Armando los bloques…');
      return new Promise(function (res) { setTimeout(function () { res(c); }, 16); });
    }).then(function (c) {
      if (!rejillaManual) {
        var Lb = medirBloque(c);
        if (Lb >= 6) {
          var bh2 = c.maxY - c.minY + 1;
          var g2 = Math.max(28, Math.min(40, Math.round(bh2 / Lb / 2) * 2));
          cuadricula = g2;
          if (rango) { rango.value = String(g2); }
          if (rangoVal) { rangoVal.textContent = String(g2); }
        }
      }
      pintar(c, cuadricula);
      decir('');
    }).catch(function (e) {
      var m = (e && e.message) ? e.message : String(e);
      if (/modelo|fetch|import|network|Failed/i.test(m)) {
        decir('No pude cargar el modelo de recorte. Revisa la conexión a internet y prueba de nuevo.', true);
      } else {
        decir(m, true);
      }
    });
  }

  /* ---------------- girar con el dedo ---------------- */
  var arrastrando = false, ax = 0, ay = 0;
  function engancharGiro() {
    if (!lona || lona.__giro) return;
    lona.__giro = 1;
    lona.addEventListener('pointerdown', function (e) {
      arrastrando = true; ax = e.clientX; ay = e.clientY;
      try { lona.setPointerCapture(e.pointerId); } catch (x) {}
    });
    lona.addEventListener('pointermove', function (e) {
      if (!arrastrando) return;
      var dx = e.clientX - ax, dy = e.clientY - ay;
      ax = e.clientX; ay = e.clientY;
      R3.yaw -= dx * 0.7;
      R3.pitch = Math.max(-70, Math.min(70, R3.pitch + dy * 0.5));
      var bs = tabsEl.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) bs[i].className = '';
      dibujar();
    });
    lona.addEventListener('pointerup', function () { arrastrando = false; });
    lona.addEventListener('pointercancel', function () { arrastrando = false; });
    window.addEventListener('resize', function () { if (panel && panel.classList.contains('on')) dibujar(); });
  }

  /* ---------------- abrir / cerrar ---------------- */
  function abrir() {
    montarPanel();
    engancharGiro();
    panel.classList.add('on');
    /* el juego esconde con visibility:hidden todo lo que no sea su lobby: lo forzamos en linea */
    try {
      panel.style.setProperty('visibility', 'visible', 'important');
      panel.style.setProperty('display', 'block', 'important');
      panel.style.setProperty('opacity', '1', 'important');
      panel.style.setProperty('z-index', '2147483647', 'important');
    } catch (e) {}
    try { panel.scrollTop = 0; } catch (e) {}
    if (!sesion) {
      decir('Cargando el recorte (4,5 MB la primera vez)…');
      cargarModelo().then(function () {
        if (!ultimo) decir('Listo. Elige una foto.');
      }).catch(function (e) {
        decir('No pude cargar el modelo de recorte. Revisa la conexión a internet y vuelve a intentar.', true);
      });
    } else if (!ultimo) {
      decir('Listo. Elige una foto.');
    }
    setTimeout(function () { if (ultimo) pintar(ultimo, cuadricula); }, 60);
  }
  function cerrar() {
    if (!panel) return;
    arrastrando = false;
    panel.classList.remove('on');
    /* al abrir forzamos estilos en linea con !important: hay que sacarlos o el
       panel no se va nunca */
    try {
      panel.style.removeProperty('display');
      panel.style.removeProperty('visibility');
      panel.style.removeProperty('opacity');
      panel.style.removeProperty('z-index');
    } catch (e) {}
  }
  window.__seccionFotoBloquesAbrir = abrir;
  window.__seccionFotoBloquesCerrar = cerrar;

  /* ---------------- boton en el menu ---------------- */
  function crearBoton() {
    if (boton && document.body.contains(boton)) return boton;
    var sp = document.getElementById('spPanel');
    if (!sp) return null;
    var ref = sp.querySelector('#spPielFoto');
    boton = document.createElement('button');
    boton.type = 'button';
    boton.id = 'sfbAbrir';
    boton.className = ref ? ref.className : 'tap';
    boton.textContent = 'Figura de una foto';
    boton.style.marginLeft = '6px';
    boton.addEventListener('click', function (ev) {
      try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
      abrir();
    });
    if (ref && ref.parentNode) ref.parentNode.insertBefore(boton, ref.nextSibling);
    else sp.appendChild(boton);
    return boton;
  }

  /* el panel de PERSONAJES se arma cuando el jugador lo abre: se espera a que exista */
  function vigilarPanel() {
    if (typeof MutationObserver === 'undefined') {
      setInterval(crearBoton, 800);
      return;
    }
    var obs = new MutationObserver(function () { crearBoton(); });
    obs.observe(document.body, { childList: true, subtree: true });
    crearBoton();
  }


  vigilarPanel();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', vigilarPanel);
  } else {
    setTimeout(vigilarPanel, 300);
  }
  setTimeout(vigilarPanel, 1200);
  setTimeout(vigilarPanel, 3000);

  /* ---------------- eventos del panel ---------------- */
  function engancharPanel() {
    $('sfbPick').addEventListener('click', function () { $('sfbFile').click(); });
    $('sfbAgain').addEventListener('click', function () { $('sfbFile').click(); });
    $('sfbCerrar').addEventListener('click', cerrar);
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && panel && panel.classList.contains('on')) {
        cerrar();
      }
    });
    $('sfbFile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) procesar(f);
      e.target.value = '';
    });
    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (b && b.getAttribute('data-v')) ver(b.getAttribute('data-v'));
    });
    var temporizador = null;
    rango.addEventListener('input', function () {
      rejillaManual = true;
      rangoVal.textContent = rango.value;
      if (!ultimo) return;
      clearTimeout(temporizador);
      temporizador = setTimeout(function () {
        decir('Armando los bloques…');
        setTimeout(function () { pintar(ultimo, parseInt(rango.value, 10)); decir(''); }, 16);
      }, 160);
    });
    $('sfbSave').addEventListener('click', function () {
      var c = instantanea();
      if (!c) return;
      var a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = 'figura-bloques.png';
      a.click();
    });
  }

  /* el panel se arma una sola vez, cuando hace falta */
  var montarUnaVez = montarPanel;
  montarPanel = function () {
    var p = montarUnaVez();
    if (!p.__listo) { p.__listo = 1; engancharPanel(); }
    return p;
  };
})();
