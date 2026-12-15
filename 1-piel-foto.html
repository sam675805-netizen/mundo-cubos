<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>molde desde una foto</title>
<style>
html,body{margin:0;height:100%;background:#0e1116;color:#d7ecf7;font:14px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;overflow:hidden}
#app{position:absolute;inset:0;display:flex;flex-direction:column}
#barra{height:44px;flex:0 0 44px;display:flex;flex-wrap:nowrap;align-items:center;gap:8px;padding:0 10px;background:#141a22;border-bottom:1px solid #22303c;overflow:hidden}
#barra b{font-weight:600;font-size:14px;white-space:nowrap;flex:0 0 auto}
#volver{flex:0 0 auto;display:flex;align-items:center;gap:6px;min-height:36px;min-width:44px;padding:7px 13px;
  border-radius:8px;background:#24303c;border:1px solid #3d5a75;color:#eaf4fb;font:700 13px/1 system-ui;
  cursor:pointer;z-index:9;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#volver:active{background:#1f6feb;border-color:#1f6feb}
body.embebido #barra{height:40px;flex-basis:40px;background:transparent;border-bottom:0}
#volver svg{width:16px;height:16px;flex:0 0 auto}
@media (max-width:700px){#barra b{display:none}}
@media (max-width:560px){#estado{display:none}
  /* con la barra envuelta en varias filas, la base fija de 44px recortaba los
     botones: se deja crecer */
  #barra{gap:5px;padding:4px 5px;flex-wrap:wrap;height:auto;flex:0 0 auto}
  #estado.aviso{display:block;flex:1 1 100%;order:9;white-space:normal;line-height:1.3;
    font-size:12.5px;font-weight:600;color:#ffd166;padding:2px 2px 5px}
  #volver span{display:none}#volver{padding:7px 10px}
  #btnFoto,#usar{font-size:12px;padding:6px 9px}
  #barra .seg button{padding:6px 6px;font-size:10px}}
#btnFoto{display:inline-block;flex:0 0 auto;white-space:nowrap;padding:7px 12px;border-radius:8px;background:#1f6feb;color:#fff;font-weight:600;cursor:pointer}
#usar{flex:0 0 auto;white-space:nowrap;padding:7px 12px;border:0;border-radius:8px;background:#1f9d55;color:#fff;font-weight:600;font-family:inherit;font-size:14px;cursor:pointer}
#usar:active{background:#178045}
@media (max-width:560px){#usar span.largo{display:none}}
#carta{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(4,7,14,.82);padding:14px}
#carta.on{display:flex}
#cartaCaja{width:min(420px,92vw);background:#0d1524;border:1px solid #2b3a55;border-radius:14px;padding:14px 16px 16px;color:#e8eefc;font-family:system-ui,Segoe UI,Roboto,sans-serif}
#cartaCaja h3{margin:0 0 6px;font-size:16px}
#cartaCaja p{margin:0 0 10px;font-size:13px;color:#9fd0ff;min-height:16px}
#cartaCaja input{width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid #2b3a55;background:#16213a;color:#e8eefc;font-size:16px;font-family:inherit}
#cartaCaja .fila{display:flex;gap:8px;margin-top:12px}
#cartaCaja button{flex:1;padding:11px;border-radius:10px;border:1px solid #2b3a55;background:#16213a;color:#e8eefc;font-family:inherit;font-size:15px;font-weight:600;cursor:pointer}
#cartaCaja #cartaSi{background:#1f9d55;border-color:#1f9d55}
#btnFoto input{display:none}
#estado{font-size:12px;color:#8fb0c4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1 1 0;min-width:0}
#vista{position:relative;flex:1 1 auto;min-height:0;touch-action:none;overscroll-behavior:none}
/* el telefono de Sam trabaja en horizontal: los botones pasan a una columna a la
   izquierda y los dos paneles quedan uno al lado del otro, asi la figura tiene
   todo el alto de la pantalla */
#app.horizontal{flex-direction:row}
#app.horizontal #barra{flex:0 0 152px;width:152px;height:100%;flex-direction:column;align-items:stretch;
  gap:7px;padding:9px 8px;border-bottom:0;border-right:1px solid #22303c;overflow-y:auto;overflow-x:hidden}
#app.horizontal #barra b{display:none}
#app.horizontal #estado{flex:0 0 auto;white-space:normal;line-height:1.25;font-size:11.5px;max-height:44px}
#app.horizontal #volver{justify-content:center}
#app.horizontal #volver span{display:inline}
#app.horizontal #barra .seg{flex-wrap:wrap}
#app.horizontal #usar{font-size:12.5px;padding:8px 6px;white-space:normal}
#app.horizontal #btnFoto{font-size:12.5px;padding:8px 6px;text-align:center}
#app.horizontal #mini{left:calc(50% - 92px);right:auto}
#vertodo{position:absolute;right:8px;bottom:8px;z-index:7;padding:7px 10px;border-radius:9px;border:1px solid #3d5a75;
  background:rgba(20,30,40,.9);color:#eaf4fb;font:700 12px/1 system-ui;cursor:pointer;display:none}
#vertodo.on{display:block}
#rotulos.horiz b.abajo{left:calc(50% + 8px);top:6px}
#rotulos.horiz i{left:50%;right:auto;top:0;bottom:0;width:1px;height:auto}
#rotulos{position:absolute;inset:0;pointer-events:none;z-index:3}
#rotulos b{position:absolute;left:8px;font:700 10px system-ui,Segoe UI,Roboto,sans-serif;letter-spacing:.1em;color:#cfe6ff;
  background:rgba(12,18,26,.72);border:1px solid #22303c;border-radius:5px;padding:2px 6px}
#rotulos b.arriba{top:6px}
#rotulos b.abajo{top:calc(50% + 6px)}
#rotulos i{position:absolute;left:0;right:0;top:50%;height:1px;background:#22303c}
#vista canvas:not(#mini){display:block;width:100%;height:100%;touch-action:none}
#previa{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:52%;max-height:94%;border-radius:8px;display:none;z-index:1}
#mini{position:absolute;right:8px;top:8px;width:84px;height:auto;border:1px solid #2a3a4a;border-radius:6px;background:#0b0f14;z-index:2}
#barra .seg{display:flex;gap:4px;flex:0 0 auto}
#barra .seg button{flex:0 0 auto;min-width:0;padding:6px 9px;font-size:11px;border-radius:7px}
.bloque{display:flex;flex-direction:column;gap:4px;flex:1 1 0;min-width:0}
.bloque span{font-size:11px;color:#7fa0b4;text-transform:uppercase;letter-spacing:.6px}
.botones{display:flex;gap:6px}
button{flex:1 1 0;min-width:0;padding:9px 4px;border-radius:8px;border:1px solid #2a3a4a;background:#161d26;color:#bcd4e2;font:600 12px/1 system-ui;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button.on{background:#1f6feb;border-color:#1f6feb;color:#fff}
</style>
</head><body>
<div id="app">
  <div id="barra">
    <button id="volver" type="button" aria-label="Volver">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>
      <span>Volver</span>
    </button>
    <label id="btnFoto">Elegir foto<input id="file" type="file" accept="image/*"></label>
    <button id="usar" type="button">Usar<span class="largo"> este personaje</span></button>
    <div class="seg" id="modosVol"><button data-v="plano">plano</button><button data-v="grosor" class="on">grosor</button><button data-v="bulto">bulto</button></div>
    <span id="estado">cargando el detector...</span>
  </div>
  <div id="vista"><img id="previa" alt=""><canvas id="mini" width="84" height="112"></canvas>
    <div id="rotulos"><b class="arriba">HUMANO</b><i></i><b class="abajo">MINECRAFT</b></div>
    <button id="vertodo" type="button">Ver todo</button></div>
</div>
<div id="carta">
  <div id="cartaCaja">
    <h3>Guardar el personaje</h3>
    <p id="cartaNota"></p>
    <input id="cartaNombre" type="text" placeholder="Nombre del personaje" autocomplete="off" enterkeyhint="done">
    <div class="fila"><button id="cartaSi" type="button">Guardar</button><button id="cartaNo" type="button">Cancelar</button></div>
  </div>
</div>
<script src="three.min.js"></script>
<script type="module">
/* el detector viene del CDN; si no hay red, de los archivos locales */
const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const MODELO_URL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
let Vision = null, origenVision = '';
try {
  Vision = await import(CDN + '/vision_bundle.mjs');
  origenVision = 'cdn';
} catch (e) {
  /* sin CDN se prueba con los archivos del repo; si tampoco estan, la pagina
     sigue viva y el molde se arma recortando la foto, sin detector */
  try { Vision = await import('./pruebas/mp/vision_bundle.mjs'); origenVision = 'local'; }
  catch (e2) { Vision = null; origenVision = ''; }
}
const { PoseLandmarker, ImageSegmenter, FilesetResolver } = (Vision || {});
const SEG_URL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';
const q = new URLSearchParams(location.search);
const estadoEl = document.getElementById('estado');
const decir = t => { estadoEl.textContent = t; estadoEl.classList.remove('aviso'); };
const avisar = t => { estadoEl.textContent = t; estadoEl.classList.add('aviso'); estadoLog = [t]; document.title = t; };
let estadoLog = [];
const log = t => { estadoLog.push(t); decir(estadoLog.slice(-3).join(' · ')); document.title = estadoLog.join(' | '); };

/* ================= codigo comun con las paginas de prueba ================= */
const E = [[0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],[9,10],[11,12],[11,13],[13,15],[15,17],[15,19],[15,21],[17,19],[12,14],[14,16],[16,18],[16,20],[16,22],[18,20],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28],[27,29],[28,30],[29,31],[30,32],[27,31],[28,32]];
const MAPA = { LeftArm:[11,13], LeftForeArm:[13,15], LeftHand:[15,19], RightArm:[12,14], RightForeArm:[14,16], RightHand:[16,20],
  LeftUpLeg:[23,25], LeftLeg:[25,27], LeftFoot:[27,31], RightUpLeg:[24,26], RightLeg:[26,28], RightFoot:[28,32],
  LeftShoulder:[0,11], RightShoulder:[0,12] };
const ORDEN = ['Hips','Spine','Spine1','Spine2','Neck','Neck1','Neck2','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand',
  'RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot'];

function proporciones(pts) {
  const P = i => pts[i] || { x:0, y:0 };
  const d = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
  const hI=P(11),hD=P(12),cI=P(23),cD=P(24),rI=P(25),tI=P(27),coI=P(13),muI=P(15);
  const cm={x:(cI.x+cD.x)/2,y:(cI.y+cD.y)/2}, hm={x:(hI.x+hD.x)/2,y:(hI.y+hD.y)/2};
  const alto = Math.abs(tI.y - P(0).y) || 1;
  return { hombros:d(hI,hD)/alto, caderas:d(cI,cD)/alto, brazo:(d(hI,coI)+d(coI,muI))/alto,
           pierna:(d(cI,rI)+d(rI,tI))/alto, muslo:d(cI,rI)/alto, tronco:d(hm,cm)/alto, cabeza:d(P(0),hm)/alto };
}

function aplicarPose(raiz, mundo) {
  const T = THREE;
  const limpia = n => { let t=String(n||'').toLowerCase().replace(/[^a-z0-9]/gi,''); const i=t.lastIndexOf('mixamorig'); return i>=0?t.slice(i+9):t; };
  const huesos = {}; raiz.traverse(o => { if (o.isBone && !huesos[limpia(o.name)]) huesos[limpia(o.name)] = o; });
  raiz.updateMatrixWorld(true);
  let n = 0;
  const vA=new T.Vector3(), vB=new T.Vector3(), vC=new T.Vector3();
  for (const nombre of ORDEN) {
    const b = huesos[limpia(nombre)]; if (!b) continue;
    const par = MAPA[nombre]; if (!par) continue;
    const p0 = mundo[par[0]], p1 = mundo[par[1]]; if (!p0 || !p1) continue;
    const obj = new T.Vector3(p1.x-p0.x, -(p1.y-p0.y), -(p1.z-p0.z));
    if (obj.lengthSq() < 1e-9) continue; obj.normalize();
    const hijo = b.children.find(c => c.isBone && c.position.lengthSq() > 1e-9) || b.children.find(c => c.isBone);
    if (!hijo) continue;
    b.getWorldPosition(vA); hijo.getWorldPosition(vB);
    const act = vC.copy(vB).sub(vA); if (act.lengthSq() < 1e-9) continue; act.normalize();
    const giro = new T.Quaternion().setFromUnitVectors(act, obj);
    const pq = new T.Quaternion(); if (b.parent) b.parent.getWorldQuaternion(pq);
    b.quaternion.premultiply(pq.clone().invert().multiply(giro).multiply(pq)).normalize();
    b.updateMatrixWorld(true);
    n++;
  }
  return n;
}


/* ---------------- colores de la foto y piel 64x64 ---------------- */
function colorEn(img, cx, cy, r) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const x = Math.max(0, Math.round(cx * img.width - r)), y = Math.max(0, Math.round(cy * img.height - r));
  const w = Math.min(img.width - x, r * 2), h = Math.min(img.height - y, r * 2);
  if (w < 1 || h < 1) return [128, 128, 128];
  g.drawImage(img, x, y, w, h, 0, 0, 64, 64);
  const d = g.getImageData(0, 0, 64, 64).data;
  let r0 = 0, g0 = 0, b0 = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) { r0 += d[i]; g0 += d[i+1]; b0 += d[i+2]; n++; }
  n = n || 1;
  return [Math.round(r0/n), Math.round(g0/n), Math.round(b0/n)];
}
function pielDeFoto(pts, img) {
  const P = i => pts[i] || { x: 0.5, y: 0.5 };
  const medio = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const ancho = Math.max(0.02, Math.abs(P(11).x - P(12).x));
  const r = Math.max(3, Math.round(img.width * ancho * 0.16));
  const piel = colorEn(img, P(0).x, P(0).y + 0.02, Math.max(3, Math.round(r * 0.7)));   /* cara */
  const antebrazo = colorEn(img, medio(P(13), P(15)).x, medio(P(13), P(15)).y, r);        /* antebrazo */
  const camisa = colorEn(img, medio(P(11), P(12)).x, medio(P(11), P(12)).y + 0.04, r * 1.4);
  const pantalon = colorEn(img, medio(P(23), P(25)).x, medio(P(23), P(25)).y, r * 1.2);
  let zapato = colorEn(img, P(31).x, P(31).y, r * 0.8);
  /* si el pie cae fuera de la foto el muestreo devuelve el gris de relleno:
     se usa el pantalon oscurecido en vez de un gris que no es de nadie */
  if (zapato[0] === 128 && zapato[1] === 128 && zapato[2] === 128)
    zapato = [Math.round(pantalon[0]*0.55), Math.round(pantalon[1]*0.55), Math.round(pantalon[2]*0.55)];
  const rgb = c => 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
  const g = cv.getContext('2d');
  g.fillStyle = rgb(camisa); g.fillRect(0, 0, 64, 64);
  /* cabeza */
  g.fillStyle = rgb(piel); g.fillRect(8, 0, 24, 16);
  /* pelo: la parte de arriba y la nuca, un poco mas oscura que la piel */
  const pelo = [Math.round(piel[0]*0.45), Math.round(piel[1]*0.42), Math.round(piel[2]*0.40)];
  g.fillStyle = rgb(pelo); g.fillRect(8, 0, 24, 3); g.fillRect(24, 8, 8, 8);
  /* cara: ojos y boca, simple */
  g.fillStyle = 'rgb(40,34,32)'; g.fillRect(10, 11, 2, 2); g.fillRect(14, 11, 2, 2);
  g.fillStyle = 'rgb(150,90,86)'; g.fillRect(11, 14, 4, 1);
  /* cuerpo: camisa en las seis caras */
  g.fillStyle = rgb(camisa); g.fillRect(16, 16, 24, 16);
  /* brazos: manga arriba, piel en las manos (ultimas 3 filas) */
  g.fillStyle = rgb(camisa); g.fillRect(40, 16, 16, 16); g.fillRect(32, 48, 16, 16);
  g.fillStyle = rgb(antebrazo); g.fillRect(40, 29, 16, 3); g.fillRect(32, 61, 16, 3);
  /* piernas: pantalon, y calzado en las ultimas filas */
  g.fillStyle = rgb(pantalon); g.fillRect(0, 16, 16, 16); g.fillRect(0, 48, 16, 16);
  g.fillStyle = rgb(zapato); g.fillRect(0, 29, 16, 3); g.fillRect(0, 61, 16, 3);
  return { textura: new THREE.CanvasTexture(cv), colores: { piel: piel, antebrazo: antebrazo, camisa: camisa, pantalon: pantalon, zapato: zapato } };
}



/* ---------------- atlas 64x64 con la MISMA tabla que usa el juego ---------------- */
const LAYOUT = {
  cabeza:  { der:[0,8,8,8], izq:[16,8,8,8], arriba:[8,0,8,8], abajo:[16,0,8,8], frente:[8,8,8,8], atras:[24,8,8,8] },
  torso:   { der:[16,20,4,12], izq:[28,20,4,12], arriba:[20,16,8,4], abajo:[28,16,8,4], frente:[20,20,8,12], atras:[32,20,8,12] },
  brazoD:  { der:[40,20,4,12], izq:[48,20,4,12], arriba:[44,16,4,4], abajo:[48,16,4,4], frente:[44,20,4,12], atras:[52,20,4,12] },
  brazoI:  { der:[32,52,4,12], izq:[40,52,4,12], arriba:[36,48,4,4], abajo:[40,48,4,4], frente:[36,52,4,12], atras:[44,52,4,12] },
  piernaD: { der:[0,20,4,12], izq:[8,20,4,12], arriba:[4,16,4,4], abajo:[8,16,4,4], frente:[4,20,4,12], atras:[12,20,4,12] },
  piernaI: { der:[16,52,4,12], izq:[24,52,4,12], arriba:[20,48,4,4], abajo:[24,48,4,4], frente:[20,52,4,12], atras:[28,52,4,12] }
};
function atlasDeFoto(c) {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const g = cv.getContext('2d');
  const R = x => 'rgb(' + x[0] + ',' + x[1] + ',' + x[2] + ')';
  const pelo = [Math.round(c.piel[0]*0.34), Math.round(c.piel[1]*0.30), Math.round(c.piel[2]*0.28)];
  const zona = (z, color) => { const t = LAYOUT[z]; g.fillStyle = R(color);
    for (const k in t) { const r = t[k]; g.fillRect(r[0], r[1], r[2], r[3]); } };
  zona('cabeza', c.piel);
  const tc = LAYOUT.cabeza; g.fillStyle = R(pelo);
  g.fillRect(tc.arriba[0], tc.arriba[1], tc.arriba[2], tc.arriba[3]);
  for (const k of ['der','izq','atras']) { const r = tc[k]; g.fillRect(r[0], r[1], r[2], 2); }
  /* la cara se dibuja en el cuadro de 8x8 del frente: ojos y boca, como el
     personaje de bloques. Nada de proyectar la foto sobre la malla. */
  const fr = tc.frente;
  g.fillStyle = 'rgb(38,32,30)';
  g.fillRect(fr[0] + 1, fr[1] + 3, 2, 2); g.fillRect(fr[0] + 5, fr[1] + 3, 2, 2);
  g.fillStyle = 'rgb(150,88,84)'; g.fillRect(fr[0] + 3, fr[1] + 6, 2, 1);
  zona('torso', c.camisa);
  for (const z of ['brazoD','brazoI']) { zona(z, c.piel); const t = LAYOUT[z];
    for (const k of ['der','izq','frente','atras']) { const r = t[k]; g.fillStyle = R(c.camisa); g.fillRect(r[0], r[1], r[2], Math.round(r[3]*0.35)); } }
  for (const z of ['piernaD','piernaI']) { zona(z, c.pantalon); }
  /* el calzado del juego lee un pixel fijo del atlas: (2.5, 35.5)/64. Se pinta
     ahi un bloque con el color del zapato de la foto; si no, sale negro. */
  g.fillStyle = R(c.zapato); g.fillRect(0, 33, 6, 6);
  return cv;
}
/* la cara sale de la FOTO: recorte alrededor de la nariz, del tamano de las
   orejas. Es lo que espera componerPiel para pintar ojos y boca */
function caraRecorte(pts, img) {
  const P = i => pts[i] || { x: 0.5, y: 0.45 };
  const ancho = Math.max(0.03, Math.abs(P(7).x - P(8).x));
  const cx = P(0).x, cy = P(0).y - ancho * 0.15;
  const lado = ancho * 1.75;
  const S = 460, cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  const g = cv.getContext('2d');
  const sx = Math.max(0, (cx - lado / 2) * img.width), sy = Math.max(0, (cy - lado / 2) * img.height);
  const sw = Math.min(img.width - sx, lado * img.width), sh = Math.min(img.height - sy, lado * img.height);
  cv.cajaFoto = { sx: sx, sy: sy, sw: sw, sh: sh, iw: img.width, ih: img.height, lado: S };
  g.fillStyle = '#c8b8a8'; g.fillRect(0, 0, S, S);
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, sx, sy, sw, sh, 0, 0, S, S);
  /* la cabeza mide ~60 px en una foto de cuerpo entero: se le da un poco de
     contraste y foco para que la cara no salga lavada */
  const id = g.getImageData(0, 0, S, S);
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    for (let k = 0; k < 3; k++) { d[i+k] = Math.max(0, Math.min(255, (d[i+k] - 128) * 1.18 + 128)); }
  }
  g.putImageData(id, 0, 0);
  return cv;
}
function caraDeFoto(c) {
  const S = 200, cv = document.createElement('canvas'); cv.width = S; cv.height = S; const g = cv.getContext('2d');
  const R = x => 'rgb(' + x[0] + ',' + x[1] + ',' + x[2] + ')';
  const pelo = [Math.round(c.piel[0]*0.34), Math.round(c.piel[1]*0.30), Math.round(c.piel[2]*0.28)];
  g.fillStyle = R(c.piel); g.fillRect(0, 0, S, S);
  g.fillStyle = R(pelo); g.fillRect(0, 0, S, S*0.24);
  g.fillStyle = 'rgb(38,32,30)';
  g.fillRect(S*0.24, S*0.46, S*0.15, S*0.09); g.fillRect(S*0.61, S*0.46, S*0.15, S*0.09);
  g.fillStyle = R(pelo);
  g.fillRect(S*0.22, S*0.38, S*0.19, S*0.03); g.fillRect(S*0.59, S*0.38, S*0.19, S*0.03);
  g.fillStyle = 'rgb(150,88,84)'; g.fillRect(S*0.38, S*0.72, S*0.24, S*0.045);
  return cv;
}

/* ---------------- pedazos REALES de la foto para el atlas ---------------- */
const SEG_PARTE = {
  cabeza:  [[0,3],[0,6],[3,7],[6,8],[1,2],[4,5],[0,9],[0,10]],
  tronco:  [[11,12],[11,23],[12,24],[23,24]],
  brazoI:  [[11,13],[13,15],[15,17],[15,19],[15,21]],
  brazoD:  [[12,14],[14,16],[16,18],[16,20],[16,22]],
  piernaI: [[23,25],[25,27]],
  piernaD: [[24,26],[26,28]],
  pieI:    [[27,29],[27,31],[29,31]],
  pieD:    [[28,30],[28,32],[30,32]]
};
function dSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx*dx + dy*dy;
  let t = l2 > 1e-9 ? ((px-ax)*dx + (py-ay)*dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t*dx), py - (ay + t*dy));
}
/* devuelve un canvas por parte, con SOLO los pixeles de esa parte y su alfa */
function recortesDeFoto(img, pts, mask) {
  const ESC = 700 / Math.max(img.width, img.height);
  const W = Math.round(img.width * ESC), H = Math.round(img.height * ESC);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.drawImage(img, 0, 0, W, H);
  const base = g.getImageData(0, 0, W, H);
  if (mask) {
    const m = mask.getAsFloat32Array(), mw = mask.width, mh = mask.height;
    for (let y = 0; y < H; y++) { const my = Math.min(mh-1, Math.floor(y*mh/H));
      for (let x = 0; x < W; x++) { const mx = Math.min(mw-1, Math.floor(x*mw/W));
        let v = m[my*mw+mx]; v = v < 0.35 ? 0 : (v > 0.65 ? 1 : (v-0.35)/0.3);
        base.data[(y*W+x)*4+3] = Math.round(v*255); } }
  }
  const nombres = Object.keys(SEG_PARTE);
  const mapa = new Int8Array(W*H).fill(-1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (base.data[(y*W+x)*4+3] < 128) continue;
    let mejor = -1, dmin = 1e9;
    for (let k = 0; k < nombres.length; k++) for (const [a,b] of SEG_PARTE[nombres[k]]) {
      if (!pts[a] || !pts[b]) continue;
      const d = dSeg(x, y, pts[a].x*W, pts[a].y*H, pts[b].x*W, pts[b].y*H);
      if (d < dmin) { dmin = d; mejor = k; }
    }
    mapa[y*W+x] = mejor;
  }
  /* caja de la figura en UV de la foto, para la proyeccion */
  let u0 = 1, v0 = 1, u1 = 0, v1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (base.data[(y*W+x)*4+3] < 128) continue;
    if (x < u0*W) u0 = x/W; if (x > u1*W) u1 = x/W;
    if (y < v0*H) v0 = y/H; if (y > v1*H) v1 = y/H;
  }
  const recortes = {};
  for (let k = 0; k < nombres.length; k++) {
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (mapa[y*W+x] !== k) continue;
      if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y; n++;
    }
    if (!n) continue;
    const w = maxx-minx+1, h = maxy-miny+1;
    const rc = document.createElement('canvas'); rc.width = w; rc.height = h;
    const g2 = rc.getContext('2d');
    const id = g2.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p2 = (miny+y)*W + (minx+x);
      if (mapa[p2] !== k) continue;
      const j = (y*w+x)*4, i = p2*4;
      id.data[j] = base.data[i]; id.data[j+1] = base.data[i+1]; id.data[j+2] = base.data[i+2]; id.data[j+3] = base.data[i+3];
    }
    g2.putImageData(id, 0, 0);
    /* el recorte tiene huecos donde la parte no llega (entre las piernas, entre
       el brazo y el cuerpo). Si se pega asi en el atlas quedan agujeros negros:
       se estira el color de los bordes hacia adentro hasta taparlos */
    const anchoMax = Math.max(w, h);
    for (let paso = 0; paso < Math.min(80, anchoMax); paso++) {
      let quedo = 0;
      const copia = new Uint8ClampedArray(id.data);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const j = (y*w+x)*4;
        if (copia[j+3] > 0) continue;
        let R = 0, G = 0, B = 0, n = 0;
        for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nx = x+dx, ny = y+dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const jj = (ny*w+nx)*4;
          if (copia[jj+3] === 0) continue;
          R += copia[jj]; G += copia[jj+1]; B += copia[jj+2]; n++;
        }
        if (n) { id.data[j] = R/n; id.data[j+1] = G/n; id.data[j+2] = B/n; id.data[j+3] = 255; quedo++; }
      }
      if (!quedo) break;
    }
    g2.putImageData(id, 0, 0);
    recortes[nombres[k]] = rc;
  }
  const salida = document.createElement('canvas'); salida.width = W; salida.height = H;
  salida.getContext('2d').putImageData(base, 0, 0);
  return { recortes: recortes, cv: salida, caja: { u0: u0, v0: v0, u1: u1, v1: v1 } };
}
/* el atlas a 8x (512x512): cada cara de cada zona lleva su pedazo de foto */
function atlasDeFotoReal(recortes, c, E) {
  E = E || 8;
  const cv = document.createElement('canvas'); cv.width = 64*E; cv.height = 64*E;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const R = x => 'rgb(' + x[0] + ',' + x[1] + ',' + x[2] + ')';
  const pelo = [Math.round(c.piel[0]*0.34), Math.round(c.piel[1]*0.30), Math.round(c.piel[2]*0.28)];
  const parteDe = { cabeza:'cabeza', torso:'tronco', brazoD:'brazoD', brazoI:'brazoI',
                    piernaD:'piernaD', piernaI:'piernaI' };
  for (const z in LAYOUT) {
    const rec = recortes[parteDe[z]];
    for (const cara in LAYOUT[z]) {
      const r = LAYOUT[z][cara];
      if (rec) g.drawImage(rec, r[0]*E, r[1]*E, r[2]*E, r[3]*E);
      else { g.fillStyle = R(z === 'cabeza' ? c.piel : c.camisa); g.fillRect(r[0]*E, r[1]*E, r[2]*E, r[3]*E); }
    }
  }
  /* la tapa de arriba de la cabeza va del color del pelo */
  const ta = LAYOUT.cabeza.arriba;
  g.fillStyle = R(pelo); g.fillRect(ta[0]*E, ta[1]*E, ta[2]*E, ta[3]*E);
  /* el calzado lee un pixel fijo del atlas: ahi va el pedazo del pie */
  const pie = recortes.pieI || recortes.pieD;
  if (pie) g.drawImage(pie, 0, 33*E, 6*E, 6*E);
  else { g.fillStyle = R(c.zapato); g.fillRect(0, 33*E, 6*E, 6*E); }
  return cv;
}
/* Pinta el cuerpo por zonas de altura: cabeza, torso, piernas y pies. No depende
   de las UV del modelo, asi que sirve para cualquiera de la biblioteca. */
