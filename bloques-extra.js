/* ============================================================================
   Mundo Cubos · módulo BLOQUES EXTRA
   Escaleras con orientación, barandales, arenisca, mármol, oro y diamante
   (mena + material trabajado), inventario propio y catálogo de recetas.

   Se monta ENCIMA de index.html sin tocarlo: usa la superficie que el motor ya
   publica en window.__w (TYPES, setBlock, get, world, me, refreshBar, buildInv,
   camera, uLight, addInv, teleportTo...). Todo lo que necesita y el motor
   todavía no expone está en INTEGRACION.md.

   Uso:  <script src="bloques-extra.js"></script>  después del motor.
         MCX.demo()   construye la vitrina de prueba
         MCX.limpiar() borra la vitrina
   ==========================================================================*/
(() => {
'use strict';
const W = window;
const log = (...a) => { try { console.log('[MCX]', ...a); } catch (e) {} };
const err = (e) => { W.MCX_ERR = String((e && e.stack) || e); try { console.error('[MCX]', e); } catch (_) {} };

function boot() {
  const E = W.__w;
  if (!E || !E.TYPES) return false;
  if (W.MCX && W.MCX.listo) {
    // ya hay un módulo montado: con MCX_REEMPLAZAR_UI se rehace solo la interfaz
    // (sirve para probar cambios de panel sin recargar la página)
    if (!W.MCX_REEMPLAZAR_UI || W.MCX_UI_NUEVA) return true;
    W.MCX_UI_NUEVA = 1;
    try {
      armarRecetas(E);
      const vp = document.getElementById('mcxP'); if (vp) vp.remove();
      const vb = document.getElementById('mcxBtn'); if (vb) vb.remove();
      construirUI(E);
      W.MCX_PANEL.abrir('r');
    } catch (e) { err(e); }
    return true;
  }
  try { montar(E); } catch (e) { err(e); }
  return true;
}

/* ---------------------------------------------------------------- texturas */
const TS = 16, AC = 4;                 // atlas propio 4x4 de 16px = 64x64
const atlas = document.createElement('canvas');
atlas.width = atlas.height = TS * AC;
const ax = atlas.getContext('2d');
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function pintar(ti, fn, seed) {
  const r = mulberry(seed || ti * 977 + 13), img = ax.createImageData(TS, TS);
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    const c = fn(x, y, r), o = (y * TS + x) * 4;
    img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2];
    img.data[o + 3] = c.length > 3 ? c[3] : 255;
  }
  ax.putImageData(img, (ti % AC) * TS, Math.floor(ti / AC) * TS);
}
const jit = (c, r, a) => { const d = (r() - .5) * a; return [c[0] + d, c[1] + d, c[2] + d]; };

const TX = { AREN: 0, ARENL: 1, ARENB: 2, MORO: 3, MDIA: 4, OROB: 5, DIAM: 6, BDIA: 7, EP_T: 8, EP_L: 9, EM_T: 10, EM_L: 11, BAR: 12, HIERRO: 13, LINGOTE: 14 };

// arenisca: piedra arenosa con capas horizontales
pintar(TX.AREN, (x, y, r) => {
  const capa = (y % 5 === 0) ? -18 : 0;
  const gran = ((x * 5 + y * 11) % 17 === 0) ? 14 : 0;
  return jit([214 + capa + gran, 197 + capa + gran, 145 + capa + gran], r, 12);
});
pintar(TX.ARENL, (x, y, r) => {
  const junta = (y % 8 === 7);
  return jit(junta ? [176, 158, 112] : [206, 189, 138], r, 12);
});
pintar(TX.ARENB, (x, y, r) => jit([190, 172, 122], r, 12));

// mena de oro: piedra con pepitas doradas
pintar(TX.MORO, (x, y, r) => {
  const b = ((x >> 2) + (y >> 2)) % 2 ? 126 : 138;
  const n = ((x * 7 + y * 5) % 23) || ((x * 3 + y * 13) % 29 === 0);
  if (n && !(x % 5 === 0 && y % 5 === 0)) return jit([250, 205, 55], r, 18);
  return jit([b, b, b + 3], r, 16);
});
// mena de diamante: piedra con cristales celestes
pintar(TX.MDIA, (x, y, r) => {
  const b = ((x >> 2) + (y >> 2)) % 2 ? 122 : 134;
  const n = ((x * 11 + y * 3) % 19 === 0) || ((x * 5 + y * 17) % 31 === 0);
  if (n) return jit([120, 235, 235], r, 22);
  return jit([b, b, b + 4], r, 16);
});
// oro en bruto (pepita): trozo dorado sobre fondo oscuro transparente
pintar(TX.OROB, (x, y, r) => {
  const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 8));
  if (d > 6) return [0, 0, 0, 0];
  const luz = (x + y < 12) ? 30 : 0;
  return jit([238 + luz, 190 + luz, 40 + luz], r, 26);
});
// diamante: gema celeste facetada
pintar(TX.DIAM, (x, y, r) => {
  const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
  if (d > 6.5) return [0, 0, 0, 0];
  const faceta = ((x + y) % 6 < 2) ? 45 : ((x - y) % 7 < 2 ? -30 : 0);
  return jit([110 + faceta, 225 + faceta * .6, 235 + faceta * .4], r, 18);
});
// bloque de diamante trabajado
pintar(TX.BDIA, (x, y, r) => {
  const e = x < 1 || y < 1 || x > 14 || y > 14;
  if (e) return jit([70, 170, 180], r, 8);
  const h = Math.abs(x - y) < 2 || (x + y > 12 && x + y < 15 && x < 8);
  return h ? jit([215, 255, 255], r, 8) : jit([120, 226, 226], r, 10);
});
// escalera de piedra (arriba / lado)
pintar(TX.EP_T, (x, y, r) => {
  const b = ((x >> 2) + (y >> 2)) % 2 ? 132 : 144;
  return jit([b, b, b + 2], r, 14);
});
pintar(TX.EP_L, (x, y, r) => {
  const junta = (y % 8 === 7);
  return jit(junta ? [104, 104, 108] : [148, 148, 152], r, 14);
});
pintar(TX.EM_T, (x, y, r) => {
  const g = (y % 4 === 3) ? -26 : 0;
  return jit([176 + g, 138 + g, 84 + g], r, 14);
});
pintar(TX.EM_L, (x, y, r) => {
  const g = (y % 4 === 3) ? -26 : 0;
  const veta = (x % 6 === 0) ? -14 : 0;
  return jit([168 + g + veta, 130 + g + veta, 78 + g + veta], r, 12);
});
// barandal de madera: dos travesaños y poste, con huecos transparentes
pintar(TX.BAR, (x, y, r) => {
  const poste = x >= 6 && x <= 9;
  const rail = (y >= 2 && y <= 4) || (y >= 9 && y <= 11);
  if (poste && y <= 13) return jit([112, 74, 36], r, 12);
  if (rail && (y <= 4 || x < 6 || x > 9)) return jit([150, 104, 54], r, 12);
  return [0, 0, 0, 0];
});

// mena de hierro: piedra con motas claras (mas finas y mas abundantes que el oro)
pintar(TX.HIERRO, (x, y, r) => {
  const b = ((x >> 2) + (y >> 2)) % 2 ? 128 : 140;
  const n = ((x * 5 + y * 9) % 11 === 0) || ((x * 13 + y * 7) % 37 === 0);
  if (n && !(x % 4 === 0 && y % 4 === 0)) return jit([226, 220, 206], r, 14);
  return jit([b, b, b + 4], r, 16);
});
// hierro trabajado: lingote gris claro sobre fondo transparente
pintar(TX.LINGOTE, (x, y, r) => {
  const d = Math.max(Math.abs(x - 7.5) - 1, Math.abs(y - 8));
  if (d > 5) return [0, 0, 0, 0];
  const luz = (x + y < 12) ? 26 : 0;
  return jit([205 + luz, 205 + luz, 210 + luz], r, 12);
});

const atlasTex = new THREE.CanvasTexture(atlas);
atlasTex.magFilter = THREE.NearestFilter; atlasTex.minFilter = THREE.NearestFilter;
atlasTex.generateMipmaps = false;

/* ------------------------------------------------------------ definiciones */
// id 40 en adelante: el motor tiene 0..39
const BASE = 40;
const D = [];   // definiciones del módulo
function def(o) { o.id = BASE + D.length; D.push(o); return o; }

