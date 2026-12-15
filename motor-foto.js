/* Mundo Cubos - DE UNA FOTO A UN PERSONAJE DEL JUEGO
   -------------------------------------------------------------------------
   14 dic - Sam: "está dentro del juego, es un modelo que tú estás usando y me
   lo pasaste, no es el juego en sí". El generador de piel desde foto deja de
   ser una pagina aparte: este archivo es parte del juego y hace el trabajo
   adentro, en la misma pantalla.

   Entra una foto, sale una piel de 64x64 en el mapa clasico del juego (el mismo
   que usa "Cargar piel 64x64" y que guarda mc_pieles). Lo que se guarda y como
   se ve el cuerpo lo sigue haciendo la seccion de personajes: aqui solo se
   convierte la foto en piel.

   El motor es el que ya daba buen resultado: se miden los colores reales de la
   persona (pelo, cara, camiseta, manga, pantalon, zapato) sobre la caja de la
   figura, sin promediar la foto entera, y la cara, la ropa y las piernas se
   pintan como bloques planos con la paleta del juego.

   El detector de articulaciones (MediaPipe) es OPCIONAL: si carga, los colores
   se miden en el pecho, la manga, el muslo y el zapato de verdad; si no carga
   (sin red, o tarda), la piel se arma igual con las proporciones de la figura.
   Nada de esto abre otra ventana ni navega a ningun lado.
*/
(function () {
  if (window.__pielDesdeFoto) return;

function limpiarMascara(base) {
  const W = base.width, H = base.height, d = base.data, N = W*H;
  const A = new Uint8Array(N);
  for (let i = 0; i < N; i++) A[i] = d[i*4+3] >= 128 ? 1 : 0;
  /* islas: se queda lo que cuelga del cuerpo principal */
  const marca = new Int32Array(N).fill(-1), pila = new Int32Array(N), areas = [];
  for (let i0 = 0; i0 < N; i0++) {
    if (!A[i0] || marca[i0] >= 0) continue;
    const id = areas.length; let tope = 0, n = 0;
    pila[tope++] = i0; marca[i0] = id;
    while (tope > 0) {
      const i = pila[--tope]; n++;
      const x = i % W, y = (i - x) / W;
      if (x > 0 && A[i-1] && marca[i-1] < 0) { marca[i-1] = id; pila[tope++] = i-1; }
      if (x < W-1 && A[i+1] && marca[i+1] < 0) { marca[i+1] = id; pila[tope++] = i+1; }
      if (y > 0 && A[i-W] && marca[i-W] < 0) { marca[i-W] = id; pila[tope++] = i-W; }
      if (y < H-1 && A[i+W] && marca[i+W] < 0) { marca[i+W] = id; pila[tope++] = i+W; }
    }
    areas.push(n);
  }
  if (areas.length) {
    let mayor = 0; for (const a of areas) if (a > mayor) mayor = a;
    for (let i = 0; i < N; i++) if (A[i] && areas[marca[i]] < mayor * 0.12) A[i] = 0;
  }
  /* el borde de la mascara viene mezclado con el fondo: se come un pixel */
  const B = A.slice();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y*W+x; if (!A[i]) continue;
    if ((x > 0 && !A[i-1]) || (x < W-1 && !A[i+1]) || (y > 0 && !A[i-W]) || (y < H-1 && !A[i+W])) B[i] = 0;
  }
  A.set(B);
  /* huecos de adentro: lo que no se alcanza desde el borde es persona */
  const visto = new Uint8Array(N), cola = new Int32Array(N); let c0 = 0, c1 = 0;
  const mete = i => { if (!visto[i] && !A[i]) { visto[i] = 1; cola[c1++] = i; } };
  for (let x = 0; x < W; x++) { mete(x); mete((H-1)*W + x); }
  for (let y = 0; y < H; y++) { mete(y*W); mete(y*W + W-1); }
  while (c0 < c1) {
    const i = cola[c0++], x = i % W, y = (i - x) / W;
    if (x > 0) mete(i-1); if (x < W-1) mete(i+1);
    if (y > 0) mete(i-W); if (y < H-1) mete(i+W);
  }
  for (let i = 0; i < N; i++) d[i*4+3] = (A[i] || !visto[i]) ? 255 : 0;
}

function recortar(img, mascara) {
  const ESC = 600 / Math.max(img.width, img.height);
  const W = Math.round(img.width * ESC), H = Math.round(img.height * ESC);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.drawImage(img, 0, 0, W, H);
  const base = g.getImageData(0, 0, W, H);
  if (mascara) {
    const m = mascara.getAsFloat32Array(), mw = mascara.width, mh = mascara.height;
    for (let y = 0; y < H; y++) { const my = Math.min(mh-1, Math.floor(y*mh/H));
      for (let x = 0; x < W; x++) { const mx = Math.min(mw-1, Math.floor(x*mw/W));
        let v = m[my*mw+mx]; v = v < 0.14 ? 0 : (v > 0.42 ? 1 : (v-0.14)/0.28);
        base.data[(y*W+x)*4+3] = Math.round(v*255); } }
  }
  limpiarMascara(base);
  return base;
}

/* sin mascara: se saca el fondo por color, tomando el color de las esquinas */

function quitarFondoPorColor(base) {
  const W = base.width, H = base.height, d = base.data;
  const alfa = (x, y) => d[(y*W + x)*4 + 3];
  /* la imagen ya viene recortada: no hay fondo que sacar, y tomarlo negro
     borraria las partes oscuras del personaje */
  if (alfa(2,2) < 128 && alfa(W-3,2) < 128 && alfa(2,H-3) < 128 && alfa(W-3,H-3) < 128) {
    limpiarMascara(base); return;
  }
  const muestra = (x, y) => { const i = (y*W + x)*4; return [d[i], d[i+1], d[i+2]]; };
  const esquinas = [muestra(2,2), muestra(W-3,2), muestra(2,H-3), muestra(W-3,H-3)];
  const ref = [0,0,0];
  for (const c of esquinas) { ref[0]+=c[0]/4; ref[1]+=c[1]/4; ref[2]+=c[2]/4; }
  const tol = 46;
  /* distancia de color, no suma de diferencias: con la suma, un tono de piel
     y un fondo verde de hierba quedan a la misma distancia y se borra la cara */
  for (let i = 0; i < W*H; i++) {
    const j = i*4;
    const dr = d[j]-ref[0], dg = d[j+1]-ref[1], db = d[j+2]-ref[2];
    if (Math.sqrt(dr*dr + dg*dg + db*db) < tol) d[j+3] = 0;
  }
  limpiarMascara(base);
}

/* fondo por borde: se llena desde el marco comparando cada pixel con el vecino
   del que viene, asi se come un fondo con degradado o con varios colores
   (cielo, hierba, arboles) y se para en la figura */

function quitarFondoPorBorde(base) {
  const W = base.width, H = base.height, d = base.data, N = W*H;
  const fuera = new Uint8Array(N), cola = new Int32Array(N);
  let c0 = 0, c1 = 0;
  const TOL = 26;
  const mete = (i, r, g, b) => {
    if (fuera[i]) return;
    const j = i*4, dr = d[j]-r, dg = d[j+1]-g, db = d[j+2]-b;
    if (dr*dr + dg*dg + db*db > TOL*TOL) return;
    fuera[i] = 1; cola[c1++] = i;
  };
  for (let x = 0; x < W; x++) {
    let j = x*4; mete(x, d[j], d[j+1], d[j+2]);
    j = ((H-1)*W + x)*4; mete((H-1)*W + x, d[j], d[j+1], d[j+2]);
  }
  for (let y = 0; y < H; y++) {
    let j = y*W*4; mete(y*W, d[j], d[j+1], d[j+2]);
    j = (y*W + W-1)*4; mete(y*W + W-1, d[j], d[j+1], d[j+2]);
  }
  while (c0 < c1) {
    const i = cola[c0++], j = i*4, x = i % W, y = (i - x) / W;
    const r = d[j], g = d[j+1], b = d[j+2];
    if (x > 0) mete(i-1, r, g, b);
    if (x < W-1) mete(i+1, r, g, b);
    if (y > 0) mete(i-W, r, g, b);
    if (y < H-1) mete(i+W, r, g, b);
  }
  for (let i = 0; i < N; i++) if (fuera[i]) d[i*4+3] = 0;
  limpiarMascara(base);
}

/* fondo por region: se llena desde el marco comparando cada pixel con el
   vecino del que viene Y con el color de la semilla. Se come fondos con
   textura (hierba, cielo, arboles, paredes) y se para en la figura, porque el
   color de la ropa se aleja de la semilla y el relleno se corta ahi */

function quitarFondoPorRegion(base, paso, total) {
  const W = base.width, H = base.height, d = base.data, N = W*H;
  paso = paso || 16; total = total || 96;
  const visto = new Uint8Array(N), enCola = new Uint8Array(N);
  const cola = new Int32Array(N);
  const sr = new Uint8Array(N), sg = new Uint8Array(N), sb = new Uint8Array(N);
  let n = 0;
  const mete = (i, r, g, b) => {
    if (enCola[i] || d[i*4+3] === 0) return;
    enCola[i] = 1; cola[n++] = i; sr[i] = r; sg[i] = g; sb[i] = b;
  };
  for (let x = 0; x < W; x++) {
    let j = x*4; mete(x, d[j], d[j+1], d[j+2]);
    const k = (H-1)*W + x; j = k*4; mete(k, d[j], d[j+1], d[j+2]);
  }
  for (let y = 0; y < H; y++) {
    let k = y*W, j = k*4; mete(k, d[j], d[j+1], d[j+2]);
    k = y*W + W-1; j = k*4; mete(k, d[j], d[j+1], d[j+2]);
  }
  let c0 = 0;
  while (c0 < n) {
    const i = cola[c0++];
    if (visto[i]) continue;
    const r = d[i*4], g = d[i*4+1], b = d[i*4+2];
    const R = sr[i], G = sg[i], B = sb[i];
    const dr = r-R, dg = g-G, db = b-B;
    if (dr*dr + dg*dg + db*db > total*total) continue;
    visto[i] = 1; d[i*4+3] = 0;
    const x = i % W, y = (i - x) / W;
    const vec = j => {
      if (visto[j] || enCola[j] || d[j*4+3] === 0) return;
      const er = d[j*4]-r, eg = d[j*4+1]-g, eb = d[j*4+2]-b;
      if (er*er + eg*eg + eb*eb > paso*paso) return;
      enCola[j] = 1; cola[n++] = j; sr[j] = R; sg[j] = G; sb[j] = B;
    };
    if (x > 0) vec(i-1);
    if (x < W-1) vec(i+1);
    if (y > 0) vec(i-W);
    if (y < H-1) vec(i+W);
  }
  return base;
}

/* zonas opacas separadas de la imagen: cada una puede ser una persona */

function quitarFondoPorColores(base, maxRefs) {
  const W = base.width, H = base.height, d = base.data;
  const refs = [];
  const anota = (r, g, b) => {
    for (const c of refs) {
      const dr = r-c[0], dg = g-c[1], db = b-c[2];
      if (dr*dr + dg*dg + db*db < 40*40) {
        const n = c[3] + 1;
        c[0] = (c[0]*c[3] + r)/n; c[1] = (c[1]*c[3] + g)/n; c[2] = (c[2]*c[3] + b)/n; c[3] = n;
        return;
      }
    }
    if (refs.length < maxRefs) refs.push([r, g, b, 1]);
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x >= 2 && y >= 2 && x < W-2 && y < H-2) continue;
    const j = (y*W + x)*4;
    if (d[j+3] < 128) continue;
    anota(d[j], d[j+1], d[j+2]);
  }
  if (!refs.length) { limpiarMascara(base); return; }
  const TOL = 46;
  for (let i = 0; i < W*H; i++) {
    const j = i*4;
    if (d[j+3] < 128) continue;
    for (const c of refs) {
      const dr = d[j]-c[0], dg = d[j+1]-c[1], db = d[j+2]-c[2];
      if (Math.sqrt(dr*dr + dg*dg + db*db) < TOL) { d[j+3] = 0; break; }
    }
  }
  limpiarMascara(base);
}

