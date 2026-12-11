/* Golpe cercano para el boton PICAR del pad de Mundo Cubos.
   Que hace:
   - El bloque SIEMPRE gana: PICAR rompe el bloque aunque haya un bot delante.
     Al bot solo se le pega con el puño o un arma (nunca con pico ni hacha) y
     solo si el rayo cae sobre su cuerpo y no hay ningun bloque igual de cerca.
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

  // con pico o hacha no se le pega a nadie: el bloque siempre gana
  function herramienta() {
    try {
      var w = window.__w;
      var t = (w.TYPES || [])[w.me.hot[w.me.slot]] || {};
      return t.tool || '';
    } catch (e) { return ''; }
  }

  // si hay un bloque igual de cerca o mas cerca que el bot, el bloque gana
  function bloqueDelante(dBot) {
    var w = window.__w;
    if (typeof w.raycast !== 'function') return true;      // sin datos, gana el bloque
    var b = null;
    try { b = w.raycast(3.8); } catch (e) { return true; }
    if (!b) return false;                                  // no hay bloque: el bot puede recibir
    var me = w.me;
    var dBlq = Math.hypot((b.x + 0.5) - me.x, (b.z + 0.5) - me.z);
    return dBlq <= dBot + 0.2;
  }

  function objetivo() {
    var w = window.__w;
    if (!w || !w.mobTarget) return null;
    var t = null;
    try { t = w.mobTarget(); } catch (e) { return null; }
    if (!t || !t.bot) return null;
    var me = w.me;
    var dBot = Math.hypot(t.x - me.x, t.z - me.z);
    if (dBot > ALCANCE) return null;
    var h = herramienta();
    if (h === 'pick' || h === 'axe') return null;           // el bloque siempre gana
    if (bloqueDelante(dBot)) return null;                   // el bloque siempre gana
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

  /* Sam (11 dic 07:51): con un bot delante, PICAR le pegaba al bot y el bloque
     no se rompia nunca. El bloque gana SIEMPRE, asi que el orden se invierte:
     primero se intenta romper el bloque y solo si no habia bloque delante se
     busca un bot al que pegarle. raycast() solo mira bloques, asi que el bot
     que este delante no tapa el bloque de atras. */
  window.__accion.picar = function (on) {
    if (on === false) { parar(); return; }
    var roto = false;
    try { roto = !!(window.__juego && window.__juego.minar && window.__juego.minar()); } catch (e) { roto = false; }
    if (roto) { parar(); return; }
    if (golpe()) {
      if (on === true) repetir(); else parar();
      return;
    }
    parar();
    if (anterior) { try { return anterior(); } catch (e) {} }
  };
})();
