/* x-cinco.js - 12 dic 2026
   ------------------------------------------------------------------------
   Sam: "Las cinco X que faltan, igual que las tres que ya estan: creditos,
   aviso de descarga sin conexion, panel de drones, galeria de la camara y
   movimientos del avatar. X arriba a la derecha dentro de su ventana, mismo
   estilo, sin Cerrar de texto."

   No toca ninguno de los archivos que pintan esas ventanas: cuando aparece
   el boton "Cerrar" de cada una, se convierte en una X arriba a la derecha
   de SU ventana, con el mismo estilo que la X del panel de bloques
   (panel-limpio.js). El comportamiento de cerrar es el mismo de antes.

   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcXCinco) return;
  window.__mcXCinco = true;

  var ESTILO_X = 'position:absolute;top:6px;right:6px;width:34px;height:34px;padding:0;' +
    'display:flex;align-items:center;justify-content:center;font:800 18px system-ui,sans-serif;' +
    'line-height:1;border-radius:9px;border:1px solid #8aa4c8;background:#22314a;color:#fff;' +
    'cursor:pointer;touch-action:manipulation;z-index:5';

  /* sube hasta la ventana que contiene al boton: el primer contenedor con
     posicion fija/absoluta que sea grande, o el panel del propio boton */
  function ventanaDe(b) {
    var e = b.parentElement, mejor = b.parentElement;
    while (e && e !== document.body) {
      var cs = getComputedStyle(e);
      if ((cs.position === 'fixed' || cs.position === 'absolute') &&
          e.getBoundingClientRect().width > 180) { return e; }
      if (e.id && /Panel$|^crPanel$|^camGal$|^accPanel$|^mcdrPanel$/.test(e.id)) { return e; }
      mejor = e;
      e = e.parentElement;
    }
    return mejor;
  }

  function aX(b, ventana) {
    if (!b || b.__mcX) return;
    b.__mcX = 1;
    var v = ventana || ventanaDe(b);
    if (!v) return;
    if (getComputedStyle(v).position === 'static') v.style.position = 'relative';
    b.textContent = '\u2715';
    b.setAttribute('aria-label', 'Cerrar');
    b.title = 'Cerrar';
    b.style.cssText = ESTILO_X;
    if (b.parentElement !== v) v.appendChild(b);
  }

  function textoCerrar(raiz) {
    if (!raiz) return null;
    var bs = raiz.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var t = (bs[i].textContent || '').trim().toLowerCase();
      if (t === 'cerrar' && !bs[i].__mcX) return bs[i];
    }
    return null;
  }

  function revisa() {
    /* 1. creditos: la X va dentro del cuadro blanco, no en la pantalla */
    var cr = document.getElementById('crPanel');
    if (cr) {
      var caja = cr.firstElementChild || cr;
      var cs = getComputedStyle(caja);
      if (cs.position === 'static') caja.style.position = 'relative';
      if (!caja.__mcPad) { caja.__mcPad = 1; caja.style.paddingRight = '46px'; }
      aX(textoCerrar(caja) || textoCerrar(cr), caja);
    }

    /* 2. aviso de descarga sin conexion (el panel que lleva #mcDlEstado) */
    var est = document.getElementById('mcDlEstado');
    if (est && est.parentElement) {
      var pd = est.parentElement;
      aX(textoCerrar(pd), pd);
    }

    /* 3. panel de drones */
    var dc = document.getElementById('mcdrCerrar');
    if (dc) aX(dc);

    /* 4. galeria de la camara: la ventana que se abre al tocar una foto */
    var gal = document.querySelector('#camGal .ver.abierto');
    if (gal) {
      var acc = gal.querySelector('.acc');
      aX(textoCerrar(acc), gal);
    }

    /* 5. movimientos del avatar */
    var ap = document.getElementById('accPanel');
    if (ap) aX(textoCerrar(ap), ap);
  }

  setInterval(revisa, 350);
  document.addEventListener('DOMContentLoaded', revisa);
  addEventListener('load', revisa);
})();
