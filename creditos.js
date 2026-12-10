/* Mundo Cubos - Creditos de las bibliotecas de animacion y de modelos.
   Se abren desde el menu: ajustes (engranaje) > Creditos.
   Una linea por biblioteca, con el texto que exige cada licencia. */
(function () {
  var L = [
    { t: 'CMU Graphics Lab Motion Capture Database (Carnegie Mellon University)',
      x: ['The data used in this project was obtained from mocap.cs.cmu.edu.',
          'The database was created with funding from NSF EIA-0196217.'] },
    { t: 'Open Motion Project - ACCAD (Advanced Computing Center for the Arts and Design), The Ohio State University',
      x: ['Open Motion Project by ACCAD/The Ohio State University is licensed under a Creative Commons Attribution 3.0 Unported License.',
          'https://accad.osu.edu/research/motion-lab/mocap-system-and-data'] },
    { t: '100STYLE Dataset - Ian Mason, Sebastian Starke, Taku Komura (2022)',
      x: ['Licencia CC BY 4.0. https://doi.org/10.1145/3522618',
          'https://zenodo.org/records/8127870'] },
    { t: 'Universal Animation Library (Quaternius)',
      x: ['Licencia CC0 1.0: creativecommons.org/publicdomain/zero/1.0'] },
    { t: 'Escenas 3D de SceneCrate (Highland trail y siguientes)',
      x: ['Licencia CC0 1.0. You can copy, change and use them for any purpose, including commercial games, without asking.',
          'https://scenecrate.com'] }
  ];
  window.CREDITOS = L;
  function panel() {
    var viejo = document.getElementById('crPanel');
    if (viejo) { viejo.remove(); return; }
    var w = document.createElement('div');
    w.id = 'crPanel';
    w.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000b;display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box';
    var c = document.createElement('div');
    c.style.cssText = 'background:#c6c6c6;border:4px solid #373737;border-radius:6px;padding:14px;width:min(92vw,380px);max-height:86vh;overflow-y:auto;box-sizing:border-box;color:#222;font:700 13px system-ui,sans-serif';
    var h = document.createElement('div');
    h.textContent = 'Creditos';
    h.style.cssText = 'font-size:18px;margin-bottom:8px';
    c.appendChild(h);
    var p = document.createElement('div');
    p.textContent = 'Animaciones y modelos de terceros:';
    p.style.cssText = 'font-size:13px;margin-bottom:8px';
    c.appendChild(p);
    L.forEach(function (e) {
      var d = document.createElement('div');
      d.style.cssText = 'margin-bottom:10px;line-height:1.35';
      var t = document.createElement('div');
      t.textContent = e.t;
      t.style.cssText = 'font-weight:800';
      d.appendChild(t);
      e.x.forEach(function (s) {
        var q = document.createElement('div');
        q.textContent = s;
        q.style.cssText = 'font-weight:600;font-size:12px;color:#333';
        d.appendChild(q);
      });
      c.appendChild(d);
    });
    var b = document.createElement('button');
    b.textContent = 'Cerrar';
    b.style.cssText = 'width:100%;padding:12px;border:0;border-radius:6px;background:#373737;color:#fff;font:800 16px sans-serif';
    b.addEventListener('click', function () { w.remove(); });
    c.appendChild(b);
    w.appendChild(c);
    w.addEventListener('click', function (e) { if (e.target === w) w.remove(); });
    document.body.appendChild(w);
  }
  function meter() {
    var p = document.getElementById('smPanel');
    if (!p) return false;
    if (document.getElementById('crBtn')) return true;
    var b = document.createElement('button');
    b.id = 'crBtn';
    b.textContent = 'Creditos de las animaciones';
    b.style.cssText = 'width:100%;padding:12px;margin:0 0 10px;border:0;border-radius:6px;background:#373737;color:#fff;font:800 15px sans-serif;touch-action:manipulation';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); panel(); });
    var cl = document.getElementById('smClose');
    if (cl && cl.parentNode === p) p.insertBefore(b, cl); else p.appendChild(b);
    return true;
  }
  var n = 0, iv = setInterval(function () { if (meter() || ++n > 240) clearInterval(iv); }, 500);
  if (document.readyState !== 'loading') meter(); else document.addEventListener('DOMContentLoaded', meter);
})();

/* Armador de mundos por frase: se carga solo cuando el jugador toca la pantalla,
   y si el archivo no esta, no pasa nada. */
(function () {
  try {
    var pedido = false;
    function pedir() {
      if (pedido) return; pedido = true;
      try {
        var s = document.createElement('script');
        s.src = 'armador-ui.js?v=4';
        s.defer = true;
        s.onerror = function () {};
        document.head.appendChild(s);
      } catch (e) {}
    }
    document.addEventListener('pointerdown', pedir, { once: true });
    document.addEventListener('touchstart', pedir, { once: true });
    document.addEventListener('keydown', pedir, { once: true });
  } catch (e) {}
})();

