/* precarga.js - 12 dic, orden de Sam: se precarga SOLO el mundo seleccionado (mas el juego,
   que es comun a todos), cuando el lobby ya esta en pantalla, en tandas que no bloquean y sin
   arrancar nada visible. Si el mundo cambia, se precarga ese otro y se suelta el anterior; si
   la precarga falla o no termina, INICIAR carga lo que falte igual. */
(function(){
 if(window.__mcPrecarga) return; window.__mcPrecarga=1;
 var COMUNES=["three.min.js?v=1", "sam-avatar/sam-avatar.js", "sam-avatar/movimientos.js?v=11", "capa-comun.js?v=6", "creditos.js?v=6", "gltfloader.js?v=1", "brazos.js?v=1", "gltf-adaptador.js?v=1", "biblioteca/biblioteca.js", "biblioteca/menu-biblioteca.js", "dron/dron.js", "biblioteca/conducir.js", "biblioteca/entrar.js", "biblioteca/pintar.js?v=3", "biblioteca/avatares.js?v=2", "biblioteca/controles.js?v=5", "mqtt.min.js?v=1", "bloques-extra.js?v=5", "elevador.js?v=3", "golpeBots.js?v=4", "combate.js?v=3", "combate-hud.js?v=4", "vigilancia.js?v=3", "drones.js?v=14", "edificios.js?v=36", "ambiente.js?v=8", "texturas-selector.js?v=1", "texturas-biblioteca.js?v=1", "texturas-panel.js?v=1", "biblioteca.js?v=2", "ao.js?v=3", "sam-avatar/control/conectar.js?v=41", "personaje.js?v=17", "equipo.js?v=1", "pad-final.js?v=64", "camara.js?v=2", "mochila.js?v=2", "golpe-cerca.js?v=2", "parche-picar.js?v=1", "piedra-bots.js?v=1", "emotes-panel.js?v=8", "personaje-mundo.js?v=4", "vitrina-3d.js?v=1", "monturas.js?v=6", "mapa.js?v=9", "fps-contador.js?v=1", "guardado-sitio.js?v=2"];
 var pedidos={};
 function pedir(u){ if(pedidos[u])return; pedidos[u]=1;
  try{ fetch(u,{cache:'force-cache',priority:'low'}).catch(function(){}); }catch(e){} }
 function precargar(k){
  if(!k||k==='avion'||!navigator.onLine) return;
  if(window.MC_PERSONALES&&window.MC_PERSONALES.busca(k))k='plano';
  if(k==='dron')k='principal';
  if(k==='mario2') k='mario';
  window.__mcPrecargando=k;
  var rutas={mario:'mundo-mario.js?v=20',bob:'mundo-bob.js?v=12',re:'mundo-re.js?v=10',futurista:'mundo-futurista.js?v=3',montanas:'mundo-montanas.js?v=2',inframundo:'mundo-inframundo.js?v=3',fortnite:'mundo-fortnite.js?v=19',dragonball:'mundo-dragonball.js?v=2',pocoyo:'mundo-pocoyo.js?v=3',harry:'mundo-harry.js?v=3',panales:'mundo-panales.js?v=1',backyardigans:'mundo-backyardigans.js?v=2',cs2:'mundo-cs2.js?v=1',deadlock:'mundo-deadlock.js?v=1',poe2:'mundo-poe2.js?v=1',warframe:'mundo-warframe.js?v=1',gtavi:'mundo-gtavi.js?v=3'};
  var cola=['juego572.js?v=26'].concat(rutas[k]?[rutas[k]]:[],COMUNES), i=0;
  function tanda(dl){
   if(window.__mcPrecargando!==k)return;
   var n=0;
   while(i<cola.length && n<4 && (!dl || dl.timeRemaining()>8)){ pedir(cola[i]); i++; n++; }
   if(i<cola.length) pedir2();
   else { window.__mcPrecargaLista=k; if(window.__mcPrecargando===k) window.__mcPrecargando=null; }
  }
  function pedir2(){
   if(window.requestIdleCallback) requestIdleCallback(tanda,{timeout:2000});
   else setTimeout(function(){tanda(null)},400);
  }
  pedir2();
 }
 /* Cambiar de mundo en el lobby llama aqui: se pide el mundo nuevo (y lo comun que
    falte) y no se pide nada del anterior. */
 window.__mcPrecargaMundo=precargar;
 var sel='principal';
 try{ var q=new URLSearchParams(location.search).get('w'); sel=q||localStorage.getItem('mc_world')||'principal'; }catch(e){}
 setTimeout(function(){precargar(sel)},900);
})();
