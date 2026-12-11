/* La piedra lastima a los bots.
   Problema medido: al lanzar la piedra contra un bot a 2,2 bloques la vida
   del bot no baja. En el juego, tickProyectiles() solo revisa "mobs" (animales)
   y nunca "bots", asi que la piedra atraviesa a la gente del Pueblo.

   Este parche NO toca index.html: envuelve window.__accion.disparar, deja que
   el juego lance la piedra como siempre (visual, sonido y dano a animales) y
   ademas calcula si la piedra va a darle a un bot: mismo alcance, misma
   tolerancia que el juego usa para el golpe (0,7) y mismo dano que la piedra
   hace a un animal (6). El golpe se aplica cuando la piedra llegaria, a 26
   bloques por segundo, y solo si no hay un bloque en medio.

   Cuando el arreglo se haga dentro de index.html, este archivo se quita. */
(function () {
  if (window.__piedraBots) return; window.__piedraBots = 1;

  var VEL = 26;      // bloques por segundo de la piedra (igual que el juego)
  var DANO = 6;      // lo mismo que la piedra le hace a un animal
  var ALCANCE = 18;  // bloques
  var TOL = 0.7;     // radio de acierto alrededor de la linea de tiro

  var anterior = window.__accion && window.__accion.disparar;

  function botEnLaLinea() {
    var w = window.__w;
    if (!w || !w.bots || !w.camera) return null;
    var cam = w.camera;
    var dir = new (window.THREE.Vector3)();
    cam.getWorldDirection(dir);
    var best = null, bd = 1e9;
    for (var i = 0; i < w.bots.length; i++) {
      var b = w.bots[i];
      if (!b || b.caido) continue;
      var dx = b.x - cam.position.x;
      var dy = (b.y + 0.9) - cam.position.y;
      var dz = b.z - cam.position.z;
      var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d > ALCANCE || d < 0.4) continue;
      var t = dx * dir.x + dy * dir.y + dz * dir.z;
      if (t <= 0) continue;
      var px = dx - dir.x * t, py = dy - dir.y * t, pz = dz - dir.z * t;
      if (Math.sqrt(px * px + py * py + pz * pz) > TOL) continue;
      if (t < bd) { bd = t; best = b; }
    }
    if (!best) return null;
    try {
      var choque = w.raycast(Math.max(0.2, bd - 0.4));
      if (choque) {
        // el suelo que pisa el bot sale como choque: solo descartamos si el
        // bloque esta claramente antes que el bot
        var cx = choque.x + 0.5 - cam.position.x;
        var cy = choque.y + 0.5 - cam.position.y;
        var cz = choque.z + 0.5 - cam.position.z;
        if (Math.sqrt(cx * cx + cy * cy + cz * cz) < bd - 1.5) return null;
      }
    } catch (e) {}
    return { bot: best, dist: bd };
  }

  if (!window.__accion) window.__accion = {};
  window.__accion.disparar = function () {
    try { if (anterior) anterior(); } catch (e) {}
    var tiro = botEnLaLinea();
    if (!tiro) return;
    var espera = Math.min(1500, Math.round(tiro.dist / VEL * 1000));
    setTimeout(function () {
      try { window.__w.golpearJugador(tiro.bot.id, DANO); } catch (e) {}
    }, espera);
  };
})();