const T_AREN = def({ n: 'Arenisca', hard: .8, snd: 'dirt', tex: { t: TX.AREN, s: TX.ARENL, b: TX.ARENB }, forma: 'cubo' });
const T_MORO = def({ n: 'Mena de oro', hard: 2.2, snd: 'stone', tex: { t: TX.MORO, s: TX.MORO, b: TX.MORO }, forma: 'cubo' });
const T_MDIA = def({ n: 'Mena de diamante', hard: 2.6, snd: 'stone', tex: { t: TX.MDIA, s: TX.MDIA, b: TX.MDIA }, forma: 'cubo' });
const T_OROB = def({ n: 'Oro en bruto', hard: 1.0, snd: 'stone', tex: { t: TX.OROB, s: TX.OROB, b: TX.OROB }, forma: 'cubo' });
const T_DIAM = def({ n: 'Diamante', hard: 1.0, snd: 'stone', tex: { t: TX.DIAM, s: TX.DIAM, b: TX.DIAM }, forma: 'cubo' });
const T_BDIA = def({ n: 'Bloque de diamante', hard: 2.4, snd: 'stone', tex: { t: TX.BDIA, s: TX.BDIA, b: TX.BDIA }, forma: 'cubo' });
const DIRS = ['norte', 'este', 'sur', 'oeste'];
const T_EP = DIRS.map((d, i) => def({ n: 'Escalera de piedra (' + d + ')', hard: 1.6, snd: 'stone', tex: { t: TX.EP_T, s: TX.EP_L, b: TX.EP_L }, forma: 'escalera', giro: i }));
const T_EM = DIRS.map((d, i) => def({ n: 'Escalera de madera (' + d + ')', hard: .9, snd: 'wood', tex: { t: TX.EM_T, s: TX.EM_L, b: TX.EM_L }, forma: 'escalera', giro: i }));
const T_BAR = def({ n: 'Barandilla de madera', hard: .6, snd: 'wood', tex: { t: TX.BAR, s: TX.BAR, b: TX.BAR }, forma: 'barandal' });

// poste invisible: le da al barandal 2 bloques de alto de colisión para que el
// auto-escalón del motor no permita treparlo (no se dibuja, no va al inventario)
const ID_POSTE = BASE + D.length;
/* 13 dic - hierro: id fijo para no mover los ids que ya estan en los mundos
   guardados (el poste invisible ocupa el 55 y no cambia). */
function defId(id, o) { o.id = id; D.push(o); return o; }
const T_HIERRO = defId(ID_POSTE + 1, { n: 'Mena de hierro', hard: 2.0, snd: 'stone', tex: { t: TX.HIERRO, s: TX.HIERRO, b: TX.HIERRO }, forma: 'cubo' });
const T_LINGOTE = defId(ID_POSTE + 2, { n: 'Hierro', hard: 1.0, snd: 'stone', tex: { t: TX.LINGOTE, s: TX.LINGOTE, b: TX.LINGOTE }, forma: 'cubo' });

const ES_TODOS = D.map(d => d.id);
const ES = new Set(ES_TODOS);
const BARANDALES = new Set([T_BAR.id]);

/* --------------------------------------------------------------- montaje */
let escena = null, mat = null, malla = null, geoDatos = null, ultimoScan = 0;
let MAPA = new Map();   // "x,y,z" -> id, celdas del módulo cerca del jugador

function montar(E) {
  // 1. registrar tipos en el motor (mismo array, por referencia)
  D.forEach(d => {
    const t = {
      n: d.n, hard: d.hard, snd: d.snd,
      tiles: [-1, -1, -1, -1, -1, -1],   // el motor no dibuja: los dibuja el módulo
      icon: -1, opaque: d.forma !== 'barandal',
      avg: [.7, .7, .7], mcx: true, forma: d.forma, giro: d.giro
    };
    E.TYPES[d.id] = t;
  });
  E.TYPES[ID_POSTE] = {
    n: 'Poste de barandal', hard: .6, snd: 'wood',
    tiles: [-1, -1, -1, -1, -1, -1], icon: -1, opaque: false,
    avg: [.7, .7, .7], mcx: true, forma: 'nada', oculto: true
  };
  // el motor recorre TYPES[i].tiles[4] al arrancar; ya pasó, pero por si acaso
  E.TYPES.length = Math.max(E.TYPES.length, ID_POSTE + 1);

  // 2. escena y material (misma luz del día que el motor)
  escena = E.camera && E.camera.parent;
  if (!escena) throw new Error('sin escena');
  mat = new THREE.MeshBasicMaterial({ map: atlasTex, vertexColors: true, alphaTest: .5, side: THREE.FrontSide });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uLight = E.uLight;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float bl;varying float vBl;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBl=bl;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vBl;uniform float uLight;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=uLight+(1.0-uLight)*vBl;');
  };

  // 3. truco de invisibilidad del motor: los tipos nuevos usan tiles:-1, cuyas
  //    UV caen (con clamp) en el texel (0,0) del atlas del motor. Lo hacemos
  //    transparente para que el motor no pinte nada y no haya doble dibujo.
  try {
    escena.traverse(o => {
      const m = o.material;
      if (!m || !m.map || !m.map.image || m.map.image.width !== 96) return;
      const cv = m.map.image, g = cv.getContext('2d');
      g.clearRect(0, 0, 1, 1);
      m.map.needsUpdate = true;
    });
  } catch (e) { log('atlas motor', e); }

  // 4. UI e iconos
  construirUI(E);
  engancharBarra(E);
  engancharInventario(E);
  // 5. refresco de la geometría propia
  setInterval(() => construirMalla(E), 320);
  bucleGuarda(E);
  W.MCX = api(E);
  W.MCX.listo = true;
  setTimeout(() => { try { sembrarHierro(E); } catch (e) { err(e); } }, 4000);
  /* si no hubo donde sembrar (poco terreno cargado), se reintenta cada 20 s */
  setInterval(() => {
    try {
      if (localStorage.getItem('mc_hierro_sembrado')) return;
      if (E.me && E.me.y > 1) sembrarPendientes(E);
    } catch (e) {}
  }, 20000);
  log('montado: ' + D.length + ' bloques');
}