function pintarPorZonas(raiz, c) {
  /* zona por HUESO mas cercano, no por altura: con bandas de altura la cabeza
     caia fuera y el torso se comia los brazos */
  const limpia = n => { let t=String(n||'').toLowerCase().replace(/[^a-z0-9]/gi,''); const i=t.lastIndexOf('mixamorig'); return i>=0?t.slice(i+9):t; };
  const ZONA = { head:'piel', neck:'piel', leftarm:'piel', leftforearm:'piel', lefthand:'piel',
    rightarm:'piel', rightforearm:'piel', righthand:'piel',
    spine:'camisa', spine1:'camisa', spine2:'camisa', chest:'camisa', hips:'camisa',
    leftshoulder:'camisa', rightshoulder:'camisa',
    leftupleg:'pantalon', leftleg:'pantalon', rightupleg:'pantalon', rightleg:'pantalon',
    leftfoot:'zapato', lefttoebase:'zapato', rightfoot:'zapato', righttoebase:'zapato' };
  raiz.updateMatrixWorld(true);
  const anclas = []; const v = new THREE.Vector3();
  let yCabeza = null, xIzq = null, xDer = null, xCadera = null;
  raiz.traverse(o => {
    if (!o.isBone) return;
    const k = limpia(o.name); const z = ZONA[k]; if (!z) return;
    o.getWorldPosition(v);
    if (k === 'head') yCabeza = v.y;
    if (k === 'hips') xCadera = v.x;
    if (k === 'leftarm') xIzq = v.x;
    if (k === 'rightarm') xDer = v.x;
    anclas.push({ x: v.x, y: v.y, z: v.z, zona: z, k });
  });
  const anchoH = (xIzq !== null && xDer !== null) ? Math.abs(xIzq - xDer) : 0;
  const cx = xCadera !== null ? xCadera : 0;
  const caja = new THREE.Box3().setFromObject(raiz);
  const alto = Math.max(1e-6, caja.max.y - caja.min.y);
  const rgb = x => [x[0]/255, x[1]/255, x[2]/255];
  const pelo = [Math.round(c.piel[0]*0.40), Math.round(c.piel[1]*0.36), Math.round(c.piel[2]*0.34)];
  const cuenta = {};
  raiz.traverse(o => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    const pos = o.geometry.attributes.position;
    const col = new Float32Array(pos.count * 3);
    /* los huesos viven en el espacio del rig; los vertices en el de la malla.
       Se pasan los huesos al espacio de la malla o la distancia no significa nada */
    const inv = o.matrixWorld.clone().invert();
    const anclasM = anclas.map(a => { const q = new THREE.Vector3(a.x, a.y, a.z).applyMatrix4(inv); return { x: q.x, y: q.y, z: q.z, zona: a.zona, k: a.k }; });
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      let mejor = null, d2 = Infinity;
      for (const a of anclasM) {
        const dx = v.x-a.x, dy = v.y-a.y, dz = v.z-a.z, d = dx*dx+dy*dy+dz*dz;
        if (d < d2) { d2 = d; mejor = a; }
      }
      let z = mejor ? mejor.zona : 'camisa';
      const k0 = mejor ? mejor.k : '';
      /* un hueso de brazo solo pinta brazo: si el vertice esta dentro del ancho
         de los hombros es torso, no brazo */
      if (z === 'piel' && /arm|hand/.test(k0) && anchoH > 0 && Math.abs(v.x - cx) < 0.30 * anchoH) z = 'camisa';
      /* la coronilla va de pelo: el 45% de arriba del craneo */
      if (z === 'piel' && yCabeza !== null && v.y > yCabeza + 0.72 * (caja.max.y - yCabeza)) z = 'pelo';
      const k = z === 'pelo' ? pelo : c[z];
      cuenta[z] = (cuenta[z] || 0) + 1;
      const r = rgb(k);
      col[i*3] = r[0]; col[i*3+1] = r[1]; col[i*3+2] = r[2];
    }
    if (window.__rojo) { for (let i=0;i<pos.count;i++){ col[i*3]=1; col[i*3+1]=0.1; col[i*3+2]=0.1; } }
    o.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    o.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    o.material.needsUpdate = true;
    window.__diag = (window.__diag || '') + ' | ' + JSON.stringify(cuenta) + ' anclas' + anclas.length
      + ' colores ' + JSON.stringify(c);
  });
}
/* ================= la app: entra una foto, sale el molde ================= */
const cont = document.getElementById('vista');
const ren = new THREE.WebGLRenderer({ antialias: true });
ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
cont.appendChild(ren.domElement);
const escena = new THREE.Scene();
escena.background = new THREE.Color(0x0e1116);
/* luz de estudio: el cuerpo humano es redondo y necesita sombra para verse
   redondo; el panel de Minecraft usa material sin luz y no cambia */
const luzClave = new THREE.DirectionalLight(0xffffff, 0.5);
luzClave.position.set(-0.9, 1.6, 2.2);
escena.add(luzClave);
const luzRelleno = new THREE.DirectionalLight(0xffffff, 0.25);
luzRelleno.position.set(1.6, 0.6, 1.2);
escena.add(luzRelleno);
escena.add(new THREE.AmbientLight(0xffffff, 0.62));
const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 200);
/* dos paneles en la misma pantalla: arriba el humano, abajo el de Minecraft.
   Es el mismo lienzo: se pinta dos veces, una en cada mitad. */
const escenaMC = new THREE.Scene();
escenaMC.background = new THREE.Color(0x0b1620);
const camMC = new THREE.PerspectiveCamera(30, 1, 0.01, 200);
let moldeMC = null, giroMC = q.has('giromc') ? parseFloat(q.get('giromc')) : 0;
ren.setScissorTest(true);

let detector = null;
const FOTO = { img: null, pts: null, mascara: null, base: null };
/* cuantas articulaciones movibles tiene el personaje (la lista HUESOS, al final
   del archivo): el detector devuelve 33 puntos de referencia, pero no todos se
   pueden tocar */
const ARTICULACIONES = 23;
let molde = null, modoVol = q.get('vol') || 'grosor', girando = false, giroY = q.has('giro') ? parseFloat(q.get('giro')) : 0, ultimoX = 0;

/* ---------- recorte con alfa: la app quita el fondo sola ---------- */
/* deja la silueta en 0 o 255: sin islas sueltas (restos del fondo entre las
   piernas o junto a los pies) y sin el pixel del borde, que ya viene mezclado
   con el color del fondo y es el que hacia flecos en manos y pies */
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
function zonasOpacas(base, minArea) {
  const W = base.width, H = base.height, d = base.data, N = W*H;
  const marca = new Int32Array(N).fill(-1), pila = new Int32Array(N);
  const out = [];
  for (let i0 = 0; i0 < N; i0++) {
    if (d[i0*4+3] < 128 || marca[i0] >= 0) continue;
    const id = out.length;
    let tope = 0, n = 0, x0 = W, x1 = -1, y0 = H, y1 = -1;
    pila[tope++] = i0; marca[i0] = id;
    while (tope > 0) {
      const i = pila[--tope]; n++;
      const x = i % W, y = (i - x) / W;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && d[(i-1)*4+3] >= 128 && marca[i-1] < 0) { marca[i-1] = id; pila[tope++] = i-1; }
      if (x < W-1 && d[(i+1)*4+3] >= 128 && marca[i+1] < 0) { marca[i+1] = id; pila[tope++] = i+1; }
      if (y > 0 && d[(i-W)*4+3] >= 128 && marca[i-W] < 0) { marca[i-W] = id; pila[tope++] = i-W; }
      if (y < H-1 && d[(i+W)*4+3] >= 128 && marca[i+W] < 0) { marca[i+W] = id; pila[tope++] = i+W; }
    }
    out.push({ area: n, x0, x1, y0, y1 });
  }
  const mayor = out.reduce((a, b) => Math.max(a, b.area), 0);
  const lim = Math.max(minArea || 0, mayor * 0.12);
  return out.filter(c => c.area >= lim);
}

/* ancho de la silueta por fila (eje 'y') o por columna (eje 'x') dentro de una
   caja: sirve para encontrar los huecos entre personas que se tocan */
function perfilDeCaja(base, c, eje) {
  const W = base.width, d = base.data;
  const n = eje === 'y' ? (c.y1 - c.y0 + 1) : (c.x1 - c.x0 + 1);
  const out = new Int32Array(n);
  for (let y = c.y0; y <= c.y1; y++) for (let x = c.x0; x <= c.x1; x++) {
    if (d[(y*W+x)*4+3] < 128) continue;
    if (eje === 'y') out[y - c.y0]++; else out[x - c.x0]++;
  }
  return out;
}
function medianaDe(a) {
  const b = Array.from(a).sort((p, q) => p - q);
  return b.length ? (b[Math.floor(b.length/2)] || 1) : 1;
}
/* tramos donde el perfil se angosta mucho: ahi se corta entre dos personas */
function cortesPorPerfil(perfil, minHueco, factor) {
  const med = medianaDe(perfil);
  const umbral = Math.max(2, med * (factor || 0.32));
  const cortes = [];
  let dentro = false, ini = 0;
  for (let i = 0; i < perfil.length; i++) {
    const bajo = perfil[i] < umbral;
    if (bajo && !dentro) { dentro = true; ini = i; }
    else if (!bajo && dentro) { dentro = false; if (i - ini >= minHueco) cortes.push([ini, i-1]); }
  }
  if (dentro && perfil.length - ini >= minHueco) cortes.push([ini, perfil.length-1]);
  return cortes;
}

/* una caja puede tener varias personas pegadas: una fila de modelos, o
   personajes apilados que se tocan. Se corta por donde la silueta se angosta,
   y solo se acepta el corte si cada trozo queda como una persona entera: si un
   corte parte a alguien por la mitad, se descarta y la caja queda como estaba */
function partirCaja(base, c, nivel, salida) {
  const alto = c.y1 - c.y0 + 1, ancho = c.x1 - c.x0 + 1;
  if (nivel < 3) {
    /* una caja mas ancha que alta es una fila de personas: ahi el corte por
       columnas se prueba tambien con menos exigencia, porque los cuerpos se
       tocan y la silueta casi no se angosta entre uno y otro */
    const fila = alto / Math.max(1, ancho) < 1.0;
    for (const eje of ['y', 'x']) {
      const factor = (fila && eje === 'x') ? 0.72 : 0.42;
      const cortes = cortesPorPerfil(perfilDeCaja(base, c, eje), 3, factor);
      if (!cortes.length) continue;
      const hijos = [];
      let desde = eje === 'y' ? c.y0 : c.x0;
      const fin = eje === 'y' ? c.y1 : c.x1;
      for (const [a, b] of cortes) {
        const hasta = (eje === 'y' ? c.y0 : c.x0) + a - 1;
        if (hasta >= desde) hijos.push(eje === 'y'
          ? { x0: c.x0, x1: c.x1, y0: desde, y1: hasta }
          : { x0: desde, x1: hasta, y0: c.y0, y1: c.y1 });
        desde = (eje === 'y' ? c.y0 : c.x0) + b + 1;
      }
      if (fin >= desde) hijos.push(eje === 'y'
        ? { x0: c.x0, x1: c.x1, y0: desde, y1: fin }
        : { x0: desde, x1: fin, y0: c.y0, y1: c.y1 });
      if (hijos.length < 2) continue;
      /* cada trozo tiene que ser una persona entera: ni una cabeza suelta ni
         medio cuerpo */
      const minimo = (eje === 'y' ? alto : ancho) * (eje === 'y' ? 0.30 : 0.20);
      const sirve = hijos.every(h => {
        const l = eje === 'y' ? (h.y1 - h.y0 + 1) : (h.x1 - h.x0 + 1);
        return l >= Math.max(base.height * 0.10, minimo) && valeFigura(base, h);
      });
      if (!sirve) continue;
      for (const h of hijos) partirCaja(base, h, nivel + 1, salida);
      return;
    }
  }
  salida.push(c);
}

/* una caja es una persona completa de pie: alto, no un rectangulo lleno */
function valeFigura(base, c) {
  const W = base.width, d = base.data;
  const alto = c.y1 - c.y0 + 1, ancho = c.x1 - c.x0 + 1;
  const asp = alto / Math.max(1, ancho);
  if (asp < 1.05 || asp > 5.5) return false;
  let n = 0;
  for (let y = c.y0; y <= c.y1; y++) for (let x = c.x0; x <= c.x1; x++)
    if (d[(y*W+x)*4+3] >= 128) n++;
  const relleno = n / Math.max(1, ancho * alto);
  return relleno >= 0.12 && relleno <= 0.85;
}

/* caja (normalizada) del esqueleto de una persona detectada */
function cajaDeEsqueleto(lm) {
  let x0 = 2, x1 = -1, y0 = 2, y1 = -1, n = 0;
  for (const p of lm) {
    if (!p || typeof p.x !== 'number') continue;
    n++;
    if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x;
    if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y;
  }
  if (n < 20 || x1 <= x0 || y1 <= y0) return null;
  return { x0, y0, x1, y1, cx: (x0+x1)/2, cy: (y0+y1)/2, lm };
}

/* varias personas con esqueleto: cada una se recorta por su propia caja,
   aunque las siluetas se toquen. Es la via buena cuando el detector ve a
   varias personas en la foto */
/* esqueletos de la foto entera. Si en la pasada completa aparece mas de una
   persona, se repite por mitades con solape: en una fila de gente el detector
   se pierde con la ultima de la fila */
function esqueletosEn(lienzo, primera) {
  const crudos = [];
  const mete = (rr, x0, y0, w, h) => {
    for (const lm of ((rr && rr.landmarks) || [])) {
      crudos.push(lm.map(p => ({ x: (x0 + p.x * w) / lienzo.width,
                                 y: (y0 + p.y * h) / lienzo.height,
                                 visibility: p.visibility })));
    }
  };
  mete(primera, 0, 0, lienzo.width, lienzo.height);
  if (crudos.length >= 2 && lienzo.width >= 320) {
    const w = Math.round(lienzo.width * 0.62);
    for (const x0 of [0, lienzo.width - w]) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = lienzo.height;
      cv.getContext('2d').drawImage(lienzo, x0, 0, w, lienzo.height, 0, 0, w, lienzo.height);
      let rr = null;
      try { rr = detector.detect(cv); } catch (e) { rr = null; }
      mete(rr, x0, 0, w, lienzo.height);
    }
  }
  return crudos;
}

function personasPorEsqueleto(img, r, lienzo) {
  const crudos = lienzo ? esqueletosEn(lienzo, r) : (((r && r.landmarks) || []).slice());
  const cajas = crudos.map(cajaDeEsqueleto).filter(Boolean);
  if (cajas.length < 2) return null;
  cajas.sort((a, b) => (b.x1-b.x0)*(b.y1-b.y0) - (a.x1-a.x0)*(a.y1-a.y0));
  const quedan = [];
  for (const c of cajas) {
    const repite = quedan.some(q => {
      const ix = Math.min(q.x1, c.x1) - Math.max(q.x0, c.x0);
      const iy = Math.min(q.y1, c.y1) - Math.max(q.y0, c.y0);
      if (ix <= 0 || iy <= 0) return false;
      const inter = ix*iy;
      const uni = (q.x1-q.x0)*(q.y1-q.y0) + (c.x1-c.x0)*(c.y1-c.y0) - inter;
      return inter / Math.max(1e-6, uni) > 0.45;
    });
    if (!repite) quedan.push(c);
  }
  if (quedan.length < 2) return null;
  const salida = [];
  for (const c of quedan) {
    const alto = c.y1 - c.y0;
    if (alto < 0.18) continue;
    const mx = (c.x1 - c.x0) * 0.24, my = alto * 0.06;
    const bx0 = Math.max(0, Math.round((c.x0 - mx) * img.width));
    const bx1 = Math.min(img.width - 1, Math.round((c.x1 + mx) * img.width));
    const by0 = Math.max(0, Math.round((c.y0 - my) * img.height));
    const by1 = Math.min(img.height - 1, Math.round((c.y1 + my) * img.height));
    const anchoR = bx1 - bx0 + 1, altoR = by1 - by0 + 1;
    if (anchoR < 6 || altoR < 6) continue;
    let rec = recortarCaja(img, { x0: bx0, y0: by0, x1: bx1, y1: by1 }, 1);
    quitarFondoPorRegion(rec); limpiarMascara(rec);
    let cajaR = cajaDeSilueta(rec);
    /* ropa clara sobre fondo claro: el recorte se rompe en pedazos y la persona
       sale desarmada. Ahi no manda el color, manda el esqueleto: se queda lo que
       cae dentro de la capsula del cuerpo */
    const altoEsq = (c.y1 - c.y0) * img.height;
    if (!cajaR || cajaR.cobertura < 0.12 || (cajaR.y1 - cajaR.y0 + 1) < altoEsq * 0.75) {
      /* se vuelve a recortar del original: lo que ya se borro no se puede
         recuperar, y la ropa clara es justo lo que se habia borrado */
      rec = recortarCaja(img, { x0: bx0, y0: by0, x1: bx1, y1: by1 }, 1);
      const cap = capsulaDePose(c.lm, img.width, img.height,
        { x0: bx0, y0: by0, x1: bx1, y1: by1 }, rec.width, rec.height);
      for (let i = 0; i < rec.data.length; i += 4) if (cap.data[i+3] < 128) rec.data[i+3] = 0;
      /* la capsula deja un halo del fondo alrededor: se come desde el borde de
         la capsula hacia adentro y se detiene donde cambia el color */
      quitarFondoDentroDeCapsula(rec, cap, 9, 40);
      limpiarMascara(rec);
      cajaR = cajaDeSilueta(rec);
    }
    if (!cajaR) continue;
    const asp = (cajaR.y1 - cajaR.y0 + 1) / Math.max(1, cajaR.x1 - cajaR.x0 + 1);
    if (asp < 1.0 || asp > 5.5) continue;
    const pts = c.lm.map(p => ({ x: (p.x*img.width - bx0) / anchoR,
                                 y: (p.y*img.height - by0) / altoR,
                                 visibility: p.visibility }));
    salida.push({ base: rec, pts,
      caja: { x: bx0/img.width, y: by0/img.height,
              x2: (bx1+1)/img.width, y2: (by1+1)/img.height } });
  }
  return salida.length > 1 ? salida : null;
}

