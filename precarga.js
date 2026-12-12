/* precarga.js - 12 dic, orden de Sam: se precarga SOLO el mundo seleccionado (mas el juego,
   que es comun a todos), cuando el lobby ya esta en pantalla, en tandas que no bloquean y sin
   arrancar nada visible. Si el mundo cambia, la pagina siguiente precarga ese otro; si la
   precarga falla o no termina, INICIAR carga lo que falte igual. */
(function(){
 if(window.__mcPrecarga) return; window.__mcPrecarga=1;
 var sel='principal';
 try{ var q=new URLSearchParams(location.search).get('w'); sel=q||localStorage.getItem('mc_world')||'principal'; }catch(e){}
 if(sel==='mario2') sel='mario';
 var COMUNES=["three.min.js?v=1", "sam-avatar/sam-avatar.js", "sam-avatar/movimientos.js?v=11", "capa-comun.js?v=6", "creditos.js?v=6", "gltfloader.js?v=1", "brazos.js?v=1", "gltf-adaptador.js?v=1", "biblioteca/biblioteca.js", "biblioteca/menu-biblioteca.js", "dron/dron.js", "biblioteca/conducir.js", "biblioteca/entrar.js", "biblioteca/pintar.js?v=3", "biblioteca/avatares.js?v=2", "biblioteca/controles.js?v=5", "mqtt.min.js?v=1", "bloques-extra.js?v=5", "elevador.js?v=3", "golpeBots.js?v=4", "combate.js?v=3", "combate-hud.js?v=4", "vigilancia.js?v=3", "drones.js?v=14", "edificios.js?v=36", "ambiente.js?v=8", "texturas-selector.js?v=1", "texturas-biblioteca.js?v=1", "texturas-panel.js?v=1", "biblioteca.js?v=2", "ao.js?v=3", "sam-avatar/control/conectar.js?v=41", "personaje.js?v=17", "equipo.js?v=1", "pad-final.js?v=64", "camara.js?v=2", "mochila.js?v=2", "golpe-cerca.js?v=2", "parche-picar.js?v=1", "piedra-bots.js?v=1", "emotes-panel.js?v=8", "personaje-mundo.js?v=4", "vitrina-3d.js?v=1", "monturas.js?v=6", "mapa.js?v=9", "fps-contador.js?v=1", "guardado-sitio.js?v=2"];
 var cola=['juego.js?v=3','mundo-'+sel+'.js'].concat(COMUNES), i=0;
 window.__mcPrecargando=sel;
 function tanda(dl){
  var n=0;
  while(i<cola.length && n<4 && (!dl || dl.timeRemaining()>8)){
   try{ fetch(cola[i],{cache:'force-cache',priority:'low'}).catch(function(){}); }catch(e){}
   i++; n++;
  }
  if(i<cola.length) pedir(); else window.__mcPrecargaLista=sel;
 }
 function pedir(){
  if(window.requestIdleCallback) requestIdleCallback(tanda,{timeout:2000});
  else setTimeout(function(){tanda(null)},400);
 }
 setTimeout(pedir,900);
})();
