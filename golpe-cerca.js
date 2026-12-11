/* Golpe cercano para el boton PICAR del pad de Mundo Cubos.
   Que hace:
   - Si tienes un bot delante a menos de 2,5 bloques y apuntas a el, el boton
     PICAR le pega en vez de romper un bloque.
   - Si no hay nadie delante, rompe el bloque como siempre.
   - Dano segun lo que lleves en la mano: pico o hacha 5, piedra 4, lo demas 3
     (los mismos numeros que ya usa el golpe sostenido del juego).
   - Enfriamiento de 0,7 s por golpe, igual que el golpe sostenido del juego.
   - Un toque = un golpe. Mantener el boton repite cada 0,7 s, con tope de 8 s
     para que no se quede pegado. El pad v8 manda el "soltar"; si el pad viejo
     llama sin argumento, se trata como un toque suelto.
   - La vida del bot la pinta el propio juego: hitBot ya muestra
     "Nombre -5 (vida 15)" y golpeBots.js refresca la barra.
   No toca el pad, ni el inventario, ni romper bloques a mano. */
(function () {
  if (window.__golpeCerca) return; window.__golpeCerca = 1;

  var CD = 700;        // enfriamiento entre golpes, ms
  var ALCANCE = 2.5;   // bloques desde el jugador
  var TOPE = 8000;     // maximo tiempo repitiendo con el boton apretado
  var ultimo = 0, rep = null, repT0 = 0;

  function dano() {
    try {
      var w = window.__w;
      var t = (w.TYPES || [])[w.me.hot[w.me.slot]] || {};
      if (t.tool === 'pick' || t.tool === 'axe') return 5;
      if (t.n === 'Piedra') return 4;
      return 3;
    } catch (e) { return 3; }
  }

  function objetivo() {
    var w = window.__w;
    if (!w || !w.mobTarget) return null;
    var t = null;
    try { t = w.mobTarget(); } catch (e) { return null; }
    if (!t || !t.bot) return null;
    var me = w.me;
    if (Math.hypot(t.x - me.x, t.z - me.z) > ALCANCE) return null;
    return t;
  }

  function golpe() {
    var w = window.__w, t = objetivo();
    if (!t) return false;
    if (performance.now() - ultimo < CD) return true;
    ultimo = performance.now();
    try { w.golpearJugador(t.botRef.id, dano()); } catch (e) { return false; }
    return true;
  }

  function parar() { if (rep) { clearInterval(rep); rep = null; } }

  function repetir() {
    parar();
    repT0 = performance.now();
    rep = setInterval(function () {
      if (performance.now() - repT0 > TOPE) { parar(); return; }
      if (!objetivo()) { parar(); return; }
      golpe();
    }, CD);
  }

  window.__accion = window.__accion || {};
  var anterior = window.__accion.picar;

  window.__accion.picar = function (on) {
    if (on === false) { parar(); return; }
    if (golpe()) {
      if (on === true) repetir(); else parar();
      return;
    }
    parar();
    if (anterior) { try { return anterior(); } catch (e) {} }
    try { window.__juego.minar(); } catch (e) {}
  };
})();