/* una foto con varias personas: se saca el fondo, se separan las figuras de
   pie y cada una se recorta a su caja con toda la resolucion posible. Si el
   detector encontro varias personas, cada figura se queda con su esqueleto */
/* el que mas personas encuentre: esqueletos (sirve aunque se toquen) o zonas
   separadas por el fondo (sirve con dibujos, donde el detector no ve a nadie) */
function personasEn(img, r, lienzo) {
  let porEsqueleto = null, porZonas = null;
  try { porEsqueleto = personasPorEsqueleto(img, r, lienzo); } catch (e) { porEsqueleto = null; }
  try { porZonas = personasPorZonas(img, r); } catch (e) { porZonas = null; }
  const nE = porEsqueleto ? porEsqueleto.length : 0;
  const nZ = porZonas ? porZonas.length : 0;
  window.__personas = { esqueletos: nE, zonas: nZ };
  if (nE > nZ) return porEsqueleto;
  /* una sola persona partida en dos (un brazo estirado, una pierna aparte) da
     mas zonas que esqueletos: si alguna zona no tiene forma de figura de pie,
     lo que se partio es la misma persona y vale el esqueleto */
  if (nE >= 1 && nZ > nE && porZonas) {
    const buenas = porZonas.filter(z => {
      const c = z.caja || z;
      const ancho = (c.x2 - c.x) * img.width, alto = (c.y2 - c.y) * img.height;
      return alto > 0 && ancho > 0 && alto / ancho >= 1.05 && alto / ancho <= 6.5;
    });
    if (buenas.length < porZonas.length) return porEsqueleto;
  }
  return porZonas;
}

function zonasFiguras(base) {
  const H = base.height;
  return zonasOpacas(base, base.width * base.height * 0.003).filter(c => {
    const alto = c.y1 - c.y0 + 1, ancho = c.x1 - c.x0 + 1;
    if (alto < H * 0.16) return false;
    return alto / Math.max(1, ancho) >= 0.35;
  });
}

function personasPorZonas(img, r) {
  const chico = recortar(img, null);
  const escala = chico.width / img.width;
  quitarFondoPorRegion(chico);
  let base = chico, zonas = zonasFiguras(chico);
  let recortada = false, x0o = 0, y0o = 0, anchoO = 0, altoO = 0;
  /* si la foto viene dentro de una captura de pantalla, arriba queda el marco
     de la app y no se separa nada: se busca la zona con color y se repite
     adentro, pero recortando de la foto original para no perder resolucion */
  if (zonas.length <= 1) {
    const caja = cajaDeColor(chico) || cajaDeContenido(chico);
    if (caja && (caja.x1 - caja.x0 + 1) < chico.width * 0.94 && (caja.y1 - caja.y0 + 1) < chico.height * 0.94) {
      x0o = Math.max(0, Math.round(caja.x0 / escala));
      y0o = Math.max(0, Math.round(caja.y0 / escala));
      const x1o = Math.min(img.width - 1, Math.round(caja.x1 / escala));
      const y1o = Math.min(img.height - 1, Math.round(caja.y1 / escala));
      anchoO = x1o - x0o + 1; altoO = y1o - y0o + 1;
      if (anchoO > 8 && altoO > 8) {
        const rec = recortarCaja(img, { x0: x0o, y0: y0o, x1: x1o, y1: y1o }, 1);
        quitarFondoPorRegion(rec);
        const z2 = zonasFiguras(rec);
        if (z2.length > zonas.length) { base = rec; zonas = z2; recortada = true; }
      }
    }
  }
  if (!zonas.length) return null;
  /* dos zonas una encima de otra y solapadas en horizontal son la misma
     persona: una camisa blanca sobre fondo blanco se corta a la cintura y la
     mujer salia partida en dos personajes */
  zonas = (function (zs) {
    const ord = zs.slice().sort((a, b) => a.y0 - b.y0), out = [];
    for (const z of ord) {
      const p = out[out.length - 1];
      if (p) {
        const solapa = Math.min(p.x1, z.x1) - Math.max(p.x0, z.x0) + 1;
        const menor = Math.min(p.x1 - p.x0 + 1, z.x1 - z.x0 + 1);
        const hueco = z.y0 - p.y1;
        const junto = z.y1 - p.y0 + 1;
        if (solapa > menor * 0.45 && hueco < junto * 0.18) {
          p.x0 = Math.min(p.x0, z.x0); p.x1 = Math.max(p.x1, z.x1);
          p.y0 = Math.min(p.y0, z.y0); p.y1 = Math.max(p.y1, z.y1);
          if (typeof p.area === 'number') p.area += (z.area || 0);
          continue;
        }
      }
      out.push(Object.assign({}, z));
    }
    return out;
  })(zonas);
  const partes = [];
  for (const c of zonas) partirCaja(base, c, 0, partes);
  const buenas = partes.filter(c => valeFigura(base, c));
  if (buenas.length < 2) return null;
  /* los esqueletos detectados en la foto entera, en coordenadas normalizadas */
  const esqs = recortada ? [] : (((r && r.landmarks) || [])).map(cajaDeEsqueleto).filter(Boolean);
  /* de la caja medida en base a pixeles de la foto original */
  const fX = recortada ? anchoO / base.width : 1 / escala;
  const fY = recortada ? altoO / base.height : 1 / escala;
  const salida = [];
  for (const c of buenas) {
    const m = Math.round(Math.max(c.x1 - c.x0, c.y1 - c.y0) * 0.06) + 2;
    const bx0 = Math.max(0, Math.round(x0o + (c.x0 - m) * fX));
    const by0 = Math.max(0, Math.round(y0o + (c.y0 - m) * fY));
    const bx1 = Math.min(img.width - 1, Math.round(x0o + (c.x1 + m) * fX));
    const by1 = Math.min(img.height - 1, Math.round(y0o + (c.y1 + m) * fY));
    const anchoR = bx1 - bx0 + 1, altoR = by1 - by0 + 1;
    if (anchoR < 4 || altoR < 4) continue;
    const rec = recortarCaja(img, { x0: bx0, y0: by0, x1: bx1, y1: by1 }, 1);
    quitarFondoPorRegion(rec); limpiarMascara(rec);
    const cajaR = cajaDeSilueta(rec);
    if (!cajaR) continue;
    const asp = (cajaR.y1 - cajaR.y0 + 1) / Math.max(1, cajaR.x1 - cajaR.x0 + 1);
    if (asp < 1.0 || asp > 5.5) continue;
    /* el esqueleto que cae dentro de esta figura: da las articulaciones de
       esta persona y no las de la de al lado */
    let pts = null;
    let mejor = 0;
    for (const e of esqs) {
      const dentro = e.cx >= c.x0/base.width && e.cx <= (c.x1+1)/base.width &&
                     e.cy >= c.y0/base.height && e.cy <= (c.y1+1)/base.height;
      if (!dentro) continue;
      const alto = (e.y1 - e.y0);
      if (alto > mejor) { mejor = alto; pts = e.lm; }
    }
    if (pts) {
      pts = pts.map(p => ({ x: (p.x*img.width - bx0) / anchoR,
                            y: (p.y*img.height - by0) / altoR,
                            visibility: p.visibility }));
    } else {
      pts = puntosPorProporcion(rec, cajaR);
    }
    salida.push({ base: rec, pts,
      caja: { x: c.x0 / base.width, y: c.y0 / base.height,
              x2: (c.x1 + 1) / base.width, y2: (c.y1 + 1) / base.height } });
  }
  return salida.length > 1 ? salida : null;
}

/* fondo por varios colores: se toman los colores dominantes del marco (cielo,
   hierba, pared...) y se quita todo lo que se parezca a cualquiera de ellos.
   Sirve cuando el fondo no es de un solo color */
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
function perfilDeSilueta(base, caja) {
  const W = base.width, H = base.height, d = base.data;
  const alto = Math.max(1, caja.y1 - caja.y0), ancho = new Float32Array(alto);
  for (let y = caja.y0; y <= caja.y1; y++) {
    let n = 0;
    for (let x = caja.x0; x <= caja.x1; x++) if (d[(y*W+x)*4+3] >= 128) n++;
    ancho[y - caja.y0] = n;
  }
  return ancho;
}

/* sin articulaciones: los 33 puntos se ponen por proporcion sobre la caja del
   personaje. Sirve igual para una figura de bloques que para una persona de
   pie con los brazos a los lados */
function puntosPorProporcion(base, caja) {
  const W = base.width, H = base.height;
  const x0 = caja.x0, x1 = caja.x1, y0 = caja.y0, y1 = caja.y1;
  const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), cx = (x0 + x1) / 2;
  const perfil = perfilDeSilueta(base, caja);
  /* la cabeza es la parte angosta de arriba: los hombros empiezan donde la
     figura se ensancha de golpe */
  let anchoArriba = 0, na = 0;
  for (let f = 0; f < Math.round(h*0.08); f++) { anchoArriba += perfil[f]; na++; }
  anchoArriba = na ? anchoArriba / na : w;
  let fyH = 0.20;
  for (let f = Math.round(h*0.06); f < Math.round(h*0.34); f++) {
    if (perfil[f] > anchoArriba * 1.45) { fyH = f / h; break; }
  }
  const fyC = fyH + 0.45 * (1 - fyH);            /* cadera */
  const fyT = 0.93;                              /* tobillo */
  const px = (fx, fy) => ({ x: (cx + fx*w) / W, y: (y0 + fy*h) / H, visibility: 1 });
  const p = new Array(33);
  const cH = fyH;                                /* alto de la cabeza */
  p[0]  = px( 0.00, 0.02*cH);
  p[1]  = px(-0.05, 0.45*cH); p[2]  = px( 0.05, 0.45*cH);
  p[3]  = px(-0.075,0.45*cH); p[4]  = px( 0.075,0.45*cH);
  p[5]  = px(-0.07, 0.62*cH); p[6]  = px( 0.07, 0.62*cH);
  p[7]  = px(-0.05, 0.75*cH); p[8]  = px( 0.05, 0.75*cH);
  p[9]  = px(-0.03, 0.95*cH); p[10] = px( 0.03, 0.95*cH);
  p[11] = px(-0.17, fyH); p[12] = px( 0.17, fyH);
  const fyCo = fyH + 0.45 * (fyC - fyH);
  p[13] = px(-0.24, fyCo); p[14] = px( 0.24, fyCo);
  p[15] = px(-0.26, fyC + 0.03); p[16] = px( 0.26, fyC + 0.03);
  p[17] = px(-0.28, fyC + 0.09); p[18] = px( 0.28, fyC + 0.09);
  p[19] = px(-0.24, fyC + 0.09); p[20] = px( 0.24, fyC + 0.09);
  p[21] = px(-0.30, fyC + 0.07); p[22] = px( 0.30, fyC + 0.07);
  p[23] = px(-0.10, fyC); p[24] = px( 0.10, fyC);
  const fyR = fyC + 0.55 * (fyT - fyC);
  p[25] = px(-0.10, fyR); p[26] = px( 0.10, fyR);
  p[27] = px(-0.10, fyT); p[28] = px( 0.10, fyT);
  p[29] = px(-0.13, 0.99); p[30] = px( 0.13, 0.99);
  p[31] = px(-0.06, 1.00); p[32] = px( 0.06, 1.00);
  return p;
}

/* ---------- las 8 piezas, cada una colgada de su articulacion ---------- */
const PARTES = {
  cabeza:  { seg: [[0,3],[0,6],[3,7],[6,8],[1,2],[4,5],[0,9],[0,10]], padre: null, z: 3 },
  tronco:  { seg: [[11,12],[11,23],[12,24],[23,24]], padre: null, z: 0 },
  brazoI:  { seg: [[11,13],[13,15],[15,17],[15,19],[15,21]], padre: 'hombroI', z: 4 },
  brazoD:  { seg: [[12,14],[14,16],[16,18],[16,20],[16,22]], padre: 'hombroD', z: 4 },
  piernaI: { seg: [[23,25],[25,27]], padre: 'caderaI', z: 2 },
  piernaD: { seg: [[24,26],[26,28]], padre: 'caderaD', z: 2 },
  pieI:    { seg: [[27,29],[27,31],[29,31]], padre: 'tobilloI', z: 5 },
  pieD:    { seg: [[28,30],[28,32],[30,32]], padre: 'tobilloD', z: 5 }
};
const PIE = { pieI: 27, pieD: 28 };

function mapaDePiezas(base, pts) {
  const W = base.width, H = base.height, nombres = Object.keys(PARTES);
  const mapa = new Int8Array(W*H).fill(-1);
  const kPie = { 27: nombres.indexOf('pieI'), 28: nombres.indexOf('pieD') };
  const troncoSegs = [];
  for (let k = 0; k < nombres.length; k++) {
    if (nombres[k] === 'pieI' || nombres[k] === 'pieD') continue;
    for (const [a,b] of PARTES[nombres[k]].seg) troncoSegs.push([k,a,b]);
  }
  const alcance = {};
  for (const k in PIE) {
    const i = PIE[k], punta = k === 'pieI' ? 31 : 32, talon = k === 'pieI' ? 29 : 30;
    const d1 = Math.hypot((pts[punta].x-pts[i].x)*W, (pts[punta].y-pts[i].y)*H);
    const d2 = Math.hypot((pts[talon].x-pts[i].x)*W, (pts[talon].y-pts[i].y)*H);
    alcance[i] = Math.max(30, Math.max(d1, d2) * 1.5);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (base.data[(y*W+x)*4+3] < 128) continue;
    /* el pie mas cercano se queda con el pixel: si gana siempre el primero,
       un pie se lleva el otro y las dos piezas salen unidas por una banda */
    let esPie = -1, dPie = 1e9;
    for (const k in PIE) {
      const i = PIE[k]; if (!pts[i]) continue;
      const ax = pts[i].x*W, ay = pts[i].y*H;
      if (y < ay - 5) continue;
      const d = Math.hypot(x-ax, y-ay);
      if (d <= alcance[i] && d < dPie) { dPie = d; esPie = kPie[i]; }
    }
    if (esPie >= 0) { mapa[y*W+x] = esPie; continue; }
    let mejor = -1, dmin = 1e9;
    for (const [k,a,b] of troncoSegs) {
      if (!pts[a] || !pts[b]) continue;
      const d = dSeg(x, y, pts[a].x*W, pts[a].y*H, pts[b].x*W, pts[b].y*H);
      if (d < dmin) { dmin = d; mejor = k; }
    }
    mapa[y*W+x] = mejor;
  }
  /* el cuello va con la cabeza: si queda con el tronco, al girar la cabeza
     aparece apoyada encima y flotando, sin nada que la una */
  const kCab = nombres.indexOf('cabeza');
  const yMenton = Math.max(pts[9].y, pts[10].y) * H;
  const yHombro = (pts[11].y + pts[12].y) / 2 * H;
  const xCuello = (pts[11].x + pts[12].x) / 2 * W;
  const anchoCuello = Math.abs(pts[11].x - pts[12].x) * W * 0.34;
  for (let y = Math.floor(yMenton); y < yHombro; y++) for (let x = 0; x < W; x++) {
    if (Math.abs(x - xCuello) > anchoCuello) continue;
    if (base.data[(y*W+x)*4+3] < 128) continue;
    mapa[y*W+x] = kCab;
  }
  return { mapa, nombres };
}

/* distancia al borde de la pieza: sirve para inflarla como un colchon */
function distanciaAlBorde(alfa, w, h) {
  const d = new Float32Array(w*h), INF = 1e6;
  for (let i = 0; i < w*h; i++) d[i] = alfa[i] > 100 ? INF : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y*w+x; if (d[i] === 0) continue;
    let m = d[i];
    if (x > 0) m = Math.min(m, d[i-1] + 1);
    if (y > 0) m = Math.min(m, d[i-w] + 1);
    d[i] = m;
  }
  for (let y = h-1; y >= 0; y--) for (let x = w-1; x >= 0; x--) {
    const i = y*w+x; if (d[i] === 0) continue;
    let m = d[i];
    if (x < w-1) m = Math.min(m, d[i+1] + 1);
    if (y < h-1) m = Math.min(m, d[i+w] + 1);
    d[i] = m;
  }
  return d;
}

/* pared del canto: un muro macizo del color de la pieza que sigue la silueta
   de la pieza por todo su borde. Es lo que se ve al poner la figura de lado;
   sin el, el costado es la foto estirada y parece una hoja rayada */

/* ---------- cuerpo humano con volumen continuo ---------- */
/* Cada renglon de la pieza se convierte en un anillo: un anillo al lado del
   otro y cosidos forman un cuerpo liso, sin placas ni caras planas. La foto va
   encima como piel: la cara de adelante lleva los pixeles de la pieza y el
   resto se envuelve por los lados y la espalda. */
function volumenRedondo(pieza, prof, factor) {
  const { cv, cvB, w, h, alfa, medio } = pieza;
  /* el borde de la foto es el filo de la silueta: si se estira por los costados
     sale una raya oscura en la costura. Se pinta ese filo con el color de la
     pieza y asi el lado del cuerpo tiene el color de la ropa, no una sombra. */
  const cvLado = document.createElement('canvas'); cvLado.width = w; cvLado.height = h;
  const gl = cvLado.getContext('2d');
  const m0 = medio || [150,150,150];
  const col = 'rgb(' + Math.round(m0[0]*0.94) + ',' + Math.round(m0[1]*0.94) + ',' + Math.round(m0[2]*0.94) + ')';
  /* el lienzo va lleno del color de la pieza y la foto encima: si quedara
     transparente, la cara del costado saldria negra */
  gl.fillStyle = col; gl.fillRect(0, 0, w, h);
  gl.drawImage(cv, 0, 0);
  const anchoBanda = 2;
  gl.globalCompositeOperation = 'source-atop';
  gl.fillStyle = col;
  for (let y = 0; y < h; y++) {
    let x0 = -1, x1 = -1;
    for (let x = 0; x < w; x++) if (alfa[y*w+x]) { if (x0 < 0) x0 = x; x1 = x; }
    if (x0 < 0) continue;
    gl.fillRect(x0, y, anchoBanda, 1);
    gl.fillRect(x1 - anchoBanda + 1, y, anchoBanda, 1);
  }
  gl.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(cvLado);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter;
  const NS = 24;
  const pos = [], uvs = [], idx = [];
  const filas = [];
  for (let y = 0; y < h; y++) {
    let x0 = -1, x1 = -1;
    for (let x = 0; x < w; x++) if (alfa[y*w+x]) { if (x0 < 0) x0 = x; x1 = x; }
    if (x0 < 0) filas.push(null);
    else filas.push({ cx: (x0 + x1) / 2, rx: Math.max(0.6, (x1 - x0 + 1) / 2) });
  }
  /* la profundidad sale del ancho de la pieza, no del tamaño de la foto: el
     tronco queda con el fondo de una persona y los brazos, las piernas y la
     cabeza quedan redondos porque son estrechos */
  const k = factor || 0.7;
  const anillo = (f, y) => {
    const rz = Math.max(1.2, f.rx * k);
    const base = pos.length / 3;
    for (let k = 0; k < NS; k++) {
      /* la costura de la textura queda en la espalda, no en el pecho */
      const a = (k / NS) * Math.PI * 2 + Math.PI;
      const sn = Math.sin(a), cs = Math.cos(a);
      const xl = f.cx + f.rx * sn;
      pos.push(xl - w / 2, -(y - h / 2), rz * cs);
      uvs.push(Math.min(1, Math.max(0, xl / w)), 1 - y / h);
    }
    return base;
  };
  const tapa = (base, f, y) => {
    const c = pos.length / 3;
    pos.push(f.cx - w / 2, -(y - h / 2), 0);
    uvs.push(Math.min(1, Math.max(0, f.cx / w)), 1 - y / h);
    for (let k = 0; k < NS; k++) { const k2 = (k + 1) % NS; idx.push(c, base + k2, base + k); }
  };
  let ultimo = -1, ultimaFila = -1, ultimoY = -1;
  for (let y = 0; y < h; y++) {
    const f = filas[y];
    if (!f) {
      if (ultimo >= 0) { tapa(ultimo, filas[ultimaFila], ultimoY); ultimo = -1; }
      continue;
    }
    const base = anillo(f, y);
    if (ultimo >= 0) {
      for (let k = 0; k < NS; k++) {
        const k2 = (k + 1) % NS;
        idx.push(ultimo + k, base + k, base + k2, ultimo + k, base + k2, ultimo + k2);
      }
    } else {
      tapa(base, f, y);
    }
    ultimo = base; ultimaFila = y; ultimoY = y;
  }
  if (ultimo >= 0) tapa(ultimo, filas[ultimaFila], ultimoY);
  if (!idx.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
}

function paredDeCanto(pieza, prof, color, campo, datos, alfaFig) {
  const { alfa, w, h } = pieza;
  const pos = [], idx = [], col = [];
  let n = 0;
  const mete = (x, y, z, c) => { pos.push(x, y, z); col.push(c[0], c[1], c[2]); return n++; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!alfa[y*w+x]) continue;
    /* el canto ya no es una pared de altura fija: sigue el perfil de la pieza,
       asi de lado se ve la silueta del cuerpo y no una losa */
    const alto = prof * (0.30 + 0.70 * (campo ? campo[y*w+x] : 1));
    if (alto < 0.35) continue;
    for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]) {
      const nx = x+dx, ny = y+dy;
      if (nx >= 0 && nx < w && ny >= 0 && ny < h && alfa[ny*w+nx]) continue;
      /* en los cortes entre piezas no se pinta pared: esa cara la tapa la pieza
         vecina al solaparse. Si se pinta, de costado sale una aleta horizontal
         en cada hombro y en cada cadera */
      if (alfaFig && nx >= 0 && nx < w && ny >= 0 && ny < h && alfaFig[ny*w+nx]) continue;
      const x0 = x - w/2, y0 = -(y - h/2);
      const x1 = x0 + dx, y1 = y0 - dy;
      /* el canto lleva el color de la foto en ese mismo pixel, no un color
         parejo para toda la pieza: asi la manga se ve manga y el antebrazo se
         ve piel tambien de costado y de espaldas */
      const k = (y*w+x)*4;
      const cc = (datos && datos[k+3] > 40)
        ? [datos[k]/255*0.80, datos[k+1]/255*0.80, datos[k+2]/255*0.80]
        : [color.r, color.g, color.b];
      const a = mete(x0, y0, -alto, cc), b = mete(x1, y1, -alto, cc);
      const c = mete(x1, y1, alto, cc), d = mete(x0, y0, alto, cc);
      idx.push(a, b, c, a, c, d);
    }
  }
  if (!idx.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const malla = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  return malla;
}