/* mayor zona conexa de una rejilla de celdas: devuelve su caja en pixeles */

function mayorZona(dentro, GX, GY, W, H) {
  const marca = new Int32Array(GX*GY).fill(-1), pila = new Int32Array(GX*GY);
  let mejor = null, area = 0;
  for (let i0 = 0; i0 < GX*GY; i0++) {
    if (!dentro[i0] || marca[i0] >= 0) continue;
    let tope = 0, n = 0, mnx = GX, mxx = -1, mny = GY, mxy = -1;
    pila[tope++] = i0; marca[i0] = i0;
    while (tope > 0) {
      const i = pila[--tope]; n++;
      const x = i % GX, y = (i - x) / GX;
      if (x < mnx) mnx = x; if (x > mxx) mxx = x;
      if (y < mny) mny = y; if (y > mxy) mxy = y;
      if (x > 0 && dentro[i-1] && marca[i-1] < 0) { marca[i-1] = i0; pila[tope++] = i-1; }
      if (x < GX-1 && dentro[i+1] && marca[i+1] < 0) { marca[i+1] = i0; pila[tope++] = i+1; }
      if (y > 0 && dentro[i-GX] && marca[i-GX] < 0) { marca[i-GX] = i0; pila[tope++] = i-GX; }
      if (y < GY-1 && dentro[i+GX] && marca[i+GX] < 0) { marca[i+GX] = i0; pila[tope++] = i+GX; }
    }
    if (n > area) { area = n; mejor = { mnx, mxx, mny, mxy }; }
  }
  if (!mejor) return null;
  const x0 = Math.floor(mejor.mnx*W/GX), x1 = Math.min(W-1, Math.ceil((mejor.mxx+1)*W/GX) - 1);
  const y0 = Math.floor(mejor.mny*H/GY), y1 = Math.min(H-1, Math.ceil((mejor.mxy+1)*H/GY) - 1);
  return { x0, x1, y0, y1, cobertura: ((x1-x0+1)*(y1-y0+1)) / (W*H) };
}

/* la foto dentro de una captura de pantalla: la zona con color de verdad (la
   interfaz es oscura y plana, la foto tiene cielo, hierba, ropa) */

function cajaDeColor(base) {
  const W = base.width, H = base.height, d = base.data;
  const GX = 48, GY = Math.max(10, Math.round(48 * H / W));
  const cel = new Float32Array(GX*GY);
  let sum = 0, sum2 = 0;
  for (let gy = 0; gy < GY; gy++) for (let gx = 0; gx < GX; gx++) {
    const x0 = Math.floor(gx*W/GX), x1 = Math.max(x0+1, Math.floor((gx+1)*W/GX));
    const y0 = Math.floor(gy*H/GY), y1 = Math.max(y0+1, Math.floor((gy+1)*H/GY));
    let n = 0, sat = 0;
    for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
      const j = (y*W + x)*4, r = d[j], g = d[j+1], b = d[j+2];
      sat += Math.max(r, g, b) - Math.min(r, g, b); n++;
    }
    const v = n ? sat / n : 0;
    cel[gy*GX+gx] = v; sum += v; sum2 += v*v;
  }
  const media = sum / (GX*GY), desv = Math.sqrt(Math.max(0, sum2/(GX*GY) - media*media));
  const umbral = Math.max(35, media + 0.5*desv);
  const dentro = new Uint8Array(GX*GY);
  for (let i = 0; i < GX*GY; i++) dentro[i] = cel[i] > umbral ? 1 : 0;
  return mayorZona(dentro, GX, GY, W, H);
}

/* ultimo recurso, para capturas de pantalla: la zona con mas detalle de color,
   que es donde esta la figura. No depende del fondo ni del detector */

function cajaDeContenido(base) {
  const W = base.width, H = base.height, d = base.data;
  const GX = 40, GY = Math.max(10, Math.round(40 * H / W));
  const cel = new Float32Array(GX*GY);
  for (let gy = 0; gy < GY; gy++) for (let gx = 0; gx < GX; gx++) {
    const x0 = Math.floor(gx*W/GX), x1 = Math.max(x0+1, Math.floor((gx+1)*W/GX));
    const y0 = Math.floor(gy*H/GY), y1 = Math.max(y0+1, Math.floor((gy+1)*H/GY));
    let n = 0, R = 0, G = 0, B = 0, R2 = 0, G2 = 0, B2 = 0;
    for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
      const j = (y*W + x)*4, r = d[j], g = d[j+1], b = d[j+2];
      n++; R += r; G += g; B += b; R2 += r*r; G2 += g*g; B2 += b*b;
    }
    if (!n) continue;
    const vr = R2/n - (R/n)*(R/n), vg = G2/n - (G/n)*(G/n), vb = B2/n - (B/n)*(B/n);
    cel[gy*GX+gx] = Math.sqrt(Math.max(0,vr) + Math.max(0,vg) + Math.max(0,vb));
  }
  const orden = Array.from(cel).sort((a,b) => a-b);
  const umbral = Math.max(4, orden[Math.floor(orden.length*0.55)]);
  const dentro = new Uint8Array(GX*GY);
  for (let i = 0; i < GX*GY; i++) dentro[i] = cel[i] > umbral ? 1 : 0;
  return mayorZona(dentro, GX, GY, W, H);
}

/* mascara del segmentador sobre un recorte: devuelve null si no hay segmentador */

function mascaraEn(datos) {
  if (!segmentador) return null;
  const cv = document.createElement('canvas'); cv.width = datos.width; cv.height = datos.height;
  cv.getContext('2d').putImageData(datos, 0, 0);
  const seg = segmentador.segment(cv);
  const m = (seg.confidenceMasks && seg.confidenceMasks[0]) || null;
  if (seg.categoryMask && seg.categoryMask.close) seg.categoryMask.close();
  return m;
}

/* copia de los datos con la mascara aplicada como transparencia */

function conMascara(datos, m) {
  const W = datos.width, H = datos.height;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const out = g.createImageData(W, H);
  out.data.set(datos.data);
  const arr = m.getAsFloat32Array(), mw = m.width, mh = m.height;
  for (let y = 0; y < H; y++) {
    const my = Math.min(mh-1, Math.floor(y*mh/H));
    for (let x = 0; x < W; x++) {
      const mx = Math.min(mw-1, Math.floor(x*mw/W));
      let v = arr[my*mw+mx]; v = v < 0.14 ? 0 : (v > 0.42 ? 1 : (v-0.14)/0.28);
      out.data[(y*W+x)*4+3] = Math.round(v*255);
    }
  }
  limpiarMascara(out);
  return out;
}

/* recorta la FOTO original a una caja (la caja viene medida en la copia
   reducida). Asi el recorte sale con toda la resolucion y el detector de pose
   tiene con que trabajar */

function recortarCaja(img, caja, escala) {
  const x0 = Math.max(0, Math.round(caja.x0 / escala)), y0 = Math.max(0, Math.round(caja.y0 / escala));
  const x1 = Math.min(img.width - 1, Math.round(caja.x1 / escala)), y1 = Math.min(img.height - 1, Math.round(caja.y1 / escala));
  const ancho = Math.max(2, x1 - x0 + 1), alto = Math.max(2, y1 - y0 + 1);
  const ESC = Math.min(1, 600 / Math.max(ancho, alto));
  const cv = document.createElement('canvas');
  cv.width = Math.max(2, Math.round(ancho * ESC)); cv.height = Math.max(2, Math.round(alto * ESC));
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, x0, y0, ancho, alto, 0, 0, cv.width, cv.height);
  return g.getImageData(0, 0, cv.width, cv.height);
}