/* ------------------------------------------------------------- geometría */
const FACES = [
  { d: [1, 0, 0], s: .82, v: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
  { d: [-1, 0, 0], s: .82, v: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
  { d: [0, 1, 0], s: 1, v: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { d: [0, -1, 0], s: .5, v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { d: [0, 0, 1], s: .68, v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  { d: [0, 0, -1], s: .68, v: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] }
];
const UVc = [[0, 0], [1, 0], [1, 1], [0, 1]];

function nuevoBuf() { return { pos: [], col: [], bl: [], uv: [], ind: [], vi: 0 }; }
function texUV(ti) {
  const u0 = (ti % AC) / AC + .002, v1 = 1 - Math.floor(ti / AC) / AC - .002;
  return [u0, v1 - 1 / AC + .004, u0 + 1 / AC - .004, v1];
}
// caja local dentro de la celda; min/max en 0..1
function caja(B, cx, cy, cz, mn, mx, d, testigos, omitir) {
  const t = d.tex, blv = d._bl || 1;
  for (let f = 0; f < 6; f++) {
    if (omitir && omitir.indexOf(f) >= 0) continue;
    const F = FACES[f];
    if (testigos) {
      const nb = testigos[f];
      if (nb !== null && nb !== 0 && E_TYPES(nb) && E_TYPES(nb).opaque) continue;
    }
    const ti = f === 2 ? t.t : (f === 3 ? t.b : t.s);
    const u = texUV(ti);
    const q = [];
    for (let k = 0; k < 4; k++) {
      const v = F.v[k];
      q.push([
        cx + (v[0] ? mx[0] : mn[0]),
        cy + (v[1] ? mx[1] : mn[1]),
        cz + (v[2] ? mx[2] : mn[2])
      ]);
    }
    for (let k = 0; k < 4; k++) {
      B.pos.push(q[k][0], q[k][1], q[k][2]);
      B.col.push(F.s, F.s, F.s); B.bl.push(blv);
      B.uv.push(UVc[k][0] ? u[2] : u[0], UVc[k][1] ? u[1] : u[3]);
    }
    B.ind.push(B.vi, B.vi + 1, B.vi + 2, B.vi, B.vi + 2, B.vi + 3); B.vi += 4;
  }
}
let _TYPES = null;
const E_TYPES = t => _TYPES[t];

function vecinos(E, x, y, z) {
  const out = [];
  for (let f = 0; f < 6; f++) out.push(E.get(x + FACES[f].d[0], y + FACES[f].d[1], z + FACES[f].d[2]));
  return out;
}
function cielo(E, x, y, z) {
  for (let yy = y + 1; yy < 48; yy++) {
    const t = E.get(x, yy, z);
    if (t && E_TYPES(t) && E_TYPES(t).opaque) return .35;
  }
  return 1;
}

function construirMalla(E) {
  if (!escena) return;
  _TYPES = E.TYPES;
  const cam = E.camera, R = 22;
  const px = Math.floor(cam.position.x), py = Math.floor(cam.position.y), pz = Math.floor(cam.position.z);
  const B = nuevoBuf();
  MAPA.clear();
  for (let x = px - R; x <= px + R; x++) for (let z = pz - R; z <= pz + R; z++) for (let y = py - 14; y <= py + 14; y++) {
    if (y < 0 || y > 47 || x < 0 || x > 319 || z < 0 || z > 319) continue;
    const t = E.get(x, y, z);
    if (t === ID_POSTE) {
      if (!BARANDALES.has(E.get(x, y - 1, z))) E.setBlock(x, y, z, 0);
      continue;
    }
    if (!t || !ES.has(t)) continue;
    if (BARANDALES.has(t) && E.get(x, y + 1, z) === 0) E.setBlock(x, y + 1, z, ID_POSTE);
    MAPA.set(x + ',' + y + ',' + z, t);
    const d = D[t - BASE];
    const nb = vecinos(E, x, y, z);
    d._bl = cielo(E, x, y, z);
    if (d.forma === 'cubo') {
      caja(B, x, y, z, [0, 0, 0], [1, 1, 1], d, nb, null);
    } else if (d.forma === 'escalera') {
      // losa completa abajo + media losa arriba del lado alto (orientacion giro)
      const g = d.giro || 0;   // 0 norte(-z) 1 este(+x) 2 sur(+z) 3 oeste(-x)
      const mnA = [0, 0, 0], mxA = [1, .5, 1];
      const mnB = [0, .5, 0], mxB = [1, 1, 1];
      if (g === 0) mxB[2] = .5;
      if (g === 1) mnB[0] = .5;
      if (g === 2) mnB[2] = .5;
      if (g === 3) mxB[0] = .5;
      caja(B, x, y, z, mnA, mxA, d, [nb[0], nb[1], nb[2], nb[3], nb[4], nb[5]], null);
      caja(B, x, y, z, mnB, mxB, d, [nb[0], nb[1], nb[2], null, nb[4], nb[5]], [3]);
    } else if (d.forma === 'barandal') {
      const blv = d._bl;
      // poste central
      caja(B, x, y, z, [.4, 0, .4], [.6, 1.05, .6], d, null, null);
      // travesaños hacia cada lado conectado
      const conecta = (nx, ny, nz) => {
        const t2 = E.get(nx, ny, nz);
        if (!t2) return false;
        if (BARANDALES.has(t2)) return true;
        const tt = E_TYPES(t2);
        return !!(tt && tt.opaque);
      };
      const rails = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
      for (const r of rails) {
        if (!conecta(x + r[0], y, z + r[2])) continue;
        for (const hh of [.36, .78]) {
          let mn = [.4, hh, .4], mx = [.6, hh + .12, .6];
          if (r[0] === 1) { mn[0] = .5; mx[0] = 1; }
          if (r[0] === -1) { mn[0] = 0; mx[0] = .5; }
          if (r[2] === 1) { mn[2] = .5; mx[2] = 1; }
          if (r[2] === -1) { mn[2] = 0; mx[2] = .5; }
          caja(B, x, y, z, mn, mx, d, null, null);
        }
      }
      // remate del poste
      caja(B, x, y, z, [.35, 1.05, .35], [.65, 1.12, .65], d, null, null);
    }
  }
  if (malla) { escena.remove(malla); malla.geometry.dispose(); malla = null; }
  if (!B.vi) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(B.col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2));
  g.setAttribute('bl', new THREE.Float32BufferAttribute(B.bl, 1));
  g.setIndex(B.ind); g.computeBoundingSphere();
  malla = new THREE.Mesh(g, mat);
  malla.frustumCulled = false;
  escena.add(malla);
}

/* ------------------------------------------------------------ iconos y UI */
function icono(id, px) {
  /* 13 dic - se busca la definicion por id, no por posicion: despues del poste
     invisible (id 55) la posicion y el id ya no coinciden. */
  const d = D.find(o => o.id === id), c = document.createElement('canvas');
  c.width = c.height = px || 16; const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  if (!d) {
    const t = (window.__w && window.__w.TYPES) ? window.__w.TYPES[id] : null;
    if (t && t.icono) { const im = new Image(); im.onload = () => { try { g.clearRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); } catch (_) {} }; im.src = t.icono; return c; }
    g.fillStyle = '#888'; g.fillRect(0, 0, c.width, c.height); return c;
  }
  const ti = d.tex.t;
  const draw = (t, dx, dy, w, h) => g.drawImage(atlas, (t % AC) * TS, Math.floor(t / AC) * TS, TS, TS, dx, dy, w, h);
  if (d.forma === 'barandal') {
    // barandal: poste + dos travesaños sobre fondo de madera
    g.fillStyle = '#8a5a28'; g.fillRect(1, 1, 14, 14);
    g.fillStyle = '#b07a3a'; g.fillRect(1, 3, 14, 3); g.fillRect(1, 10, 14, 3);
    g.fillStyle = '#6a4420'; g.fillRect(6, 1, 4, 14);
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.strokeRect(.5, .5, 15, 15);
    return c;
  }
  if (d.forma === 'escalera') {
    // vista isométrica simple del peldaño
    g.fillStyle = '#0000'; g.clearRect(0, 0, 16, 16);
    g.fillStyle = '#8a8a90'; g.fillRect(1, 9, 14, 6);
    g.fillStyle = '#a8a8ae'; g.fillRect(1, 3, 8, 6);
    g.fillStyle = '#6f6f76'; g.fillRect(1, 14, 14, 2);
    g.fillStyle = '#c0c0c6'; g.fillRect(1, 3, 8, 1);
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.strokeRect(.5, 2.5, 8, 12.5); g.strokeRect(.5, 8.5, 14, 6.5);
    return c;
  }
  draw(ti, 0, 0, 16, 16);
  return c;
}

function construirUI(E) {
  const st = document.createElement('style');
  st.textContent = '#mcxBtn{position:fixed;left:8px;top:calc(max(8px,env(safe-area-inset-top)) + 96px);width:48px;height:48px;border-radius:50%;border:3px solid #fff8;background:#0007;color:#fff;font-size:22px;z-index:7;display:none;align-items:center;justify-content:center;padding:0;touch-action:manipulation}' +
    '#mcxP{position:fixed;inset:0;z-index:11;background:#000b;display:none;align-items:center;justify-content:center;touch-action:manipulation}' +
    '#mcxP .bx{position:relative;background:#c6c6c6;border:4px solid #373737;border-radius:6px;width:min(94vw,400px);max-height:88vh;overflow:auto;padding:12px;color:#222;font:700 14px system-ui,sans-serif}' +
    '#mcxP h3{margin:0 0 8px;font-size:16px}#mcxP .tb{display:flex;gap:6px;margin-bottom:10px}#mcxP .tb button{flex:1;padding:9px;font:800 13px system-ui;border:3px solid #373737;border-radius:6px;background:#4a6a8a;color:#fff;touch-action:manipulation}' +
    '#mcxP .tb button.on{background:#c47a1a}#mcxP .gr{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}' +
    '#mcxP .gr button{aspect-ratio:1;border:3px solid #6b6b6b;background:#8b8b8b;padding:2px;position:relative;touch-action:manipulation}' +
    '#mcxP .gr canvas{width:100%;height:100%;image-rendering:pixelated;display:block}' +
    '#mcxP .gr .lb{position:absolute;left:0;right:0;bottom:0;font:800 8px/9px system-ui;color:#fff;text-shadow:1px 1px 0 #000;background:#0007;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#mcxP .rc{display:flex;align-items:center;gap:8px;border:2px solid #8a8a8a;background:#dedede;border-radius:6px;padding:6px;margin-bottom:6px}' +
    '#mcxP .rc .in{display:flex;gap:3px;align-items:center}#mcxP .rc canvas{width:26px;height:26px;image-rendering:pixelated;border:2px solid #777;background:#999}' +
    '#mcxP .rc .nm{flex:1;font:800 12px system-ui;line-height:1.2}#mcxP .rc .go{padding:8px 10px;font:800 12px system-ui;border:0;border-radius:5px;background:#2d7a2d;color:#fff;touch-action:manipulation}' +
    '#mcxP .rc .go:disabled{background:#888}#mcxP .gi{display:flex;gap:4px}#mcxP .gi button{width:26px;height:26px;padding:0;font:800 11px system-ui;border:2px solid #373737;border-radius:4px;background:#b9b9b9;color:#222}' +
    '#mcxP .gi button.on{background:#c47a1a;color:#fff}' +
    '#mcxP .cl{margin-top:10px;width:100%;padding:13px;font:800 16px system-ui;border:0;border-radius:6px;background:#373737;color:#fff;touch-action:manipulation} #mcxClose{position:absolute;top:8px;right:8px;width:34px;height:34px;margin:0;padding:0;font:800 16px system-ui,sans-serif;border:0;border-radius:8px;background:#373737;color:#fff}' +
    /* pantalla de recetas estilo Minecraft */
    '#mcxP .crt{font:800 13px system-ui;color:#222;margin:0 0 6px}' +
    '#mcxP .crMid{display:flex;gap:6px;align-items:flex-start}' +
    '#mcxP .cats{display:flex;flex-direction:column;gap:4px;width:40px;flex:0 0 40px}' +
    '#mcxP .cats button{width:40px;height:40px;padding:1px;border:3px solid #6b6b6b;background:#8b8b8b;border-radius:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;touch-action:manipulation}' +
    '#mcxP .cats button.on{border-color:#c47a1a;background:#c9c9c9}' +
    '#mcxP .cats canvas{width:20px;height:20px;image-rendering:pixelated;display:block}' +
    '#mcxP .cats span{font:800 7px/8px system-ui;color:#222}' +
    '#mcxP .rgrid{flex:1 1 auto;min-width:0;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;max-height:300px;overflow:auto;padding:5px;background:#9a9a9a;border:3px solid #6b6b6b;border-radius:4px;align-content:start}' +
    '#mcxP .rgrid button{aspect-ratio:1;position:relative;padding:2px;border:2px solid #6b6b6b;background:#8b8b8b;border-radius:3px;touch-action:manipulation}' +
    '#mcxP .rgrid button.on{border-color:#fff;background:#cfcfcf;box-shadow:inset 0 0 0 2px #c47a1a}' +
    '#mcxP .rgrid canvas{width:100%;height:100%;image-rendering:pixelated;display:block}' +
    '#mcxP .cn{position:absolute;right:1px;bottom:0;font:800 9px/10px system-ui;color:#fff;text-shadow:1px 1px 0 #000}' +
    '#mcxP .craft{width:100px;flex:0 0 100px;display:flex;flex-direction:column;align-items:center;gap:4px}' +
    '#mcxP .craft .fab{width:100px;padding:9px 4px;font:800 13px system-ui;border:3px solid #373737;border-radius:5px;background:#8a8a8a;color:#333;touch-action:manipulation}' +
    '#mcxP .craft .fab.ok{background:#5a9a3a;color:#fff}' +
    '#mcxP .cg{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;width:100px}' +
    '#mcxP .cg div{aspect-ratio:1;border:2px solid #6b6b6b;background:#8b8b8b;position:relative}' +
    '#mcxP .cg canvas{width:100%;height:100%;image-rendering:pixelated;display:block}' +
    '#mcxP .fl{font:800 15px system-ui;color:#555;line-height:1}' +
    '#mcxP .res{width:34px;height:34px;border:2px solid #6b6b6b;background:#8b8b8b;position:relative}' +
    '#mcxP .rname{font:800 10px/11px system-ui;color:#222;text-align:center}' +
    '#mcxP .rcat{font:800 9px/10px system-ui;color:#555;text-align:center}' + '#mcxP .ring{font:700 9px/10px system-ui;color:#333;text-align:center;margin-top:2px}' +
    '#mcxP .bar{display:grid;grid-template-columns:repeat(9,1fr);gap:4px;margin-top:18px;padding:6px 4px 4px;background:#8b8b8b;border:3px solid #373737;border-radius:4px}' +
    '#mcxP .bar button{aspect-ratio:1;position:relative;padding:1px;border:2px solid #5a5a5a;background:#a0a0a0;border-radius:3px;touch-action:manipulation}' +
    '#mcxP .bar button.on{border-color:#fff;background:#cfcfcf}' +
    '#mcxP .bar canvas{width:100%;height:100%;image-rendering:pixelated;display:block}' +
    '#mcxP .bar .qn{position:absolute;left:-3px;right:-3px;top:-14px;font:800 11px/11px system-ui;color:#fff;text-shadow:1px 1px 0 #000,-1px -1px 0 #000,0 1px 0 #000;text-align:center;pointer-events:none}';
  document.head.appendChild(st);

  const b = document.createElement('button');
  b.id = 'mcxBtn'; b.textContent = '🧱'; b.setAttribute('aria-label', 'Bloques y recetas');
  document.body.appendChild(b);

  const p = document.createElement('div'); p.id = 'mcxP';
  p.innerHTML = '<div class="bx"><h3>Bloques nuevos</h3><div class="tb"><button data-t="b" class="on">Bloques</button><button data-t="r">Recetas</button></div><div id="mcxBody"></div><button class="cl" id="mcxClose" aria-label="Cerrar bloques">✕</button></div>';
  document.body.appendChild(p);
  /* 638 · la X va arriba a la derecha DENTRO de la ventana, como las demas.
     Se pone en linea para que ninguna regla de la hoja la estire. */
  try {
    const cx = p.querySelector('#mcxClose');
    if (cx) cx.style.cssText = 'position:absolute;top:8px;right:8px;width:34px;height:34px;margin:0;padding:0;display:flex;align-items:center;justify-content:center;font:800 16px system-ui,sans-serif;border:0;border-radius:8px;background:#373737;color:#fff;touch-action:manipulation';
  } catch (e) {}
  const body = p.querySelector('#mcxBody');
  let tab = 'b';

  const pintarTab = () => {
    body.innerHTML = '';
    if (tab === 'b') {
      const g = document.createElement('div'); g.className = 'gr';
      D.forEach(d => {
        const bt = document.createElement('button');
        bt.appendChild(icono(d.id, 16));
        const l = document.createElement('div'); l.className = 'lb'; l.textContent = d.n.replace(' de madera', '').replace(' de piedra', '');
        bt.appendChild(l);
        bt.title = d.n;
        bt.addEventListener('click', () => {
          E.me.hot[E.me.slot] = d.id; E.me.dur[E.me.slot] = 0;
          if (E.me.inv[d.id] === undefined) E.me.inv[d.id] = E.me.mode === 'creative' ? 999 : 0;
          try { E.refreshBar(); } catch (_) {}
          p.style.display = 'none';
          aviso(E, 'En la mano: ' + d.n);
        });
        g.appendChild(bt);
      });
      body.appendChild(g);
      const nota = document.createElement('div');
      nota.style.cssText = 'margin-top:8px;font:700 11px system-ui;color:#444;line-height:1.3';
      nota.textContent = 'Toca un bloque para ponerlo en la mano y luego toca el mundo. En supervivencia necesitas tenerlo: fabrícalo en Recetas.';
      body.appendChild(nota);
      body.appendChild(barraCaliente(E));
    } else {
      pintarRecetas(E, body, pintarTab);
    }
  };
  p.querySelectorAll('.tb button').forEach(bt => bt.addEventListener('click', () => {
    tab = bt.dataset.t;
    p.querySelectorAll('.tb button').forEach(o => o.classList.toggle('on', o === bt));
    pintarTab();
  }));
  p.querySelector('#mcxClose').addEventListener('click', () => { p.style.display = 'none'; });
  p.addEventListener('click', e => { if (e.target === p) p.style.display = 'none'; });
  b.addEventListener('click', () => {
    try { E.brk.holding = false; } catch (_) {}
    pintarTab(); p.style.display = 'flex';
  });
  const ponerEntrada = () => {
    /* v742 - Sam: la mochila parpadeaba. Esta fila se metia cada 900 ms y
       panel-limpio.js la quitaba cada 400 ms: la ventana saltaba sin parar.
       Si el panel ya la quito a proposito, no se vuelve a meter. */
    if (window.__mcPanelLimpio) return;
    const inv = document.getElementById('inv'); if (!inv) return;
    if (document.getElementById('mcxOpen')) return;
    const cl = document.getElementById('invclose'); if (!cl) return;
    const bt = document.createElement('button');
    bt.id = 'mcxOpen'; bt.textContent = 'Bloques nuevos y recetas';
    bt.style.cssText = 'margin-top:8px;width:100%;padding:11px;font:800 15px system-ui;border:0;border-radius:6px;background:#4a6a8a;color:#fff;touch-action:manipulation';
    bt.addEventListener('click', () => { inv.style.display = 'none'; try { W.MCX_PANEL.abrir(); } catch (_) {} });
    cl.parentNode.insertBefore(bt, cl);
  };
  setInterval(ponerEntrada, 900); ponerEntrada();
  W.MCX_PANEL = { abrir: (t) => { if (window.__mc36EnMano && window.__mc36EnMano()) return; if (t) { tab = t; p.querySelectorAll('.tb button').forEach(o => o.classList.toggle('on', o.dataset.t === t)); } pintarTab(); p.style.display = 'flex'; }, cerrar: () => { p.style.display = 'none'; } };
}

/* ------------------------------------------- pantalla de recetas (estilo MC) */
let CAT = 'todas', SEL = 0;
function CATS() {
  return [
    { id: 'todas', n: 'Todas', ic: T_AREN.id },
    { id: 'constr', n: 'Constr.', ic: T_EP[0].id },
    { id: 'piedras', n: 'Piedras', ic: T_AREN.id },
    { id: 'bloques', n: 'Bloques', ic: T_BDIA.id },
    { id: 'fundir', n: 'Fundir', ic: T_OROB.id }
  ];
}
function catDe(r) {
  if (/^Fundir/.test(r.nombre)) return 'fundir';
  if (/^Bloque/.test(r.nombre)) return 'bloques';
  if (/^(Arenisca|M.rmol)/.test(r.nombre)) return 'piedras';
  return 'constr';
}
function barraCaliente(E) {
  const bar = document.createElement('div'); bar.className = 'bar';
  for (let i = 0; i < 9; i++) {
    const t = E.me.hot[i];
    const bt = document.createElement('button');
    if (i === E.me.slot) bt.className = 'on';
    if (t) {
      bt.appendChild(iconoDe(E, t, 16));
      const q = E.me.inv[t] || 0;
      if (q > 0) { const n = document.createElement('span'); n.className = 'qn'; n.textContent = q; bt.appendChild(n); }
      bt.title = (E.TYPES[t] && E.TYPES[t].n) || '';
    }
    bt.addEventListener('click', () => {
      E.me.slot = i; try { E.refreshBar(); } catch (_) {}
      bar.querySelectorAll('button').forEach((o, j) => o.classList.toggle('on', j === i));
    });
    bar.appendChild(bt);
  }
  return bar;
}
function pintarRecetas(E, body, repintar) {
  /* 13 dic - los nombres se congelaban al armar las recetas, antes de que
     botiquin.js registrara sus objetos, y salian como «?». Se refrescan aqui. */
  RECETAS.forEach(r => { r.ing.forEach(q => { q.n = T(E, q.t); }); r.out.n = T(E, r.out.t); });
  const lista = RECETAS.map((r, i) => ({ r: r, i: i })).filter(o => CAT === 'todas' || catDe(o.r) === CAT);
  if (!lista.some(o => o.i === SEL)) SEL = lista.length ? lista[0].i : 0;
  const r = RECETAS[SEL];

  const wrap = document.createElement('div');
  const cc0 = CATS().find(c => c.id === CAT);
  const tit = document.createElement('div'); tit.className = 'crt';
  tit.textContent = CAT === 'todas' ? 'Todas las recetas' : ('Recetas: ' + (cc0 ? cc0.n : ''));
  wrap.appendChild(tit);

  const mid = document.createElement('div'); mid.className = 'crMid';

  const cats = document.createElement('div'); cats.className = 'cats';
  CATS().forEach(c => {
    const bt = document.createElement('button');
    if (c.id === CAT) bt.className = 'on';
    bt.appendChild(iconoDe(E, c.ic, 16));
    const sp = document.createElement('span'); sp.textContent = c.n; bt.appendChild(sp);
    bt.addEventListener('click', () => { CAT = c.id; repintar(); });
    cats.appendChild(bt);
  });

  let pintarDesc = null;
  const grid = document.createElement('div'); grid.className = 'rgrid';
  lista.forEach(o => {
    const bt = document.createElement('button');
    if (o.i === SEL) bt.className = 'on';
    bt.title = o.r.nombre;
    bt.appendChild(iconoDe(E, o.r.out.t, 16));
    if (o.r.out.c > 1) { const cn = document.createElement('span'); cn.className = 'cn'; cn.textContent = o.r.out.c; bt.appendChild(cn); }
    bt.addEventListener('click', () => { SEL = o.i; repintar(); });
    bt.addEventListener('mouseenter', () => { if (pintarDesc) pintarDesc(o.r); });
    grid.appendChild(bt);
  });
  grid.addEventListener('mouseleave', () => { if (pintarDesc) pintarDesc(r); });

  const craft = document.createElement('div'); craft.className = 'craft';
  const puede = E.me.mode === 'creative' || alcanza(E, r);
  const fab = document.createElement('button');
  fab.className = 'fab' + (puede ? ' ok' : ''); fab.textContent = 'Fabricar';
  fab.addEventListener('click', () => { const res = fabricar(E, r); aviso(E, res); repintar(); });
  craft.appendChild(fab);

  const cg = document.createElement('div'); cg.className = 'cg';
  for (let i = 0; i < 9; i++) {
    const cel = document.createElement('div');
    const q = r.ing[i];
    if (q) {
      cel.appendChild(iconoDe(E, q.t, 16));
      const cn = document.createElement('span'); cn.className = 'cn'; cn.textContent = q.c; cel.appendChild(cn);
      cel.title = q.n;
    }
    cg.appendChild(cel);
  }
  craft.appendChild(cg);
  const fl = document.createElement('div'); fl.className = 'fl'; fl.textContent = '\u2193'; craft.appendChild(fl);
  const res = document.createElement('div'); res.className = 'res';
  res.appendChild(iconoDe(E, r.out.t, 16));
  if (r.out.c > 1) { const cn = document.createElement('span'); cn.className = 'cn'; cn.textContent = r.out.c; res.appendChild(cn); }
  craft.appendChild(res);
  const nm = document.createElement('div'); nm.className = 'rname';
  nm.textContent = r.nombre + (r.variantes ? ' (' + 'NESO'[r.varSel || 0] + ')' : '');
  craft.appendChild(nm);
  if (r.variantes) {
    const gi = document.createElement('div'); gi.className = 'gi';
    r.variantes.forEach((v, i) => {
      const vb = document.createElement('button'); vb.textContent = 'NESO'[i];
      if (i === r.varSel) vb.className = 'on';
      vb.addEventListener('click', () => { r.varSel = i; repintar(); });
      gi.appendChild(vb);
    });
    craft.appendChild(gi);
  }
  const ing = document.createElement('div'); ing.className = 'ring';
  ing.textContent = r.ing.map(q => q.n + ' x' + q.c).join(' + ') + ' \u2192 ' + r.out.n + ' x' + r.out.c;
  craft.appendChild(ing);
  pintarDesc = (rr) => {
    nm.textContent = rr.nombre + (rr.variantes ? ' (' + 'NESO'[rr.varSel || 0] + ')' : '');
    ing.textContent = rr.ing.map(q => q.n + ' x' + q.c).join(' + ') + ' \u2192 ' + rr.out.n + ' x' + rr.out.c;
  };
  const cat = document.createElement('div'); cat.className = 'rcat';
  const cc = CATS().find(c => c.id === catDe(r)); cat.textContent = 'Categoría: ' + (cc ? cc.n : '');
  craft.appendChild(cat);

  mid.appendChild(cats); mid.appendChild(grid); mid.appendChild(craft);
  wrap.appendChild(mid);
  wrap.appendChild(barraCaliente(E));
  body.appendChild(wrap);
}

function iconoDe(E, t, px) {
  if (ES.has(t)) return icono(t, px);
  const c = document.createElement('canvas'); c.width = c.height = px || 26; const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const tt = E.TYPES[t];
  /* 13 dic - los objetos nuevos traen su icono dibujado (SVG en datos) y no
     tienen casilla en el atlas: se pintan con su propio icono. */
  if (tt && tt.icono) {
    const im = new Image();
    im.onload = () => { try { g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); } catch (_) {} };
    im.src = tt.icono;
    return c;
  }
  const ti = tt && tt.icon >= 0 ? tt.icon : 3;
  // copiamos del atlas del motor si se puede
  try {
    let src = null;
    E.camera.parent.traverse(o => { if (!src && o.material && o.material.map && o.material.map.image && o.material.map.image.width === 96) src = o.material.map.image; });
    if (src) { g.drawImage(src, (ti % 6) * 16, Math.floor(ti / 6) * 16, 16, 16, 0, 0, c.width, c.height); return c; }
  } catch (_) {}
  g.fillStyle = '#888'; g.fillRect(0, 0, c.width, c.height);
  return c;
}

function aviso(E, t) {
  try {
    const tip = document.getElementById('tip');
    if (tip) { tip.textContent = t; tip.style.opacity = 1; clearTimeout(aviso.t); aviso.t = setTimeout(() => { tip.style.opacity = 0; }, 2600); }
  } catch (_) {}
}

/* ------------------------------------------------------------- recetas */
function T(E, id) { return E.TYPES[id] ? E.TYPES[id].n : '?'; }
function mk(E, ing, out) {
  return {
    ing: ing.map(q => ({ t: q[0], c: q[1], n: T(E, q[0]) })),
    out: { t: out[0], c: out[1], n: T(E, out[0]) },
    nombre: ''
  };
}
let RECETAS = [];
function armarRecetas(E) {
  const r = [];
  const add = (nombre, ing, out, variantes) => {
    const o = mk(E, ing, out); o.nombre = nombre; o.varSel = 0;
    if (variantes) { o.variantes = variantes; o.baseOut = out[0]; }
    r.push(o); return o;
  };
  add('Arenisca', [[6, 4]], [T_AREN.id, 1]);                    // 4 arena -> arenisca
  add('Mármol', [[3, 4]], [20, 1]);                             // 4 piedra -> mármol (bloque del motor)
  add('Fundir mena de oro', [[T_MORO.id, 1]], [T_OROB.id, 1]);
  add('Fundir mena de diamante', [[T_MDIA.id, 1]], [T_DIAM.id, 1]);
  add('Bloque de oro', [[T_OROB.id, 4]], [24, 1]);               // 4 oro en bruto -> Oro del motor
  add('Bloque de diamante', [[T_DIAM.id, 4]], [T_BDIA.id, 1]);
  add('Escaleras de piedra', [[12, 6]], [T_EP[0].id, 4], T_EP.map(x => x.id));
  add('Escaleras de madera', [[11, 6]], [T_EM[0].id, 4], T_EM.map(x => x.id));
  add('Barandillas de madera', [[11, 6]], [T_BAR.id, 4]);
  add('Fundir mena de hierro', [[T_HIERRO.id, 1]], [T_LINGOTE.id, 1]);
  add('Manzana dorada', [[24, 1], [92, 1]], [93, 1]);   // 1 oro + 1 manzana -> manzana dorada
  add('Poción de regeneración', [[94, 1], [91, 2]], [95, 1]); // 1 escama + 2 hierbas -> poción
  add('Silla', [[100, 3], [57, 1]], [101, 1]);          // 3 cuero + 1 lingote de hierro, como Minecraft
  add('Adoquín', [[3, 1]], [12, 1]);                     // 1 piedra -> 1 adoquín (manual)
  add('Tierra', [[1, 1]], [2, 1]);                      // 1 pasto -> 1 tierra (manual)
  RECETAS = r;
}
function alcanza(E, r) {
  return r.ing.every(q => (E.me.inv[q.t] || 0) >= q.c);
}
function fabricar(E, r) {
  const creative = E.me.mode === 'creative';
  if (!creative && !alcanza(E, r)) return 'Faltan materiales';
  if (!creative) r.ing.forEach(q => { E.me.inv[q.t] = (E.me.inv[q.t] || 0) - q.c; });
  const outId = r.variantes ? r.variantes[r.varSel || 0] : r.out.t;
  if (!creative) E.addInv(outId, r.out.c);
  else if (E.me.inv[outId] === undefined) E.me.inv[outId] = 999;
  try { E.refreshBar(); E.buildInv(); } catch (_) {}
  return 'Fabricado: ' + E.TYPES[outId].n + ' ×' + r.out.c;
}

/* --------------------------------------------- enganches de la interfaz */
function engancharBarra(E) {
  const bar = document.getElementById('bar');
  if (!bar) return;
  const pinta = () => {
    [...bar.children].forEach((bt, i) => {
      const t = E.me.hot[i];
      /* casilla vacia: se deja vacia de verdad, sin numero ni icono */
      if (!t) { if (bt.innerHTML) bt.innerHTML = ''; if (bt.style.display !== 'none') bt.style.display = 'none'; return; }
      if (!ES.has(t)) return;
      if (bt.dataset.mcx === String(t) && bt.querySelector('canvas.mcxi')) return;
      bt.innerHTML = '';
      const c = icono(t, 16); c.className = 'mcxi';
      c.style.width = '100%'; c.style.height = '100%'; c.style.imageRendering = 'pixelated';
      bt.appendChild(c);
      bt.dataset.mcx = String(t);
      if (E.me.mode !== 'creative') {
        const n = E.me.inv[t] || 0;
        /* sin cantidad no se pinta un "0": la casilla se ve apagada y limpia */
        if (n > 0) {
          const d = document.createElement('div');
          d.textContent = n;
          d.style.cssText = 'position:absolute;right:3px;bottom:1px;font:800 12px sans-serif;color:#fff;text-shadow:1px 1px 0 #000';
          bt.style.position = 'relative'; bt.appendChild(d);
        }
        bt.style.opacity = n ? 1 : .45;
      }
    });
  };
  new MutationObserver(pinta).observe(bar, { childList: true, subtree: true });
  pinta();
  setInterval(pinta, 800);
}

function engancharInventario(E) {
  const grid = document.getElementById('invgrid');
  if (!grid) return;
  const pinta = () => {
    if (grid.querySelector('#mcxInvHead')) return;
    const h = document.createElement('div');
    h.id = 'mcxInvHead';
    h.textContent = 'Bloques nuevos';
    h.style.cssText = 'grid-column:1/-1;font:800 12px system-ui;color:#333;margin-top:4px';
    grid.appendChild(h);
    D.forEach(d => {
      const bt = document.createElement('button');
      bt.appendChild(icono(d.id, 16));
      const l = document.createElement('div');
      l.textContent = d.n.replace(' de madera', '').replace(' de piedra', '');
      l.style.cssText = 'font:800 9px/10px sans-serif;color:#fff;text-shadow:1px 1px 0 #000;position:absolute;left:1px;right:1px;bottom:1px;text-align:center;background:#0006;overflow:hidden;white-space:nowrap;text-overflow:ellipsis';
      bt.style.position = 'relative'; bt.appendChild(l);
      bt.addEventListener('click', () => {
        /* Sam (11 dic 05:19): tocar un bloque NO lo mete en la barra. Se
           elige y solo entra con el boton PONER EN LA BARRA. */
        window.__invPick = d.id;
        try { if (window.__invPinta) window.__invPinta(); } catch (_) {}
        try { grid.querySelectorAll('button').forEach(x => { if (x.id !== 'invPoner') x.style.outline = ''; }); } catch (_) {}
        bt.style.outline = '3px solid #7fd8ff';
      });
      grid.appendChild(bt);
    });
  };
  new MutationObserver(() => { pinta(); }).observe(grid, { childList: true });
  pinta();
}

/* ------------------------------------------------------------ demo/taller */
function demo(E, cx, cz) {
  const x0 = Math.floor(cx === undefined ? E.me.x + 3 : cx);
  const z0 = Math.floor(cz === undefined ? E.me.z - 4 : cz);
  const y0 = Math.floor(E.me.y);
  const S = (x, y, z, t) => E.setBlock(x, y, z, t);
  // plataforma de piedra
  for (let x = x0; x < x0 + 11; x++) for (let z = z0; z < z0 + 9; z++) S(x, y0 - 1, z, 3);
  // escalera de piedra que sube hacia el norte (4 peldaños)
  for (let i = 0; i < 4; i++) S(x0 + 1, y0 + i, z0 + 6 - i, T_EP[0].id);
  for (let x = x0; x <= x0 + 2; x++) S(x, y0 + 4, z0 + 2, 3);
  // escalera de madera hacia el este
  for (let i = 0; i < 4; i++) S(x0 + 5 + i, y0 + i, z0 + 1, T_EM[1].id);
  // borde con barandales (borde sur de la plataforma alta)
  for (let x = x0; x <= x0 + 2; x++) S(x, y0 + 4, z0 + 5, T_BAR.id);
  S(x0 + 3, y0 + 4, z0 + 5, T_BAR.id);
  // vitrina de bloques nuevos
  const fila = [T_AREN.id, T_MORO.id, T_MDIA.id, T_OROB.id, T_DIAM.id, T_BDIA.id];
  fila.forEach((t, i) => S(x0 + 5 + (i % 3) * 2, y0, z0 + 3 + Math.floor(i / 3) * 2, t));
  S(x0 + 5, y0 + 1, z0 + 3, 20);   // mármol del motor
  S(x0 + 7, y0 + 1, z0 + 3, 24);   // oro trabajado del motor
  aviso(E, 'Vitrina lista: escaleras, barandal y bloques nuevos');
}
function limpiar(E, cx, cz) {
  // borra los bloques del módulo cerca del jugador
  const R = 26, px = Math.floor(cx === undefined ? E.me.x : cx), pz = Math.floor(cz === undefined ? E.me.z : cz);
  let n = 0;
  for (let x = px - R; x <= px + R; x++) for (let z = pz - R; z <= pz + R; z++) for (let y = 0; y < 48; y++) {
    const t = E.get(x, y, z);
    if (t && ES.has(t)) { E.setBlock(x, y, z, 0); n++; }
  }
  aviso(E, 'Quitados ' + n + ' bloques del módulo');
  return n;
}
/* 13 dic - el hierro se siembra aparte y con su propia marca: los mundos que
   ya estaban sembrados (oro, diamante, arenisca) reciben el hierro la primera
   vez que se abren despues de esta version, y no se repite nunca mas. */
/* 13 dic - siembra de minerales alrededor del jugador, uno por uno y cada uno
   con SU marca. Antes el oro, el diamante y la arenisca tenian una funcion que
   nadie llamaba, asi que esos mundos no tenian ni una mena. Reglas:
   - solo donde hay piedra o tierra Y los seis vecinos son solidos (no toca nada
     construido ni lo excavado, porque ahi siempre hay aire al lado);
   - solo alrededor del jugador, porque el resto del mapa no esta cargado;
   - la marca NO se pone si no se ha puesto nada, para que se reintente. */
const MINERALES = [
  { k: 'hierro',   id: 56, marca: 'mc_hierro_sembrado',   vetas: 120, y0: 4, y1: 22, min: 20 },
  { k: 'oro',      id: 41, marca: 'mc_oro_sembrado_v2',      vetas: 90,  y0: 3, y1: 18, min: 12 },
  { k: 'diamante', id: 42, marca: 'mc_diamante_sembrado_v2', vetas: 45,  y0: 2, y1: 9,  min: 6 },
  { k: 'arenisca', id: 40, marca: 'mc_arenisca_sembrada_v2', vetas: 60,  y0: 3, y1: 14, min: 10 }
];

function sembrarMineral(E, cfg) {
  try { if (localStorage.getItem(cfg.marca)) return 0; } catch (e) {}
  if (!E || !E.me || !(E.me.y > 1)) return 0;
  const rnd = mulberry(20261213 + cfg.id * 977 + (Math.floor(Date.now() / 60000) % 100000));
  const R = 44, px = Math.floor(E.me.x), pz = Math.floor(E.me.z);
  let puestas = 0;
  const pon = (x, y, z, t) => {
    const cur = E.get(x, y, z);
    if (cur !== 3 && cur !== 2) return;
    const vec = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for (let k = 0; k < vec.length; k++) {
      const v = E.get(x + vec[k][0], y + vec[k][1], z + vec[k][2]);
      if (!v) return;
    }
    E.setBlock(x, y, z, t); puestas++;
  };
  for (let v = 0; v < cfg.vetas; v++) {
    const x = px - R + Math.floor(rnd() * R * 2), z = pz - R + Math.floor(rnd() * R * 2);
    const y = cfg.y0 + Math.floor(rnd() * (cfg.y1 - cfg.y0));
    const n = 2 + Math.floor(rnd() * 4);
    for (let i = 0; i < n; i++) pon(x + Math.floor(rnd() * 3) - 1, y + Math.floor(rnd() * 2), z + Math.floor(rnd() * 3) - 1, cfg.id);
  }
  if (puestas >= cfg.min) { try { localStorage.setItem(cfg.marca, '1'); } catch (e) {} }
  log('sembrado ' + cfg.k + ': ' + puestas);
  return puestas;
}

function sembrarHierro(E) {
  let total = 0;
  MINERALES.forEach(c => { try { total += sembrarMineral(E, c); } catch (e) { err(e); } });
  return total;
}

function sembrarPendientes(E) {
  let total = 0;
  MINERALES.forEach(c => {
    try { if (!localStorage.getItem(c.marca)) total += sembrarMineral(E, c); } catch (e) {}
  });
  return total;
}

// minas: siembra menas y arenisca bajo tierra (una vez)
function sembrar(E) {
  const rnd = mulberry(20261209);
  let puestas = 0;
  const pon = (x, y, z, t) => {
    const cur = E.get(x, y, z);
    if (cur !== 3 && cur !== 2) return;
    E.setBlock(x, y, z, t); puestas++;
  };
  for (let v = 0; v < 160; v++) {           // vetas de mena de oro
    const x = 4 + Math.floor(rnd() * 312), z = 4 + Math.floor(rnd() * 312), y = 3 + Math.floor(rnd() * 16);
    const n = 2 + Math.floor(rnd() * 4);
    for (let i = 0; i < n; i++) pon(x + Math.floor(rnd() * 3) - 1, y + Math.floor(rnd() * 2), z + Math.floor(rnd() * 3) - 1, T_MORO.id);
  }
  for (let v = 0; v < 70; v++) {            // vetas de mena de diamante (hondo)
    const x = 4 + Math.floor(rnd() * 312), z = 4 + Math.floor(rnd() * 312), y = 2 + Math.floor(rnd() * 8);
    const n = 1 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) pon(x + Math.floor(rnd() * 3) - 1, y + Math.floor(rnd() * 2), z + Math.floor(rnd() * 3) - 1, T_MDIA.id);
  }
  for (let v = 0; v < 120; v++) {           // bolsas de arenisca
    const x = 4 + Math.floor(rnd() * 312), z = 4 + Math.floor(rnd() * 312), y = 3 + Math.floor(rnd() * 14);
    const n = 3 + Math.floor(rnd() * 5);
    for (let i = 0; i < n; i++) pon(x + Math.floor(rnd() * 3) - 1, y + Math.floor(rnd() * 3) - 1, z + Math.floor(rnd() * 3) - 1, T_AREN.id);
  }
  return puestas;
}


