/* Mundo Cubos - EMOTES (panel + emote en el personaje)
   ------------------------------------------------------------------
   Que hace, igual que el boton de EMOTES de Free Fire:
     - Tocar EMOTES del pad abre un panel con los emotes equipados.
     - Al elegir uno, el panel se cierra y el personaje hace el emote:
       se reproduce el clip de verdad sobre el esqueleto del jugador
       (window.MOVS, los mismos clips de mocap que ya trae el juego),
       sale un globo sobre la cabeza y queda la linea en el chat.
     - Se cancela de cuatro maneras: boton CANCELAR del panel, otro
       toque en EMOTES, moverte o disparar, y Escape.
     - En primera persona el juego esconde el personaje, asi que durante
       el emote se pasa a tercera persona y al terminar se vuelve.
     - No cuesta nada y no gasta nada: es cosmetico, como en Free Fire.

   No toca ningun archivo publicado: se engancha solo.
   Se carga con una linea al final del body, despues de pad-final.js:
     <script src="emotes-panel.js?v=1"></script>
*/
(function () {
  if (window.__emotePanel) return;
  window.__emotePanel = 1;

  /* Los 12 emotes: 8 normales + 4 de pase, como los 8 slots + 4 del
     Booyah Pass de Free Fire. clip = nombre dentro de window.MOVS. */
  var EMOTES = [
    { id: 'saludar',   n: 'SALUDAR',   ico: '<path d="M8 13V6a1.6 1.6 0 013.2 0v6"/><path d="M11.2 11V4.6a1.6 1.6 0 013.2 0V11"/><path d="M14.4 11.5V7a1.6 1.6 0 013.2 0v7.5c0 4-2.4 6.5-6 6.5-3 0-5-2-5-4.5v-3.2a1.6 1.6 0 013.2 0"/>',
      clip: 'CMU_Wave_A',       seg: 2.4, desde: 8.4, txt: '¡Hola!' },
    { id: 'bailar',    n: 'BAILAR',    ico: '<circle cx="7" cy="18" r="2.6"/><circle cx="17" cy="15" r="2.6"/><path d="M9.6 18V7l10-2v10"/>',
      clip: 'CMU_Dance_A',      seg: 8,   bucle: 1, txt: '¡A bailar!' },
    { id: 'salsa',     n: 'SALSA',     ico: '<circle cx="6" cy="18" r="2.4"/><path d="M8.4 18V8l7 3"/><path d="M18 5l.8 2.2L21 8l-2.2.8L18 11l-.8-2.2L15 8l2.2-.8z"/>',
      clip: 'CMU_Salsa_A',      seg: 8,   bucle: 1, txt: '¡Salsa!' },
    { id: 'breakdance',n: 'BREAK',     ico: '<path d="M12 3l2.2 4.8L19 9l-4 3.4 1.1 5.4L12 15.4 7.9 17.8 9 12.4 5 9l4.8-1.2z"/>',
      clip: 'CMU_Breakdance_A', seg: 8,   bucle: 1, txt: '¡Break!' },
    { id: 'reir',      n: 'REIR',      ico: '<circle cx="12" cy="12" r="8.4"/><path d="M8.4 10.2h.01M15.6 10.2h.01"/><path d="M8 14c1.6 2.2 6.4 2.2 8 0"/>',
      clip: 'CMU_Laugh_A',      seg: 5,   bucle: 1, txt: 'jajaja' },
    { id: 'pensar',    n: 'PENSAR',    ico: '<path d="M4 6h13a2 2 0 012 2v6a2 2 0 01-2 2H9l-4 3v-3H4a2 2 0 01-2-2V8a2 2 0 012-2z"/><path d="M7 11h.01M11 11h.01M15 11h.01"/>',
      clip: 'CMU_Think_A',      seg: 5,   bucle: 1, txt: 'Mmm...' },
    { id: 'enojado',   n: 'ENOJADO',   ico: '<circle cx="12" cy="12" r="8.4"/><path d="M8 9l3 1.4M16 9l-3 1.4"/><path d="M8.6 16c1.8-1.6 5-1.6 6.8 0"/>',
      clip: 'CMU_Angry_A',      seg: 5,   bucle: 1, txt: '¡Grrr!' },
    { id: 'senalar',   n: 'SEÑALAR',   ico: '<path d="M4 12h9"/><path d="M13 8l4 4-4 4"/><path d="M19 5v14"/>',
      clip: 'CMU_Point_A',      seg: 3.2, txt: 'Allí' },
    { id: 'sentarse',  n: 'SENTARSE',  ico: '<path d="M8 4v8h8"/><path d="M8 12v8"/><path d="M16 8v4"/><path d="M11 20h7"/>',
      clip: 'Sitting_Idle_Loop',seg: 8,   bucle: 1, txt: 'Me siento' },
    { id: 'flexiones', n: 'FLEXIONES', ico: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
      clip: 'CMU_Exercise_A',   seg: 8,   bucle: 1, txt: '¡A entrenar!' },
    { id: 'voltereta', n: 'VOLTERETA', ico: '<path d="M20 12a8 8 0 11-3-6.2"/><path d="M20 4v4h-4"/>',
      clip: 'CMU_Cartwheel_A',  seg: 3.2, txt: '¡Ole!' },
    { id: 'llorar',    n: 'LLORAR',    ico: '<path d="M12 3s6 6.4 6 10.2A6 6 0 016 13.2C6 9.4 12 3 12 3z"/><path d="M9.5 13h.01M14.5 13h.01"/>',
      clip: 'CMU_Cry_A',        seg: 5,   bucle: 1, txt: 'Buuaa' }
  ];

  var P = {
    abierto: false,
    em: null,          // emote corriendo
    t0: 0,
    dur: 0,
    modoPrev: null,    // modo del avatar antes del emote (0 = 1a persona)
    raf: 0,
    refX: 0, refY: 0, refZ: 0,
    globo: null,
    cargando: false,
    dispararEnganchado: false,
    cli: null,          // conexion propia al mismo broker, solo para el canal /em
    remotos: {},        // id del jugador -> {em, t0, dur, globo}
    mune: null,         // el muñeco de la biblioteca que Sam personalizó (si usa uno)
    lib: false,         // true cuando el personaje elegido NO es el articulado 'sam'
    renderEnganchado: false,
    mx: null,           // mezclador que mueve los huesos del muñeco de la biblioteca
    mxT: 0,
    rest: null,         // pose de reposo de esos huesos, para devolverla al terminar
    clipNombre: ''
  };

  function $(id) { return document.getElementById(id); }
  function ahora() { return performance.now(); }
  function mundo() { return window.__w && window.__w.me ? window.__w.me : null; }
  function enJuego() {
    if (!mundo()) return false;
    /* 15 dic: #lobby se queda "visible" detras del lienzo tambien cuando ya estas
       jugando, asi que preguntarle a el bloqueaba TODOS los emotes ("Entra al mundo
       para usar emotes" con el mundo ya cargado). Manda la senal del motor: hay
       mallas de mundo armadas. Si el motor todavia no la tiene, se usa el lobby. */
    try {
      if (window.__w && typeof window.__w.hasMesh === 'number') return window.__w.hasMesh > 0;
    } catch (e) {}
    var lob = $('lobby');
    if (lob && getComputedStyle(lob).visibility !== 'hidden' && getComputedStyle(lob).display !== 'none') return false;
    return true;
  }

  /* ---------- avisos ---------- */
  var toast = null, tT = null;
  function aviso(txt) {
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'mcEmoteToast';
      toast.style.cssText = 'position:fixed;left:50%;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 104px);' +
        'transform:translateX(-50%);z-index:13;background:rgba(0,0,0,.78);color:#fff;' +
        'font:700 12px system-ui,sans-serif;padding:6px 12px;border-radius:12px;pointer-events:none;' +
        'opacity:0;transition:opacity .18s;white-space:nowrap;max-width:92vw';
      toast.__padOculto = true;   // conectar.js barre y esconde todo position:fixed
      document.body.appendChild(toast);
    }
    toast.textContent = txt; toast.style.opacity = 1;
    clearTimeout(tT); tT = setTimeout(function () { toast.style.opacity = 0; }, 1600);
  }

  /* ---------- linea de chat del emote ---------- */
  var linea = null, lineaT = null;
  function lineaChat(nombre, texto) {
    if (!linea) {
      linea = document.createElement('div');
      linea.id = 'mcEmoteLinea';
      linea.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);' +
        'bottom:calc(max(10px,env(safe-area-inset-bottom)) + 126px);' +
        'z-index:6;max-width:min(52vw,340px);background:rgba(0,0,0,.62);color:#fff;' +
        'font:600 12px system-ui,sans-serif;padding:5px 9px;border-radius:9px;pointer-events:none;' +
        'opacity:0;transition:opacity .25s;word-break:break-word;text-align:center';
      linea.__padOculto = true;
      document.body.appendChild(linea);
    }
    linea.innerHTML = '';
    var b = document.createElement('b');
    b.style.color = '#8f8';
    b.textContent = nombre + ':';
    linea.appendChild(b);
    linea.appendChild(document.createTextNode(' ' + texto));
    linea.style.opacity = 1;
    clearTimeout(lineaT);
    lineaT = setTimeout(function () { if (linea) linea.style.opacity = 0; }, 5000);
  }

  /* ---------- globo sobre la cabeza ---------- */
  function quitarGlobo() {
    if (!P.globo) return;
    try {
      if (P.globo.parent) P.globo.parent.remove(P.globo);
      if (P.globo.material && P.globo.material.map) P.globo.material.map.dispose();
      if (P.globo.material) P.globo.material.dispose();
    } catch (e) {}
    P.globo = null;
  }

  function globoCanvas(em) {
    var T = window.THREE;
    if (!T) return null;
    var c = document.createElement('canvas');
    c.width = 256; c.height = 160;
    var g = c.getContext('2d');
    // globo redondeado
    var x = 8, y = 8, w = 240, h = 112, r = 34;
    g.fillStyle = 'rgba(255,255,255,.94)';
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + 150, y + h);
    g.lineTo(x + 118, y + h + 30);
    g.lineTo(x + 112, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; g.stroke();
    // la frase del emote, partida en dos renglones como maximo
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#16202c';
    g.font = '800 40px system-ui,"Segoe UI",sans-serif';
    var pal = String(em.txt).split(' ');
    var l1 = '', l2 = '';
    for (var i = 0; i < pal.length; i++) {
      var prueba = l1 ? l1 + ' ' + pal[i] : pal[i];
      if (g.measureText(prueba).width < 220) l1 = prueba; else l2 = l2 ? l2 + ' ' + pal[i] : pal[i];
    }
    if (l2) { g.fillText(l1, 128, 50); g.fillText(l2, 128, 96); }
    else { g.fillText(l1, 128, 72); }
    var tex = new T.CanvasTexture(c);
    if (T.SRGBColorSpace && 'colorSpace' in tex) { try { tex.colorSpace = T.SRGBColorSpace; } catch (e) {} }
    var mat = new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, fog: false });
    var s = new T.Sprite(mat);
    s.scale.set(1.32, 0.82, 1);
    s.renderOrder = 30;
    return s;
  }

  function ponerGlobo(em) {
    quitarGlobo();
    var A = window.__samAvatar;
    var esc = (A && A.escena) || (window.__w && window.__w.camera && window.__w.camera.parent);
    if (!esc) return;
    var s = globoCanvas(em);
    if (!s) return;
    esc.add(s);
    P.globo = s;
    moverGlobo();
  }

  function moverGlobo() {
    if (!P.globo) return;
    var m = mundo();
    if (!m) return;
    P.globo.position.set(m.x, m.y + 2.62, m.z);
  }

  /* ---------- camara: que se vea el personaje ---------- */
  /* ---------- que personaje eligio Sam (solo se lee, no se toca el editor) ---------- */
  function avatarCfg() {
    try { if (window.PERSONAJE && window.PERSONAJE.leer) return window.PERSONAJE.leer(); } catch (e) {}
    try {
      var g = JSON.parse(localStorage.getItem('mc_avatar') || 'null');
      if (g && typeof g.personaje === 'string') return g;
    } catch (e) {}
    return null;
  }
  function esBiblioteca() {
    var c = avatarCfg();
    return !!(c && c.personaje && c.personaje !== 'sam');
  }

  /* El muñeco de la biblioteca lo pone personaje.js y no lo expone: se busca en la
     escena al que va pegado al jugador (misma x/z que me) y no es el avatar articulado. */
  function buscarMune() {
    var A = window.__samAvatar, m = mundo();
    /* personaje.js ya expone el muñeco que tiene puesto: ese es el bueno */
    try {
      var PJ = window.PERSONAJE;
      var r = PJ && PJ.muneco3D ? PJ.muneco3D() : null;
      if (r) return r;
    } catch (e) {}
    if (!A || !A.escena || !m) return null;
    var mejor = null, mejorD = 0.6;
    var hijos = A.escena.children || [];
    for (var i = 0; i < hijos.length; i++) {
      var o = hijos[i];
      if (!o || o === A.obj || o.isSprite || o.isLight || o.isCamera || o.isPoints || o.isLine) continue;
      if (!(o.isMesh || o.isGroup || o.type === 'Object3D' || o.type === 'Scene')) continue;
      if (!o.scale || o.scale.x < 0.01) continue;         // el articulado queda a 0.0001
      var d = Math.hypot(o.position.x - m.x, o.position.z - m.z);
      if (d > mejorD) continue;
      // el muñeco de la biblioteca es el unico que trae piel y huesos; asi no se
      // confunde con la camara, la mascota ni el globo del emote
      var piel = 0, huesos = 0;
      try { o.traverse(function (q) { if (q.isSkinnedMesh) piel++; if (q.isBone) huesos++; }); } catch (e) {}
      if (!piel || huesos < 6) continue;
      mejor = o; mejorD = d;
    }
    return mejor;
  }

  /* ---------- el muñeco de la biblioteca tambien tiene esqueleto ----------
     Los modelos de biblioteca/models/av-*.glb vienen con esqueleto Mixamo (Hips,
     LeftArm...), el mismo tipo de huesos que los clips de window.MOVS. Asi que el
     emote se le puede tocar de verdad, hueso por hueso, igual que al articulado:
     se copian los nombres (quitando el prefijo "mixamorig:") y el clip se reproduce
     sobre su esqueleto. Si el esqueleto no cuadra, queda el movimiento entero de abajo. */
  /* glTFLoader borra los ':' de los nombres, asi que 'mixamorig:Hips' llega como
     'mixamorigHips' y el clip lo llama 'Hips'. Se comparan sin prefijo ni mayusculas. */
  function normHueso(n) {
    var s = String(n || '').toLowerCase();
    s = s.replace(/^[^:]*:/, '');
    var i = s.lastIndexOf('mixamorig');
    if (i >= 0) s = s.slice(i + 9);   // 'mixamorig' mide 9 letras
    return s;
  }

  function huesosDe(mune) {
    var map = {};
    try {
      mune.traverse(function (q) {
        if (!q.isBone) return;
        var k = normHueso(q.name);
        if (k && !map[k]) map[k] = q;
      });
    } catch (e) {}
    return map;
  }

  function pararClipMune() {
    if (P.mx) {
      try { P.mx.stopAllAction(); P.mx.uncacheRoot(P.mx.getRoot()); } catch (e) {}
      P.mx = null; P.mxT = 0;
    }
    if (P.rest) {
      for (var i = 0; i < P.rest.length; i++) {
        try { P.rest[i].b.quaternion.copy(P.rest[i].q); } catch (e) {}
      }
      P.rest = null;
    }
    P.clipNombre = '';
  }

  function empezarClipMune(nombre, bucle) {
    var T3 = window.THREE, M = window.MOVS;
    if (!T3 || !M || !M.datos || !nombre) return false;
    var mune = P.mune || buscarMune();
    if (!mune) { P.porque = 'sin muneco'; return false; }
    P.mune = mune;
    var d = M.datos[nombre];
    if (!d || !d.bones || !d.times) { P.porque = 'sin datos del clip ' + nombre; return false; }
    var huesos = huesosDe(mune), tr = [], usados = 0, total = 0;
    // El clip esta hecho para el esqueleto del articulado. Si el muñeco tiene otra
    // pose de reposo, copiar el cuaternion tal cual lo deja torcido: se corrige con
    // q = reposoMuñeco * (reposoArticulado^-1 * qClip), que es fijo y se calcula una vez.
    var reposo = {};
    try {
      var doll = window.__samAvatar && window.__samAvatar.obj;
      if (doll) doll.traverse(function (q) { if (q.isBone) { var k = normHueso(q.name); if (k && !reposo[k]) reposo[k] = q.quaternion.clone(); } });
    } catch (e) {}
    for (var h in d.bones) {
      total++;
      var k2 = normHueso(h), b = huesos[k2];
      if (!b) continue;
      usados++;
      var vals = d.bones[h], rs = reposo[k2];
      if (rs) {
        var inv = rs.clone();
        if (inv.invert) inv.invert(); else if (inv.inverse) inv.inverse();
        var rm = b.quaternion.clone(), tmp = new T3.Quaternion();
        var out = new Float32Array(vals.length);
        for (var i2 = 0; i2 + 3 < vals.length; i2 += 4) {
          tmp.set(vals[i2], vals[i2 + 1], vals[i2 + 2], vals[i2 + 3]);
          tmp.premultiply(inv);   // reposoArticulado^-1 * q
          tmp.premultiply(rm);    // reposoMuñeco * eso
          out[i2] = tmp.x; out[i2 + 1] = tmp.y; out[i2 + 2] = tmp.z; out[i2 + 3] = tmp.w;
        }
        vals = out;
      }
      tr.push(new T3.QuaternionKeyframeTrack(b.name + '.quaternion', d.times, vals));
    }
    if (usados < 8) { P.porque = 'huesos ' + usados + '/' + total; return false; }   // no es el mismo tipo de esqueleto
    pararClipMune();
    P.rest = [];
    try { mune.traverse(function (q) { if (q.isBone) P.rest.push({ b: q, q: q.quaternion.clone() }); }); } catch (e) { P.rest = null; }
    try {
      P.mx = new T3.AnimationMixer(mune);
      var act = P.mx.clipAction(new T3.AnimationClip(nombre, d.dur, tr));
      act.setLoop(bucle ? T3.LoopRepeat : T3.LoopOnce, bucle ? Infinity : 1);
      act.clampWhenFinished = false;
      act.play();
      P.act = act;
      P.mxT = ahora();
    } catch (e) { P.mx = null; return false; }
    P.clipNombre = nombre;
    P.porque = 'huesos ' + usados + '/' + total;
    return true;
  }

  function pasoClipMune() {
    if (!P.mx) return;
    var t = ahora();
    var dt = P.mxT ? Math.min(0.06, (t - P.mxT) / 1000) : 0.016;
    P.mxT = t;
    try { P.mx.update(dt); } catch (e) {}
  }

  /* Movimiento entero del muñeco de la biblioteca (plan B si el esqueleto no cuadra).
     personaje.js le reescribe posicion y giro cada 40 ms, asi que aqui se suma encima. */
  function posarMune() {
    if (P.mx) return;                  // el clip ya le esta moviendo los huesos
    var r = P.local;
    if (!r || !P.mune) return;
    var m = mundo(); if (!m) return;
    var o = P.mune;
    if (!o.parent) { P.mune = buscarMune(); if (!P.mune) return; o = P.mune; }
    var s = (ahora() - r.t0) / 1000, k = r.em.id;
    var yaw = typeof m.yaw === 'number' ? m.yaw : 0;
    var bob = 0, giro = 0, tilt = 0, hundir = 0;
    if (k === 'saludar')      { bob = Math.abs(Math.sin(s * 6)) * 0.12; tilt = Math.sin(s * 6) * 0.12; }
    else if (k === 'bailar' || k === 'salsa' || k === 'breakdance') {
      bob = Math.abs(Math.sin(s * 5)) * 0.16; giro = Math.sin(s * 2.4) * 1.2; tilt = Math.sin(s * 5) * 0.16;
    }
    else if (k === 'reir')    { bob = Math.abs(Math.sin(s * 11)) * 0.07; tilt = Math.sin(s * 11) * 0.06; }
    else if (k === 'pensar')  { tilt = 0.14; giro = Math.sin(s * 1.4) * 0.2; }
    else if (k === 'enojado') { giro = Math.sin(s * 9) * 0.16; bob = Math.abs(Math.sin(s * 9)) * 0.05; }
    else if (k === 'senalar') { tilt = 0.1; bob = Math.abs(Math.sin(s * 4)) * 0.06; }
    else if (k === 'sentarse'){ hundir = 0.34; tilt = -0.12; }
    else if (k === 'flexiones'){ bob = Math.abs(Math.sin(s * 6)) * 0.22 - 0.1; tilt = 0.2; }
    else if (k === 'voltereta'){ tilt = Math.min(1, s / 1.1) * Math.PI * 2; bob = Math.abs(Math.sin(s * 4)) * 0.1; }
    else if (k === 'llorar')  { giro = Math.sin(s * 3) * 0.1; hundir = 0.06; tilt = 0.08; }
    o.rotation.y = yaw + Math.PI + giro;
    o.rotation.z = tilt;
    o.position.y = m.y + bob - hundir;
  }

  function soltarMune() {
    pararClipMune();
    if (P.mune) { try { P.mune.rotation.z = 0; } catch (e) {} }
    P.mune = null;
  }

  function verPersonaje() {
    var A = window.__samAvatar;
    if (!A || typeof A.modo !== 'number') return;
    if (A.modo === 0) {
      P.modoPrev = 0;
      // con el personaje articulado: tercera persona detras; con un muñeco de la
      // biblioteca: de frente, que es donde se ve entero el muñeco elegido
      A.modo = P.lib ? 2 : 1;
      var b = $('bVistaSam');
      if (b) b.textContent = P.lib ? '\u21C4' : '3\u00AA';
    }
  }
  function volverCamara() {
    var A = window.__samAvatar;
    if (!A || P.modoPrev === null) return;
    if (A.modo === 1 || A.modo === 2) {
      A.modo = 0;
      var b = $('bVistaSam');
      if (b) b.textContent = '1\u00AA';
    }
    P.modoPrev = null;
  }

  /* ---------- clip del personaje ---------- */
  function clips() {
    try { return (window.MOVS && window.MOVS.lista) ? window.MOVS.lista() : []; } catch (e) { return []; }
  }
  function clipValido(nombre) {
    var l = clips();
    return !l.length || l.indexOf(nombre) >= 0;   // si aun no hay lista, se intenta igual
  }

  function tocarClip(em) {
    var M = window.MOVS;
    if (!M || !M.tocar) return Promise.resolve(false);
    var nombre = em.clip;
    if (!clipValido(nombre)) {
      // plan B: un clip parecido que si exista
      var alt = em.bucle ? ['CMU_Dance_A', 'Dance_Loop', 'CMU_Happy_A'] : ['CMU_Wave_A', 'CMU_Happy_A'];
      for (var i = 0; i < alt.length; i++) { if (clipValido(alt[i])) { nombre = alt[i]; break; } }
    }
    P.clipNombre = nombre;
    return M.tocar(nombre, { bucle: !!em.bucle, max: em.seg, desde: em.desde || 0 }).catch(function () { return false; });
  }

  /* El reloj del emote arranca cuando el clip ya se esta moviendo: la primera vez
     los paquetes de clips tardan en cargar y si no, el emote se cortaba solo. */
  function arrancado() {
    P.t0 = ahora();
    var m = mundo();
    if (m) { P.refX = m.x; P.refY = m.y; P.refZ = m.z; }
  }

  function restaurarPostura() {
    // MOVS deja de tocar el clip al parar y el muñeco vuelve a la pose base;
    // se le devuelve el clip de su postura (de pie / agachado / acostado).
    try {
      var P2 = window.__postura;
      if (P2 && P2.set && P2.get) P2.set(P2.get());
    } catch (e) {}
  }

  /* ---------- correr / cancelar ---------- */
  function correr(em) {
    if (!enJuego()) { aviso('Entra al mundo para usar emotes'); return; }
    if (P.em === em) { parar('Emote cancelado'); return; }   // el mismo emote lo apaga
    parar(null);
    P.em = em; P.t0 = ahora(); P.dur = em.seg;
    var m = mundo();
    if (m) { P.refX = m.x; P.refY = m.y; P.refZ = m.z; }
    // el emote lo hace el personaje que Sam personalizo: si es uno de la biblioteca
    // (robot, calavera, rana, osito, tiburon) el articulado esta escondido y el que
    // se mueve es ese muñeco; si es 'sam', el articulado pintado con su ropa.
    P.lib = esBiblioteca();
    P.mune = P.lib ? buscarMune() : null;
    P.local = { em: em, t0: P.t0 };
    verPersonaje();
    ponerGlobo(em);
    lineaChat(m ? m.name : 'Tú', em.txt);
    try { if (window.__mcChat && window.__mcChat.apunta) window.__mcChat.apunta(m ? m.name : 'Tú', 'yo', em.txt); } catch (e) {}
    marcarBoton(true);
    mandar(em);            // que lo vean los demas
    engancharRender();
    aviso('Emote: ' + em.n.toLowerCase());
    P.cargando = !P.lib;
    if (!P.lib) {
      tocarClip(em).then(function (ok) {
        P.cargando = false;
        if (P.em !== em) return;
        if (ok) arrancado();
        else aviso('Sin movimiento para este emote: solo el globo');
      });
    } else {
      /* El muñeco de la biblioteca YA NO recibe el clip hueso por hueso.
         Copiarle los cuaterniones con la correccion de pose de reposo le metia
         los brazos dentro del torso: se veia el cuerpo y los brazos acababan en
         nada (medido con capturas). Ahora el clip se toca en el articulado, que
         es para quien esta hecho, y personaje-mundo.js espeja los brazos del
         articulado en el muñeco por direccion de hueso, igual que la caminata.
         Si el clip falla, queda el movimiento entero de posarMune (P.local). */
      tocarClip(em).then(function (ok) {
        P.cargando = false;
        if (P.em !== em) return;
        if (ok) { P.local = null; arrancado(); }   // manda el espejo de personaje-mundo
        else aviso('Sin movimiento para este emote: solo el globo');
      });
    }
    vigilar();
  }

  function parar(motivo) {
    if (!P.em) { quitarGlobo(); marcarBoton(false); return; }
    P.em = null;
    P.cargando = false;
    P.local = null;
    P.motivo = motivo || 'fin';
    soltarMune();
    if (!P.lib) {
      try { if (window.MOVS && window.MOVS.parar) window.MOVS.parar(); } catch (e) {}
      restaurarPostura();
    }
    P.lib = false;
    quitarGlobo();
    volverCamara();
    marcarBoton(false);
    if (motivo) aviso(motivo);
    actualizarCancelar();
  }

  function marcarBoton(on) {
    var b = document.querySelector('#padF [data-k="emotes"]');
    if (b) { if (on) b.classList.add('fijo'); else b.classList.remove('fijo'); }
  }

  /* ---------- entrada de verdad del jugador ----------
     15 dic: antes el emote se cortaba mirando CUANTO se habia movido el cuerpo, y
     el mundo mueve al jugador solo (la caida de llegada, un empujon, una correccion
     del terreno). Medido: con el jugador quieto y sin tocar la pantalla, el emote
     moria a los 0.7 s porque x habia corrido 0.66. Ahora manda lo que el jugador
     toca u oprime: la palanca de MOVERSE y las teclas de caminar. Asi "te mueves y
     se corta" sigue siendo verdad, pero una correccion del juego no lo tumba. */
  var ENTRADA = { teclas: {}, palanca: false, x0: 0, y0: 0, id: null, listo: false };
  function hayEntrada() {
    for (var k in ENTRADA.teclas) { if (ENTRADA.teclas[k]) return true; }
    return ENTRADA.palanca;
  }
  function engancharEntrada() {
    if (ENTRADA.listo) return;
    ENTRADA.listo = true;
    var MOV = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 };
    document.addEventListener('keydown', function (e) {
      var k = e.code || e.key;
      if (MOV[k] || MOV[e.key]) ENTRADA.teclas[k] = true;
    }, true);
    document.addEventListener('keyup', function (e) {
      var k = e.code || e.key;
      if (MOV[k] || MOV[e.key]) ENTRADA.teclas[k] = false;
    }, true);
    function esPalanca(t) {
      try { return !!(t && t.closest && t.closest('#padF [data-k="mover"], #stick, [data-k="mover"]')); } catch (e) { return false; }
    }
    document.addEventListener('pointerdown', function (e) {
      if (!esPalanca(e.target)) return;
      ENTRADA.id = e.pointerId; ENTRADA.x0 = e.clientX; ENTRADA.y0 = e.clientY; ENTRADA.palanca = false;
    }, true);
    document.addEventListener('pointermove', function (e) {
      if (ENTRADA.id === null || e.pointerId !== ENTRADA.id) return;
      var dx = e.clientX - ENTRADA.x0, dy = e.clientY - ENTRADA.y0;
      if (Math.sqrt(dx * dx + dy * dy) > 8) ENTRADA.palanca = true;
    }, true);
    function suelta(e) {
      if (ENTRADA.id !== null && e.pointerId === ENTRADA.id) { ENTRADA.id = null; ENTRADA.palanca = false; }
    }
    document.addEventListener('pointerup', suelta, true);
    document.addEventListener('pointercancel', suelta, true);
  }
  engancharEntrada();

  /* Cada cuadro: si el jugador se mueve, salta o lo empujan, el emote se corta
     (en Free Fire caminar corta el emote; solo los "emotes de movimiento" siguen). */
  function vigilar() {
    if (P.raf) return;
    function paso() {
      P.raf = 0;
      if (!P.em) return;
      var m = mundo();
      if (m) {
        moverGlobo();
        // medio segundo de gracia: el clip tiene que engancharse y el jugador
        // puede venir con la palanca apoyada de cuando entro al mundo
        if (ahora() - P.t0 > 500 && hayEntrada()) {
          parar('Te moviste: emote cortado');
          return;
        }
      }
      if (ahora() - P.t0 > P.dur * 1000 + 400) { parar(null); return; }
      P.raf = requestAnimationFrame(paso);
    }
    P.raf = requestAnimationFrame(paso);
  }

  function engancharDisparo() {
    if (P.dispararEnganchado) return;
    var a = window.__accion;
    if (!a || !a.disparar) return;
    var orig = a.disparar;
    a.disparar = function () {
      if (P.em) parar('Emote cortado al disparar');
      return orig.apply(a, arguments);
    };
    P.dispararEnganchado = true;
  }

  /* ---------- red: que los demas vean el emote ----------
     Se usa el mismo broker y el mismo prefijo de mundo que el juego, en un topic
     propio (PFX + '/em'). El mensaje es chiquito: clave del emote + nombre + hora.
     - retain:false, asi el que entra despues NO ve emotes viejos (no hay historial).
     - si el que manda no tiene este archivo, nadie escucha: no pasa nada.
     - si el que recibe no conoce la clave, la ignora sin error.                     */
  function canal() {
    try { if (typeof PFX === 'string' && PFX) return PFX; } catch (e) {}
    var w = '', c = '';
    try {
      var q = new URLSearchParams(location.search);
      w = q.get('w') || ''; c = q.get('canal') || '';
    } catch (e) {}
    return 'mundocubos-sam675805-v3' + (c || (w === 'principal' || !w ? '' : '-' + w));
  }

  function conexion() {
    if (P.cli) return P.cli;
    if (typeof mqtt === 'undefined' || !mqtt || !mqtt.connect) return null;
    var m = mundo();
    var id = 'mce_' + ((m && m.id) || Math.random().toString(36).slice(2, 10));
    var c;
    try {
      c = mqtt.connect('wss://broker.hivemq.com:8884/mqtt', {
        clientId: id, clean: true, reconnectPeriod: 3000, connectTimeout: 8000
      });
    } catch (e) { return null; }
    c.on('connect', function () { try { c.subscribe(canal() + '/em', { qos: 0 }); } catch (e) {} });
    c.on('message', function (t, b) { if (t === canal() + '/em') { try { recibir(b.toString()); } catch (e) {} } });
    c.on('error', function () {});
    P.cli = c;
    return c;
  }

  function porId(id) {
    for (var i = 0; i < EMOTES.length; i++) if (EMOTES[i].id === id) return EMOTES[i];
    return null;
  }

  function mandar(em) {
    var m = mundo(); if (!m) return;
    var c = conexion(); if (!c) return;
    var msg = JSON.stringify({ e: em.id, n: m.name, t: Date.now() });
    try { c.publish(canal() + '/em', msg, { qos: 0, retain: false }); } catch (e) {}
  }

  function buscarPeer(nombre) {
    var w = window.__w; if (!w || !w.peers) return null;
    var hallado = null;
    try {
      w.peers.forEach(function (p) { if (!hallado && p && p.name === nombre) hallado = p; });
    } catch (e) {}
    return hallado;
  }

  function recibir(txt) {
    var d = null;
    try { d = JSON.parse(txt); } catch (e) { return; }
    if (!d || !d.e || !d.n) return;
    var m = mundo(); if (!m) return;
    if (d.n === m.name) return;                 // mi propio eco
    var em = porId(d.e); if (!em) return;       // emote que este build no conoce
    var p = buscarPeer(d.n); if (!p || !p.g) return;
    var id = p.id || d.n;
    if (P.remotos[id]) { try { if (P.remotos[id].globo && P.remotos[id].globo.parent) P.remotos[id].globo.parent.remove(P.remotos[id].globo); } catch (e) {} }
    var g = globoCanvas(em);
    if (!g) return;
    g.position.set(0, 2.3, 0);
    p.g.add(g);
    var txt = Math.min(em.seg, 4);          // el globo no se queda pegado: 4 s como mucho
    P.remotos[id] = { em: em, t0: ahora(), dur: em.seg + 0.4, txt: txt, globo: g, p: p };
    // por si el render no esta enganchado, el globo se quita igual
    setTimeout(function () { quitarGloboRemoto(id, true); }, txt * 1000 + 100);
    lineaChat(d.n, em.txt);
  }

  /* ---------- animacion de los avatares de los demas ----------
     El muñeco de los otros jugadores es de cajas: brazos, piernas y cabeza. El juego
     reescribe esas rotaciones en cada cuadro (updatePeers), asi que el emote se aplica
     justo antes de dibujar, enganchando el render, igual que hace movimientos.js.     */
  function engancharRender() {
    var A = window.__samAvatar;
    if (!A || !A.renderer || A.renderer.__mcEmoteHook) return;
    var orig = A.renderer.render.bind(A.renderer);
    A.renderer.render = function (esc, cam) {
      try { posarRemotos(); } catch (e) {}
      try { pasoClipMune(); } catch (e) {}
      try { posarMune(); } catch (e) {}
      return orig(esc, cam);
    };
    A.renderer.__mcEmoteHook = true;
    P.renderEnganchado = true;
  }

  function quitarGloboRemoto(id, soloGlobo) {
    var r = P.remotos[id];
    if (!r) return;
    try { if (r.globo && r.globo.parent) r.globo.parent.remove(r.globo); } catch (e) {}
    r.globo = null;
    if (soloGlobo !== false) return;
    delete P.remotos[id];
  }

  function posarRemotos() {
    var t = ahora();
    for (var id in P.remotos) {
      var r = P.remotos[id];
      var p = r.p;
      // si se fue a media animacion, el grupo ya no esta en la escena: se borra y ya
      if (r.globo && r.txt && t - r.t0 > r.txt * 1000) quitarGloboRemoto(id, true);
      if (!p || !p.g || !p.g.parent || t - r.t0 > r.dur * 1000) {
        try { if (r.globo && r.globo.parent) r.globo.parent.remove(r.globo); } catch (e) {}
        delete P.remotos[id];
        continue;
      }
      var s = (t - r.t0) / 1000;
      var k = r.em.id;
      if (!p.armL || !p.armR) continue;
      if (k === 'saludar') {
        p.armR.rotation.z = -2.1 + Math.sin(s * 9) * 0.45;
        p.armL.rotation.z = 0.1;
      } else if (k === 'bailar' || k === 'salsa' || k === 'breakdance') {
        p.armL.rotation.z = -1.6 + Math.sin(s * 7) * 0.8;
        p.armR.rotation.z = 1.6 - Math.sin(s * 7) * 0.8;
        p.armL.rotation.x = Math.sin(s * 7) * 0.5;
        p.armR.rotation.x = -Math.sin(s * 7) * 0.5;
        if (p.headG) p.headG.rotation.y = Math.sin(s * 3.5) * 0.35;
        p.legL.rotation.x = Math.sin(s * 7) * 0.35;
        p.legR.rotation.x = -Math.sin(s * 7) * 0.35;
      } else if (k === 'reir') {
        if (p.headG) p.headG.rotation.x = -0.25 + Math.sin(s * 11) * 0.12;
        p.armL.rotation.z = -0.5; p.armR.rotation.z = 0.5;
        p.armL.rotation.x = -0.6; p.armR.rotation.x = -0.6;
      } else if (k === 'pensar') {
        p.armR.rotation.z = 1.3; p.armR.rotation.x = -1.2;
        if (p.headG) p.headG.rotation.x = 0.18 + Math.sin(s * 2) * 0.05;
      } else if (k === 'enojado') {
        p.armL.rotation.z = -0.9; p.armR.rotation.z = 0.9;
        p.armL.rotation.x = -0.9; p.armR.rotation.x = -0.9;
        if (p.headG) p.headG.rotation.x = -0.12 + Math.sin(s * 14) * 0.06;
      } else if (k === 'senalar') {
        p.armR.rotation.z = 1.7; p.armR.rotation.x = -0.2;
      } else if (k === 'flexiones') {
        p.armL.rotation.z = -0.4; p.armR.rotation.z = 0.4;
        p.armL.rotation.x = -0.4 + Math.sin(s * 6) * 0.5;
        p.armR.rotation.x = -0.4 + Math.sin(s * 6) * 0.5;
      } else if (k === 'llorar') {
        p.armL.rotation.z = -1.2; p.armR.rotation.z = 1.2;
        p.armL.rotation.x = -1.5; p.armR.rotation.x = -1.5;
        if (p.headG) p.headG.rotation.x = 0.2 + Math.sin(s * 9) * 0.08;
      } else if (k === 'sentarse') {
        p.legL.rotation.x = -1.5; p.legR.rotation.x = -1.5;
        p.armL.rotation.x = -0.5; p.armR.rotation.x = -0.5;
      } else if (k === 'voltereta') {
        p.armL.rotation.z = -2.2; p.armR.rotation.z = 2.2;
        p.legL.rotation.x = -0.9; p.legR.rotation.x = -0.9;
      }
    }
  }

  /* ---------- panel ---------- */
  function estilo() {
    if ($('mcEmoteCss')) return;
    var st = document.createElement('style');
    st.id = 'mcEmoteCss';
    st.textContent = [
      /* En horizontal el panel se abre a la derecha del boton EMOTES, sin tocar
         el minimapa ni la lista de conectados (arriba a la izquierda), ni la
         columna del pad (izquierda) ni la de armas (derecha). */
      '#mcEmotes{position:fixed;z-index:12;box-sizing:border-box;display:none;',
      'background:rgba(8,12,20,.93);border:2px solid rgba(255,255,255,.28);border-radius:14px;',
      'box-shadow:0 6px 22px rgba(0,0,0,.55);padding:8px 9px 9px;color:#fff;',
      'font-family:system-ui,"Segoe UI",Roboto,sans-serif;touch-action:manipulation}',
      '#mcEmotes .cab{display:flex;align-items:center;gap:6px;margin-bottom:6px}',
      '#mcEmotes .tit{font:900 clamp(8px,1.9vh,13px)/1 system-ui,sans-serif;letter-spacing:.06em;flex:1}',
      '#mcEmotes .pista{flex:1;min-width:0;font:600 clamp(6px,1.35vh,10px)/1.15 system-ui,sans-serif;color:#ffffff8f;text-align:right;white-space:normal}',
      '#mcEmotes .x{width:3.4vh;height:3.4vh;min-width:22px;min-height:22px;border-radius:50%;border:0;',
      'background:#ffffff26;color:#fff;font:800 clamp(8px,1.7vh,12px)/1 system-ui,sans-serif;padding:0}',
      /* 4 columnas y no 6: con 6 cada boton quedaba en 34 px y los nombres
         largos se cortaban por los dos lados (SALUDAR se leia "ALUDA"). */
      '#mcEmotes .rej{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}',
      '#mcEmotes .em{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;',
      'min-height:clamp(30px,4.6vh,42px);border-radius:9px;border:1px solid rgba(255,255,255,.16);',
      'background:linear-gradient(180deg,#22314a,#16202f);color:#fff;padding:3px 2px;',
      'font:800 clamp(6.5px,1.5vh,9px)/1.05 system-ui,sans-serif;letter-spacing:.01em;touch-action:manipulation;overflow:hidden}',
      '#mcEmotes .em span:last-child{display:block;max-width:100%;text-align:center;',
      'white-space:normal;overflow-wrap:break-word;word-break:normal;hyphens:none}',
      '#mcEmotes .em .ic{display:block;width:clamp(11px,2.3vh,17px);height:clamp(11px,2.3vh,17px);margin-bottom:1px}',
      '#mcEmotes .em .ic svg{width:100%;height:100%;display:block;fill:none;stroke:#eaf2ff;',
      'stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
      '#mcEmotes .em.on{border-color:#ffd60a;background:linear-gradient(180deg,#4a3d0d,#2a2408)}',
      '#mcEmotes .pie{display:flex;gap:6px;align-items:center;margin-top:7px}',
      '#mcEmotes .cancelar{flex:1;padding:.7vh 6px;border-radius:9px;border:1px solid rgba(255,255,255,.22);',
      'background:#7a1f1f;color:#fff;font:800 clamp(7px,1.6vh,11px)/1 system-ui,sans-serif;min-height:26px}',
      '#mcEmotes .cancelar[disabled]{background:#2b3341;color:#ffffff5c}',
      '#mcEmotes .estado{font:600 clamp(6px,1.3vh,10px)/1.2 system-ui,sans-serif;color:#ffd60a;min-height:1.2vh;text-align:right}',
      '#mcEmotes.retrato .rej{grid-template-columns:repeat(4,1fr);gap:4px}',
      '#mcEmotes.retrato{padding:6px 8px 7px}',
      '#mcEmotes.retrato .em{aspect-ratio:auto;height:clamp(24px,3.9vh,36px)}',
      '#mcEmotes.retrato .cab{margin-bottom:4px}',
      '#mcEmotes.retrato .pie{margin-top:5px}',
      '#mcEmotes.retrato .em .ic{width:clamp(12px,2.6vh,18px);height:clamp(12px,2.6vh,18px)}',
      '#mcEmotes.retrato .em span:last-child{font-size:clamp(6px,1.2vh,8.5px);line-height:1.05}'
    ].join('');
    document.head.appendChild(st);
  }

  /* Un panel a la vez: si el inventario del juego esta abierto, se cierra al abrir
     el de emotes; y cualquier toque fuera del panel (otro boton del pad incluido)
     lo cierra. Asi no quedan dos paneles montados uno sobre otro. */
  function cerrarOtrosPaneles() {
    try {
      var inv = document.getElementById('inv');
      if (!inv || inv.clientWidth < 3) return;
      if (getComputedStyle(inv).display === 'none') return;
      var x = document.getElementById('invclose');
      if (x) x.click();
    } catch (e) {}
  }

  function vigilarToques() {
    if (P.vigilaToques) return;
    P.vigilaToques = true;
    document.addEventListener('pointerdown', function (e) {
      if (!P.abierto) return;
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#mcEmotes')) return;                  // dentro del panel: no se cierra
      if (t.closest('#padF [data-k="emotes"]')) return;    // su propio boton lo apaga solo
      cerrar();
    }, true);
  }

  function abrir() {
    if (!enJuego()) { aviso('Entra al mundo para usar emotes'); return; }
    estilo();
    cerrarOtrosPaneles();
    vigilarToques();
    var caja = $('mcEmotes');
    if (!caja) {
      caja = document.createElement('div');
      caja.id = 'mcEmotes';
      caja.__padOculto = true;      // conectar.js esconde lo fixed cada 300 ms
      document.body.appendChild(caja);
    }
    var retrato = window.innerHeight > window.innerWidth * 1.15;
    if (retrato) {
      // en vertical el pad empieza a media pantalla: el panel va arriba, centrado
      // en vertical, entre el chat (arriba) y el pad (desde media pantalla)
      caja.classList.add('retrato');
      caja.style.left = '5vw'; caja.style.right = '5vw'; caja.style.top = '29vh';
      caja.style.width = 'auto'; caja.style.maxWidth = 'none';
    } else {
      // horizontal: a la derecha del EMOTES (que queda en ~18.7vw) y por debajo de la lista
      caja.classList.remove('retrato');
      caja.style.left = '30.5vw'; caja.style.right = 'auto'; caja.style.top = '26vh';
      caja.style.width = 'min(31vw,300px)'; caja.style.maxWidth = '300px';
    }
    caja.innerHTML = '';

    var cab = document.createElement('div'); cab.className = 'cab';
    var tit = document.createElement('div'); tit.className = 'tit'; tit.textContent = 'EMOTES';
    var x = document.createElement('button'); x.className = 'x'; x.textContent = '\u2715';
    x.setAttribute('aria-label', 'Cerrar emotes');
    x.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); cerrar(); });
    cab.appendChild(tit); cab.appendChild(x);
    caja.appendChild(cab);

    var rej = document.createElement('div'); rej.className = 'rej';
    EMOTES.forEach(function (em) {
      var b = document.createElement('button');
      b.className = 'em' + (P.em === em ? ' on' : '');
      b.setAttribute('aria-label', 'Emote ' + em.n.toLowerCase());
      var i = document.createElement('span'); i.className = 'ic';
      i.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + em.ico + '</svg>';
      var t = document.createElement('span'); t.textContent = em.n;
      b.appendChild(i); b.appendChild(t);
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        correr(em);
        if (P.em === em) cerrar();      // elegido: se cierra, como en Free Fire
      });
      rej.appendChild(b);
    });
    caja.appendChild(rej);

    var pie = document.createElement('div'); pie.className = 'pie';
    var can = document.createElement('button'); can.className = 'cancelar'; can.textContent = 'CANCELAR';
    can.id = 'mcEmoteCancelar';
    can.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (P.em) parar('Emote cancelado');
      cerrar();                       // CANCELAR cierra el panel, como en Free Fire
    });
    var est = document.createElement('div'); est.className = 'estado'; est.id = 'mcEmoteEstado';
    est.textContent = 'se cortan si te mueves';
    pie.appendChild(can); pie.appendChild(est);
    caja.appendChild(pie);

    // los toques del panel no llegan al juego (si no, ponen bloques o mueven la camara)
    ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click', 'wheel']
      .forEach(function (ev) {
        caja.addEventListener(ev, function (e) { e.stopPropagation(); }, false);
      });

    caja.__padOculto = true;
    caja.style.setProperty('display', 'block', 'important');
    caja.style.setProperty('visibility', 'visible', 'important');
    P.abierto = true;
    actualizarCancelar();
  }

  function actualizarCancelar() {
    var can = $('mcEmoteCancelar');
    if (can) can.disabled = !P.em;
    var est = $('mcEmoteEstado');
    if (est) est.textContent = P.cargando ? 'cargando...' : (P.em ? 'haciendo: ' + P.em.n : 'se cortan si te mueves');
    var caja = $('mcEmotes');
    if (caja && P.em) {
      var bs = caja.querySelectorAll('.em');
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', EMOTES[i] === P.em);
    }
  }

  function cerrar() {
    var caja = $('mcEmotes');
    if (caja) caja.style.setProperty('display', 'none', 'important');
    P.abierto = false;
  }

  function alternar() {
    if (P.abierto) { cerrar(); return; }
    // si hay un emote corriendo, el primer toque en EMOTES lo cancela
    if (P.em) { parar('Emote cancelado'); return; }
    abrir();
  }

  /* Escape corta el emote y cierra el panel */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (P.em) parar('Emote cancelado');
    else if (P.abierto) cerrar();
  }, true);

  /* el pad-final pide window.__emote al tocar EMOTES */
  window.__emote = alternar;
  window.__emotes = {
    abrir: abrir,
    cerrar: cerrar,
    alternar: alternar,
    correr: function (id) {
      for (var i = 0; i < EMOTES.length; i++) if (EMOTES[i].id === id) { correr(EMOTES[i]); return true; }
      return false;
    },
    parar: parar,
    estado: function () { return { abierto: P.abierto, emote: P.em ? P.em.id : null, cargando: P.cargando, clips: clips().length, remotos: Object.keys(P.remotos).length, canal: canal() + '/em', mune: !!P.mune, huesos: P.mx ? (P.clipNombre || 'si') : '', porque: P.porque || '', dur: P.dur, edad: P.t0 ? Math.round(ahora() - P.t0) : -1 }; },
    /* solo para pruebas: deja el clip congelado en un instante exacto (segundos) */
    fijar: function (t) {
      if (!P.act) return false;
      P.act.paused = true;
      P.act.time = Math.max(0, +t || 0);
      try { P.mx.update(0); } catch (e) { return false; }
      return true;
    },
    seguir: function () { if (P.act) P.act.paused = false; return !!P.act; },
    lista: function () { return EMOTES.map(function (e) { return { id: e.id, n: e.n, clip: e.clip }; }); },
    depurar: function () {
      var A = window.__samAvatar, m = mundo(), out = [];
      if (!A || !A.escena || !m) return { err: 'sin escena o sin jugador' };
      (A.escena.children || []).forEach(function (o) {
        var d = Math.hypot(o.position.x - m.x, o.position.z - m.z);
        if (d > 2) return;
        var piel = 0, huesos = 0;
        try { o.traverse(function (q) { if (q.isSkinnedMesh) piel++; if (q.isBone) huesos++; }); } catch (e) {}
        out.push({ t: o.type, s: +(o.scale ? o.scale.x : 0).toFixed(3), d: +d.toFixed(2), piel: piel, huesos: huesos, esObj: o === A.obj, hueso0: (function(){var n='';o.traverse(function(q){if(!n&&q.isBone)n=q.name;});return n;})() });
      });
      return { n: out.length, out: out, mune: !!buscarMune() };
    }
  };

  /* si el jugador sale del mundo, se corta todo */
  setInterval(function () {
    if (!enJuego()) {
      if (P.em) parar(null);
      if (P.abierto) cerrar();
    }
    engancharDisparo();
    if (enJuego()) { conexion(); engancharRender(); }
  }, 1200);

  // si el avatar termina de cargar despues, no hace falta nada mas: MOVS espera solo
})();