/* recorta la imagen a una caja, para poder volver a quitarle el fondo adentro */

function recortarACaja(base, caja) {
  const W = base.width, d = base.data;
  const w = Math.max(2, caja.x1 - caja.x0 + 1), h = Math.max(2, caja.y1 - caja.y0 + 1);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  const out = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = Math.min(W-1, caja.x0 + x), sy = Math.min(base.height-1, caja.y0 + y);
    const i = (sy*W + sx)*4, j = (y*w + x)*4;
    out.data[j] = d[i]; out.data[j+1] = d[i+1]; out.data[j+2] = d[i+2]; out.data[j+3] = d[i+3];
  }
  return out;
}

/* caja del personaje: lo que quedo opaco despues de quitar el fondo */

function cajaDeSilueta(base) {
  const W = base.width, H = base.height, d = base.data;
  let x0 = W, x1 = -1, y0 = H, y1 = -1, n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (d[(y*W+x)*4+3] < 128) continue;
    n++;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) return null;
  return { x0, x1, y0, y1, cobertura: n / (W*H) };
}

/* ancho de la silueta fila por fila: sirve para encontrar la linea de los
   hombros (donde la figura se ensancha) sin articulaciones */

function pielDesdeFoto(img, pts) {
  var W = 64, H = 64;
  var IW = IW || img.width, IH = IH || img.height;
  if (IW === 64 && IH === 64) return img.src || '';
  var c = document.createElement('canvas'); c.width = W; c.height = H;
  var x = c.getContext('2d', { willReadFrequently: true });
  function rect(px, py, pw, ph, color) { x.fillStyle = color; x.fillRect(px, py, pw, ph); }
  function medio(x0, y0, x1, y1) {
    var w = Math.max(1, Math.round((x1 - x0) * IW)), h = Math.max(1, Math.round((y1 - y0) * IH));
    var t = document.createElement('canvas'); t.width = Math.max(1, Math.min(24, w)); t.height = Math.max(1, Math.min(24, h));
    var tx = t.getContext('2d');
    tx.drawImage(img, Math.round(x0 * IW), Math.round(y0 * IH), w, h, 0, 0, t.width, t.height);
    var d = tx.getImageData(0, 0, t.width, t.height).data, r = 0, g = 0, b = 0, n = 0;
    for (var i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    if (!n) return '#808080';
    return 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b / n) + ')';
  }
  /* un trozo de la foto estirado en un rectangulo exacto de la piel */
  function trozo(fx0, fy0, fx1, fy1, dx, dy, dw, dh) {
    var sx = Math.round(fx0 * IW), sy = Math.round(fy0 * IH);
    var sw = Math.max(1, Math.round((fx1 - fx0) * IW)), sh = Math.max(1, Math.round((fy1 - fy0) * IH));
    try { x.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh); } catch (e) {}
  }
  /* La foto trae fondo. Las zonas se miden sobre la caja de la persona, no
     sobre la foto entera: si no, todo toma el color del fondo y la piel sale
     blanca. La caja sale de lo que no es del color de las esquinas. */
  var fondo = [0, 0, 0];
  var caja = (function () {
    var w = 96, h = Math.max(8, Math.round(96 * IH / Math.max(1, IW)));
    var t = document.createElement('canvas'); t.width = w; t.height = h;
    var tx = t.getContext('2d'); tx.drawImage(img, 0, 0, w, h);
    var d = tx.getImageData(0, 0, w, h).data;
    /* si la figura ya viene sin fondo (alfa), la caja sale de lo que no es
       transparente: asi no se cuela el fondo de la foto ni los bordes */
    var opacos = 0;
    for (var q2 = 3; q2 < d.length; q2 += 4) if (d[q2] > 40) opacos++;
    if (opacos > w * h * 0.05) {
      var aX0 = w, aY0 = h, aX1 = -1, aY1 = -1;
      for (var ay = 0; ay < h; ay++) for (var ax = 0; ax < w; ax++) {
        if (d[(ay * w + ax) * 4 + 3] <= 40) continue;
        if (ax < aX0) aX0 = ax; if (ax > aX1) aX1 = ax;
        if (ay < aY0) aY0 = ay; if (ay > aY1) aY1 = ay;
      }
      if (aX1 > aX0 && aY1 > aY0) return { x0: aX0 / w, y0: aY0 / h, x1: (aX1 + 1) / w, y1: (aY1 + 1) / h };
    }
    var r0 = 0, g0 = 0, b0 = 0;
    [[0,0],[w-1,0],[0,h-1],[w-1,h-1]].forEach(function (q) {
      var i = (q[1]*w+q[0])*4; r0 += d[i]; g0 += d[i+1]; b0 += d[i+2];
    });
    r0 /= 4; g0 /= 4; b0 /= 4;
    fondo = [r0, g0, b0];
    var X0 = w, Y0 = h, X1 = -1, Y1 = -1;
    for (var y = 0; y < h; y++) for (var xx = 0; xx < w; xx++) {
      var i2 = (y*w+xx)*4;
      var dr = d[i2]-r0, dg = d[i2+1]-g0, db = d[i2+2]-b0;
      if (dr*dr + dg*dg + db*db < 52*52) continue;
      if (xx < X0) X0 = xx; if (xx > X1) X1 = xx;
      if (y < Y0) Y0 = y; if (y > Y1) Y1 = y;
    }
    if (X1 <= X0 || Y1 <= Y0) return { x0: 0, y0: 0, x1: 1, y1: 1 };
    return { x0: X0/w, y0: Y0/h, x1: (X1+1)/w, y1: (Y1+1)/h };
  })();
  /* color medio de una zona SIN contar el fondo: si se cuenta, el fondo claro
     diluye todo y el pelo sale blanco */
  function medioLimpio(x0, y0, x1, y1) {
    var w = Math.max(1, Math.round((x1 - x0) * IW)), h = Math.max(1, Math.round((y1 - y0) * IH));
    var t = document.createElement('canvas'); t.width = Math.max(1, Math.min(28, w)); t.height = Math.max(1, Math.min(28, h));
    var tx = t.getContext('2d');
    tx.drawImage(img, Math.round(x0 * IW), Math.round(y0 * IH), w, h, 0, 0, t.width, t.height);
    var d = tx.getImageData(0, 0, t.width, t.height).data, r = 0, g = 0, b = 0, n = 0;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue;
      var dr = d[i] - fondo[0], dg = d[i + 1] - fondo[1], db = d[i + 2] - fondo[2];
      if (dr*dr + dg*dg + db*db < 38*38) continue;
      r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
    }
    if (!n) return medio(x0, y0, x1, y1);
    return 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b / n) + ')';
  }
  function fx(f) { return caja.x0 + (caja.x1 - caja.x0) * f; }
  function fy(f) { return caja.y0 + (caja.y1 - caja.y0) * f; }
  /* los colores se toman en el cuerpo, no en franjas de la foto: con los puntos
     del detector el pecho, la manga, el pantalon y el zapato caen donde toca en
     cualquier foto, de pie o sentada, cerca o lejos */
  var aRGB = function (t) { var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(t || ''); return m ? [+m[1], +m[2], +m[3]] : null; };
  var mezcla = function (a, b) {
    var x = aRGB(a), y = aRGB(b);
    if (!x) return b || a; if (!y) return a;
    return 'rgb(' + Math.round((x[0]+y[0])/2) + ',' + Math.round((x[1]+y[1])/2) + ',' + Math.round((x[2]+y[2])/2) + ')';
  };
  var cajaP = function (x0, y0, x1, y1) { return medioLimpio(Math.max(0, x0), Math.max(0, y0), Math.min(1, x1), Math.min(1, y1)); };
  var hayPts = pts && pts.length > 24 && pts[11] && pts[12] && pts[23] && pts[24];
  var cHombro = hayPts ? { x: (pts[11].x + pts[12].x) / 2, y: (pts[11].y + pts[12].y) / 2 } : null;
  var cCadera = hayPts ? { x: (pts[23].x + pts[24].x) / 2, y: (pts[23].y + pts[24].y) / 2 } : null;
  var anchoH = hayPts ? Math.abs(pts[11].x - pts[12].x) : 0;
  /* colores de la persona, medidos en su caja y sin el fondo */
  var cara = medioLimpio(fx(0.42), fy(0.05), fx(0.58), fy(0.11));
  var pelo = medioLimpio(fx(0.30), fy(0.0), fx(0.70), fy(0.06));
  var ropa = medioLimpio(fx(0.36), fy(0.30), fx(0.64), fy(0.50));
  var mangas = medioLimpio(fx(0.34), fy(0.32), fx(0.44), fy(0.48));
  var piernas = medioLimpio(fx(0.38), fy(0.66), fx(0.62), fy(0.88));
  var calzado = medioLimpio(fx(0.34), fy(0.95), fx(0.66), fy(1.0));
  if (hayPts) {
    var pechoY0 = cHombro.y + (cCadera.y - cHombro.y) * 0.15;
    var pechoY1 = cHombro.y + (cCadera.y - cHombro.y) * 0.55;
    var ax = Math.max(0.012, anchoH * 0.22);
    var t1 = cajaP(cHombro.x - ax, pechoY0, cHombro.x + ax, pechoY1);
    if (t1) ropa = t1;
    var m1 = cajaP(pts[12].x - ax * 0.6, pechoY0, pts[12].x + ax * 0.6, pechoY1);
    if (m1) mangas = m1;
    /* 15 dic - el color de cara se toma de la MEJILLA (entre el ojo y la boca,
       a un lado de la nariz), nunca de la banda del pelo ni de las gafas. */
    if (pts[0]) {
      var c1 = null;
      var ojoA = pts[5] || pts[2], ojoB = pts[2] || pts[5];
      if (ojoA) {
        var cy2 = ojoA.y + Math.max(0.02, Math.abs(pts[0].y - ojoA.y) * 0.85);
        var dx2 = Math.abs(pts[0].x - ojoA.x) * 0.55;
        var cx2 = pts[0].x + (pts[0].x >= ojoA.x ? dx2 : -dx2);
        c1 = cajaP(cx2 - 0.016, cy2 - 0.012, cx2 + 0.016, cy2 + 0.012);
        if (!c1 && ojoB) {
          var cx3 = pts[0].x + (pts[0].x >= ojoB.x ? dx2 : -dx2);
          c1 = cajaP(cx3 - 0.016, cy2 - 0.012, cx3 + 0.016, cy2 + 0.012);
        }
      }
      if (!c1) c1 = cajaP(pts[0].x - ax * 0.7, pts[0].y - 0.035, pts[0].x + ax * 0.7, pts[0].y + 0.035);
      if (c1) cara = c1;
    }
    /* el pelo se mide arriba de los ojos, no arriba de la nariz: la franja de
       la frente es piel y salia clara */
    if (pts[2] && pts[5]) {
      var hx0 = Math.min(pts[2].x, pts[5].x) - 0.025, hx1 = Math.max(pts[2].x, pts[5].x) + 0.025;
      var hy0 = Math.min(pts[2].y, pts[5].y) - 0.075, hy1 = Math.min(pts[2].y, pts[5].y) - 0.032;
      var h1 = cajaP(hx0, hy0, hx1, hy1);
      if (h1) pelo = h1;
      /* 14 dic - la franja de arriba incluye el brillo del pelo y algun pixel de
         frente: el promedio sale claro y la cabeza queda lisa, casi del color de
         la piel. Se mide la misma franja pero quedandose con la mitad oscura. */
      var hOsc = mitadOscura(hx0, hy0, hx1, hy1);
      if (hOsc) pelo = hOsc;
    }
    else if (pts[0]) { var h2 = cajaP(pts[0].x - ax, pts[0].y - 0.125, pts[0].x + ax, pts[0].y - 0.085); if (h2) pelo = h2; }
    /* el pantalon se mide abajo de la cadera: la camiseta suele tapar la parte
       de arriba y si se mide ahi sale el color de la camiseta */
    var rodY = pts[25] ? (pts[23].y + pts[25].y) / 2 : cCadera.y + 0.15;
    var p1 = null;
    if (pts[25] && pts[26]) {
      var mIz = { x: (pts[23].x + pts[25].x) / 2, y: (pts[23].y + pts[25].y) / 2 };
      var mDe = { x: (pts[24].x + pts[26].x) / 2, y: (pts[24].y + pts[26].y) / 2 };
      var tIz = cajaP(mIz.x - ax * 0.35, mIz.y - 0.018, mIz.x + ax * 0.35, mIz.y + 0.018);
      var tDe = cajaP(mDe.x - ax * 0.35, mDe.y - 0.018, mDe.x + ax * 0.35, mDe.y + 0.018);
      p1 = mezcla(tIz, tDe);
    }
    if (!p1) p1 = cajaP(cCadera.x - ax * 0.8, cCadera.y + (rodY - cCadera.y) * 0.35, cCadera.x + ax * 0.8, rodY);
    if (p1) piernas = p1;
    /* el zapato se mide debajo del tobillo, no sobre el ruedo del pantalon */
    var tobs = pts[27] && pts[28] ? { x: (pts[27].x + pts[28].x) / 2, y: (pts[27].y + pts[28].y) / 2 } : pts[27];
    if (tobs) { var z1 = cajaP(tobs.x - ax * 0.6, tobs.y + 0.006, tobs.x + ax * 0.6, tobs.y + 0.03); if (z1) calzado = z1; }
  }
  /* el color de cada rasgo, medido en la foto: se toma el pixel mas oscuro de
     su zona, que es el del rasgo y no el de la piel de alrededor */
  var oscuroDe = function (x0, y0, x1, y1) {
    var w = Math.max(1, Math.round((x1 - x0) * IW)), h = Math.max(1, Math.round((y1 - y0) * IH));
    var t = document.createElement('canvas'); t.width = Math.max(1, Math.min(20, w)); t.height = Math.max(1, Math.min(20, h));
    var tx = t.getContext('2d');
    tx.drawImage(img, Math.round(x0 * IW), Math.round(y0 * IH), w, h, 0, 0, t.width, t.height);
    var d = tx.getImageData(0, 0, t.width, t.height).data, mejor = null, lum = 1e9;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 40) continue;
      var l = d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1;
      if (l < lum) { lum = l; mejor = [d[i], d[i + 1], d[i + 2]]; }
    }
    return mejor ? 'rgb(' + mejor[0] + ',' + mejor[1] + ',' + mejor[2] + ')' : null;
  };
  var lumDe = function (t) { var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(t || ''); return m ? (+m[1] * 0.3 + +m[2] * 0.6 + +m[3] * 0.1) : 128; };
  /* el promedio de una franja se lo come el brillo: para el pelo se toma solo
     la mitad oscura de la franja, que es el color del pelo de verdad */
  function mitadOscura(x0, y0, x1, y1) {
    var w = Math.max(1, Math.round((x1 - x0) * IW)), h = Math.max(1, Math.round((y1 - y0) * IH));
    var t = document.createElement('canvas'); t.width = Math.max(1, Math.min(24, w)); t.height = Math.max(1, Math.min(24, h));
    var tx = t.getContext('2d');
    try { tx.drawImage(img, Math.round(x0 * IW), Math.round(y0 * IH), w, h, 0, 0, t.width, t.height); } catch (e) { return null; }
    var d = tx.getImageData(0, 0, t.width, t.height).data, lista = [];
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 40) continue;
      lista.push([d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1, d[i], d[i + 1], d[i + 2]]);
    }
    if (lista.length < 4) return null;
    /* 14 dic - la MEDIANA, no el promedio ni la mitad oscura: el promedio se
       lo come el brillo (pelo claro) y la mitad oscura se va a la sombra (pelo
       casi negro). La mediana es el color tipico del pelo. */
    lista.sort(function (a2, b3) { return a2[0] - b3[0]; });
    var m = lista[Math.floor(lista.length / 2)];
    return 'rgb(' + m[1] + ',' + m[2] + ',' + m[3] + ')';
  }
  /* la banda sobre los ojos puede caer en el fondo: si el tono medido tira a
     verde no es pelo, y se usa uno oscuro sacado de la propia cara */
  var peloUso = pelo;
  (function () {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(pelo || '');
    if (!m) return;
    var lumP = +m[1] * 0.3 + +m[2] * 0.6 + +m[3] * 0.1;
    var verdoso = (+m[2] >= +m[1]) && (+m[3] < +m[2] * 0.75) && lumP < 135;
    if (verdoso) {
      var f = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(cara || '') || [0, 200, 160, 130];
      peloUso = 'rgb(' + Math.round(+f[1] * 0.42) + ',' + Math.round(+f[2] * 0.36) + ',' + Math.round(+f[3] * 0.30) + ')';
    }
    /* 14 dic - si el pelo medido no se distingue de la piel (menos de 24 por
       canal, o menos del 12% de luminancia), no se usa piel ni negro puro: se
       deriva de la piel, oscurecida un 35% y con un poco mas de rojo. Asi la
       cabeza nunca queda lisa. */
    var h2 = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(peloUso || '');
    var c2 = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(cara || '');
    if (h2 && c2) {
      var lumH = +h2[1] * 0.3 + +h2[2] * 0.6 + +h2[3] * 0.1;
      var lumC = +c2[1] * 0.3 + +c2[2] * 0.6 + +c2[3] * 0.1;
      var cerca = (Math.abs(+h2[1] - +c2[1]) < 24 && Math.abs(+h2[2] - +c2[2]) < 24 && Math.abs(+h2[3] - +c2[3]) < 24) ||
                  (lumC > 0 && Math.abs(lumH - lumC) < lumC * 0.12);
      if (cerca) {
        /* 14 dic - 0,70 de la piel seguia leyendose como piel: la cabeza salia
           lisa. Un pelo derivado tiene que ser CLARAMENTE mas oscuro. */
        peloUso = 'rgb(' + Math.round(+c2[1] * 0.42) + ',' + Math.round(+c2[2] * 0.36) + ',' + Math.round(+c2[3] * 0.32) + ')';
      }
    }
  })();
  var cajaOjos = null, cajaCeja = null, cajaBoca = null, cajaBarba = null;
  if (hayPts) {
    var anchoOjo = Math.max(0.012, Math.abs((pts[2] ? pts[2].x : pts[0].x) - (pts[5] ? pts[5].x : pts[0].x)));
    var oy = (pts[2] && pts[5]) ? Math.min(pts[2].y, pts[5].y) : pts[0].y - 0.02;
    cajaOjos = [pts[0].x - anchoOjo * 0.62, oy - 0.008, pts[0].x + anchoOjo * 0.62, oy + 0.012];
    cajaCeja = [pts[0].x - anchoOjo * 0.62, oy - 0.026, pts[0].x + anchoOjo * 0.62, oy - 0.012];
    var by = (pts[9] && pts[10]) ? (pts[9].y + pts[10].y) / 2 : pts[0].y + 0.03;
    cajaBoca = [pts[0].x - anchoOjo * 0.30, by - 0.008, pts[0].x + anchoOjo * 0.30, by + 0.010];
    cajaBarba = [pts[0].x - anchoOjo * 0.5, by + 0.012, pts[0].x + anchoOjo * 0.5, by + 0.045];
  }
  var ojoP = cajaOjos ? (oscuroDe.apply(null, cajaOjos) || '#1c1410') : '#1c1410';
  var cejaP = cajaCeja ? (oscuroDe.apply(null, cajaCeja) || '#3a2a1c') : '#3a2a1c';
  var rojizoDe = function (x0, y0, x1, y1) {
    var w = Math.max(1, Math.round((x1 - x0) * IW)), h = Math.max(1, Math.round((y1 - y0) * IH));
    var t = document.createElement('canvas'); t.width = Math.max(1, Math.min(20, w)); t.height = Math.max(1, Math.min(20, h));
    var tx = t.getContext('2d');
    tx.drawImage(img, Math.round(x0 * IW), Math.round(y0 * IH), w, h, 0, 0, t.width, t.height);
    var d = tx.getImageData(0, 0, t.width, t.height).data, mejor = null, rojo = -1e9;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 40) continue;
      var rr = d[i] - (d[i + 1] + d[i + 2]) / 2;
      if (rr > rojo) { rojo = rr; mejor = [d[i], d[i + 1], d[i + 2]]; }
    }
    return mejor ? 'rgb(' + mejor[0] + ',' + mejor[1] + ',' + mejor[2] + ')' : null;
  };
  var labioP = cajaBoca ? (rojizoDe.apply(null, cajaBoca) || '#8a4a3c') : '#8a4a3c';
  var cBarba = cajaBarba ? (oscuroDe.apply(null, cajaBarba) || '#3a2a1c') : '#3a2a1c';
  /* lentes: si entre los dos ojos tambien hay oscuro, lo que hay es montura */
  var hayLentes = false;
  if (cajaOjos) {
    var puente = oscuroDe(pts[0].x - anchoOjo * 0.16, cajaOjos[1], pts[0].x + anchoOjo * 0.16, cajaOjos[3]);
    hayLentes = !!puente && lumDe(puente) < 95;
  }
  var hayBarba = false;
  /* barba: solo cuando el menton tiene pelo claramente oscuro. Una sombra
     bajo la boca tambien es oscura, y con dos fotos de prueba el corte que
     separa pelo de sombra es estrecho: ante la duda, sin barba. */
  /* 14 dic - la sombra bajo el menton tambien es oscura y salia como una barra
     cafe pegada al borde de abajo de la cara (no es barba). La barba rodea la
     boca: se pide que las DOS PUNTAS del menton esten oscuras. Una sombra queda
     al centro y deja las puntas en piel. */
  if (cajaBarba) {
    var lb = lumDe(cBarba), lm = lumDe(cara);
    var b0 = cajaBarba[0], b1 = cajaBarba[2], anchoP = (b1 - b0) * 0.18;
    var puntaIzq = oscuroDe(b0, cajaBarba[1], b0 + anchoP, cajaBarba[3]);
    var puntaDer = oscuroDe(b1 - anchoP, cajaBarba[1], b1, cajaBarba[3]);
    var puntasOscuras = !!(puntaIzq && puntaDer && lumDe(puntaIzq) < 48 && lumDe(puntaDer) < 48);
    hayBarba = puntasOscuras && lb < 40 && lb < lm * 0.25;
  }
  /* El lienzo arranca TRANSPARENTE: las zonas que el juego no lee no llevan un
     color de relleno. Antes se llenaba con el azul de la ropa y ese azul no
     esta en la foto: si algun dia el motor mezcla o suaviza bordes, se veria.
     Cada trozo que si se usa se pinta despues con el color que sale de la foto. */
  x.clearRect(0, 0, 64, 64);
  /* la prenda se copia de la foto pixel a pixel, pero recortada a la silueta:
     los pixeles del fondo se descartan y debajo queda el color liso de la ropa */
  var patron = function (ax2, ay2, aw2, ah2, bx0, by0, bx1, by1, bl) {
    bl = bl || 2;
    var cw = Math.max(1, Math.round(aw2 / bl)), ch = Math.max(1, Math.round(ah2 / bl));
    var t = document.createElement('canvas'); t.width = cw; t.height = ch;
    var tx = t.getContext('2d');
    tx.drawImage(img, Math.round(bx0 * IW), Math.round(by0 * IH),
      Math.max(1, Math.round((bx1 - bx0) * IW)), Math.max(1, Math.round((by1 - by0) * IH)), 0, 0, cw, ch);
    var d = tx.getImageData(0, 0, cw, ch).data;
    for (var j = 0; j < ch; j++) {
      for (var i = 0; i < cw; i++) {
        var k = (j * cw + i) * 4;
        if (d[k + 3] < 40) continue;
        var dr = d[k] - fondo[0], dg = d[k + 1] - fondo[1], db = d[k + 2] - fondo[2];
        if (dr * dr + dg * dg + db * db < 38 * 38) continue;
        rect(ax2 + i * bl, ay2 + j * bl, bl, bl, 'rgb(' + d[k] + ',' + d[k + 1] + ',' + d[k + 2] + ')');
      }
    }
  };
  /* Cabeza: cara al frente, pelo en las otras cinco caras */
  rect(8, 0, 8, 8, peloUso); rect(16, 0, 8, 8, peloUso);
  /* 14 dic - los lados bajan con pelo hasta la altura de la oreja y dejan la
     mandibula en piel; la cara de atras va entera de pelo. Es donde el pelo se
     ve de verdad al girar la cabeza. */
  rect(0, 8, 8, 8, peloUso); rect(16, 8, 8, 8, peloUso); rect(24, 8, 8, 8, peloUso);
  /* 14 dic - los lados van enteros de pelo: las dos filas de piel abajo daban
     una banda beige alrededor de la cabeza que parecia un barbijo. La oreja se
     dibuja encima del pelo. */
  /* el pelo largo baja por los lados de la cabeza; el corto deja ver la
     mejilla y la oreja. Se mira si al lado de la mandibula hay pelo o piel */
  var peloLargo = false;
  if (hayPts && pts[7] && pts[8]) {
    var eL = Math.min(pts[7].x, pts[8].x), eR = Math.max(pts[7].x, pts[8].x);
    var eY = (pts[7].y + pts[8].y) / 2;
    var cLado = cajaP(eL - 0.035, eY + 0.015, eL - 0.005, eY + 0.075);
    var cLado2 = cajaP(eR + 0.005, eY + 0.015, eR + 0.035, eY + 0.075);
    var hp = aRGB(peloUso);
    peloLargo = [cLado, cLado2].some(function (cc) {
      var q = aRGB(cc);
      if (!q || !hp) return false;
      var d0 = q[0] - hp[0], d1 = q[1] - hp[1], d2 = q[2] - hp[2];
      return d0 * d0 + d1 * d1 + d2 * d2 < 55 * 55;
    });
  }
  /* los lados de la cabeza van con pelo: con piel abajo la espalda salia rota */
  rect(8, 8, 8, 8, cara);
  /* 14 dic - EL REPARTO DE LA CARA NO SE MUEVE: cejas en la 9, ojos en la 10,
     boca en la 12, que es el que se lee bien. El pelo del frente ocupa UNA fila
     arriba (la 8) y nunca toca las filas de los ojos ni de la boca: la cara
     manda sobre el pelo. */
  rect(8, 8, 8, 1, peloUso);
  /* 14 dic - se quitan las orejas: eran 1x2 de piel sobre pelo y en el render se
     leian como un parche pegado a la mandibula, no como oreja. Un skin de
     Minecraft no lleva orejas: el costado de la cabeza es pelo y ya. Los dos
     costados quedan iguales, sin nada que parezca un hueco. */
  /* la cara son bloques limpios, pero con los colores de esta persona: el ojo,
     la ceja y el labio se miden en su sitio y se pintan del color que traen.
     El grosor de la ceja y los lentes salen de lo que se ve en la foto. */
  /* la manga se separa del torso por tono: del mismo color, brazo y torso se
     leian como un solo bloque ancho */
  (function () {
    /* la manga solo se separa de la camiseta si de verdad es otro color; si no
       se distingue, va del mismo color que la camiseta (una sola prenda). */
    var q = aRGB(mangas), q2 = aRGB(ropa);
    if (!q || !q2) { mangas = ropa; return; }
    var d = Math.abs(q[0]-q2[0]) + Math.abs(q[1]-q2[1]) + Math.abs(q[2]-q2[2]);
    if (d < 60) { mangas = ropa; return; }
    mangas = 'rgb(' + Math.round(q[0] * 0.86) + ',' + Math.round(q[1] * 0.86) + ',' + Math.round(q[2] * 0.86) + ')';
  })();
  var cOjo = ojoP, cLabio = labioP, cCeja = cejaP;
  if (lumDe(cCeja) > lumDe(cara) * 0.85) {
    var mc = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(cCeja) || [0, 58, 42, 28];
    cCeja = 'rgb(' + Math.round(+mc[1] * 0.55) + ',' + Math.round(+mc[2] * 0.50) + ',' + Math.round(+mc[3] * 0.45) + ')';
  }
  /* 14 dic - la cara se centra por los ojos: cejas en la 10, ojos en la 11 y
     boca en la 14. Antes los ojos caian al 31% de la altura de la cara y
     quedaban TRES filas de piel vacia bajo la boca: la cara se leia con los
     ojos pegados al pelo y un menton muerto. Ahora los ojos caen al 43,75% y
     bajo la boca queda UNA fila. El pelo y la linea de nacimiento no se tocan. */
  rect(9, 10, 2, 1, cCeja); rect(13, 10, 2, 1, cCeja);
  rect(10, 11, 1, 1, cOjo); rect(13, 11, 1, 1, cOjo);
  rect(11, 14, 2, 1, cLabio);
  if (hayLentes) { rect(9, 10, 6, 2, cOjo); rect(10, 11, 1, 1, '#e8eefc'); rect(13, 11, 1, 1, '#e8eefc'); }
  /* 14 dic - la barba va en UNA fila pegada al borde de abajo, no en dos: dos
     filas tapaban la boca y ensuciaban toda la cara. */
  if (hayBarba) {
    /* 14 dic - con la boca en la fila 14, una barba de 6 columnas pegada al
       borde queda justo debajo de la boca y se lee como perilla. Va solo en
       las puntas (columnas 9-10 y 13-14) y el centro queda libre bajo la boca:
       sigue siendo UNA fila pegada al borde de abajo, pero se lee mandibula. */
    rect(9, 15, 2, 1, cBarba); rect(13, 15, 2, 1, cBarba);
    rect(11, 14, 2, 1, cLabio);
  }
  /* Cuerpo: la camiseta en las cinco caras de arriba. La de ABAJO (la entrepierna)
     va del color del pantalon: al caminar se ve la cara de abajo del torso y en
     gris parecia ropa interior. */
  rect(20, 16, 8, 4, ropa); rect(28, 16, 8, 4, piernas);
  rect(16, 20, 4, 12, ropa); rect(28, 20, 4, 12, ropa);
  rect(20, 20, 8, 12, ropa); rect(32, 20, 8, 12, ropa);
  /* la trama de la prenda, solo si hay puntos del cuerpo para situarla */
  /* 14 dic - se quita la trama de la camiseta: metia bloques de otro color en
     medio del pecho y el torso salia partido en dos tonos. La camiseta va de un
     solo color medido. */

  /* Brazos: manga arriba, mano de piel abajo */
  [[40, 16], [32, 48]].forEach(function (b2) {
    rect(b2[0] + 4, b2[1], 4, 4, mangas); rect(b2[0] + 8, b2[1], 4, 4, mangas);
    rect(b2[0], b2[1] + 4, 4, 12, mangas); rect(b2[0] + 8, b2[1] + 4, 4, 12, mangas);
    rect(b2[0] + 4, b2[1] + 4, 4, 12, mangas); rect(b2[0] + 12, b2[1] + 4, 4, 12, mangas);
    rect(b2[0] + 4, b2[1] + 13, 4, 3, cara); rect(b2[0] + 12, b2[1] + 13, 4, 3, cara);
  });
  /* Piernas: pantalon y calzado abajo */
  [[0, 16], [16, 48]].forEach(function (b2) {
    rect(b2[0] + 4, b2[1], 4, 4, piernas); rect(b2[0] + 8, b2[1], 4, 4, calzado);
    rect(b2[0], b2[1] + 4, 4, 12, piernas); rect(b2[0] + 8, b2[1] + 4, 4, 12, piernas);
    rect(b2[0] + 4, b2[1] + 4, 4, 12, piernas); rect(b2[0] + 12, b2[1] + 4, 4, 12, piernas);
    rect(b2[0] + 4, b2[1] + 13, 4, 3, calzado); rect(b2[0] + 12, b2[1] + 13, 4, 3, calzado);
  });
  /* costura interior de cada pierna: asi se ven dos piernas y no una */
  (function () {
    var q = aRGB(piernas);
    if (!q) return;
    var osc = 'rgb(' + Math.round(q[0] * 0.62) + ',' + Math.round(q[1] * 0.62) + ',' + Math.round(q[2] * 0.62) + ')';
    rect(7, 20, 1, 12, osc); rect(15, 20, 1, 12, osc);
    rect(20, 52, 1, 12, osc); rect(28, 52, 1, 12, osc);
    rect(7, 33, 1, 3, 'rgb(' + Math.round(q[0] * 0.45) + ',' + Math.round(q[1] * 0.45) + ',' + Math.round(q[2] * 0.45) + ')');
    rect(20, 65, 1, 3, 'rgb(' + Math.round(q[0] * 0.45) + ',' + Math.round(q[1] * 0.45) + ',' + Math.round(q[2] * 0.45) + ')');
  })();
  /* Bloques de color planos: se baja la paleta y se quita la transparencia.
     Asi la piel se ve como las del juego y no como una foto pegada. */
  try {
    var id = x.getImageData(0, 0, W, H), px = id.data;
    for (var p = 0; p < px.length; p += 4) {
      /* los pixeles que ninguna zona uso quedan TRANSPARENTES: la piel no lleva
         un color de relleno detras. Solo se cuantiza lo que tiene color. */
      if (px[p + 3] < 128) { px[p + 3] = 0; continue; }
      px[p] = Math.round(px[p] / 17) * 17;
      px[p + 1] = Math.round(px[p + 1] / 17) * 17;
      px[p + 2] = Math.round(px[p + 2] / 17) * 17;
      px[p + 3] = 255;
    }
    /* 14 dic - union pelo-frente: DOS filas de mezcla y DESPUES de la
       cuantizacion. Si se hace antes, el redondeo a multiplos de 17 se come la
       transicion. Fila de arriba 2/3 pelo, la de abajo 1/3. */
    try {
      var hp2 = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(peloUso) || [0, 40, 30, 24];
      var cp2 = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(cara) || [0, 220, 180, 140];
      /* 14 dic - la primera fila va pelo SOLIDO y la segunda es la linea de
         nacimiento: asi el borde del pelo se ve, en vez de un degradado de dos
         filas que dejaba la cabeza lisa. */
      var partes = [1, 0.45];
      for (var k2 = 0; k2 < 2; k2++) {
        var al = partes[k2];
        var rr = Math.round(+hp2[1] * al + +cp2[1] * (1 - al));
        var gg = Math.round(+hp2[2] * al + +cp2[2] * (1 - al));
        var bb = Math.round(+hp2[3] * al + +cp2[3] * (1 - al));
        for (var xx2 = 8; xx2 < 16; xx2++) {
          var i3 = ((8 + k2) * W + xx2) * 4;
          px[i3] = rr; px[i3 + 1] = gg; px[i3 + 2] = bb; px[i3 + 3] = 255;
        }
      }
    } catch (e3) { }
    /* 14 dic - el repintado de los rasgos va DESPUES de putImageData: antes se
       pintaban sobre el lienzo y putImageData volvia a escribir los pixeles
       cuantizados, asi que la fila de mezcla se comia las cejas. */
    x.putImageData(id, 0, 0);
    try {
      rect(9, 10, 2, 1, cCeja); rect(13, 10, 2, 1, cCeja);
      rect(10, 11, 1, 1, cOjo); rect(13, 11, 1, 1, cOjo);
      rect(11, 14, 2, 1, cLabio);
      if (hayLentes) { rect(9, 10, 6, 2, cOjo); rect(10, 11, 1, 1, '#e8eefc'); rect(13, 11, 1, 1, '#e8eefc'); }
    } catch (e4) { }
  } catch (e2) { }
  return c.toDataURL('image/png');
}

