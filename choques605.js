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

  /* 13 dic - Sam: «que reaccionen como en Minecraft». Ademas de no atravesarse,
     los animales se apartan cuando te acercas y huyen un rato si los golpeas.
     No hay aviso de golpe en el motor, asi que se vigila su vida: si baja, huye. */
  function reaccionar(lista, me, ahora) {
    for (var i = 0; i < lista.length; i++) {
      var e = lista[i].o;
      if (!e || typeof e.x !== 'number') continue;
      if (typeof e.hp === 'number') {
        if (typeof e.__hpAntes === 'number' && e.hp < e.__hpAntes) e.__huida = ahora + 3000;
        e.__hpAntes = e.hp;
      }
      var dx = e.x - me.x, dz = e.z - me.z;
      var d = Math.sqrt(dx * dx + dz * dz);
      if (d < 0.0001) { dx = 1; dz = 0; d = 0.0001; }
      var huyendo = (e.__huida || 0) > ahora;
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

  setInterval(tick, CADA);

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