/* ------------------------------------------- guardia del barandal
   El motor sube solo cualquier bloque de 1 de alto (auto-escalón), así que un
   barandal de 1 cubo se podría pisar y luego caer. Esta guardia devuelve al
   jugador a la última posición segura si queda parado sobre un barandal:
   el barandal se comporta como una valla que no se puede trepar. */
let _seguro = null;
function guardia(E) {
  const m = E.me;
  if (!m || m.dead || m.fly || m.swim) { _seguro = null; return; }
  const bajo = E.get(Math.floor(m.x), Math.floor(m.y - 0.02), Math.floor(m.z));
  if (BARANDALES.has(bajo)) {
    if (_seguro) { m.x = _seguro.x; m.z = _seguro.z; m.y = _seguro.y; m.vx = 0; m.vz = 0; m.vy = 0; m.ground = true; }
    return;
  }
  if (m.ground) _seguro = { x: m.x, y: m.y, z: m.z };
}
function bucleGuarda(E) { const f = () => { try { guardia(E); } catch (_) {} requestAnimationFrame(f); }; requestAnimationFrame(f); }

/* ------------------------------------------- escena de prueba (vitrina) */
function vitrina(E) {
  const g = E.get, S = (x, y, z, t) => E.setBlock(x, y, z, t);
  E.teleportTo(240, 240);
  const x0 = 236, z0 = 226, y0 = Math.floor(E.me.y);
  for (let x = x0 - 6; x <= x0 + 36; x++) for (let z = z0 - 6; z <= z0 + 24; z++) {
    for (let y = y0; y < y0 + 16; y++) if (g(x, y, z)) S(x, y, z, 0);
    S(x, y0 - 1, z, 3);
  }
  // A · vitrina de bloques nuevos (2 grupos de 4)
  const fila = [T_AREN.id, T_MORO.id, T_MDIA.id, T_OROB.id, T_DIAM.id, T_BDIA.id, 20, 24];
  [2, 3, 4, 5, 8, 9, 10, 11].forEach((dx, i) => S(x0 + dx, y0, z0 + 2, fila[i]));
  // B · escalera de piedra (3 de ancho) + plataforma con barandales al borde
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) S(x0 + 18 + k, y0 + i, z0 + 11 - i, T_EP[0].id);
  for (let x = x0 + 18; x <= x0 + 20; x++) for (let z = z0 + 5; z <= z0 + 7; z++) S(x, y0 + 4, z, 3);
  for (let x = x0 + 18; x <= x0 + 20; x++) S(x, y0 + 5, z0 + 5, T_BAR.id);
  // C · las 4 orientaciones, piedra y madera
  [T_EP[0].id, T_EP[1].id, T_EP[2].id, T_EP[3].id].forEach((t, i) => S(x0 + 2 + i, y0, z0 + 18, t));
  [T_EM[0].id, T_EM[1].id, T_EM[2].id, T_EM[3].id].forEach((t, i) => S(x0 + 2 + i, y0, z0 + 20, t));
  // D · escalera de madera (3 de ancho) que sube al este
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) S(x0 + 30 + i, y0 + i, z0 + 10 + k, T_EM[1].id);
  return { x0: x0, y0: y0, z0: z0 };
}