/* una pieza con cuerpo: plano, o un tubo cerrado con la foto como piel */
function pieza3D(pieza, modo, prof, factor) {
  const { cv, cvB, w, h, alfa, medio, nombre } = pieza;
  const grupo = new THREE.Group();
  const col = new THREE.Color(medio[0]/255, medio[1]/255, medio[2]/255);
  const textura = (lienzo) => {
    const t = new THREE.CanvasTexture(lienzo);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter;
    return t;
  };
  if (modo !== 'grosor' && modo !== 'bulto') {
    grupo.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: textura(cv), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide })));
    return grupo;
  }
  /* La pieza es un cuerpo cerrado: cada renglon de la silueta se abre en un
     arco (medio tubo adelante, medio tubo atras) y los arcos se cosen entre
     renglones. El frente queda con la foto pixel por pixel, porque cada punto
     del arco cae justo sobre su columna de la foto. De costado se ve el perfil
     del cuerpo y no una placa con canto: la superficie da la vuelta sola. */
  /* el color de la pieza queda de fondo y la foto encima, pero el lienzo se
     recorta con la silueta de la foto: si quedara opaco de lado a lado, el tubo
     tapa con un plano liso los huecos que hay entre el brazo y el torso */
  const lado = (lienzo, fondo) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = 'rgb(' + fondo[0] + ',' + fondo[1] + ',' + fondo[2] + ')';
    g.fillRect(0, 0, w, h);
    g.drawImage(lienzo, 0, 0);
    return c;
  };
  const fondo = [Math.round(medio[0]*0.9), Math.round(medio[1]*0.9), Math.round(medio[2]*0.9)];
  const texF = textura(lado(cv, fondo));
  const texB = textura(lado(cvB || cv, fondo));
  /* Cada mancha de la mascara es un cuerpo aparte: se buscan las manchas
     conectadas y se descartan las chicas (restos de la pieza vecina que se
     colaron al separar). Con una sola mancha por cuerpo, el tubo no salta de
     un lado al otro y no aparece una banda lisa entre medio. */
  const marca = new Int32Array(w*h).fill(-1);
  const manchas = [];
  for (let i0 = 0; i0 < w*h; i0++) {
    if (!alfa[i0] || marca[i0] >= 0) continue;
    const id = manchas.length, pila = [i0], filasM = new Map();
    marca[i0] = id;
    let area = 0;
    while (pila.length) {
      const i = pila.pop(), x = i % w, y = (i - x) / w;
      area++;
      const f = filasM.get(y);
      if (!f) filasM.set(y, { x0: x, x1: x });
      else { if (x < f.x0) f.x0 = x; if (x > f.x1) f.x1 = x; }
      if (x > 0 && alfa[i-1] && marca[i-1] < 0) { marca[i-1] = id; pila.push(i-1); }
      if (x < w-1 && alfa[i+1] && marca[i+1] < 0) { marca[i+1] = id; pila.push(i+1); }
      if (y > 0 && alfa[i-w] && marca[i-w] < 0) { marca[i-w] = id; pila.push(i-w); }
      if (y < h-1 && alfa[i+w] && marca[i+w] < 0) { marca[i+w] = id; pila.push(i+w); }
    }
    manchas.push({ area: area, filas: filasM });
  }
  let areaTotal = 0;
  for (const m of manchas) areaTotal += m.area;
  const cadenas = [];
  for (const m of manchas) {
    if (m.area < Math.max(40, areaTotal * 0.04)) continue;
    const filas = [];
    for (const [y, f] of m.filas) filas.push({ y: y, x0: f.x0, x1: f.x1 });
    filas.sort((a, b) => a.y - b.y);
    cadenas.push(filas);
  }
  const k = factor || 0.8;
  const techo = Math.max(2.5, prof);
  const NS = 14;
  const medio_ = (tex, atras) => {
    const pos = [], uvs = [], idx = [];
    for (const cadena of cadenas) {
      /* el corte va perpendicular al eje del miembro, no siempre horizontal:
         en un brazo inclinado un corte horizontal retuerce el tubo y estira la
         piel en diagonal. Se calcula la direccion con los tramos vecinos. */
      /* el corte va horizontal: probado perpendicular al eje del miembro, en el
         hombro y en el tobillo el corte se inclina y sale una aleta de tela
         sobre el hombro y un bulto en el pie. Se deja horizontal y listo. */
      const dir = () => ({ px: 1, py: 0 });
      const punto = (t, j, i) => {
        const cx = (t.x0 + t.x1) / 2, rx = Math.max(0.8, (t.x1 - t.x0 + 1) / 2);
        const d = dir(i);
        const a = (atras ? Math.PI/2 : -Math.PI/2) + Math.PI * j / NS;
        const rz = Math.min(techo, rx * k);
        const s = rx * Math.sin(a);
        const xl = cx + d.px * s;
        const yl = t.y + d.py * s;
        pos.push(xl - w/2, -(yl - h/2), rz * Math.cos(a));
        uvs.push(Math.min(1, Math.max(0, xl / w)), 1 - yl / h);
        return pos.length/3 - 1;
      };
      /* la tapa de arriba y de abajo va de un solo color, el del centro del
         renglon: si se estira la foto hasta el borde, la tapa se lleva los
         pixeles de la pieza vecina y sale una bandera lisa colgando (en la
         cadera, la tapa del torso se llevaba el pantalon) */
      const tapa = (base, t) => {
        const cx = (t.x0 + t.x1) / 2;
        const u = Math.min(1, Math.max(0, cx / w)), v = 1 - t.y / h;
        const c = pos.length/3;
        pos.push(cx - w/2, -(t.y - h/2), 0);
        uvs.push(u, v);
        /* el tapon va encogido: si la tapa usa el ancho entero del renglon, en
           la cadera o en el hombro queda un disco plano del tamaNo de la pieza
           asomando como una bandera. Un tapon chico cierra el tubo y no se ve */
        const aro = [], cxw = cx - w/2, cyw = -(t.y - h/2), ESC = 0.42;
        for (let j = 0; j <= NS; j++) {
          const q = base[j];
          aro.push(pos.length/3);
          pos.push(cxw + (pos[q*3] - cxw) * ESC, cyw + (pos[q*3+1] - cyw) * ESC, pos[q*3+2] * ESC);
          uvs.push(u, v);
        }
        for (let j = 0; j < NS; j++) {
          if (atras) idx.push(c, aro[j], aro[j+1]); else idx.push(c, aro[j+1], aro[j]);
        }
      };
      /* el tubo no puede saltar de lado de un renglon al siguiente: si la
         silueta tiene un resto de la pieza vecina, el centro del renglon se
         corre y la pared que une los dos renglones sale como una bandera lisa
         colgando (pasaba en la cadera con el brazo). Se limita el corrimiento
         del centro a media anchura por renglon. */
      let previa = null, ii = -1, cxPrev = null, anchoPrev = 0, bordePrev = null;
      for (const t of cadena) {
        ii++;
        if (cxPrev !== null) {
          const cx0 = (t.x0 + t.x1) / 2, ancho = t.x1 - t.x0 + 1;
          const lim = Math.max(6, 0.75 * anchoPrev);
          const cx1 = Math.max(cxPrev - lim, Math.min(cxPrev + lim, cx0));
          const cor = Math.round(cx1 - cx0);
          if (cor) { t.x0 += cor; t.x1 += cor; }
        }
        cxPrev = (t.x0 + t.x1) / 2; anchoPrev = t.x1 - t.x0 + 1;
        /* el borde tampoco puede correrse de golpe: en la entrepierna la
           silueta salta 16 pixeles en un renglon y esa pared sale como una
           bandera lisa. Se limita el corrimiento del borde a 8 por renglon */
        if (bordePrev) {
          const TOPE = 8;
          if (t.x0 - bordePrev.x0 > TOPE) t.x0 = bordePrev.x0 + TOPE;
          else if (bordePrev.x0 - t.x0 > TOPE) t.x0 = bordePrev.x0 - TOPE;
          if (t.x1 - bordePrev.x1 > TOPE) t.x1 = bordePrev.x1 + TOPE;
          else if (bordePrev.x1 - t.x1 > TOPE) t.x1 = bordePrev.x1 - TOPE;
        }
        bordePrev = { x0: t.x0, x1: t.x1 };
        const base = [];
        for (let j = 0; j <= NS; j++) base.push(punto(t, j, ii));
        if (previa) {
          for (let j = 0; j < NS; j++) {
            const a = previa[j], b = previa[j+1], c = base[j+1], d = base[j];
            if (atras) idx.push(a, b, c, a, c, d); else idx.push(a, d, c, a, c, b);
          }
        } else {
          tapa(base, t);
        }
        previa = base;
      }
      if (previa) tapa(previa, cadena[cadena.length-1]);
    }
    if (!idx.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  };
  grupo.name = nombre || '';
  grupo.userData.cadenas = cadenas.map(function (c) {
    let x0 = 1e9, x1 = -1e9;
    for (const t of c) { if (t.x0 < x0) x0 = t.x0; if (t.x1 > x1) x1 = t.x1; }
    return { n: c.length, y0: c[0].y, y1: c[c.length-1].y, x0: x0, x1: x1 };
  });
  grupo.userData.k = k; grupo.userData.techo = techo;
  const f1 = medio_(texF, false); if (f1) grupo.add(f1);
  const f2 = medio_(texB, true); if (f2) grupo.add(f2);
  return grupo;
}

function armarFigura(base, pts) {
  const W = base.width, H = base.height;
  const { mapa, nombres } = mapaDePiezas(base, pts);
  /* una tira de 2 o 3 pixeles de alto que se cuela en el borde de una pieza (el
     ruedo del pantalon, por ejemplo) al darle grosor se ve como una placa
     suelta cruzada; se descarta antes de armar la pieza */
  const altoTira = new Int16Array(W*H), anchoTira = new Int16Array(W*H);
  for (let x = 0; x < W; x++) {
    let y = 0;
    while (y < H) {
      const l = mapa[y*W+x];
      let f = y + 1;
      while (f < H && mapa[f*W+x] === l) f++;
      for (let q = y; q < f; q++) altoTira[q*W+x] = f - y;
      y = f;
    }
  }
  for (let y = 0; y < H; y++) {
    let x = 0;
    while (x < W) {
      const l = mapa[y*W+x];
      let f = x + 1;
      while (f < W && mapa[y*W+f] === l) f++;
      for (let q = x; q < f; q++) anchoTira[y*W+q] = f - x;
      x = f;
    }
  }
  /* solo se descartan las tiras anchas y chatas (un ruedo que se colo en una
     pieza). Un pixel suelto en un borde en diagonal tambien mide 1 de alto,
     pero de ancho tambien mide 1, y ese NO se toca: si se toca queda una linea
     punteada entre pieza y pieza */
  const etiqueta = p => (altoTira[p] <= 3 && anchoTira[p] >= 15 ? -1 : mapa[p]);
  const raizM = new THREE.Group();
  const px = i => ({ x: pts[i].x*W, y: pts[i].y*H });
  const J = {};
  const art = (nombre, pos, z, padre) => {
    const g = new THREE.Group();
    g.position.set(pos.x - W/2, -(pos.y - H/2), z);
    (padre || raizM).add(g); J[nombre] = g; return g;
  };
  const cuelloP = { x: (pts[11].x + pts[12].x)/2*W, y: (pts[11].y + pts[12].y)/2*H };
  art('cuello', cuelloP, 0);
  art('hombroI', px(11), 0); art('hombroD', px(12), 0);
  art('caderaI', px(23), 0); art('caderaD', px(24), 0);
  art('tobilloI', { x: 0, y: 0 }, 0, J.caderaI);
  art('tobilloD', { x: 0, y: 0 }, 0, J.caderaD);
  /* el tobillo cuelga de la cadera: su posicion es la DIFERENCIA, en local */
  J.tobilloI.position.set(px(27).x - px(23).x, -(px(27).y - px(23).y), 0);
  J.tobilloD.position.set(px(28).x - px(24).x, -(px(28).y - px(24).y), 0);
  /* las piezas van casi a la misma hondura: cada una ya tiene su propio
     relieve, y si se separan unas de otras al girar se ven como placas
     sueltas, una detras de otra, en vez de un cuerpo */
  const Z = { cabeza: 0, tronco: 0, brazoI: 0, brazoD: 0, piernaI: 0, piernaD: 0, pieI: 0, pieD: 0 };
  const DE = { cabeza: null, tronco: null, brazoI: 'hombroI', brazoD: 'hombroD',
               piernaI: 'caderaI', piernaD: 'caderaD', pieI: 'tobilloI', pieD: 'tobilloD' };
  const pxPorArticulacion = { hombroI: 11, hombroD: 12, caderaI: 23, caderaD: 24, tobilloI: 27, tobilloD: 28 };
  /* el grosor se mide contra la figura: 3% de su alto, que en una persona de
     1,70 m son ~5 cm de canto. Asi no depende del tamaño de la foto */
  const altoFigura = Math.abs(Math.max(pts[27].y, pts[28].y) - pts[0].y) * H * 1.10;
  const prof = Math.max(6, altoFigura * 0.17);
  /* cada pieza con su hondura: un torso no es tan hondo como un brazo */
  const HONDO = { cabeza: 0.85, tronco: 1.0, brazoI: 0.52, brazoD: 0.52,
                  piernaI: 0.62, piernaD: 0.62, pieI: 0.28, pieD: 0.28 };
  /* cuanto fondo tiene cada parte respecto de su ancho: la cabeza y los brazos
     son casi redondos, el tronco es mas plano de adelante atras */
  const PERFIL = { cabeza: 1.0, tronco: 0.78, brazoI: 1.0, brazoD: 1.0,
                   piernaI: 1.0, piernaD: 1.0, pieI: 0.72, pieD: 0.72 };
  for (let k = 0; k < nombres.length; k++) {
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (etiqueta(y*W+x) !== k) continue;
      if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y; n++;
    }
    if (!n) continue;
    /* cada pieza se monta unos pixeles sobre las vecinas: dos piezas que estan
       a distinta profundidad dejan al girar una rendija por la que se ve el
       fondo, y ese borde de mas la tapa */
    const MARGEN = 6;
    minx = Math.max(0, minx - MARGEN); miny = Math.max(0, miny - MARGEN);
    maxx = Math.min(W-1, maxx + MARGEN); maxy = Math.min(H-1, maxy + MARGEN);
    const w = maxx-minx+1, h = maxy-miny+1;
    const fina = new Uint8Array(w*h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (etiqueta((miny+y)*W + (minx+x)) === k) fina[y*w+x] = 1;
    /* el borde de cada pieza se mezcla con el pixel de al lado al dibujar; si
       al lado no hay nada, ese borde se cae y queda una linea del fondo entre
       pieza y pieza. Por eso la pieza se estira unos pixeles sobre la vecina
       (mismo pixel de la foto, no se nota) y la cara de atras se estira mas */
    const crecer = (m, n) => {
      for (let paso = 0; paso < n; paso++) {
        const sig = m.slice();
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = y*w+x; if (m[i]) continue;
          if ((x > 0 && m[i-1]) || (x < w-1 && m[i+1]) ||
              (y > 0 && m[i-w]) || (y < h-1 && m[i+w])) sig[i] = 1;
        }
        m = sig;
      }
      return m;
    };
    const mascara = crecer(fina.slice(), MARGEN);
    const mascaraAtras = crecer(mascara.slice(), MARGEN);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g2 = cv.getContext('2d');
    const id = g2.createImageData(w, h);
    const cvB = document.createElement('canvas'); cvB.width = w; cvB.height = h;
    const gB = cvB.getContext('2d');
    const idB = gB.createImageData(w, h);
    const alfa = new Uint8Array(w*h);
    const alfaFig = new Uint8Array(w*h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (miny+y)*W + (minx+x);
      alfaFig[y*w+x] = base.data[p*4+3] > 100 ? 255 : 0;
    }
    let R = 0, G = 0, B = 0, m = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const enFrente = mascara[y*w+x], enAtras = mascaraAtras[y*w+x];
      if (!enAtras) continue;
      const p = (miny+y)*W + (minx+x);
      const i = p*4, j = (y*w+x)*4;
      if (base.data[i+3] === 0) continue;
      /* las dos caras llevan la foto entera: la de atras es la misma imagen
         espejada por el giro, con la silueta crecida unos pixeles */
      for (const dst of (enFrente ? [id, idB] : [idB])) {
        dst.data[j] = base.data[i]; dst.data[j+1] = base.data[i+1];
        dst.data[j+2] = base.data[i+2]; dst.data[j+3] = base.data[i+3];
      }
      alfa[y*w+x] = base.data[i+3];
      if (fina[y*w+x] && base.data[i+3] > 200) { R += base.data[i]; G += base.data[i+1]; B += base.data[i+2]; m++; }
    }
    g2.putImageData(id, 0, 0);
    gB.putImageData(idB, 0, 0);
    const nombre = nombres[k];
    /* el color del pelo: la parte de arriba de la cabeza. Sirve para que la
       nuca sea pelo y no se asome la cara cuando la figura se gira */
    let peloC = null;
    if (nombre === 'cabeza') {
      let pr = 0, pg = 0, pb = 0, pn = 0;
      const hasta = Math.max(1, Math.round(h*0.18));
      for (let y = 0; y < hasta; y++) for (let x = 0; x < w; x++) {
        const p = (miny+y)*W + (minx+x);
        if (!mascara[y*w+x] || base.data[p*4+3] < 200) continue;
        pr += base.data[p*4]; pg += base.data[p*4+1]; pb += base.data[p*4+2]; pn++;
      }
      if (pn > 40) peloC = [Math.round(pr/pn), Math.round(pg/pn), Math.round(pb/pn)];
    }
    /* la espalda no repite la cara: se aplana la foto hasta que queda el color
       de la ropa, y se recorta con la silueta de la pieza. En los brazos y las
       piernas casi no se aplana: son angostos y con mucho desenfoque la manga
       se mezcla con la piel y la espalda sale de un solo color claro */
    const bf = nombre === 'tronco' ? 8 : 3;
    const chico = document.createElement('canvas');
    chico.width = Math.max(2, Math.round(w/bf)); chico.height = Math.max(2, Math.round(h/bf));
    chico.getContext('2d').drawImage(cvB, 0, 0, chico.width, chico.height);
    gB.clearRect(0, 0, w, h);
    gB.imageSmoothingEnabled = true;
    gB.drawImage(chico, 0, 0, w, h);
    const cvM = document.createElement('canvas'); cvM.width = w; cvM.height = h;
    const gM = cvM.getContext('2d');
    const idM = gM.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (miny+y)*W + (minx+x);
      if (mascaraAtras[y*w+x] && base.data[p*4+3] > 0) idM.data[(y*w+x)*4+3] = 255;
    }
    gM.putImageData(idM, 0, 0);
    gB.globalCompositeOperation = 'destination-in';
    gB.drawImage(cvM, 0, 0);
    gB.globalCompositeOperation = 'source-over';
    /* la nuca es pelo: se tapa con el color del pelo todo lo de arriba de la
       cabeza y se deja el desenfoque abajo, donde empieza el cuello */
    if (peloC) {
      const cvH = document.createElement('canvas'); cvH.width = w; cvH.height = h;
      const gH = cvH.getContext('2d');
      gH.fillStyle = 'rgb(' + peloC[0] + ',' + peloC[1] + ',' + peloC[2] + ')';
      gH.fillRect(0, 0, w, h);
      gH.globalCompositeOperation = 'destination-in';
      gH.drawImage(cvM, 0, 0);
      gH.globalCompositeOperation = 'destination-out';
      const gr = gH.createLinearGradient(0, h*0.72, 0, h*0.96);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
      gH.fillStyle = gr; gH.fillRect(0, h*0.72, w, h*0.28);
      gB.drawImage(cvH, 0, 0);
    }
    const medio = m ? [Math.round(R/m), Math.round(G/m), Math.round(B/m)] : [150,150,150];
    /* el canto se pinta con el color de la pieza: si se deja la foto estirada,
       el borde de la silueta se ve como una mancha oscura al girar */
    const alfaPieza = new Uint8Array(w*h);
    for (let i = 0; i < w*h; i++) alfaPieza[i] = mascara[i] ? 255 : 0;
    const distPieza = distanciaAlBorde(alfaPieza, w, h);
    /* en la cabeza la banda es mas ancha y arriba va con el color del pelo:
       si el borde de la cara se ve de costado, se ve pelo y no piel */
    const banda = nombre === 'cabeza' ? 6 : 2;
    const pintarCanto = (img) => {
      for (let i = 0; i < w*h; i++) {
        if (img.data[i*4+3] === 0 || distPieza[i] > banda) continue;
        const yy = Math.floor(i / w);
        const col = (peloC && yy < h*0.62) ? peloC : medio;
        img.data[i*4] = col[0]*0.82; img.data[i*4+1] = col[1]*0.82; img.data[i*4+2] = col[2]*0.82;
      }
    };
    pintarCanto(id); g2.putImageData(id, 0, 0);
    const imgB = gB.getImageData(0, 0, w, h);
    pintarCanto(imgB); gB.putImageData(imgB, 0, 0);
    const cuadro = pieza3D({ cv, cvB, w, h, alfa, alfaFig, medio, nombre, oscuro: nombre === 'cabeza' ? 0.42 : 0.9 }, modoVol, prof * (HONDO[nombres[k]] || 1), PERFIL[nombre] || 0.8);
    const cx = minx + w/2, cy = miny + h/2;
    const d = DE[nombre];
    const baseP = d ? px(pxPorArticulacion[d]) : { x: W/2, y: H/2 };
    cuadro.position.set(cx - baseP.x, -(cy - baseP.y), 0);
    (d ? J[d] : raizM).add(cuadro);
    if (d) J[d].position.z = Z[nombre]; else cuadro.position.z = Z[nombre];
  }
  return { raizM, J, nombres };
}

