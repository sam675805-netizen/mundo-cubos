/* Mundo Cubos - Movimientos: clips de animacion para el avatar del jugador.
   - Carga diferida: los paquetes (sam-avatar/anim-ual1.js, anim-ual2.js, anim-cmu.js)
     solo se piden cuando se usan. Nada se carga al arrancar. Paquetes: 2 de la Universal
     Animation Library y 4 del CMU Graphics Lab Motion Capture Database.
   - Reproduce un clip sobre el esqueleto real del jugador (window.__samAvatar.obj).
   - Acciones para el juego: window.MOVS.tocar(nombre), MOVS.parar(), MOVS.lista().
   Creditos CMU (obligatorios al usar esos clips):
     "The data used in this project was obtained from mocap.cs.cmu.edu."
     "The database was created with funding from NSF EIA-0196217."
*/
(function () {
  var RUTA = 'sam-avatar/';
  var PAQUETES = [
    { v: 'ANIM_UAL1', f: 'anim-ual1.js' },
    { v: 'ANIM_UAL2', f: 'anim-ual2.js' },
    { v: 'ANIM_CMU', f: 'anim-cmu.js' },
    { v: 'ANIM_CMU2', f: 'anim-cmu2.js' },
    { v: 'ANIM_CMU3', f: 'anim-cmu3.js' },
    { v: 'ANIM_CMU4', f: 'anim-cmu4.js' },
    { v: 'ANIM_CMU_ESTADOS', f: 'anim-cmu-estados.js' },
    { v: 'ANIM_ACCAD_ARRESTRE', f: 'anim-arrastre.js' }
  ];
  var M = {
    listo: false, cargando: false, error: null,
    datos: {}, clips: {}, off: {},
    mx: null, obj: null, actual: null, accion: null,
    nombre: '', t0: 0, dur: 0, bucle: false, tocado: false
  };
  window.MOVS = M;

  function AV() { return window.__samAvatar; }

  function cargar(cb) {
    if (M.listo) { cb(); return; }
    if (M.cargando) { var iv = setInterval(function () { if (M.listo) { clearInterval(iv); cb(); } }, 120); return; }
    M.cargando = true;
    var falta = PAQUETES.length, fallo = null;
    PAQUETES.forEach(function (p) {
      var s = document.createElement('script');
      s.src = RUTA + p.f + '?v=1';
      s.onload = function () { listo(); };
      s.onerror = function () { fallo = p.f; listo(); };
      document.head.appendChild(s);
    });
    function listo() {
      if (--falta > 0) return;
      M.datos = {};
      PAQUETES.forEach(function (p) { if (window[p.v]) { for (var k in window[p.v]) M.datos[k] = window[p.v][k]; } });
      if (fallo && !Object.keys(M.datos).length) { M.error = 'no se pudo cargar ' + fallo; }
      M.listo = true; M.cargando = false;
      cb();
    }
  }

  function conAvatar(cb) {
    var iv = setInterval(function () {
      var a = AV();
      if (a && a.listo && a.obj) { clearInterval(iv); M.obj = a.obj; cb(a.obj); }
    }, 200);
  }

  function crearClip(n) {
    if (M.clips[n]) return M.clips[n];
    var d = M.datos[n];
    if (!d || !window.THREE) return null;
    var tr = Object.keys(d.bones).map(function (h) {
      return new THREE.QuaternionKeyframeTrack(h + '.quaternion', d.times, d.bones[h]);
    });
    // posicion de cadera por cuadro: es la que baja el cuerpo en la sentadilla y lo apoya acostado
    var pos = d.pos || d.hip;
    if (pos && pos.length === d.times.length * 3) {
      tr.push(new THREE.VectorKeyframeTrack('Hips.position', d.times, pos));
    }
    M.clips[n] = new THREE.AnimationClip(n, d.dur, tr);
    return M.clips[n];
  }

  // Altura a la que hay que bajar/subir el muneco para que el pie mas bajo toque el suelo.
  function calcularOff(n) {
    if (M.off[n] !== undefined) return M.off[n];
    var d = M.datos[n], obj = M.obj;
    if (!d || !obj) { M.off[n] = 0; return 0; }
    // el clip puede traer su propio ajuste de suelo ya medido (d.off, en metros)
    if (typeof d.off === 'number') { M.off[n] = d.off; return d.off; }
    var pies = ['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'].map(function (b) { return obj.getObjectByName(b); }).filter(Boolean);
    if (!pies.length) { M.off[n] = 0; return 0; }
    var mx = new THREE.AnimationMixer(obj);
    var cl = crearClip(n), a = mx.clipAction(cl);
    var v = new THREE.Vector3(), bajo = 1e9;
    var pasos = Math.max(8, Math.min(40, Math.round(d.dur * 20)));
    for (var k = 0; k <= pasos; k++) {
      var t = d.dur * k / pasos;
      mx.setTime(t);
      var hip = d.hip, nf = hip.length / 3, x = Math.min(Math.max(t * 20, 0), nf - 1), i0 = Math.floor(x), i1 = Math.min(i0 + 1, nf - 1), fr = x - i0;
      var hy = hip[3 * i0 + 1] * (1 - fr) + hip[3 * i1 + 1] * fr;
      for (var q = 0; q < pies.length; q++) { pies[q].getWorldPosition(v); var yy = v.y + hy - obj.position.y; if (yy < bajo) bajo = yy; }
    }
    a.stop(); mx.uncacheRoot(obj);
    M.off[n] = (bajo < 1e8) ? -bajo : 0;
    return M.off[n];
  }

  // Apoyo por cuadro: cada fotograma se sube el muneco lo justo para que el pie mas
  // bajo quede a ras del suelo. Es lo que arregla los clips cuyo ajuste deja los pies
  // hundidos (Crouch_Idle_Loop se enterraba 44 cm) sin tocar el salto, que va en el aire.
  var PIES = ['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'];
  function apoyar() {
    var obj = M.obj;
    if (!obj) return;
    var hijo = obj.children && obj.children[0];
    if (!hijo) return;
    if (M.hijoY === undefined) M.hijoY = hijo.position.y;
    if (!M.pies) {
      M.pies = [];
      for (var i = 0; i < PIES.length; i++) { var b = obj.getObjectByName(PIES[i]); if (b) M.pies.push(b); }
    }
    if (!M.pies.length) return;
    var base = M.hijoY + (M.offActual || 0);
    hijo.position.y = base;
    var v = M.v || (M.v = new THREE.Vector3()), bajo = 1e9;
    for (var k = 0; k < M.pies.length; k++) { M.pies[k].getWorldPosition(v); if (v.y < bajo) bajo = v.y; }
    if (bajo > 1e8) return;
    var falta = obj.position.y - bajo;
    if (falta > 0.002) hijo.position.y = base + Math.min(falta, 1.2);
  }


  // El juego recompone el esqueleto en cada fotograma, asi que aplicamos el clip
  // justo antes de que se dibuje: enganchamos el render del avatar.
  function enganchar() {
    var a = AV();
    if (!a || !a.renderer || a.renderer.__movsHook) return;
    var orig = a.renderer.render.bind(a.renderer);
    var prev = performance.now();
    a.renderer.render = function (esc, cam) {
      if (M.accion && M.mx) {
        var ahora = performance.now();
        var dt = Math.min(0.06, (ahora - prev) / 1000);
        prev = ahora;
        M.mx.update(dt);
        apoyar();
        M.tocado = (ahora - M.t0) / 1000;
        if (M.max && M.tocado >= M.max) { parar(); }
        if (!M.bucle && M.tocado >= M.dur) { parar(); }
      } else { prev = performance.now(); }
      return orig(esc, cam);
    };
    a.renderer.__movsHook = true;
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!M.accion || !M.mx) return;
    var dt = M.last ? Math.min(0.05, (now - M.last) / 1000) : 0.016;
    M.last = now;
    M.mx.update(dt);
    M.tocado = (now - M.t0) / 1000;
    if (M.max && M.tocado >= M.max) { parar(); }
        if (!M.bucle && M.tocado >= M.dur) { parar(); }
  }
  var primera = true;
  function arrancarTick() { if (primera) { primera = false; requestAnimationFrame(function (t) { M.last = t; requestAnimationFrame(tick); }); } }

  function tocar(nombre, opciones) {
    opciones = opciones || {};
    return new Promise(function (res) {
      cargar(function () {
        conAvatar(function () {
          var cl = crearClip(nombre);
          if (!cl) { res(false); return; }
          if (!M.mx) M.mx = new THREE.AnimationMixer(M.obj);
          if (M.accion) { M.accion.stop(); }
          if (M.mx) M.mx.timeScale = 1;
          // El juego recompone brazos y piernas cada fotograma desde userData.q0.
          // Mientras dura un clip se anula esa base y se restaura al parar.
          if (!M.q0) {
            M.q0 = [];
            M.obj.traverse(function (b) {
              if (b.isBone && b.userData && b.userData.q0) { M.q0.push([b, b.userData.q0]); b.userData.q0 = null; }
            });
          }
          var a = M.mx.clipAction(cl);
          a.reset();
          /* desde: segundo del clip por el que se empieza. Sirve para los clips
             largos que traen el gesto en medio (CMU_Wave_A dura 25 s y el saludo
             esta en el 8,4); sin esto se reproducia el principio, que es estar
             quieto, y parecia que el emote no hacia nada. */
          var desde = +opciones.desde || 0;
          if (desde > 0) a.time = Math.min(desde, Math.max(0, cl.duration - 0.05));
          a.setLoop(opciones.bucle ? THREE.LoopRepeat : THREE.LoopOnce, opciones.bucle ? Infinity : 1);
          a.clampWhenFinished = !opciones.bucle;
          a.play();
          M.accion = a; M.actual = nombre; M.nombre = nombre;
          M.dur = cl.duration; M.bucle = !!opciones.bucle; M.max = opciones.max || 0;
          M.t0 = performance.now(); M.last = M.t0; M.tocado = 0;
          var hijo = M.obj.children && M.obj.children[0];
          if (hijo) {
            if (M.hijoY === undefined) M.hijoY = hijo.position.y;
            M.offActual = calcularOff(nombre);
            hijo.position.y = M.hijoY + M.offActual;
          }
          enganchar();
          res(true);
        });
      });
    });
  }

  function parar() {
    if (M.accion) { try { M.accion.stop(); } catch (e) {} }
    if (M.mx) { try { M.mx.stopAllAction(); } catch (e) {} }
    if (M.mx) { try { M.mx.timeScale = 1; } catch (e) {} }
    M.accion = null; M.actual = null; M.nombre = '';
    var hijo = M.obj && M.obj.children && M.obj.children[0];
    if (hijo && M.hijoY !== undefined) hijo.position.y = M.hijoY;
    if (M.q0) { for (var i = 0; i < M.q0.length; i++) { M.q0[i][0].userData.q0 = M.q0[i][1]; } M.q0 = null; }
  }

  // El boton de postura (De pie / Agacha / Acosta) solo cambiaba la etiqueta.
  // Aqui se engancha para que cada postura ponga su clip CMU, con el apoyo por cuadro.
  var CLIP_POST = { 0: 'CMU_Quieto_A', 1: 'CMU_Agachado_A', 2: 'CMU_Acostado_A' };

  function tiempoBajo(n) {
    if (M.tBajo && M.tBajo[n] !== undefined) return M.tBajo[n];
    var d = M.datos[n], obj = M.obj;
    if (!d || !obj) return 0;
    var h = obj.getObjectByName('Hips');
    var mx = new THREE.AnimationMixer(obj), a = mx.clipAction(crearClip(n));
    a.play();
    var v = new THREE.Vector3(), mejor = 1e9, bt = 0;
    var pasos = Math.max(8, Math.min(40, Math.round(d.dur * 20)));
    for (var k = 0; k <= pasos; k++) {
      var t = d.dur * k / pasos;
      mx.setTime(t);
      if (h) { h.updateWorldMatrix(true, false); h.getWorldPosition(v); if (v.y < mejor) { mejor = v.y; bt = t; } }
    }
    a.stop(); mx.uncacheRoot(obj);
    M.tBajo = M.tBajo || {}; M.tBajo[n] = bt;
    return bt;
  }

  function aplicarPostura(v) {
    var c = CLIP_POST[v | 0];
    if (!c) { parar(); return; }
    tocar(c, { bucle: true }).then(function (ok) {
      if (!ok || !M.mx) return;
      if ((v | 0) === 1) { M.mx.setTime(tiempoBajo(c)); M.mx.timeScale = 0.35; }
      else { M.mx.timeScale = 1; }
    });
  }

  function engancharPostura() {
    var P = window.__postura;
    if (!P || P.__movsPost) return false;
    P.__movsPost = true;
    var setO = P.set, cicloO = P.ciclo;
    P.set = function (v) { var r = setO.call(P, v); aplicarPostura(r); return r; };
    P.ciclo = function () { var r = cicloO.call(P); aplicarPostura(r); return r; };
    aplicarPostura(P.get ? P.get() : 0);
    return true;
  }

  function lista() { return Object.keys(M.datos).sort(); }

  M.tocar = tocar;
  M.parar = parar;
  M.lista = lista;
  M.creditos = 'Arrastre: Motion capture data courtesy of the ACCAD Open Motion Project, Advanced Computing Center for the Arts and Design, The Ohio State University (CC BY 3.0). ' + 'Datos de mocap.cs.cmu.edu. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.';


  // ---------- Acciones del juego (definitivo) ----------
  var BAILES = ['Dance_Loop','CMU_Dance_A','CMU_Dance_B','CMU_Dance_C','CMU_Dance_D','CMU_Salsa_A','CMU_Salsa_B','CMU_Breakdance_A','CMU_Breakdance_B'];
  var ACCIONES = [
    { t: 'Agacharse',  c: 'Crouch_Idle_Loop', b: true,  postura: 1 },
    { t: 'Levantarse', postura: 0 },
    { t: 'Brincar',    c: 'Jump_Loop', salto: true },
    { t: 'Saludar',    c: 'CMU_Wave_A', max: 3.5 },
    { t: 'Sentarse',   c: 'Sitting_Idle_Loop', b: true },
    { t: 'Bailar',     bailes: true }
  ];
  var AP = { abierto: false };

  function postura(v) {
    try { if (window.__postura && window.__postura.set) { window.__postura.set(v); return; } } catch (e) {}
    try { if (window.__postura && window.__postura.get && window.__postura.get() !== v) window.__postura.ciclo(); } catch (e) {}
  }

  function panelAcciones() {
    if (AP.abierto) { cerrarAcciones(); return; }
    cargar(function () {
      conAvatar(function () {
        var caja = document.createElement('div');
        caja.id = 'accPanel';
        caja.style.cssText = 'position:fixed;left:0;right:0;bottom:0;background:#0b1420f2;border-top:2px solid #ffffff22;border-radius:16px 16px 0 0;padding:12px;z-index:99998;font:800 14px system-ui,sans-serif;color:#fff;box-sizing:border-box;';
        var tit = document.createElement('div');
        tit.textContent = 'Acciones';
        tit.style.cssText = 'font-size:12px;opacity:.6;margin-bottom:8px;';
        caja.appendChild(tit);
        var grid = document.createElement('div');
        grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;';
        caja.appendChild(grid);
        var cerrar = document.createElement('button');
        cerrar.textContent = 'Cerrar';
        cerrar.style.cssText = 'margin-top:8px;width:100%;padding:9px;border-radius:10px;border:2px solid #ffffff33;background:#7a1f1f;color:#fff;font:800 13px system-ui,sans-serif;';
        cerrar.addEventListener('click', cerrarAcciones);
        caja.appendChild(cerrar);
        document.body.appendChild(caja);
        AP.abierto = true;
        AP.grid = grid; AP.tit = tit;
        pintarAcciones(ACCIONES, 'Acciones');
      });
    });
  }

  function pintarAcciones(lista, titulo, esBaile) {
    AP.grid.innerHTML = '';
    AP.tit.textContent = titulo;
    lista.forEach(function (a) {
      var b = document.createElement('button');
      b.textContent = esBaile ? a.replace(/_/g, ' ') : a.t;
      b.style.cssText = 'padding:12px 6px;border-radius:10px;border:2px solid #ffffff33;background:' + (esBaile ? '#243a52' : '#1e5d8a') + ';color:#fff;font:800 12px system-ui,sans-serif;';
      b.addEventListener('click', function () {
        if (esBaile) { ejecutar({ c: a, b: true }); cerrarAcciones(); return; }
        if (a.bailes) { pintarAcciones(BAILES, 'Elige baile', true); return; }
        ejecutar(a); cerrarAcciones();
      });
      AP.grid.appendChild(b);
    });
    if (esBaile) {
      var volver = document.createElement('button');
      volver.textContent = 'Volver';
      volver.style.cssText = 'padding:12px 6px;border-radius:10px;border:2px solid #ffffff33;background:#2b3b4d;color:#fff;font:800 12px system-ui,sans-serif;';
      volver.addEventListener('click', function () { pintarAcciones(ACCIONES, 'Acciones'); });
      AP.grid.appendChild(volver);
    }
  }

  function ejecutar(a) {
    if (a.postura !== undefined) postura(a.postura);
    if (a.salto) { try { var bj = document.getElementById('bJump'); if (bj) bj.click(); } catch (e) {} }
    if (a.c) { tocar(a.c, { bucle: !!a.b, max: a.max }); }
    else if (!a.salto && a.postura === 0) { parar(); }
  }

  function cerrarAcciones() {
    AP.abierto = false;
    var c = document.getElementById('accPanel');
    if (c) c.remove();
  }

  M.acciones = panelAcciones;

  function iniciar() {
    var ba = document.createElement('button');
    ba.id = 'bAcc';
    ba.textContent = '🤸';
    ba.setAttribute('aria-label', 'Acciones');
    ba.style.cssText = 'position:fixed;right:8px;top:170px;z-index:60;width:44px;height:44px;border-radius:50%;border:3px solid #373737;background:#1e5d8a;color:#fff;font:800 18px system-ui,sans-serif;touch-action:manipulation;';
    ba.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); panelAcciones(); });
    document.body.appendChild(ba);
  }
  function arranquePostura() {
    if (engancharPostura()) return;
    var iv = setInterval(function () { if (engancharPostura()) clearInterval(iv); }, 400);
  }
  if (document.readyState !== 'loading') { iniciar(); arranquePostura(); }
  else document.addEventListener('DOMContentLoaded', function () { iniciar(); arranquePostura(); });
})();