/* --------------------------------------------------------------- API */
function api(E) {
  armarRecetas(E);
  window.__mcNombreBloque = function (t) { try { return (E.TYPES[t] || {}).n || null; } catch (_) { return null; } };
  return {
    tipos: D.map(d => ({ id: d.id, n: d.n, forma: d.forma })),
    recetas: () => RECETAS.map(r => ({ nombre: r.nombre, ing: r.ing, out: r.out })),
    inventario: () => E.me.inv,
    dar: (t, n) => { E.addInv(t, n || 1); try { E.buildInv(); } catch (_) {} },
    darTodo: () => { ES_TODOS.forEach(t => { if (E.me.inv[t] === undefined) E.me.inv[t] = 64; }); try { E.refreshBar(); E.buildInv(); } catch (_) {} },
    demo: () => demo(E),
    escena: () => vitrina(E),
    limpiar: () => limpiar(E),
    sembrar: () => sembrar(E),
    sembrarHierro: () => sembrarHierro(E),
    sembrarPendientes: () => sembrarPendientes(E),
    panel: (t) => W.MCX_PANEL.abrir(t),
    ponerEnMano: (t) => { E.me.hot[E.me.slot] = t; try { E.refreshBar(); } catch (_) {} },
    celdas: () => MAPA.size,
    recetasRaw: () => RECETAS,
    fabricar: (i) => fabricar(E, RECETAS[i]),
    E: E
  };
}