/* se vacian las dos escenas: no queda ninguna figura dibujada */
function vaciarEscenas() {
  if (molde) { escena.remove(molde); molde = null; }
  if (moldeMC) { escenaMC.remove(moldeMC); moldeMC = null; }
  try {
    ren.setScissorTest(false);
    ren.setViewport(0, 0, cont.clientWidth, cont.clientHeight);
    ren.setClearColor(0x0b1620, 1);
    ren.clear();
  } catch (e) { }
}

/* la foto sirve solo si es una sola persona de cuerpo entero: si no, aviso */
/* MediaPipe puede devolver los 33 puntos degenerados: todos en la misma x
   (una columna fina), colineales, en cero o fuera del cuadro. Con eso el molde
   sale como una rebanada invisible, asi que esos puntos no se usan. */
function puntosValidos(pts) {
  if (!pts || pts.length < 29) return false;
  let x0 = 2, x1 = -1, y0 = 2, y1 = -1, n = 0;
  for (const p of pts) {
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') continue;
    if (!isFinite(p.x) || !isFinite(p.y)) return false;
    n++;
    if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x;
    if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y;
  }
  if (n < 29) return false;
  const ancho = x1 - x0, alto = y1 - y0;
  if (!(alto > 0.30) || !(ancho > 0.05)) return false;   /* columna o punto */
  if (ancho / alto < 0.12) return false;                 /* aplastado en vertical */
  if (x0 < -0.15 || y0 < -0.15 || x1 > 1.15 || y1 > 1.15) return false;
  const s = pts[11], t = pts[12], c1 = pts[23], c2 = pts[24];
  if (!s || !t || !c1 || !c2) return false;
  if (Math.abs(s.x - t.x) < 0.015) return false;         /* hombros uno sobre otro */
  if (Math.abs(c1.x - c2.x) < 0.010) return false;
  return true;
}

/* una textura sin pixeles opacos deja el cuerpo invisible aunque las piezas
   existan: eso es lo que se veia como «solo aros y nada adentro». Ninguna rama
   puede terminar con el molde vacio. */
function hayCuerpo(b) {
  if (!b || !b.data) return false;
  const d = b.data, n = d.length / 4, minimo = Math.max(60, n * 0.004);
  let op = 0;
  for (let i = 3; i < d.length; i += 4) { if (d[i] > 16) { op++; if (op > minimo) return true; } }
  return false;
}

/* una base que quedo como una tira vertical tampoco sirve: con eso el molde no
   tiene ancho y todos los aros caen en la misma columna (la torre verde) */
function baseSirve(b) {
  if (!hayCuerpo(b)) return false;
  const c = cajaDeSilueta(b);
  if (!c || c.cobertura < 0.004) return false;
  const ancho = c.x1 - c.x0 + 1, alto = c.y1 - c.y0 + 1;
  if (ancho / Math.max(1, b.width) < 0.05) return false;
  if (ancho / alto < 0.06) return false;
  return true;
}

/* si la textura quedo vacia o aplastada se usa la foto tal cual, y si tampoco
   hay puntos se arma el esqueleto por caja sobre lo que haya */
function rescatarBase(img) {
  if (baseSirve(FOTO.base)) return true;
  const foto = recortar(img, null);
  if (!hayCuerpo(foto)) return false;
  FOTO.base = foto;
  FOTO.aviso = 'sin quitar el fondo';
  const c = cajaDeSilueta(foto);
  if ((!FOTO.pts || !FOTO.pts.length) && c) FOTO.pts = puntosPorProporcion(foto, c);
  log('la textura salio vacia: la foto entera');
  return true;
}

/* ultima red: la foto tal cual, sin quitarle el fondo, dentro de la caja de
   las articulaciones. Sale con fondo, pero nunca vacia. */
function fotoEnCajaDePose(img, pts) {
  const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (const p of pts) {
    if (!p) continue;
    const x = p.x * W, y = p.y * H;
    if (!isFinite(x) || !isFinite(y)) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (!(x1 > x0) || !(y1 > y0)) return null;
  const mx = (x1 - x0) * 0.18, my = (y1 - y0) * 0.08;
  const caja = { x0: Math.max(0, Math.round(x0 - mx)), y0: Math.max(0, Math.round(y0 - my)),
                 x1: Math.min(W - 1, Math.round(x1 + mx)), y1: Math.min(H - 1, Math.round(y1 + my)) };
  const b = recortarCaja(img, caja, 1);
  const c = cajaDeSilueta(b);
  return (c && c.cobertura > 0.02) ? b : null;
}

function motivoFotoNoSirve(r) {
  const AVISO = 'no encontré una sola persona de cuerpo entero en esta foto: elige otra';
  const lms = (r && r.landmarks) || [];
  if (!lms.length) return AVISO;
  const lm = lms[0];
  if (!lm || lm.length < 29) return AVISO;
  const claves = [0, 11, 12, 23, 24, 27, 28];
  for (const i of claves) {
    const v = (lm[i] && lm[i].visibility == null) ? 1 : lm[i].visibility;
    if (!(v >= 0.5)) return AVISO;
  }
  for (const i of claves) {
    const p = lm[i];
    if (p.x < 0.005 || p.x > 0.995 || p.y < 0.005 || p.y > 0.995) {
      return 'la persona se sale del cuadro: elige una foto donde se vea entera';
    }
  }
  const alto = Math.abs(lm[27].y - lm[0].y);
  const ancho = Math.abs(lm[11].x - lm[12].x);
  if (alto < 0.45 || ancho < 0.05) return AVISO;
  const buenas = lms.filter(l => l && l[0] && (l[0].visibility == null || l[0].visibility >= 0.5));
  if (buenas.length > 1) return AVISO;
  return null;
}

/* el molde de la foto: una figura, o una por persona si hay varias */
function construirMolde() {
  if (molde) { escena.remove(molde); molde = null; }
  const gente = (FOTO.gente && FOTO.gente.length) ? FOTO.gente : [{ base: FOTO.base, pts: FOTO.pts }];
  const raizM = new THREE.Group();
  const Js = [];
  let piezas = 0, hechas = 0;
  const SEP = 1.15;
  gente.forEach((g, i) => {
    let r = null;
    try { r = armarFigura(g.base, g.pts); } catch (e) { log('figura: ' + (e && e.message)); r = null; }
    if (!r) return;
    r.raizM.updateMatrixWorld(true);
    const c0 = new THREE.Box3().setFromObject(r.raizM);
    const alto = Math.max(1e-6, c0.max.y - c0.min.y);
    r.raizM.scale.setScalar(1.8 / alto);
    r.raizM.updateMatrixWorld(true);
    const c1 = new THREE.Box3().setFromObject(r.raizM);
    const cen = c1.getCenter(new THREE.Vector3());
    /* cada figura a su lado, con el mismo alto de persona */
    r.raizM.position.x += (hechas - (gente.length - 1) / 2) * SEP - cen.x;
    r.raizM.position.y -= c1.min.y;
    r.raizM.position.z -= cen.z;
    raizM.add(r.raizM);
    Js.push(r.J);
    piezas += r.nombres.length;
    hechas++;
  });
  raizM.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(raizM);
  if (!caja.isEmpty()) {
    const c = caja.getCenter(new THREE.Vector3());
    raizM.position.x -= c.x; raizM.position.z -= c.z; raizM.position.y -= caja.min.y;
  }
  escena.add(raizM);
  molde = raizM;
  raizM.rotation.y = giroY;
  /* el panel de abajo con la misma foto: cuerpo de cubos y la piel */
  try { ponerMinecraft((FOTO.gente && FOTO.gente[0] && FOTO.gente[0].base) || FOTO.base); } catch (e) { log('minecraft: ' + (e && e.message ? e.message : e)); }
  const t0 = performance.now();
  const animar = () => {
    if (!molde && !moldeMC) return;
    const t = (performance.now() - t0) / 1000;
    for (const J of Js) {
      if (J.hombroI) J.hombroI.rotation.z = Math.sin(t) * 0.14;
      if (J.hombroD) J.hombroD.rotation.z = Math.sin(t + 1.3) * 0.14;
      if (J.caderaI) J.caderaI.rotation.z = Math.sin(t) * 0.06;
      if (J.caderaD) J.caderaD.rotation.z = Math.sin(t + Math.PI) * 0.06;
      if (J.tobilloI) J.tobilloI.rotation.z = Math.sin(t) * 0.06;
      if (J.tobilloD) J.tobilloD.rotation.z = Math.sin(t + Math.PI) * 0.06;
    }
    pintar();
    requestAnimationFrame(animar);
  };
  requestAnimationFrame(animar);
  return piezas;
}

/* ---------- la version Minecraft: cuerpo de cubos con la piel ----------
   Seis cajas con la proporcion del juego (cabeza 8, torso 8x12x4, brazos y
   piernas 4x12x4, en pixeles de piel) y cada cara toma su rectangulo exacto
   del acomodo de 64x64. La textura va sin suavizado, para que se vean los
   bloques de color como en las skins del juego. */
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
    if (pts[0]) { var c1 = cajaP(pts[0].x - ax * 0.7, pts[0].y - 0.035, pts[0].x + ax * 0.7, pts[0].y + 0.035); if (c1) cara = c1; }
    /* el pelo se mide arriba de los ojos, no arriba de la nariz: la franja de
       la frente es piel y salia clara */
    if (pts[2] && pts[5]) { var h1 = cajaP(Math.min(pts[2].x, pts[5].x) - 0.025, Math.min(pts[2].y, pts[5].y) - 0.075, Math.max(pts[2].x, pts[5].x) + 0.025, Math.min(pts[2].y, pts[5].y) - 0.032); if (h1) pelo = h1; }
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
  if (cajaBarba) { var lb = lumDe(cBarba), lm = lumDe(cara); hayBarba = lb < 40 && lb < lm * 0.25; }
  /* se llena TODO el lienzo con el color de la ropa: nada queda transparente
     y ningun rectangulo del acomodo sale negro */
  rect(0, 0, 64, 64, ropa);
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
  rect(0, 8, 8, 8, peloUso); rect(16, 8, 8, 8, peloUso); rect(24, 8, 8, 8, peloUso);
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
  rect(8, 8, 8, 1, peloUso);
  /* la cara son bloques limpios, pero con los colores de esta persona: el ojo,
     la ceja y el labio se miden en su sitio y se pintan del color que traen.
     El grosor de la ceja y los lentes salen de lo que se ve en la foto. */
  /* la manga se separa del torso por tono: del mismo color, brazo y torso se
     leian como un solo bloque ancho */
  (function () {
    var q = aRGB(mangas), q2 = aRGB(ropa);
    if (q && q2) mangas = 'rgb(' + Math.round(q[0] * 0.78) + ',' + Math.round(q[1] * 0.78) + ',' + Math.round(q[2] * 0.78) + ')';
  })();
  var cOjo = ojoP, cLabio = labioP, cCeja = cejaP;
  if (lumDe(cCeja) > lumDe(cara) * 0.85) {
    var mc = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(cCeja) || [0, 58, 42, 28];
    cCeja = 'rgb(' + Math.round(+mc[1] * 0.55) + ',' + Math.round(+mc[2] * 0.50) + ',' + Math.round(+mc[3] * 0.45) + ')';
  }
  rect(9, 9, 2, 1, cCeja); rect(13, 9, 2, 1, cCeja);
  rect(10, 10, 1, 1, cOjo); rect(13, 10, 1, 1, cOjo);
  rect(11, 12, 2, 1, cLabio);
  if (hayLentes) { rect(9, 9, 6, 2, cOjo); rect(10, 10, 1, 1, '#e8eefc'); rect(13, 10, 1, 1, '#e8eefc'); }
  if (hayBarba) {
    rect(9, 14, 6, 1, cBarba);
    rect(9, 13, 2, 1, cBarba); rect(13, 13, 2, 1, cBarba);
    rect(11, 12, 2, 1, cLabio);
  }
  /* Cuerpo: la camiseta en las seis caras */
  rect(20, 16, 8, 4, ropa); rect(28, 16, 8, 4, ropa);
  rect(16, 20, 4, 12, ropa); rect(28, 20, 4, 12, ropa);
  rect(20, 20, 8, 12, ropa); rect(32, 20, 8, 12, ropa);
  /* la trama de la prenda, solo si hay puntos del cuerpo para situarla */
  if (hayPts && cHombro) {
    var cx0 = cHombro.x - anchoH * 0.15, cx1 = cHombro.x + anchoH * 0.15;
    var cy0 = pechoY0 + (pechoY1 - pechoY0) * 0.25;
    patron(20, 20, 8, 12, cx0, cy0, cx1, pechoY1, 2);
  }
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
      px[p] = Math.round(px[p] / 17) * 17;
      px[p + 1] = Math.round(px[p + 1] / 17) * 17;
      px[p + 2] = Math.round(px[p + 2] / 17) * 17;
      px[p + 3] = 255;
    }
    x.putImageData(id, 0, 0);
  } catch (e2) { }
  return c.toDataURL('image/png');
}


