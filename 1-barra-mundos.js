/* barra-mundos.js - la barra de abajo la declara cada mundo.
   Mundo Cubos.

   Que problema resuelve (Sam, 15 dic): la barra de botones era la misma en
   todos los mundos. En los mundos de carreras salian los botones de construir
   (PICAR, CURAR, CUERPO, las casillas 1-4) y la barra de materiales de
   Minecraft, que ahi no sirven para nada, y ademas se encimaban entre ellos.

   Que hace: cada mundo declara su barra en la tabla MUNDOS de abajo. Un mundo
   que no aparece en la tabla NO se toca: se queda con la barra de siempre.

   Como se aplica: apagando el boton que ese mundo no lleva (display:none con
   !important en el propio boton) y volviendo a repasar cuando el pad se vuelve
   a montar. No depende de ninguna clase del body ni del orden de carga, y no
   pelea con el estilo de cada boton.

   No toca juego572.js, pad-final597.js ni los mundos. Los botones propios de
   un mundo (el hueco del pad, padHuecoMundo) no se esconden nunca.
*/
(function () {
  if (window.__barraMundos) return;
  window.__barraMundos = 1;

  /* Todos los botones que puede tener el pad: son los data-k de
     pad-final597.js. Si un dia se agrega uno, se agrega aqui. */
  var TODOS = ['emotes', 'inventario', 'chat', 'voz', 'correr', 'mover',
               'w1', 'w2', 'w3', 'w4', 'camara', 'apuntar', 'saltar', 'marcar',
               'recargar', 'evolucion', 'curar', 'picar', 'cuerpo', 'disparar'];

  /* Presets. botones: lo que se ve. materiales: si se ve la barra de
     materiales de Minecraft (#bar, las 9 casillas). */
  var PRESETS = {
    /* construir: la barra completa de siempre, con sus materiales */
    construir: { botones: TODOS, materiales: true },
    /* carrera: solo lo de a pie que hace falta para llegar al kart; al subirse
       al kart el pad cambia solo a volante + A/B + item + bajarte.
       Sin materiales, sin herramientas y sin nada de construir. */
    carrera:   { botones: ['emotes', 'chat', 'voz', 'correr', 'mover', 'camara', 'saltar'],
                 materiales: false }
  };

  /* Que barra lleva cada mundo (la clave es la de ?w= / window.__mundoActual). */
  var MUNDOS = {
    principal: 'construir',
    plano:     'construir',
    islas:     'construir',
    desierto:  'construir',
    nieve:     'construir',
    flotantes: 'construir',
    pueblo:    'construir',
    montanas:  'construir',
    canyon:    'construir',
    highland:  'construir',
    mario:     'carrera',
    mario2:    'carrera'
  };

  function mundo() {
    /* 1) el mundo que el motor tiene abierto */
    try { if (window.__mundoActual) return String(window.__mundoActual).toLowerCase(); } catch (e) {}
    /* 2) el de la direccion (?w=mario) */
    try {
      var w = new URL(location.href).searchParams.get('w');
      if (w) return String(w).toLowerCase();
    } catch (e) {}
    /* 3) el ultimo que eligio en el lobby */
    try { return String(localStorage.getItem('mc_world') || '').toLowerCase(); } catch (e) { return ''; }
  }

  function esconder(el, si) {
    if (!el) return;
    if (si) {
      if (el.__mcBarraOculto !== 1) {
        el.style.setProperty('display', 'none', 'important');
        el.__mcBarraOculto = 1;
      }
    } else if (el.__mcBarraOculto === 1) {
      el.style.removeProperty('display');
      el.__mcBarraOculto = 0;
    }
  }

  function pintar() {
    var nombre = mundo();
    var tipo = MUNDOS[nombre] || '';
    var p = tipo ? PRESETS[tipo] : null;
    var botones = document.querySelectorAll('#padF .pf');
    for (var i = 0; i < botones.length; i++) {
      var b = botones[i];
      var k = b.getAttribute('data-k');
      if (!k) continue;                       /* hueco del mundo: no se toca */
      esconder(b, !!p && p.botones.indexOf(k) < 0);
    }
    if (p) esconder(document.getElementById('bar'), !p.materiales);
    ultimo = tipo;
    return tipo;
  }

  var ultimo = '';

  function revisar() {
    try {
      var t = pintar();
      /* si el mundo cambia con la pagina abierta, se vuelve a repasar */
      if (t !== ultimo) { ultimo = t; pintar(); }
    } catch (e) {}
  }

  /* el pad se vuelve a montar (orientacion, cambio de tamano): repaso al
     instante en vez de esperar al siguiente turno del reloj */
  function vigilar() {
    var z = document.getElementById('padF');
    if (!z || z.__mcBarraVigia) return;
    z.__mcBarraVigia = 1;
    try {
      new MutationObserver(function () { revisar(); })
        .observe(z, { childList: true });
    } catch (e) {}
  }

  function arrancar() {
    vigilar();
    revisar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', arrancar);
  } else {
    arrancar();
  }
  setInterval(function () { vigilar(); revisar(); }, 600);
  window.addEventListener('resize', revisar);
  window.addEventListener('orientationchange', revisar);

  /* Para probar y para que otro archivo pueda consultar que barra quedo. */
  window.__barraMundosAPI = {
    mundos: MUNDOS,
    presets: PRESETS,
    actual: function () { return MUNDOS[mundo()] || ''; },
    pintar: pintar
  };
})();