/* --------------------------------------------------------------- arranque */
if (!boot()) {
  let n = 0;
  const t = setInterval(() => {
    if (boot() || ++n > 600) clearInterval(t);
  }, 100);
}
})();

/* picos.js - 13 dic 2026
   ------------------------------------------------------------------------
   HERRAMIENTAS CON NIVEL (Parte A), como Minecraft.

   Que hace:
   1) Registra los objetos nuevos: Palo y los picos de madera, hierro y diamante.
      El pico de piedra es el que ya existia (id 16), renombrado en el motor.
   2) Pone los niveles: madera 0, piedra 1, hierro 2, diamante 3.
   3) Decide que bloque suelta material y cual no. El motor pregunta a
      window.__mcCosecha(b) antes de meter el bloque en la mochila y a
      window.__mcFactorNivel(b) para la velocidad de picado.
   4) Anade las recetas a la mesa: palos, y los cuatro picos (2 palos + 3 del
      material), mas la fundicion de mena de hierro.

   Niveles de bloque (los que existen en este juego):
     0  todo lo demas (tierra, piedra, madera, arenisca, oro trabajado...)
     1  mena de hierro
     2  mena de oro, mena de diamante
   Un pico por debajo del nivel rompe LENTO (0.3x) y no suelta nada.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcPicos) return;
  window.__mcPicos = 1;
  var W = window;

  /* ---- ids nuevos (por encima de los del botiquin, 90-95, y del hierro 56-57) */
  var ID_PALO = 96, ID_MADERA = 97, ID_HIERRO = 98, ID_DIAMANTE = 99;

  function svg(inner) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">' + inner + '</svg>');
  }
  /* pico: mango de madera en diagonal y cabeza del color del material */
  function iconoPico(color, borde) {
    return svg('<rect x="7" y="6.4" width="1.8" height="9" rx="0.6" fill="#9a6a2c" stroke="#5a3a15" stroke-width="0.5" transform="rotate(-40 7.9 10.9)"/>' +
      '<path d="M2.4 8.6c1.7-3.8 4.6-5.9 8.4-6.5l2.9 2.6c-3.2.6-5.9 2.4-7.6 5.3z" fill="' + color + '" stroke="' + borde + '" stroke-width="0.6"/>');
  }
  var svgPalo = svg('<rect x="7.1" y="1.6" width="1.8" height="12.8" rx="0.6" fill="#9a6a2c" stroke="#5a3a15" stroke-width="0.6"/>');

  /* 13 dic - Sam aprobo el cuero con botin de verdad y la silla de montar. */
  var svgCuero = svg('<path d="M2.6 4.2h10.8l-1.3 3.1 1.3 3.1H2.6l1.3-3.1z" fill="#b5762f" stroke="#6d431a" stroke-width="0.7"/>');
  var svgSilla = svg('<path d="M3 9.6c0-2.6 2.2-4.6 5-4.6s5 2 5 4.6z" fill="#b5762f" stroke="#6d431a" stroke-width="0.7"/><rect x="2.2" y="9.6" width="11.6" height="1.8" rx="0.6" fill="#6d431a"/>');

  var TIPOS = [
    [ID_PALO, { n: 'Palo', icono: svgPalo }],
    [ID_MADERA, { n: 'Pico de madera', tool: 'pick', dur: 59, nivel: 0, icono: iconoPico('#b98a4a', '#6b4a20') }],
    [ID_HIERRO, { n: 'Pico de hierro', tool: 'pick', dur: 250, nivel: 2, icono: iconoPico('#d8d8dd', '#6f6f78') }],
    [ID_DIAMANTE, { n: 'Pico de diamante', tool: 'pick', dur: 1561, nivel: 3, icono: iconoPico('#5fe0e6', '#1f7f86') }],
    [100, { n: 'Cuero', icono: svgCuero }],
    [101, { n: 'Silla', icono: svgSilla }]
  ];

  /* ---- niveles de bloque ---- */
  var NIVEL_BLOQUE = {};
  NIVEL_BLOQUE[56] = 1;   // mena de hierro
  NIVEL_BLOQUE[41] = 2;   // mena de oro
  NIVEL_BLOQUE[42] = 2;   // mena de diamante

  function nivelEnMano() {
    try {
      var w = W.__w, id = w.me.hot[w.me.slot], t = w.TYPES[id];
      if (t && t.tool === 'pick') return t.nivel | 0;
    } catch (e) {}
    return 0;
  }

  W.__mcCosecha = function (b) {
    var req = NIVEL_BLOQUE[b] || 0;
    if (!req) return true;
    return nivelEnMano() >= req;
  };
  W.__mcFactorNivel = function (b) {
    var req = NIVEL_BLOQUE[b] || 0;
    if (!req) return 1;
    return nivelEnMano() >= req ? 1 : 0.3;
  };

  /* ---- recetas ---- */
  function nombreDe(id) {
    try { var t = W.__w.TYPES[id]; return (t && t.n) || '?'; } catch (e) { return '?'; }
  }
  function pieza(q) { return { t: q[0], c: q[1], n: nombreDe(q[0]) }; }

  var RECETAS_NUEVAS = [
    ['Palo', [[11, 2]], [ID_PALO, 4]],                                  // 2 tablones -> 4 palos
    ['Pico de madera', [[ID_PALO, 2], [11, 3]], [ID_MADERA, 1]],        // 2 palos + 3 tablones
    ['Pico de piedra', [[ID_PALO, 2], [12, 3]], [16, 1]],               // 2 palos + 3 adoquin
    ['Pico de hierro', [[ID_PALO, 2], [57, 3]], [ID_HIERRO, 1]],        // 2 palos + 3 hierro
    ['Pico de diamante', [[ID_PALO, 2], [44, 3]], [ID_DIAMANTE, 1]]     // 2 palos + 3 diamante
  ];

  function ponerRecetas() {
    var arr = (W.MCX && W.MCX.recetasRaw) ? W.MCX.recetasRaw() : null;
    if (!arr) return false;
    RECETAS_NUEVAS.forEach(function (r) {
      var ya = arr.some(function (x) { return x.nombre === r[0]; });
      if (ya) return;
      arr.push({ ing: r[1].map(pieza), out: pieza(r[2]), nombre: r[0] });
    });
    return true;
  }

  function registrar() {
    var w = W.__w;
    if (!w || !w.TYPES) return false;
    TIPOS.forEach(function (p) { if (!w.TYPES[p[0]]) w.TYPES[p[0]] = p[1]; });
    return true;
  }

  /* el modulo de bloques monta cuando el motor esta listo: esperamos a MCX */
  var intentos = 0;
  var t = setInterval(function () {
    intentos++;
    var ok = registrar();
    if (ok && W.MCX && W.MCX.listo && ponerRecetas()) {
      clearInterval(t);
      try { console.log('[picos] listo: niveles y recetas puestas'); } catch (e) {}
    }
    if (intentos > 240) clearInterval(t);   // 2 minutos y se rinde
  }, 500);

  window.__mcPicosInfo = function () {
    var w = W.__w;
    return {
      nivelEnMano: nivelEnMano(),
      enMano: w ? (w.TYPES[w.me.hot[w.me.slot]] || {}).n || null : null,
      niveles: { 'Mena de hierro': 1, 'Mena de oro': 2, 'Mena de diamante': 2 }
    };
  };
})();