function ponerMinecraft(figura) {
  if (!figura) return null;
  let piel = null;
  try { const g0 = (FOTO.gente && FOTO.gente[0]) || {};
    piel = pielDesdeFoto(aCanvas(g0.base || FOTO.base) || FOTO.img, g0.pts || FOTO.pts); } catch (e) { try { piel = pielDesdeFigura(figura); } catch (e2) { piel = null; } }
  if (!piel) return null;
  const img = new Image();
  const tex = new THREE.Texture();
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
  img.onload = () => { tex.image = img; tex.needsUpdate = true; };
  img.src = piel;
  /* La cara no vive en los 8x8 de la piel: el frente del cubo de la cabeza
     lleva el recorte de la foto a su propio tamaño, y los otros cinco lados
     siguen con pelo y piel de la piel de 64x64. Asi la cara se reconoce. */
  /* La cara no vive en los 8x8 de la piel: la cabeza entera lleva sus seis
     caras sacadas de la foto a 128x128. El frente es el recorte de la cabeza
     completa, de pelo a menton, y cubre la cara frontal del cubo de lado a
     lado. Atras va el pelo con la nuca, arriba el pelo, a los lados el pelo con
     la oreja, y abajo el cuello. Asi no queda una placa pegada ni se ve la piel
     de 64x64 por detras. */
  const L = 128;
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let matsCabeza = null, caraFoto = null;
  try {
    const g0 = (FOTO.gente && FOTO.gente[0]) || {};
    const fuente = FOTO.img;
    const pts0 = g0.pts || FOTO.pts;
    const ancho = Math.max(0.03, Math.abs(pts0[7].x - pts0[8].x));   /* oreja a oreja */
    const cx = (pts0[7].x + pts0[8].x) / 2;
    const ojoY = (pts0[2].y + pts0[5].y) / 2;
    /* cuadrado del tamaño de la cabeza; los ojos caen al 45% desde arriba */
    /* ---- frente ----
       se busca la cabeza en la figura ya recortada del fondo: la fila mas ancha
       de arriba da el ancho, y el cuello es donde el ancho baja. Ese recorte
       (pelo arriba, menton abajo, oreja a oreja) se estira a toda la cara del
       cubo, asi no queda borde ni pared ni ropa en las esquinas. */
    const corte = aCanvas(((FOTO.gente && FOTO.gente[0] && FOTO.gente[0].base) || FOTO.base)) || fuente;
    const CWD = corte.width, CHD = corte.height;
    const cvF = lienzo(L, L), gF = cvF.getContext('2d');
    gF.imageSmoothingQuality = 'high';
    let cajaCabeza = null;
    try {
      const gS = corte.getContext('2d', { willReadFrequently: true });
      const dS = gS.getImageData(0, 0, CWD, CHD).data;
      const fila = function (y) {
        let a = -1, b = -1;
        for (let x = 0; x < CWD; x++) if (dS[(y*CWD+x)*4+3] > 128) { if (a < 0) a = x; b = x; }
        return a < 0 ? null : [a, b, b - a + 1];
      };
      let y0 = -1;
      for (let y = 0; y < CHD; y++) { const f = fila(y); if (f && f[2] > 3) { y0 = y; break; } }
      if (y0 >= 0) {
        /* el cuello es la primera fila que baja bastante respecto de la mas
           ancha vista hasta ahi: lo de arriba es la cabeza y lo de abajo el
           cuerpo, que es mucho mas ancho */
        let anchoMax = 0, yFin = -1;
        const tope = Math.min(CHD - 1, y0 + Math.round(CHD * 0.40));
        for (let y = y0; y <= tope; y++) {
          const f = fila(y);
          if (!f) continue;
          if (f[2] > anchoMax) { anchoMax = f[2]; continue; }
          if (anchoMax > 10 && y > y0 + 12 && f[2] < anchoMax * 0.70) { yFin = y; break; }
        }
        if (yFin < 0) yFin = Math.min(CHD - 1, y0 + Math.round(anchoMax * 1.5));
        let x0 = CWD, x1 = 0;
        for (let y = y0; y <= yFin; y++) { const f = fila(y); if (f) { if (f[0] < x0) x0 = f[0]; if (f[1] > x1) x1 = f[1]; } }
        if (x1 > x0 && yFin > y0 + 8) cajaCabeza = { x: x0, y: y0, w: x1 - x0 + 1, h: yFin - y0 + 1 };
      }
    } catch (e) { cajaCabeza = null; }
    if (!cajaCabeza) {
      /* si no se pudo medir, se cae al recorte por articulaciones */
      const wPx = Math.max(8, ancho * 1.26 * CWD), hPx = Math.max(8, ancho * 1.55 * CWD);
      cajaCabeza = { x: Math.max(0, Math.min(CWD - wPx, cx * CWD - wPx / 2)),
                     y: Math.max(0, Math.min(CHD - hPx, ojoY * CHD - hPx * 0.49)),
                     w: wPx, h: hPx };
    }
    const sxF = cajaCabeza.x, syF = cajaCabeza.y, swF = cajaCabeza.w, shF = cajaCabeza.h;
    /* la cara sola, con el fondo transparente */
    const cvT = lienzo(L, L), gT = cvT.getContext('2d', { willReadFrequently: true });
    gT.imageSmoothingQuality = 'high';
    gT.drawImage(corte, sxF, syF, swF, shF, 0, 0, L, L);
    const idT = gT.getImageData(0, 0, L, L), dT = idT.data;
    for (let i = 0; i < dT.length; i += 4) for (let k = 0; k < 3; k++) dT[i+k] = Math.max(0, Math.min(255, (dT[i+k]-128)*1.10+128));
    /* el recorte del fondo deja el contorno mezclado con el blanco: los pixeles
       a medio transparente toman el color del pixel macizo mas cercano, asi el
       borde no arrastra blanco ni puntitos palidos */
    (function () {
      const copia = new Uint8ClampedArray(dT);
      /* el contorno original, antes de taparlo: marca donde terminaba la figura */
      const f0 = new Uint8Array(L*L);
      for (let p = 0; p < L*L; p++) if (copia[p*4+3] < 10) f0[p] = 1;
      cvT.__fuera0 = f0;
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
        const p = y*L+x, i = p*4;
        const a = copia[i+3];
        if (a < 10 || a >= 250) continue;
        let hecho = false;
        for (let r = 1; r <= 5 && !hecho; r++) {
          const c = [0,0,0]; let n = 0;
          for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            const xx = x+dx, yy = y+dy;
            if (xx < 0 || yy < 0 || xx >= L || yy >= L) continue;
            const q = (yy*L+xx)*4;
            if (copia[q+3] < 250) continue;
            c[0]+=copia[q]; c[1]+=copia[q+1]; c[2]+=copia[q+2]; n++;
          }
          if (n) { for (let k = 0; k < 3; k++) dT[i+k] = c[k]/n; dT[i+3] = 255; hecho = true; }
        }
        if (!hecho) dT[i+3] = 0;
      }
      /* el borde de la mascara viene punteado: se come un pixel hacia adentro
         para que el contorno quede parejo y no se vea el fondo entre medio */
      for (let paso = 0; paso < 2; paso++) {
        const antes = new Uint8Array(L*L);
        for (let p = 0; p < L*L; p++) antes[p] = dT[p*4+3] > 0 ? 1 : 0;
        for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
          const p = y*L+x;
          if (!antes[p]) continue;
          let todo = true;
          for (let dy = -1; dy <= 1 && todo; dy++) for (let dx = -1; dx <= 1 && todo; dx++) {
            const xx = x+dx, yy = y+dy;
            if (xx < 0 || yy < 0 || xx >= L || yy >= L) { todo = false; break; }
            if (!antes[yy*L+xx]) todo = false;
          }
          if (!todo) dT[p*4+3] = 0;
        }
      }
    })();
    gT.putImageData(idT, 0, 0);
    /* colores de pelo y de piel, sacados de la propia cabeza */
    const promedio = function (y0, y1) {
      const c = [0,0,0]; let n = 0;
      for (let y = Math.round(y0*L); y < Math.round(y1*L); y++)
        for (let x = Math.round(0.25*L); x < Math.round(0.75*L); x++) {
          const i = (y*L+x)*4;
          if (dT[i+3] < 160) continue;
          c[0]+=dT[i]; c[1]+=dT[i+1]; c[2]+=dT[i+2]; n++;
        }
      return n ? [c[0]/n, c[1]/n, c[2]/n] : [90,62,44];
    };
    const pelo = (function () {
      /* el pelo es lo oscuro de arriba: se ignora lo claro, que es halo */
      const c = [0,0,0]; let n = 0;
      for (let y = 0; y < Math.round(L*0.10); y++)
        for (let x = Math.round(0.20*L); x < Math.round(0.80*L); x++) {
          const i = (y*L+x)*4;
          if (dT[i+3] < 160) continue;
          if (0.299*dT[i] + 0.587*dT[i+1] + 0.114*dT[i+2] > 105) continue;
          c[0]+=dT[i]; c[1]+=dT[i+1]; c[2]+=dT[i+2]; n++;
        }
      return n > 12 ? [c[0]/n, c[1]/n, c[2]/n] : promedio(0.00, 0.07);
    })();
    const piel = promedio(0.66, 0.82);
    /* el pelo arriba y la piel abajo, detras de las esquinas que deja la cabeza
       redonda, asi no asoma blanco */
    const grad = gF.createLinearGradient(0, 0, 0, L);
    const r0 = 'rgb(' + Math.round(pelo[0]) + ',' + Math.round(pelo[1]) + ',' + Math.round(pelo[2]) + ')';
    const r1 = 'rgb(' + Math.round(piel[0]) + ',' + Math.round(piel[1]) + ',' + Math.round(piel[2]) + ')';
    grad.addColorStop(0.00, r0); grad.addColorStop(0.58, r0);
    grad.addColorStop(0.86, r1); grad.addColorStop(1.00, r1);
    gF.fillStyle = grad; gF.fillRect(0, 0, L, L);
    gF.imageSmoothingQuality = 'high';
    gF.drawImage(cvT, 0, 0);
    /* algun borde del recorte del fondo quedo blanco: esos pixeles toman el
       color de los vecinos */
    (function () {
      const idF = gF.getImageData(0, 0, L, L), d = idF.data;
      const lum = function (i) { return 0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2]; };
      const tope = (0.299*piel[0] + 0.587*piel[1] + 0.114*piel[2]) * 1.22 + 12;
      const copia = new Uint8ClampedArray(d);
      /* el color de la pared de la foto, para reconocer lo que quedo de fondo */
      const pared = (function () {
        const c = document.createElement('canvas'); c.width = 8; c.height = 8;
        const x2 = c.getContext('2d');
        x2.drawImage(fuente, 0, 0, 8, 8, 0, 0, 8, 8);
        const q = x2.getImageData(0, 0, 8, 8).data;
        const m = [0,0,0]; let n = 0;
        for (const p2 of [0, 7, 56, 63]) { m[0]+=q[p2*4]; m[1]+=q[p2*4+1]; m[2]+=q[p2*4+2]; n++; }
        return [m[0]/n, m[1]/n, m[2]/n];
      })();
      const esPared = function (i) {
        const dr = d[i]-pared[0], dg = d[i+1]-pared[1], db = d[i+2]-pared[2];
        return dr*dr+dg*dg+db*db < 46*46;
      };
      for (let y = 1; y < L-1; y++) for (let x = 1; x < L-1; x++) {
        const i = (y*L+x)*4;
        const borde = Math.min(x, L-1-x);
        const mx = Math.max(d[i], d[i+1], d[i+2]), mn = Math.min(d[i], d[i+1], d[i+2]);
        const blanco = (mx - mn) < 26 && lum(i) > 196;   /* blanco o gris: no es piel ni pelo */
        if (lum(i) <= tope && !(borde < L*0.30 && (esPared(i) || blanco))) continue;
        const c = [0,0,0]; let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const j = ((y+dy)*L + (x+dx))*4;
          if (lum(j) > tope) continue;
          c[0]+=copia[j]; c[1]+=copia[j+1]; c[2]+=copia[j+2]; n++;
        }
        if (!n) {
          /* rodeado de blanco: si esta cerca del borde, va el color de fondo */
          if (borde < L*0.30) {
            const t = Math.max(0, Math.min(1, (y/L - 0.58) / 0.28));
            for (let k = 0; k < 3; k++) d[i+k] = pelo[k]*(1-t) + piel[k]*t;
          }
          continue;
        }
        for (let k = 0; k < 3; k++) d[i+k] = c[k]/n;
      }
      gF.putImageData(idF, 0, 0);
    })();
    /* los puntitos casi blancos que deja el recorte del fondo se tapan con el
       color del pixel limpio mas cercano: se va rellenando desde afuera hacia
       adentro hasta que no queda ninguno */
    (function () {
      const idF = gF.getImageData(0, 0, L, L), d = idF.data;
      const N = L*L;
      const lum = function (i) { return 0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2]; };
      const queda = new Uint8Array(N);
      for (let p = 0; p < N; p++) {
        const i = p*4, x = p % L, y = (p - x) / L;
        /* los dientes y el brillo de los ojos estan en el medio de la cara */
        if (Math.abs(x/L - 0.5) < 0.26 && y/L > 0.40 && y/L < 0.80) continue;
        const mx = Math.max(d[i], d[i+1], d[i+2]), mn = Math.min(d[i], d[i+1], d[i+2]);
        /* gris: poca diferencia entre los tres canales. La piel y el pelo
           tienen color, el halo del recorte queda gris o casi blanco */
        if ((mx - mn) < 30 && lum(i) > 78) queda[p] = 1;
      }
      let marcaHalo = 0;
      for (let p = 0; p < N; p++) if (queda[p] === 1) marcaHalo++;
      for (let paso = 0; paso < 14; paso++) {
        let algo = false;
        const copia = new Uint8ClampedArray(d);
        for (let y = 1; y < L-1; y++) for (let x = 1; x < L-1; x++) {
          const p = y*L+x;
          if (queda[p] !== 1) continue;
          const c = [0,0,0]; let n = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const q = p + dy*L + dx;
            if (queda[q] === 1) continue;
            c[0]+=copia[q*4]; c[1]+=copia[q*4+1]; c[2]+=copia[q*4+2]; n++;
          }
          if (!n) continue;
          const i = p*4;
          for (let k = 0; k < 3; k++) d[i+k] = c[k]/n;
          queda[p] = 2; algo = true;
        }
        for (let p = 0; p < N; p++) if (queda[p] === 2) queda[p] = 0;
        if (!algo) break;
      }
      for (let p = 0; p < N; p++) {
        if (!queda[p]) continue;
        const y0 = Math.floor(p / L), x0 = p % L;
        let hecho = false;
        for (let r = 2; r <= 10 && !hecho; r++) {
          const c = [0,0,0]; let n = 0;
          for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
            const x = x0+dx, y = y0+dy;
            if (x < 0 || y < 0 || x >= L || y >= L) continue;
            const q = y*L+x;
            if (queda[q]) continue;
            c[0]+=d[q*4]; c[1]+=d[q*4+1]; c[2]+=d[q*4+2]; n++;
          }
          if (n) { const i = p*4; for (let k = 0; k < 3; k++) d[i+k] = c[k]/n; hecho = true; }
        }
        if (!hecho) {
          const t = Math.max(0, Math.min(1, (y0/L - 0.58) / 0.28));
          const i = p*4;
          for (let k = 0; k < 3; k++) d[i+k] = pelo[k]*(1-t) + piel[k]*t;
        }
      }
      /* el relleno por promedio puede dejar grises nuevos (pelo claro + piel):
         se repite la limpieza tomando el color limpio mas cercano, y si no hay,
         el degradado de pelo a piel, hasta que no quede ningun pixel palido */
      const palido = function (q) {
        const i = q*4, x = q % L, y = (q - x) / L;
        if (Math.abs(x/L - 0.5) < 0.26 && y/L > 0.40 && y/L < 0.80) return false;
        const mx = Math.max(d[i], d[i+1], d[i+2]), mn = Math.min(d[i], d[i+1], d[i+2]);
        return (mx - mn) < 30 && lum(i) > 108;
      };
      for (let vuelta = 0; vuelta < 6; vuelta++) {
        let quedan = 0;
        for (let p = 0; p < N; p++) {
          if (!palido(p)) continue;
          const y0 = Math.floor(p / L), x0 = p % L;
          let hecho = false;
          for (let r = 1; r <= 12 && !hecho; r++) {
            const c = [0,0,0]; let n = 0;
            for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
              const x = x0+dx, y = y0+dy;
              if (x < 0 || y < 0 || x >= L || y >= L) continue;
              const q = y*L+x;
              if (palido(q)) continue;
              c[0]+=d[q*4]; c[1]+=d[q*4+1]; c[2]+=d[q*4+2]; n++;
            }
            if (n >= 3) { const i = p*4; for (let k = 0; k < 3; k++) d[i+k] = c[k]/n; hecho = true; }
          }
          if (!hecho) {
            const t = Math.max(0, Math.min(1, (y0/L - 0.58) / 0.28));
            const i = p*4;
            for (let k = 0; k < 3; k++) d[i+k] = pelo[k]*(1-t) + piel[k]*t;
          }
          quedan++;
        }
        if (!quedan) break;
      }
      /* el borde del recorte mezcla la figura con el fondo blanco y queda un
         contorno palido: si un pixel claro tiene, hacia adentro de la cabeza, un
         vecino bastante mas oscuro, es halo y toma el color de ese vecino */
      const cx = L*0.5, cy = L*0.45;
      const fuera = cvT.__fuera0 || new Uint8Array(N);
      const cerca = new Uint8Array(N);
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
        let f = false;
        for (let dy = -4; dy <= 4 && !f; dy++) for (let dx = -4; dx <= 4 && !f; dx++) {
          const xx = x+dx, yy = y+dy;
          if (xx < 0 || yy < 0 || xx >= L || yy >= L) continue;
          if (fuera[yy*L+xx]) f = true;
        }
        if (f) cerca[y*L+x] = 1;
      }
      let haloLimpiado = 0;
      for (let vuelta = 0; vuelta < 8; vuelta++) {
        let cambios = 0;
        for (let p = 0; p < N; p++) {
          const i = p*4, x = p % L, y = (p - x) / L;
          if (Math.abs(x/L - 0.5) < 0.26 && y/L > 0.40 && y/L < 0.80) continue;
          const mx = Math.max(d[i], d[i+1], d[i+2]), mn = Math.min(d[i], d[i+1], d[i+2]);
          const lumP = lum(i);
          if (!((mx - mn) < 56 && lumP > 140) && !((mx - mn) < 30 && lumP > 78)) continue;
          let dx = cx - x, dy = cy - y;
          const m = Math.sqrt(dx*dx + dy*dy) || 1;
          dx /= m; dy /= m;
          /* solo es halo si hacia afuera de la cabeza todavia hay mas blanco */
          let esHalo = false;
          for (let s = 1; s <= 4 && !esHalo; s++) {
            const xi = Math.round(x - dx*s), yi = Math.round(y - dy*s);
            if (xi < 0 || yi < 0 || xi >= L || yi >= L) { esHalo = true; break; }
            const q = (yi*L + xi)*4;
            if (lum(q) > lumP + 12) esHalo = true;
            else if (fuera[yi*L+xi]) esHalo = true;
          }
          if (!esHalo && !cerca[p]) continue;
          let j = -1;
          for (let s = 1; s <= 8 && j < 0; s++) {
            const xi = Math.round(x + dx*s), yi = Math.round(y + dy*s);
            if (xi < 0 || yi < 0 || xi >= L || yi >= L) break;
            const q = yi*L + xi, jj = q*4;
            const mxq = Math.max(d[jj], d[jj+1], d[jj+2]), mnq = Math.min(d[jj], d[jj+1], d[jj+2]);
            if (lum(jj) < lumP - 14 && (mxq - mnq) >= 30) j = jj;
          }
          if (j < 0) {
            const t = Math.max(0, Math.min(1, (y/L - 0.58) / 0.28));
            for (let k = 0; k < 3; k++) d[i+k] = pelo[k]*(1-t) + piel[k]*t;
          } else {
            for (let k = 0; k < 3; k++) d[i+k] = d[j+k];
          }
          cambios++; haloLimpiado++;
        }
        if (!cambios) break;
      }
      /* ultimo barrido: un pixel muy claro rodeado de figura mas oscura es un
         resto del fondo (la mascara viene punteada) y toma el color de la figura */
      for (let vuelta = 0; vuelta < 3; vuelta++) {
        let cambios = 0;
        for (let p = 0; p < N; p++) {
          const i = p*4, x = p % L, y = (p - x) / L;
          if (Math.abs(x/L - 0.5) < 0.26 && y/L > 0.40 && y/L < 0.80) continue;
          const mx = Math.max(d[i], d[i+1], d[i+2]), mn = Math.min(d[i], d[i+1], d[i+2]);
          const lumP = lum(i);
          if (!((mx - mn) < 60 && lumP > 165)) continue;
          const c = [0,0,0]; let n = 0;
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
            const xx = x+dx, yy = y+dy;
            if (xx < 0 || yy < 0 || xx >= L || yy >= L) continue;
            const j = (yy*L+xx)*4;
            const mxq = Math.max(d[j], d[j+1], d[j+2]), mnq = Math.min(d[j], d[j+1], d[j+2]);
            if ((mxq - mnq) >= 45 && lum(j) < lumP - 30) { c[0]+=d[j]; c[1]+=d[j+1]; c[2]+=d[j+2]; n++; }
          }
          if (n < 6) continue;
          for (let k = 0; k < 3; k++) d[i+k] = c[k]/n;
          cambios++; haloLimpiado++;
        }
        if (!cambios) break;
      }
      gF.putImageData(idF, 0, 0);
      let restanHalo = 0;
      for (let p = 0; p < N; p++) if (queda[p]) restanHalo++;
      try { window.__haloInfo = { marca: marcaHalo, restan: restanHalo, halo: haloLimpiado, cv: cvF.width + 'x' + cvF.height }; } catch (e) {}
    })();
    cvF.cajaFoto = { sx: sxF, sy: syF, sw: swF, sh: shF, iw: CWD, ih: CHD, lado: L };
    caraFoto = cvF;

    /* ---- las otras cinco caras: pelo, oreja y nuca con el color de la foto ---- */
    const rnd = function (v, k) { return Math.max(0, Math.min(255, v + (Math.random()-0.5)*k)); };
    const mezcla = function (a, b, t) { return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t]; };
    const suave2 = function (t) { t = Math.max(0, Math.min(1, t)); return t*t*(3-2*t); };
    /* pelo: mas claro arriba, con mechones suaves para que no sea un color liso */
    const caraPelo = function (nuca) {
      const cv = lienzo(L, L), g = cv.getContext('2d');
      const id = g.createImageData(L, L), d = id.data;
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
        const i = (y*L+x)*4, ty = y/L;
        let c = [pelo[0], pelo[1], pelo[2]];
        const br = 1.10 - 0.34*ty + 0.022*Math.sin(x*1.9 + y*0.8);
        c = [c[0]*br, c[1]*br, c[2]*br];
        if (nuca) {
          /* la nuca: el pelo se corta y abajo asoma la piel del cuello */
          const t = suave2((ty - 0.74) / 0.22);
          c = mezcla(c, [piel[0]*0.94, piel[1]*0.92, piel[2]*0.90], t);
        }
        for (let k = 0; k < 3; k++) d[i+k] = rnd(c[k], 11);
        d[i+3] = 255;
      }
      g.putImageData(id, 0, 0);
      return cv;
    };
    /* lado: pelo arriba, piel abajo y la oreja en el medio */
    const caraLado = function () {
      const cv = lienzo(L, L), g = cv.getContext('2d');
      const id = g.createImageData(L, L), d = id.data;
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
        const i = (y*L+x)*4, ty = y/L;
        const br = 1.10 - 0.34*ty + 0.022*Math.sin(x*1.9 + y*0.8);
        const peloC = [pelo[0]*br, pelo[1]*br, pelo[2]*br];
        const t = suave2((ty - 0.44) / 0.22);
        const c = mezcla(peloC, piel, t);
        for (let k = 0; k < 3; k++) d[i+k] = rnd(c[k], 11);
        d[i+3] = 255;
      }
      g.putImageData(id, 0, 0);
      /* la oreja */
      g.save();
      g.translate(L*0.50, L*0.60);
      g.scale(1, 1.22);
      g.beginPath(); g.arc(0, 0, L*0.145, 0, Math.PI*2);
      g.fillStyle = 'rgba(' + Math.round(piel[0]*0.82) + ',' + Math.round(piel[1]*0.76) + ',' + Math.round(piel[2]*0.74) + ',0.85)';
      g.fill();
      g.beginPath(); g.arc(0, 0, L*0.082, 0, Math.PI*2);
      g.fillStyle = 'rgba(' + Math.round(piel[0]*0.60) + ',' + Math.round(piel[1]*0.52) + ',' + Math.round(piel[2]*0.50) + ',0.75)';
      g.fill();
      g.restore();
      return cv;
    };
    /* abajo: el cuello, piel un poco mas oscura */
    const caraCuello = function () {
      const cv = lienzo(L, L), g = cv.getContext('2d');
      const id = g.createImageData(L, L), d = id.data;
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
        const i = (y*L+x)*4;
        for (let k = 0; k < 3; k++) d[i+k] = rnd(piel[k]*0.86, 10);
        d[i+3] = 255;
      }
      g.putImageData(id, 0, 0);
      return cv;
    };
    const cvAtras = caraPelo(true), cvArriba = caraPelo(false), cvLado = caraLado(), cvAbajo = caraCuello();
    const texDe = function (cv) {
      const t = new THREE.Texture();
      t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter;
      const im = new Image();
      im.onload = function () { t.image = im; t.needsUpdate = true; };
      im.src = cv.toDataURL('image/png');
      return t;
    };
    const mFrente = new THREE.MeshBasicMaterial({ map: texDe(cvF) });
    const mLado = new THREE.MeshBasicMaterial({ map: texDe(cvLado) });
    const mPelo = new THREE.MeshBasicMaterial({ map: texDe(cvArriba) });
    const mCuello = new THREE.MeshBasicMaterial({ map: texDe(cvAbajo) });
    const mAtras = new THREE.MeshBasicMaterial({ map: texDe(cvAtras) });
    /* orden de caras del cubo: derecha, izquierda, arriba, abajo, frente, atras */
    matsCabeza = [mLado, mLado, mPelo, mCuello, mFrente, mAtras];
    window.__carasCabeza = { frente: cvF, lado: cvLado, atras: cvAtras, arriba: cvArriba, abajo: cvAbajo };
  } catch (e) { matsCabeza = null; caraFoto = null; }
  try { window.__caraFoto = caraFoto; } catch (e) {}

  const grupo = new THREE.Group();
  const PX = 1 / 16;                       /* 16 pixeles de piel = 1 bloque */
  /* cara: derecha, izquierda, arriba, abajo, frente, atras (x, y, ancho, alto) */
  const cajas = [
    { w: 8, h: 8, d: 8, pos: [0, 28, 0], cabeza: true, caras: [[0,8],[16,8],[8,0],[16,0],[8,8],[24,8]] },
    { w: 8, h: 12, d: 4, pos: [0, 18, 0], caras: [[16,20],[28,20],[20,16],[28,16],[20,20],[32,20]] },
    { w: 4, h: 12, d: 4, pos: [-6, 18, 0], caras: [[40,20],[48,20],[44,16],[48,16],[44,20],[52,20]] },
    { w: 4, h: 12, d: 4, pos: [6, 18, 0], caras: [[32,52],[40,52],[36,48],[40,48],[36,52],[44,52]] },
    { w: 4, h: 12, d: 4, pos: [-2, 6, 0], caras: [[0,20],[8,20],[4,16],[8,16],[4,20],[12,20]] },
    { w: 4, h: 12, d: 4, pos: [2, 6, 0], caras: [[16,52],[24,52],[20,48],[24,48],[20,52],[28,52]] }
  ];
  const mat = new THREE.MeshBasicMaterial({ map: tex });
  for (const c of cajas) {
    const geo = new THREE.BoxGeometry(c.w * PX, c.h * PX, c.d * PX);
    const uv = geo.attributes.uv;
    c.caras.forEach((r, f) => {
      const rw = (f === 0 || f === 1) ? c.d : (f === 2 || f === 3) ? c.w : c.w;
      const rh = (f === 0 || f === 1) ? c.h : (f === 2 || f === 3) ? c.d : c.h;
      const u0 = r[0] / 64, u1 = (r[0] + rw) / 64;
      const v0 = 1 - r[1] / 64, v1 = 1 - (r[1] + rh) / 64;
      const i = f * 4;
      if (c.cabeza && matsCabeza) {
        /* cada cara de la cabeza lleva su propia textura, de 0 a 1 */
        uv.setXY(i, 0, 1); uv.setXY(i + 1, 1, 1);
        uv.setXY(i + 2, 0, 0); uv.setXY(i + 3, 1, 0);
      } else {
        uv.setXY(i, u0, v0); uv.setXY(i + 1, u1, v0);
        uv.setXY(i + 2, u0, v1); uv.setXY(i + 3, u1, v1);
      }
    });
    uv.needsUpdate = true;
    const m = (c.cabeza && matsCabeza)
      ? new THREE.Mesh(geo, matsCabeza)
      : new THREE.Mesh(geo, mat);
    m.position.set(c.pos[0] * PX, c.pos[1] * PX - 1.0, c.pos[2] * PX);
    grupo.add(m);
  }
  /* brazos y piernas pegados al cuerpo: la posicion ya viene del modelo */
  if (moldeMC) { escenaMC.remove(moldeMC); moldeMC = null; }
  moldeMC = grupo;
  moldeMC.rotation.y = giroMC;
  escenaMC.add(moldeMC);
  encuadrar();
  return grupo;
}

/* ---------- encuadre ---------- */
/* los dos paneles: en horizontal uno al lado del otro, en vertical uno arriba
   del otro. Las coordenadas son las de WebGL (el cero abajo a la izquierda) */
function esHorizontal() { return cont.clientWidth > cont.clientHeight; }
function paneles() {
  const w = cont.clientWidth, h = cont.clientHeight;
  if (esHorizontal()) {
    const m = Math.max(1, Math.floor(w / 2));
    return { humano: { x: 0, y: 0, w: m, h }, mc: { x: m, y: 0, w: Math.max(1, w - m), h } };
  }
  const m = Math.max(1, Math.floor(h / 2));
  return { humano: { x: 0, y: m, w, h: Math.max(1, h - m) }, mc: { x: 0, y: 0, w, h: m } };
}
function acomodar() {
  const app = document.getElementById('app'), rot = document.getElementById('rotulos');
  const hor = esHorizontal();
  if (app) app.classList.toggle('horizontal', hor);
  if (rot) rot.classList.toggle('horiz', hor);
  const capa = document.getElementById('puntos');
  if (capa) { capa.style.width = hor ? '50%' : '100%'; capa.style.height = hor ? '100%' : '50%'; }
}
function encuadrar() {
  const w = cont.clientWidth, h = cont.clientHeight;
  ren.setSize(w, h, false);
  acomodar();
  const P = paneles();
  /* zoomH y panH* son el zoom y el desplazamiento del panel HUMANO: la figura
     entra completa en el panel y desde ahi se acerca con dos dedos */
  const poner = (esc, camera, altoMin, margen, zoom, panx, pany, panel) => {
    const k = margen || 1.04;
    camera.aspect = panel.w / panel.h; camera.updateProjectionMatrix();
    const caja = new THREE.Box3();
    const obj = esc === escena ? molde : moldeMC;
    if (obj) caja.setFromObject(obj);
    if (caja.isEmpty()) caja.set(new THREE.Vector3(-1,0,-1), new THREE.Vector3(1, altoMin, 1));
    const cen = caja.getCenter(new THREE.Vector3());
    const tam = caja.getSize(new THREE.Vector3());
    const alto = Math.max(tam.y * k, tam.x / Math.max(0.3, camera.aspect) * k);
    const z = zoom || 1;
    const dist = ((alto / 2) / Math.tan((camera.fov * Math.PI / 180) / 2)) / z;
    const visH = 2 * dist * Math.tan((camera.fov * Math.PI / 180) / 2);
    const visW = visH * camera.aspect;
    const tx = cen.x + (panx || 0) * visW, ty = cen.y + (pany || 0) * visH;
    camera.position.set(tx, ty, cen.z + dist);
    camera.lookAt(tx, ty, cen.z);
  };
  poner(escena, cam, 1.8, 1.10, zoomH, panHx, panHy, P.humano);
  poner(escenaMC, camMC, 2.0, 1.35, 1, 0, 0, P.mc);
  pintar();
  try { revisarVerTodo(); } catch (e) { }
}
/* el zoom y el desplazamiento del panel de arriba */
let zoomH = 1, panHx = 0, panHy = 0;
function reencuadrar() { try { encuadrar(); } catch (e) { } }
/* una sola pasada de pintado: humano arriba, Minecraft abajo */
function pintar() {
  const P = paneles(), H = P.humano, M = P.mc;
  if (molde) { molde.rotation.y = giroY; ren.setViewport(H.x, H.y, H.w, H.h); ren.setScissor(H.x, H.y, H.w, H.h); ren.render(escena, cam); }
  if (moldeMC) { moldeMC.rotation.y = giroMC; ren.setViewport(M.x, M.y, M.w, M.h); ren.setScissor(M.x, M.y, M.w, M.h); ren.render(escenaMC, camMC); }
}
/* al girar el telefono el panel cambia de forma: hay que reencuadrar, si no la
   figura queda chiquita o fuera del cuadro */
