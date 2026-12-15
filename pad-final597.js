/* Pad de controles Mundo Cubos - version final.
   Cada boton es un elemento propio con su icono, su etiqueta y su accion.
   Nada de recortes de lamina: por eso no se corta ni se duplica nada. */
(function () {
  if (window.__padFinal) return; window.__padFinal = 1;
  var VW = 1600, VH = 720;

  var BOT_VIEJO = [
    { k: 'emotes',    n: 'EMOTES',         x: 420,  y: 110, s: 96,  ic: 'emote' },
    { k: 'inventario',n: 'MOCHILA',        x: 110,  y: 250, s: 96,  ic: 'mochila' },
    { k: 'chat',      n: 'CHAT',           x: 250,  y: 330, s: 96,  ic: 'chat' },
    { k: 'correr',    n: 'CORRER',         x: 250,  y: 480, s: 96,  ic: 'correr' },
    { k: 'mover',     n: 'MOVERSE',        x: 150,  y: 600, s: 130, ic: 'mover' },
    { k: 'arma',      n: 'ARMA',   x: 1050, y: 200, s: 96,  ic: 'arma' },
    { k: 'apuntar',   n: 'MIRILLA',        x: 1150, y: 330, s: 96,  ic: 'mira' },
    { k: 'marcar',    n: 'MARCAR',         x: 1170, y: 500, s: 96,  ic: 'marcar' },
    { k: 'recargar',  n: 'RECARGAR',       x: 1300, y: 500, s: 96,  ic: 'recargar' },
    { k: 'evolucion', n: 'EVOLUCION',      x: 1440, y: 300, s: 96,  ic: 'evolucion' },
    { k: 'curar',     n: 'CURAR',          x: 1040, y: 630, s: 96,  ic: 'curar' },
    { k: 'picar',     n: 'PICAR',          x: 1170, y: 630, s: 96,  ic: 'picar' },
    { k: 'cuerpo',    n: 'CUERPO',x: 1300, y: 630, s: 96,  ic: 'cuerpo' },
  ];

  var PAISAJE = [
    /* Sam (11 dic 10:21): EMOTES va ARRIBA DE CHAT, con coordenada fija. Se
       apunta aqui tambien para que, mientras colocarEmotes() no ha corrido
       (justo despues de un remontaje), el boton ya este en su sitio y no se
       vea saltar. 66-100 / 99-143 a 800x360: 1 px con el mapa y 1 px con CHAT. */
    { k: 'emotes',    n: 'EMOTES',         x: 83,   y: 121, s: 34,  ic: 'emote' },
    { k: 'inventario',n: 'MOCHILA',        x: 90,   y: 130, s: 34,  ic: 'mochila' },
    { k: 'chat',      n: 'CHAT',           x: 153,  y: 166, s: 34,  ic: 'chat' },
    { k: 'voz',       n: 'BOCINA',         x: 89,   y: 198, s: 34,  ic: 'micro' },
    { k: 'correr',    n: 'CORRER',         x: 153,  y: 234, s: 34,  ic: 'correr' },
    { k: 'mover',     n: 'MOVERSE',        x: 108,  y: 288, s: 40,  ic: 'mover' },
    /* Sam (11 dic 08:01): en horizontal las armas van ARRIBA A LA DERECHA,
       como en su captura: de 78% a 97% del ancho y de 13% a 25% del alto.
       En su captura estaban ahi y se movieron al centro por error mio. */
    /* 11 dic 17:00 · Sam: recuperar los iconos y la distribucion de la zona de
       armas del v36 sin quitar nada de lo de hoy. Vuelven los cuatro numeros,
       el dibujo del arma en vez del icono por nombre, y su sitio pegado al
       borde: se dibujan de derecha a izquierda (4, 3, 2, 1) y el cuarto queda
       cortado por el borde, que es lo que Sam circulo en su captura. */
    /* 12 dic 22:30 · ICONOS FIJOS DE LAS CASILLAS 1 A 4 (Sam: «que ya no los
       cambien, que solo tenga esos iconos y que no se pueda cambiar»).
       Cada casilla lleva la figura de su herramienta, la misma que la fila
       grande: 1 pico, 2 hacha, 3 pala, 4 puno. NO SE TOCA: si hay que cambiar
       un dibujo, se cambia en el mapa ICO, no aqui. Lo vigila iconosFijos(). */
    { k: 'w1',        n: '1',                 x: 760,  y: 3,  s: 30,  ic: 'pico' },
    { k: 'w2',        n: '2',                 x: 722,  y: 3,  s: 30,  ic: 'hacha' },
    { k: 'w3',        n: '3',                 x: 684,  y: 3,  s: 30,  ic: 'pala' },
    /* el 4 (puno) NO lleva ic:'arma': se queda con el icono de hoy, el
       iconos/ff/17-puno.svg de FFICO['w4'], que es el que no depende de fuentes.
       El emoji del puno del v36 salia como cuadro vacio en el telefono de Sam. */
    { k: 'w4',        n: '4',                 x: 646,  y: 3,  s: 30,  ic: 'puno' },
    { k: 'camara',    n: 'CAMARA',        x: 508,  y: 166, s: 34,  ic: 'cam1' },
    { k: 'apuntar',   n: 'MIRILLA',        x: 558,  y: 166, s: 34,  ic: 'mira' },
    { k: 'saltar',    n: 'SALTAR',         x: 625,  y: 166, s: 34,  ic: 'saltar' },
    { k: 'marcar',    n: 'MARCAR',         x: 567,  y: 243, s: 34,  ic: 'marcar' },
    { k: 'recargar',  n: 'RECARGAR',       x: 625,  y: 243, s: 34,  ic: 'recargar' },
    /* Sam (11 dic 08:12): EVOLUCION baja junto al DRON, abajo casi al centro */
    { k: 'evolucion', n: 'EVOLUCION',      x: 527,  y: 251, s: 34,  ic: 'evolucion' },
    { k: 'curar',     n: 'CURAR',          x: 508,  y: 301, s: 34,  ic: 'curar' },
    { k: 'picar',     n: 'PICAR',          x: 567,  y: 301, s: 34,  ic: 'picar' },
    { k: 'cuerpo',    n: 'CUERPO',         x: 626,  y: 301, s: 34,  ic: 'cuerpo' },
    { k: 'disparar',  n: 'DISPARAR',       x: 693,  y: 288, s: 40,  ic: 'fuego' },
    /* Sam (11 dic 11:25-11:27): CINCO controles NUEVOS con el patron del juego,
       en huecos libres medidos a 800x360. No tocan ninguno de los 21. */
    /* CAMBIAR y PISTOLA no existian en el v36 y en la fila de armas ya no
       caben: se van a la columna que quedo libre a la izquierda de las armas
       (x 566, y 26 y 72). No se borran: Sam quiere que se sigan agregando. */
    /* 2026-12-11 · hueco para los botones propios de cada mundo (el TELARANA
       del mundo arana). Vacio y oculto hasta que un archivo del mundo lo llene
       con window.__mcHuecoMundo.poner({...}). Centro medido libre a 800x360:
       748,160 -> caja 731-765 / 143-177, entre SALTAR y el borde derecho. */
  ];
  var GRUPO_IZQ = ['inventario', 'chat', 'voz', 'correr', 'mover'];
  var GRUPO_DER = ['camara', 'apuntar', 'saltar', 'marcar', 'recargar',
                   'evolucion', 'agacharse', 'curar', 'picar', 'cuerpo', 'disparar'];
  var BOT = PAISAJE, VW = 1600, VH = 720;

  /* 12 dic 22:30 · comprobacion automatica de las cuatro casillas de arriba a
     la derecha. Si alguien las cambia, avisa en la consola y lo deja anotado en
     window.__mcIconosFijos. No pinta nada en pantalla. */
  function iconosFijos() {
    var quiero = { w1: 'pico', w2: 'hacha', w3: 'pala', w4: 'puno' };
    var mal = [];
    for (var k in quiero) {
      var b = null;
      for (var i = 0; i < BOT.length; i++) { if (BOT[i].k === k) { b = BOT[i]; break; } }
      if (!b || b.ic !== quiero[k]) mal.push(k + ': ' + (b ? b.ic : 'falta') + ' (deberia ser ' + quiero[k] + ')');
    }
    window.__mcIconosFijos = mal.length === 0;
    if (mal.length) console.warn('[mundo-cubos] las casillas 1-4 cambiaron: ' + mal.join(' | '));
    return mal.length === 0;
  }
  if (document.readyState !== 'loading') iconosFijos(); else document.addEventListener('DOMContentLoaded', iconosFijos);

  /* Sam (11 dic 11:26): los iconos aprobados viven como ARCHIVOS en
     iconos/ff/ del repo y el pad los carga por URL. El SVG ya trae su circulo
     (negro 10,2%), su anillo blanco y su glifo, asi que en esos botones se
     apaga el fondo del pad para no pintar dos circulos.
     11 sustituciones + 3 controles nuevos + RECARGAR (que ya existia).
     El pin (09) NO se usa: el mapa ya esta en pantalla y el boton MAPA se queda
     como esta. El 06 (mover) tampoco: el joystick se queda con su perilla limpia. */
  var FFICO = {
    inventario: '01-mochila.svg',
    chat:       '02-chat.svg',
    caja:       '03-caja.svg',
    pistola:    '04-pistola.svg',
    correr:     '05-correr.svg',
    emotes:     '07-carita.svg',
    apuntar:    '08-mira.svg',
    saltar:     '10-saltar.svg',
    cambiarArma:'11-cambiar-arma.svg',
    recargar:   '12-recargar.svg',
    curar:      '13-curar.svg',
    cuerpo:     '14-cuerpo-a-tierra.svg',
    evolucion:  '15-evolucion.svg',
    agacharse:  '16-agachado.svg',
    w4:         '17-puno.svg'
  };

  /* Sam (11 dic 10:21): los pictogramas de dentro, FIGURATIVOS como los de Free
     Fire. Solo cambia el dibujo: el fondo sigue siendo el solido de la v51, el
     nombre debajo se queda y las posiciones y tamanos no se tocan. Todo dibujado
     a mano en SVG (nada de emoji: en el telefono de Sam un emoji sale como
     cuadro vacio). F = relleno blanco; los huecos van en el color del fondo. */
  var F = 'style="fill:#fff;stroke:none"';
  var H = 'style="fill:#0b0f14;stroke:none"';
  var ICO = {
    emote:    '<circle cx="12" cy="12" r="9.2" ' + F + '/>' +
              '<circle cx="8.7" cy="9.6" r="1.55" ' + H + '/>' +
              '<circle cx="15.3" cy="9.6" r="1.55" ' + H + '/>' +
              '<path d="M7.2 13.4h9.6c-.6 3.3-2.7 5.2-4.8 5.2s-4.2-1.9-4.8-5.2z" ' + H + '/>',
    mochila:  '<rect x="9.1" y="2.9" width="5.8" height="3.6" rx="1.8" ' + F + '/>' +
              '<rect x="5.2" y="6" width="13.6" height="15.4" rx="4.2" ' + F + '/>' +
              '<rect x="7.9" y="12.8" width="8.2" height="6.6" rx="2.2" ' + H + '/>',
    chat:     '<path d="M4.4 3.8h15.2a2.9 2.9 0 0 1 2.9 2.9v7.4a2.9 2.9 0 0 1-2.9 2.9H10l-4.8 3.6v-3.6H4.4a2.9 2.9 0 0 1-2.9-2.9V6.7a2.9 2.9 0 0 1 2.9-2.9z" ' + F + '/>' +
              '<circle cx="8" cy="10.4" r="1.45" ' + H + '/>' +
              '<circle cx="12" cy="10.4" r="1.45" ' + H + '/>' +
              '<circle cx="16" cy="10.4" r="1.45" ' + H + '/>',
    bocina:   '<path d="M3.6 9.2h3.6L12.8 4.4v15.2L7.2 14.8H3.6z" ' + F + '/>' +
              '<path d="M15.4 8.6a5.2 5.2 0 0 1 0 6.8M18.4 5.6a9.2 9.2 0 0 1 0 12.8" stroke-width="2.1"/>',
    /* 11 dic 15:09 · microfono dibujado en el mismo lenguaje que los demas
       iconos del pad (viewBox 24, trazo 2.1, sin relleno): capsula, arco y pie.
       Sustituye al altavoz, que hacia pensar que el boton apagaba el sonido. */
    micro:    '<rect x="9" y="2.6" width="6" height="10.8" rx="3"/>' +
              '<path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0"/>' +
              '<path d="M12 17.6v3.6M8.6 21.2h6.8"/>',
    correr:   '<circle cx="15.2" cy="4.4" r="2.3" ' + F + '/>' +
              '<path d="M13.4 7.4L10.6 12.6M13.4 7.4l3.6 1.6M10.6 12.6L6.2 15.4M10.6 12.6l3.4 2.6-1.4 4.6M14 15.2l3.8 1.4" stroke-width="2.7"/>',
    mover:    '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    pico:     '<path d="M5 19L17 7"/><path d="M13 4c4 0 7 3 7 7-3-2-6-2-9 0"/>',
    hacha:    '<path d="M6 20L14 9"/><path d="M12 4c3 0 6 2 8 5-3 1-5 3-6 5-2-2-4-3-6-3z"/>',
    pala:     '<path d="M7 21l5-5"/><path d="M11 6l7 7-4 4-7-7z"/>',
    puno:     '<path d="M6.6 10.4h1.8V7.6a1.5 1.5 0 0 1 3 0v2.2h1.2V6.4a1.5 1.5 0 0 1 3 0v3.4h1.2V8.2a1.4 1.4 0 0 1 2.8 0v6.4c0 3.2-2.4 5.6-5.6 5.6h-1.6c-2 0-3.4-1-4.4-2.8l-2.2-3.8a1.5 1.5 0 0 1 1.4-2.2z" ' + F + '/>',
    cam1:     '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
    cam3a:    '<circle cx="9" cy="8" r="2.6"/><path d="M9 11c-2.6 0-4.5 1.6-4.5 4v3h9v-3c0-2.4-1.9-4-4.5-4z"/><path d="M15.5 12h5M18 9.5l2.5 2.5L18 14.5"/>',
    cam3d:    '<circle cx="9" cy="8" r="2.6"/><path d="M9 11c-2.6 0-4.5 1.6-4.5 4v3h9v-3c0-2.4-1.9-4-4.5-4z"/><path d="M20.5 12h-5M18 9.5L15.5 12 18 14.5"/>',
    /* 11 dic 17:03 · Sam pidio recuperar el dibujo del arma del v36 y en este
       mapa no existia la clave 'arma': el boton dibujaba un hueco. Se trae el
       glifo del v51, que es SVG puro (path), asi que no depende de ninguna
       fuente ni de emojis y no puede salir vacio en el telefono. */
    arma:     '<path d="M4 9h13l3 3-3 3H4z"/><path d="M8 15v4"/><path d="M17 6l3-3"/>',

    mira:     '<circle cx="12" cy="12" r="7.4" stroke-width="2.1"/>' +
              '<circle cx="12" cy="12" r="1.6" ' + F + '/>' +
              '<path d="M12 1.6v4.4M12 18v4.4M1.6 12h4.4M18 12h4.4" stroke-width="2.1"/>',
    marcar:   '<path d="M12 21.6s7-7.4 7-12.2A7 7 0 0 0 5 9.4c0 4.8 7 12.2 7 12.2z" ' + F + '/>' +
              '<circle cx="12" cy="9.2" r="2.7" ' + H + '/>',
    recargar: '<path d="M9.4 2.6h5.2l1.8 6.4H7.6z" ' + F + '/>' +
              '<rect x="6.4" y="9.6" width="11.2" height="11.8" rx="2.4" ' + F + '/>' +
              '<path d="M9.2 13.4h5.6M9.2 16.4h5.6" stroke="#0b0f14" stroke-width="1.7"/>',
    evolucion:'<path d="M12 2.6l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.7l-5.9 3.1 1.2-6.6L2.4 9.6l6.7-.9z" ' + F + '/>',
    agachar:  '<circle cx="9.4" cy="4.8" r="2.5" ' + F + '/>' +
              '<path d="M10.6 8h3.6a3.8 3.8 0 0 1 3.6 4.9l-1 2.7h-6.6a3.8 3.8 0 0 1-3.6-4.9z" ' + F + '/>' +
              '<path d="M4.6 17.6h14.8v2.6H4.6z" ' + F + '/>',
    curar:    '<path d="M9.2 2.8h5.6v6.4h6.4v5.6h-6.4v6.4H9.2v-6.4H2.8V9.2h6.4z" ' + F + '/>',
    picar:    '<path d="M5 19L17 7"/><path d="M13 4c4 0 7 3 7 7-3-2-6-2-9 0"/>',
    cuerpo:   '<circle cx="5.4" cy="9.4" r="2.9" ' + F + '/>' +
              '<path d="M8.4 7.8h8.2a1.9 1.9 0 0 1 0 3.8H8.4a1.9 1.9 0 0 1 0-3.8z" ' + F + '/>' +
              '<path d="M16 8.2l4.6-2.6v3.4L16 11.6z" ' + F + '/>' +
              '<path d="M3.4 15.6h17.2v1.8H3.4z" ' + F + '/>',
    saltar:   '<circle cx="12" cy="4.4" r="2.3" ' + F + '/>' +
              '<path d="M12 7.4v6.4M12 7.8L7.6 4.2M12 7.8l4.4-3.6M12 13.8l-3.4 6M12 13.8l3.4 6" stroke-width="2.7"/>',
    fuego:    '<path d="M2.6 11.2h9.6V8.6h3.2V6.2h4.4v3.2h1.6v5.4h-1.6v2.2h-4.4v-2.2h-2.6v-2.4H2.6z" ' + F + '/>' +
              '<path d="M2.6 9.6h4.4v1.6H2.6z" ' + F + '/>'
  };

  function css() {
    if (document.getElementById('padFinalCss')) return;
    var st = document.createElement('style'); st.id = 'padFinalCss';
    st.textContent = [
      '#padF{position:fixed;inset:0;pointer-events:none;z-index:8;overflow:visible}',
      /* Sam (11 dic 05:08): en el lobby, la franja del perfil (#lbProf, de
         lobby.js, x 58-150 y 8-64) se quedaba con el toque del boton EMOTES.
         Es solo informacion (avatar, ID, monedas), no se toca: se le quitan
         los toques y el pad los recibe. No se mueve nada del lobby. */
      '#lbProf{pointer-events:none!important}',
      /* y si el pad se ve por encima del lobby (pasa al entrar y salir del
         menu), que quede delante del lobby entero: #lobby va en z-index 26 y
         su lienzo #lbEsc tapaba el boton por debajo. Dentro del mundo esta
         regla no aplica y el pad sigue en 8. */
      'body.lb-on #padF{z-index:30}',
      '#padF .pf{position:absolute;display:flex;flex-direction:column;align-items:center;pointer-events:none;',
      'transform:translate(-50%,-50%);-webkit-tap-highlight-color:transparent}',
      '#padF .pf .d{position:relative;border-radius:50%;background:rgba(0,0,0,.42);',
      'box-shadow:0 0 0 3px rgba(255,255,255,.62),inset 0 0 0 1px rgba(255,255,255,.25);',
      'display:flex;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;',
      'user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;',
      'transition:transform .06s ease,background .06s ease}',
      /* los iconos no capturan el toque: si lo hicieran, un icono de solo
         trazo (el puno) deja un hueco en el centro y el toque se pierde */
      '#padF .pf .d svg{pointer-events:none;width:56%;height:56%;display:block;fill:none;stroke:#fff;stroke-width:2.1;',
      'stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 2px rgba(0,0,0,.8))}',
      '#padF .pf .t{margin-top:.5em;font:700 .72em/1 system-ui,Segoe UI,Roboto,sans-serif;color:#fff;',
      'letter-spacing:.02em;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 4px #000;pointer-events:none}',
      '#padF .pf.on .d{background:rgba(255,255,255,.85);transform:scale(.93)}',
      '#padF .pf.on .d svg{stroke:#111}',
      '#padF .pf.grande .d{box-shadow:0 0 0 4px rgba(255,255,255,.75),inset 0 0 0 1px rgba(255,255,255,.3)}',
      '#padF .pf.mover .d{background:rgba(0,0,0,.35)}',
      '#padF .pf.off .d{opacity:.38;box-shadow:0 0 0 3px rgba(255,255,255,.22)}',
      '#padF .pf.off .t{opacity:.45}',
      '#padF .pf.fijo .d{background:rgba(255,214,10,.92);box-shadow:0 0 0 3px rgba(255,214,10,.85),0 0 12px rgba(255,214,10,.7)}',
      '#padF .pf.fijo .d svg{stroke:#111}',
      /* los botones con icono del paquete usan el MISMO circulo y el MISMO aro del
         pad. El SVG solo trae el glifo: le quite su circulo negro y su anillo
         blanco para que los 24 botones tengan el mismo tono (Sam, 11 dic: "no
         tienen el mismo tono de los otros"). */
      '#padF .pf.svgico .d img{width:72%;height:72%;display:block;pointer-events:none;',
      'filter:drop-shadow(0 1px 2px rgba(0,0,0,.7))}',
      '#padF .pf.svgico.on .d img{filter:brightness(0)}',
      /* Sam (11 dic 12:04): el DRON era el unico con estilo propio (azul lleno y
         aro gris). No se mueve, no cambia de tamano ni de clic: solo se le quita
         su fondo y su aro y se le pone el MISMO circulo translucido y el MISMO
         aro blanco que a los otros 24, con el glifo del dron encima.
         El circulo va en ::before para que sea redondo de verdad (su caja es
         56x44 y con border-radius 50% salia una elipse). */
      '[aria-label^="Drones"]{background:none!important;border:0!important;box-shadow:none!important;color:#fff!important}',
      '[aria-label^="Drones"]::before{content:"";position:absolute;width:44px;height:44px;border-radius:50%;',
      'background:rgba(0,0,0,.42);box-shadow:0 0 0 3px rgba(255,255,255,.62),inset 0 0 0 1px rgba(255,255,255,.25);',
      'top:50%;left:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:0}',
      '[aria-label^="Drones"] svg{position:relative;z-index:1}',
      /* Sam (11 dic 12:05): CONTROL tambien. Es de capa-comun.js y lleva dos
         palabras (CONTROL y libreria/propio), asi que no cabe en un circulo:
         se le pone el MISMO tono translucido y el MISMO aro blanco, en pastilla
         para que las palabras sigan cabiendo, y un glifo nuevo de mando.
         El glifo va en ::before porque capa-comun.js reescribe el contenido del
         boton cada vez que cambia de modo, y una imagen de CSS sobrevive. */
      /* 12 dic 22:35 · el boton de control propio ya no existe: se borro del juego. */
    ].join('');
    document.head.appendChild(st);
  }

  var modoActual = '';
  /* 12 dic · Sam: «Todas las paginas, del lobi a los juegos, solo en horizontal.
     El vertical no existe aqui.» El pad ya no tiene modo vertical: siempre PAISAJE. */
  function modo() { return 'paisaje'; }

  var toast = null, tT = null;
  function aviso(txt) {
    if (!toast) {
      toast = document.createElement('div');
      toast.__padOculto = 1;
      toast.style.cssText = 'position:fixed;left:50%;bottom:14%;transform:translateX(-50%);z-index:2147483002;' +
        'background:rgba(0,0,0,.75);color:#fff;font:700 13px system-ui,sans-serif;padding:7px 14px;' +
        'border-radius:14px;pointer-events:none;opacity:0;transition:opacity .15s';
      document.body.appendChild(toast);
    }
    toast.textContent = txt; toast.style.opacity = 1;
    clearTimeout(tT); tT = setTimeout(function () { toast.style.opacity = 0; }, 1100);
  }

  /* mira en el centro: solo se ve mientras MIRILLA esta puesta */
  var miraEl = null;
  function mira(on) {
    if (!miraEl) {
      miraEl = document.createElement('div');
      miraEl.id = 'padMira2';
      /* Sam (11 dic 07:20): la mira de 64 px rozaba ARMA a 360x608 (su brazo
         derecho llegaba a x=212 y ARMA empieza en 208). A 56 px el brazo acaba
         justo en 208 y no toca nada; el centro no se mueve. */
      miraEl.style.cssText = 'position:fixed;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;' +
        'pointer-events:none;z-index:11;display:none';
      miraEl.innerHTML = '<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#fff" stroke-width="2"' +
        ' style="filter:drop-shadow(0 0 2px #000)">' +
        '<circle cx="32" cy="32" r="16"/>' +
        '<path d="M32 2v13M32 49v13M2 32h13M49 32h13"/>' +
        '<circle cx="32" cy="32" r="2.2" fill="#fff" stroke="none"/></svg>';
      document.body.appendChild(miraEl);
      miraEl.__padOculto = 1;
    }
    miraEl.style.setProperty('display', on ? 'block' : 'none', 'important');
  }

  /* Sam (11 dic 07:45): el pad no tenia boton de camara; el selector vivia
     enterrado en Ajustes. cycleCam() y setCamView() son del index (camView 0 =
     1a persona, 1 = 3a detras, 2 = 3a delante). El dibujo y la etiqueta del
     boton dicen en cual esta, y se repintan solos por si la vista cambia con
     la tecla V. */
  var camLocal = 0;
  var camEtiqueta = null;   /* etiqueta que se lee del aviso del juego */
  function vistaCam() { return camLocal; }
  /* cycleCam() y setCamView() viven dentro del cierre del index: no estan en
     window, asi que no se pueden llamar desde el pad. Pero la tecla V del
     juego si: su manejador escucha keydown en window y llama a cycleCam(). El
     pad manda esa misma tecla, y se sincroniza leyendo el aviso que el juego
     escribe ("Camara: 1a persona" / "3a persona detras" / "3a persona delante"). */
  /* 11 dic 18:56 · el agente de camara cambio las vistas: ahora son 1RA, 2DA y
     3RA, y el aviso del juego dice "Camara: 1RA", "Camara: 2DA (...)" y
     "Camara: 3RA (atras)". Se leen las PALABRAS del aviso en vez de suponer un
     indice, y se aceptan tambien los avisos viejos ("3a delante"/"3a atras")
     para no romper si alguien vuelve atras.
       devuelve {v, t}: v = 0 (1RA) | 1 (3RA) | 2 (2DA), t = etiqueta del boton */
  function textoCamara() {
    var t = document.getElementById('tip');
    var s = t ? (t.textContent || '') : '';
    if (!s || s.indexOf('mara') < 0) return null;
    var u = s.toUpperCase(), l = s.toLowerCase();
    if (u.indexOf('1RA') >= 0) return { v: 0, t: '1a' };
    if (u.indexOf('2DA') >= 0) return { v: 2, t: (l.indexOf('frente') >= 0 ? '2a al frente' : '2a atras') };
    if (u.indexOf('3RA') >= 0) return { v: 1, t: '3a atras' };
    if (l.indexOf('delante') >= 0) return { v: 2, t: '2a al frente' };
    if (l.indexOf('detr') >= 0) return { v: 1, t: '3a atras' };
    return null;
  }
  function leerTipCamara() {
    var c = textoCamara();
    return c ? c.v : -1;
  }
  function cambiaCamara() {
    camLocal = (camLocal + 1) % 3;
    camEtiqueta = null;
    try {
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV', key: 'v', bubbles: true, cancelable: true }));
    } catch (e) {}
    var v = leerTipCamara();
    if (v >= 0) camLocal = v;
    pintarCamara();
  }
  function pintarCamara() {
    var w = document.querySelector('#padF [data-k="camara"]');
    if (!w) return;
    var info = textoCamara();
    if (info) { camLocal = info.v; camEtiqueta = info.t; }
    var v = camLocal;
    if (!camEtiqueta) camEtiqueta = (v === 0 ? '1a' : (v === 2 ? '2a atras' : '3a atras'));
    var d = w.querySelector('.d'), t = w.querySelector('.t');
    var ico = (v === 0) ? ICO.cam1 : (camEtiqueta.indexOf('frente') >= 0 ? ICO.cam3d : ICO.cam3a);
    if (d && ICO.cam1) d.innerHTML = '<svg viewBox="0 0 24 24">' + ico + '</svg>';
    if (t) t.textContent = camEtiqueta;
  }

  var cambiarArmaN = 0;
  var picarMin = 0, picarT = 0, picarPresionado = false;

  function accion(k, on) {
    if (k === 'camara') {
      if (!on) return;
      cambiaCamara();
      return;
    }
    var a = window.__accion || {}, j = window.__juego, cam = window.__samAvatar && window.__samAvatar.camara;
    try {
      if (k === 'saltar') {
        // Sam (11 dic, 03:16): el doble toque de SALTAR vuela SOLO en creativo.
        if (on) {
          try {
            var mc = window.__w && window.__w.me;
            if (mc && mc.mode === 'creative') {
              var ahora2 = performance.now();
              if (ahora2 - (window.__mcLastJump || 0) < 340) {
                try { if (typeof window.toggleFly === 'function') window.toggleFly();
                      else if (window.__accion && window.__accion.volar) window.__accion.volar(); } catch (e2) {}
              }
              window.__mcLastJump = ahora2;
            }
          } catch (e) {}
        }
        /* Sam (11 dic 05:49): en 5 de 8 mundos el primer toque no saltaba.
           El pad mandaba solo un KeyboardEvent de Space, y cada mundo escucha
           donde quiere (unos en window, otros en document) y ademas el motor
           necesita su pestillo de salto. Ahora, al pulsar: se limpia cualquier
           pulsacion que se haya quedado pegada (pointerup perdido), se llama a
           la accion del propio juego (__accion.salto, que pone el pestillo) y
           se manda el keydown por window Y por document. */
        try {
          if (on) {
            if (window.__accion && window.__accion.salto) { try { window.__accion.salto(false); } catch (e0) {} }
            try { window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ', bubbles: true })); } catch (e0) {}
            try { document.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ', bubbles: true })); } catch (e0) {}
          }
        } catch (e) {}
        try { if (window.__accion && window.__accion.salto) window.__accion.salto(!!on); } catch (e) {}
        try { window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'Space', key: ' ', bubbles: true })); } catch (e) {}
        try { document.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'Space', key: ' ', bubbles: true })); } catch (e) {}
        return;
      }
      if (k === 'disparar') {
        /* 11 dic 18:40 · mientras la piedra se esta cargando no se puede lanzar */
        if (on && cargandoRecarga) { aviso('Cargando piedra...'); return; }
        if (on && a.disparar) { a.disparar(); refrescarMuni(); }
        else if (on) aviso('Disparar no esta en este build');
        return;
      }
      if (k === 'picar') {
        /* 11 dic 10:56: PICAR parecia muerto con un bot cerca. El camino real
           del golpe sostenido es brk.holding, la misma bandera que pone el dedo
           apoyado en el mundo: updateBreaking() la mira cada cuadro y decide
           solo (rompe el bloque de la mira y, si delante hay un mob del motor,
           le pega). El pad llamaba a __accion.picar y NUNCA ponia brk.holding:
           parche-picar lo ponia solo cuando NO habia bot delante, asi que con
           un bot a 3 m no se rompia nada. Ahora se pone aqui, que es el boton,
           y se quita al soltar. */
        if (a.picar) { try { a.picar(!!on); } catch (e) {} }
        else if (on && j && j.minar) { try { j.minar(); } catch (e) {} }
        /* 11 dic 15:12 · Sam toca con el pulgar y rapido. Un toque de 60 ms
           ponia brk.holding en true solo 60 ms, que no da ni para empezar el
           golpe: el bloque no se rompia y el boton parecia muerto. Ahora un
           toque corto mantiene el golpe un minimo de 260 ms, asi que hace lo
           mismo que uno sostenido. Si el dedo sigue apoyado, manda el dedo. */
        try {
          var wb = window.__w;
          if (wb && wb.brk) {
            if (on) {
              picarMin = performance.now() + 260;
              wb.brk.holding = true;
            } else {
              var falta = picarMin - performance.now();
              if (falta > 0) {
                /* parche-picar.js apaga brk.holding en el acto al soltar (lo
                   envuelve por dentro y el pad no lo ve): se vuelve a encender
                   aqui y se apaga al cumplir el minimo. */
                try { wb.brk.holding = true; } catch (e) {}
                clearTimeout(picarT);
                picarT = setTimeout(function () {
                  try { var w2 = window.__w; if (w2 && w2.brk && !picarPresionado) w2.brk.holding = false; } catch (e) {}
                }, falta);
              } else {
                wb.brk.holding = false;
              }
            }
          }
        } catch (e) {}
        return;
      }
      // Sam (11 dic): BOCINA ahora abre el panel de voz (microfono y escuchar,
      // cada uno se silencia por separado) en vez de grabar una nota de voz.
      /* Sam (11 dic 08:17): el chip rojo de arriba a la derecha se quita; el
         microfono que sobrevive es ESTE, el de la izquierda. Hereda todo lo del
         rojo: manda su click al boton real (#bMicYo, que sigue en el DOM pero
         escondido) y el juego ya escribe MIC ON / MIC OFF en nuestra etiqueta. */
      if (k === 'voz') {
        if (!on) return;
        /* 11 dic 14:06: antes se pulsaba #bMicYo y, si el navegador no daba el
           micro, no pasaba NADA y no habia ni aviso. Ahora se comprueba y se
           dice por que. */
        var bm = document.getElementById('bMicYo');
        if (bm) {
          /* se guarda el estado de ANTES: si estaba encendido y el toque lo
             apaga, el aviso tiene que decir "apagado", no "no dio permiso".
             Antes solo miraba el estado final y mentia al apagar. */
          var antesMic = null;
          try { antesMic = (window.__w && window.__w.estadoVoz) ? !!window.__w.estadoVoz().mic : null; } catch (e) {}
          try { bm.click(); } catch (e) {}
          setTimeout(function () {
            try {
              var v = window.__w && window.__w.estadoVoz ? window.__w.estadoVoz() : null;
              if (!v) return;
              if (antesMic === true && !v.mic) aviso('Microfono apagado');
              else if (antesMic === false && v.mic) aviso('Microfono encendido');
              else if (v.mic) aviso('Microfono encendido');
              else if (v.callState !== 'idle') aviso('Microfono: ' + v.callState);
              else aviso('Microfono: el navegador no dio permiso');
            } catch (e) {}
          }, 800);
          return;
        }
        if (window.__vozPanel) { window.__vozPanel(); return aviso('Voz'); }
        return pulsar('bVoice', 'Voz');
      }
      if (k === 'correr') {
        // Igual que el Modo Correr "Auto" de Free Fire: un toque corre y sigue corriendo
        // aunque sueltes; otro toque vuelve a caminar.
        // Causa del boton muerto original: physics() recalcula me.vx/me.vz cada cuadro
        // desde teclas+joystick, asi que empujar() se borraba en el frame siguiente.
        // Se usa la misma tecla que ya da carrera en el juego: ControlLeft.
        if (!on) return;                      // soltar no cambia nada: el modo es de un toque
        corriendoAuto = !corriendoAuto;
        try {
          window.dispatchEvent(new KeyboardEvent(corriendoAuto ? 'keydown' : 'keyup',
            { code: 'ControlLeft', key: 'Control', bubbles: true }));
        } catch (e) {}
        try {
          var be = document.querySelector('#padF [data-k="correr"]');
          if (be) { if (corriendoAuto) be.classList.add('fijo'); else be.classList.remove('fijo'); }
        } catch (e) {}
        // Sam: al apagar correr, el avance automatico se suelta en el acto.
        if (!corriendoAuto && !joyTocado) { var jf = window.__joy; if (jf) { jf.x = 0; jf.y = 0; } }
        return aviso(corriendoAuto ? 'Corriendo: otro toque para parar' : 'Caminando');
      }
      if (!on) return;
      if (k === 'arma') {
        if (j && j.slot && j.slotActual) { var n = j.slot((j.slotActual() + 1) % 9); aviso('Arma ' + (n + 1)); }
        else aviso('Cambiar arma'); return;
      }
      if (k === 'w4') {
        /* puno: la casilla elegida se queda vacia (Sam 05:23) */
        var meP = window.__w && window.__w.me;
        if (meP) {
          if (!meP.hot) meP.hot = [0, 0, 0, 0, 0, 0, 0, 0, 0];
          if (!meP.dur) meP.dur = [0, 0, 0, 0, 0, 0, 0, 0, 0];
          var slP = (typeof meP.slot === 'number') ? meP.slot : 0;
          meP.slot = slP;
          meP.hot[slP] = 0; meP.dur[slP] = 0;
          try { if (window.__w.refreshBar) window.__w.refreshBar(); } catch (e) {}
          var tw = document.querySelectorAll('#padF [data-k^="w"]');
          for (var wi2 = 0; wi2 < tw.length; wi2++) tw[wi2].classList.toggle('fijo', tw[wi2].getAttribute('data-k') === 'w4');
          return aviso('Puno');
        }
        return aviso('Puno: sin juego');
      }
      if (/^w[1-4]$/.test(k)) {
        /* Sam (11 dic 05:23): la fila de arriba son el pico, el hacha y la pala
           de verdad: al tocarlas ponen esa herramienta en la casilla elegida,
           con su durabilidad, igual que sacarla de la MOCHILA. */
        var meW = window.__w && window.__w.me;
        var idT = (k === 'w1') ? 16 : (k === 'w2') ? 17 : 18;
        if (meW) {
          if (!meW.hot) meW.hot = [0, 0, 0, 0, 0, 0, 0, 0, 0];
          if (!meW.dur) meW.dur = [0, 0, 0, 0, 0, 0, 0, 0, 0];
          var slW = (typeof meW.slot === 'number') ? meW.slot : 0;
          meW.slot = slW;
          /* si ya la lleva en la mano no se le repone la durabilidad: solo se
             pone cuando de verdad cambia de herramienta */
          if (meW.hot[slW] !== idT) {
            meW.hot[slW] = idT;
            meW.dur[slW] = (window.TYPES && TYPES[idT] && TYPES[idT].dur) || 60;
          }
          try { if (window.__w.refreshBar) window.__w.refreshBar(); } catch (e) {}
          try { if (window.__w.setHand) window.__w.setHand(); } catch (e) {}
          var todos = document.querySelectorAll('#padF [data-k^="w"]');
          for (var wi = 0; wi < todos.length; wi++) todos[wi].classList.toggle('fijo', todos[wi].getAttribute('data-k') === k);
          return aviso(((window.TYPES && TYPES[idT] && TYPES[idT].n) || 'Herramienta') + ' en la mano');
        }
        return aviso('Herramienta: sin juego');
      }
      /* 11 dic 2026: MIRILLA solo avisaba. Fallaba la camara: el pad cogia
         window.__samAvatar.camara (que en este build no es la del juego) y el
         zoom nunca se aplicaba (medido: fov 75 antes y despues). Ahora usa la
         camara de verdad (window.__w.camera), acerca el campo de vision a 45,
         dibuja una mira en el centro y le dice al juego donde apunta con
         window.setAim: el disparo va a la mira y el margen de acierto sube de
         0,30 a 0,55. */
      if (k === 'apuntar') {
        apuntando = !apuntando;
        var cm = (window.__w && window.__w.camera) || cam;
        if (cm) {
          if (!cm.__fovBase) cm.__fovBase = cm.fov || 75;
          cm.fov = apuntando ? 45 : cm.__fovBase;
          if (cm.updateProjectionMatrix) cm.updateProjectionMatrix();
        }
        try {
          if (window.setAim) window.setAim(apuntando ? Math.round(window.innerWidth / 2) : null,
                                           apuntando ? Math.round(window.innerHeight / 2) : null);
        } catch (e) {}
        try { mira(apuntando); } catch (e) {}
        return aviso(apuntando ? 'Mira fija' : 'Mira normal');
      }
      if (k === 'marcar') {
        /* 11 dic 14:18: este boton solo ponia un cono en el mundo y la marca del
           mapa no se creaba (__w.marks seguia en 0), asi que la ruta no se podia
           usar. Ahora marca de verdad, igual que "Marcar aqui" del mapa grande:
           __w.addMark(me.x, me.z). El cono se queda como senal en el mundo. */
        var Wm = window.__w, mem = Wm && Wm.me, marcaHecha = false;
        if (Wm && typeof Wm.addMark === 'function' && mem) {
          try { Wm.addMark(mem.x, mem.z); marcaHecha = true; } catch (e) {}
        }
        try {
          var T = window.THREE || (window.__THREE__ && window.__THREE__.Mesh ? window.__THREE__ : null), p = j && j.pos(), esc = window.__samAvatar && window.__samAvatar.escena;
          if (T && p && esc) {
            var m = new T.Mesh(new T.ConeGeometry(0.6, 1.6, 12), new T.MeshBasicMaterial({ color: 0xffd23f }));
            m.position.set(p.x, p.y + 2.6, p.z); m.rotation.x = Math.PI; esc.add(m);
          }
        } catch (e) {}
        return aviso(marcaHecha ? 'Marca puesta en el mapa' : 'Marcar: sin mapa');
      }
      /* 11 dic 18:52 · MOCHILA absorbe a CAJA (Sam: se queda el que sabe mas):
         si hay un cofre a menos de 3 bloques lo abre, y si no abre el
         inventario. openChest y structChests los expone __w (index.html 2466 y
         353). */
      if (k === 'inventario') {
        var Wi = window.__w, cofre = null;
        try {
          var sc = Wi && Wi.structChests, mI = Wi && Wi.me;
          if (sc && mI && typeof mI.x === 'number') {
            for (var ic = 0; ic < sc.length; ic++) {
              var cI = sc[ic];
              if (!cI) continue;
              var dxI = cI[0] - mI.x, dyI = cI[1] - mI.y, dzI = cI[2] - mI.z;
              if (dxI * dxI + dyI * dyI + dzI * dzI <= 9) { cofre = cI; break; }
            }
          }
        } catch (e) {}
        if (cofre && typeof Wi.openChest === 'function') {
          try { Wi.openChest(cofre[0], cofre[1], cofre[2]); return aviso('Cofre'); } catch (e) {}
        }
        try {
          if (Wi && Wi.buildInv) Wi.buildInv();
          var inv = document.getElementById('inv');
          if (inv) inv.style.display = 'flex';
        } catch (e) {}
        return aviso('Inventario');
      }
      if (k === 'chat') {
        // Sam: el boton CHAT abre la ventana de conversaciones propia, no la barra
        // nativa del juego (que se come la pantalla con el teclado).
        if (window.__mcChat && window.__mcChat.abrirLista) { window.__mcChat.abrirLista(); return aviso('Chat'); }
        return pulsar('bChat', 'Chat');
      }

      if (k === 'emotes') { if (window.__emote) { window.__emote(); return aviso('Emote'); } return aviso('Emotes: sin accion en este build'); }
      if (k === 'curar') {
        /* 658 · Sam (13 dic): la curación es con botiquín de 4 segundos y hierbas
           recogidas del mundo; la piedra ya no cura. Toda la mecánica vive en
           botiquin.js y aquí sólo se le pregunta. */
        if (window.__mcCurar && typeof window.__mcCurar.usar === 'function') {
          try { return window.__mcCurar.usar(); } catch (e) {}
        }
        return aviso('Curar');
      }
      /* 11 dic 18:40 · RECARGAR: mantener 1 s carga una piedra de la mochila a
         la mano. La municion es del juego (window.__mcMunicion); el pad solo la
         lee y pide. Sin esa interfaz el boton nace apagado y lo dice. */
      if (k === 'recargar') {
        if (!muni()) return aviso('Recargar: el juego no da municion todavia');
        /* 624 · Sam: "le ando dando recargar 5 veces para que recargue 5 veces,
           perdida de tiempo". Un toque llena la mano de golpe con lo que haya
           en la mochila: ya no hay que mantener un segundo ni tocar por piedra. */
        if (on) { if (typeof window.__recargar === 'function') window.__recargar(); else empiezaRecarga(); }
        else cortaRecarga(false);
        return;
      }
      /* 11 dic 18:40 · EVOLUCION: la barra se llena con los aciertos que avisa
         el juego (window.__mcImpacto) y al llenarse abre las dos tarjetas. La
         mejora la aplica el juego (window.__mcEvolucion.elegir). */
      if (k === 'evolucion') {
        if (!on) return;
        if (!hayImpacto()) return aviso('Evolucion: el juego no avisa de los aciertos');
        engancharImpacto();
        if (evol < evolMax) return aviso('Evolucion ' + evol + '/' + evolMax + ': acierta para llenarla');
        return abrirTarjetas();
      }
      /* 11 dic 17:04 · AGACHADO se fusiona en CUERPO (Sam): un solo boton que
         va pie -> agachado -> cuerpo a tierra, cambiando dibujo y color. Se
         quedo el que sabia mas (llegaba al estado 2). */
      if (k === 'cuerpo') {
        if (!on) return;
        var P3 = window.__postura;
        if (!P3) return aviso('Cuerpo a tierra');
        /* 11 dic 18:52 · se usa el ciclo() del juego, que antes de levantarte
           comprueba que cabes de pie (index.html 1034). Antes la cuenta se hacia
           aqui a mano y te dejaba de pie dentro de un bloque. */
        var antes3 = (P3.get() || 0), n3;
        if (typeof P3.ciclo === 'function') {
          n3 = P3.ciclo();
          if (typeof n3 !== 'number') n3 = antes3;
        } else {
          n3 = (antes3 + 1) % 3;
          P3.set(n3);
        }
        var bC = document.querySelector('#padF [data-k="cuerpo"]');
        var ico3 = ['agachar', 'agachar', 'cuerpo'][n3];
        if (bC) {
          bC.classList.toggle('fijo', n3 !== 0);
          var dv3 = bC.querySelector('.d');
          if (dv3 && ICO[ico3]) dv3.innerHTML = '<svg viewBox="0 0 24 24">' + ICO[ico3] + '</svg>';
          var t3 = bC.querySelector('.t');
          /* 11 dic 18:55 · la etiqueta decia AGACHADO tambien de pie (indice 0).
             Ahora cada estado dice lo suyo. */
          if (t3) t3.textContent = ['DE PIE', 'AGACHADO', 'EN EL SUELO'][n3];
        }
        return aviso(n3 === antes3 ? 'No cabes de pie aqui' : ['De pie', 'Agachado', 'Cuerpo a tierra'][n3]);
      }
      /* Sam (11 dic 11:25): los controles nuevos. CAJA abre la mochila,
         PISTOLA dispara, SALTAR y RECARGAR hacen lo mismo que los de siempre y
         CAMBIAR va rotando de arma. */
      if (k === 'mover') return;
    } catch (e) { aviso('Error: ' + (e && e.message)); }
  }
  var apuntando = false, corriendo = 0, corriendoAuto = false, joyTocado = false;
  // Sam (11 dic, 01:30): al apretar CORRER el personaje avanza solo hacia donde
  // esta mirando, sin empujar la rueda. Se empuja el mismo joystick que ya usa
  // physics() (joy.y = -1 es "adelante", igual que la W), solo si la rueda no se toca.
  (function avanceAuto() {
    try {
      requestAnimationFrame(avanceAuto);
      if (!corriendoAuto || joyTocado) return;
      var j = window.__joy;
      if (j && !(j.x === 0 && j.y === -1)) { j.x = 0; j.y = -1; }
    } catch (e) {}
  })();
  function pulsar(id, nombre) {
    var b = document.getElementById(id);
    if (b) { b.click(); aviso(nombre); } else aviso(nombre);
  }

  /* Sam (11 dic 07:56): en horizontal el micro no puede llevar un top fijo,
     porque la fila de armas no esta siempre en el mismo sitio segun el tamano
     de pantalla. Ahora su posicion se DERIVA del rect real de las armas: se
     mide donde quedaron y el micro va fuera de esa caja con 8 px de aire. Si no
     se encuentran las armas, no se toca nada y el micro se queda donde el index
     lo puso (nunca peor que antes). En vertical se mantiene la columna aprobada
     en la v46. */
  function rectArmas() {
    var els = document.querySelectorAll('#padF [data-k="w1"],#padF [data-k="w2"],#padF [data-k="w3"],#padF [data-k="w4"]');
    if (!els.length) els = document.querySelectorAll('#padF [data-k^="w"]');
    var l = 1e9, t = 1e9, r = -1e9, b = -1e9, n = 0;
    for (var i = 0; i < els.length; i++) {
      var e = els[i], st2 = getComputedStyle(e);
      if (st2.display === 'none' || st2.visibility === 'hidden') continue;
      var q = e.getBoundingClientRect();
      if (q.width < 4 || q.height < 4) continue;
      n++;
      if (q.left < l) l = q.left;
      if (q.top < t) t = q.top;
      if (q.right > r) r = q.right;
      if (q.bottom > b) b = q.bottom;
    }
    return n ? { left: l, top: t, right: r, bottom: b } : null;
  }
  function chocaZona(z) {
    var W = window.innerWidth, H = window.innerHeight;
    if (z.left < 4 || z.top < 4 || z.right > W - 4 || z.bottom > H - 4) return true;
    var cruza = function (q) { return !(z.right <= q.left || z.left >= q.right || z.bottom <= q.top || z.top >= q.bottom); };
    var pf = document.querySelectorAll('#padF .pf');
    for (var i = 0; i < pf.length; i++) {
      var s2 = getComputedStyle(pf[i]);
      if (s2.display === 'none' || s2.visibility === 'hidden') continue;
      var q = pf[i].getBoundingClientRect();
      if (q.width < 4 || q.height < 4) continue;
      if (cruza(q)) return true;
    }
    /* bMicYo NO va en la lista: es el boton de dentro de #vozDock, y si se
       mira, el propio micro bloquea el hueco al que se quiere mover. */
    var ids = ['mcSalir2', 'ambQ', 'hud', 'plist', 'mm'];
    for (var j = 0; j < ids.length; j++) {
      var e2 = document.getElementById(ids[j]);
      if (!e2 || getComputedStyle(e2).display === 'none') continue;
      var q2 = e2.getBoundingClientRect();
      if (q2.width < 4 || q2.height < 4) continue;
      if (cruza(q2)) return true;
    }
    return false;
  }
  /* Sam (11 dic 08:15): el chip rojo MIC APAGADO de arriba a la derecha es el
     microfono que YA existia (vozDock, del index). El MIC OFF del pad y el
     naranja de voz eran de mas, asi que se van: el pad ya no tiene boton de
     micro, y el naranja se esconde. El chip rojo no se toca ni se tapa.
     Lo unico que se recoloca es la fila de armas: baja para empezar DEBAJO del
     chip y debajo del aviso, en vez de encimarse. */
  function aplicarVoz() { try { colocaMicro(); } catch (e) {} }
  /* el aviso del juego manda a tocar el microfono de la derecha, que ya no
     existe: se reescribe para que mande al boton MIC del pad, a la izquierda */
  function arreglaAvisoVoz() {
    if (window.__padAvisoVoz) return;
    var t = document.getElementById('tip');
    if (!t) return;
    window.__padAvisoVoz = 1;
    try {
      new MutationObserver(function () {
        var s2 = t.textContent || '';
        if (s2.indexOf('derecha') >= 0 && s2.indexOf('voz') >= 0) {
          t.textContent = 'Toca MIC (izquierda) para activar la voz';
        }
      }).observe(t, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }
  /* Sam (11 dic 10:24): el boton del DRON lleva la FIGURA de un dron, no la
     palabra. El boton es de drones.js: aqui solo se le cambia el contenido, sin
     tocar tamano (56x44), posicion, color ni su click, que abre el panel. */
  function figuraDron() {
    var dr = document.querySelector('[aria-label^="Drones"]');
    if (!dr || dr.__dronFig) return;
    dr.__dronFig = 1;
    /* pictograma del dron tal cual lo mando coordinacion (dron-icono.svg,
       viewBox 0 0 44 44, trazo blanco 2,8): cuatro helices, dos brazos en aspa
       y cuerpo central. Se mete dentro del mismo boton, sin tocar su tamano, su
       posicion ni su click. */
    /* Dibujo NUEVO (Sam, 11 dic 12:05: nada de reusar el pictograma viejo).
       Mismo lenguaje que los 17: blanco puro #fff, formas rellenas y gruesas,
       viewBox 44x44. Cuadricoptero visto desde arriba: aspa, cuatro rotores y
       cuerpo. */
    var fig = '<g fill="#fff">' +
      '<rect x="20.1" y="6.6" width="3.8" height="30.8" rx="1.9"/>' +
      '<rect x="6.6" y="20.1" width="30.8" height="3.8" rx="1.9"/>' +
      '<circle cx="9.4" cy="9.4" r="4.8"/>' +
      '<circle cx="34.6" cy="9.4" r="4.8"/>' +
      '<circle cx="9.4" cy="34.6" r="4.8"/>' +
      '<circle cx="34.6" cy="34.6" r="4.8"/>' +
      '<rect x="15.4" y="17.9" width="13.2" height="8.2" rx="3.4"/>' +
      '</g>';
    dr.innerHTML = '<svg viewBox="0 0 44 44" width="32" height="32" style="display:block;overflow:visible">' + fig + '</svg>';
    dr.style.padding = '0';
    dr.style.minWidth = '0';
    dr.style.width = '56px';
    dr.style.display = 'flex';
    dr.style.alignItems = 'center';
    dr.style.justifyContent = 'center';
  }

  function colocaMicro() {
    arreglaAvisoVoz();
    try { figuraDron(); } catch (e) {}
    var st = document.getElementById('padVozLugar');
    if (!st) return;
    /* el naranja de voz ya no hace falta: el microfono de verdad es el chip rojo */
    /* el DRON es un boton del juego (drones.js). drones.js le escribe left y
       top en linea, y eso borra cualquier important en linea; por eso va en la
       hoja con important. Pegado a la izquierda de EVOLUCION, abajo casi al
       centro, con 12 px de aire. */
    var drCss = '';
    /* Sam (11 dic 10:03): el DRON va pegado a la IZQUIERDA DEL BOTON CURAR.
       Antes se colgaba de EVOLUCION. Se mide el CIRCULO de CURAR (no su caja
       con la etiqueta) y se pone a 12 px a su izquierda, con el mismo alto; si
       asi se metiera debajo de la barra de casillas, se sube lo justo para
       dejar 8 px de aire con la barra. */
    var cur = document.querySelector('#padF [data-k="curar"]');
    var dr = document.querySelector('[aria-label^="Drones"]');
    if (cur) {
      var cdd = cur.querySelector('.d') || cur;
      var re = cdd.getBoundingClientRect();
      /* el boton del dron mide 56, no 44: se mide su ancho REAL y se reserva
         ese, o el aire de 12 px se lo come el boton. */
      var dw = 56, dh = 44;
      if (dr) {
        var r0 = dr.getBoundingClientRect();
        if (r0.width > 4) dw = Math.round(r0.width);
        if (r0.height > 4) dh = Math.round(r0.height);
      }
      if (re.width > 4) {
        /* 11 dic 10:32: en VERTICAL la formula de "a la izquierda de CURAR"
           caia encima de la columna del medio (RECARGAR). Ahora el hueco se
           COMPRUEBA antes de escribir la regla, con chocaZona(), que ya mira
           todos los botones del pad, la barra, el mapa y los chips. Se prueban
           unos cuantos huecos alrededor de CURAR y, si ninguno esta libre, no
           se escribe la regla y el boton se queda donde lo pone drones.js. */
        var W2 = window.innerWidth, H2 = window.innerHeight;
        var cabe = function (l, t) {
          if (l < 4 || t < 4 || l + dw > W2 - 4 || t + dh > H2 - 4) return false;
          try { return !chocaZona({ left: l, top: t, right: l + dw, bottom: t + dh }); } catch (e) { return false; }
        };
        var barra = document.getElementById('bar');
        var rb2 = barra ? barra.getBoundingClientRect() : null;
        var L0 = Math.round(re.left - 12 - dw);
        var T0 = Math.round(re.top + (re.height - dh) / 2);
        if (rb2 && rb2.width > 40 && T0 + dh > rb2.top - 8) T0 = Math.round(rb2.top - 8 - dh);
        var cands = [
          [L0, T0],
          [L0, T0 - dh - 8],
          [L0, T0 + dh + 8],
          [Math.round(re.left), Math.round(re.top - dh - 8)],
          [Math.round(re.left), Math.round(re.bottom + 8)],
          [Math.round(re.left - 12 - dw), Math.round(re.top - dh - 8)]
        ];
        for (var ci = 0; ci < cands.length; ci++) {
          if (cabe(cands[ci][0], cands[ci][1])) {
            drCss = '[aria-label^="Drones"]{left:' + cands[ci][0] + 'px!important;' +
              'top:' + cands[ci][1] + 'px!important;' +
              'right:auto!important;bottom:auto!important}';
            break;
          }
        }
      }
    }
    /* 11 dic 16:54 · La ✕ de salir (#mcSalir) estaba en la lista de ocultos y
       Sam se quedaba atrapado en el mundo. No es un boton del pad viejo: es la
       salida. Se saca de la lista y se le fija sitio y tamano propios, porque
       su propio script la esconde cada segundo mientras #bMenu este oculto (y
       #bMenu lo oculta el pad). Medido: en 8,8 se cruzaba con el minimapa
       (#mm, 4,4 94x94), asi que va a su derecha, en x 104. */
    /* 11 dic 17:01 · RETIRADO el movimiento de #ambQ. El probador lo midio
       arriba a la derecha (731-792, y 52-74) en la pagina publicada, pero
       combate-hud.js lo fuerza a la tira de la izquierda con !important
       (left 8, top 30%+92, 40x40), en columna con #bPos, #bTex, #bDron,
       #bAcc, #mcSalir y #bVoice. Moverlo a ciegas rompe esa columna. Primero
       hay que medir donde cae de verdad en el mundo de Sam y despues mover. */
    /* 11 dic 17:03 · Medido: combate-hud.js solo corre con ?w=fortnite
       (linea 9: `if (MUNDO !== 'fortnite') return;`). En el mundo principal,
       donde Sam juega, ese archivo no se ejecuta y su tira con estilo en linea
       no existe; ahi #ambQ se queda donde lo pone ambiente.js, arriba a la
       derecha (731-792, y 52-74), justo debajo de #bFS (760-794, y 44-78). Por
       eso el movimiento si vale en el mundo principal. En fortnite no molesta:
       alli manda el estilo en linea con !important de combate-hud. */
    var cssAmb = '#ambQ{right:74px!important;left:auto!important;top:52px!important;z-index:2147482999!important}';
    var cssSalir = '#mcSalir{display:flex!important;position:fixed!important;left:104px!important;top:8px!important;' +
      'right:auto!important;bottom:auto!important;width:44px!important;height:44px!important;min-height:44px!important;' +
      'z-index:12!important;border-radius:50%!important;background:rgba(0,0,0,.55)!important;' +
      'border:3px solid rgba(255,255,255,.6)!important;align-items:center!important;justify-content:center!important;' +
      'padding:0!important;touch-action:manipulation!important}';
    st.textContent = '#vozDock{display:none!important}' + cssSalir + cssAmb + drCss;
  }
  window.__padMicroDebug = function () {
    var A = rectArmas(), out = { modo: modo(), armas: A, regla: (document.getElementById('padVozLugar') || {}).textContent || '', cands: [] };
    if (!A) return out;
    var W = window.innerWidth, H = window.innerHeight, MW = 104, MH = 39, GAP = 8, BOT = 48;
    var cs = [
      [A.left, A.bottom + GAP], [A.left + (A.right - A.left) / 2 - MW / 2, A.bottom + GAP], [A.right - MW, A.bottom + GAP],
      [A.left, A.top - GAP - MH], [A.right - MW, A.top - GAP - MH], [A.left - GAP - MW, A.top]
    ];
    for (var i = 0; i < cs.length; i++) {
      var x = Math.round(Math.max(6, Math.min(W - MW - 6, cs[i][0])));
      var y = Math.round(Math.max(6, Math.min(H - MH - 6, cs[i][1])));
      var z = { left: x - GAP - BOT, top: y, right: x + MW, bottom: y + MH };
      out.cands.push({ i: i, z: z, choca: chocaZona(z) });
    }
    return out;
  };

  function montar() {
    css();
    var m = modo();
    modoActual = m;
    /* 15 dic 2026 - Sam: el juego no tiene nada en vertical. Se borro la
       rama vertical entera (tabla RETRATO, modo 'retrato' y sus cuentas):
       el pad solo existe en horizontal. */
    BOT = PAISAJE; VW = 1600; VH = 720;
    var z = document.getElementById('padF');
    if (!z) { z = document.createElement('div'); z.id = 'padF'; document.body.appendChild(z); }
    /* 11 dic 18:30 · En RETRATO los botones van en % de #padF, y el alto de #padF
       solo lo ponia colocar(): hasta esa pasada el alto era 0 y todo lo que va en
       % de alto nacia pegado arriba (el boton de camara entre ellos). El alto se
       pone aqui, al crear, con la misma cuenta que colocar(), asi la posicion
       final esta en el atributo desde el primer frame y no depende de un repaso. */
    z.innerHTML = '';
    BOT.forEach(function (b) {
      var w = document.createElement('div');
      w.className = 'pf' + (b.k === 'disparar' ? ' grande' : '') + (b.k === 'mover' ? ' mover' : '');
      w.dataset.k = b.k;
      if (b.hueco) { w.id = 'padHuecoMundo'; w.setAttribute('data-hueco', 'mundo'); w.style.display = 'none'; }
      if (b.k === 'disparar' && !(window.__accion && window.__accion.disparar)) w.className += ' off';
      /* 11 dic 18:40 · sin la interfaz del juego estos dos no pueden hacer nada:
         se apagan y el toque lo dice. Nada de contadores de mentira. */
      if (b.k === 'recargar' && !muni()) w.className += ' off';
      /* 11 dic 18:47 · RECARGAR necesita saber cuando se suelta el dedo aunque el
         cableado general no mande accion(k,false): sin esto la carga de 1 s se
         completaba sola despues de un toque corto y cargar() corria dos veces. */
      if (b.k === 'recargar') {
        ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'].forEach(function (ev) {
          w.addEventListener(ev, function () { try { cortaRecarga(false); } catch (e) {} }, false);
        });
        window.addEventListener('blur', function () { try { cortaRecarga(false); } catch (e) {} });
        document.addEventListener('visibilitychange', function () { if (document.hidden) { try { cortaRecarga(false); } catch (e) {} } });
      }
      if (b.k === 'evolucion' && !hayImpacto()) w.className += ' off';
      var esc = (m === 'paisaje');
      var bx = b.x;
      if (esc) {
        // Sam: la columna izquierda al ras del borde izquierdo y la derecha al ras
        // del borde derecho, a la misma altura, corriendo el grupo completo.
        if (GRUPO_IZQ.indexOf(b.k) >= 0) bx += -70;
        else if (GRUPO_DER.indexOf(b.k) >= 0) bx += 85;
      }
      w.style.left = (esc ? (bx / 800 * 100) + 'vw' : (b.x / VW * 100) + '%');
      w.style.top  = (esc ? (b.y / 360 * 100) + 'vh' : (b.y / VH * 100) + '%');
      w.style.fontSize = esc ? '1.05vw' : (b.s * 0.16) + 'px';
      var d = document.createElement('div');
      d.className = 'd';
      var lado = esc ? (b.s / 800 * 100) + 'vw' : (b.s / VW * 100) + 'vw';
      d.style.width = lado;
      d.style.height = lado;
      d.style.minWidth = '30px'; d.style.minHeight = '30px';
      var ff = FFICO[b.k];
      if (b.hueco) {
        /* el circulo y el aro son los del pad; el dibujo lo pone el mundo */
      } else if (ff) {
        w.classList.add('svgico');
        d.innerHTML = '<img src="iconos/ff/' + ff + '" alt="">';
      } else if (b.k === 'mover') {
        d.innerHTML = '<span class="kn" style="position:absolute;width:34%;height:34%;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 1px 4px rgba(0,0,0,.6);transition:transform .05s"></span>';
      } else {
        d.innerHTML = '<svg viewBox="0 0 24 24">' + ICO[b.ic] + '</svg>';
      }
      /* un boton APAGADO se come su propio toque, en burbuja */
      if (w.className.indexOf('off') >= 0) {
        d.style.pointerEvents = 'auto';
        ['pointerdown','pointerup','pointercancel','pointermove','touchstart','touchmove','touchend','mousedown','mouseup','click','contextmenu'].forEach(function (tn) {
          d.addEventListener(tn, function (e) { e.preventDefault(); e.stopPropagation(); }, false);
        });
      }
      var t = document.createElement('div');
      t.className = 't'; t.textContent = b.n;
      w.appendChild(d); w.appendChild(t);
      w.__mcListo = 1;   /* sello: este boton tiene oyentes (lo mira vigiaPad) */
      d.addEventListener('pointerdown', function (e) {
        e.preventDefault(); e.stopPropagation();
        /* si la palanca se quedo con una captura vieja, se suelta aqui */
        try {
          var mz = document.querySelector('#padF [data-k="mover"] .d');
          if (mz && mz.hasPointerCapture && mz.hasPointerCapture(e.pointerId)) mz.releasePointerCapture(e.pointerId);
        } catch (x) {}
        w.classList.add('on');
        try { d.setPointerCapture(e.pointerId); d.__mcCap = e.pointerId; } catch (x) {}
        accion(b.k, 1);
      });
      var fin = function (e) {
        /* el pointerup no se cortaba y subia hasta el documento, donde el juego
           lo lee como un toque en el mundo. Se corta SOLO cuando el evento es
           del propio boton: fin tambien cuelga de otros sitios. */
        if (e && e.currentTarget === d) { try { e.preventDefault(); e.stopPropagation(); } catch (x) {} }
        /* 11 dic 14:06: aqui habia un `if (!w.classList.contains('on')) return;`
           y era el fallo del pico: si el 'on' ya lo habia quitado otro camino
           (pointerleave, el repaso de clases, un cancel), esta salida se comia
           el accion(k,0) y brk.holding se quedaba en true PARA SIEMPRE. El
           juego seguia rompiendo bloque tras bloque, el personaje se caia en el
           agujero y acababa dentro del terreno. Soltar tiene que soltar
           siempre: accion(k,0) es idempotente. */
        w.classList.remove('on');
        accion(b.k, 0);
      };
      if (b.k === 'mover') {
        var joy = function (e) {
          joyTocado = true;
          var r = d.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          var dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
          var m = Math.sqrt(dx * dx + dy * dy); if (m > 1) { dx /= m; dy /= m; }
          // Con CORRER activo se lleva el joystick al tope de su direccion: el juego
          // solo da carrera cuando el recorrido pasa de 0.93, y el pulgar casi nunca
          // llega al borde. No cambia la direccion, solo la magnitud.
          if (corriendoAuto && m > 0.12) {
            var mm = Math.sqrt(dx * dx + dy * dy);
            if (mm > 0.001) { dx /= mm; dy /= mm; }
          }
          var j = window.__joy; if (j) { j.x = dx; j.y = dy; }
          var kn = d.querySelector('.kn');
          if (kn) kn.style.transform = 'translate(' + (dx * r.width * 0.26) + 'px,' + (dy * r.height * 0.26) + 'px)';
        };
        var ptrJoy = null;
        d.addEventListener('pointerdown', function (e) {
          e.preventDefault(); e.stopPropagation(); w.classList.add('on');
          ptrJoy = e.pointerId;
          try { d.setPointerCapture(e.pointerId); } catch (x) {}
          joy(e);
        });
        d.addEventListener('pointermove', function (e) { if (w.classList.contains('on')) { e.preventDefault(); e.stopPropagation(); joy(e); } });
        var soltar = function (e) {
          /* la palanca tampoco cortaba su pointerup. OJO: soltar cuelga tambien
             del documento en captura, asi que el corte va solo cuando el evento
             es del propio joystick. Si se cortara desde el documento, se comeria
             TODOS los pointerup de la pagina. */
          if (e && e.currentTarget === d) { try { e.preventDefault(); e.stopPropagation(); } catch (x) {} }
          w.classList.remove('on');
          joyTocado = false;
          var j = window.__joy; if (j) { j.x = 0; j.y = 0; }
          var kn = d.querySelector('.kn'); if (kn) kn.style.transform = '';
          /* Sam (11 dic 08:45): despues de arrastrar la palanca el pad dejaba de
             responder. La captura de puntero se quedaba con el puntero y todos
             los toques siguientes iban a la palanca. Se suelta aqui, y ademas en
             blur y con un pointerup de documento por si el dedo acaba fuera. */
          if (ptrJoy !== null) {
            try { if (d.hasPointerCapture && d.hasPointerCapture(ptrJoy)) d.releasePointerCapture(ptrJoy); } catch (x) {}
            ptrJoy = null;
          }
        };
        d.addEventListener('pointerup', soltar); d.addEventListener('pointercancel', soltar);
        window.addEventListener('blur', soltar);
        document.addEventListener('pointerup', soltar, true);
        /* si se pierde la captura (por ejemplo al abrirse la paleta de la
           MOCHILA encima) el pointerup no llega y la rueda se queda pegada
           hasta el siguiente toque; aqui se suelta igual */
        d.addEventListener('lostpointercapture', soltar);
        document.addEventListener('visibilitychange', function () { if (document.hidden) soltar(); });
      } else {
      d.addEventListener('pointerup', fin);
      d.addEventListener('pointercancel', fin);
      d.addEventListener('pointerleave', fin);
      }
      z.appendChild(w);
    });
    colocar();
    try { colocarEmotes(); } catch (e) {}
    /* 11 dic 18:44 · la municion y la barra se enganchan al montar tambien: el
       pad no siempre se monta por arrancar() */
    try { engancharImpacto(); refrescarMuni(); pintarEvolucion(); } catch (e) {}
    /* los botones recien montados se aislan ya: antes habia hasta 3 s en los que
       el toque llegaba al mundo */
    try { if (window.__mcAislar) window.__mcAislar(); } catch (e) {}
    /* red de seguridad por DELEGACION, en BURBUJA (nunca en captura: cortar en
       un ancestro durante la captura deja al boton sin evento y mata el pad).
       Solo actua si el manejador bueno no corrio (defaultPrevented false). */
    try {
      if (!z.__padDelegado) {
        z.__padDelegado = 1;
        z.addEventListener('pointerdown', function (e) {
          if (e.defaultPrevented) return;
          var t2 = (e.target && e.target.closest) ? e.target.closest('[data-k]') : null;
          if (!t2) return;
          var k = t2.dataset.k;
          try { e.preventDefault(); } catch (x) {}
          t2.classList.add('on');
          try { accion(k, 1); } catch (x) {}
          var suelta = function () {
            t2.classList.remove('on');
            try { accion(k, 0); } catch (x) {}
          };
          document.addEventListener('pointerup', suelta, { once: true, capture: true });
          document.addEventListener('pointercancel', suelta, { once: true, capture: true });
        }, false);
      }
    } catch (e) {}
  }

  /* 11 dic 17:27 · El publicador midio que el boton de arma "1" (el de mas a
     la derecha) queda debajo de #bFS, el de pantalla completa, que pone
     index.html: tocar el arma 1 abria pantalla completa. #bFS no es mio, asi
     que el pad lo mide y corre la fila de armas a la izquierda lo justo para
     no pisarlo, igual que ya esquiva mcSalir2, ambQ, hud, plist y mm.
     Se usa transform para no pelear con el left en % de la tabla. */
  function esquivaPantalla() {
    try {
      var ids = ['w1', 'w2', 'w3', 'w4'], i, e;
      /* 1) ALTURA: la fila va en la misma fila que la X de cerrar (Sam). Se mide
         la X y se centra la fila con ella. Va ANTES del esquive de #bFS porque
         si #bFS no existe no hay que salir sin alinear. */
      /* 11 dic 17:53 · La X que Sam ve y toca es mcSalir2 (arriba a la DERECHA,
         34x34 en 760,6 a 800x360), no #mcSalir, que es el boton viejo y el pad
         lo oculta. Alinear contra el oculto era medir el elemento equivocado:
         por eso la fila seguia cayendo por debajo. Se prefiere mcSalir2. */
      /* 11 dic 17:59 · La altura de la fila de armas NO se corrige en tiempo de
         ejecucion: colocar() reescribe top en % (y en vertical en px) y cualquier
         correccion por pasada oscila. Se fija en la TABLA, que es donde el pad
         decide posiciones: PAISAJE y=3 (mcSalir2 esta en y 6, 34x34) y RETRATO
         y=0 (mcSalir2 esta en y 3, 30x30). */
      /* 2) HORIZONTAL: si #bFS esta, la fila se corre a la izquierda lo justo.
         Se mide con el corrimiento puesto y solo se aumenta si todavia toca. */
      var fs = document.getElementById('bFS');
      var x2 = document.getElementById('mcSalir2');
      if (x2 && (getComputedStyle(x2).display === 'none' || getComputedStyle(x2).visibility === 'hidden')) x2 = null;
      if (!fs && !x2) { window.__padEsquiva = 0; for (i = 0; i < ids.length; i++) { e = document.querySelector('#padF [data-k="' + ids[i] + '"]'); if (e) e.style.transform = ''; } return; }
      var r = null;
      if (fs) {
        var cf = getComputedStyle(fs);
        if (cf.display !== 'none' && cf.visibility !== 'hidden') {
          var rf = fs.getBoundingClientRect();
          if (rf.width >= 4 && rf.height >= 4) r = rf;
        }
      }
      /* 11 dic 17:53 · la X visible (mcSalir2) tambien cuenta: si la fila queda
         debajo, la tapa. Se corre a la izquierda igual que por #bFS. */
      if (x2) {
        var rx2 = x2.getBoundingClientRect();
        if (rx2.width >= 4) {
          if (!r) r = rx2;
          else r = { left: Math.min(r.left, rx2.left), right: Math.max(r.right, rx2.right), top: Math.min(r.top, rx2.top), bottom: Math.max(r.bottom, rx2.bottom) };
        }
      }
      if (!r) return;
      var GAP = 8;
      var off = window.__padEsquiva || 0;
      var peor = 0;
      for (i = 0; i < ids.length; i++) {
        e = document.querySelector('#padF [data-k="' + ids[i] + '"]');
        if (!e) continue;
        var q = e.getBoundingClientRect();
        if (q.right > r.left - GAP && q.left < r.right && q.bottom > r.top && q.top < r.bottom) {
          var dd = q.right - r.left + GAP;
          if (dd > peor) peor = dd;
        }
      }
      if (peor > 0 && off < 160) { off = Math.min(160, off + Math.ceil(peor)); window.__padEsquiva = off; }
      for (i = 0; i < ids.length; i++) {
        e = document.querySelector('#padF [data-k="' + ids[i] + '"]');
        if (e) e.style.transform = off ? 'translateX(-' + Math.round(off) + 'px)' : '';
      }
    } catch (e) {}
  }
  /* 15 dic 2026 · Sam: a 844x390 EMOTES salia cortado por el borde izquierdo
     (se leia "OTES" y media cara). El circulo cabia, pero la ETIQUETA es mas
     ancha que el circulo y la caja se sale. Aqui se mide la caja entera de
     cada boton, etiqueta incluida, y se empuja lo justo para que quede dentro
     con 4 px de aire. No cambia tamanos ni posiciones relativas. */
  function dentroDePantalla() {
    var W = window.innerWidth, H = window.innerHeight;
    var ns = document.querySelectorAll('#padF .pf');
    for (var i = 0; i < ns.length; i++) {
      var e = ns[i];
      var cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') { e.style.marginLeft = '0px'; continue; }
      var r = e.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      /* la ETIQUETA es mas ancha que el circulo y se sale de la caja: cuenta
         como parte del boton (medido: MOCHILA a 844x390 tenia la caja en
         4..40 y la palabra empezaba en -6, cortada por el canto). */
      var t = e.querySelector('.t');
      var l = r.left, rr = r.right;
      if (t) {
        var rt = t.getBoundingClientRect();
        if (rt.width > 2) { l = Math.min(l, rt.left); rr = Math.max(rr, rt.right); }
      }
      var corr = 0;
      if (l < 4) corr = 4 - l;
      else if (rr > W - 4) corr = (W - 4) - rr;
      e.style.marginLeft = corr ? Math.round(corr) + 'px' : '0px';
    }
    /* BAJARTE y MANEJAR son pastillas del teclado de carro */
    [document.getElementById('pcBajar'), document.getElementById('pcManejar')].forEach(function (b) {
      if (!b) return;
      var cs2 = getComputedStyle(b);
      if (cs2.display === 'none') return;
      var r2 = b.getBoundingClientRect();
      if (r2.width < 4) return;
      var c2 = 0;
      if (r2.left < 4) c2 = 4 - r2.left;
      else if (r2.right > W - 4) c2 = (W - 4) - r2.right;
      b.style.marginLeft = c2 ? Math.round(c2) + 'px' : '0px';
    });
  }
  window.__padDentro = dentroDePantalla;

  function colocar() {
    /* 15 dic 2026 - solo horizontal. Antes habia aqui una rama entera de
       retrato (BOT = RETRATO, VW 900 x VH 1800, reescalado en px, filas
       compactas y empujones de borde). Se borro completa: no queda ninguna
       cuenta que dependa de la orientacion. */
    var m = modo();
    try { aplicarVoz(); } catch (e) {}
    if (m !== modoActual) { modoActual = m; BOT = PAISAJE; VW = 1600; VH = 720; montar(); return; }
    var z = document.getElementById('padF');
    if (!z) return;
    z.style.top = '0px'; z.style.height = '100%';
    try { dentroDePantalla(); } catch (e) {}
  }

  /* Sam (11 dic 07:27): el micro del panel de voz (#vozDock, del index) llego
     encima de las armas, asi que se mueve el micro, no las armas. Se va a la
     esquina derecha, debajo del ✕ de salir: 8 px del borde y top 126. No va
     pegado al ✕ porque en 274-352 / 84-122 vivia el control propio, y mas arriba
     EMOTES elige a veces ese hueco (a 390x844 lo hacia: 1152 px2 encima del
     micro). En y=126 no lo pisa nada, ni el ✕, ni CONTROL, ni EMOTES, ni las
     armas. El boton naranja de activar voz (#bVoice, tambien del index) se pone
     a su izquierda, en la misma fila, con 8 px de aire: 8 (borde) + 104 (micro)
     + 8 = 120 px desde la derecha; ahi no toca CURAR (18 px2 antes), ni MARCAR
     ni EVOLUCION (104 y 533 px2 antes). placeVoice() le escribe right y top en
     linea cada segundo y eso le gana a cualquier estilo en linea; por eso las
     dos reglas van en una hoja con important, que si le gana. */
  function apartaVoz() {
    if (document.getElementById('padVozLugar')) return;
    var st = document.createElement('style');
    st.id = 'padVozLugar';
    /* Sam (11 dic 07:42): la columna derecha necesita aire. Media acaba en y=80,
       el control propio iba de 84 a 122 y el micro estaba en 126: 4 px de aire que
       se ven como si se tocaran. El micro baja a 132 y quedan 10 px con CONTROL.
       Media y CONTROL no se tocan: son de ambiente.js y de capa-comun.js. */
    (document.head || document.documentElement).appendChild(st);
    aplicarVoz();
  }

  /* ==========================================================================
     2026-12-11 · Hueco para los botones propios de cada mundo.
     El pad deja un boton vacio y oculto (id="padHuecoMundo", data-hueco="mundo")
     en el hueco libre que hay junto al pulgar derecho. Un archivo del mundo lo
     llena asi, sin tocar el pad:
        window.__mcHuecoMundo.poner({
          etiqueta: 'TELARANA',
          icono: 'iconos/mundos/telarana.svg',   // o  svg: '<svg ...>...</svg>'
          alPulsar: function (pulsado) { ... }    // pulsado=true al bajar, false al soltar
        });
        window.__mcHuecoMundo.quitar();           // lo vacia y lo vuelve a ocultar
        window.__mcHuecoMundo.caja();             // {x,y,w,h} en pixeles de pantalla
        window.__mcHuecoMundo.ocupado();          // true si ya hay algo puesto
     El circulo, el aro, el tono y el corte del toque son los del pad: el boton
     se ve igual que los otros 24.
     ========================================================================== */
  function apiHueco() {
    window.__mcHuecoMundo = {
      poner: function (o) {
        o = o || {};
        var w = document.getElementById('padHuecoMundo');
        if (!w) return false;
        var d = w.querySelector('.d'), t = w.querySelector('.t');
        if (!d) return false;
        d.innerHTML = '';
        w.classList.remove('svgico');
        if (o.icono) {
          var im = document.createElement('img');
          im.src = o.icono; im.alt = '';
          d.appendChild(im); w.classList.add('svgico');
        } else if (o.svg) {
          d.innerHTML = o.svg;
        }
        if (t) t.textContent = o.etiqueta || '';
        w.__accion = (typeof o.alPulsar === 'function') ? o.alPulsar : null;
        w.style.display = '';
        return true;
      },
      quitar: function () {
        var w = document.getElementById('padHuecoMundo');
        if (!w) return;
        var d = w.querySelector('.d'), t = w.querySelector('.t');
        if (d) d.innerHTML = '';
        if (t) t.textContent = '';
        w.__accion = null;
        w.classList.remove('svgico');
        w.style.display = 'none';
      },
      caja: function () {
        var w = document.getElementById('padHuecoMundo');
        if (!w) return null;
        var r = w.getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
      },
      ocupado: function () {
        var w = document.getElementById('padHuecoMundo');
        return !!(w && w.style.display !== 'none');
      }
    };
  }

  /* ==========================================================================
     11 dic 14:06 · Red de seguridad de los botones que se quedan pegados.
     1) PICAR: si brk.holding queda en true sin dedo encima, se suelta. Antes
        una pulsacion perdida dejaba al personaje picando solo, cayendose en su
        propio agujero hasta quedar enterrado.
     2) RESCATE: si el cuerpo y la cabeza del personaje estan dentro de bloques
        (enterrado), se le sube a la primera casilla libre. Se puede pedir a mano
        manteniendo SALTAR 1,2 s. No toca nada si esta en pie normal.
     3) BOCINA: si el toque no cambia estadoVoz().mic, se avisa del motivo en vez
        de no hacer nada.
     4) DISPARAR: la clase 'off' se revisa cada segundo, no solo al montar.
     ========================================================================== */
  /* ==========================================================================
     11 dic 15:38 · El pad se quedaba sordo y solo lo arreglaba recargar.
     No consegui reproducirlo con 800 toques sinteticos, asi que cierro las dos
     unicas formas en que el pad puede quedarse sin responder el solo:
       a) un dedo fantasma: si se pierde un pointerup, el pad cree que hay un
          dedo apoyado y las capturas de puntero se quedan pegadas;
       b) botones sin oyentes: si #padF se rehizo a medias, los botones estan
          en pantalla pero nadie los escucha.
     Un vigilante cada 1,2 s limpia lo primero y remonta lo segundo.
     ========================================================================== */
  var dedos = {};          /* pointerId -> cuando bajo */
  function vigiaPad() {
    try {
      var ahora = performance.now(), k;
      /* dedos que llevan demasiado "abajo". En el joystick caminar 10 s es
         normal (45 s de margen); en cualquier otro boton un dedo quieto 8 s es
         un pointerup perdido, y se suelta. */
      /* 11 dic 16:52 · El joystick ya NO se rescata por reloj. Un dedo quieto
         sobre el stick no manda pointermove, y es imposible distinguirlo de un
         pointerup perdido mirando solo eventos: con el tope de 45 s el pad
         soltaba el stick con el dedo apoyado y el personaje dejaba de andar
         (el fallo de "deja de caminar" a los minutos). El stick se suelta con
         pointerup, pointercancel, lostpointercapture, blur y visibilitychange,
         que son los caminos reales. El reloj se queda solo para los botones
         momentaneos, que si son un toque corto. */
      for (k in dedos) {
        var d0 = dedos[k], tope = (d0 && d0.mover) ? 0 : 8000;
        var t0 = (d0 && d0.t) || 0;
        if (tope > 0 && ahora - t0 > tope) { delete dedos[k]; }
      }
      var hayDedo = false;
      for (k in dedos) { hayDedo = true; break; }
      if (!hayDedo) {
        var ons = document.querySelectorAll('#padF .pf.on');
        for (var i = 0; i < ons.length; i++) ons[i].classList.remove('on');
        var j = window.__joy;
        if (j && (j.x || j.y)) { j.x = 0; j.y = 0; }
        var ds = document.querySelectorAll('#padF .d');
        for (var d2 = 0; d2 < ds.length; d2++) {
          var el = ds[d2];
          if (el.__mcCap != null) {
            try { if (el.hasPointerCapture && el.hasPointerCapture(el.__mcCap)) el.releasePointerCapture(el.__mcCap); } catch (e) {}
            el.__mcCap = null;
          }
        }
        try { var wb = window.__w; if (wb && wb.brk && wb.brk.holding) wb.brk.holding = false; } catch (e) {}
      }
      /* 11 dic 15:47 · El z-index se queda como esta publicado (8). Estar por
         debajo de los paneles es lo correcto: si un panel esta abierto, debe
         recibir el toque el panel. Lo que hay que arreglar, si hace falta, es
         que el panel no invada la zona del pulgar, y eso es del panel. */
      /* botones en pantalla pero sin oyentes: se rehace el pad */
      try { esquivaPantalla(); } catch (e) {}
      var pf = document.getElementById('padF');
      if (pf) {
        var hijos = pf.querySelectorAll('.pf');
        var faltan = (hijos.length === 0);
        for (var h = 0; h < hijos.length && !faltan; h++) { if (!hijos[h].__mcListo) faltan = true; }
        if (faltan) { try { montar(); } catch (e) {} }
      }
    } catch (e) {}
  }
  document.addEventListener('pointerdown', function (e) {
    try {
      var esMover = !!(e.target && e.target.closest && e.target.closest('#padF [data-k="mover"]'));
      dedos[e.pointerId] = { t: performance.now(), mover: esMover };
    } catch (x) {}
  }, true);
  /* cualquier movimiento del mismo puntero refresca su reloj: un dedo vivo
     que arrastra nunca se rescata */
  document.addEventListener('pointermove', function (e) {
    try { var d = dedos[e.pointerId]; if (d) d.t = performance.now(); } catch (x) {}
  }, true);
  ['pointerup', 'pointercancel'].forEach(function (t) {
    document.addEventListener(t, function (e) { try { delete dedos[e.pointerId]; } catch (x) {} }, true);
  });
  window.addEventListener('blur', function () { dedos = {}; });
  setInterval(vigiaPad, 1200);
  setTimeout(vigiaPad, 1500);

  function redSeguridad() {
    var ultimoAvisoMic = 0, saltarDesde = 0, rescatando = false;
    /* el dedo del PICAR, con red por si el pointerup se pierde */
    document.addEventListener('pointerdown', function (e) {
      var b = e.target && e.target.closest && e.target.closest('#padF [data-k="picar"]');
      if (b) picarPresionado = true;
    }, false);
    ['pointerup', 'pointercancel'].forEach(function (t) {
      document.addEventListener(t, function () { picarPresionado = false; }, false);
    });
    window.addEventListener('blur', function () { picarPresionado = false; });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { picarPresionado = false; var w = window.__w; if (w && w.brk) w.brk.holding = false; }
    });

    function enterrado() {
      var w = window.__w, me = w && w.me;
      if (!w || !me || typeof w.get !== 'function') return false;
      var x = Math.floor(me.x), z = Math.floor(me.z);
      var y = Math.floor((me.y || 0) + 0.6);
      try { return !!(w.get(x, y, z) && w.get(x, y + 1, z)); } catch (e) { return false; }
    }
    function rescatar(motivo) {
      /* 11 dic 18:20 · El rescate mentia: subia solo mientras el bloque de arriba
         fuera solido, asi que con aire arriba no daba ni una vuelta y aun asi
         devolvia true (medido: jugador en y=25 con superficie en 30, devolvia
         true y lo dejaba en y=25). Ahora busca la superficie de la columna de
         arriba abajo y devuelve true SOLO si de verdad movio al jugador. */
      var w = window.__w, me = w && w.me;
      if (!w || !me || typeof w.get !== 'function' || rescatando) return false;
      var x = Math.floor(me.x), z = Math.floor(me.z), yy, t, sup = -1;
      for (yy = 47; yy >= 0; yy--) {
        t = 0; try { t = w.get(x, yy, z); } catch (e) { t = 0; }
        if (t && t !== 10) { sup = yy; break; }
      }
      if (sup < 0) return false;                    /* columna vacia: no hay a donde sacarlo */
      if (me.y >= sup + 0.9) return false;          /* ya esta sobre la superficie: no rescato nada */
      var libre = sup + 1;
      for (yy = sup + 1; yy < 47; yy++) {
        var a = 0, b = 0;
        try { a = w.get(x, yy, z); b = w.get(x, yy + 1, z); } catch (e) { }
        if (!a && !b) { libre = yy; break; }
      }
      var antes = me.y;
      rescatando = true;
      try {
        me.y = libre + 0.06; me.vy = 0; me.vx = 0; me.vz = 0;
        if (w.brk) w.brk.holding = false;
        try { aviso(motivo || 'Te saque del terreno'); } catch (e) {}
      } catch (e) {}
      setTimeout(function () { rescatando = false; }, 600);
      return (me.y - antes) > 0.5;                  /* true solo si de verdad lo movi */
    }
    window.__mcRescatar = rescatar;

    setInterval(function () {
      try {
        var w = window.__w;
        if (w && w.brk && w.brk.holding && !picarPresionado && performance.now() > picarMin) w.brk.holding = false;
        if (enterrado()) rescatar('Estabas dentro del terreno: te saque');
        /* el micro prendido se ve amarillo, como los otros botones fijos del
           pad (AGACHADO, CORRER): no hay que leer la etiqueta */
        var bv = document.querySelector('#padF [data-k="voz"]');
        if (bv) {
          var mOn = false;
          try { mOn = !!(window.__w && window.__w.estadoVoz && window.__w.estadoVoz().mic); } catch (e) {}
          if (mOn !== bv.classList.contains('fijo')) bv.classList.toggle('fijo', mOn);
        }
        var bd = document.querySelector('#padF [data-k="disparar"]');
        if (bd) {
          var hay = !!(window.__accion && window.__accion.disparar);
          if (hay && bd.classList.contains('off')) bd.classList.remove('off');
          else if (!hay && !bd.classList.contains('off')) bd.classList.add('off');
        }
      } catch (e) {}
    }, 700);

    /* SALTAR mantenido 1,2 s = rescate (un control que ya existe) */
    document.addEventListener('pointerdown', function (e) {
      var b = e.target && e.target.closest && e.target.closest('#padF [data-k="saltar"]');
      if (b) saltarDesde = performance.now();
    }, false);
    document.addEventListener('pointerup', function () { saltarDesde = 0; }, false);
    document.addEventListener('pointercancel', function () { saltarDesde = 0; }, false);
    setInterval(function () {
      if (saltarDesde && performance.now() - saltarDesde > 1200 && enterrado()) {
        saltarDesde = 0;
        rescatar('Rescate: te saque del terreno');
      }
    }, 250);
  }

  /* ==========================================================================
     11 dic 14:18 · El mapa con dedos de verdad.
     - Los manejadores del juego estan en 'click' y el toque real no siempre
       llega: se anade pointerup en el pad y se sintetiza el click del juego.
     - El panel del mapa grande es mas alto que la pantalla (los tres botones
       caian en y=350..391 con 360 de alto): el lienzo se limita a 52vh y la
       fila de botones se queda pegada abajo del panel.
     ========================================================================== */
  /* ==========================================================================
     11 dic 18:40 · RECARGAR y EVOLUCION contra la interfaz del juego.
     El pad NO inventa municion ni aciertos: si la interfaz no esta, el boton se
     queda apagado (clase off) y el toque lo dice. Numeros: la recarga dura 1 s
     de mantener (referencia de Free Fire: M4A1 2,6 s, AWM 2,8 s por cargador
     completo; aqui es una piedra suelta, 1 s).
       window.__mcMunicion = { leer:()=>({mano,mochila,manoMax}), cargar:()=>bool }
       window.__mcImpacto  = { registrar:(fn)=>{...; return quitar} }  fn({tipo})
       window.__mcEvolucion= { elegir:('rebote'|'aturde')=>bool }
     ========================================================================== */
  var RECARGA_MS = 1000, evolMax = 5;
  var cargandoRecarga = false, tRecarga = null, tBarra = null, tarjetasEvo = null, turnoRecarga = 0;
  /* 11 dic 18:48 · faltaban estas dos: sin declararlas, engancharImpacto() y
     pintarEvolucion() petaban con ReferenceError dentro del try y el pad se
     quedaba sin oyente (oyentes=0) sin decir nada. */
  var evol = 0, oyenteImpacto = null;

  function muni() {
    var m = window.__mcMunicion;
    if (!m || typeof m.cargar !== 'function' || typeof m.leer !== 'function') return null;
    return m;
  }
  function hayImpacto() { var i = window.__mcImpacto; return !!(i && typeof i.registrar === 'function'); }
  function hayEvolucion() { var e = window.__mcEvolucion; return !!(e && typeof e.elegir === 'function'); }

  function etiqueta(k, txt) {
    var b = document.querySelector('#padF [data-k="' + k + '"]');
    var t = b && b.querySelector('.t');
    if (t) t.textContent = txt;
  }
  function refrescarMuni() {
    var m = muni();
    if (!m) return;
    var d = null;
    try { d = m.leer(); } catch (e) { return; }
    if (!d) return;
    etiqueta('recargar', (d.mano | 0) + '/' + (d.mochila | 0));
  }
  function pintarEvolucion() {
    /* 11 dic 18:50 · sin la interfaz de aciertos la etiqueta se queda en su
       nombre: no se pinta una barra 0/5 que no puede llenarse nunca. */
    if (!hayImpacto()) { etiqueta('evolucion', 'EVOLUCION'); return; }
    etiqueta('evolucion', evol >= evolMax ? 'ELEGIR' : (evol + '/' + evolMax));
    var b = document.querySelector('#padF [data-k="evolucion"]');
    if (b) b.classList.toggle('fijo', evol >= evolMax);
  }
  function empiezaRecarga() {
    if (cargandoRecarga) return;
    var m = muni(); if (!m) return;
    cargandoRecarga = true;
    var miTurno = ++turnoRecarga;
    aviso('Cargando piedra');
    var t0 = performance.now();
    var barra = document.createElement('div');
    barra.__padOculto = 1;
    barra.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:42%;width:170px;height:12px;' +
      'border-radius:7px;background:rgba(0,0,0,.6);border:2px solid rgba(255,255,255,.6);overflow:hidden;z-index:2147483000;pointer-events:none';
    var rll = document.createElement('div');
    rll.style.cssText = 'height:100%;width:0%;background:#ffd400';
    barra.appendChild(rll);
    document.body.appendChild(barra);
    tBarra = setInterval(function () {
      /* 11 dic 18:44 · un solo cargar() por mantener: si el turno cambio (otro
         toque, o se corto), este intervalo ya no manda nada */
      if (miTurno !== turnoRecarga) { clearInterval(tBarra); tBarra = null; return; }
      var p = Math.min(1, (performance.now() - t0) / RECARGA_MS);
      rll.style.width = Math.round(p * 100) + '%';
      if (p >= 1) {
        clearInterval(tBarra); tBarra = null;
        cargandoRecarga = false;
        try { barra.parentNode && barra.parentNode.removeChild(barra); } catch (e) {}
        var ok = false;
        try { ok = !!m.cargar(); } catch (e) {}
        refrescarMuni();
        aviso(ok ? 'Piedra cargada' : 'No hay piedras en la mochila');
      }
    }, 40);
    barra.__t = tBarra;
    tRecarga = barra;
  }
  function cortaRecarga(yaCargo) {
    turnoRecarga++;
    if (tBarra) { clearInterval(tBarra); tBarra = null; }
    if (tRecarga) { try { tRecarga.parentNode && tRecarga.parentNode.removeChild(tRecarga); } catch (e) {} tRecarga = null; }
    if (cargandoRecarga && !yaCargo) { cargandoRecarga = false; aviso('Recarga cortada'); }
    cargandoRecarga = false;
  }
  function abrirTarjetas() {
    if (tarjetasEvo) return;
    if (!hayEvolucion()) return aviso('Evolucion: el juego no sabe aplicar la mejora');
    tarjetasEvo = document.createElement('div');
    tarjetasEvo.style.cssText = 'position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.6);display:flex;' +
      'align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;padding:16px;font:800 13px system-ui,sans-serif';
    var ops = [['rebote', 'PIEDRA QUE REBOTA', 'sigue de largo y vuelve a golpear'], ['aturde', 'PIEDRA QUE ATURDE', 'deja al bicho quieto 3 s']];
    ops.forEach(function (o) {
      var c = document.createElement('button');
      c.setAttribute('data-evo', o[0]);
      c.style.cssText = 'flex:1 1 130px;max-width:190px;min-height:96px;border:3px solid #fff;border-radius:12px;' +
        'background:#1d2b3a;color:#fff;font:800 13px system-ui,sans-serif;padding:10px;cursor:pointer;touch-action:manipulation';
      c.innerHTML = '<div style="font-size:14px;margin-bottom:6px">' + o[1] + '</div><div style="font-weight:600;font-size:11px;opacity:.85">' + o[2] + '</div>';
      c.addEventListener('click', function () {
        var ok = false;
        try { ok = !!window.__mcEvolucion.elegir(o[0]); } catch (e) {}
        cerrarTarjetas();
        if (ok) { evol = 0; pintarEvolucion(); aviso('Evolucion: ' + o[1].toLowerCase()); }
        else aviso('El juego no acepto la mejora');
      }, false);
      tarjetasEvo.appendChild(c);
    });
    var no = document.createElement('button');
    no.setAttribute('data-evo', 'no');
    no.textContent = 'Ahora no';
    no.style.cssText = 'flex:1 1 100%;max-width:190px;min-height:44px;border:2px solid #fff;border-radius:12px;' +
      'background:#373737;color:#fff;font:800 12px system-ui,sans-serif;cursor:pointer;touch-action:manipulation';
    no.addEventListener('click', function () { cerrarTarjetas(); aviso('Evolucion guardada para luego'); }, false);
    tarjetasEvo.appendChild(no);
    document.body.appendChild(tarjetasEvo);
  }
  function cerrarTarjetas() {
    if (!tarjetasEvo) return;
    try { tarjetasEvo.parentNode && tarjetasEvo.parentNode.removeChild(tarjetasEvo); } catch (e) {}
    tarjetasEvo = null;
  }
  /* para el probador: dice si el pad ve la interfaz y si esta enganchado */
  window.__mcPadEstado = function () {
    return { municion: !!muni(), impacto: hayImpacto(), evolucion: hayEvolucion(),
             enganchado: !!oyenteImpacto, barra: evol, max: evolMax,
             cargando: cargandoRecarga, turno: turnoRecarga };
  };
  function engancharImpacto() {
    if (oyenteImpacto || !hayImpacto()) return;
    try {
      oyenteImpacto = window.__mcImpacto.registrar(function (dato) {
        if (evol >= evolMax) return;
        evol++;
        pintarEvolucion();
        aviso('Evolucion ' + evol + '/' + evolMax);
      });
    } catch (e) { oyenteImpacto = null; }
  }

  function mapaTactil() {
    var mm = document.getElementById('mm');
    if (mm && !mm.__mcTap) {
      mm.__mcTap = 1;
      mm.addEventListener('pointerup', function (e) {
        try { e.preventDefault(); e.stopPropagation(); } catch (x) {}
        try { if (window.__w && window.__w.openMap) window.__w.openMap(); } catch (x) {}
      }, false);
    }
    var ov = document.getElementById('mapov');
    if (ov && !ov.__mcTap) {
      ov.__mcTap = 1;
      /* si el navegador tambien lanza el click nativo, se traga UNO solo para no
         marcar dos veces. Antes era una ventana de 700 ms y se comia tambien los
         toques siguientes (por eso "Cerrar" no cerraba si iba detras de otro). */
      var esperando = false, esperaT = 0;
      var armaEspera = function () {
        esperando = true;
        clearTimeout(esperaT);
        esperaT = setTimeout(function () { esperando = false; }, 150);
      };
      ov.addEventListener('click', function (e) {
        if (!esperando) return;
        esperando = false; clearTimeout(esperaT);
        try { e.stopPropagation(); e.preventDefault(); } catch (x) {}
      }, true);
      /* 11 dic 18:30 · "Marcar aqui" ponia DOS marcas por un toque. preventDefault
         en pointerup no cancela el click nativo que el navegador lanza despues, y
         el juego tiene su propio click en #mapMark (index.html 3423). El filtro va
         en CAPTURA sobre #mapov (padre de los tres botones) y no sobre el boton:
         en fase de destino los listeners corren en orden de registro y el del
         juego se registro antes que el nuestro, asi que en el boton perderiamos. */
      var SELLOS = {};
      if (!ov.__mcSello) {
        ov.__mcSello = 1;
        ov.addEventListener('click', function (e) {
          var id = e.target && e.target.id;
          if (id !== 'mapMark' && id !== 'mapOff' && id !== 'mapClose') return;
          if (performance.now() - (SELLOS[id] || 0) < 700) {
            try { e.stopImmediatePropagation(); e.stopPropagation(); e.preventDefault(); } catch (x) {}
          }
        }, true);
      }
      var toca = function (el, accion) {
        if (!el || el.__mcTap) return;
        el.__mcTap = 1;
        el.addEventListener('pointerup', function (e) {
          try { e.preventDefault(); e.stopPropagation(); } catch (x) {}
          try { SELLOS[el.id] = performance.now(); } catch (x) {}
          try { accion(e); } catch (x) {}
        }, false);
      };
      /* los tres botones llaman a la MISMA funcion del juego que su click, sin
         pasar por .click(): asi no hay doble accion ni filtros de por medio */
      toca(document.getElementById('mapMark'), function () {
        var W = window.__w;
        if (W && typeof W.addMark === 'function' && W.me) W.addMark(W.me.x, W.me.z);
      });
      toca(document.getElementById('mapOff'), function () {
        var W = window.__w;
        if (W && typeof W.setActive === 'function') W.setActive(null);
      });
      toca(document.getElementById('mapClose'), function () {
        var ov2 = document.getElementById('mapov');
        if (ov2) ov2.style.display = 'none';
      });
      /* el mapa grande solo sabe marcar por su click (necesita SX/SZ, que no
         estan expuestos): se sintetiza el click con las coordenadas del dedo y
         se arma el filtro por si el navegador lanza ademas el click nativo */
      toca(document.getElementById('mapBig'), function (e) {
        var b = document.getElementById('mapBig');
        b.dispatchEvent(new MouseEvent('click', {
          bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY
        }));
        armaEspera();
      });
    }
    var big = document.getElementById('mapBig');
    if (big && !big.__mcAlto) {
      big.__mcAlto = 1;
      big.style.setProperty('width', 'auto', 'important');
      big.style.setProperty('height', '52vh', 'important');
      big.style.setProperty('max-width', '100%', 'important');
      big.style.setProperty('margin', '0 auto', 'important');
      var fila = document.getElementById('mapMark') && document.getElementById('mapMark').parentElement;
      if (fila) {
        fila.style.setProperty('position', 'sticky', 'important');
        fila.style.setProperty('bottom', '0', 'important');
        fila.style.setProperty('background', '#c6c6c6', 'important');
        fila.style.setProperty('padding', '6px 0 2px', 'important');
        fila.style.setProperty('z-index', '3', 'important');
      }
    }
  }

  function arrancar() {
    montar();
    apiHueco();
    try { redSeguridad(); } catch (e) {}
    try { mapaTactil(); setTimeout(mapaTactil, 1500); setInterval(mapaTactil, 3000); } catch (e) {}
    /* 11 dic 18:40 · municion y aciertos: si el juego los da, se enganchan aqui
       y se repiten por si la interfaz aparece despues del pad */
    try { engancharImpacto(); refrescarMuni(); pintarEvolucion(); } catch (e) {}
    setInterval(function () {
      try { engancharImpacto(); refrescarMuni(); pintarEvolucion(); } catch (e) {}
    }, 1500);
    apartaVoz();
    setInterval(function () { try { pintarCamara(); } catch (e) {} }, 1000);
    setInterval(function () { try { aplicarVoz(); } catch (e) {} }, 1200);
    /* si Sam cambia la vista con la tecla V, la etiqueta del pad lo sigue */
    window.addEventListener('keydown', function (e) {
      if (!e || e.code !== 'KeyV') return;
      setTimeout(function () { try { var v = leerTipCamara(); if (v >= 0) camLocal = v; pintarCamara(); } catch (x) {} }, 40);
    });
    window.addEventListener('resize', function () { colocar(); setTimeout(aplicarVoz, 80); });
    window.addEventListener('orientationchange', function () { setTimeout(colocar, 150); setTimeout(aplicarVoz, 260); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', colocar);
    function enJuego() {
      // nunca encima del lobby: solo dentro del mundo
      var g = document.getElementById('nmGo');
      if (g && g.offsetParent !== null) return false;
      var lob = document.getElementById('nmPanel') || document.getElementById('nm');
      if (lob && lob.offsetParent !== null) return false;
      return !!(window.__juego || window.__enMundo === true);
    }
    setInterval(function () {
      var z = document.getElementById('padF');
      if (!z) { montar(); return; }
      if (!document.body.contains(z)) document.body.appendChild(z);
      if (enJuego()) { z.style.setProperty('display', 'block', 'important'); z.__padOculto = true; }
      else z.style.setProperty('display', 'none', 'important');
    }, 500);
    // el pad viejo de conectar.js esconde todo lo fixed cada 300 ms: nos defendemos
    var vig = function () {
      var z = document.getElementById('padF');
      if (!z) return;
      new MutationObserver(function () {
        if (z.style.display === 'none' && enJuego()) { z.style.setProperty('display', 'block', 'important'); z.__padOculto = true; }
      }).observe(z, { attributes: true, attributeFilter: ['style'] });
    };
    setTimeout(vig, 1200);
    var st = document.createElement('style');
    st.textContent = '#bJump,#bDown,#bFly,#bInv,#bMic,#bChat,#bSet,#bBuild,#bMenu,#stick,#padDer button,#padMira,#padPanel,#bPadEdit,#bPadHud{display:none !important}';
    document.head.appendChild(st);
    paletaNoTapa();
  }

  /* Sam (11 dic 05:01): con la MOCHILA abierta el pad deja de responder a los
     arrastres. La paleta (#inv) es de index.html: position:fixed, inset:0,
     z-index:9, o sea que se pone encima del pad (z-index 8) y se come todos
     los toques, aunque por abajo se vea transparente y parezca que la rueda
     sigue ahi (medido: elementFromPoint sobre la rueda devuelve DIV#inv). Aqui
     se la deja pasar los toques de fuera de su cuadro: su panel sigue
     recibiendo los suyos y la rueda de MOVERSE sigue viva con la paleta
     abierta. */
  function paletaNoTapa() {
    var inv = document.getElementById('inv');
    if (!inv) { setTimeout(paletaNoTapa, 800); return; }
    var aplicar = function () {
      var abierta = getComputedStyle(inv).display !== 'none';
      var quiero = abierta ? 'none' : '';
      if (inv.style.pointerEvents !== quiero) inv.style.pointerEvents = quiero;
      var hijos = inv.children;
      for (var i = 0; i < hijos.length; i++) {
        var q = abierta ? 'auto' : '';
        if (hijos[i].style.pointerEvents !== q) hijos[i].style.pointerEvents = q;
      }
    };
    try { new MutationObserver(aplicar).observe(inv, { attributes: true, attributeFilter: ['style'] }); } catch (e) {}
    aplicar();
  }


  // ===== Pantalla completa + horizontal =====
  // El juego pide fullscreen dentro del click de nmGo, pero ese mismo click redirige
  // con ?w= y ?v= (location.href) y la recarga se lleva el gesto: al volver ya no hay
  // gesto de usuario y requestFullscreen falla en silencio. Se vuelve a pedir en el
  // primer toque real sobre la pagina, que si es gesto valido.
  var FS = (function () {
    var pedido = 0;
    function enFS() {
      return !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
    }
    /* 11 dic 21:40 · Sam: «Nunca debe entrar un juego en vertical, siempre en horizontal»
       (11 dic 21:21). Dos cosas que antes no pasaban: el lock se pedia en el mismo instante
       que requestFullscreen, y se rechaza si la pantalla completa aun no esta; y pedir()
       salia en if (enFS()) return, asi que cuando la pantalla completa ya estaba puesta el
       lock no se pedia nunca. Ahora se pide cuando la promesa de requestFullscreen ya
       resolvio, y si falla se reintenta a los 300 ms y a los 1200 ms. A la tercera no se
       insiste mas y no se avisa de nada. */
    var ESPERAS = [0, 300, 1200];
    var intentos = 0;
    var lockOk = false;
    function intentarLock() {
      if (lockOk || intentos >= ESPERAS.length) return;
      var espera = ESPERAS[intentos];
      intentos++;
      setTimeout(function () {
        if (lockOk || !enFS()) return;
        try {
          if (!screen.orientation || !screen.orientation.lock) return;
          var q = screen.orientation.lock('landscape');
          if (q && q.then) q.then(function () { lockOk = true; }, function () { intentarLock(); });
          else intentarLock();
        } catch (e) { intentarLock(); }
      }, espera);
    }
    function pedir() {
      var el = document.documentElement;
      var p = null;
      try {
        if (!enFS()) {
          p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' })
                : (el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : null);
        }
      } catch (e) {}
      /* El lock se pide tambien cuando la pantalla completa ya estaba puesta: antes pedir()
         salia ahi y por eso nunca se llegaba a bloquear la orientacion. */
      var tras = function () { intentarLock(); };
      if (p && p.then) p.then(tras, tras); else tras();
    }
    /* 11 dic 21:40 · el bloqueo no se queda pegado: al salir de pantalla completa se suelta,
       igual que en la v5 de capa-comun.js. */
    var soltado = false;
    function soltar() {
      try {
        if (enFS()) { soltado = false; return; }
        if (soltado) return;   // Chrome dispara fullscreenchange y webkitfullscreenchange: se suelta una vez
        soltado = true;
        lockOk = false; intentos = 0;
        if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
      } catch (e) {}
    }
    document.addEventListener('fullscreenchange', soltar);
    document.addEventListener('webkitfullscreenchange', soltar);
    function reintentar() { setTimeout(pedir, 260); setTimeout(pedir, 900); }
    // primer toque en cualquier parte: gesto valido, se pide una sola vez por carga
    document.addEventListener('pointerdown', function () {
      if (pedido) return;
      pedido = 1;
      pedir(); reintentar();
    }, { capture: true, passive: true });
    // al girar o volver a la pestana, el lock se pierde: se vuelve a pedir
    window.addEventListener('orientationchange', function () { setTimeout(pedir, 320); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(pedir, 200); });
    return { pedir: pedir, enFS: enFS };
  })();

  // si la pestana pierde el foco o se oculta, se suelta la carrera para que no quede pegada
  function soltarCorrer() {
    if (!corriendoAuto) return;
    corriendoAuto = false;
    try { window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ControlLeft', key: 'Control', bubbles: true })); } catch (e) {}
    try { var be = document.querySelector('#padF [data-k="correr"]'); if (be) be.classList.remove('fijo'); } catch (e) {}
  }
  window.addEventListener('blur', soltarCorrer);
  document.addEventListener('visibilitychange', function () { if (document.hidden) soltarCorrer(); });

  /* 12 dic · Sam: el icono de pantalla completa (#bFS, el cuadro con esquinas)
     ya no va. Se quita el boton completo, no se esconde. La X de salir se queda,
     y la pantalla completa se sigue pidiendo sola en el primer toque (FS). */


  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();

/* ---- 2026-12-11: los toques en la barra de casillas y en los botones no deben
   llegar al #zone del juego (antes burbujeaban y el toque terminaba poniendo un
   bloque encima de lo que mirabas: parecía que "no se podía colocar" y que el
   selector "seleccionaba todo"). ---- */
(function () {
  var EV = ['touchstart','touchmove','touchend','touchcancel','pointerdown','pointerup','mousedown','mouseup','click'];
  function aislar(el) {
    if (!el || el.__mcAislado) return;
    el.__mcAislado = true;
    EV.forEach(function (t) { el.addEventListener(t, function (e) { e.stopPropagation(); }, false); });
  }
  function repasa() {
    var bar = document.getElementById('bar');
    if (bar) { aislar(bar); [].forEach.call(bar.querySelectorAll('button'), aislar); }
    var pad = document.getElementById('padF');
    if (pad) { [].forEach.call(pad.querySelectorAll('.d, button'), aislar); }
    var st = document.getElementById('stick'); if (st) aislar(st);
  }
  repasa();
  setTimeout(repasa, 800);
  setTimeout(repasa, 2500);
  setInterval(repasa, 3000);
  window.__mcAislar = repasa;
})();

/* ---- 2026-12-11: los cuatro botones de armas llevan el dibujo real de su arma,
   copiado de la barra, y las cuatro armas dejan de repetirse abajo. ---- */
(function () {
  function copia() {
    var bar = document.getElementById('bar');
    if (!bar) return;
    var bs = bar.querySelectorAll('button');
    /* 11 dic 10:22: el PUÑO se dibujaba con un emoji en un canvas y en el
       telefono de Sam el emoji sale como cuadro vacio. Se quita: queda el SVG
       del pad, que si se ve. */
    for (var i = 0; i < 3; i++) {
      var destino = document.querySelector('#padF [data-k="w' + (i + 1) + '"] .d');
      if (destino && bs[i]) {
        var src = bs[i].querySelector('canvas');
        if (src && src.width > 4 && !destino.querySelector('canvas')) {
          var c = document.createElement('canvas');
          c.width = src.width; c.height = src.height;
          c.style.cssText = 'width:100%;height:100%;display:block';
          try { c.getContext('2d').drawImage(src, 0, 0); } catch (e) {}
          destino.innerHTML = '';
          destino.appendChild(c);
        }
        /* v727 - Sam: la barra de abajo debe tener sus 9 huecos como Minecraft.
           El icono se sigue copiando al pad (arriba a la derecha), pero el hueco
           de la barra ya NO se esconde. */
        if (bs[i].style.getPropertyPriority('display') === 'important') bs[i].style.removeProperty('display');
      }
    }
  }
  setInterval(copia, 900);
  setTimeout(copia, 1500);
})();

/* ============================================================================
   2026-12-11 · Teclado de carro dentro del pad principal (Sam, WhatsApp 03:45:
   "El mundo de Mario kart tenia su propio teclado y funcionaba muy bien
   recuperalo. Y debe ser ese teclado para carros, el cual debe estar integrado
   en el teclado principal que ya tenemos.")

   Que trae, igual que el teclado de mundo-mario.js:
     - volante tactil a la izquierda: aro, raya y perilla que se mueve
       proporcional (150 px, sin zona muerta), mueve inp.giro
     - A verde (acelerar, 96 px) -> inp.acel
     - B rojo (frenar, 74 px)    -> inp.freno
     - item (lo que lleves del kart) -> usarItem()
     - Bajarte                    -> bajar()

   Cuando se sube a un kart (mundo Mario) o a un coche (mundos normales) el pad
   deja de mostrar los botones de a pie y muestra solo este teclado; al bajarse
   vuelve el pad de siempre. Nunca hay dos teclados a la vez: el #mkCtl viejo de
   mundo-mario.js se apaga (lo escondia el barrido de conectar.js y por eso
   desaparecio), y en los coches se apaga el boton suelto #bManejar.
   ========================================================================== */
(function () {
  if (window.__padCarro) return; window.__padCarro = 1;

  var CAR = { tipo: '', acel: 0, freno: 0, giro: 0, cerca: false, muerto: false, acelHasta: 0 };
  var vol = null, raya = null, peri = null, itemBtn = null, pillBajar = null, pillManejar = null;

  function css() {
    if (document.getElementById('padCarroCss')) return;
    var st = document.createElement('style'); st.id = 'padCarroCss';
    st.textContent = [
      /* con el teclado de carro puesto, el pad de a pie se apaga entero */
      'body.pf-carro #padF .pf{display:none!important}',
      /* EMOTES no se va con el teclado de carro: se queda en su sitio */
      'body.pf-carro #padF .pf[data-k="emotes"]{display:flex!important}',
      /* y el boton suelto de conducir.js tampoco se ve: lo hace el pad */
      'body.pf-carro #bManejar{display:none!important}',
      '#padCarro{position:fixed;inset:0;pointer-events:none;z-index:9;display:none}',
      'body.pf-carro #padCarro{display:block}',
      '#padCarro .pc{position:absolute;display:flex;flex-direction:column;align-items:center;',
      'pointer-events:none;-webkit-tap-highlight-color:transparent}',
      '#padCarro .pc .d{position:relative;border-radius:50%;background:rgba(0,0,0,.42);',
      'box-shadow:0 0 0 3px rgba(255,255,255,.62),inset 0 0 0 1px rgba(255,255,255,.25);',
      'display:flex;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;',
      /* Sam (11 dic 05:14): mantener ACELERAR pulsado tiene que acelerar. En un
         telefono, un dedo quieto encima de un boton con texto dispara la
         seleccion de texto / el menu de iOS y el navegador manda
         pointercancel, que apaga la aceleracion al instante: se queda en un
         frame por toque (0,05). Estas reglas quitan ese gesto. */
      'user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;',
      'transition:transform .06s ease,background .06s ease;font:900 1em/1 system-ui,Segoe UI,Roboto,sans-serif;',
      'color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.75)}',
      '#padCarro .pc .t{margin-top:.45em;font:700 .62em/1 system-ui,Segoe UI,Roboto,sans-serif;color:#fff;',
      'letter-spacing:.02em;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 4px #000;pointer-events:none}',
      '#padCarro .pc.on .d{background:rgba(255,255,255,.85);color:#111;text-shadow:none;transform:scale(.94)}',
      '#padCarro .pc.off .d{opacity:.4}',
      '#padCarro .pc[data-k="pcA"] .d{background:#1f9a3f}',
      '#padCarro .pc[data-k="pcB"] .d{background:#b32d2d}',
      /* volante: aro, raya y perilla, como el de Mario Kart */
      '#pcVol{border-radius:50%;border:4px solid rgba(255,255,255,.62);background:rgba(0,0,0,.34);',
      'box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),0 2px 10px rgba(0,0,0,.35);',
      'pointer-events:auto;touch-action:none;position:absolute}',
      '#pcVol .aro{position:absolute;border-radius:50%;border:0 solid rgba(240,240,240,.72);box-sizing:border-box}',
      '#pcVol .raya{position:absolute;left:16%;right:16%;top:50%;height:6%;min-height:6px;',
      'border-radius:6px;background:rgba(240,240,240,.7);will-change:transform}',
      '#pcVol .peri{position:absolute;left:50%;top:50%;width:36%;height:36%;border-radius:50%;',
      'background:rgba(214,40,40,.9);border:3px solid rgba(255,255,255,.9);',
      'box-shadow:0 3px 10px rgba(0,0,0,.4);will-change:transform}',
      /* pildoras BAJARTE / MANEJAR, en el lenguaje del pad */
      '#padCarro .pill,#pcManejar{position:absolute;pointer-events:auto;border:3px solid rgba(255,255,255,.75);',
      'border-radius:14px;background:rgba(16,20,28,.9);color:#fff;',
      'font:800 13px/1 system-ui,Segoe UI,Roboto,sans-serif;padding:10px 15px;min-height:38px;',
      'box-shadow:0 3px 12px rgba(0,0,0,.45);-webkit-tap-highlight-color:transparent;touch-action:none}',
      '#pcBajar{border-color:rgba(255,210,120,.9);background:rgba(130,90,30,.85)}',
      '#pcManejar{border-color:rgba(160,230,180,.9);background:rgba(24,84,44,.9)}',
      '#pcManejar{position:fixed;z-index:9;left:50%;right:auto;bottom:calc(8px + env(safe-area-inset-bottom));transform:translateX(-50%);width:48px;height:48px;min-height:48px;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center}'
    ].join('');
    document.head.appendChild(st);
  }

  function el(tag, id, cls) {
    var e = document.createElement(tag);
    if (id) e.id = id;
    if (cls) e.className = cls;
    return e;
  }

  /* Sam (11 dic 04:02): EMOTES tiene que estar en la columna izquierda justo
     debajo del mapa, alineado con MOCHILA/CHAT, sin tapar mapa, lista de
     conectados, pastillas ni HUD. Se mide en cada tamano y se coloca ahi; si
     no cabe antes de MOCHILA, se pega a ella por arriba. */
  /* Sam (11 dic 04:17): EMOTES ya no va en la columna izquierda (ahi estorba):
     va arriba a un lado, sin tapar el mapa ni la lista de usuarios. Se prueban
     varios sitios de la banda de arriba y se queda el primero que no choque
     con nada; si ninguno queda libre, se aparta a la derecha del mapa. */
  function caja(e) { try { var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? r : null; } catch (x) { return null; } }
  function choca(a, b) {
    return !(a.right + 4 <= b.left || a.left >= b.right + 4 || a.bottom + 4 <= b.top || a.top >= b.bottom + 4);
  }
  function colocarEmotes() {
    var e = document.querySelector('#padF [data-k="emotes"]');
    if (!e) return;
    /* Sam (11 dic 10:21): EMOTES va ARRIBA DE CHAT con coordenada FIJA. Cabe
       justo (1 px con el mapa y 1 px con CHAT) y Sam lo acepto. Se calcula del
       rect de CHAT, que depende solo del tamano de pantalla, asi que NO baila
       entre cargas y no lo mueve el esquiva-choques. */
    {
      var chf = document.querySelector('#padF [data-k="chat"]');
      var lf = 66, tf = 99, hf = Math.max(40, Math.round(e.getBoundingClientRect().height) || 44);
      if (chf) {
        var rcf = chf.getBoundingClientRect();
        if (rcf.width > 4) { lf = Math.round(rcf.left); tf = Math.round(rcf.top - hf - 1); }
      }
      e.__padOculto = 1;
      if (e.style.position !== 'fixed') { e.style.position = 'fixed'; e.style.zIndex = '9'; }
      if (e.style.display !== 'flex') e.style.setProperty('display', 'flex', 'important');
      e.style.marginLeft = '0px';
      /* 15 dic · el mapa (z 11) se comia la mitad de arriba del circulo de
         EMOTES: la caja estaba dentro de la pantalla, pero tapada. Ahora
         EMOTES empieza debajo del mapa, con 4 px de aire. */
      var mmE = document.getElementById('mm');
      var te = Math.round(tf + hf / 2);
      if (mmE) {
        var rm = mmE.getBoundingClientRect();
        if (rm.width > 4) te = Math.max(te, Math.round(rm.bottom) + 4 + Math.round(hf / 2));
      }
      e.style.left = Math.round(lf + 17) + 'px';
      e.style.top = te + 'px';
      return;
    }
  }
  window.__padEmotes = colocarEmotes;

  function montar() {
    css();
    if (document.getElementById('padCarro')) return;
    var z = el('div', 'padCarro');
    z.innerHTML = '';

    /* volante */
    vol = el('div', 'pcVol');
    var aro = el('div', null, 'aro');
    raya = el('div', null, 'raya');
    peri = el('div', null, 'peri');
    vol.appendChild(aro); vol.appendChild(raya); vol.appendChild(peri);
    z.appendChild(vol);

    var ptr = null;
    function mover(cx) {
      var r = vol.getBoundingClientRect();
      var dx = (cx - (r.left + r.width / 2)) / (r.width * 0.32);
      dx = Math.max(-1, Math.min(1, dx));
      CAR.giro = Math.abs(dx) < 0.02 ? 0 : dx;
      peri.style.transform = 'translate(-50%,-50%) translateX(' + (CAR.giro * r.width * 0.26).toFixed(1) + 'px)';
      raya.style.transform = 'rotate(' + (CAR.giro * 26).toFixed(1) + 'deg)';
    }
    vol.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      ptr = e.pointerId;
      try { vol.setPointerCapture(ptr); } catch (x) {}
      mover(e.clientX);
    });
    vol.addEventListener('pointermove', function (e) {
      if (ptr === null || e.pointerId !== ptr) return;
      e.preventDefault(); mover(e.clientX);
    });
    var soltarVol = function (e) {
      if (e && ptr !== null && e.pointerId !== ptr) return;
      ptr = null; CAR.giro = 0;
      peri.style.transform = 'translate(-50%,-50%)';
      raya.style.transform = 'rotate(0deg)';
    };
    vol.addEventListener('pointerup', soltarVol);
    vol.addEventListener('pointercancel', soltarVol);

    function boton(id, letra, etiqueta, clase) {
      var w = el('div', null, 'pc');
      w.dataset.k = id;
      var d = el('div', null, 'd' + (clase ? ' ' + clase : ''));
      d.textContent = letra;
      var t = el('div', null, 't');
      t.textContent = etiqueta;
      w.appendChild(d); w.appendChild(t);
      var on = function (e) {
        e.preventDefault(); e.stopPropagation();
        w.classList.add('on');
        try { d.setPointerCapture(e.pointerId); } catch (x) {}
        if (id === 'pcA') { CAR.acel = 1; CAR.acelHasta = performance.now() + 300; }
        else if (id === 'pcB') CAR.freno = 1;
        else if (id === 'pcSaltar') CAR.salto = 1;
        else if (id === 'pcItem') usarItem();
      };
      var off = function () {
        w.classList.remove('on');
        if (id === 'pcA') CAR.acel = 0;
        else if (id === 'pcB') CAR.freno = 0;
        else if (id === 'pcSaltar') CAR.salto = 0;
      };
      d.addEventListener('pointerdown', on);
      d.addEventListener('pointerup', off);
      d.addEventListener('pointercancel', off);
      /* sin pointerleave: el puntero esta capturado por el boton, asi que un
         dedo que se mueve un poco disparaba pointerleave y soltaba el
         acelerador a media recta (Sam: "mantener A no hace nada") */
      d.addEventListener('lostpointercapture', off);
      z.appendChild(w);
      return w;
    }
    boton('pcA', 'A', 'ACELERAR');
    boton('pcB', 'B', 'FRENAR');
    /* 15 dic 2026 - Sam: «por eso pon el boton de saltar». El kart salta de
       verdad (1.44 bloques) y con el salto se recogen las cajas que estan a 2
       bloques del asfalto. */
    boton('pcSaltar', '\u25B2', 'SALTAR');
    itemBtn = boton('pcItem', '\uD83C\uDF44', 'ITEM');

    pillBajar = el('button', 'pcBajar', 'pill');
    pillBajar.type = 'button';
    pillBajar.textContent = 'BAJARTE';
    pillBajar.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); bajar(); });
    z.appendChild(pillBajar);

    /* Sam (11 dic 04:17): sin carro cerca no hay boton, y en vez de la palabra
       lleva un volante dibujado (los emoji salen como cuadros vacios). */
    pillManejar = el('button', 'pcManejar', 'pill');
    pillManejar.type = 'button';
    pillManejar.setAttribute('aria-label', 'Manejar');
    pillManejar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" ' +
      'style="width:62%;height:62%;display:block;fill:none;stroke:#fff;stroke-width:2;' +
      'stroke-linecap:round;stroke-linejoin:round">' +
      '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="2.6"/>' +
      '<path d="M3.5 10.2h6M14.5 10.2h6M12 14.6V21"/></svg>';
    pillManejar.style.setProperty('display', 'none', 'important');
    pillManejar.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); manejar(); });
    /* fuera de #padCarro: tiene que verse a pie, cuando hay un coche cerca */
    pillManejar.__padOculto = 1;
    document.body.appendChild(pillManejar);

    /* el barrido de conectar.js esconde todo lo position:fixed que no lleve
       esta marca; el pad de a pie se defiende igual (__padOculto). */
    z.__padOculto = 1;
    document.body.appendChild(z);
    /* si alguien toca el style del boton o del pad, se repone en el acto */
    try {
      var mo = new MutationObserver(function () { afirmar(); });
      mo.observe(pillManejar, { attributes: true, attributeFilter: ['style'] });
      mo.observe(z, { attributes: true, attributeFilter: ['style'] });
    } catch (e) {}
    medir();
    try { colocarEmotes(); } catch (e) {}
  }

  /* tamaños y sitio: medidos sobre la pantalla real, no a ojo. En horizontal
     el volante va abajo a la izquierda y A/B/item abajo a la derecha, igual
     que el teclado de Mario Kart, sin tocar el mapa (arriba izq), la lista de
     conectados (arriba der), el chat (derecha) ni la barra de casillas. */
  /* ------------------------------------------------------------------------
     15 dic 2026 · HUECOS LIBRES DEL TECLADO DE CARRO (Mario Kart).
     Sam: «era que se sobreponían en Mario Kart». Medido en la pagina servida
     a 844x390 con el kart montado: el boton del ITEM caia encima del
     engranaje (1681 px2) y del boton de drones (1683 px2), y BAJARTE encima
     de EMOTES (105 px2). La causa no era un numero mal puesto: cada archivo
     (pad, drones.js, modo-creativo.js, camara.js) coloca su boton con su
     propia cuenta y nadie mira donde quedaron los demas.
     Aqui el pad mide lo que ya esta puesto y coloca SUS botones de carro en
     el primer hueco de verdad libre, probando sitios preferidos y, si no hay,
     una rejilla de 6 px. Si aun asi no cabe, no se toca nada: nunca se deja
     un boton encima de otro. El volante y A/B no se mueven.
     ------------------------------------------------------------------------ */
  function cajaViva(e) {
    if (!e) return null;
    try {
      var cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return null;
      var r = e.getBoundingClientRect();
      return (r.width > 3 && r.height > 3) ? r : null;
    } catch (x) { return null; }
  }
  /* Todo lo que ocupa sitio y NO es un boton del teclado de carro.
     El dron se deja fuera a proposito: su sitio lo reescribe colocaMicro()
     cada 1200 ms y si se midiera a si mismo el reparto oscilaria. */
  function ocupadosCarro() {
    var out = [];
    var ids = ['mm', 'mapaFF', 'plist', 'bar', 'mcSalir2', 'camBtn', 'bFS', 'ambQ',
               'mcAjustes', 'mcDescargaBoton', 'selloVersion', 'pcManejar'];
    for (var i = 0; i < ids.length; i++) {
      var r = cajaViva(document.getElementById(ids[i]));
      if (r) out.push(r);
    }
    /* #mkHud es una caja de ancho completo con los chips dentro: si se mide
       entera ocupa toda la banda de arriba. Se miden los chips. */
    var chips = document.querySelectorAll('#mkHud > *');
    for (i = 0; i < chips.length; i++) { var rk = cajaViva(chips[i]); if (rk) out.push(rk); }
    var pf = document.querySelectorAll('#padF .pf');
    for (i = 0; i < pf.length; i++) { var rp = cajaViva(pf[i]); if (rp) out.push(rp); }
    var ch = document.querySelectorAll('[id^="mcChat"]');
    for (i = 0; i < ch.length; i++) { var rc = cajaViva(ch[i]); if (rc) out.push(rc); }
    return out;
  }
  var MARGEN = 4;
  function libreCarro(c, occ) {
    for (var i = 0; i < occ.length; i++) {
      var o = occ[i];
      if (!(c.right + MARGEN <= o.left || c.left >= o.right + MARGEN ||
            c.bottom + MARGEN <= o.top || c.top >= o.bottom + MARGEN)) return false;
    }
    return true;
  }
  /* Primer hueco de verdad libre: primero los sitios preferidos en orden y,
     si ninguno sirve, el punto libre de una rejilla de 6 px MAS CERCANO al
     primer sitio preferido. Asi el boton se queda lo mas cerca posible de
     donde estaba, nunca encima de otro, y el resultado es el mismo en cada
     pasada (no baila). */
  function buscaHueco(w, h, cands, occ, W, H) {
    var i, x, y, c;
    for (i = 0; i < cands.length; i++) {
      x = Math.max(4, Math.min(W - w - 4, Math.round(cands[i][0])));
      y = Math.max(4, Math.min(H - h - 4, Math.round(cands[i][1])));
      c = { left: x, top: y, right: x + w, bottom: y + h };
      if (libreCarro(c, occ)) return c;
    }
    var ax = Math.max(4, Math.min(W - w - 4, Math.round(cands[0][0])));
    var ay = Math.max(4, Math.min(H - h - 4, Math.round(cands[0][1])));
    var mejor = null, mejorD = 1e9;
    for (y = 4; y <= H - h - 4; y += 6) {
      for (x = 4; x <= W - w - 4; x += 6) {
        var d = (x - ax) * (x - ax) + (y - ay) * (y - ay);
        if (d >= mejorD) continue;
        c = { left: x, top: y, right: x + w, bottom: y + h };
        if (libreCarro(c, occ)) { mejor = c; mejorD = d; }
      }
    }
    return mejor;
  }
  function ponerCaja(e, c) {
    if (!e || !c) return;
    e.style.left = c.left + 'px'; e.style.top = c.top + 'px';
    e.style.right = 'auto'; e.style.bottom = 'auto';
  }
  /* El boton de drones (drones.js) y el engranaje se pisaban 352 px2 con el
     kart montado. El pad ya le escribe la posicion al de drones con
     !important: aqui se le da un hueco libre que tambien respeta los botones
     del carro, en una hoja que se vuelve a poner al final de <head> para que
     gane a la de colocaMicro(). */
  function apartaDrones(occ, W, H) {
    var dr = document.querySelector('[aria-label^="Drones"]');
    var rd = cajaViva(dr);
    if (!rd) return;
    var w = Math.round(rd.width), h = Math.round(rd.height);
    var c = buscaHueco(w, h, [[rd.left, rd.top], [W - w - 8, Math.round(rd.bottom) + 6]], occ, W, H);
    if (!c) return;
    if (Math.abs(c.left - rd.left) < 1 && Math.abs(c.top - rd.top) < 1) return;
    var st = document.getElementById('padCarroEsquiva');
    if (!st) { st = document.createElement('style'); st.id = 'padCarroEsquiva'; }
    st.textContent = '[aria-label^="Drones"]{left:' + c.left + 'px!important;top:' + c.top +
      'px!important;right:auto!important;bottom:auto!important}';
    (document.head || document.documentElement).appendChild(st);
  }

  /* tamaños y sitio: medidos sobre la pantalla real, no a ojo. En horizontal
     el volante va abajo a la izquierda y A/B abajo a la derecha, igual que el
     teclado de Mario Kart, sin tocar el mapa (arriba izq), la lista de
     conectados (arriba der), el chat (derecha) ni la barra de casillas.
     El volante y A/B NO se mueven: Sam ya dijo que el volante no se toca. */
  function medir() {
    var z = document.getElementById('padCarro');
    if (!z) return;
    var W = window.innerWidth, H = window.innerHeight;
    var S = Math.min(W, H);
    var dVol = Math.round(Math.max(96, Math.min(170, S * 0.38)));
    var dA = Math.round(Math.max(64, Math.min(110, S * 0.24)));
    var dB = Math.round(Math.max(52, Math.min(88, S * 0.185)));
    var dI = Math.round(Math.max(46, Math.min(78, S * 0.17)));
    var dS = Math.round(Math.max(52, Math.min(86, S * 0.20)));
    var pie = 8;
    /* la barra de casillas (y a veces los corazones) viven abajo al centro: si
       esta ahi, los botones del carro se suben por encima para no taparla. */
    var pieY = pie;
    var bar = document.getElementById('bar');
    if (bar) {
      var rb = bar.getBoundingClientRect();
      if (rb.width > 4 && rb.height > 4 && rb.top > H * 0.55) pieY = Math.max(pie, Math.round(H - rb.top) + 6);
    }
    z.style.fontSize = Math.max(10, Math.round(S * 0.045)) + 'px';

    vol.style.width = dVol + 'px'; vol.style.height = dVol + 'px';
    vol.style.left = pie + 'px'; vol.style.bottom = pieY + 'px';
    var aro = vol.querySelector('.aro');
    aro.style.inset = Math.round(dVol * 0.09) + 'px';
    aro.style.borderWidth = Math.round(dVol * 0.075) + 'px';
    var peri = vol.querySelector('.peri');
    peri.style.marginLeft = '0px'; peri.style.marginTop = '0px';
    peri.style.transform = 'translate(-50%,-50%)';

    var q = function (k, d) {
      var e = z.querySelector('[data-k="' + k + '"] .d');
      if (e) { e.style.width = d + 'px'; e.style.height = d + 'px'; e.style.fontSize = Math.round(d * 0.42) + 'px'; }
    };
    q('pcA', dA); q('pcB', dB); q('pcItem', dI); q('pcSaltar', dS);
    var pos = function (k, right, bottom) {
      var e = z.querySelector('[data-k="' + k + '"]');
      if (e) { e.style.right = right + 'px'; e.style.bottom = bottom + 'px'; e.style.left = 'auto'; e.style.top = 'auto'; }
    };
    pos('pcA', pie, pieY);
    pos('pcB', pie + dA + Math.round(S * 0.03), pieY + 4);

    /* lo que ya esta puesto, mas los dos botones fijos del carro */
    var occ = ocupadosCarro();
    var cA = cajaViva(z.querySelector('[data-k="pcA"]')), cB = cajaViva(z.querySelector('[data-k="pcB"]'));
    var cV = cajaViva(vol);
    if (cA) occ.push(cA); if (cB) occ.push(cB); if (cV) occ.push(cV);

    /* SALTAR: al lado de B, hacia el centro, donde llega el pulgar derecho.
       Se coloca antes que el ITEM para que el ITEM le busque el hueco a el. */
    var es2 = z.querySelector('[data-k="pcSaltar"]');
    if (es2) {
      es2.style.right = 'auto'; es2.style.bottom = 'auto'; es2.style.left = 'auto'; es2.style.top = 'auto';
      var rs2 = es2.getBoundingClientRect();
      var ws2 = Math.round(rs2.width) || dS, hs2 = Math.round(rs2.height) || dS;
      var cbS = cajaViva(z.querySelector('[data-k="pcB"]'));
      var cs2 = buscaHueco(ws2, hs2, [
        [cbS ? cbS.left - 8 - ws2 : Math.round(W * 0.6), cbS ? cbS.top : H - pieY - hs2],
        [cbS ? cbS.left - 8 - ws2 : Math.round(W * 0.6), cbS ? cbS.top - hs2 - 6 : H - pieY - hs2],
        [Math.round(W * 0.55 - ws2 / 2), H - pieY - hs2]
      ], occ, W, H);
      ponerCaja(es2, cs2);
      var cnS = cajaViva(es2); if (cnS) occ.push(cnS);
    }

    /* ITEM: su sitio de siempre es el borde derecho; si ahi hay algo (el
       engranaje, el dron, el boton de camara) se corre al hueco libre mas
       cercano, que a 844x390 es la banda de arriba a la derecha. */
    var ei = z.querySelector('[data-k="pcItem"]');
    if (ei && getComputedStyle(ei).display !== 'none') {
      ei.style.left = 'auto'; ei.style.top = 'auto';
      ei.style.right = pie + 'px'; ei.style.bottom = (pieY + dA + Math.round(S * 0.075)) + 'px';
      var ri = ei.getBoundingClientRect();
      var wi = Math.round(ri.width) || dI, hi = Math.round(ri.height) || dI;
      var yItem = H - pieY - dA - Math.round(S * 0.075) - hi;
      var cb = cajaViva(z.querySelector('[data-k="pcB"]'));
      var ci = buscaHueco(wi, hi, [
        [cb ? cb.left - 8 - wi : W - pie - wi, cb ? cb.top : yItem],  /* junto a B */
        [cb ? cb.left - 8 - wi : W - pie - wi, cb ? cb.top - hi - 6 : yItem],
        [W - pie - wi, yItem],                            /* su sitio de siempre */
        [W - pie - wi, 8],                                /* esquina de arriba derecha */
        [Math.round(W * 0.66 - wi / 2), 8]                /* banda de arriba */
      ], occ, W, H);
      ponerCaja(ei, ci);
      /* Comprobacion final, con lo que hay puesto AHORA (el HUD se monta y se
         desmonta solo y el engranaje y el dron pueden aparecer despues de la
         primera medida). Si aun asi pisa algo, se sube en pasos de 6 px desde
         la altura de B hasta que quede libre: nunca se queda encima. */
      var cfin = cajaViva(ei);
      if (cfin) {
        var occAhora = ocupadosCarro();
        var cc0 = { left: cfin.left, top: cfin.top, right: cfin.right, bottom: cfin.bottom };
        if (!libreCarro(cc0, occAhora)) {
          var cb2 = cajaViva(z.querySelector('[data-k="pcB"]'));
          var xf = Math.max(4, Math.round((cb2 ? cb2.left - 8 - wi : W - pie - wi)));
          var yf = Math.round(cb2 ? cb2.top : yItem);
          for (var paso = 0; paso < 70; paso++) {
            var cy = Math.max(4, yf - paso * 6);
            var cc = { left: xf, top: cy, right: xf + wi, bottom: cy + hi };
            if (libreCarro(cc, occAhora)) { ponerCaja(ei, cc); break; }
          }
        }
      }
      var cn = cajaViva(ei); if (cn) occ.push(cn);
    }
    /* BAJARTE: encima del volante; si EMOTES u otro boton esta ahi, se sube. */
    if (pillBajar) {
      pillBajar.style.left = pie + 'px';
      pillBajar.style.right = 'auto';
      pillBajar.style.top = 'auto';
      pillBajar.style.bottom = (pieY + dVol + 8) + 'px';
      var rj = pillBajar.getBoundingClientRect();
      var wj = Math.round(rj.width), hj = Math.round(rj.height);
      /* dos sitios y nada mas, para que no baile: encima del volante y, si
         EMOTES esta ahi, justo debajo de EMOTES. */
      var em = cajaViva(document.querySelector('#padF [data-k="emotes"]'));
      var cj = buscaHueco(wj, hj, [
        [pie, H - pieY - dVol - 14 - hj],
        [pie, em ? em.bottom + 8 : H - pieY - dVol - 14 - hj],
        [pie + wj + 8, H - pieY - dVol - 14 - hj]
      ], occ, W, H);
      ponerCaja(pillBajar, cj);
      var cn2 = cajaViva(pillBajar); if (cn2) occ.push(cn2);
    }
    try { apartaDrones(occ, W, H); } catch (e) {}
  }

  /* lector de lo que ve el reparto de huecos: lo usa el probador, no pinta nada */
  window.__padCarroDebug = function () {
    var z = document.getElementById('padCarro');
    var r = function (e) { var c = cajaViva(e); return c ? { x: Math.round(c.left), y: Math.round(c.top), w: Math.round(c.width), h: Math.round(c.height) } : null; };
    var occ = ocupadosCarro();
    return {
      tipo: CAR.tipo, vw: window.innerWidth, vh: window.innerHeight,
      occ: occ.map(function (o) { return { x: Math.round(o.left), y: Math.round(o.top), w: Math.round(o.width), h: Math.round(o.height) }; }),
      ajustes: r(document.getElementById('mcAjustes')),
      drones: r(document.querySelector('[aria-label^="Drones"]')),
      item: z ? r(z.querySelector('[data-k="pcItem"]')) : null,
      bajar: r(pillBajar),
      a: z ? r(z.querySelector('[data-k="pcA"]')) : null,
      b: z ? r(z.querySelector('[data-k="pcB"]')) : null,
      vol: r(vol),
      manejar: r(pillManejar)
    };
  };

  /* MANEJAR vive fuera de #padCarro: se sube por encima de la barra de
     casillas cuando la barra esta abajo, igual que los botones del carro. */
  function colocarManejar() {
    if (!pillManejar) return;
    var H = window.innerHeight, base = 6;
    var bar = document.getElementById('bar');
    if (bar) {
      var r = bar.getBoundingClientRect();
      if (r.width > 4 && r.height > 4 && r.top > H * 0.55) base = Math.round(H - r.top) + 6;
    }
    pillManejar.style.bottom = base + 'px';
  }

  function usarItem() {
    try {
      if (window.__mkPuente && window.__mkPuente.usarItem) { window.__mkPuente.usarItem(); return; }
    } catch (e) {}
    aviso('Sin item en este mundo');
  }
  function bajar() {
    try {
      if (CAR.tipo === 'kart' && window.__mkPuente && window.__mkPuente.bajar) { window.__mkPuente.bajar(); return; }
      if (window.__conducir && window.__conducir.bajar) { window.__conducir.bajar(); return; }
    } catch (e) {}
  }
  /* Sam (11 dic 04:20): el boton se veia y se dejaba tocar pero el pad del
     carro no salia. Dos causas reales: (1) en el mundo Mario el vehiculo es el
     kart y lo lleva __mkPuente, no __conducir, asi que alternar() ahi no hacia
     nada; (2) con el avatar caido subir() se planta y solo deja un aviso
     arriba. Ahora MANEJAR sube al kart de Mario si esta a la vista, y si no
     logra subir lo dice donde se toco. */
  function manejar() {
    var kart = document.getElementById('mkSubir');
    var kartCerca = false;
    try { kartCerca = !!(kart && getComputedStyle(kart).display !== 'none'); } catch (e) {}
    if (kartCerca) { try { kart.click(); return; } catch (e) {} }
    var caido = false;
    try { caido = !!(window.__w && window.__w.me && window.__w.me.dead); } catch (e) {}
    if (caido) { aviso('Estas caido: espera a reaparecer'); return; }
    try {
      if (window.__conducir && window.__conducir.alternar) {
        window.__conducir.alternar();
        var e2 = window.__conducir.estadoCompleto ? window.__conducir.estadoCompleto() : null;
        if (e2 && !e2.conduciendo) aviso(e2.coches ? 'Acercate mas al coche' : 'Pon un coche de la biblioteca');
        return;
      }
    } catch (e) {}
    aviso('No hay nada que manejar aqui');
  }

  function aviso(txt) {
    var t = document.getElementById('pcAviso');
    if (!t) {
      t = document.createElement('div'); t.id = 'pcAviso';
      t.style.cssText = 'position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:10;' +
        'background:rgba(0,0,0,.75);color:#fff;font:700 13px system-ui,sans-serif;padding:7px 14px;' +
        'border-radius:14px;pointer-events:none;opacity:0;transition:opacity .15s';
      document.body.appendChild(t);
    }
    t.textContent = txt; t.style.opacity = 1;
    clearTimeout(t.__t); t.__t = setTimeout(function () { t.style.opacity = 0; }, 1100);
  }

  /* el teclado viejo de mundo-mario.js se queda apagado: el pad es el unico.
     Su HUD (VUELTA / TIEMPO / POS) se rescata, porque conectar.js lo escondia
     con el mismo barrido y sin el no se ve la carrera. */
  function cuidarMario(tipo) {
    var c = document.getElementById('mkCtl'), h = document.getElementById('mkHud');
    if (tipo === 'kart') {
      if (c) { c.__padOculto = 1; c.style.setProperty('display', 'none', 'important'); }
      if (h) { h.__padOculto = 1; if (h.style.display === 'none' || !h.style.display) h.style.display = 'block'; }
    } else if (h) {
      h.style.display = 'none';
    }
  }

  function aplicar() {
    requestAnimationFrame(aplicar);
    if (!CAR.tipo) return;
    /* con el acelerador pulsado se empuja el joystick al tope cada frame: el
       juego solo da la marcha maxima con el recorrido completo y el pulgar no
       siempre llega al borde */
    /* un toque corto tambien acelera: al pulsar se deja el acelerador
       encendido 300 ms aunque el dedo ya se haya ido (Sam: "14 toques y 0
       km/h") */
    var acelOn = CAR.acel || (performance.now() < CAR.acelHasta);
    if (CAR.tipo === 'kart') {
      var p = window.__mkPuente;
      if (p && p.inp) { p.inp.acel = acelOn ? 1 : 0; p.inp.freno = CAR.freno; p.inp.giro = CAR.giro; p.inp.izq = 0; p.inp.der = 0; p.inp.salto = CAR.salto ? 1 : 0; }
    } else {
      var j = window.__joy;
      if (j) { j.x = CAR.giro; j.y = acelOn ? -1 : (CAR.freno ? 1 : 0); }
    }
  }

  function cambiar(tipo) {
    var antes = CAR.tipo;
    CAR.tipo = tipo;
    var z = document.getElementById('padCarro');
    if (!z) { if (tipo) { montar(); z = document.getElementById('padCarro'); } }
    if (tipo) {
      document.body.classList.add('pf-carro');
      if (itemBtn) itemBtn.style.display = (tipo === 'kart') ? '' : 'none';
      if (z) { z.style.setProperty('display', 'block', 'important'); medir(); }
    } else {
      document.body.classList.remove('pf-carro');
      if (z) z.style.setProperty('display', 'none', 'important');
      CAR.acel = CAR.freno = 0; CAR.giro = 0;
      try { var j = window.__joy; if (j) { j.x = 0; j.y = 0; } } catch (e) {}
      try {
        var p = window.__mkPuente;
        if (p && p.inp) { p.inp.acel = 0; p.inp.freno = 0; p.inp.giro = 0; p.inp.izq = 0; p.inp.der = 0; p.inp.salto = 0; }
      } catch (e) {}
    }
    cuidarMario(tipo);
    if (pillManejar) pillManejar.style.setProperty('display', (tipo || !CAR.cerca) ? 'none' : 'block', 'important');
    if (antes !== tipo && tipo) aviso(tipo === 'kart' ? 'Kart: volante y A/B' : 'Coche: volante y A/B');
  }

  /* Deja el boton y el pad en el display que les toca. Se llama desde el
     observador y desde detectar(): lobby.js (hideHud) y conectar.js
     (limpiarHud) barren todo lo position:fixed y lo dejan en display:none a
     su manera, y con solo el temporizador de 250 ms el boton se pasaba ratos
     invisible: medido 1.2 s seguidos en none con el coche al lado, y el toque
     caia en la zona del joystick, o sea "lo toco y no pasa nada". */
  function afirmar() {
    try {
      if (pillManejar) {
        var quiero = (!CAR.tipo && CAR.cerca && !CAR.muerto) ? 'block' : 'none';
        if (pillManejar.style.display !== quiero) {
          if (quiero === 'block') colocarManejar();
          pillManejar.style.setProperty('display', quiero, 'important');
        }
      }
      if (CAR.tipo) {
        var zp = document.getElementById('padCarro');
        if (zp && zp.style.display !== 'block') { zp.style.setProperty('display', 'block', 'important'); medir(); }
      }
    } catch (e) {}
  }

  function detectar() {
    var tipo = '';
    try {
      var p = window.__mkPuente;
      if (p && p.estado && p.estado() === 'kart') tipo = 'kart';
      else if (!p && document.body.classList.contains('mk-conduciendo')) tipo = 'kart';
      else if (window.__conducir && window.__conducir.conduciendo) tipo = 'coche';
    } catch (e) {}
    var cerca = false, muerto = false;
    try {
      var e2 = window.__conducir && window.__conducir.estadoCompleto ? window.__conducir.estadoCompleto() : null;
      cerca = !!(e2 && e2.cerca);
    } catch (e) {}
    try { muerto = !!(window.__w && window.__w.me && window.__w.me.dead); } catch (e) {}
    CAR.muerto = muerto;
    if (cerca !== CAR.cerca) { CAR.cerca = cerca; colocarManejar(); }
    /* El display se re-afirma en cada vuelta y no solo al cambiar de estado:
       lobby.js (hideHud) y conectar.js (limpiarHud) barren todo lo
       position:fixed por su cuenta y dejan el boton o el pad en display:none
       sin avisar (medido: coche al lado, cerca=true y el boton en none). */
    afirmar();
    if (tipo !== CAR.tipo) cambiar(tipo);
    else cuidarMario(tipo);
    /* 15 dic: mientras hay teclado de carro se vuelve a medir cada 900 ms.
       colocaMicro() reescribe el sitio del dron cada 1200 ms y el HUD se
       monta y desmonta solo; sin este repaso el boton del ITEM volvia a
       caer encima del engranaje. */
    if (CAR.tipo) {
      var ah = performance.now();
      if (!CAR.tMedir || ah - CAR.tMedir > 900) { CAR.tMedir = ah; try { medir(); } catch (e) {} }
    }
  }

  function arrancar() {
    montar();
    try { colocarEmotes(); } catch (e) {}
    setInterval(function () { try { colocarEmotes(); } catch (e) {} try { dentroDePantalla(); } catch (e) {} }, 1200);
    detectar();
    setInterval(detectar, 250);
    window.addEventListener('resize', function () { if (CAR.tipo) medir(); colocarManejar(); try { colocarEmotes(); } catch (e) {} try { dentroDePantalla(); } catch (e) {} });
    window.addEventListener('orientationchange', function () { setTimeout(function () { if (CAR.tipo) medir(); }, 200); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { if (CAR.tipo) medir(); });
    requestAnimationFrame(aplicar);
    window.__padCarroAPI = {
      estado: function () {
        return { tipo: CAR.tipo, acel: CAR.acel, freno: CAR.freno, giro: CAR.giro, cerca: CAR.cerca,
                 cuerpo: document.body.className,
                 volante: vol ? vol.getBoundingClientRect() : null,
                 a: (function () { var e = document.querySelector('#padCarro [data-k="pcA"] .d'); return e ? e.getBoundingClientRect() : null; })(),
                 b: (function () { var e = document.querySelector('#padCarro [data-k="pcB"] .d'); return e ? e.getBoundingClientRect() : null; })(),
                 item: itemBtn ? itemBtn.getBoundingClientRect() : null,
                 bajar: pillBajar ? pillBajar.getBoundingClientRect() : null,
                 manejar: pillManejar ? { disp: getComputedStyle(pillManejar).display, r: pillManejar.getBoundingClientRect() } : null };
      }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