function lienzoDeFoto(img) {
  /* siempre RGBA: dibujar la foto en un canvas de 4 canales evita que una foto
     en blanco y negro (1 canal) reviente el detector */
  const max = 1024;
  const esc = Math.min(1, max / Math.max(img.width, img.height));
  const cv = document.createElement('canvas');
  cv.width = Math.max(2, Math.round(img.width * esc));
  cv.height = Math.max(2, Math.round(img.height * esc));
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, cv.width, cv.height);
  return cv;
}

/* El recorte por la mascara del segmentador puede salir vacio: pasa con
   capturas de pantalla y con personajes que el modelo no conoce (un personaje
   de bloques sobre pasto y cielo). Cuando eso pasa, la caja del personaje sale
   de las articulaciones que si encontro el detector, y el fondo se quita por
   los colores del borde de esa caja: es la unica parte que puede ser escenario. */
/* dentro de la capsula, el fondo se va desde el borde de la capsula hacia
   adentro y se detiene en los cambios de color: el pasto y el cielo quedan
   fuera y el personaje entero, aunque su ropa sea del mismo verde que el pasto */

function aCanvas(d) {
  if (!d || !d.width) return null;
  if (d.getContext) return d;
  const cv = document.createElement('canvas');
  cv.width = d.width; cv.height = d.height;
  cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.data), d.width, d.height), 0, 0);
  return cv;
}