window.addEventListener('resize', reencuadrar);
window.addEventListener('orientationchange', () => { reencuadrar(); setTimeout(reencuadrar, 80); setTimeout(reencuadrar, 320); });
if (window.visualViewport) window.visualViewport.addEventListener('resize', reencuadrar);
try { new ResizeObserver(reencuadrar).observe(cont); } catch (e) { }
window.__zoom = () => ({ z: zoomH, x: panHx, y: panHy });
/* boton para volver al encuadre entero cuando hay zoom puesto */
function revisarVerTodo() {
  const b = document.getElementById('vertodo');
  if (b) b.classList.toggle('on', zoomH > 1.02);
}
try {
  document.getElementById('vertodo').addEventListener('click', () => { zoomH = 1; panHx = 0; panHy = 0; reencuadrar(); revisarVerTodo(); });
} catch (e) { }
window.__camMC = () => ({ p: camMC.position.toArray().map(v=>+v.toFixed(2)), h: cont.clientHeight, w: cont.clientWidth, fov: camMC.fov });
window.__mcInfo = () => escenaMC.children.map(c => { const b = new THREE.Box3().setFromObject(c); const sz = b.getSize(new THREE.Vector3()).toArray().map(v=>+v.toFixed(2)); return {t:c.type, hijos:c.children?c.children.length:0, tam:sz}; });
window.__dbgPiel = () => { const f=(FOTO.gente&&FOTO.gente[0]&&FOTO.gente[0].base)||FOTO.base; if(!f) return 'sin figura'; const u=pielDesdeFoto(aCanvas((FOTO.gente&&FOTO.gente[0]&&FOTO.gente[0].base)||FOTO.base)||FOTO.img); const im=new Image(); const cv=document.createElement('canvas'); cv.width=640; cv.height=640; const cx=cv.getContext('2d'); cx.imageSmoothingEnabled=false; return new Promise(r=>{ im.onload=()=>{ cx.drawImage(im,0,0,640,640); r(cv.toDataURL('image/png')); }; im.onerror=()=>r('error'); im.src=u; }); };

/* arrastrar para girar, dos dedos para acercar y mover */
const cv0 = () => ren.domElement;
/* se gira el panel donde empezo el dedo: arriba el humano, abajo el de Minecraft */
let giroEnMC = false;
const dedos = new Map();
let pinza = null, panUlt = null, ultimoToque = 0, toqueIni = null;
const distDedos = () => { const a = [...dedos.values()]; return a.length < 2 ? 1 : (Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1); };
const medioDedos = () => { const a = [...dedos.values()]; return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }; };
cont.addEventListener('pointerdown', e => {
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const r = cont.getBoundingClientRect();
  const enHumano = esHorizontal() ? (e.clientX - r.left) <= r.width / 2 : (e.clientY - r.top) <= r.height / 2;
  if (dedos.size >= 2) { girando = false; panUlt = null; if (!pinza) pinza = { d: distDedos(), z: zoomH, m: medioDedos() }; return; }
  girando = true; ultimoX = e.clientX; giroEnMC = !enHumano;
  panUlt = { x: e.clientX, y: e.clientY };
  toqueIni = { x: e.clientX, y: e.clientY, t: performance.now() };
});
/* dos toques seguidos sin arrastrar: vuelve al encuadre entero */
const soltarDedo = e => {
  dedos.delete(e.pointerId);
  if (dedos.size < 2) pinza = null;
  if (!dedos.size) { girando = false; panUlt = null; }
  if (toqueIni && Math.hypot(e.clientX - toqueIni.x, e.clientY - toqueIni.y) < 12 && performance.now() - toqueIni.t < 300) {
    if (performance.now() - ultimoToque < 400) { zoomH = 1; panHx = 0; panHy = 0; reencuadrar(); ultimoToque = 0; }
    else ultimoToque = performance.now();
  }
  toqueIni = null;
};
cont.addEventListener('pointerup', soltarDedo);
cont.addEventListener('pointercancel', soltarDedo);
cont.addEventListener('pointermove', e => {
  if (dedos.has(e.pointerId)) dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const r = cont.getBoundingClientRect();
  if (dedos.size >= 2 && pinza) {
    const d = distDedos(), m = medioDedos();
    const antes = zoomH;
    zoomH = Math.max(1, Math.min(6, pinza.z * (d / pinza.d)));
    if (!giroEnMC) {
      panHx -= (m.x - pinza.m.x) / Math.max(1, r.width);
      panHy += (m.y - pinza.m.y) / Math.max(1, r.height / 2);
      if (zoomH !== antes) panHx = Math.max(-1.5, Math.min(1.5, panHx));
      panHy = Math.max(-1.5, Math.min(1.5, panHy));
      reencuadrar();
    }
    pinza.m = m;   /* la distancia de partida NO se toca: es la que fija el zoom */
    return;
  }
  if (!girando) return;
  /* con zoom puesto, un dedo mueve la vista para poder apuntar a una mano;
     sin zoom, un dedo gira la figura como antes */
  if (!giroEnMC && zoomH > 1.02 && panUlt) {
    panHx -= (e.clientX - panUlt.x) / Math.max(1, r.width);
    panHy += (e.clientY - panUlt.y) / Math.max(1, r.height / 2);
    panHx = Math.max(-1.5, Math.min(1.5, panHx)); panHy = Math.max(-1.5, Math.min(1.5, panHy));
    panUlt = { x: e.clientX, y: e.clientY };
    reencuadrar();
    return;
  }
  const d = (e.clientX - ultimoX) * 0.01; ultimoX = e.clientX;
  if (giroEnMC) { giroMC += d; if (moldeMC) moldeMC.rotation.y = giroMC; }
  else { giroY += d; if (molde) molde.rotation.y = giroY; }
});

/* ---------- una foto entra, todo lo demas lo hace la app ---------- */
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
function quitarFondoDentroDeCapsula(base, cap, paso, total) {
  const W = base.width, H = base.height, d = base.data, N = W*H;
  paso = paso || 8; total = total || 46;
  const visto = new Uint8Array(N), enCola = new Uint8Array(N), cola = new Int32Array(N);
  const sr = new Uint8Array(N), sg = new Uint8Array(N), sb = new Uint8Array(N);
  let n = 0;
  const mete = (i, r, g, b) => { if (enCola[i] || d[i*4+3] === 0) return; enCola[i] = 1; cola[n++] = i; sr[i]=r; sg[i]=g; sb[i]=b; };
  for (let i = 0; i < N; i++) {
    if (d[i*4+3] === 0) continue;
    const x = i % W, y = (i - x) / W;
    let borde = false;
    if (x > 0 && cap.data[(i-1)*4+3] < 128) borde = true;
    else if (x < W-1 && cap.data[(i+1)*4+3] < 128) borde = true;
    else if (y > 0 && cap.data[(i-W)*4+3] < 128) borde = true;
    else if (y < H-1 && cap.data[(i+W)*4+3] < 128) borde = true;
    if (borde) mete(i, d[i*4], d[i*4+1], d[i*4+2]);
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

/* la capsula del cuerpo: una banda gruesa sobre los huesos que el detector si
   encontro. Sirve cuando el color no separa (un personaje verde sobre pasto
   verde): lo que queda fuera de la capsula no es el personaje. */
function capsulaDePose(pts, W0, H0, caja, ancho, alto) {
  const cv = document.createElement('canvas'); cv.width = ancho; cv.height = alto;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const sx = ancho / Math.max(1, caja.x1 - caja.x0 + 1), sy = alto / Math.max(1, caja.y1 - caja.y0 + 1);
  const P = i => pts[i] ? { x: (pts[i].x * W0 - caja.x0) * sx, y: (pts[i].y * H0 - caja.y0) * sy } : null;
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const hI = P(11), hD = P(12);
  let hombros = (hI && hD) ? d2(hI, hD) : ancho * 0.45;
  if (!(hombros > 4)) hombros = ancho * 0.45;
  const tronco = Math.max(5, hombros * 0.66), fino = Math.max(4, hombros * 0.46);
  const seg = (a, b, w) => { if (!a || !b) return; g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); };
  seg(P(11), P(12), tronco);
  seg(P(11), P(23), tronco); seg(P(12), P(24), tronco); seg(P(23), P(24), tronco);
  seg(P(11), P(13), fino); seg(P(13), P(15), fino); seg(P(12), P(14), fino); seg(P(14), P(16), fino);
  seg(P(23), P(25), fino); seg(P(25), P(27), fino); seg(P(24), P(26), fino); seg(P(26), P(28), fino);
  seg(P(27), P(31), fino); seg(P(28), P(32), fino);
  const nariz = P(0);
  if (nariz) { g.beginPath(); g.arc(nariz.x, nariz.y, Math.max(6, hombros * 0.66), 0, Math.PI * 2); g.fill(); }
  return g.getImageData(0, 0, ancho, alto);
}

function figuraPorPose(img, pts) {
  const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (const p of pts) {
    if (!p) continue;
    const x = p.x * W, y = p.y * H;
    if (!isFinite(x) || !isFinite(y)) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (!(x1 > x0) || !(y1 > y0)) return null;
  const ancho = x1 - x0, alto = y1 - y0;
  if (alto / Math.max(1, ancho) < 0.9) return null;
  const mx = ancho * 0.16, my = alto * 0.07;
  const caja = { x0: Math.max(0, Math.round(x0 - mx)), y0: Math.max(0, Math.round(y0 - my)),
                 x1: Math.min(W - 1, Math.round(x1 + mx)), y1: Math.min(H - 1, Math.round(y1 + my)) };
  const b = recortarCaja(img, caja, 1);
  const cap = capsulaDePose(pts, W, H, caja, b.width, b.height);
  /* por encima de la cabeza no hay personaje: lo que este ahi es un bloque del
     escenario (el TNT de la captura) o cielo */
  const sy2 = b.height / Math.max(1, caja.y1 - caja.y0 + 1);
  const sx2 = b.width / Math.max(1, caja.x1 - caja.x0 + 1);
  const cab = [0, 7, 8].map(i => pts[i]).filter(Boolean);
  if (cab.length) {
    const yCabeza = Math.min(...cab.map(p => (p.y * H - caja.y0) * sy2));
    const xCabeza = cab.reduce((a, p) => a + (p.x * W - caja.x0) * sx2, 0) / cab.length;
    const hI = pts[11], hD = pts[12];
    let hombros = 0;
    if (hI && hD) hombros = Math.hypot((hI.x - hD.x) * W * sx2, (hI.y - hD.y) * H * sy2);
    const corte = Math.max(0, yCabeza - hombros * 0.5);
    for (let y = 0; y < Math.min(b.height, Math.round(corte)); y++)
      for (let x = 0; x < b.width; x++) { const i = (y * b.width + x) * 4; b.data[i+3] = 0; cap.data[i+3] = 0; }
    void xCabeza;
  }
  for (let i = 0; i < b.data.length; i += 4) if (cap.data[i+3] < 128) b.data[i+3] = 0;
  quitarFondoDentroDeCapsula(b, cap, 8, 46);
  limpiarMascara(b);
  const c = cajaDeSilueta(b);
  if (!c) return null;
  if (c.cobertura <= 0.02 || c.cobertura > 0.9) return null;
  const asp = (c.y1 - c.y0) / Math.max(1, c.x1 - c.x0);
  if (asp < 1.0 || asp > 5.5) return null;
  return recortarACaja(b, c);
}

async function procesar(img) {
  const previa = document.getElementById('previa');
  document.getElementById('mini').style.display = 'none';
  previa.src = img.src; previa.style.display = 'block';
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const lienzo = lienzoDeFoto(img);
  let r = null, sinPoseValida = false;
  if (!detector) {
    log('sin detector: molde por caja');
  } else {
    log('buscando articulaciones');
    try {
      r = detector.detect(lienzo);
    } catch (e) {
      /* si el detector se cae tambien se sigue: el personaje se arma con la silueta */
      log('el detector fallo: ' + (e && e.message ? e.message : e));
      r = null;
    }
    /* puntos degenerados (columna, colineales, fuera de cuadro): no se usan */
    const cand = (r && r.landmarks && r.landmarks[0]) || [];
    if (cand.length && !puntosValidos(cand)) {
      log('articulaciones invalidas: no se usan');
      r = null; sinPoseValida = true;
    }
  }
  /* la mascara de la pose aborta en esta version, asi que el fondo lo saca el
     segmentador: son dos modelos del mismo paquete */
  let mascara = null;
  try {
    if (!segmentador) segmentador = await crearSegmentador();
    if (!segmentador) throw new Error('no hay segmentador');
    const seg = segmentador.segment(lienzo);
    mascara = (seg.confidenceMasks && seg.confidenceMasks[0]) || null;
    if (seg.categoryMask && seg.categoryMask.close) seg.categoryMask.close();
  } catch (e) {
    log('el segmentador fallo: ' + (e && e.message ? e.message : e));
  }
  let pts = (r && r.landmarks && r.landmarks[0]) || [];
  FOTO.img = img;
  FOTO.gente = null;
  /* varias personas en la misma foto: si el fondo se puede sacar y quedan
     figuras de pie separadas, cada una va con su molde y sus articulaciones */
  let gente = null;
  if (q.get('una') !== '1') { try { gente = personasEn(img, r, lienzo); } catch (e) { gente = null; } }
  if (gente && gente.length > 1) {
    FOTO.gente = gente; FOTO.modo = 'varias'; FOTO.mascara = null;
    FOTO.base = gente[0].base; FOTO.pts = gente[0].pts;
    const mini = document.getElementById('mini'), mg = mini.getContext('2d');
    mini.width = 84; mini.height = Math.max(60, Math.round(84 * img.height / img.width));
    mg.drawImage(img, 0, 0, mini.width, mini.height);
    mg.strokeStyle = '#00e676'; mg.lineWidth = 1;
    for (const g of gente) {
      mg.beginPath();
      mg.moveTo(g.caja.x*mini.width, g.caja.y*mini.height);
      mg.lineTo(g.caja.x2*mini.width, g.caja.y*mini.height);
      mg.lineTo(g.caja.x2*mini.width, g.caja.y2*mini.height);
      mg.lineTo(g.caja.x*mini.width, g.caja.y2*mini.height);
      mg.closePath(); mg.stroke();
    }
    if (!baseSirve(FOTO.base)) rescatarBase(img);
    log('separando las piezas');
    const npv = construirMolde(); encuadrar();
    document.getElementById('previa').style.display = 'none';
    document.getElementById('mini').style.display = 'block';
    log('listo: ' + gente.length + ' personas · ' + ARTICULACIONES + ' articulaciones · ' + npv + ' piezas · ' + modoVol);
    return;
  }
  /* si la foto no es una sola persona de cuerpo entero, se dice y no se dibuja nada.
     Con articulaciones invalidas no se rechaza: se arma el molde por caja. */
  const motivo = (sinPoseValida || !r) ? null : motivoFotoNoSirve(r);
  if (motivo) {
    vaciarEscenas();
    FOTO.base = null; FOTO.pts = null; FOTO.modo = null;
    document.getElementById('previa').style.display = 'none';
    document.getElementById('mini').style.display = 'none';
    avisar(motivo);
    return;
  }
  log('quitando el fondo');
  if (pts.length) {
    FOTO.pts = pts; FOTO.mascara = mascara; FOTO.modo = 'pose';
    FOTO.base = recortar(img, FOTO.mascara);
    if (!FOTO.mascara) quitarFondoPorColor(FOTO.base);
    /* si el segmentador no encontro a nadie, el recorte queda vacio y el molde
       sale en negro: la caja se toma de las articulaciones */
    const cb = cajaDeSilueta(FOTO.base);
    if (!cb || cb.cobertura < 0.01) {
      const alt = figuraPorPose(img, pts);
      if (alt) { FOTO.base = alt; log('recorte por articulaciones'); }
      else {
        /* ni la mascara ni la capsula dieron cuerpo: se usa la foto tal cual
           dentro de la caja de las articulaciones. Con fondo, pero con cuerpo. */
        const alt2 = fotoEnCajaDePose(img, pts);
        if (alt2) { FOTO.base = alt2; FOTO.modo = 'pose-sin-fondo'; FOTO.aviso = 'sin quitar el fondo'; log('sin quitar el fondo: la foto entera'); }
        else { const alt3 = recortar(img, null); FOTO.base = alt3; FOTO.modo = 'pose-sin-fondo'; FOTO.aviso = 'sin quitar el fondo'; log('sin quitar el fondo: la foto entera'); }
      }
    }
  } else {
    /* sin articulaciones (figuras de bloques, dibujos, estatuas): se recorta
       la silueta y el personaje se parte por proporciones */
    log('sin articulaciones: recortando la silueta');
    /* dos cortes posibles: la mascara del segmentador y el fondo por color.
       gana la silueta mas completa que tenga forma de personaje de pie */
    /* tres vias, en orden: mascara del segmentador, fondo por borde, y la zona
       con mas detalle de la imagen (para capturas de pantalla con marco) */
    const vale = ({ b, c }) => {
      if (!c || c.cobertura <= 0.02 || c.cobertura > 0.85) return false;
      const asp = (c.y1 - c.y0) / Math.max(1, c.x1 - c.x0);
      if (asp < 1.05 || asp > 4.5) return false;
      /* relleno de la caja: una figura de pie ocupa una parte de su rectangulo,
         no todo. Si lo llena casi entero, el recorte se llevo escenario pegado
         y ese recorte no vale como molde */
      const relleno = (c.cobertura * b.width * b.height) /
                      Math.max(1, (c.x1 - c.x0 + 1) * (c.y1 - c.y0 + 1));
      return relleno >= 0.14 && relleno <= 0.82;
    };
    const prueba = [];
    if (mascara) {
      const b = recortar(img, mascara);
      prueba.push({ b, c: cajaDeSilueta(b), via: 'mascara' });
    }
    const b2 = recortar(img, null);
    quitarFondoPorBorde(b2);
    prueba.push({ b: b2, c: cajaDeSilueta(b2), via: 'borde' });
    const b5 = recortar(img, null);
    quitarFondoPorRegion(b5); limpiarMascara(b5);
    prueba.push({ b: b5, c: cajaDeSilueta(b5), via: 'region' });
    const b3 = recortar(img, null);
    /* la foto dentro de una captura: se recorta esa zona y se le quita el fondo
       adentro, asi el marco de la interfaz no entra en el molde */
    const escala = b3.width / img.width;
    for (const [caja, via] of [[cajaDeColor(b3), 'color'], [cajaDeContenido(b3), 'contenido']]) {
      if (!caja) continue;
      const rec = recortarCaja(img, caja, escala);
      /* adentro del recorte se prueban otra vez la mascara y el fondo por
         colores, ahora con la figura grande */
      let m2 = null;
      try { m2 = mascaraEn(rec); } catch (e) { m2 = null; }
      if (m2) {
        const bm = conMascara(rec, m2);
        prueba.push({ b: bm, c: cajaDeSilueta(bm), via: via });
      }
      const rc = recortarACaja(rec, { x0:0, y0:0, x1:rec.width-1, y1:rec.height-1 });
      quitarFondoPorColores(rc, 4);
      prueba.push({ b: rc, c: cajaDeSilueta(rc), via: via });
      prueba.push({ b: rc, c: caja, via: via + '-caja' });
    }
    /* en una captura de pantalla (ancha) primero se busca la foto que hay
       adentro; en una foto normal, primero el recorte directo */
    const captura = b3.width / b3.height >= 1.7;
    const peso = captura ? { region: 0, color: 1, contenido: 2, mascara: 3, borde: 4 }
                         : { region: 0, mascara: 1, borde: 2, color: 3, contenido: 4 };
    prueba.sort((a, b) => {
      const pa = peso[a.via.split('-')[0]] || 0, pb = peso[b.via.split('-')[0]] || 0;
      if (pa !== pb) return pa - pb;
      return (b.c ? b.c.cobertura : 0) - (a.c ? a.c.cobertura : 0);
    });
    let elegida = prueba.find(vale);
    if (!elegida) elegida = prueba.find(x => x.c && x.c.cobertura > 0.02 && x.c.cobertura < 0.995);
    if (!elegida) {
      /* ultima red: la foto entera sin quitar el fondo, con el molde por caja */
      const b9 = recortar(img, null);
      const c9 = cajaDeSilueta(b9) || { x0: 0, y0: 0, x1: b9.width - 1, y1: b9.height - 1, cobertura: 0.5 };
      elegida = { b: b9, c: c9, via: 'foto entera' };
      FOTO.aviso = 'sin quitar el fondo';
      log('sin silueta: molde por caja sobre la foto entera');
    } else {
      log('silueta por ' + elegida.via);
    }
    FOTO.base = elegida.b;
    FOTO.mascara = null;
    FOTO.modo = 'silueta';
    pts = puntosPorProporcion(FOTO.base, elegida.c);
    FOTO.pts = pts;
  }
  const mini = document.getElementById('mini'), mg = mini.getContext('2d');
  mini.width = 84; mini.height = Math.max(60, Math.round(84 * img.height / img.width));
  mg.drawImage(img, 0, 0, mini.width, mini.height);
  mg.strokeStyle = '#00e676'; mg.lineWidth = 1;
  for (const [a,b] of E) { if (!pts[a] || !pts[b]) continue;
    mg.beginPath(); mg.moveTo(pts[a].x*mini.width, pts[a].y*mini.height); mg.lineTo(pts[b].x*mini.width, pts[b].y*mini.height); mg.stroke(); }
  mg.fillStyle = '#ffea00';
  for (const p of pts) { mg.beginPath(); mg.arc(p.x*mini.width, p.y*mini.height, 1.3, 0, Math.PI*2); mg.fill(); }
  if (!rescatarBase(img)) {
    avisar('no pude sacar el cuerpo de esta foto: elegi otra');
    return;
  }
  log('separando las piezas');
  const np = construirMolde();
  encuadrar();
  document.getElementById('previa').style.display = 'none';
  document.getElementById('mini').style.display = 'block';
  /* el detector devuelve 33 puntos de referencia, pero las articulaciones que
     se pueden mover son las de la lista de huesos: se dice eso, que es lo que
     uno ve en pantalla */
  /* el estado dice por donde salio el molde, sin llamar «listo» a un cuerpo
     que se armo sin pose o sin quitar el fondo */
  const como = FOTO.aviso ? FOTO.aviso : (FOTO.modo === 'pose' ? 'con pose' : 'sin pose, molde por caja');
  log((FOTO.aviso ? 'molde por caja: ' : 'listo: ') + como + ' · ' + ARTICULACIONES + ' articulaciones · ' + np + ' piezas · ' + modoVol);
}

/* ---------- volver: siempre arriba a la izquierda ---------- */
function volver() {
  /* si el generador va dentro del juego, se le avisa al juego y se cierra el
     panel: no se navega a ninguna otra direccion */
  if (window.parent && window.parent !== window) {
    try { window.parent.postMessage({ tipo: 'mundo-cubos:volver' }, '*'); } catch (e) {}
    return;
  }
  if (history.length > 1) { history.back(); return; }
  location.href = 'index.html';
}
document.getElementById('volver').addEventListener('click', volver);
if (window.parent && window.parent !== window) document.body.classList.add('embebido');

/* ---------- botones ---------- */
document.querySelectorAll('#modosVol button').forEach(b => b.classList.toggle('on', b.dataset.v === modoVol));
document.querySelectorAll('#modosVol button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#modosVol button').forEach(x => x.classList.remove('on'));
  b.classList.add('on'); modoVol = b.dataset.v;
  if (!FOTO.img) return;
  const np = construirMolde(); encuadrar(); log('volumen: ' + modoVol + ' · ' + np + ' piezas');
}));
document.getElementById('file').addEventListener('change', async e => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const url = URL.createObjectURL(f);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const previa = document.getElementById('previa');
  previa.src = url; previa.style.display = 'block';
  decir('foto cargada, armando el molde...');
  procesar(img);
});

