/* modo-creativo.js - Mundo Cubos
   Modo de juego y dificultad elegibles en la ventana de iniciar, y creativo
   usable con el dedo en el telefono.

   QUE ESTABA MAL (medido en la pagina servida el 11 dic, 844x390):
   1. El boton MODO: SUPERVIVENCIA / MODO: CREATIVO de la ventana de iniciar
      solo escribia localStorage.mc_mode. El juego lee el modo UNA vez al
      cargar la pagina, asi que al darle a INICIAR entrabas en supervivencia
      con el boton diciendo CREATIVO. Solo se aplicaba recargando.
   2. El unico sitio para cambiar el modo en caliente era el panel de ajustes,
      y el pad nuevo esconde su boton (#bSet) con display:none. En el telefono
      el panel era inalcanzable.
   3. La dificultad (Pacifico / Facil / Normal / Dificil) existia, pero solo
      dentro de ese panel escondido y sin guardarse por jugador.
   4. En creativo los corazones seguian a la vista y no habia boton de volar
      (el 🕊 viejo lo esconde el pad) ni forma de bajar volando (#bDown
      tambien escondido): el unico gesto era doble toque en SALTAR.

   QUE HACE ESTE ARCHIVO:
   - El boton de modo de la ventana de iniciar aplica el modo AL INSTANTE al
     juego vivo, y otra vez al darle a INICIAR. Sin recargar.
   - Agrega el boton de DIFICULTAD junto al de modo, en la ventana de iniciar.
     Se guarda en localStorage.mc_diff y se aplica al entrar. Niveles y dano
     medidos: Pacifico 0, Facil 2, Normal 3, Dificil 5 por un golpe de 3.
   - Devuelve el acceso al panel de ajustes con un boton ⚙ visible.
   - Creativo: esconde los corazones, pone boton 🕊 para volar y boton ⬇ para
     bajar mientras vuelas. El doble toque en SALTAR sigue funcionando.
   - Los tres botones nuevos buscan su hueco midiendo los botones del pad, asi
     que no se enciman ni en horizontal ni en vertical.

   No toca index.html, ni pad-final.js, ni lobby.js. Se carga al final.
*/
(function () {
  'use strict';
  if (window.__modoCreativo) return;
  window.__modoCreativo = 1;

  var NIVELES = ['PACIFICO', 'FACIL', 'NORMAL', 'DIFICIL'];

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function setls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function juego() { return window.__w || null; }
  function modoElegido() { return ls('mc_mode') === 'creative' ? 'creative' : 'survival'; }
  function difElegida() {
    var v = parseInt(ls('mc_diff'), 10);
    return (v >= 0 && v <= 3) ? v : 2;   /* Normal: el defecto que ya tenia el juego */
  }

  /* ---------- 1. aplicar el modo al juego que ya esta corriendo ---------- */
  function aplicarModo() {
    var w = juego();
    if (!w || !w.me || typeof w.setMode !== 'function') return false;
    var m = modoElegido();
    if (w.me.mode !== m) { try { w.setMode(m); } catch (e) { return false; } }
    return true;
  }

  /* ---------- 2. aplicar la dificultad con el panel del propio juego ----------
     La dificultad vive dentro del cierre de index.html y el unico camino
     publico es el boton del panel de ajustes: se abre, se toca el nivel y se
     cierra en el mismo cuadro, asi que el panel no llega a verse. */
  function aplicarDificultad() {
    var w = juego();
    if (!w) return false;
    var i = difElegida();
    if (typeof w.DIFF === 'number' && w.DIFF === i) return true;
    var bSet = document.getElementById('bSet');
    if (!bSet) return false;
    try { bSet.click(); } catch (e) { return false; }
    var btns = document.querySelectorAll('#smDiff button');
    if (btns[i]) { try { btns[i].click(); } catch (e) {} }
    try { var c = document.querySelector('#smClose'); if (c) c.click(); } catch (e) {}
    return true;
  }

  /* ---------- 3. hueco libre: no pisar ningun boton del pad ---------- */
  var PROPIOS = ['mcVolar', 'mcBajar', 'mcAjustes'];

  function ocupados() {
    var rs = [];
    var sel = '[data-k], #padF button, #padDer button, #bar, #hearts, #stick, #padMira';
    var els = document.querySelectorAll(sel);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (PROPIOS.indexOf(el.id) >= 0) continue;
      var s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden') continue;
      var r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      rs.push(r);
    }
    return rs;
  }

  function choca(x, y, S, rs, m) {
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i];
      if (x < r.right + m && x + S > r.left - m && y < r.bottom + m && y + S > r.top - m) return true;
    }
    return false;
  }

  /* busca hueco con preferencia por la esquina inferior derecha (pulgar) */
  function buscarHueco(rs, S, yaPuestos) {
    var W = innerWidth, H = innerHeight, m = 10;
    var mejor = null, mejorPunt = 1e9;
    for (var y = H - S - 6; y >= 6; y -= 6) {
      for (var x = W - S - 6; x >= 6; x -= 6) {
        if (choca(x, y, S, rs, m)) continue;
        var choquePropio = false;
        for (var k = 0; k < yaPuestos.length; k++) {
          var p = yaPuestos[k];
          if (x < p[0] + S + m && x + S > p[0] - m && y < p[1] + S + m && y + S > p[1] - m) { choquePropio = true; break; }
        }
        if (choquePropio) continue;
        /* que de verdad se pueda tocar ahi: si otro control invisible tapa el
           hueco, el toque se lo come el y el boton queda de adorno */
        if (!tocable(x + S / 2, y + S / 2)) continue;
        /* preferir abajo y a la derecha */
        var punt = (H - (y + S)) * 1.0 + (W - (x + S)) * 0.35;
        if (punt < mejorPunt) { mejorPunt = punt; mejor = [x, y]; }
      }
    }
    return mejor;
  }

  function tocable(x, y) {
    /* Solo se rechaza el hueco si encima hay un CONTROL del pad: hay capas a
       pantalla completa (la de la zona, por ejemplo) que no deben contar, o
       ningun sitio valdria nunca. */
    var pila = document.elementsFromPoint(x, y) || [];
    for (var i = 0; i < pila.length; i++) {
      var el = pila[i];
      if (PROPIOS.indexOf(el.id) >= 0) return true;
      if (el.matches && el.matches('[data-k], #bar, #hearts, #stick, #padMira')) return false;
    }
    return true;
  }

  /* Respaldo: si no aparece ningun hueco libre, colgar los botones de la
     columna de SALTAR, que ya es la columna del pulgar derecho en el pad. */
  function huecoRespaldo(rs, yaPuestos) {
    var S = 44, s = document.querySelector('#padF [data-k="saltar"]');
    if (!s) return null;
    var r = s.getBoundingClientRect();
    if (r.width < 8) return null;
    var cands = [[r.left + r.width / 2 - S / 2, r.top - S - 12],
                 [r.left + r.width / 2 - S / 2, r.top - 2 * (S + 12)],
                 [r.left + r.width / 2 - S / 2, r.bottom + 12]];
    for (var i = 0; i < cands.length; i++) {
      var x = cands[i][0], y = cands[i][1];
      if (x < 4 || y < 4 || x + S > innerWidth - 4 || y + S > innerHeight - 4) continue;
      if (choca(x, y, S, rs, 6)) continue;
      var mal = false;
      for (var k = 0; k < yaPuestos.length; k++) {
        var p = yaPuestos[k];
        if (x < p[0] + S + 6 && x + S > p[0] - 6 && y < p[1] + S + 6 && y + S > p[1] - 6) { mal = true; break; }
      }
      if (!mal) return [x, y];
    }
    return null;
  }

  function colocar(btn, rs, yaPuestos) {
    var S = 44;
    var p = buscarHueco(rs, S, yaPuestos) || huecoRespaldo(rs, yaPuestos);
    if (!p) return null;
    btn.style.left = p[0] + 'px';
    btn.style.top = p[1] + 'px';
    btn.style.right = 'auto';
    btn.style.bottom = 'auto';
    return p;
  }

  function nuevoBoton(id, txt, etiqueta, alPulsar) {
    var b = document.createElement('button');
    b.id = id;
    b.textContent = txt;
    b.setAttribute('aria-label', etiqueta);
    b.style.cssText = 'position:fixed;left:-999px;top:-999px;width:44px;height:44px;display:none;' +
      'align-items:center;justify-content:center;border:3px solid rgba(255,255,255,.55);border-radius:50%;' +
      'background:rgba(18,22,28,.82);color:#fff;font:900 20px system-ui,sans-serif;z-index:12;padding:0;' +
      'touch-action:none;-webkit-user-select:none;user-select:none;box-sizing:border-box';
    if (alPulsar) {
      b.addEventListener('pointerdown', function (e) {
        e.preventDefault(); e.stopPropagation();
        /* capturar el puntero: asi mover el dedo no dispara pointerleave y
           suelta el boton a media pulsacion */
        try { b.setPointerCapture(e.pointerId); } catch (x) {}
        alPulsar(true, e);
      }, false);
      var fin = function (e) { try { alPulsar(false, e); } catch (x) {} };
      b.addEventListener('pointerup', fin, false);
      b.addEventListener('pointercancel', fin, false);
      b.addEventListener('pointerleave', fin, false);
    } else {
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); }, false);
    }
    document.body.appendChild(b);
    return b;
  }

  function asegurarBotones() {
    var w = juego();
    if (!w || !w.me) return;
    var cre = w.me.mode === 'creative';

    var volar = document.getElementById('mcVolar');
    if (!volar) {
      volar = nuevoBoton('mcVolar', '🕊', 'Volar (solo creativo)', function (on) {
        if (!on) return;
        var ww = juego();
        if (!ww || !ww.me || ww.me.mode !== 'creative') return;
        try { window.toggleFly(); } catch (e) {}
      });
    }
    var bajar = document.getElementById('mcBajar');
    if (!bajar) {
      bajar = nuevoBoton('mcBajar', '⬇', 'Bajar volando', function (on) {
        try { window.__accion.abajo(!!on); } catch (e) {}
      });
    }
    var aj = document.getElementById('mcAjustes');
    if (!aj) {
      aj = nuevoBoton('mcAjustes', '⚙', 'Ajustes', null);
      aj.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var bSet = document.getElementById('bSet');
        if (bSet) { try { bSet.click(); } catch (x) {} }
      }, false);
    }

    /* visibilidad */
    volar.style.display = cre ? 'flex' : 'none';
    bajar.style.display = (cre && w.me.fly) ? 'flex' : 'none';
    aj.style.display = 'flex';

    /* huecos: solo se recalculan si el boton aun no tiene sitio */
    var rs = ocupados();
    var puestos = [];
    [volar, bajar, aj].forEach(function (b) {
      if (!b) return;
      /* 635 · el engranaje tiene sitio fijo: nunca encima de la rejilla de
         bloques ni del boton de drones. Los demas siguen buscando hueco. */
      if (b.id === 'mcAjustes') {
        var fx = Math.max(0, window.innerWidth - 54), fy = 128;
        b.style.left = fx + 'px'; b.style.top = fy + 'px';
        b.style.right = 'auto'; b.style.bottom = 'auto';
        b.__mcPos = [fx, fy];
        return;
      }
      if (b.__mcPos && !choca(b.__mcPos[0], b.__mcPos[1], 44, rs, 0) && tocable(b.__mcPos[0] + 22, b.__mcPos[1] + 22)) { puestos.push(b.__mcPos); return; }
      b.__mcPos = null;
      var p = colocar(b, rs, puestos);
      if (p) { b.__mcPos = p; puestos.push(p); }
    });
  }

  /* ---------- 4. HUD de creativo: corazones fuera y zona que se cierra fuera ----------
     La zona que se cierra (circulo en el minimapa, contador "Zona se cierra en Ns"
     y aviso rojo "Fuera de la zona") es del mundo cerrado de antes y en creativo
     no pinta nada. mapa.js lee window.__mapaFFconfig en cada cuadro y arranca la
     zona solo si su bandera esta encendida: apagandola ANTES de entrar al mundo
     no llega a existir. Se guarda la configuracion anterior para devolverla al
     volver a supervivencia. */
  function mundoActual() {
    var w = juego();
    if (w && w.WORLD) return w.WORLD;
    try { return new URLSearchParams(location.search).get('w') || 'principal'; } catch (e) { return 'principal'; }
  }
  /* Mundo Cubos no lleva zona que se cierra, ni en creativo ni en supervivencia
     (el mundo ya es infinito). El mecanismo NO se toca: sigue entero para los
     mundos de combate, que son los que lo piden (fortnite, islas). */
  var MUNDOS_CON_ZONA = { fortnite: 1, islas: 1 };

  function aplicarZona() {
    var m = mundoActual();
    var apagar = !MUNDOS_CON_ZONA[m];
    if (apagar) {
      if (!window.__mcZonaOff) {
        window.__mcZonaPrev = window.__mapaFFconfig || null;
        var cfg = {};
        if (window.__mapaFFconfig) for (var k in window.__mapaFFconfig) cfg[k] = window.__mapaFFconfig[k];
        cfg.zona = false;
        window.__mapaFFconfig = cfg;
        window.__mcZonaOff = 1;
      }
      var fu = document.getElementById('mapaFFfuera');
      if (fu) fu.style.display = 'none';
    } else if (window.__mcZonaOff) {
      window.__mapaFFconfig = window.__mcZonaPrev || null;
      window.__mcZonaOff = 0;
    }
  }

  function pintar() {
    var w = juego();
    var cre = !!(w && w.me && w.me.mode === 'creative');
    var h = document.getElementById('hearts');
    if (h) h.style.display = cre ? 'none' : '';
    var d = document.getElementById('dmg');
    if (d && cre) d.style.opacity = 0;
    var chip = document.getElementById('lbDiff');
    if (chip) chip.style.opacity = cre ? '.45' : '1';
    aplicarZona();
  }

  /* ---------- 5. vuelo por doble toque, sin anularse con el pad ---------- */
  function engancharVuelo() {
    if (!window.toggleFly || window.__mcFlyWrap) return;
    var orig = window.toggleFly;
    window.__mcFlyWrap = 1;
    window.toggleFly = function () {
      var t = performance.now();
      /* pad-final tambien detecta el doble toque: si los dos disparan a la vez
         el vuelo se encenderia y se apagaria en el mismo toque */
      if (window.__mcFlyT && t - window.__mcFlyT < 150) return;
      window.__mcFlyT = t;
      return orig.apply(this, arguments);
    };
  }

  function engancharSaltar() {
    var b = document.querySelector('#padF [data-k="saltar"]');
    if (!b || b.__mcDoble) return;
    b.__mcDoble = 1;
    var ultimo = 0;
    b.addEventListener('pointerdown', function () {
      var w = juego();
      if (!w || !w.me || w.me.mode !== 'creative') return;
      var ahora = performance.now();
      if (ahora - ultimo < 600) { ultimo = 0; try { window.toggleFly(); } catch (e) {} }
      else ultimo = ahora;
    }, false);
  }

  /* ---------- 6. ventana de iniciar: boton de dificultad ---------- */
  function pintarChip() {
    var d = document.getElementById('lbDiff');
    if (!d) return;
    /* el lobby recoloca su boton de modo al girar la pantalla: el de
       dificultad lo sigue, una fila mas arriba, para que no se desalineen */
    var m = document.getElementById('lbModo');
    if (m) {
      var rm = m.getBoundingClientRect();
      if (rm.width > 10 && innerWidth > 0 && innerHeight > 0) {
        d.style.left = (rm.left / innerWidth * 100) + '%';
        d.style.width = (rm.width / innerWidth * 100) + '%';
        d.style.height = (rm.height / innerHeight * 100) + '%';
        d.style.top = ((rm.top - rm.height - 6) / innerHeight * 100) + '%';
        d.style.right = 'auto';
        d.style.bottom = 'auto';
      }
    }
    var cre = modoElegido() === 'creative';
    d.textContent = 'DIFICULTAD: ' + NIVELES[difElegida()];
    d.style.borderColor = cre ? '#3a4a66' : '#8a5a12';
    d.style.opacity = cre ? '.45' : '1';
    d.title = 'Solo cuenta en supervivencia. Vale para todos los jugadores de este mundo.';
  }

  function crearChipDificultad() {
    if (document.getElementById('lbDiff')) return;
    var modo = document.getElementById('lbModo');
    if (!modo) return;
    var d = document.createElement('div');
    d.id = 'lbDiff';
    d.className = 'abs tap';
    /* mismo estilo que el boton de modo, una fila mas arriba */
    d.style.cssText = modo.style.cssText;
    d.style.top = '62.5%';
    d.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      setls('mc_diff', String((difElegida() + 1) % 4));
      pintarChip();
      aplicarDificultad();
    }, false);
    modo.parentNode.appendChild(d);
    pintarChip();
  }

  function engancharLobby() {
    var modo = document.getElementById('lbModo');
    if (modo && !modo.__mcAplicar) {
      modo.__mcAplicar = 1;
      /* el manejador de lobby.js corre antes (se registro antes): al llegar
         aqui localStorage ya tiene el modo nuevo */
      modo.addEventListener('click', function () {
        setTimeout(function () { aplicarModo(); pintarChip(); pintar(); asegurarBotones(); }, 0);
      }, false);
    }
    var start = document.getElementById('lbStart');
    if (start && !start.__mcAplicar) {
      start.__mcAplicar = 1;
      start.addEventListener('click', function () {
        var n = 0;
        var t = setInterval(function () {
          var ok = aplicarModo();
          aplicarDificultad();
          pintar(); asegurarBotones();
          if ((ok && ++n > 2) || ++n > 24) clearInterval(t);
        }, 250);
      }, false);
    }
  }


  /* ---------- 7. municion de piedra (para el boton RECARGAR del pad) ----------
     Hoy el juego no lleva ninguna cuenta: lanzarProyectil() crea la piedra de
     la nada. Aqui se lleva una cuenta de verdad, apoyada en la mochila: la
     piedra sale del inventario, 1 por carga. Empieza en 0/0: si el jugador no
     tiene piedra, cargar() devuelve false y el boton se queda apagado con la
     verdad, sin contadores de mentira. */
  var mun = { mano: 0, manoMax: 8 };
  var tipoPiedraCache = 0;
  /* 617 · Sam: "la piedra no se carga a mi mochila". El motor NO guarda la
     piedra como "Piedra": al romper un bloque 3 la pasa a ADOQUIN (el mismo
     remapeo que usa el juego: er={1:2, 3:12, 10:0, 31:30}). Por eso el contador
     de municion leia siempre 0 y decia "no tienes piedras" aunque picara.
     Ahora la municion es lo que de verdad suelta la piedra: adoquin. */
  /* 619 · Sam: "debe recolectar piedra", no adoquin. La piedra picada se
     guarda tal cual (id 3) y la municion vuelve a leer esa casilla. */
  function tipoPiedra() {
    if (tipoPiedraCache) return tipoPiedraCache;
    var T = window.TYPES || [];
    for (var i = 1; i < T.length; i++) if (T[i] && /^piedra$/i.test(T[i].n || '') && !T[i].tool) { tipoPiedraCache = i; return i; }
    tipoPiedraCache = 3;
    return 3;
  }
  /* 622: cartel propio de piedras, reutilizado por RECARGAR y por DISPARAR */
  function avisarPiedras(txt) {
    try {
      var caja = document.getElementById('mcAvisoPiedras');
      if (!caja) {
        caja = document.createElement('div');
        caja.id = 'mcAvisoPiedras';
        caja.style.cssText = 'position:fixed;left:50%;top:45%;transform:translateX(-50%);z-index:60;background:rgba(0,0,0,.78);color:#fff;padding:10px 16px;border-radius:12px;font:700 14px system-ui,sans-serif;text-align:center;pointer-events:none;max-width:80vw;transition:opacity .4s;visibility:visible !important';
        document.body.appendChild(caja);
      }
      caja.textContent = txt;
      caja.style.display = 'block';
      caja.style.opacity = 1;
      clearTimeout(caja.__t);
      caja.__t = setTimeout(function () {
        try { caja.style.opacity = 0; setTimeout(function () { try { caja.style.display = 'none'; } catch (e) {} }, 450); } catch (e) {}
      }, 2200);
    } catch (e) {}
  }

  /* 622: etiqueta RECARGAR debajo del boton del contador de municion */
  function asegurarEtiquetaRecargar() {
    try {
      var b = document.querySelector('[data-k="recargar"]');
      if (!b) return;
      var l = document.getElementById('mcEtqRecargar');
      if (!l) { l = document.createElement('div'); l.id = 'mcEtqRecargar'; l.textContent = 'RECARGAR'; document.body.appendChild(l); }
      var r = b.getBoundingClientRect();
      l.style.cssText = 'position:fixed;left:' + Math.round(r.left + r.width / 2) + 'px;top:' + Math.round(r.bottom + 1) + 'px;transform:translateX(-50%);z-index:41;color:#fff;font:700 9px system-ui,sans-serif;text-shadow:0 1px 2px #000;pointer-events:none;letter-spacing:.3px;white-space:nowrap';
    } catch (e) {}
  }

  function engancharMunicion() {
    if (!window.__mcMunicion) {
      window.__mcMunicion = {
        leer: function () {
          var w = juego(), t = tipoPiedra();
          return { mano: mun.mano, mochila: (w && w.me && w.me.inv) ? (w.me.inv[t] || 0) : 0, manoMax: mun.manoMax };
        },
        cargar: function () {
          var w = juego(), t = tipoPiedra();
          if (!w || !w.me || !w.me.inv) return false;
          if (mun.mano >= mun.manoMax) return false;
          var q = w.me.inv[t] || 0;
          if (q <= 0) return false;
          w.me.inv[t] = q - 1; mun.mano++;
          try { w.refreshBar(); } catch (e) {}
          return true;
        },
        /* 622 · Sam: la piedra debe pasar de la mochila a la mano sin pelearse.
           cargarTodo llena la mano hasta manoMax de un solo toque. */
        cargarTodo: function () {
          var w = juego(), t = tipoPiedra(), n = 0;
          if (!w || !w.me || !w.me.inv) return 0;
          while (mun.mano < mun.manoMax) {
            var q = w.me.inv[t] || 0;
            if (q <= 0) break;
            w.me.inv[t] = q - 1; mun.mano++; n++;
          }
          if (n) { try { w.refreshBar(); } catch (e) {} }
          return n;
        },
        gastar: function () {
          if (mun.mano <= 0) return false;
          mun.mano--;
          return true;
        }
      };
    }
    /* el pad publicado llama a window.__recargar (no a __mcMunicion): se le da
       la accion de verdad y un aviso propio, porque el pad dice "Recargando"
       pase lo que pase y no queremos que mienta */
    if (typeof window.__recargar !== 'function' || !window.__recargar.__mcMun) {
      window.__recargar = function () {
        /* 622: un toque llena la mano hasta manoMax, no de una en una */
        var n = window.__mcMunicion.cargarTodo();
        var lee = window.__mcMunicion.leer();
        avisarPiedras(n > 0 ? ('Cargado: ' + lee.mano + '/' + lee.manoMax + ' en la mano') : (lee.mochila > 0 ? 'La mano ya esta llena' : 'No hay piedra en la mochila'));
        return n > 0;
      };
      window.__recargar.__mcMun = 1;
    }

    /* registro de aciertos: el pad y el juego se engancharan aqui cuando el
       index llame a __mcImpacto._avisar({tipo:'mob'}). Hoy NADA lo llama
       todavia, asi que esto queda listo pero sin efecto. */
    if (!window.__mcImpacto) {
      window.__mcImpacto = {
        _fns: [],
        registrar: function (fn) {
          if (typeof fn !== 'function') return function () {};
          window.__mcImpacto._fns.push(fn);
          return function () {
            var i = window.__mcImpacto._fns.indexOf(fn);
            if (i >= 0) window.__mcImpacto._fns.splice(i, 1);
          };
        },
        _avisar: function (d) {
          for (var i = 0; i < window.__mcImpacto._fns.length; i++) {
            try { window.__mcImpacto._fns[i](d); } catch (e) {}
          }
        }
      };
    }

    var a = window.__accion;
    if (a && typeof a.disparar === 'function' && !a.__mcMun) {
      var orig = a.disparar;
      a.disparar = function () {
        /* 622 · Sam: "disparas y consume de lo que traes, sin recargar".
           Si la mano esta vacia y hay piedra en la mochila, se toma una sola
           y se dispara: un toque, como en Minecraft. */
        if (!window.__mcMunicion.gastar()) {
          if (window.__mcMunicion.cargar()) { window.__mcMunicion.gastar(); return orig.apply(this, arguments); }
          /* 610: sin piedras en la mano no se lanza nada. Antes se volvia en
             silencio y parecia que el boton estaba roto. El aviso va en un
             cartel propio: el #tip del juego lo apaga otro sistema y no se veia. */
          try {
            var lee = window.__mcMunicion.leer();
            avisarPiedras('No tienes piedras: pica piedra para conseguirlas');
          } catch (e) {}
          return false;
        }
        return orig.apply(this, arguments);
      };
      a.__mcMun = 1;
    }
  }

  function tick() {
    engancharMunicion();
    asegurarEtiquetaRecargar();
    engancharVuelo();
    engancharSaltar();
    crearChipDificultad();
    engancharLobby();
    asegurarBotones();
    pintar();
  }

  /* si la ultima eleccion fue creativo, apagar la zona ANTES de que exista el
     jugador: asi no llega a arrancar al entrar al mundo */
  if (!MUNDOS_CON_ZONA[mundoActual()] && !window.__mcZonaOff) {
    window.__mcZonaPrev = window.__mapaFFconfig || null;
    var cfg0 = {};
    if (window.__mapaFFconfig) for (var k0 in window.__mapaFFconfig) cfg0[k0] = window.__mapaFFconfig[k0];
    cfg0.zona = false;
    window.__mapaFFconfig = cfg0;
    window.__mcZonaOff = 1;
  }

  tick();
  setInterval(tick, 500);
  addEventListener('resize', function () {
    PROPIOS.forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.__mcPos = null;
    });
    asegurarBotones();
  });
  addEventListener('orientationchange', function () {
    PROPIOS.forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.__mcPos = null;
    });
    setTimeout(asegurarBotones, 300);
  });
})();