function pielDesdeFigura(base) {
  base = aCanvas(base);
  if (!base) return null;
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const x = c.getContext('2d');
  const W = base.width, H = base.height;
  const trozo = (fx0, fy0, fx1, fy1, dx, dy, dw, dh) => {
    const sx = Math.round(fx0 * W), sy = Math.round(fy0 * H);
    const sw = Math.max(1, Math.round((fx1 - fx0) * W)), sh = Math.max(1, Math.round((fy1 - fy0) * H));
    try { x.drawImage(base, sx, sy, sw, sh, dx, dy, dw, dh); } catch (e) {}
  };
  const medio = (fx0, fy0, fx1, fy1) => {
    const t = document.createElement('canvas'); t.width = 8; t.height = 8;
    const tx = t.getContext('2d');
    try { tx.drawImage(base, Math.round(fx0*W), Math.round(fy0*H),
      Math.max(1, Math.round((fx1-fx0)*W)), Math.max(1, Math.round((fy1-fy0)*H)), 0, 0, 8, 8); } catch (e) { return '#808080'; }
    const d = tx.getImageData(0,0,8,8).data; let r=0,g=0,b=0,n=0;
    for (let i=0;i<d.length;i+=4){ if(d[i+3]<40) continue; r+=d[i]; g+=d[i+1]; b+=d[i+2]; n++; }
    if (!n) return '#808080';
    return 'rgb(' + Math.round(r/n) + ',' + Math.round(g/n) + ',' + Math.round(b/n) + ')';
  };
  const rect = (px,py,pw,ph,col) => { x.fillStyle = col; x.fillRect(px,py,pw,ph); };
  const aRGB = function (t) { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(t || ''); return m ? [+m[1], +m[2], +m[3]] : null; };
  /* 14 dic - este camino (sin puntos de pose) tomaba los colores de franjas de
     la FOTO ENTERA y no saltaba el fondo, asi que la ropa salia gris fija. Ahora
     se mide dentro de la caja de la figura y se descartan los pixeles del fondo,
     igual que en el camino con puntos. */
  const datos = (function () { try { return x.getImageData ? null : null; } catch (e) { return null; } })();
  const imgBase = (function () {
    const t = document.createElement('canvas'); t.width = W; t.height = H;
    const tx = t.getContext('2d', { willReadFrequently: true });
    try { tx.drawImage(base, 0, 0); } catch (e) { return null; }
    try { return tx.getImageData(0, 0, W, H); } catch (e) { return null; }
  })();
  const fondo = (function () {
    if (!imgBase) return null;
    const d = imgBase.data;
    const pts4 = [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]];
    let r = 0, g = 0, b = 0, n = 0;
    pts4.forEach(function (p2) {
      const i = (p2[1] * W + p2[0]) * 4;
      if (d[i + 3] < 40) return;
      r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
    });
    return n ? [r / n, g / n, b / n] : null;
  })();
  const cajaFig = (function () {
    if (!imgBase || !fondo) return { x0: 0, y0: 0, x1: 1, y1: 1 };
    const d = imgBase.data;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let yy = 0; yy < H; yy += 2) {
      for (let xx = 0; xx < W; xx += 2) {
        const i = (yy * W + xx) * 4;
        if (d[i + 3] < 40) continue;
        const dr = d[i] - fondo[0], dg = d[i + 1] - fondo[1], db = d[i + 2] - fondo[2];
        if (dr * dr + dg * dg + db * db < 40 * 40) continue;
        if (xx < x0) x0 = xx; if (xx > x1) x1 = xx;
        if (yy < y0) y0 = yy; if (yy > y1) y1 = yy;
      }
    }
    if (x1 < 0 || y1 < 0 || (x1 - x0) < 8 || (y1 - y0) < 8) return { x0: 0, y0: 0, x1: 1, y1: 1 };
    return { x0: x0 / W, y0: y0 / H, x1: (x1 + 1) / W, y1: (y1 + 1) / H };
  })();
  const medioCaja = (fx0, fy0, fx1, fy1) => {
    if (!imgBase) return medio(fx0, fy0, fx1, fy1);
    const d = imgBase.data;
    const ax0 = Math.max(0, Math.round((cajaFig.x0 + (cajaFig.x1 - cajaFig.x0) * fx0) * W));
    const ax1 = Math.min(W, Math.round((cajaFig.x0 + (cajaFig.x1 - cajaFig.x0) * fx1) * W));
    const ay0 = Math.max(0, Math.round((cajaFig.y0 + (cajaFig.y1 - cajaFig.y0) * fy0) * H));
    const ay1 = Math.min(H, Math.round((cajaFig.y0 + (cajaFig.y1 - cajaFig.y0) * fy1) * H));
    /* 14 dic - promedio de los pixeles de la franja, salteando el fondo y las
       sombras casi negras. El color mas frecuente elegia la sombra entre las
       piernas y el pantalon salia negro; el promedio simple mezclaba el fondo.
       Con estas dos exclusiones el promedio da el color de la prenda. */
    let r = 0, g = 0, b = 0, n = 0;
    for (let yy = ay0; yy < ay1; yy++) {
      for (let xx = ax0; xx < ax1; xx++) {
        const i = (yy * W + xx) * 4;
        if (d[i + 3] < 40) continue;
        if (fondo) {
          const dr = d[i] - fondo[0], dg = d[i + 1] - fondo[1], db = d[i + 2] - fondo[2];
          if (dr * dr + dg * dg + db * db < 40 * 40) continue;
        }
        const lum2 = d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1;
        if (lum2 < 24) continue;
        r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
      }
    }
    if (!n) return medio(fx0, fy0, fx1, fy1);
    return 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b / n) + ')';  };
  /* 14 dic - los trozos de la foto tambien se toman DENTRO de la caja de la
     figura: antes eran fracciones de la foto entera, asi que en una foto con
     aire alrededor la cara y las piernas se copiaban del fondo y salian blancas. */
  const trozoB = (fx0, fy0, fx1, fy1, dx, dy, dw, dh) => {
    const bx = cajaFig.x0 + (cajaFig.x1 - cajaFig.x0) * fx0;
    const by = cajaFig.y0 + (cajaFig.y1 - cajaFig.y0) * fy0;
    const ex = cajaFig.x0 + (cajaFig.x1 - cajaFig.x0) * fx1;
    const ey = cajaFig.y0 + (cajaFig.y1 - cajaFig.y0) * fy1;
    trozo(bx, by, ex, ey, dx, dy, dw, dh);
  };
  let pelo = medioCaja(0.30, 0.0, 0.70, 0.045);
  /* 14 dic - la franja de arriba incluye el brillo del pelo, y el promedio sale
     mucho mas claro que el pelo de verdad (Sam: 132,98,79 contra 85,68,51 del
     camino con puntos). Se mide la misma franja pero quedandose con la mitad
     oscura: el brillo no es el color del pelo. */
  (function () {
    try {
      const bx = cajaFig.x0 + (cajaFig.x1 - cajaFig.x0) * 0.30;
      const ex = cajaFig.x0 + (cajaFig.x1 - cajaFig.x0) * 0.70;
      const by = cajaFig.y0;
      const ey = cajaFig.y0 + (cajaFig.y1 - cajaFig.y0) * 0.05;
      const w = Math.max(1, Math.round((ex - bx) * W)), h = Math.max(1, Math.round((ey - by) * H));
      const t = document.createElement('canvas'); t.width = Math.max(1, Math.min(24, w)); t.height = Math.max(1, Math.min(24, h));
      const tx = t.getContext('2d');
      tx.drawImage(base, Math.round(bx * W), Math.round(by * H), w, h, 0, 0, t.width, t.height);
      const d = tx.getImageData(0, 0, t.width, t.height).data;
      const lums = [];
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 40) continue; lums.push(d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1); }
      if (lums.length < 4) return;
      const medio2 = lums.reduce(function (a2, b2) { return a2 + b2; }, 0) / lums.length;
      let r = 0, g = 0, b2 = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 40) continue;
        const lum = d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1;
        if (lum > medio2) continue;
        r += d[i]; g += d[i + 1]; b2 += d[i + 2]; n++;
      }
      if (n >= 4) pelo = 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b2 / n) + ')';
    } catch (e) {}
  })();
  /* 14 dic - si el pelo medido no se distingue de la cara (pasa cuando la
     franja de arriba cae en la frente), se deriva de la piel: oscurecida y con
     un poco mas de rojo. Asi el respaldo tampoco deja una cabeza calva. */
  (function () {
    const caraRef = medioCaja(0.44, 0.07, 0.56, 0.11);
    const a1 = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(pelo || '');
    const a2 = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(caraRef || '');
    if (!a1 || !a2) return;
    const lum = function (v) { return +v[1] * 0.3 + +v[2] * 0.6 + +v[3] * 0.1; };
    if (Math.abs(lum(a1) - lum(a2)) < lum(a2) * 0.18) {
      pelo = 'rgb(' + Math.round(+a2[1] * 0.70) + ',' + Math.round(+a2[2] * 0.65) + ',' + Math.round(+a2[3] * 0.65) + ')';
    }
  })();
  const ropa = medioCaja(0.3, 0.3, 0.7, 0.45);
  let piernas = medioCaja(0.38, 0.62, 0.62, 0.9);
  /* 14 dic - si la franja del pantalon cae en la sombra entre las piernas, el
     color sale casi negro: se vuelve a medir mas arriba, sobre una sola pierna. */
  (function () {
    const lum = function (t) { const q = aRGB(t); return q ? (q[0] * 0.3 + q[1] * 0.6 + q[2] * 0.1) : 255; };
    if (lum(piernas) >= 22) return;
    const alt = medioCaja(0.36, 0.52, 0.50, 0.74);
    if (lum(alt) >= 22) piernas = alt;
  })();
  let calzado = medioCaja(0.38, 0.94, 0.62, 1.0);
  /* 14 dic - si el zapato se midio del fondo (sale casi blanco), se usa el
     pantalon un poco mas oscuro: mejor un zapato oscuro que uno blanco falso. */
  (function () {
    const a1 = aRGB(calzado), a2 = aRGB(piernas);
    if (!a1 || !a2) return;
    const lum1 = a1[0] * 0.3 + a1[1] * 0.6 + a1[2] * 0.1;
    const lum2 = a2[0] * 0.3 + a2[1] * 0.6 + a2[2] * 0.1;
    if (lum1 > 200 || lum1 > lum2 + 90) {
      calzado = 'rgb(' + Math.round(a2[0] * 0.55) + ',' + Math.round(a2[1] * 0.55) + ',' + Math.round(a2[2] * 0.55) + ')';
    }
  })();
  let mangas = medioCaja(0.0, 0.3, 0.14, 0.5);
  /* 14 dic - la manga se mide en el borde de la caja, que muchas veces es fondo:
     si sale casi blanca o muy distinta de la camiseta, va del color de la
     camiseta (una sola prenda). */
  (function () {
    const a1 = aRGB(mangas), a2 = aRGB(ropa);
    if (!a1 || !a2) { mangas = ropa; return; }
    const lum1 = a1[0] * 0.3 + a1[1] * 0.6 + a1[2] * 0.1;
    const lum2 = a2[0] * 0.3 + a2[1] * 0.6 + a2[2] * 0.1;
    if (lum1 > 200 || Math.abs(lum1 - lum2) > 90) mangas = ropa;
  })();
  /* 14 dic - este camino ya NO pega trozos de la foto: pegaba tambien el fondo
     y salian parches blancos y una cara partida. Ahora pinta bloques planos con
     los colores MEDIDOS (pelo, piel, camiseta, pantalon y zapato), con el mismo
     reparto de cara que el camino principal. */
  const cara = medioCaja(0.42, 0.08, 0.58, 0.13);
  /* 14 dic - el ojo va casi negro (no un cafe mas oscuro que la ceja: asi la
     ceja y el ojo se leian como una sola mancha en forma de L) y el labio va
     salmon, del mismo tono que el camino con puntos, no vino. */
  const cOjo = (function () { const q = aRGB(cara) || [220, 180, 140]; return 'rgb(' + Math.round(q[0] * 0.14) + ',' + Math.round(q[1] * 0.14) + ',' + Math.round(q[2] * 0.14) + ')'; })();
  const cCeja = (function () { const q = aRGB(pelo) || [60, 45, 35]; return 'rgb(' + Math.round(q[0] * 0.80) + ',' + Math.round(q[1] * 0.80) + ',' + Math.round(q[2] * 0.80) + ')'; })();
  const cLabio = (function () {
    const q = aRGB(cara) || [220, 180, 140];
    return 'rgb(' + Math.min(255, Math.round(q[0] * 1.15)) + ',' + Math.round(q[1] * 1.03) + ',' + Math.round(q[2] * 1.10) + ')';
  })();
  /* cabeza: pelo en las cinco caras, cara al frente con su reparto */
  rect(8,0,8,8,pelo); rect(16,0,8,8,pelo); rect(0,8,8,8,pelo); rect(16,8,8,8,pelo); rect(24,8,8,8,pelo);
  rect(8,8,8,8,cara);
  rect(8,8,8,1,pelo);
  /* 14 dic - la cara de este camino se centra por los ojos igual que la del
     camino con puntos: ojo en la 11 (43,75% de la altura) y boca en la 14, con
     UNA sola fila de piel vacia bajo la boca. La ceja se queda en la 9 con su
     fila de piel en la 10: pegada al ojo (9 y 11 juntos, como en el otro
     camino) la ceja y el ojo se leen como una mancha en forma de L, porque
     aqui el ojo va casi negro y la ceja es cafe claro. */
  rect(9,9,2,1,cCeja); rect(13,9,2,1,cCeja);
  rect(10,11,1,1,cOjo); rect(13,11,1,1,cOjo);
  rect(11,14,2,1,cLabio);
  /* 14 dic - SE PINTAN LAS SEIS CARAS DE CADA CAJA. Antes faltaban la cara de
     adelante de las dos piernas y las seis caras de abajo: como el atlas se
     rellena con alfa 255, esos huecos quedaban NEGROS y el cuerpo salia con
     agujeros. */
  /* cuerpo: camiseta arriba y a los lados, pantalon en la cara de abajo */
  rect(20,16,8,4,ropa); rect(28,16,8,4,piernas);
  rect(16,20,4,12,ropa); rect(28,20,4,12,ropa);
  rect(20,20,8,12,ropa); rect(32,20,8,12,ropa);
  /* brazos: manga en las seis caras, mano de piel abajo */
  rect(44,16,4,4,mangas); rect(48,16,4,4,mangas);
  rect(36,48,4,4,mangas); rect(40,48,4,4,mangas);
  rect(40,20,4,12,mangas); rect(44,20,4,12,mangas); rect(48,20,4,12,mangas); rect(52,20,4,12,mangas);
  rect(32,52,4,12,mangas); rect(36,52,4,12,mangas); rect(40,52,4,12,mangas); rect(44,52,4,12,mangas);
  rect(44,29,4,3,cara); rect(36,61,4,3,cara);
  /* piernas: pantalon en las seis caras, calzado en la planta y en la bota */
  rect(4,16,4,4,piernas); rect(8,16,4,4,calzado);
  rect(20,48,4,4,piernas); rect(24,48,4,4,calzado);
  rect(0,20,4,12,piernas); rect(4,20,4,12,piernas); rect(8,20,4,12,piernas); rect(12,20,4,12,piernas);
  rect(16,52,4,12,piernas); rect(20,52,4,12,piernas); rect(24,52,4,12,piernas); rect(28,52,4,12,piernas);
  rect(4,29,4,3,calzado); rect(0,29,4,3,calzado); rect(8,29,4,3,calzado); rect(12,29,4,3,calzado);
  rect(20,61,4,3,calzado); rect(16,61,4,3,calzado); rect(24,61,4,3,calzado); rect(28,61,4,3,calzado);
  /* la piel va siempre opaca: un hueco transparente deja brazos y piernas con agujeros */
  try { const id = x.getImageData(0,0,64,64), px = id.data;
    for (let q2 = 3; q2 < px.length; q2 += 4) px[q2] = 255; x.putImageData(id,0,0); } catch (e) {}
  return c.toDataURL('image/png');
}

  /* ---------------- el detector, opcional ---------------- */
  var CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
  var MODELO = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
  var detector = null, pidiendo = null, fallo = false;

  function cargarDetector() {
    if (detector) return Promise.resolve(detector);
    if (fallo) return Promise.resolve(null);
    if (pidiendo) return pidiendo;
    pidiendo = (async function () {
      try {
        var V = await import(CDN + '/vision_bundle.mjs');
        var base = await V.FilesetResolver.forVisionTasks(CDN + '/wasm');
        detector = await V.PoseLandmarker.createFromOptions(base, {
          baseOptions: { modelAssetPath: MODELO, delegate: 'CPU' },
          runningMode: 'IMAGE', numPoses: 1
        });
        return detector;
      } catch (e) {
        fallo = true;
        return null;
      }
    })();
    return pidiendo;
  }

  function conTiempo(p, ms) {
    return Promise.race([p, new Promise(function (res) { setTimeout(function () { res(null); }, ms); })]);
  }

  /* ---------------- la figura: recorte y fondo ---------------- */
  function valeFigura(o) {
    var c = o && o.c, b = o && o.b;
    if (!c || !b) return false;
    if (c.cobertura <= 0.02 || c.cobertura > 0.85) return false;
    var asp = (c.y1 - c.y0) / Math.max(1, c.x1 - c.x0);
    if (asp < 1.05 || asp > 4.5) return false;
    /* una figura de pie no llena todo su rectangulo: si lo llena, el recorte se
       llevo escenario pegado y no vale como molde */
    var relleno = (c.cobertura * b.width * b.height) /
                  Math.max(1, (c.x1 - c.x0 + 1) * (c.y1 - c.y0 + 1));
    return relleno >= 0.14 && relleno <= 0.82;
  }

  function recorteDeFigura(img) {
    var prueba = [];
    var b2 = recortar(img, null);
    quitarFondoPorBorde(b2);
    prueba.push({ b: b2, c: cajaDeSilueta(b2), via: 'borde' });
    var b5 = recortar(img, null);
    quitarFondoPorRegion(b5); limpiarMascara(b5);
    prueba.push({ b: b5, c: cajaDeSilueta(b5), via: 'region' });
    /* una foto dentro de una captura de pantalla: primero se busca la foto que
       hay adentro y se le quita el fondo ahi, asi el marco no entra en la piel */
    var b3 = recortar(img, null);
    var escala = b3.width / Math.max(1, img.width);
    [[cajaDeColor(b3), 'color'], [cajaDeContenido(b3), 'contenido']].forEach(function (par) {
      var caja = par[0], via = par[1];
      if (!caja) return;
      var rec = recortarCaja(img, caja, escala);
      if (!rec) return;
      var rc = recortarACaja(rec, { x0: 0, y0: 0, x1: rec.width - 1, y1: rec.height - 1 });
      try { quitarFondoPorColores(rc, 4); } catch (e) { }
      prueba.push({ b: rc, c: cajaDeSilueta(rc), via: via });
      prueba.push({ b: rc, c: caja, via: via + '-caja' });
    });
    var captura = b3.width / Math.max(1, b3.height) >= 1.7;
    var peso = captura ? { region: 0, color: 1, contenido: 2, borde: 4 }
                       : { region: 0, borde: 2, color: 3, contenido: 4 };
    prueba.sort(function (a, b) {
      var pa = peso[a.via.split('-')[0]] || 0, pb = peso[b.via.split('-')[0]] || 0;
      if (pa !== pb) return pa - pb;
      return (b.c ? b.c.cobertura : 0) - (a.c ? a.c.cobertura : 0);
    });
    var elegida = null, i;
    for (i = 0; i < prueba.length; i++) if (valeFigura(prueba[i])) { elegida = prueba[i]; break; }
    if (!elegida) for (i = 0; i < prueba.length; i++) {
      var p = prueba[i];
      if (p.c && p.c.cobertura > 0.02 && p.c.cobertura < 0.995) { elegida = p; break; }
    }
    if (!elegida) return null;
    return elegida.b;
  }

  /* ---------------- lo que usa el juego ----------------
     desdeFoto(img) devuelve {piel, base, conPuntos}. La piel es la misma clase
     de dato que la de "Cargar piel 64x64": un dataURL PNG de 64x64. */
  async function desdeFoto(img, opciones) {
    var op = opciones || {};
    var lienzo = lienzoDeFoto(img);
    var pts = null;
    if (op.detector !== false) {
      try {
        var det = await conTiempo(cargarDetector(), op.espera || 12000);
        if (det) {
          var r = det.detect(lienzo);
          pts = (r && r.landmarks && r.landmarks[0]) || null;
        }
      } catch (e) { pts = null; }
    }
    var base = recorteDeFigura(lienzo);
    if (!base) base = recortar(lienzo, null);
    /* si el recorte quedo vacio no hay figura que convertir: mejor decirlo que
       devolver una piel gris que no es de nadie */
    try {
      var caja = cajaDeSilueta(base);
      if (!caja || caja.cobertura < 0.02) return { piel: null, base: base, conPuntos: false, motivo: 'sin figura' };
    } catch (e0) { }
    var cv = aCanvas(base);
    var piel = null;
    try { piel = pielDesdeFoto(cv, pts); } catch (e) { piel = null; }
    if (!piel) { try { piel = pielDesdeFigura(base); } catch (e2) { piel = null; } }
    return { piel: piel, base: base, conPuntos: !!pts };
  }

  window.__pielDesdeFoto = {
    desdeFoto: desdeFoto,
    desdeFigura: function (img) { return pielDesdeFigura(img); },
    recorteDeFigura: recorteDeFigura,
    prepararDetector: function () { return cargarDetector(); },
    hayDetector: function () { return !!detector; }
  };
})();