/* ---------- arranque ---------- */
async function crearDetector(conMascara) {
  if (!Vision) return null;
  let base;
  try { base = await FilesetResolver.forVisionTasks(origenVision === 'cdn' ? CDN + '/wasm' : './pruebas/mp/wasm'); }
  catch (e) { base = await FilesetResolver.forVisionTasks('./pruebas/mp/wasm'); }
  const modelo = (origenVision === 'cdn') ? MODELO_URL : './pruebas/mp/pose_landmarker_full.task';
  const opciones = { baseOptions: { modelAssetPath: modelo, delegate: 'CPU' }, runningMode: 'IMAGE', numPoses: 6 };
  return PoseLandmarker.createFromOptions(base, opciones);
}
let segmentador = null;
async function crearSegmentador() {
  if (!Vision) return null;
  let base;
  try { base = await FilesetResolver.forVisionTasks(origenVision === 'cdn' ? CDN + '/wasm' : './pruebas/mp/wasm'); }
  catch (e) { base = await FilesetResolver.forVisionTasks('./pruebas/mp/wasm'); }
  return ImageSegmenter.createFromOptions(base, {
    baseOptions: { modelAssetPath: SEG_URL, delegate: 'CPU' },
    runningMode: 'IMAGE', outputCategoryMask: false, outputConfidenceMasks: true });
}

(async () => {
  decir('cargando el detector...');
  try { detector = await crearDetector(); } catch (e) { detector = null; }
  if (detector) decir('listo. Elegi una foto');
  else decir('sin detector: se recorta la silueta de la foto');
  window.__app = { procesar, FOTO, construirMolde, encuadrar, cam, cont, get detector() { return detector; }, get segmentador() { return segmentador; }, get molde() { return molde; }, girar: a => { giroY = a; },
    dbg: { cajaDeSilueta, puntosPorProporcion, mapaDePiezas, recortar, quitarFondoPorColor,
      cajaDeContenido, cajaDeColor, recortarACaja, recortarCaja, mascaraEn, conMascara, quitarFondoPorBorde, quitarFondoPorColores, mayorZona,
      quitarFondoPorRegion, zonasOpacas, personasEn, puntosValidos, hayCuerpo, baseSirve, fotoEnCajaDePose, partirCaja, valeFigura, perfilDeCaja, personasPorEsqueleto, cajaDeEsqueleto, figuraPorPose, capsulaDePose, quitarFondoDentroDeCapsula, recortarCaja, recortarACaja, cajaDeSilueta, quitarFondoPorColores, limpiarMascara,
      volcar: (d) => { const c = document.createElement('canvas'); c.width = d.width; c.height = d.height;
        c.getContext('2d').putImageData(d, 0, 0); return c.toDataURL('image/png'); } } };
  const f = q.get('foto');
  if (f) {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = f; });
    await procesar(img);
  }
})().catch(e => {
  /* si algo falla, que se vea en la barra en vez de quedarse en «buscando» */
  log('fallo: ' + (e && e.message ? e.message : e));
  document.getElementById('previa').style.display = 'none';
});

/* ============ usar este personaje: lo deja en HECHOS CON PIEL ============
   El juego guarda sus personajes en el telefono (localStorage, misma pagina y
   mismo origen): mc_pieles = {id:{nombre, piel}} y mc_pieles_mini = {id:mini}.
   personaje.js los mete en la lista al arrancar y la seccion de personajes los
   pinta en HECHOS CON PIEL, asi que basta con escribir ahi. La piel va en el
   mapa clasico de 64x64: la cara de la foto al cuadro de la cara y la ropa
   tomada de la propia foto. */
const CLAVE_PIELES = 'mc_pieles', CLAVE_MINI = 'mc_pieles_mini';
function leerClave(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
function escribirClave(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } }
function idLibre(nombre, ocupados) {
  const base = String(nombre || 'personaje').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'personaje';
  let k = base, n = 2;
  while (ocupados[k]) { k = base + '-' + n; n++; }
  return k;
}
/* la figura viene como pixeles (ImageData); para dibujarla hay que pasarla a canvas */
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
  const pelo = medio(0.25, 0.0, 0.75, 0.06);
  const ropa = medio(0.3, 0.3, 0.7, 0.45);
  const piernas = medio(0.3, 0.62, 0.7, 0.9);
  const calzado = medio(0.3, 0.96, 0.7, 1.0);
  let mangas = medio(0.0, 0.3, 0.14, 0.5);
  if (mangas === '#808080') mangas = ropa;
  /* cabeza */
  rect(8,0,8,8,pelo); rect(16,0,8,8,pelo); rect(0,8,8,8,pelo); rect(16,8,8,8,pelo); rect(24,8,8,8,pelo);
  trozo(0.28, 0.0, 0.72, 0.14, 8, 8, 8, 8);
  /* cuerpo */
  rect(20,16,8,4,ropa); rect(16,20,4,12,ropa); rect(28,20,4,12,ropa);
  trozo(0.28, 0.18, 0.72, 0.5, 20, 20, 8, 12);
  trozo(0.28, 0.18, 0.72, 0.5, 32, 20, 8, 12);
  /* brazos: el borde izquierdo de la foto es el brazo derecho del personaje */
  trozo(0.0, 0.18, 0.14, 0.5, 44, 20, 4, 12);
  trozo(0.86, 0.18, 1.0, 0.5, 36, 52, 4, 12);
  rect(44,16,4,4,mangas); rect(36,48,4,4,mangas);
  rect(40,20,4,12,mangas); rect(48,20,4,12,mangas); rect(52,20,4,12,mangas);
  rect(32,52,4,12,mangas); rect(40,52,4,12,mangas); rect(44,52,4,12,mangas);
  /* piernas y calzado */
  trozo(0.28, 0.5, 0.5, 0.98, 4, 20, 4, 12);
  trozo(0.5, 0.5, 0.72, 0.98, 20, 52, 4, 12);
  rect(4,16,4,4,piernas); rect(20,48,4,4,piernas);
  rect(0,20,4,12,piernas); rect(8,20,4,12,piernas); rect(12,20,4,12,piernas);
  rect(16,52,4,12,piernas); rect(24,52,4,12,piernas); rect(28,52,4,12,piernas);
  rect(4,29,4,3,calzado); rect(0,29,4,3,calzado); rect(8,29,4,3,calzado); rect(12,29,4,3,calzado);
  rect(20,61,4,3,calzado); rect(16,61,4,3,calzado); rect(24,61,4,3,calzado); rect(28,61,4,3,calzado);
  /* la piel va siempre opaca: un hueco transparente deja brazos y piernas con agujeros */
  try { const id = x.getImageData(0,0,64,64), px = id.data;
    for (let q2 = 3; q2 < px.length; q2 += 4) px[q2] = 255; x.putImageData(id,0,0); } catch (e) {}
  return c.toDataURL('image/png');
}
function miniDesdeFigura(base) {
  base = aCanvas(base);
  if (!base) return null;
  const c = document.createElement('canvas'); c.width = 48; c.height = 48;
  const x = c.getContext('2d');
  const esc = Math.min(48 / base.width, 48 / base.height);
  const w = Math.max(1, Math.round(base.width * esc)), h = Math.max(1, Math.round(base.height * esc));
  try { x.drawImage(base, Math.round((48-w)/2), Math.round((48-h)/2), w, h); } catch (e) {}
  return c.toDataURL('image/png');
}
let figurasParaGuardar = null;
function figurasAhora() {
  if (FOTO.gente && FOTO.gente.length) return FOTO.gente.map(g => g && g.base).filter(Boolean);
  return FOTO.base ? [FOTO.base] : [];
}
function abrirCarta() {
  const figs = figurasAhora();
  if (!figs.length) { log('primero elegí una foto'); return; }
  figurasParaGuardar = figs;
  const ya = Object.keys(leerClave(CLAVE_PIELES)).length;
  document.getElementById('cartaNota').textContent = figs.length > 1
    ? ('Se guardan ' + figs.length + ' personajes, uno por cada persona de la foto.')
    : 'Queda en HECHOS CON PIEL, con su nombre.';
  const campo = document.getElementById('cartaNombre');
  campo.value = 'Personaje ' + (ya + 1);
  const si = document.getElementById('cartaSi');
  si.textContent = 'Guardar'; si.dataset.hecho = '';
  document.getElementById('carta').classList.add('on');
  setTimeout(() => { try { campo.focus(); campo.select(); } catch (e) {} }, 60);
}
function cerrarCarta() { document.getElementById('carta').classList.remove('on'); }
function guardarFiguras() {
  const figs = figurasParaGuardar || [];
  if (!figs.length) { cerrarCarta(); return; }
  const nombre = (document.getElementById('cartaNombre').value || '').trim() || 'Personaje';
  const g = leerClave(CLAVE_PIELES), mini = leerClave(CLAVE_MINI), hechos = [];
  figs.forEach((base, i) => {
    const nom = figs.length > 1 ? (nombre + ' ' + (i + 1)) : nombre;
    const id = idLibre(nom, g);
    g[id] = { nombre: nom, piel: pielDesdeFigura(base) };
    mini[id] = miniDesdeFigura(base);
    hechos.push(nom);
  });
  if (!escribirClave(CLAVE_PIELES, g)) {
    document.getElementById('cartaNota').textContent = 'No se pudo guardar en el teléfono.';
    return;
  }
  escribirClave(CLAVE_MINI, mini);
  try { window.__MINI_C = window.__MINI_C || {}; for (const k in mini) window.__MINI_C[k] = mini[k]; } catch (e) {}
  document.getElementById('cartaNota').textContent = 'Guardado: ' + hechos.join(', ') + '. Ya sale en HECHOS CON PIEL.';
  const si = document.getElementById('cartaSi');
  si.textContent = 'Volver al juego'; si.dataset.hecho = '1';
  log('guardado: ' + hechos.join(', '));
}
document.getElementById('usar').addEventListener('click', abrirCarta);
document.getElementById('cartaNo').addEventListener('click', cerrarCarta);
document.getElementById('cartaSi').addEventListener('click', () => {
  const si = document.getElementById('cartaSi');
  if (si.dataset.hecho === '1') { volver(); return; }
  guardarFiguras();
});
document.getElementById('cartaNombre').addEventListener('keydown', e => { if (e.key === 'Enter') guardarFiguras(); });
</script>

<script>
/* ---------- articulaciones que se arrastran con el dedo (panel HUMANO) ----------
   Son los 16 huesos con los que el juego arma a sus personajes (avatares-codigo.js:
   Hips, Spine, Neck, Head, LeftArm, LeftForeArm, LeftHand, RightArm, RightForeArm,
   RightHand, LeftUpLeg, LeftLeg, LeftFoot, RightUpLeg, RightLeg, RightFoot), en ese
   orden y con esa jerarquia, para que el personaje que sale de la foto entre al
   juego con el mismo esqueleto que los demas. */
(function () {
  const HUESOS = [
    /* torso y cabeza */
    { n: 'Hips',          g: 'torso',  refs: [[23, 0.5], [24, 0.5]] },
    { n: 'Spine',         g: 'torso',  refs: [[11, 0.15], [12, 0.15], [23, 0.35], [24, 0.35]] },
    { n: 'Chest',         g: 'torso',  refs: [[11, 0.30], [12, 0.30], [23, 0.20], [24, 0.20]] },
    { n: 'Neck',          g: 'torso',  refs: [[11, 0.5], [12, 0.5]] },
    /* Head va al centro de la cabeza, no a la nariz: se toma el medio de los
       ojos y se sube un poco hacia arriba, medido con la distancia al cuello */
    { n: 'Head',          g: 'torso',  refs: [[2, 0.59], [5, 0.59], [11, -0.09], [12, -0.09]], mueve: [0, 2, 5, 7, 8] },
    /* brazo izquierdo */
    { n: 'LeftShoulder',  g: 'brazo',  refs: [[11, 0.7], [12, 0.3]] },
    { n: 'LeftArm',       g: 'brazo',  refs: [[11, 1]] },
    { n: 'LeftForeArm',   g: 'brazo',  refs: [[13, 1]] },
    { n: 'LeftHand',      g: 'brazo',  refs: [[15, 1]] },
    { n: 'LeftFingers',   g: 'brazo',  refs: [[17, 0.5], [19, 0.5]] },
    /* brazo derecho */
    { n: 'RightShoulder', g: 'brazo',  refs: [[12, 0.7], [11, 0.3]] },
    { n: 'RightArm',      g: 'brazo',  refs: [[12, 1]] },
    { n: 'RightForeArm',  g: 'brazo',  refs: [[14, 1]] },
    { n: 'RightHand',     g: 'brazo',  refs: [[16, 1]] },
    { n: 'RightFingers',  g: 'brazo',  refs: [[18, 0.5], [20, 0.5]] },
    /* pierna izquierda */
    { n: 'LeftUpLeg',     g: 'pierna', refs: [[23, 1]] },
    { n: 'LeftLeg',       g: 'pierna', refs: [[25, 1]] },
    { n: 'LeftFoot',      g: 'pierna', refs: [[27, 1]] },
    { n: 'LeftToe',       g: 'pierna', refs: [[31, 1]] },
    /* pierna derecha */
    { n: 'RightUpLeg',    g: 'pierna', refs: [[24, 1]] },
    { n: 'RightLeg',      g: 'pierna', refs: [[26, 1]] },
    { n: 'RightFoot',     g: 'pierna', refs: [[28, 1]] },
    { n: 'RightToe',      g: 'pierna', refs: [[32, 1]] }
  ];
  /* un color por grupo: torso y cabeza, brazos, piernas */
  const COLOR = { torso: '#ffb300', brazo: '#29b6f6', pierna: '#c06bff' };
  let capa = null, puntos = [], activo = null, arrastrando = false, etiqueta = null, altoVisto = 0;

  function crear() {
    const vista = document.getElementById('vista');
    if (!vista || capa) return;
    capa = document.createElement('div');
    capa.id = 'puntos';
    capa.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:50%;z-index:6;pointer-events:none';
    vista.appendChild(capa);
    etiqueta = document.createElement('div');
    etiqueta.style.cssText = 'position:absolute;transform:translate(-50%,-150%);padding:3px 9px;border-radius:9px;' +
      'background:rgba(6,18,26,.94);border:1px solid rgba(255,255,255,.4);color:#eafff5;font:600 13px/1.2 system-ui,sans-serif;' +
      'white-space:nowrap;pointer-events:none;display:none;z-index:8';
    /* la etiqueta va adentro de la capa de puntos: ahi los porcentajes son los
       del panel, los mismos que los del punto */
    capa.appendChild(etiqueta);
    HUESOS.forEach(h => {
      const d = document.createElement('div');
      /* el area que se toca es grande para poder agarrarla con el dedo; el aro
         que se ve es chico y sin relleno, asi la figura se ve por dentro */
      d.style.cssText = 'position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;' +
        'background:transparent;pointer-events:auto;touch-action:none;cursor:grab;display:flex;align-items:center;justify-content:center';
      const aro = document.createElement('span');
      /* las articulaciones que ya existen en el juego se ven mas grandes que las
         nuevas (clavicula, dedos, punta del pie), asi no se confunden entre ellas */
      const principal = ['Chest', 'LeftShoulder', 'RightShoulder', 'LeftFingers', 'RightFingers', 'LeftToe', 'RightToe'].indexOf(h.n) < 0;
      aro.dataset.principal = principal ? '1' : '0';
      aro.style.cssText = 'display:block;width:' + (principal ? 12 : 8) + 'px;height:' + (principal ? 12 : 8) + 'px;border-radius:50%;' +
        'background:transparent;border:' + (principal ? 2 : 1.5) + 'px solid ' + COLOR[h.g] + ';box-shadow:0 0 0 1px rgba(0,0,0,.8)' +
        (principal ? '' : ';opacity:.9');
      d.appendChild(aro);
      d.dataset.n = h.n;
      d.addEventListener('pointerdown', e => {
        e.stopPropagation(); e.preventDefault();
        arrastrando = true; activo = d;
        aro.style.background = COLOR[h.g] + '66';
        mostrarEtiqueta(d, h.n, h.g);
        try { d.setPointerCapture(e.pointerId); } catch (err) { }
      });
      d.addEventListener('pointerup', e => {
        e.stopPropagation();
        if (!arrastrando) return;
        arrastrando = false; activo = null;
        aro.style.background = 'transparent';
        soltar(d);
      });
      d.addEventListener('pointercancel', () => { arrastrando = false; activo = null; aro.style.background = 'transparent'; });
      capa.appendChild(d);
      puntos.push({ d, aro, h });
    });
  }

  let relojEtiqueta = 0;
  function mostrarEtiqueta(d, texto, grupo) {
    if (!etiqueta) return;
    etiqueta.textContent = texto;
    etiqueta.style.color = COLOR[grupo] || '#eafff5';
    etiqueta.style.borderColor = (COLOR[grupo] || '#eafff5') + '99';
    etiqueta.style.left = d.style.left; etiqueta.style.top = d.style.top;
    etiqueta.style.display = 'block';
    clearTimeout(relojEtiqueta);
    relojEtiqueta = setTimeout(() => { etiqueta.style.display = 'none'; }, 1600);
  }

  function datos() {
    const app = window.__app; if (!app) return null;
    const molde = app.molde; if (!molde || !molde.children || !molde.children.length) return null;
    const g = molde.children[0];
    const base = app.FOTO.base; if (!base) return null;
    return { app, molde, g, W: base.width, H: base.height };
  }

  function puntosFoto(app) {
    const g0 = app.FOTO.gente && app.FOTO.gente[0];
    return (g0 && g0.pts) || app.FOTO.pts;
  }

  /* donde cae el hueso: el promedio de las articulaciones que lo forman */
  function dondeEsta(h, pts) {
    let x = 0, y = 0, w = 0;
    h.refs.forEach(r => { const p = pts[r[0]]; if (p) { x += p.x * r[1]; y += p.y * r[1]; w += r[1]; } });
    return w ? { x: x / w, y: y / w } : null;
  }

  function aPantalla(d, nx, ny) {
    const D = datos(); if (!D) return;
    const { g, W, H, app } = D;
    const s = g.scale.x, tx = g.position.x, ty = g.position.y;
    const wx = s * (W * (nx - 0.5)) + tx, wy = s * (H * (0.5 - ny)) + ty;
    const c = Math.cos(app.molde.rotation.y), sn = Math.sin(app.molde.rotation.y);
    const v = new THREE.Vector3(wx * c, wy, -wx * sn).project(app.cam);
    d.style.left = ((v.x * 0.5 + 0.5) * 100) + '%';
    d.style.top = ((1 - (v.y * 0.5 + 0.5)) * 100) + '%';
    d.style.display = (v.z < 1) ? 'flex' : 'none';
  }

  function pintarPuntos() {
    const D = datos(); if (!D) return;
    const pts = puntosFoto(D.app);
    if (!pts) return;
    /* el aro se achica cuando el panel es bajo (telefono horizontal) para que
       los 16 puntos no tapen el cuerpo */
    const alto = capa.getBoundingClientRect().height || 1;
    if (Math.abs(alto - altoVisto) > 4) {
      altoVisto = alto;
      const tam = Math.round(Math.max(8, Math.min(14, alto * 0.030)));
      const chi = Math.round(Math.max(6, Math.min(10, alto * 0.021)));
      puntos.forEach(p => { const t = p.aro.dataset.principal === '1' ? tam : chi; p.aro.style.width = t + 'px'; p.aro.style.height = t + 'px'; });
    }
    puntos.forEach(p => { const q = dondeEsta(p.h, pts); if (q) aPantalla(p.d, q.x, q.y); });
    if (activo && etiqueta && etiqueta.style.display === 'block') { etiqueta.style.left = activo.style.left; etiqueta.style.top = activo.style.top; }
  }

  function soltar(d) {
    const D = datos(); if (!D) return;
    const { app, g, W, H } = D;
    const h = puntos.find(p => p.d === d); if (!h) return;
    const pts = puntosFoto(app); if (!pts) return;
    const antes = dondeEsta(h.h, pts); if (!antes) return;
    const ndcX = ((parseFloat(d.style.left) / 100)) * 2 - 1;
    const ndcY = 1 - (parseFloat(d.style.top) / 100) * 2;
    const dist = app.cam.position.z;
    const halfH = Math.tan(app.cam.fov * Math.PI / 360) * dist;
    /* la camara puede estar corrida por el zoom: se mide desde donde mira */
    const wxr = app.cam.position.x + ndcX * halfH * app.cam.aspect;
    const wyr = app.cam.position.y + ndcY * halfH;
    const c = Math.cos(app.molde.rotation.y);
    const x = wxr * c;
    const s = g.scale.x, tx = g.position.x, ty = g.position.y;
    const nx = (x - tx) / (s * W) + 0.5;
    const ny = 0.5 - (wyr - ty) / (s * H);
    const dx = nx - antes.x, dy = ny - antes.y;
    /* se mueven las articulaciones que forman el hueso, todas con el mismo
       desplazamiento: Hips mueve las dos caderas, Neck los dos hombros, y
       Spine el centro del torso */
    const mover = h.h.mueve || h.h.refs.map(r => r[0]);
    mover.forEach(i => { const p = pts[i]; if (p) { p.x += dx; p.y += dy; } });
    try { app.construirMolde(); app.encuadrar(); } catch (e) { }
    pintarPuntos();
  }

  function bucle() {
    if (capa) {
      crear(); pintarPuntos();
      /* en horizontal la capa va sobre el panel de la izquierda, no arriba */
      const hor = window.innerWidth > window.innerHeight;
      const wq = hor ? '50%' : '100%', hq = hor ? '100%' : '50%';
      if (capa.style.width !== wq) { capa.style.width = wq; }
      if (capa.style.height !== hq) { capa.style.height = hq; }
    }
    requestAnimationFrame(bucle);
  }
  window.addEventListener('load', () => { crear(); bucle(); });
  setTimeout(() => { crear(); bucle(); }, 800);
})();
</script>

</body></html>
