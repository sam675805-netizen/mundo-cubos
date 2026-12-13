/* choques605.js - 12 dic 2026
   ------------------------------------------------------------------------
   Sam, jugando: "Siempre traspaso los animales y los bots y a otros usuarios
   al caminar, como fantasma; y a ellos tambien les pasa lo mismo."

   Hoy el motor resuelve el choque contra BLOQUES, y nada mas. Entre cuerpos no
   hay nada: el jugador atraviesa animales, bots y jugadores, y ellos lo
   atraviesan a el.

   Que hace este archivo, sin tocar el motor:
   - Cada 50 ms mira la distancia entre el jugador y cada cuerpo movil cercano
     (animales de __w.mobs, bots y jugadores de __w.bots) y, si se estan
     metiendo uno dentro del otro, los separa lo justo: la mitad para cada uno.
   - Antes de mover, comprueba con __w.get que no los este empujando dentro de
     un bloque. Si el empujon cae en un bloque solido, no se aplica en ese eje.
   - No toca el movimiento, el salto, el agacharse ni el choque con bloques:
     solo corrige la posicion cuando ya hay solapamiento.
   - Los bots y jugadores de la red no se mueven desde aqui (su posicion la
     manda el servidor y se pisaria): solo se aparta el jugador.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcChoques) return;
  window.__mcChoques = 1;

  var RADIO_JUGADOR = 0.35;   // medio cuerpo del jugador
  var RADIO_OTRO = 0.45;      // medio cuerpo de animal / bot / jugador
  var CADA = 16;              // ms: cada cuadro, para que no gane el paso del jugador

  function solido(x, y, z) {
    try {
      var b = window.__w.get(Math.floor(x), Math.floor(y), Math.floor(z));
      var b2 = window.__w.get(Math.floor(x), Math.floor(y) + 1, Math.floor(z));
      return (b !== 0 && b !== 10) || (b2 !== 0 && b2 !== 10);   // 10 = agua, se puede pasar
    } catch (e) { return true; }          // sin datos: no mover
  }

  /* mueve un cuerpo dx,dz respetando bloques, eje por eje */
  function mover(o, dx, dz) {
    if (!dx && !dz) return;
    if (!solido(o.x + dx, o.y, o.z + dz)) { o.x += dx; o.z += dz; return; }
    if (!solido(o.x + dx, o.y, o.z)) { o.x += dx; }
    if (!solido(o.x, o.y, o.z + dz)) { o.z += dz; }
  }

  function cuerpos() {
    var out = [], w = window.__w;
    try { (w.mobs || []).forEach(function (m) { if (m && !m.dead && typeof m.x === 'number' && !m.caido) out.push({ o: m, mover: true }); }); } catch (e) {}
    /* 629 · Sam: «que los vivos nos atraviesen». Antes solo se apartaba el jugador
       local, asi que el otro seguia caminando por dentro. Ahora tambien se aparta
       el cuerpo del otro: los dos ceden la mitad y ninguno atraviesa a nadie. */
    try { (w.bots || []).forEach(function (b) { if (b && !b.caido && typeof b.x === 'number') out.push({ o: b, mover: true }); }); } catch (e) {}
    /* 630 · la causa de que los jugadores reales se atravesaran: los otros
       jugadores NO estan en __w.bots (esos son los bots del mundo), estan en
       __w.peers. Aqui se meten a la lista de cuerpos. */
    try {
      var pr = w.peers, meter = function (v) { if (v && typeof v.x === 'number' && (v.name || v.n)) out.push({ o: v, mover: true }); };
      if (pr && typeof pr.forEach === 'function') pr.forEach(function (v, k) { if (!v) return; if (!v.name) v.name = k; meter(v); });
      else if (pr) Object.keys(pr).forEach(function (k) { var v = pr[k]; if (v && !v.name) v.name = k; meter(v); });
    } catch (e) {}
    /* 13 dic - Sam: las monturas (caballo, cerdo, oveja) NO son animales del
       motor, asi que se atravesaban. Se meten aqui, salvo la que este montando. */
    try {
      var M = window.__monturas;
      if (M && M.monturas) M.monturas.forEach(function (m) {
        if (m && typeof m.x === 'number' && m !== M.montado) out.push({ o: m, mover: true });
      });
    } catch (e) {}
    return out;
  }


  /* ---------------------------------------------------- sonidos de animales
     13 dic - Sam: «y hacen sus sonidos», propios de cada animal. El juego no
     tiene ni un archivo de audio: todos sus ruidos los fabrica con WebAudio
     (ruido filtrado y tono triangular). Aqui se hace lo mismo, con parametros
     distintos por animal. Si un animal no esta en la tabla, NO suena: mejor
     mudo que con el sonido de otro. */
  var CTX = null;
  function ctxAudio() {
    try {
      if (!CTX) CTX = new (window.AudioContext || window.webkitAudioContext)();
      if (CTX && CTX.state === 'suspended') CTX.resume();
    } catch (e) { CTX = null; }
    return CTX;
  }
  /* [frecuencia inicial, final, duracion, volumen, tipo, filtro] */
  var SONIDOS = {
    vaca:     [[120, 88, 0.80, 0.55, 'tri', 0]],
    oveja:    [[500, 520, 0.13, 0.40, 'tri', 0], [600, 640, 0.13, 0.40, 'tri', 0]],
    cerdo:    [[300, 420, 0.16, 0.45, 'ruido', 420]],
    caballo:  [[700, 280, 0.45, 0.40, 'tri', 0], [900, 400, 0.20, 0.15, 'ruido', 900]],
    gallina:  [[900, 880, 0.07, 0.35, 'tri', 0], [980, 960, 0.07, 0.35, 'tri', 0], [1050, 1030, 0.09, 0.35, 'tri', 0]],
    aldeano:  [[200, 180, 0.22, 0.40, 'tri', 0]],
    zombi:    [[95, 80, 0.55, 0.40, 'tri', 0], [160, 120, 0.35, 0.18, 'ruido', 300]],
    arania:   [[2600, 2400, 0.30, 0.22, 'ruido', 2600]],
    dragon:   [[85, 70, 1.10, 0.50, 'tri', 0], [220, 140, 0.90, 0.25, 'ruido', 400]]
  };
  var ALIAS = { spider: 'arania', araña: 'arania', villager: 'aldeano', zombie: 'zombi' };

  function unaNota(c, f0, f1, dur, vol, tipo, filtro) {
    var t0 = c.currentTime;
    if (tipo === 'ruido') {
      var largo = Math.floor(c.sampleRate * dur);
      var buf = c.createBuffer(1, largo, c.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < largo; i++) d[i] = Math.random() * 2 - 1;
      var src = c.createBufferSource(); src.buffer = buf;
      var flt = c.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = filtro || 800; flt.Q.value = 1;
      var g = c.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(flt); flt.connect(g); g.connect(c.destination);
      src.start(t0); src.stop(t0 + dur + 0.02);
      return;
    }
    var o = c.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    var g2 = c.createGain();
    g2.gain.setValueAtTime(0.0001, t0);
    g2.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g2.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g2); g2.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  function sonar(clave) {
    var notas = SONIDOS[ALIAS[clave] || clave];
    if (!notas) return false;                       // animal sin sonido propio: mudo
    var c = ctxAudio(); if (!c) return false;
    var t = 0;
    for (var i = 0; i < notas.length; i++) {
      var n = notas[i];
      setTimeout(function (nn) { return function () { try { unaNota(c, nn[0], nn[1], nn[2], nn[3], nn[4], nn[5]); } catch (e) {} }; }(n), t * 1000);
      t += n[2] + 0.05;
    }
    return true;
  }
  window.__mcSonidoAnimal = sonar;

  /* 13 dic - Sam: «que reaccionen como en Minecraft». Ademas de no atravesarse,
     los animales se apartan cuando te acercas y huyen un rato si los golpeas.
     No hay aviso de golpe en el motor, asi que se vigila su vida: si baja, huye. */
  function reaccionar(lista, me, ahora) {
    for (var i = 0; i < lista.length; i++) {
      var e = lista[i].o;
      if (!e || typeof e.x !== 'number') continue;
      var golpeado = false;
      if (typeof e.hp === 'number') {
        if (typeof e.__hpAntes === 'number' && e.hp < e.__hpAntes) { e.__huida = ahora + 3000; golpeado = true; }
        e.__hpAntes = e.hp;
      }
      var clave = e.kind || e.tipo;
      if (golpeado) { try { window.__mcSonidoAnimal && window.__mcSonidoAnimal(clave); } catch (x) {} e.__son = ahora + 4000; }
      var dx = e.x - me.x, dz = e.z - me.z;
      var d = Math.sqrt(dx * dx + dz * dz);
      if (d < 0.0001) { dx = 1; dz = 0; d = 0.0001; }
      var huyendo = (e.__huida || 0) > ahora;
      if (!golpeado && d < 2.5 && (e.__son || 0) < ahora) {
        e.__son = ahora + 7000;                       // de vez en cuando, al acercarte
        try { window.__mcSonidoAnimal && window.__mcSonidoAnimal(clave); } catch (x) {}
      }
      if (!huyendo && d > 2.2) continue;
      var paso = huyendo ? 0.10 : 0.022;
      if (d < 1.2) paso *= 1.6;                 // pegado: se aparta mas rapido
      mover(e, (dx / d) * paso, (dz / d) * paso);
    }
  }

  function tick() {
    var w = window.__w, me = w && w.me;
    if (!me || me.dead) return;
    var lista = cuerpos();
    reaccionar(lista, me, (typeof performance !== 'undefined' ? performance.now() : Date.now()));
    for (var i = 0; i < lista.length; i++) {
      var it = lista[i], e = it.o;
      if (Math.abs((me.y || 0) - (e.y || 0)) > 1.7) continue;   // uno encima del otro: no es choque
      var dx = me.x - e.x, dz = me.z - e.z;
      var d = Math.sqrt(dx * dx + dz * dz);
      var min = RADIO_JUGADOR + RADIO_OTRO;
      if (d >= min) continue;
      var nx, nz;
      if (d < 0.0001) { nx = 1; nz = 0; d = 0.0001; }           // justo encima: aparta en una direccion
      else { nx = dx / d; nz = dz / d; }
      var falta = min - d;                       // separacion exacta: quedan justo tocandose
      /* 631 · el jugador local sale SIEMPRE del otro, todo lo que haga falta:
         si el navegador frena los temporizadores (pestana de fondo, telefono
         lento), medio empujon no alcanza y el otro se cuela dentro. El otro
         cuerpo sigue cediendo la mitad, que eso es solo visual. */
      mover(me, nx * falta, nz * falta);
      if (it.mover) mover(e, -nx * falta * 0.5, -nz * falta * 0.5);
    }
    /* 13 dic - Sam: «ni ellos entre si». Los cuerpos moviles se separan tambien
       unos de otros, media separacion cada uno. */
    for (var a = 0; a < lista.length; a++) {
      for (var b = a + 1; b < lista.length; b++) {
        var A = lista[a].o, B = lista[b].o;
        if (Math.abs((A.y || 0) - (B.y || 0)) > 1.7) continue;
        var ddx = B.x - A.x, ddz = B.z - A.z;
        var dd = Math.sqrt(ddx * ddx + ddz * ddz);
        var min2 = RADIO_OTRO * 2;
        if (dd >= min2) continue;
        var ux, uz;
        if (dd < 0.0001) { ux = 1; uz = 0; dd = 0.0001; } else { ux = ddx / dd; uz = ddz / dd; }
        var falta2 = (min2 - dd) / 2;
        if (lista[a].mover) mover(A, -ux * falta2, -uz * falta2);
        if (lista[b].mover) mover(B, ux * falta2, uz * falta2);
      }
    }
  }

  /* 13 dic - Sam: en su mundo con mas gente seguia atravesando aldeanos, bots y
     jugadores. La causa mas probable es que la posicion llega del servidor y se
     reescribe despues de corregir. Ahora la correccion se hace en cada cuadro de
     dibujo, DESPUES de que el motor haya movido al jugador, y no con un
     temporizador que el navegador puede frenar. El temporizador se queda solo
     como respaldo para cuando la pestana no dibuja. */
  var cuadro = 0;
  function bucle() {
    cuadro++;
    try { tick(); } catch (e) {}
    requestAnimationFrame(bucle);
  }
  try { requestAnimationFrame(bucle); } catch (e) { setInterval(tick, CADA); }
  setInterval(function () { if (!cuadro) tick(); }, 120);   // respaldo si no hay cuadros

  /* para medir desde fuera sin adivinar */
  window.__mcChoquesEstado = function () {
    var w = window.__w, me = w && w.me;
    if (!me) return null;
    var lista = cuerpos(), min = null;
    for (var i = 0; i < lista.length; i++) {
      var e = lista[i].o;
      var d = Math.hypot(me.x - e.x, me.z - e.z);
      if (min === null || d < min) min = d;
    }
    return { activo: true, cerca: min, cuerpos: lista.length };
  };
})();