/* ===== botin-cuero (mismo archivo: el flujo de archivo nuevo fallo) ===== */
/* botin-cuero.js - 13 dic 2026
   ------------------------------------------------------------------------
   Sam aprobo el cuero, y con botin de verdad: matar una vaca suelta cuero al
   suelo y se recoge al pasar cerca. Nada de pintar la silla de marron.

   Este archivo NO toca el motor. El motor ya avisa cuando un animal muere:
   lanza el evento "mc:mobmuere" con {kind, x, y, z}. Aqui solo se escucha.
   - Si el animal es una vaca, se suelta 1 o 2 de cuero, como en Minecraft.
   - Cada cuero se ve como un trocito marron en el suelo, en la escena del
     juego, igual que las monturas.
   - Cuando el jugador pasa a menos de 1.6 m, el cuero desaparece del suelo y
     entra en la mochila con __w.addInv(CUERO, n).
   - Si nadie lo recoge en 2 minutos, se borra, para no llenar el mundo.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcBotin) return;
  window.__mcBotin = 1;

  var CUERO = 100;          // id del objeto Cuero (lo registra bloques-extra.js)
  var RECOGE = 1.6;         // metros a los que se recoge
  var DURA = 120000;        // ms que aguanta en el suelo
  var sueltos = [];

  function W() { try { return window.__w; } catch (e) { return null; } }
  function ME() { var w = W(); return w && w.me ? w.me : null; }
  function T3() { try { return window.THREE; } catch (e) { return null; } }

  /* la escena del juego, igual que la encuentra monturas.js */
  function escena() {
    try {
      if (window.__biblioteca && window.__biblioteca.escena) return window.__biblioteca.escena;
      var w = W(), c = w && w.camera;
      if (c && c.parent) return c.parent;
      if (window.__samAvatar && window.__samAvatar.escena) return window.__samAvatar.escena;
    } catch (e) {}
    return null;
  }

  function aviso(t) {
    try {
      if (typeof window.showTip === 'function') { window.showTip(t); return; }
      if (typeof window.__franja === 'function') { window.__franja(t, { prio: 1 }); return; }
      var w = W();
      if (w && typeof w.aviso === 'function') w.aviso(t);
    } catch (e) {}
  }

  /* el trocito de cuero en el suelo */
  function pintar(x, y, z) {
    var T = T3(), sc = escena();
    if (!T || !sc) return null;
    try {
      var g = new T.Group();
      var m = new T.Mesh(new T.BoxGeometry(0.34, 0.16, 0.24), new T.MeshBasicMaterial({ color: 0xb5762f }));
      g.add(m);
      g.position.set(x, (y || 0) + 0.28, z);
      sc.add(g);
      return g;
    } catch (e) { return null; }
  }

  function borrar(o) {
    try { if (o.g && o.g.parent) o.g.parent.remove(o.g); } catch (e) {}
    o.g = null;
  }

  function soltar(kind, x, y, z) {
    if (kind !== 'cow') return;
    if (typeof x !== 'number' || typeof z !== 'number') return;
    var n = 1 + (Math.random() < 0.5 ? 1 : 0);      // 1 o 2, como Minecraft
    sueltos.push({ x: x, y: y || 0, z: z, n: n, g: pintar(x, y, z), t: Date.now() });
  }

  function tick() {
    var p = ME();
    if (!p) return;
    var ahora = Date.now(), w = W();
    for (var i = sueltos.length - 1; i >= 0; i--) {
      var o = sueltos[i];
      if (ahora - o.t > DURA) { borrar(o); sueltos.splice(i, 1); continue; }
      if (!o.g) o.g = pintar(o.x, o.y, o.z);       // si la escena no estaba lista, se pinta ahora
      var dx = p.x - o.x, dz = p.z - o.z;
      if (dx * dx + dz * dz > RECOGE * RECOGE) continue;
      if (Math.abs((p.y || 0) - o.y) > 2) continue;
      var metido = false;
      try { w.addInv(CUERO, o.n); metido = true; } catch (e) {}
      if (!metido) continue;                        // si no se pudo meter, se queda en el suelo
      aviso('+' + o.n + ' Cuero');
      borrar(o);
      sueltos.splice(i, 1);
    }
  }

  try { window.addEventListener('mc:mobmuere', function (ev) { try { var d = ev && ev.detail; if (d) soltar(d.kind, d.x, d.y, d.z); } catch (e) {} }); } catch (e) {}
  setInterval(tick, 200);

  /* para medir desde fuera sin adivinar */
  window.__mcBotinEstado = function () {
    return { sueltos: sueltos.map(function (o) { return { x: +o.x.toFixed(2), y: +o.y.toFixed(2), z: +o.z.toFixed(2), n: o.n }; }) };
  };
})();
