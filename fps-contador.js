/*!
 * fps-contador.js - Mundo Cubos
 * Contador de cuadros por segundo para ver en el telefono.
 *   - Muestra cuadros por segundo, milisegundos por cuadro y el peor cuadro del ultimo medio segundo.
 *   - Boton pequeno para encenderlo y apagarlo. Apagado no tapa nada de la pantalla.
 *   - Recuerda si estaba encendido (localStorage 'mc_fps').
 *   - Tambien se enciende y apaga con la tecla F3.
 * No toca el juego: solo mide y dibuja un cuadro de texto.
 */
(function () {
  'use strict';
  if (window.__fpsContador) return;

  var CLAVE = 'mc_fps';
  var encendido = false;
  try { encendido = localStorage.getItem(CLAVE) === '1'; } catch (e) {}

  var btn = document.createElement('button');
  btn.id = 'bFps';
  btn.type = 'button';
  btn.textContent = 'fps';
  btn.setAttribute('aria-label', 'Contador de cuadros por segundo');
  btn.style.cssText = [
    'position:fixed', 'left:50%', 'transform:translateX(-50%)',
    'top:calc(max(4px,env(safe-area-inset-top)) + 2px)',
    'z-index:7', 'height:24px', 'min-width:34px', 'padding:0 7px', 'border-radius:12px',
    'border:2px solid #373737', 'background:#2b3d52', 'color:#fff',
    'font:800 11px system-ui,sans-serif', 'touch-action:manipulation', 'opacity:.42'
  ].join(';');

  var caja = document.createElement('div');
  caja.id = 'fpsCaja';
  caja.style.cssText = [
    'position:fixed', 'left:50%', 'transform:translateX(-50%)',
    'top:calc(max(4px,env(safe-area-inset-top)) + 30px)',
    'z-index:7', 'display:none', 'padding:3px 8px', 'border-radius:9px',
    'background:rgba(12,16,22,.78)', 'color:#eaf6ff', 'pointer-events:none',
    'font:700 11px/1.3 ui-monospace,Menlo,Consolas,monospace', 'white-space:nowrap'
  ].join(';');

  function pintar() {
    btn.style.opacity = encendido ? '.9' : '.42';
    btn.style.background = encendido ? '#2f6b3a' : '#2b3d52';
    caja.style.display = encendido ? 'block' : 'none';
  }

  function alternar() {
    encendido = !encendido;
    try { localStorage.setItem(CLAVE, encendido ? '1' : '0'); } catch (e) {}
    pintar();
  }

  var frames = 0, t0 = performance.now(), ultimo = t0, peor = 0, fps = 0, ms = 0;

  function bucle() {
    var ahora = performance.now();
    var dt = ahora - ultimo;
    ultimo = ahora;
    if (dt > peor) peor = dt;
    frames++;
    var ventana = ahora - t0;
    if (ventana >= 500) {
      fps = frames * 1000 / ventana;
      ms = ventana / frames;
      if (encendido) {
        caja.textContent =
          fps.toFixed(1) + ' fps \u00b7 ' +
          ms.toFixed(1) + ' ms \u00b7 peor ' + peor.toFixed(0) + ' ms';
      }
      frames = 0; t0 = ahora; peor = 0;
    }
    requestAnimationFrame(bucle);
  }

  btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); alternar(); });
  btn.addEventListener('touchstart', function (e) { e.preventDefault(); e.stopPropagation(); alternar(); }, { passive: false });
  document.addEventListener('keydown', function (e) { if (e.code === 'F3') { e.preventDefault(); alternar(); } });

  function montar() {
    if (document.getElementById('bFps')) return;
    document.body.appendChild(btn);
    document.body.appendChild(caja);
    pintar();
    requestAnimationFrame(bucle);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();

  window.__fpsContador = {
    encender: function () { encendido = true; pintar(); },
    apagar: function () { encendido = false; pintar(); },
    alternar: alternar,
    datos: function () { return { fps: +fps.toFixed(1), ms: +ms.toFixed(1), encendido: encendido }; }
  };
})();
