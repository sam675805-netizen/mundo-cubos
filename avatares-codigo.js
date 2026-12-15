/* Mundo Cubos - avatares dibujados por CODIGO (sin archivos ni binarios).
   Sam, 13 dic: dos personajes femeninos.
     sami   -> bloques de color liso (el diseno que ya aprobo)
     rubia  -> el de la referencia: pelo rubio con mechones, ojos ambar,
               sudadera verde con capucha puesta y capa. Sin TNT, brazos abajo.
   Los dos se arman con los MISMOS nombres de hueso que los modelos de la
   biblioteca (Hips, Spine, Neck, Head, LeftArm, LeftForeArm, LeftHand,
   RightArm, RightForeArm, RightHand, LeftUpLeg, LeftLeg, LeftFoot,
   RightUpLeg, RightLeg, RightFoot), asi que la pose del lobby, la caminata
   del mundo y los emotes los mueven con el mismo codigo que a los demas.
   Se usan desde personaje.js cuando el campo modelo empieza con 'codigo:'.
*/
(function () {
  var U = 0.05625;                    /* 1 unidad Minecraft = 5.625 cm */

  /* anclas de los huesos, en unidades del modelo (pies en y = 0) */
  var ANCLA = {
    Hips: [0, 12, 0], Spine: [0, 12, 0], Neck: [0, 24, 0], Head: [0, 24, 0],
    LeftArm: [4.5, 23.5, 0], LeftForeArm: [4.5, 16, 0], LeftHand: [4.5, 13, 0],
    RightArm: [-4.5, 23.5, 0], RightForeArm: [-4.5, 16, 0], RightHand: [-4.5, 13, 0],
    LeftUpLeg: [2.05, 12, 0], LeftLeg: [2.05, 6, 0], LeftFoot: [2.05, 2, 0],
    RightUpLeg: [-2.05, 12, 0], RightLeg: [-2.05, 6, 0], RightFoot: [-2.05, 2, 0]
  };
  var PADRE = {
    Hips: null, Spine: 'Hips', Neck: 'Spine', Head: 'Neck',
    LeftArm: 'Spine', LeftForeArm: 'LeftArm', LeftHand: 'LeftForeArm',
    RightArm: 'Spine', RightForeArm: 'RightArm', RightHand: 'RightForeArm',
    LeftUpLeg: 'Hips', LeftLeg: 'LeftUpLeg', LeftFoot: 'LeftLeg',
    RightUpLeg: 'Hips', RightLeg: 'RightUpLeg', RightFoot: 'RightLeg'
  };
  var ORDEN = ['Hips', 'Spine', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand',
    'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot',
    'RightUpLeg', 'RightLeg', 'RightFoot'];

  /* ---------------- herramientas de textura ---------------- */
  var seed = 11;
  function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
  function rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function clamp(v) { return Math.max(0, Math.min(255, v | 0)); }
  function col(c, d) { return 'rgb(' + clamp(c[0] + d) + ',' + clamp(c[1] + d) + ',' + clamp(c[2] + d) + ')'; }
  function tex(THREE, w, h, pintar) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    pintar(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    return t;
  }
  function lleno(x, x0, y0, x1, y1, c, n) {
    for (var i = Math.max(0, x0); i < Math.min(x1, x.canvas.width); i++)
      for (var j = Math.max(0, y0); j < Math.min(y1, x.canvas.height); j++) {
        x.fillStyle = col(c, (rnd() * 2 - 1) * (n || 8)); x.fillRect(i, j, 1, 1);
      }
  }
  function grad(x, x0, y0, x1, y1, cA, cB, n) {
    var hh = Math.max(1, y1 - y0);
    for (var j = y0; j < y1; j++) {
      var t = (j - y0) / hh;
      lleno(x, x0, j, x1, j + 1, [cA[0] + (cB[0] - cA[0]) * t, cA[1] + (cB[1] - cA[1]) * t, cA[2] + (cB[2] - cA[2]) * t], n || 6);
    }
  }
  function plano(c, n) { return function (x, w, h) { lleno(x, 0, 0, w, h, c, n); }; }

  /* ---------------- armado: huesos + piezas ---------------- */
  /* pieza = [hueso, ancho, alto, fondo, materiales, x, y, z]  (x,y,z en unidades del modelo) */
  function armar(THREE, nombre, piezas) {
    var g = new THREE.Group(); g.name = nombre;
    var B = {};
    for (var i = 0; i < ORDEN.length; i++) {
      var k = ORDEN[i], a = ANCLA[k], p = PADRE[k], pa = p ? ANCLA[p] : [0, 0, 0];
      var o = new THREE.Bone();
      o.name = k;
      o.position.set((a[0] - pa[0]) * U, (a[1] - pa[1]) * U, (a[2] - pa[2]) * U);
      (p ? B[p] : g).add(o);
      B[k] = o;
    }
    for (var j = 0; j < piezas.length; j++) {
      var q = piezas[j], an = ANCLA[q[0]];
      var m = new THREE.Mesh(new THREE.BoxGeometry(q[1] * U, q[2] * U, q[3] * U), q[4]);
      m.position.set((q[5] - an[0]) * U, (q[6] - an[1]) * U, (q[7] - an[2]) * U);
      B[q[0]].add(m);
    }
    g.userData.__codigo = nombre;
    return g;
  }
  function mats(THREE, t) { var m = new THREE.MeshBasicMaterial({ map: t }); return [m, m, m, m, m, m]; }
  function matU(THREE, t) { return mats(THREE, t); }

  /* ---------------- SAMI: bloques de color liso ---------------- */
  function sami(THREE) {
    var PIEL = '#e8b184', PELO = '#5b3a1e', CAMISA = '#1f9e8f', MANGA = '#157f74',
      FALDA = '#26364d', ZAPATO = '#2b2b2b', OJO = '#241a12';
    function m(c) { var mm = new THREE.MeshBasicMaterial({ color: new THREE.Color(c) }); return [mm, mm, mm, mm, mm, mm]; }
    var P = [];
    function c(hueso, w, h, d, c, x, y, z) { P.push([hueso, w, h, d, m(c), x, y, z]); }
    /* cabeza */
    c('Head', 8, 8, 8, PIEL, 0, 28, 0);
    c('Head', 1.4, 1.4, 0.2, OJO, -1.6, 29.2, 4.05);
    c('Head', 1.4, 1.4, 0.2, OJO, 1.6, 29.2, 4.05);
    c('Head', 1.5, 0.45, 0.2, '#b4544a', 0, 26.9, 4.05);
    /* pelo */
    c('Head', 8.6, 1.4, 8.6, PELO, 0, 32.1, 0);
    c('Head', 8.4, 2.0, 0.7, PELO, 0, 30.9, 4.3);
    c('Head', 8.4, 11.6, 1.3, PELO, 0, 25.6, -4.35);
    c('Head', 1.3, 9.0, 2.2, PELO, -4.45, 26.6, 1.0);
    c('Head', 1.3, 9.0, 2.2, PELO, 4.45, 26.6, 1.0);
    c('Head', 2.6, 7.0, 2.0, PELO, 0, 22.6, -5.2);
    c('Head', 1.6, 1.6, 1.6, '#7a4a26', 0, 26.6, -4.9);
    /* torso y falda */
    c('Spine', 7.2, 12, 4, CAMISA, 0, 18, 0);
    c('Spine', 7.6, 2.4, 4.2, FALDA, 0, 12.4, 0);
    c('Spine', 9.2, 3.2, 5.0, FALDA, 0, 10.6, 0);
    /* brazos */
    [-5.05, 5.05].forEach(function (x) {
      var lado = x < 0 ? 'Right' : 'Left';
      c(lado + 'Arm', 2.8, 6.4, 3.0, MANGA, x, 20.6, 0);
      c(lado + 'ForeArm', 2.6, 5.0, 2.8, PIEL, x, 14.9, 0);
    });
    /* piernas */
    [-2, 2].forEach(function (x) {
      var lado = x < 0 ? 'Right' : 'Left';
      c(lado + 'UpLeg', 3.4, 12.0, 3.6, PIEL, x, 6.0, 0);
      c(lado + 'Foot', 3.6, 1.2, 4.2, ZAPATO, x, 0.5, 0.3);
    });
    return armar(THREE, 'Sami', P);
  }

  /* ---------------- RUBIA: el de la referencia ---------------- */
  function rubia(THREE) {
    var S = 16;
    var PIEL = rgb('#e3ae80'), PIEL2 = rgb('#c9905f'), PIEL3 = rgb('#a9714a'), PIEL4 = rgb('#f2caa2');
    var PELO = rgb('#d9b257'), PELO2 = rgb('#b28d3c'), PELO3 = rgb('#8a6c2c'), PELO4 = rgb('#eed48a');
    var CAP = rgb('#428239'), CAP2 = rgb('#33672c'), CAP3 = rgb('#254c21');
    var CAPA = rgb('#35703a'), CAPA2 = rgb('#255228'), CAPA3 = rgb('#1b3d1f');
    var PANT = rgb('#2f333d'), PANT2 = rgb('#1f232a'), BOTA = rgb('#17191d'), SUELA = rgb('#3a3f47');
    var OJO = rgb('#e8a83a'), OJO2 = rgb('#8a5c10'), TINTA = rgb('#201404'), BLANCO = rgb('#f8f4ea'), LABIO = rgb('#c2706a');

    function mechon(x, x0, y0, x1, y1, base) {
      lleno(x, x0, y0, x1, y1, base, 10);
      for (var i = x0; i < x1; i += 3) {
        lleno(x, i, y0, i + 1, y1, base === PELO ? PELO2 : PELO3, 8);
        if (rnd() > 0.55) lleno(x, i + 1, y0, i + 2, y1, PELO4, 6);
        if (rnd() > 0.85) lleno(x, i + 2, y0, i + 3, y1, PELO3, 6);
      }
    }

    var cara = tex(THREE, 8 * S, 8 * S, function (x, w, h) {
      grad(x, 0, 0, w, h, PIEL, PIEL2, 5);
      grad(x, 0, 0, w, 1.9 * S, PIEL3, PIEL, 4);
      for (var i = 0; i < w; i++) {
        var largo = 1.7 * S + (Math.sin(i * 0.19) * 0.5 + 0.5) * 1.5 * S + rnd() * 0.55 * S;
        lleno(x, i, 0, i + 1, largo, PELO, 9);
        if (i % 4 === 0) lleno(x, i, 0, i + 1, largo + 0.7 * S, PELO3, 7);
        if (i % 7 === 0) lleno(x, i, 0, i + 1, largo - 0.4 * S, PELO4, 6);
      }
      mechon(x, 0, 0, 0.95 * S, 7.4 * S, PELO);
      mechon(x, 7.05 * S, 0, w, 7.4 * S, PELO);
      lleno(x, 1.35 * S, 3.0 * S, 3.25 * S, 3.3 * S, PELO3, 4);
      lleno(x, 4.75 * S, 3.0 * S, 6.65 * S, 3.3 * S, PELO3, 4);
      function ojo(x0) {
        lleno(x, x0, 3.45 * S, x0 + 1.95 * S, 4.75 * S, TINTA, 3);
        lleno(x, x0 + 0.2 * S, 3.62 * S, x0 + 1.75 * S, 4.58 * S, BLANCO, 3);
        lleno(x, x0 + 0.45 * S, 3.75 * S, x0 + 1.5 * S, 4.5 * S, OJO, 4);
        lleno(x, x0 + 0.75 * S, 3.85 * S, x0 + 1.25 * S, 4.42 * S, OJO2, 3);
        lleno(x, x0 + 0.85 * S, 3.95 * S, x0 + 1.15 * S, 4.25 * S, TINTA, 2);
        lleno(x, x0 + 0.5 * S, 3.75 * S, x0 + 0.75 * S, 3.98 * S, BLANCO, 2);
        lleno(x, x0 + 0.15 * S, 3.45 * S, x0 + 1.85 * S, 3.62 * S, TINTA, 2);
      }
      ojo(1.35 * S); ojo(4.7 * S);
      lleno(x, 3.6 * S, 4.95 * S, 4.4 * S, 5.45 * S, PIEL3, 5);
      lleno(x, 3.75 * S, 5.45 * S, 4.25 * S, 5.65 * S, PIEL2, 4);
      lleno(x, 3.25 * S, 6.05 * S, 4.75 * S, 6.32 * S, LABIO, 4);
      lleno(x, 3.4 * S, 6.32 * S, 4.6 * S, 6.5 * S, rgb('#8f4a45'), 3);
      lleno(x, 3.5 * S, 6.05 * S, 4.5 * S, 6.14 * S, PIEL4, 3);
      lleno(x, 0.95 * S, 5.15 * S, 2.2 * S, 5.85 * S, rgb('#e2a284'), 6);
      lleno(x, 5.8 * S, 5.15 * S, 7.05 * S, 5.85 * S, rgb('#e2a284'), 6);
      lleno(x, 2.6 * S, 7.3 * S, 5.4 * S, 8 * S, PIEL2, 5);
    });

    function perfil(dir) {
      return tex(THREE, 8 * S, 8 * S, function (x, w, h) {
        lleno(x, 0, 0, w, h, CAP, 8);
        var a = dir > 0 ? w - 3.8 * S : 0, b = dir > 0 ? w : 3.8 * S;
        grad(x, a, 1.0 * S, b, h, PIEL, PIEL2, 5);
        mechon(x, a, 0, b, 2.1 * S, PELO);
        lleno(x, dir > 0 ? w - 1.0 * S : 0, 4.7 * S, dir > 0 ? w : 1.0 * S, 5.5 * S, PIEL3, 5);
        var ex = dir > 0 ? w - 3.0 * S : 1.2 * S;
        lleno(x, ex, 3.4 * S, ex + 1.7 * S, 4.7 * S, TINTA, 3);
        lleno(x, ex + 0.2 * S, 3.58 * S, ex + 1.5 * S, 4.52 * S, BLANCO, 3);
        lleno(x, ex + 0.5 * S, 3.7 * S, ex + 1.3 * S, 4.45 * S, OJO, 4);
        lleno(x, ex + 0.75 * S, 3.85 * S, ex + 1.05 * S, 4.3 * S, OJO2, 3);
        lleno(x, ex + 0.5 * S, 6.1 * S, ex + 1.2 * S, 6.35 * S, LABIO, 4);
      });
    }

    var telaCap = tex(THREE, 8 * S, 8 * S, function (x, w, h) {
      grad(x, 0, 0, w, h, CAP, CAP2, 8);
      for (var i = 0; i < w; i += 5) lleno(x, i, 0, i + 2, h, CAP3, 6);
      for (var j = 0; j < h; j += 9) lleno(x, 0, j, w, j + 2, CAP3, 5);
    });
    var telaTop = tex(THREE, 8 * S, 8 * S, plano(CAP3, 8));
    var torso = tex(THREE, 8 * S, 12 * S, function (x, w, h) {
      grad(x, 0, 0, w, h, CAP, CAP2, 7);
      for (var i = 1.4 * S; i < w - 1.2 * S; i += 3.4 * S) lleno(x, i, 0, i + 1, h, CAP3, 4);
      lleno(x, 3.55 * S, 0, 3.85 * S, 3.6 * S, rgb('#ded7c4'), 5);
      lleno(x, 4.15 * S, 0, 4.45 * S, 3.6 * S, rgb('#ded7c4'), 5);
      lleno(x, 3.5 * S, 3.5 * S, 3.9 * S, 3.8 * S, rgb('#b9b19d'), 4);
      lleno(x, 4.1 * S, 3.5 * S, 4.5 * S, 3.8 * S, rgb('#b9b19d'), 4);
      lleno(x, 2.3 * S, 7.0 * S, 5.7 * S, 9.6 * S, CAP2, 5);
      lleno(x, 2.3 * S, 7.0 * S, 5.7 * S, 7.25 * S, CAP3, 4);
      lleno(x, 3.85 * S, 7.4 * S, 4.15 * S, 9.2 * S, CAP3, 4);
      grad(x, 0, 0, 1.0 * S, h, CAP3, CAP2, 5);
      grad(x, w - 1.0 * S, 0, w, h, CAP3, CAP2, 5);
      lleno(x, 0, 11.2 * S, w, h, CAP3, 6);
    });
    var manga = tex(THREE, 4 * S, 8 * S, function (x, w, h) {
      grad(x, 0, 0, w, h, CAP, CAP2, 7);
      for (var i = 0.7 * S; i < w; i += 2.0 * S) lleno(x, i, 0, i + 1, h, CAP3, 4);
      lleno(x, 0, h - 0.9 * S, w, h, CAP3, 5);
    });
    var mano = tex(THREE, 4 * S, 4 * S, function (x, w, h) {
      grad(x, 0, 0, w, h, PIEL, PIEL3, 5);
      lleno(x, 0, 0, w, 0.55 * S, PIEL2, 4);
      for (var i = 0.5 * S; i < w; i += 0.8 * S) lleno(x, i, 1.2 * S, i + 0.35 * S, 3.2 * S, PIEL2, 4);
    });
    var pierna = tex(THREE, 4 * S, 12 * S, function (x, w, h) {
      grad(x, 0, 0, w, h, PANT, PANT2, 6);
      lleno(x, 1.6 * S, 0, 1.9 * S, h, PANT2, 4);
      lleno(x, 0, 6.4 * S, w, 6.9 * S, PANT2, 4);
    });
    var bota = tex(THREE, 4 * S, 4 * S, function (x, w, h) {
      grad(x, 0, 0, w, h, BOTA, rgb('#0d0f12'), 4);
      lleno(x, 0, 0, w, 0.8 * S, SUELA, 5);
    });
    var peloTex = tex(THREE, 8 * S, 12 * S, function (x, w, h) { mechon(x, 0, 0, w, h, PELO); });
    var peloCorto = tex(THREE, 8 * S, 4 * S, function (x, w, h) { mechon(x, 0, 0, w, h, PELO); });
    var capaTex = tex(THREE, 10 * S, 16 * S, function (x, w, h) {
      grad(x, 0, 0, w, h, CAPA, CAPA2, 9);
      for (var i = 0; i < w; i += 6) lleno(x, i, 0, i + 3, h, CAPA2, 7);
      lleno(x, 0, 0, w, 1.0 * S, CAPA3, 5);
      lleno(x, 0, h - 1.2 * S, w, h, CAPA3, 6);
    });
    var planoCap = tex(THREE, 4, 4, plano(CAPA2, 6));
    var dorado = tex(THREE, 4, 4, plano(rgb('#d9b04a'), 5));

    var mCara = new THREE.MeshBasicMaterial({ map: cara });
    var mTop = new THREE.MeshBasicMaterial({ map: telaTop });
    var mPerfilA = new THREE.MeshBasicMaterial({ map: perfil(-1) });
    var mPerfilB = new THREE.MeshBasicMaterial({ map: perfil(1) });
    var mTela = new THREE.MeshBasicMaterial({ map: telaCap });
    var mTorso = new THREE.MeshBasicMaterial({ map: torso });
    var mManga = new THREE.MeshBasicMaterial({ map: manga });
    var mMano = new THREE.MeshBasicMaterial({ map: mano });
    var mPierna = new THREE.MeshBasicMaterial({ map: pierna });
    var mBota = new THREE.MeshBasicMaterial({ map: bota });
    var mPelo = new THREE.MeshBasicMaterial({ map: peloTex });
    var mPeloC = new THREE.MeshBasicMaterial({ map: peloCorto });
    var mCapa = new THREE.MeshBasicMaterial({ map: capaTex });
    var mPlanoCap = new THREE.MeshBasicMaterial({ map: planoCap });
    var mDorado = new THREE.MeshBasicMaterial({ map: dorado });

    var P = [];
    function c(hueso, w, h, d, m, x, y, z) { P.push([hueso, w, h, d, m, x, y, z]); }
    function seis(m) { return [m, m, m, m, m, m]; }

    /* cabeza: cara al frente, perfiles a los lados */
    c('Head', 8, 8, 8, [mPerfilA, mPerfilB, mTop, mTop, mCara, mTela], 0, 28, 0);
    /* capucha: cascara detras y arriba, visera y bordes */
    c('Head', 10.2, 10.6, 1.0, seis(mTela), 0, 28.2, -4.1);
    c('Head', 1.0, 10.4, 3.4, seis(mTela), -4.7, 28.2, -2.4);
    c('Head', 1.0, 10.4, 3.4, seis(mTela), 4.7, 28.2, -2.4);
    c('Head', 0.7, 9.8, 0.7, seis(mTela), -4.6, 28.2, 3.15);
    c('Head', 0.7, 9.8, 0.7, seis(mTela), 4.6, 28.2, 3.15);
    c('Head', 10.2, 1.0, 4.0, seis(mTela), 0, 33.1, -1.8);
    c('Head', 9.4, 0.9, 0.9, seis(mTela), 0, 32.75, 3.7);
    /* pelo: casquete, flequillo en piezas, mechones laterales y melena */
    c('Head', 8.7, 1.3, 8.7, seis(mPeloC), 0, 32.35, 0);
    c('Head', 8.2, 0.9, 8.2, seis(mPeloC), 0, 33.2, 0);
    [[-3.3, 1.5, 2.5], [-1.9, 1.6, 3.1], [-0.5, 1.5, 2.6], [1.0, 1.6, 3.2], [2.4, 1.5, 2.4]].forEach(function (f) {
      c('Head', f[1], f[2], 0.7, seis(mPelo), f[0], 32.2 - f[2] / 2, 4.1);
    });
    [-1, 1].forEach(function (s) {
      c('Head', 0.9, 6.4, 1.5, seis(mPelo), s * 4.1, 28.9, 0.4);
      c('Head', 0.8, 4.6, 1.3, seis(mPelo), s * 4.0, 23.4, 0.2);
      c('Head', 0.7, 3.2, 1.1, seis(mPelo), s * 3.9, 19.2, 0.1);
    });
    c('Head', 8.3, 7.6, 1.4, seis(mPelo), 0, 27.6, -3.9);
    c('Head', 7.6, 6.4, 1.2, seis(mPelo), 0, 20.8, -3.7);
    c('Head', 6.6, 3.0, 1.0, seis(mPelo), 0, 16.2, -3.5);
    /* torso, hombros y cuello de la capucha */
    c('Spine', 8, 12, 4, [mTorso, mTorso, mTop, mTop, mTorso, mTorso], 0, 18, 0);
    c('Spine', 1.6, 2.6, 4.2, seis(mTorso), -4.1, 22.6, 0);
    c('Spine', 1.6, 2.6, 4.2, seis(mTorso), 4.1, 22.6, 0);
    c('Spine', 9.0, 1.8, 1.4, seis(mTela), 0, 23.5, -2.7);
    c('Spine', 1.3, 1.4, 1.0, seis(mTela), -3.6, 23.3, 1.8);
    c('Spine', 1.3, 1.4, 1.0, seis(mTela), 3.6, 23.3, 1.8);
    /* brazos: manga, puno y mano */
    [-1, 1].forEach(function (s) {
      var x = s * 5.35, lado = s < 0 ? 'Right' : 'Left';
      c(lado + 'Arm', 3.2, 7.4, 3.4, seis(mManga), x, 19.9, 0);
      c(lado + 'ForeArm', 3.45, 1.2, 3.6, seis(mTop), x, 15.9, 0);
      c(lado + 'Hand', 2.9, 3.0, 3.1, seis(mMano), x, 13.8, 0);
    });
    /* piernas y botas */
    [-1, 1].forEach(function (s) {
      var x = s * 2.05, lado = s < 0 ? 'Right' : 'Left';
      c(lado + 'UpLeg', 3.7, 10, 4.0, seis(mPierna), x, 7.0, 0);
      c(lado + 'Foot', 3.95, 2.4, 4.4, seis(mBota), x, 1.2, 0.2);
    });
    /* capa: tres tramos que se abren hacia abajo, con broche en los hombros */
    [[22.6, 8.4, -2.75], [15.6, 9.0, -3.05], [9.0, 9.2, -3.45]].forEach(function (t) {
      c('Spine', t[1], 7.8, 0.32, [mCapa, mCapa, mPlanoCap, mPlanoCap, mCapa, mCapa], 0, t[0], t[2]);
    });
    [-1, 1].forEach(function (s) {
      c('Spine', 1.1, 1.1, 0.7, seis(mDorado), s * 3.2, 22.9, 2.15);
      c('Spine', 2.2, 1.2, 1.0, seis(mCapa), s * 2.6, 22.4, 2.0);
    });
    return armar(THREE, 'Rubia', P);
  }


  /* ---------------- CUERPO ESTANDAR CON PIEL DE 64x64 ----------------
     Sam (13 dic): el personaje ya no se dibuja como figura; se le pone una piel de
     64x64, el formato de siempre, a un cuerpo estandar. Aqui esta ese cuerpo: los
     mismos huesos que los demas personajes y cajas con las medidas de siempre, y
     cada cara de cada caja puesta en su trozo de la piel.
     Cambiar la piel es cambiar la imagen (piel-datos.js); el cuerpo no se toca. */

  /* trozos de la piel, en pixeles sobre 64x64: [x, y, ancho, alto] */
  var PIEL_CARAS = {
    head: { top: [8, 0, 8, 8], bottom: [16, 0, 8, 8], right: [0, 8, 8, 8], front: [8, 8, 8, 8], left: [16, 8, 8, 8], back: [24, 8, 8, 8] },
    body: { top: [20, 16, 8, 4], bottom: [28, 16, 8, 4], right: [16, 20, 4, 12], front: [20, 20, 8, 12], left: [28, 20, 4, 12], back: [32, 20, 8, 12] },
    armR: { top: [44, 16, 4, 4], bottom: [48, 16, 4, 4], right: [40, 20, 4, 12], front: [44, 20, 4, 12], left: [48, 20, 4, 12], back: [52, 20, 4, 12] },
    armL: { top: [36, 48, 4, 4], bottom: [40, 48, 4, 4], right: [32, 52, 4, 12], front: [36, 52, 4, 12], left: [40, 52, 4, 12], back: [44, 52, 4, 12] },
    legR: { top: [4, 16, 4, 4], bottom: [8, 16, 4, 4], right: [0, 20, 4, 12], front: [4, 20, 4, 12], left: [8, 20, 4, 12], back: [12, 20, 4, 12] },
    legL: { top: [20, 48, 4, 4], bottom: [24, 48, 4, 4], right: [16, 52, 4, 12], front: [20, 52, 4, 12], left: [24, 52, 4, 12], back: [28, 52, 4, 12] }
  };
  /* anclas del cuerpo estandar, en unidades del modelo (pies en y = 0) */
  var ANCLA_PIEL = {
    Hips: [0, 12, 0], Spine: [0, 12, 0], Neck: [0, 24, 0], Head: [0, 24, 0],
    /* el hombro va DENTRO del torso (x = 5,2) para que al girar el brazo no se
       abra un hueco en la axila: el hueso es el eje, no el borde de la caja. */
    LeftArm: [5.2, 23.6, 0], LeftForeArm: [5.8, 18, 0], LeftHand: [6.0, 14, 0],
    RightArm: [-5.2, 23.6, 0], RightForeArm: [-5.8, 18, 0], RightHand: [-6.0, 14, 0],
    LeftUpLeg: [2.15, 12, 0], LeftLeg: [2.15, 6, 0], LeftFoot: [2.15, 2, 0],
    RightUpLeg: [-2.15, 12, 0], RightLeg: [-2.15, 6, 0], RightFoot: [-2.15, 2, 0]
  };

  /* pone las cuatro esquinas de una cara de la caja en su trozo de piel */
  function uvCara(THREE, geo, cara, r) {
    var uv = geo.attributes && geo.attributes.uv;
    if (!uv) return;
    var u0 = r[0] / 64, u1 = (r[0] + r[2]) / 64;
    var v1 = 1 - r[1] / 64, v0 = 1 - (r[1] + r[3]) / 64;
    var b = cara * 4;
    uv.setXY(b + 0, u0, v1);
    uv.setXY(b + 1, u1, v1);
    uv.setXY(b + 2, u0, v0);
    uv.setXY(b + 3, u1, v0);
    uv.needsUpdate = true;
  }
  /* caras de BoxGeometry: 0 +x, 1 -x, 2 +y, 3 -y, 4 +z (frente), 5 -z */
  function pielCaja(THREE, w, h, d, trozos) {
    var g = new THREE.BoxGeometry(w, h, d);
    uvCara(THREE, g, 0, trozos.right);
    uvCara(THREE, g, 1, trozos.left);
    uvCara(THREE, g, 2, trozos.top);
    uvCara(THREE, g, 3, trozos.bottom);
    uvCara(THREE, g, 4, trozos.front);
    uvCara(THREE, g, 5, trozos.back);
    return g;
  }

  function armarPiel(THREE, nombre, textura) {
    var g = new THREE.Group(); g.name = nombre;
    var B = {};
    for (var i = 0; i < ORDEN.length; i++) {
      var k = ORDEN[i], a = ANCLA_PIEL[k], p = PADRE[k], pa = p ? ANCLA_PIEL[p] : [0, 0, 0];
      var o = new THREE.Bone(); o.name = k;
      o.position.set((a[0] - pa[0]) * U, (a[1] - pa[1]) * U, (a[2] - pa[2]) * U);
      (p ? B[p] : g).add(o);
      B[k] = o;
    }
    /* 15 dic - Sam: los personajes salian en silueta negra en el mundo. El motor
       del mundo dibuja con MeshBasicMaterial (sin luz: 19 usos en juego572.js y
       solo 1 Lambert), y un Lambert sin luz sale negro. El avatar pasa a basico,
       igual que los bloques, y se ve con su piel como en la ventana TU PERSONAJE. */
    var mat = new THREE.MeshBasicMaterial({ map: textura });
    function pieza(hueso, w, h, d, cx, cy, cz, trozos) {
      var an = ANCLA_PIEL[hueso];
      var m = new THREE.Mesh(pielCaja(THREE, w * U, h * U, d * U, trozos), mat);
      m.position.set((cx - an[0]) * U, (cy - an[1]) * U, (cz - an[2]) * U);
      B[hueso].add(m);
      return m;
    }
    /* cabeza 8x8x8 centrada en y = 28; torso 8x12x4 (12..24); brazos 4x12x4 en x = +-6;
       piernas 4x12x4 en x = +-2 (0..12) */
    pieza('Head', 8, 8, 8, 0, 28, 0, PIEL_CARAS.head);
    pieza('Spine', 8, 12, 4, 0, 18, 0, PIEL_CARAS.body);
    /* 14 dic - los brazos van 4 de ancho y metidos 0,4 dentro del torso: el
       hombro gira con la pose y quedaba una ranura entre manga y cuerpo. Con el
       traslape la costura no se abre. */
    pieza('LeftArm', 4, 12, 4, 5.6, 17.6, 0, PIEL_CARAS.armL);
    pieza('RightArm', 4, 12, 4, -5.6, 17.6, 0, PIEL_CARAS.armR);
    /* piernas 3,7 con 0,6 de hueco entre ellas: se ven dos piernas, no un bloque */
    pieza('LeftUpLeg', 3.7, 12, 4, 2.15, 6, 0, PIEL_CARAS.legL);
    pieza('RightUpLeg', 3.7, 12, 4, -2.15, 6, 0, PIEL_CARAS.legR);
    g.userData.__codigo = nombre;
    return g;
  }

  /* la piel llega como imagen en texto (data URI); se usa tal cual, sin filtro */
  function texturaPiel(THREE, uri) {
    if (!uri) return null;
    /* 15 dic - Sam: brazos, manos y cuello negros aunque cabeza y torso ya
       salian con color. La piel del usuario es un PNG con zonas sin pintar
       (alfa 0, RGB 0,0,0): esas caras salian NEGRAS porque Basic no mezcla
       alfa. Aqui la piel se compone ENCIMA de la piel por defecto, asi
       cualquier zona sin pintar queda con color en vez de negro. */
    var cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
    var x = cv.getContext('2d');
    try { var base = pielPorDefecto(THREE); if (base && base.image) x.drawImage(base.image, 0, 0, 64, 64); } catch (e) {}
    var t = new THREE.CanvasTexture(cv);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    var im = new Image();
    im.onload = function () { try { x.drawImage(im, 0, 0, 64, 64); t.needsUpdate = true; } catch (e) {} };
    im.src = uri;
    return t;
  }

  /* 15 dic - Sam: los personajes se veian en silueta NEGRA en todos los mundos
     porque el avatar se pinta con una piel de 64x64 que hay que cargar a mano, y
     sin piel el material se quedaba sin textura. Ahora hay una piel por defecto
     dibujada aqui mismo: nadie ve siluetas negras, ni el jugador ni los demas,
     aunque no hayan cargado nada. La suya, cuando la carguen, manda. */
  var __pielDefecto = null;
  function pielPorDefecto(THREE) {
    if (__pielDefecto) return __pielDefecto;
    __pielDefecto = tex(THREE, 64, 64, function (x) {
      /* base: piel */
      x.fillStyle = '#e8b184'; x.fillRect(0, 0, 64, 64);
      /* pelo arriba y a los lados de la cabeza */
      x.fillStyle = '#4a3220'; x.fillRect(8, 0, 8, 8); x.fillRect(0, 8, 32, 8);
      /* cara */
      x.fillStyle = '#e8b184'; x.fillRect(8, 8, 8, 8);
      x.fillStyle = '#241a12'; x.fillRect(10, 10, 1, 1); x.fillRect(13, 10, 1, 1);
      /* camiseta: torso, brazos */
      x.fillStyle = '#1f9e8f'; x.fillRect(20, 16, 8, 12);
      x.fillStyle = '#1f9e8f'; x.fillRect(44, 16, 4, 12); x.fillRect(36, 48, 4, 12);
      /* pantalon: piernas */
      x.fillStyle = '#26364d'; x.fillRect(0, 16, 4, 12); x.fillRect(4, 16, 4, 12);
      x.fillStyle = '#26364d'; x.fillRect(8, 16, 4, 12); x.fillRect(12, 16, 4, 12);
      /* zapatos */
      x.fillStyle = '#2b2b2b'; x.fillRect(0, 28, 4, 4); x.fillRect(4, 28, 4, 4);
    });
    return __pielDefecto;
  }

  var HECHORES = { sami: sami, rubia: rubia };
  /* pieles guardadas desde la seccion de personajes: {id: {nombre, piel}} */
  function pielesGuardadas() {
    try { return JSON.parse(localStorage.getItem('mc_pieles') || '{}') || {}; } catch (e) { return {}; }
  }

  window.__avatarCodigo = {
    /* cuerpo articulado con una piel de 64x64; lo usa la seccion y el juego */
    crearPiel: function (THREE, uri, nombre) {
      var t = texturaPiel(THREE, uri) || pielPorDefecto(THREE);
      var cuerpo = armarPiel(THREE, nombre || 'Piel', t);
      /* El mismo generador que usa el creador: el cuerpo sale de aqui con todos
         sus huesos y sus movimientos, no solo con los 16 de antes. Si el
         generador no esta cargado, el cuerpo sale como siempre. */
      try {
        if (cuerpo && window.__esqueletoAuto && window.__esqueletoAuto.procesar) {
          var rig = window.__esqueletoAuto.procesar(cuerpo, { mezclador: false });
          cuerpo.userData.esqueleto = rig ? { creado: !!rig.creado, huesos: rig.huesos, clips: rig.clips, motivo: rig.motivo } : null;
        }
      } catch (e) { try { cuerpo.userData.esqueleto = { error: String(e && e.message || e) }; } catch (e2) {} }
      return cuerpo;
    },
    pielPorDefecto: function (THREE) { return pielPorDefecto(THREE); },
    pielDe: function (id) {
      var g = pielesGuardadas()[String(id || '')];
      return g && g.piel ? g : null;
    },
    tiene: function (id) {
      var k = String(id || '').replace(/^codigo:/, '');
      return !!HECHORES[k] || !!window.__avatarCodigo.pielDe(k);
    },
    crear: function (id, THREE) {
      var k = String(id || '').replace(/^codigo:/, '');
      if (HECHORES[k]) return HECHORES[k](THREE);
      var g = window.__avatarCodigo.pielDe(k);
      return g ? window.__avatarCodigo.crearPiel(THREE, g.piel, g.nombre || k) : null;
    }
  };
})();
