/* 602: la actualizacion automatica ya no arranca mientras el juego esta entrando (competia con el motor y dejaba INICIAR sin efecto).
   Descargar e instalar: un solo boton fijo arriba a la derecha del lobby, justo encima del recuadro del jugador.
   Se achica si no cabe; nunca cambia de sitio. Vive solo en el lobby: si hay una ventana encima
   (selector de mundos, personaje, equipo, nombre, su propio panel), el boton se oculta.
   Baja el nucleo y los mundos desde el manifiesto publicado (con hash), guarda cada archivo en el
   service worker, pide almacenamiento permanente, muestra cuanto ocupa y permite liberar espacio. */
/* 14 dic - Sam: el boton ofrecia 447 archivos y 95 MB. Esto es lo que la
   pagina pide de verdad para dibujar el lobby, medido con performance: 102
   archivos, ~5.5 MB. Los mundos se bajan aparte, cuando se elige el mundo. */
const LOBBY_MIN=(function(){const s={};JSON.parse('["ambiente.js", "ao.js", "app-cubo-192.svg", "arranque602.js", "avatares-codigo.js", "aviso-franja.js", "aviso-version3.js", "barras.js", "biblioteca.js", "biblioteca/avatares.js", "biblioteca/biblioteca.js", "biblioteca/conducir.js", "biblioteca/controles.js", "biblioteca/entrar.js", "biblioteca/menu-biblioteca.js", "biblioteca/pintar.js", "bloques-extra.js", "brazos.js", "camara.js", "capa-comun.js", "chat-instinct.js", "choques605.js", "combate-hud.js", "combate.js", "creditos.js", "cuevas.js", "descarga602.js", "dron/dron.js", "drones.js", "edificios.js", "elevador.js", "emotes-panel.js", "equipo.js", "exportador-glb.js", "fps-contador.js", "gltf-adaptador.js", "gltfloader.js", "golpe-cerca.js", "golpeBots.js", "guardado-sitio.js", "hud.css", "iconos/ff/01-mochila.svg", "iconos/ff/02-chat.svg", "iconos/ff/05-correr.svg", "iconos/ff/07-carita.svg", "iconos/ff/08-mira.svg", "iconos/ff/10-saltar.svg", "iconos/ff/12-recargar.svg", "iconos/ff/13-curar.svg", "iconos/ff/14-cuerpo-a-tierra.svg", "iconos/ff/15-evolucion.svg", "iconos/ff/17-puno.svg", "inicio-directo.js", "juego572.js", "lista-mundos.js", "lobby-pose-avatar.js", "lobby.css", "lobby596.js", "manifest567.json", "manifiesto-mundos2.json", "mapa.js", "miniaturas-datos-1.js", "miniaturas-datos-2.js", "miniaturas-datos-3.js", "misiones.js", "mochila.js", "modo-creativo.js", "monturas.js", "motor-foto.js", "mqtt.min.js", "mundos-offline570.js", "mundos.js", "pad-final.js", "pad-final597.js", "panel-limpio.js", "parche-picar.js", "pelicula.js", "personaje-lobby.js", "personaje-mundo.js", "personaje.js", "piedra-bots.js", "portadas.js", "precarga572.js", "pueblo-cine.js", "push572.js", "registro587.js", "respaldo573.js", "sam-avatar/control/conectar.js", "sam-avatar/movimientos.js", "sam-avatar/sam-avatar.js", "seccion-foto-bloques.js", "seccion-personajes.js", "sello-juego.js", "sello-personal.js", "solo-horizontal.js", "texturas-biblioteca.js", "texturas-panel.js", "texturas-selector.js", "three.min.js", "thumbs.js", "vigilancia.js", "vitrina-3d.js", "x-cinco.js"]').forEach(function(x){s[x]=1;});return s;})();

/* 14 dic - Sam: nada de carteles. El aviso «Hay una version nueva - tocar para
   guardar y recargar» lo pinta juego572.js:596 dentro del mundo (y juego570.js),
   encima del HUD. La app se actualiza sola al abrir (skipWaiting + clients.claim
   y el recargado propio de refrescarArmazon), asi que ese aviso sobra: se quita
   del documento en cuanto aparece. */
(function(){
 function barre(){
  try{
   const hijos=document.body.children;
   for(let i=hijos.length-1;i>=0;i--){
    const el=hijos[i]; if(!el||el.nodeType!==1)continue;
    const t=(el.textContent||'').trim();
    if(/^Hay (una )?versi[oó]n nueva/i.test(t)&&t.length<90){el.remove();}
   }
  }catch(e){}
 }
 barre();setInterval(barre,1200);
 try{new MutationObserver(barre).observe(document.body,{childList:true,subtree:false});}catch(e){}
})();

/* 14 dic - Sam: sin nombre, INICIAR no hacia nada. Ya no se avisa nada: si el
   dialogo del nombre esta abierto y el campo vacio, se pone «Jugador» y se
   guarda, y el juego entra. Elementos reales del dialogo, sacados del DOM:
   input #nmIn y boton #mcNomOk (dentro de #mcNomCaja). Se puede cambiar luego
   desde donde se cambia el nombre. */
(function(){
 function vis(el){try{const r=el.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(el).visibility!=='hidden';}catch(e){return false;}}
 function ponerNombre(){
  try{
   const inp=document.getElementById('nmIn'); if(!inp||!vis(inp))return false;
   if(String(inp.value||'').trim())return false;
   const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
   set.call(inp,'Jugador');
   inp.dispatchEvent(new Event('input',{bubbles:true}));
   inp.dispatchEvent(new Event('change',{bubbles:true}));
   const ok=document.getElementById('mcNomOk');
   if(ok){ok.click();return true;}
  }catch(e){}
  return false;
 }
 document.addEventListener('click',function(e){
  try{
   const t=e.target; if(!t||!t.closest||!t.closest('#lbStart'))return;
   if(ponerNombre()){
    /* se guarda el nombre y se vuelve a intentar el arranque */
    setTimeout(function(){try{const b=document.getElementById('lbStart'); if(b)b.click();}catch(x){}},400);
   }
  }catch(x){}
 },true);
 /* por si el dialogo aparece ya con el campo vacio: se rellena solo */
 setTimeout(ponerNombre,3000);
})();

(function(){
 const ID='mcDescargaBoton', PANEL='mcDescargaPanel', CLAVE='mc_descarga_hecha_575';
 let avisoInstalar=null, corriendo=false;
 /* 15 dic - Sam: el panel ofrecia instalar cuando el juego ya estaba instalado.
    Si corre como aplicacion instalada (standalone) se recuerda, y desde ahi se
    habla de actualizar, no de instalar. */
 function yaInstalada(){
  try{
   if(window.matchMedia&&matchMedia('(display-mode: standalone)').matches){localStorage.setItem('mc_instalada_601','1');return true;}
   if(navigator.standalone===true){localStorage.setItem('mc_instalada_601','1');return true;}
   if(localStorage.getItem('mc_instalada_601')==='1')return true;
  }catch(e){}
  return false;
 }
 addEventListener('beforeinstallprompt',function(e){e.preventDefault();avisoInstalar=e;});

 function peso(b){if(b===undefined||b===null)return '—';return b<1048576?(b/1024).toFixed(0)+' KB':(b/1048576).toFixed(1)+' MB';}
 function conTiempo(p,ms,def){return Promise.race([p,new Promise(function(r){setTimeout(function(){r(def);},ms);})]);}
 /* 13 dic - Sam: el panel decia «Ocupa en el telefono 207.9 MB», que es lo que
   estima el navegador para todo el sitio. Ahora se dice el peso real de lo
   guardado, sumando los archivos del manifiesto que estan anotados. */
function pesoGuardado(man){
 const h=leido(); let t=0;
 const suma=function(reg,lista){(lista||[]).forEach(function(f){if(reg&&reg[f.u])t+=(f.bytes||0);});};
 suma(h['nucleo'],man.nucleo||[]);
 Object.keys(man.mundos||{}).forEach(function(k){suma(h[k],(man.mundos[k]||{}).archivos||[]);});
 return t;
}
async function usoBytes(){try{const e=await conTiempo(navigator.storage.estimate(),3000,{usage:0});return (e&&e.usage)||0;}catch(e){return 0;}}
 function leido(){try{return JSON.parse(localStorage.getItem(CLAVE)||'{}');}catch(e){return {};}}
 function guardaHecho(o){try{localStorage.setItem(CLAVE,JSON.stringify(o));}catch(e){}}
 /* 14 dic - Sam: borro la app y en la pagina solo veia «Descargar». El boton de
    instalar vivia dentro del panel, asi que habia que abrir la descarga para
    verlo. Ahora se ofrece en el lobby antes de descargar, y el panel lo lleva
    arriba de todo. */
 function yaInstaladaApp(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){return false;}}
 function esIphoneApp(){try{return /iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}catch(e){return false;}}
 /* 14 dic - Sam: el boton instala la aplicacion de verdad con el aviso del
   navegador y nada mas. No manda al menu, no crea atajos, no abre la pagina
   en otra ventana. Si el navegador no ofrece el aviso, el boton queda inactivo
   con una linea, sin instrucciones de menu. */
 function sinAviso(){return 'El navegador no ofrece instalar ahora.';}
 function hacerInstalar(){ if(yaInstaladaApp())return 'ya';
  if(avisoInstalar){const ev=avisoInstalar;avisoInstalar=null;
   try{ ev.prompt(); if(ev.userChoice&&ev.userChoice.then)ev.userChoice.then(function(){try{pintaInstalar();}catch(e){}}); }catch(e){return 'sin';}
   return 'prompt';}
  return 'sin'; }
 /* 14 dic - Sam: «vuelve a decir que lo descargue completo, no se descarga el
    ultimo bloque». Si un archivo no se puede guardar por una razon legitima,
    el panel no puede volver a pedir la descarga entera para siempre: se apunta
    cuantas veces fallo y a la segunda se da por imposible y se dice cual es. */
 function imposibles(){try{return JSON.parse(localStorage.getItem('mc_dl_imposibles_575')||'{}')||{};}catch(e){return {};}}
 function guardaImposibles(o){try{localStorage.setItem('mc_dl_imposibles_575',JSON.stringify(o));}catch(e){}}
 function marcaOk(u){const d=imposibles();if(d[u]){delete d[u];guardaImposibles(d);}}
 function marcaFallo(u){const d=imposibles();d[u]=(d[u]||0)+1;guardaImposibles(d);}
 function abs(u){try{return new URL(u,location.href).href;}catch(e){return u;}}
 /* 14 dic - Sam: el panel mostraba «Error: Expected ',' or '}' ...» cuando el
    manifiesto llegaba cortado (pasa a mitad de un despliegue). Ahora se
    reintenta una vez con una URL nueva y, si igual falla, se dice en palabras. */
 async function leerManifiesto(){
  const uno=async function(url,modo){
   try{ const r=await fetch(url,{cache:modo}); if(!r||!r.ok)return null; const t=await r.text(); return JSON.parse(t); }catch(e){ return null; }
  };
  /* 15 dic - Sam: el panel se quedo en «No se pudo leer la lista de archivos»
     mientras la pagina publicaba una version (el manifiesto falto un minuto).
     Un archivo que responde 200 no puede dejar el panel sin lista: ahora se
     reintenta hasta cuatro veces, esperando un poco entre intentos. */
  const espera=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
  let m=await uno('manifiesto-mundos2.json','no-store');
  if(!m){await espera(600);m=await uno('manifiesto-mundos2.json?cb='+Date.now(),'reload');}
  if(!m){await espera(1200);m=await uno('manifiesto-mundos2.json?cb='+Date.now()+Math.random(),'reload');}
  if(!m){await espera(2000);m=await uno('manifiesto-mundos2.json?t='+Date.now(),'no-store');}
  /* 14 dic 17:37 - REVERTIDO el filtro. Con el paquete recortado el juego se
     quedaba en «conectando...» y no entraba al mundo (captura de Sam). Regla:
     primero que funcione, despues que sea ligero. Vuelve el paquete completo. */
  /* 14 dic - Sam: el bloque basico fallaba siempre y no se podia reintentar.
     Medido: de los 432 archivos de la lista publicada, 5 dan 404 en la pagina
     y ninguno se puede bajar nunca: son archivos vacios de relleno, con nombre
     que empieza por punto, y GitHub Pages no los publica
     (escena-v2/models/.keep, escena-v2/models/Textures/.keep, escena-v2/tex/.keep,
     escena/models/.keep, escena/tex/.keep). Se descartan al leer la lista. */
  try{
   if(m){
    const sinPunto=function(f){const u=String((f&&f.u)||'');const b=u.split('/').pop();return b.charAt(0)!=='.';};
    if(Array.isArray(m.nucleo)) m.nucleo=m.nucleo.filter(sinPunto);
    if(m.mundos) Object.keys(m.mundos).forEach(function(k){const w=m.mundos[k];if(w&&Array.isArray(w.archivos))w.archivos=w.archivos.filter(sinPunto);});
   }
  }catch(e){}
  return m||null;
 }

 /* 14 dic - Sam: el panel decia "al dia" con la cache vacia. La verdad no esta
    en el libro de cuentas (localStorage), esta en Cache Storage: aqui se mira
    archivo por archivo, que es lo unico que no miente. */
 /* 15 dic - Sam: el panel se quedaba en «Comprobando... 0 KB» y no terminaba.
    La causa: por CADA archivo se preguntaba a la cache global y despues a cada
    cajon, uno por uno: 450 archivos x 23 cajones = 10.350 busquedas, y en un
    telefono con los 22 cajones de mundo llenos eso son minutos (medido: 356 ms
    con los cajones casi vacios; con los cajones llenos, minutos).
    Ahora se lee el indice de las caches UNA vez y se responde de memoria. */
 let indiceCache=null, indiceCuando=0;
 function olvidaIndice(){ indiceCache=null; indiceCuando=0; }
 async function indiceGuardado(){
  const ahora=Date.now();
  if(indiceCache&&(ahora-indiceCuando)<30000)return indiceCache;
  const set=new Set();
  try{
   const ks=await caches.keys();
   for(let i=0;i<ks.length;i++){
    if(ks[i].indexOf('mc-mundo-cubos')!==0)continue;
    try{ const c=await caches.open(ks[i]); const claves=await c.keys();
     for(let j=0;j<claves.length;j++){ set.add(String(claves[j].url).split('?')[0]); }
    }catch(e){}
   }
  }catch(e){}
  indiceCache=set; indiceCuando=ahora;
  return set;
 }
 async function enCache(u){
  try{ const set=await indiceGuardado(); if(set.has(String(abs(u)).split('?')[0]))return true; }catch(e){}
  try{ if(await caches.match(abs(u)))return true; }catch(e){}
  return false;
 }
 function urlsDelManifiesto(man){
  const out=[];
  (man.nucleo||[]).forEach(function(f){if((f.bytes||0)>1)out.push({u:abs(f.u),b:(f.bytes||0)});});
  Object.keys(man.mundos||{}).forEach(function(k){
   ((man.mundos[k]||{}).archivos||[]).forEach(function(f){if((f.bytes||0)>1)out.push({u:abs(f.u),b:(f.bytes||0)});});
  });
  return out;
 }
 /* 14 dic - Sam: el panel decia «al dia» y la app seguia vieja. Al terminar de
    bajar todo, el armazon (index.html y los scripts que corren) pasa al cajon
    de la app y la pagina se recarga una sola vez. */
 async function refrescarArmazon(){
  try{
   if(!navigator.serviceWorker)return false;
   if(sessionStorage.getItem('mc_armazon_fresco')==='1')return false;
   const reg=await navigator.serviceWorker.ready;
   if(!reg||!reg.active)return false;
   const ch=new MessageChannel();
   /* 15 dic - BUG: se esperaba la respuesta ANTES de mandar el mensaje, asi que
      la respuesta no podia llegar nunca: el panel se quedaba 90 s en
      «Comprobando...» y terminaba diciendo que no se pudo. Se manda primero y
      despues se espera. */
   const r=new Promise(function(ok){const t=setTimeout(function(){ok({ok:false});},30000);ch.port1.onmessage=function(ev){clearTimeout(t);ok(ev.data||{});};});
   reg.active.postMessage({tipo:'refrescar-armazon'},[ch.port2]);
   const res=await r;
   if(res&&res.ok){ try{sessionStorage.setItem('mc_armazon_fresco','1');}catch(e){} return true; }
  }catch(e){}
  return false;
 }
 async function cuentaReal(man){
  olvidaIndice();          /* la cuenta se toma siempre contra la cache de ahora */
  const items=urlsDelManifiesto(man);
  const faltan=[]; let bytes=0;
  for(let i=0;i<items.length;i+=16){
   await Promise.all(items.slice(i,i+16).map(async function(it){ if(await enCache(it.u))bytes+=it.b; else faltan.push(it.u); }));
  }
  const imp=imposibles();
  const impUrls=faltan.filter(function(u){return (imp[u]||0)>=2;});
  return {total:items.length,faltan:faltan.length,faltanUrls:faltan,bytes:bytes,imposibles:impUrls};
 }
 function panel(){
  let p=document.getElementById(PANEL); if(p)return p;
  /* 14 dic - Sam: el boton amarillo salia cortado por la mitad abajo. La causa
     es que el panel vivia DENTRO del lobby, y el lobby se escala para caber:
     el panel heredaba esa escala y su alto se medía sobre la caja escalada.
     Ahora se dibuja fijo sobre el documento, con cabecera fija, cuerpo que se
     desliza y barra de botones fija al pie, dentro del area segura. */
  const host=document.body;
  p=document.createElement('section');p.id=PANEL;p.setAttribute('role','dialog');p.setAttribute('aria-label','Descargar e instalar');
  p.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483600;width:min(92vw,460px);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;color:#fff;background:#111c31;border:1px solid #93afd0;border-radius:13px;padding:10px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));font:700 13px system-ui';
  /* 15 dic - Sam: el panel se salia por abajo y no habia X. max-height usaba
     solo dvh: en un navegador sin dvh la regla era invalida, el panel se
     quedaba sin tope y los botones del pie quedaban cortados. Se declara vh
     primero y dvh despues. Ademas X fija arriba a la derecha y cierre al tocar
     fuera del panel. */
  const equis=document.createElement('button');equis.id='mcDlEquis';equis.type='button';equis.textContent='\u2715';equis.setAttribute('aria-label','Cerrar');
  equis.style.cssText='position:absolute;top:6px;right:6px;z-index:2;width:34px;height:34px;line-height:1;padding:0;border:1px solid #91a7c7;border-radius:8px;background:#253957;color:#fff;font:800 17px system-ui;flex:0 0 auto';
  const h=document.createElement('h3');h.textContent='Descargar e instalar aplicación';h.style.cssText='margin:0 26px 6px 0;font:800 15px system-ui';
  const paso=document.createElement('p');paso.id='mcDlPaso';paso.setAttribute('aria-live','polite');paso.textContent='Listo para empezar.';
  const barra=document.createElement('div');barra.style.cssText='height:10px;background:#0d182a;border:1px solid #567096;border-radius:6px;overflow:hidden';
  const relleno=document.createElement('div');relleno.id='mcDlBarra';relleno.style.cssText='height:100%;width:0;background:#4f8cff;transition:width .2s';barra.appendChild(relleno);
  const est=document.createElement('p');est.id='mcDlEstado';est.setAttribute('aria-live','polite');est.style.cssText='flex:0 0 auto;margin:0 0 8px;padding:7px 9px;border-radius:8px;background:#0d182a;border:1px solid #3d5478;color:#cfe0f5;font:700 12px system-ui';
  const det=document.createElement('p');det.id='mcDlDetalle';det.setAttribute('aria-live','polite');det.style.cssText='font-weight:600;color:#aec4e0';
  const lib=document.createElement('button');lib.textContent='Liberar espacio';lib.type='button';
  const cerrar=document.createElement('button');cerrar.textContent='Cerrar';cerrar.type='button';
  /* 14 dic - Sam: tiene que haber SIEMPRE un boton para bajar, aunque el panel
     diga "al dia". Antes solo aparecia dentro de pulsar(), y pulsar() solo
     corria desde un boton que nunca se creaba: no habia forma de descargar. */
  const bajar=document.createElement('button');bajar.id='mcDlBajar';bajar.type='button';bajar.textContent='Descargar todo otra vez';
  bajar.style.cssText='border:1px solid #fff2b8;border-radius:8px;margin:4px 4px 0 0;padding:9px 12px;background:#f5c211;color:#2b1a00;font:800 13px system-ui;flex:0 0 auto';
  [lib,cerrar].forEach(function(b){b.style.cssText='border:1px solid #91a7c7;border-radius:8px;margin:4px 4px 0 0;padding:8px 10px;background:#253957;color:#fff;flex:0 0 auto'});
  const lista=document.createElement('div');lista.id='mcDlLista';lista.style.cssText='margin:8px 0 0;padding:7px 9px;flex:1 1 auto;min-height:48px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;border-radius:8px;background:#0d182a;border:1px solid #3d5478;color:#bcd0ea;font:600 11px/1.5 system-ui';
  /* 14 dic - Sam: «el icono de instalacion se borro y ahora solo descarga
     archivos, no instala». El boton de instalar va SIEMPRE en el panel, no se
     consume, y el aviso del navegador solo se dispara si el jugador lo pulsa. */
  const instalar=document.createElement('button');instalar.id='mcDlInstalar';instalar.type='button';
  instalar.style.cssText='border:1px solid #9ad9b0;border-radius:8px;margin:4px 4px 0 0;padding:9px 12px;background:#1f6b3f;color:#fff;font:800 13px system-ui;flex:0 0 auto';
  const pasos=document.createElement('div');pasos.id='mcDlPasos';
  pasos.style.cssText='display:none;margin:6px 0 0;padding:8px 10px;border-radius:8px;background:#0d182a;border:1px solid #3d5478;color:#cfe0f5;font:700 12px/1.6 system-ui';
  function pintaInstalar(){
   if(yaInstaladaApp()){instalar.textContent='Ya está instalada';instalar.style.background='#253957';instalar.style.borderColor='#5a7396';return;}
   instalar.textContent=yaInstalada()?'Actualizar la aplicación':(avisoInstalar?'Instalar la aplicación':'Cómo instalar la aplicación');
   instalar.style.background='#1f6b3f';instalar.style.borderColor='#9ad9b0';
  }
  instalar.onclick=function(e){
   e.preventDefault();e.stopPropagation();
   if(yaInstaladaApp()){pasos.style.display='block';const li=document.getElementById('mcDlLista');if(li){if(pasos.parentElement!==li)li.insertBefore(pasos,li.firstChild);li.scrollTop=0;}pasos.textContent='Ya está instalada en este teléfono. Ábrela desde el icono de la pantalla de inicio.';return;}
   const r=hacerInstalar();
   if(r!=='sin')return;
   pasos.style.display='block';
   const li=document.getElementById('mcDlLista');
   if(li){if(pasos.parentElement!==li)li.insertBefore(pasos,li.firstChild);li.scrollTop=0;}
   pasos.textContent=sinAviso();
  };
  addEventListener('appinstalled',function(){avisoInstalar=null;try{pintaInstalar();}catch(err){}
   try{const d=document.getElementById('mcAvisoInstalar');if(d)d.remove();}catch(err){}});
  const bloqueInst=document.createElement('div');bloqueInst.id='mcDlBloqueInstalar';
  bloqueInst.style.cssText='margin:2px 0 6px;padding:7px 9px;border-radius:8px;background:#12233a;border:1px solid #2f6b47;color:#dfeee4;font:700 12px/1.4 system-ui';
  const tInst=document.createElement('div');tInst.textContent=yaInstalada()?'Ya está instalada en este teléfono. Aquí se actualiza.':'Instala el juego en este teléfono.';
  bloqueInst.append(tInst,instalar);
  /* cabecera fija arriba, cuerpo que se desliza, barra de botones fija abajo */
  /* 15 dic - Sam: en apaisado el panel ya cabia pero el contenido se recortaba
     y el boton «Completar la descarga» quedaba fuera de pantalla. El cuerpo se
     desliza (flex:1, min-height:0, overflow-y:auto) y el pie no se encoge. */
  const cab=document.createElement('div');cab.style.cssText='flex:1 1 auto;min-height:104px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch';
  const pie=document.createElement('div');pie.id='mcDlPie';
  pie.style.cssText='flex:none;display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;padding-top:8px;border-top:1px solid #3d5478;background:#111c31';
  [bajar,instalar,lib].forEach(function(b){b.style.margin='0';pie.appendChild(b);});
  cab.append(h,bloqueInst,est,paso,barra,det);
  /* 14 dic - el lobby deja en visibility:hidden los paneles que cuelgan del
     documento cuando abre el suyo (mismo caso que seccion-personajes.js:827).
     Por eso el panel se creaba, tenia sus botones dentro de pantalla y no se
     veia nada. Se fuerza visible con important, como se hace alli. */
  p.style.setProperty('visibility','visible','important');
  p.style.setProperty('display','flex','important');
  p.append(equis,cab,lista,pie);host.appendChild(p);setTimeout(pintaInstalar,60);setTimeout(pintaEstado,50);
  /* 15 dic - Sam: al terminar no sabia si habia acabado: el estado decia «al dia»
     pero la lista y el paso seguian como si bajara. Vigilante: cuando el estado
     dice que estan todos, se pinta el final claro y un solo boton «Listo». */
  try{
   const vigia=setInterval(function(){
    const pp=document.getElementById(PANEL);
    if(!pp){clearInterval(vigia);return;}
    const est=document.getElementById('mcDlEstado'), paso=document.getElementById('mcDlPaso');
    if(!est||!paso)return;
    const t=est.textContent||'';
    if(/est[áa]n guardados/i.test(t)&&!/[Ff]altan/i.test(t)){
     clearInterval(vigia);
     paso.textContent='Listo, ya está al día.';
     paso.style.font='800 18px system-ui';paso.style.color='#9ad9b0';
     const li=document.getElementById('mcDlLista'); if(li)li.style.display='none';
     const det=document.getElementById('mcDlDetalle'); if(det)det.textContent='Ya puedes cerrar esta ventana o volver a jugar.';
     const pieEl=document.getElementById('mcDlPie');
     /* 15 dic - Sam: el boton «Listo» hacia lo mismo que la X. Quitado. */
    }
   },2000);
  }catch(e){}
  cerrar.onclick=function(){if(!corriendo)p.remove();};
  equis.onclick=function(e){e.preventDefault();e.stopPropagation();if(!corriendo)p.remove();};
  setTimeout(function(){
   if(!p||!p.parentElement)return;
   document.addEventListener('pointerdown',function(ev){
    if(corriendo)return;
    if(!p||!p.parentElement)return;
    if(p.contains(ev.target))return;
    p.remove();
   },true);
  },0);
  bajar.onclick=function(){
   if(corriendo){det.textContent='Espera a que termine la descarga.';return;}
   try{descargar();}catch(e){det.textContent='No se pudo empezar la descarga.';}
  };
  lib.onclick=async function(){
   if(corriendo){det.textContent='Espera a que termine la descarga.';return;}
   lib.disabled=true;det.textContent='Borrando los archivos guardados...';
   try{
    const ks=(await caches.keys()).filter(function(k){return k.indexOf('mc-mundo-cubos')===0;});
    await Promise.all(ks.map(function(k){return caches.delete(k);}));
    localStorage.removeItem(CLAVE);localStorage.removeItem('mc_offline_worlds_570');
    det.textContent='Espacio liberado.';
    /* 15 dic - tras liberar espacio el titular seguia diciendo «Listo, ya esta
       al dia» y el panel se cerraba solo a los 6 s con archivos faltando. */
    try{
     if(window.__mcCerrarAuto){clearTimeout(window.__mcCerrarAuto);window.__mcCerrarAuto=0;}
     const bl=document.getElementById('mcDlListoBtn'); if(bl)bl.remove();
     const pf=document.getElementById('mcDlPaso'); if(pf){pf.style.font='';pf.style.color='';pf.textContent='Faltan archivos por bajar.';}
     const li=document.getElementById('mcDlLista'); if(li)li.style.display='block';
     window.__mcMalos=null;
    }catch(e2){}
    pintaEstado();
   }catch(e){det.textContent='No se pudo liberar todo el espacio.';}
   lib.disabled=false;
  };
  return p;
 }
 /* 13 dic - una sola fuente de la version: el VER publicado del index.html.
    Los hashes del manifiesto se siguen usando para saber que archivos bajar. */
 /* 13 dic - la fecha tampoco se escribe a mano: es la de publicacion del
    index.html (cabecera Last-Modified). Si no se puede leer, se usa la del
    manifiesto como respaldo. */
 async function fechaPublicada(man){
  var f='';
  try{ if(typeof window.__mcVerFechaPublicada==='function') f=await window.__mcVerFechaPublicada(); }catch(e){}
  return f || (man && man.fecha) || '';
 }
 function verPublicada(man){
  var p=(typeof window.__mcVerPublicada==='function')?window.__mcVerPublicada():Promise.resolve(0);
  return Promise.resolve(p).then(function(v){return Number(v)||Number(man&&man.ver)||null;}).catch(function(){return Number(man&&man.ver)||null;});
 }
 /* 14 dic - medido: pintaEstado se llamaba dos veces a la vez (al abrir el panel
    y al terminar la descarga) y la tarjeta quedaba con los numeros de la
    llamada vieja mientras la linea de abajo mostraba los de la nueva: en la
    misma pantalla salian 1, 320 y 425. Ahora hay UNA sola a la vez; si llega
    otra mientras corre, se hace despues, y la ultima manda. */
 let pintandoEstado=false, estadoPendiente=false;
 async function pintaEstado(){
  if(pintandoEstado){estadoPendiente=true;return;}
  pintandoEstado=true;
  try{ return await pintaEstadoAhora(); }
  finally{
   pintandoEstado=false;
   if(estadoPendiente){estadoPendiente=false;setTimeout(function(){try{pintaEstado();}catch(e){}},40);}
  }
 }
 async function pintaEstadoAhora(){
  const e=document.getElementById('mcDlEstado'); if(!e)return;
  /* 15 dic - Sam: arriba decia «al dia, los 447 guardados» y abajo «Descargando
     warframe (22 de 22)» al mismo tiempo. Con descarga en curso la tarjeta dice
     que esta descargando y cuanto falta; «al dia» solo al terminar. */
  if(window.__mcBajando){
   let rr0=null;
   try{ const m0=await conTiempo(leerManifiesto(),8000,null); if(m0) rr0=await conTiempo(cuentaReal(m0),15000,null); }catch(err0){}
   e.textContent = rr0 ? ('Descargando... faltan '+rr0.faltan+' de '+rr0.total+' archivos en este teléfono.') : 'Descargando archivos...';
   return;
  }
  const h=leido();
  const tengo=h.ver||null;
  let man=null,hay=null;
  try{man=await conTiempo(leerManifiesto(),8000,null);hay=await verPublicada(man);}catch(err){}
  /* 14 dic - Sam: decia "al dia" con la cache vacia. Ahora se cuentan los
     archivos que de verdad estan guardados, uno por uno. */
  let real=null;
  if(man){ try{real=await conTiempo(cuentaReal(man),15000,null);}catch(err){} }
  /* 14 dic - esta funcion es la UNICA que escribe numeros en el panel: la
     tarjeta y la linea de la lista salen de la misma cuenta, tomada una vez. */
  try{
   const cu=document.getElementById('mcDlCuenta');
   /* 14 dic - la lista NO cuenta archivos: solo el peso. El conteo vive en la
      tarjeta de arriba, que es la unica que dice cuantos hay y cuantos faltan. */
   if(cu)cu.textContent='Total: '+peso(real?(real.bytes||0):0)+' en el teléfono';
  }catch(e){}
  const bajar=document.getElementById('mcDlBajar');
  /* los que ya fallaron dos veces no se vuelven a pedir: el resto queda terminado */
  const impN = (real&&real.imposibles)?real.imposibles.length:0;
  const pend = real ? Math.max(0,real.faltan-impN) : 0;
  if(bajar) bajar.textContent = pend?('Descargar lo que falta ('+pend+')'):'Descargar todo otra vez';
  const falta = real ? (' Faltan '+pend+' de '+real.total+' archivos en este teléfono.'
    +(impN?(' '+impN+' no se pueden guardar: '+real.imposibles.slice(0,3).join(', ')+'.'):'')) : '';
  /* 14 dic - Sam: «Version descargada: ninguna todavia» junto a «Faltan 223 de
     447» decia dos veces lo mismo. Una sola frase. */
  if(!tengo){guardaCuenta(real,impN,hay);
   if(real&&pend===0){e.textContent='Los '+real.total+' archivos están guardados en este teléfono.';return;}
   e.textContent=(real?('Sin descargar todavía. Faltan '+pend+' de '+real.total+' archivos en este teléfono.'):('Sin descargar todavía. Hay v'+(hay||'—')+' para bajar.'));return;}
  if(real&&real.faltan===0){
   /* 14 dic - con todo comprobado no puede quedar la tarjeta azul ofreciendo
      una actualizacion que ya esta puesta: las dos leen el mismo libro. */
   try{const av=document.getElementById('mcAvisoActualizar');if(av)av.remove();}catch(e){}
   if(hay&&String(tengo)===String(hay)){guardaCuenta(real,impN,hay);e.textContent='Versión descargada: v'+tengo+' · al día. Los '+real.total+' archivos están guardados.';return;}
   if(hay){guardaCuenta(real,impN,hay);e.textContent='Versión descargada: v'+tengo+' · hay v'+hay+' disponible. Los '+real.total+' archivos están guardados.';return;}
   guardaCuenta(real,impN,hay);
   e.textContent='Versión descargada: v'+tengo+' · los '+real.total+' archivos están guardados. No se pudo leer la lista publicada para ver si hay una nueva: revisa la conexión y vuelve a intentar.';
   return;
  }
  /* 15 dic - Sam: «al día en la cuenta, pero NO están todos los archivos» es
     una contradiccion en la misma frase. Si falta algo, no se dice «al día»:
     se dice cuantos hay de cuantos y cuanto ocupan. */
  if(hay&&String(tengo)===String(hay)){
   guardaCuenta(real,impN,hay);
   const hayN=real?Math.max(0,real.total-pend):0;
   e.textContent='No están todos los archivos: '+hayN+' de '+(real?real.total:0)+' guardados en este teléfono ('+peso(real?(real.bytes||0):0)+').'+falta;
   return;
  }
  if(hay){guardaCuenta(real,impN,hay);e.textContent='Versión descargada: v'+tengo+' · hay v'+hay+' disponible.'+falta;return;}
  guardaCuenta(real,impN,hay);
  e.textContent='Versión descargada: v'+tengo+' · no se pudo comprobar si hay una nueva (sin conexión).'+falta;
 }
 /* 14 dic - la tarjeta y la linea de abajo tienen que decir EL MISMO numero.
    pintaEstado deja aca lo que mostro, y el resumen de la descarga lee esto. */
 function guardaCuenta(real,impN,hay){
  try{ window.__mcCuenta={ faltan:(real?Math.max(0,real.faltan-impN):0), total:(real?real.total:0), bytes:(real?real.bytes:0), ver:(hay||null) }; }catch(e){}
 }
 /* 15 dic - para poder medir el panel desde fuera sin adivinar (igual que
    __mcSitioVer en guardado-sitio.js): cuenta real, refresco del armazon y el
    indice de lo guardado. No cambia nada de lo que ve el jugador. */
 try{
  window.__mcDescargaVer=async function(){
   const t0=Date.now();
   const man=await leerManifiesto();
   const r=man?await cuentaReal(man):null;
   return {ms:Date.now()-t0, total:r?r.total:0, faltan:r?r.faltan:0, bytes:r?r.bytes:0, ver:man?man.ver:null};
  };
  window.__mcRefrescarVer=async function(){ const t0=Date.now(); const ok=await refrescarArmazon(); return {ms:Date.now()-t0, ok:ok}; };
 }catch(e){}
 function pinta(txt,frac,texto){
  const paso=document.getElementById('mcDlPaso'),barra=document.getElementById('mcDlBarra'),d=document.getElementById('mcDlDetalle');
  if(paso&&txt!=null)paso.textContent=txt;
  if(barra&&frac!=null)barra.style.width=Math.max(0,Math.min(100,Math.round(frac*100)))+'%';
  if(d&&texto!=null)d.textContent=texto;
  try{refrescaReintentos();}catch(e){}
 }
 async function pedirCache(urls){
  const reg=await navigator.serviceWorker.ready;
  if(!reg.active)return {ok:false,guardados:0,fallos:urls.length};
  const ch=new MessageChannel();
  const res=new Promise(function(ok){const t=setTimeout(function(){ok({ok:false,timeout:true,guardados:0,fallos:urls.length});},300000);ch.port1.onmessage=function(ev){clearTimeout(t);ok(ev.data||{});};});
  /* 14 dic - se manda tambien el sha256 y el tamaño del manifiesto: el service
     worker nuevo comprueba lo que baja en vez de dar por buena la copia vieja. */
  const lista=urls.map(function(f){return (typeof f==='string')?f:{u:abs(f.u),sha:f.sha||'',bytes:f.bytes||0};});
  reg.active.postMessage({tipo:'cache-lista',ver:576,urls:lista},[ch.port2]);
  const salida=await res;
  olvidaIndice();          /* acaba de cambiar lo guardado: el indice no vale */
  return salida;
 }
 function pintaLista(man){
  const el=document.getElementById('mcDlLista'); if(!el)return;
  const grupos=[{k:'Lobby y lo comun',lista:man.nucleo||[]}];
  Object.keys(man.mundos||{}).forEach(function(k){const m=man.mundos[k];if(m&&m.archivos&&m.archivos.length)grupos.push({k:'Mundo '+k,lista:m.archivos});});
  let n=0,html='';
  grupos.forEach(function(g){
    const b=g.lista.reduce(function(a,x){return a+(x.bytes||0);},0);
    html+='<div style="margin:6px 0 2px;color:#f5c211">'+g.k+' - '+g.lista.length+' archivos, '+peso(b)+'</div>';
    g.lista.forEach(function(f){html+='<div id="mcDlF'+n+'" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(n+1)+'. '+f.u+' <span style="color:#7f97b8">('+((f.bytes||0)<=1?'vacío, ':'')+peso(f.bytes)+')</span></div>';n++;});
  });
  el.innerHTML='<div id="mcDlCuenta" style="color:#fff;margin-bottom:4px">Comprobando...</div>'+html;
}

async function progreso(man,marcar){
  const todos=[]; (man.nucleo||[]).forEach(function(f){todos.push(f);});
  Object.keys(man.mundos||{}).forEach(function(k){((man.mundos[k]||{}).archivos||[]).forEach(function(f){todos.push(f);});});
  const cuenta=document.getElementById('mcDlCuenta');
  /* 14 dic - Sam: el panel decia «Faltan 318 de 445» y «Tienes 0 de 451» en el
     mismo cuadro. Eran dos denominadores distintos: uno contaba todas las
     entradas y el otro solo las que se pueden bajar. Ahora manda uno solo: las
     entradas del manifiesto con bytes. */
  const totalCuenta=todos.filter(function(f){return (f.bytes||0)>1;}).length;
  let hechos=0,bytes=0;
  for(let i=0;i<todos.length;i++){
    const f=todos[i];
    let ok=false, vacio=((f.bytes||0)<=1);
    /* 13 dic - Sam: los archivos de 0 bytes no tienen nada que guardar, se
       palomean igual y se cuentan. No se piden a la red ni a la cache. */
    if(vacio){ok=true;}else{
     /* 14 dic - Sam: la lista decia «444 de 444 archivos - 95.4 MB descargados»
        mientras arriba ponia «Lleva 0 KB». Ahora cada fila se pinta con lo que
        hay DE VERDAD en la cache, y de paso no se vuelve a bajar 95 MB solo
        para pintar la lista. */
     try{ ok=await enCache(f.u); }catch(e){ ok=false; }
    }
    if(ok){if((f.bytes||0)>1)hechos++;bytes+=(f.bytes||0);}
    const fila=document.getElementById('mcDlF'+i);
    if(fila){
     if(!fila.getAttribute('data-base'))fila.setAttribute('data-base',fila.textContent);
     const base=fila.getAttribute('data-base');
     fila.style.color=ok?'#5ee08a':(marcar===false?'#bcd0ea':'#ff8a8a');
     fila.textContent=(ok?'OK ':(marcar===false?'':'FALLA '))+base;
    }
    if(cuenta)cuenta.textContent='Comprobando... '+peso(bytes);
    if(i%4===0)await new Promise(function(r){setTimeout(r,0);});
  }
  return {hechos:hechos,total:todos.length,bytes:bytes};
}

async function descargar(){
 window.__mcBajando=true;
 try{ if(window.__mcCerrarAuto){clearTimeout(window.__mcCerrarAuto);window.__mcCerrarAuto=0;} const bl=document.getElementById('mcDlListoBtn'); if(bl)bl.remove(); }catch(e){}
  if(corriendo)return;
  corriendo=true;
  try{
   pinta('Leyendo la lista publicada...',0.02,' ');
   const man=await conTiempo(leerManifiesto(),10000,null);
   if(!man){pinta('No se pudo leer la lista de archivos.',0.02,'Toca «Descargar todo otra vez» para reintentar.');return;}
    try{pintaLista(man);}catch(e){}
    try{ await progreso(man,false); }catch(e){}
   const antes=await usoBytes();
   pinta('Pidiendo almacenamiento permanente...',0.04,' ');
   let persistente=false;
   try{persistente=!!(await conTiempo(navigator.storage.persist(),3000,false));}catch(e){}
   pinta(null,0.06,persistente?'Almacenamiento permanente concedido.':'El sistema no concedió el almacenamiento permanente; puede borrar los archivos si falta espacio.');
   const hechos=leido();
   /* 14 dic - para pintar cada fila de la lista en cuanto su archivo queda
      comprobado, sin volver a bajar nada. */
   const filas={};let nf=0;
   (man.nucleo||[]).forEach(function(f){filas[f.u]=nf++;});
   Object.keys(man.mundos||{}).forEach(function(k){((man.mundos[k]||{}).archivos||[]).forEach(function(f){filas[f.u]=nf++;});});
   function pintaFila(u,ok){
    const el=document.getElementById('mcDlF'+filas[u]); if(!el)return;
    if(!el.getAttribute('data-base'))el.setAttribute('data-base',el.textContent);
    el.style.color=ok?'#5ee08a':'#ff8a8a';
    el.textContent=(ok?'OK ':'FALLA ')+el.getAttribute('data-base');
   }
   const grupos=[];
   if(man.nucleo&&man.nucleo.length)grupos.push({k:'nucleo',lista:man.nucleo});
   Object.keys(man.mundos||{}).forEach(function(k){const m=man.mundos[k];if(m&&m.archivos&&m.archivos.length)grupos.push({k:k,lista:m.archivos});});
   /* 14 dic - lo que manda es la cache, no el libro: se mira archivo por
      archivo que de verdad esta guardado antes de decidir que falta. */
   pinta('Comprobando lo que ya está guardado...',0.055,' ');
   let presencia={}, bytesAntes=0;
   try{ const real=await cuentaReal(man); real.faltanUrls.forEach(function(u){presencia[u]=0;}); bytesAntes=real.bytes||0; }catch(e){}
   const totalBytes=grupos.reduce(function(a,g){return a+g.lista.reduce(function(x,y){return x+(y.bytes||0);},0);},0);
   let bajados=0, okGrupos=0, fallos=0;
   /* 14 dic - Sam: el panel decia «faltan 0» y a la vez listaba bloques FALLA.
      Ahora se apunta QUE archivo fallo, para contarlo como faltante aunque su
      copia vieja siga en la cache. */
   const fallados={};
   for(let i=0;i<grupos.length;i++){
    const g=grupos[i], ya=hechos[g.k];
    const pendientes=g.lista.filter(function(f){
      if((f.bytes||0)<=1)return false;
      if(presencia[abs(f.u)]===0)return true;      /* comprobado: NO esta en la cache */
      return (!ya||ya[f.u]!==f.sha);               /* o el libro no lo tiene con este sha */
    });
    const bytesPend=pendientes.reduce(function(a,f){return a+(f.bytes||0);},0);
    pinta('Descargando '+(g.k==='nucleo'?'lo básico':g.k)+' ('+(i+1)+' de '+grupos.length+')...',0.06+0.9*(i/Math.max(1,grupos.length)),
      pendientes.length?('Bajando '+peso(bytesPend)+' de '+peso(totalBytes)+'.'):'Ya estaba al día.');
    if(pendientes.length){
     /* 15 dic - la descarga va por tandas. Antes se pedia TODO de una vez (450
        archivos, 95 MB) y el tope de pedirCache son 300 s: en un telefono se
        pasaba y el panel terminaba diciendo que no habia guardado nada. Ahora
        se piden de 40 en 40, con el avance en pantalla. */
     let r={ok:true};
     for(let q=0;q<pendientes.length;q+=40){
      const trozo=pendientes.slice(q,q+40);
      pinta('Descargando '+(g.k==='nucleo'?'lo básico':g.k)+' ('+(q+trozo.length)+' de '+pendientes.length+')...',0.06+0.9*(i/Math.max(1,grupos.length)),
        'Bajando '+peso(trozo.reduce(function(a,f){return a+(f.bytes||0);},0))+' de '+peso(bytesPend)+'.');
      const rr=await pedirCache(trozo);
      if(!rr||!rr.ok)r={ok:false};
     }
     if(r&&r.ok){
      /* 14 dic - el libro SOLO se escribe con lo que se confirmo en la cache:
         antes se apuntaba aunque el service worker no hubiera guardado nada. */
      const reg=hechos[g.k]||{};
      let guardados=0;
      /* 14 dic - Sam: el archivo que entraba con los reintentos se quedaba
         marcado como fallado y sin el OK, y el resumen final decia «No se pudo
         completar» con todo guardado. Ahora, antes de darlo por fallado, se
         vuelve a mirar la cache un momento despues: si esta, se borra la marca
         y se pinta OK. */
      for(let q=0;q<pendientes.length;q++){
       const f=pendientes[q];
       if(await enCache(f.u)){reg[f.u]=f.sha;guardados++;delete fallados[abs(f.u)];marcaOk(f.u);pintaFila(f.u,true);}
       else{
        await new Promise(function(z){setTimeout(z,900);});
        if(await enCache(f.u)){reg[f.u]=f.sha;guardados++;delete fallados[abs(f.u)];marcaOk(f.u);pintaFila(f.u,true);}
        else{marcaFallo(f.u);fallados[abs(f.u)]=1;pintaFila(f.u,false);}
       }
      }
      g.lista.forEach(function(f){if((f.bytes||0)<=1)reg[f.u]='vacio';});
      hechos[g.k]=reg;guardaHecho(hechos);
      bajados+=bytesPend;okGrupos++;
      if(guardados<pendientes.length)fallos++;
     }else{
      /* el bloque no respondio a tiempo: se comprueba igual antes de darlo por fallado */
      const reg3=hechos[g.k]||{};let g3=0;
      for(let q=0;q<pendientes.length;q++){const f=pendientes[q];if(await enCache(f.u)){reg3[f.u]=f.sha;g3++;delete fallados[abs(f.u)];marcaOk(f.u);pintaFila(f.u,true);}else{fallados[abs(f.u)]=1;pintaFila(f.u,false);}}
      if(g3){hechos[g.k]=reg3;guardaHecho(hechos);okGrupos++;}
      if(g3<pendientes.length)fallos++;
     }
    }else{
      okGrupos++;
      const reg2=hechos[g.k]||{};
      g.lista.forEach(function(f){if((f.bytes||0)<=1)reg2[f.u]='vacio';});
      if(Object.keys(reg2).length){hechos[g.k]=reg2;guardaHecho(hechos);}
    }
   }
   const us=pesoGuardado(man);
   const verAhora=await verPublicada(man)||man.ver||null;
   /* 14 dic - Sam: la descarga completaba los 438 pero el libro se quedaba en
      la version vieja y el panel volvia a ofrecer la actualizacion en bucle.
      La version se anota al final, y solo si de verdad no falta ningun archivo. */
   /* 13 dic - el resumen decia «Version 660» (el numero del manifiesto) y «Bajado
      ahora 0 KB» aunque hubiera guardado los 18 bloques. Ahora la version es la
      publicada con la que se acaba de actualizar, y si no habia nada que bajar
      se dice con palabras en vez de un cero. */
   /* 14 dic - los numeros del resumen salen de la cache comprobada, no del
      contador de lo que se pidio: antes decia «Bajado ahora 1.1 MB» y «Ocupa
      0 KB» despues de bajar 95 MB. */
   let realFin=null;
   try{realFin=await cuentaReal(man);}catch(e){}
   /* 14 dic - medido en la prueba con un archivo que falla: la cache termina de
      asentar un instante despues de que el service worker contesta, y la cuenta
      de ese instante dio «21 de 446» mientras la tarjeta de arriba ya decia
      «445». Dos numeros distintos en la misma pantalla es justo lo que Sam no
      quiere. Se vuelve a contar hasta que dos cuentas seguidas coinciden. */
   try{
    /* mientras la cuenta se asienta no se muestra ningun numero: «Comprobando...» */
    const cu0=document.getElementById('mcDlCuenta');
    if(cu0)cu0.textContent='Comprobando...';
    pinta(null,null,'Comprobando...');
    let prev=-1, iguales=0, t0=Date.now();
    for(let k=0;k<20;k++){
     if(realFin&&prev===realFin.faltan){iguales++;if(iguales>=2)break;}else{iguales=0;}
     prev=realFin?realFin.faltan:-1;
     await new Promise(function(r){setTimeout(r,1200);});
     realFin=await cuentaReal(man);
     if(Date.now()-t0>20000)break;
    }
   }catch(e){}
   /* 14 dic - lo que fallo cuenta como faltante, aunque su copia vieja siga
      guardada: es justo el caso que veia Sam (faltan 0 + cuatro FALLA). */
   const bytesDe={};
   grupos.forEach(function(g){g.lista.forEach(function(f){bytesDe[abs(f.u)]=(f.bytes||0);});});
   let falladosEnCache=0, bytesFallados=0;
   for(const u in fallados){ if(await enCache(u)){ falladosEnCache++; bytesFallados+=(bytesDe[u]||0); } }
   const faltanEf=(realFin?realFin.faltan:0)+falladosEnCache;
   const bytesEf=Math.max(0,(realFin?realFin.bytes:0)-bytesFallados);
   const bajadoReal = realFin ? Math.max(0,(realFin.bytes||0)-bytesAntes) : bajados;
   /* 14 dic - el contador de la lista decia «444 de 444» (lo que contesto el
      service worker) mientras arriba ponia «faltan 8». Ahora la lista muestra
      lo comprobado en la cache, que es lo que de verdad hay en el telefono. */
   /* 14 dic - esta linea ya NO se pinta aca: la pinta pintaEstado, que es la
      unica que cuenta. Antes la escribian los dos con cuentas distintas y en la
      misma pantalla salian 21 de 446, 320 de 446 y 1 de 446. */
   /* 14 dic - Sam: «No hubo que bajar nada: ya estaban descargados» con 1.1 MB
      en el telefono. Esa frase solo puede salir si de verdad no falta nada. */
   let cuanto = bajadoReal>0 ? ('Bajado ahora '+peso(bajadoReal)+'.')
     : ((realFin&&faltanEf===0) ? '' : 'Quedaron archivos sin bajar.');
   /* 14 dic - la version se anota cuando TODOS los archivos estan comprobados
      en la cache, sin mirar el contador de bloques. */
   if(realFin&&faltanEf===0){ hechos.ver=verAhora; }
   window.__mcBajando=false;
  hechos.fecha=(await fechaPublicada(man))||null;guardaHecho(hechos);pintaEstado();
   /* 14 dic - el resumen no puede decir «1 fallaron» cuando faltan 0. Manda lo
      comprobado en la cache: si estan los 438, esta terminado y punto. */
   const cc=(window.__mcCuenta||null);
   const faltanFin=cc?cc.faltan:(realFin?faltanEf:0);
   const totalFin=cc?cc.total:(realFin?realFin.total:0);
   const bytesFin=cc?cc.bytes:bytesEf;
   const verFin=cc?(cc.ver||verAhora||null):verAhora;
   /* 14 dic - sin numeros aca: los archivos y el peso los dice la tarjeta de
      arriba, que es la unica que cuenta. Antes esta linea decia «Faltan 320 de
      446» mientras la tarjeta decia «Faltan 1» y la lista «21 de 446». */
   let resumen = (faltanFin===0)
     ? ('Los archivos están guardados. ')
     : (realFin?('No se pudo guardar todo; abajo dice cuáles. '):('Guardados '+okGrupos+' de '+grupos.length+' bloques. '));
   if(realFin&&faltanFin===0){
    const fresco=await refrescarArmazon();
    if(fresco){ pinta('Terminado.',1,'Los '+realFin.total+' archivos están guardados. La aplicación ya usa la versión nueva: se recarga sola una vez.'); setTimeout(function(){try{location.reload();}catch(e){}},900); return; }
   }
   /* 14 dic - Sam: decia «Terminado.» mientras arriba decia «Faltan 223 de 447».
      Solo se dice Terminado cuando de verdad no falta ningun archivo. */
   /* 14 dic - el mensaje final se decide con la MISMA comprobacion real que el
      estado de arriba, no con los contadores del recorrido: ya paso que el
      estado decia «al dia, los 447 guardados» y aqui ponia «No se pudo
      completar». Si la cache dice que estan todos, se dice Terminado. */
   let finReal=null;try{finReal=await cuentaReal(man);}catch(e){}
   const todoBien=!!(finReal&&finReal.faltan===0);
   if(todoBien){resumen='Los '+finReal.total+' archivos están guardados. ';cuanto='';}
   pinta(todoBien?'Terminado.':'No se pudo completar.',1,resumen+cuanto+
     ' Versión '+(verFin||'—')+'.'+
     (realFin&&realFin.imposibles&&realFin.imposibles.length?(' No se pueden guardar '+realFin.imposibles.length+' archivos: '+realFin.imposibles.slice(0,4).join(', ')+'.'):''));
   if(!fallos){try{if(window.__mcSelloVersion)window.__mcSelloVersion(verAhora);}catch(e){}}
   /* 14 dic - Sam: los bloques que fallan tienen que poder reintentarse SOLO
      esos, sin volver a bajar los 95 MB. Un boton por bloque fallado. */
   const bloquesMal=grupos.filter(function(g){return g.lista.some(function(f){return fallados[abs(f.u)];});});
   if(bloquesMal.length) pintarReintentos(man,bloquesMal);
  }finally{corriendo=false;window.__mcBajando=false;}
 }

 /* 15 dic - el bloque de reintento nunca salia: pintarReintentos usaba la
    variable local «fallados» de descargar(), que ahi no existe (ReferenceError
    que se tragaba el try). Ahora mira el registro persistido de imposibles,
    que es el que de verdad sabe que archivo fallo. */
 function malo(u){try{const d=imposibles();return !!d[abs(u)];}catch(e){return false;}}
 function faltanEnBloques(lista){try{return lista.some(function(g){return g.lista.some(function(f){return malo(f.u);});});}catch(e){return false;}}
 /* 15 dic - si la lista se repinta (estado, vigia) la caja roja se borraba con
    ella: se vuelve a poner mientras siga habiendo archivos fallados. */
 function refrescaReintentos(){
  try{
   const m=window.__mcMalos; if(!m)return;
   if(!document.getElementById(PANEL))return;
   const malos=(m.lista||[]).filter(function(g){return g.lista.some(function(f){return malo(f.u);});});
   if(!malos.length){const v=document.getElementById('mcDlReintentos'); if(v)v.remove(); return;}
   if(document.getElementById('mcDlReintentos'))return;
   const li=document.getElementById('mcDlLista'); if(!li)return;
   li.style.display='block';
   pintarReintentos(m.man,malos);
  }catch(e){}
 }
 function pintarReintentos(man,bloquesMal){
  const el=document.getElementById('mcDlLista'); if(!el)return;
  const viejo=document.getElementById('mcDlReintentos'); if(viejo)viejo.remove();
  const caja=document.createElement('div');caja.id='mcDlReintentos';
  caja.style.cssText='margin:0 0 8px;padding:7px 9px;border-radius:8px;background:#2a1420;border:1px solid #8b3a4a;color:#ffd9e0;font:700 11px/1.5 system-ui';
  /* 14 dic - Sam: que se pueda reintentar SOLO los bloques fallidos, uno por
     uno, y que diga cuantos archivos quedan en cada uno. */
  const cuentaFaltan=function(g){let n=0;g.lista.forEach(function(f){if(malo(f.u))n++;});return n;};
  const totalFaltan=bloquesMal.reduce(function(a,g){return a+cuentaFaltan(g);},0);
  const t=document.createElement('div');
  t.textContent='Fallaron '+bloquesMal.length+' bloque'+(bloquesMal.length===1?'':'s')+' ('+totalFaltan+' archivo'+(totalFaltan===1?'':'s')+'). Toca solo el que quieras reintentar:';
  caja.appendChild(t);
  bloquesMal.forEach(function(g){
   const b=document.createElement('button');b.type='button';
   const nf=cuentaFaltan(g);
   b.textContent='Reintentar '+(g.k==='nucleo'?'lo básico':g.k)+' (faltan '+nf+')';
   b.style.cssText='display:block;width:100%;margin:5px 0 0;padding:8px 10px;border-radius:7px;border:1px solid #d98a9a;background:#5a2030;color:#fff;font:800 12px system-ui';
   b.onclick=function(){reintentarBloque(man,g,b);};
   caja.appendChild(b);
  });
  el.style.display='block';
  el.insertBefore(caja,el.firstChild);
  el.scrollTop=0;
  window.__mcMalos={man:man,lista:bloquesMal};
 }

 async function reintentarBloque(man,g,btn){
  if(corriendo){try{document.getElementById('mcDlDetalle').textContent='Espera a que termine la descarga.';}catch(e){} return;}
  corriendo=true;
  const nombre=(g.k==='nucleo'?'lo básico':g.k);
  btn.disabled=true;btn.textContent='Reintentando '+nombre+'...';
  try{
   const pend=g.lista.filter(function(f){return (f.bytes||0)>1;});
   /* 14 dic - Sam: el boton se quedaba en «Reintentando lo basico...» para
      siempre. Ahora muestra avance, tiene tope de tiempo y siempre vuelve a
      dejar el boton vivo: pase lo que pase se puede reintentar otra vez. */
   try{
    await conTiempo((async function(){
      await pedirCache(pend);
      let n=0;
      for(let i=0;i<pend.length;i++){ if(await enCache(pend[i].u))n++; if(i%25===0)btn.textContent='Reintentando '+nombre+' '+n+'/'+pend.length; }
    })(),300000,null);
   }catch(e){}
   let quedan=0;
   for(let i=0;i<pend.length;i++){
    const f=pend[i];
    if(await enCache(f.u)) marcaOk(f.u); else { marcaFallo(f.u); quedan++; }
   }
   btn.textContent=quedan?('Sigue fallando '+nombre+' ('+quedan+'). Tocar para reintentar'):('Listo: '+nombre);
   btn.style.background=quedan?'#5a2030':'#1f6b3f';
   btn.disabled=false;
   /* 14 dic - Sam: la caja roja no puede quedarse cuando ya esta todo bien. */
   if(!quedan){
    const caja=document.getElementById('mcDlReintentos');
    if(caja){
     caja.style.background='#12301f';caja.style.borderColor='#2f6b47';caja.style.color='#cfe9d8';
     caja.innerHTML='';
     const ok=document.createElement('div');ok.textContent='Todo guardado.';
     ok.style.cssText='font:800 12px system-ui';caja.appendChild(ok);
    }
   }
   try{ await progreso(man,false); }catch(e){}
   await pintaEstado();
   if(!quedan){ try{ pinta('Bloque '+nombre+' guardado.',null,'Se guardó '+nombre+' completo. Si no falta nada más, la aplicación se recarga sola.'); }catch(e){} }
  }catch(e){
   btn.textContent='No se pudo reintentar '+nombre;
  }finally{corriendo=false;window.__mcBajando=false;}
 }
 async function pulsar(){
  try{
   /* 14 dic - si el panel se abre, la franja del lobby sobra: el instalar ya
      esta dentro del panel y no puede quedar dibujado dos veces. */
   try{const av=document.getElementById('mcAvisoInstalar');if(av)av.remove();}catch(e){}
   panel();pinta('Comprobando la versión...',0.01,' ');
   /* 14 dic - antes el panel disparaba el aviso de instalacion solo con abrirse
      y lo gastaba una sola vez (avisoInstalar.prompt(); avisoInstalar=null).
      Ahora el aviso se guarda y solo se dispara si el jugador pulsa
      «Instalar la aplicación» en el panel. */
   const man=await conTiempo(leerManifiesto(),10000,null);
   if(!man){pinta('No se pudo leer la lista de archivos.',0.02,'Toca «Descargar todo otra vez» para reintentar.');return;}
   const hechos=leido();
   /* cuenta lo que hay guardado de verdad y compáralo con el manifiesto */
   const cuentaMan=function(m){let n=0;(m.nucleo||[]).forEach(function(){n++;});Object.keys(m.mundos||{}).forEach(function(k){n+=((m.mundos[k]||{}).archivos||[]).length;});return n;};
   /* 14 dic - aqui salia el otro numero (451). Ahora sale de la misma cuenta
      real de la cache que usa todo el panel. */
   let rr=null; try{ rr=await cuentaReal(man); }catch(e){}
   let guardadosN=0;
   if(rr){ guardadosN=Math.max(0,rr.total-rr.faltan); }
   else { Object.keys(hechos).forEach(function(k){if(hechos[k]&&typeof hechos[k]==='object')guardadosN+=Object.keys(hechos[k]).length;}); }
   const totalMan=rr?rr.total:cuentaMan(man);
   if(guardadosN<totalMan){
    /* falta gente: aunque la version coincida, hay que bajar */
    pinta('Faltan archivos por bajar.',0.02,'Tienes '+guardadosN+' de '+totalMan+' archivos guardados. Se descarga lo que falta.');
    const p2=document.getElementById(PANEL);
    if(p2&&!document.getElementById('mcDlCompletar')){
     const b2=document.createElement('button');b2.id='mcDlCompletar';b2.type='button';b2.textContent='Completar la descarga';
     b2.style.cssText='border:1px solid #91a7c7;border-radius:8px;margin:4px 4px 0 0;padding:8px 10px;background:#253957;color:#fff;flex:none';
     b2.onclick=function(){try{b2.remove();descargar();}catch(e){}};
     p2.appendChild(b2);
    }
    return;
   }
   const tengo=hechos.ver||null, hay=await verPublicada(man);
   const fPub=await fechaPublicada(man);
   const fecha=function(v){try{return new Date(fPub).toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'}).replace(/\.+$/,'');}catch(e){return '';}};
   if(tengo&&hay&&String(tengo)===String(hay)){
    /* 14 dic - aqui estaba la otra mitad de la mentira: el encabezado ya decia
       «faltan N» y esta linea seguia diciendo «Al dia». Ahora las dos salen de
       la misma comprobacion de la cache. */
    let rr=null; try{rr=await cuentaReal(man);}catch(e){}
    if(rr&&rr.faltan){
     pinta('Faltan archivos.',0.35,'La cuenta dice versión '+tengo+' del '+fecha()+', pero en este teléfono faltan '+rr.faltan+' de '+rr.total+' archivos. Usa «Descargar lo que falta».');
     return;
    }
    pinta('Al día.',1,'Ya tienes la versión '+tengo+' del '+fecha()+'. No hay nada nuevo que descargar. Ocupa '+peso(rr?(rr.bytes||0):pesoGuardado(man))+' en el teléfono.');
    /* 15 dic - Sam: al terminar no sabia si habia acabado porque seguia la lista.
       Ahora el estado final es un mensaje grande y el panel se cierra solo. */
    try{
     const pasoFin=document.getElementById('mcDlPaso');
     if(pasoFin){pasoFin.textContent='Listo, ya está al día.';pasoFin.style.font='800 18px system-ui';pasoFin.style.color='#9ad9b0';}
     const listaFin=document.getElementById('mcDlLista'); if(listaFin)listaFin.style.display='none';
     const detFin=document.getElementById('mcDlDetalle'); if(detFin)detFin.textContent='Ya puedes cerrar esta ventana o volver a jugar.';
     if(window.__mcCerrarAuto){clearTimeout(window.__mcCerrarAuto);}
    window.__mcCerrarAuto=setTimeout(function(){
     const pf=document.getElementById(PANEL);
     const ps=document.getElementById('mcDlPaso');
     const dice=/al d[ií]a/i.test((ps&&ps.textContent)||'');
     const falta=faltanEnBloques((window.__mcMalos&&window.__mcMalos.lista)||[]);
     if(pf&&!corriendo&&dice&&!falta)pf.remove();
    },6000);
    }catch(e){}
    return;
   }
   if(tengo&&hay&&String(tengo)!==String(hay)){
    pinta('Hay una versión nueva.',0.0,'Tienes la '+tengo+' y ya está la '+hay+' del '+fecha()+'. '+(man&&man.nota?('Cambió: '+String(man.nota).replace(/\s+/g,' ').slice(0,180)+'. '):'')+'Toca «Actualizar ahora» para bajarla.');
    const p=document.getElementById(PANEL);
    if(p&&!document.getElementById('mcDlActualizar')){
     const b=document.createElement('button');b.id='mcDlActualizar';b.type='button';b.textContent='Actualizar ahora';
     b.style.cssText='border:1px solid #91a7c7;border-radius:8px;margin:8px 4px 0 0;padding:9px 12px;background:#2f6bd8;color:#fff;font:800 13px system-ui;cursor:pointer';
     b.onclick=function(){b.remove();descargar();};
     p.appendChild(b);
    }
    return;
   }
   if(avisoInstalar===null){pinta('Descargando para jugar sin conexión...',0.02,' ');}
   await descargar();
  }catch(err){pinta('No se pudo leer la lista de archivos.',0.02,'Toca «Descargar todo otra vez» para reintentar.');}
 }
 function montar(){
  if(document.getElementById(ID))return;
  const inicio=document.getElementById('lbStart');
  if(!inicio||!inicio.parentElement)return;
  const b=document.createElement('button');b.id=ID;b.type='button';
  b.setAttribute('aria-label','Descargar e instalar aplicación');b.title='Descargar e instalar aplicación';
  b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M12 3v9" stroke="#dfe9f7" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M7.5 8.5 12 13l4.5-4.5" stroke="#dfe9f7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M4 15v3.2c0 .9.7 1.6 1.6 1.6h12.8c.9 0 1.6-.7 1.6-1.6V15" stroke="#dfe9f7" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>';
  b.style.cssText='position:absolute;z-index:2147483002;display:flex;align-items:center;justify-content:center;padding:0;border-radius:10px;border:1px solid #91a7c7;background:#16223a;color:#fff;cursor:pointer';
  b.onclick=function(e){e.preventDefault();e.stopPropagation();pulsar();};
  const padre=inicio.parentElement;
  padre.insertBefore(b,inicio.nextSibling);
  const coloca=function(){
   const pr=padre.getBoundingClientRect();
   let rotado=false;
   try{const m=new DOMMatrix(getComputedStyle(padre).transform);rotado=(Math.abs(m.a)<0.02&&Math.abs(m.d)<0.02&&Math.abs(m.b-1)<0.02);}catch(e){}
   const ancho=padre.clientWidth||pr.width;
   const chips=[...document.querySelectorAll('#lbList .pl')];
   const chip=chips.length?chips[chips.length-1]:document.getElementById('lbList');
   const cr=chip?chip.getBoundingClientRect():null;
   const estorban=[];
   ['lbList','lbTopR'].forEach(function(id){
    const el=document.getElementById(id);
    if(!el)return;
    [el].concat([...el.querySelectorAll('*')]).forEach(function(e){const r=e.getBoundingClientRect();if(r.width>2&&r.height>2)estorban.push(r);});
   });
   const pinta=function(tam,L,T){
    b.style.width=tam+'px';b.style.height=tam+'px';b.style.left=Math.round(L)+'px';b.style.top=Math.round(T)+'px';
   };
   const sitio=function(tam){
    if(cr&&rotado)return [(cr.bottom-pr.top)-tam, (pr.right-cr.right)-tam-4];
    if(cr)return [(cr.right-pr.left)-tam, (cr.top-pr.top)-tam-4];
    return [ancho-tam, 0];
   };
   let puesto=false;
   for(const tam of [24,22,20,18,16]){
    const s2=sitio(tam); pinta(tam,s2[0],s2[1]);
    const rb=b.getBoundingClientRect();
    const choca=estorban.some(function(r){return !(rb.right<=r.left||rb.left>=r.right||rb.bottom<=r.top||rb.top>=r.bottom);});
    const dentro=rb.left>=0&&rb.top>=0&&rb.right<=innerWidth&&rb.bottom<=innerHeight;
    if(!choca&&dentro){
     const sv=b.querySelector('svg'); if(sv){const q=Math.round(tam*0.55);sv.setAttribute('width',String(q));sv.setAttribute('height',String(q));}
     puesto=true;break;
    }
   }
   if(!puesto){const s2=sitio(16);pinta(16,Math.max(0,s2[0]),Math.max(0,s2[1]));const sv=b.querySelector('svg');if(sv){sv.setAttribute('width','9');sv.setAttribute('height','9');}}
  };
  coloca();
  addEventListener('resize',coloca);
  setTimeout(coloca,600);setTimeout(coloca,1800);
 }
 function ventanaEncima(){
  const cands=document.querySelectorAll('#nm,[id^="lbPanel"],#mcDescargaPanel');
  for(let i=0;i<cands.length;i++){
   const e=cands[i]; if(!e||e===document.getElementById(ID))continue;
   const cs=getComputedStyle(e), r=e.getBoundingClientRect();
   if(cs.display!=='none'&&cs.visibility!=='hidden'&&cs.opacity!=='0'&&r.width>8&&r.height>8)return true;
  }
  return false;
 }
 function apartaSello(){
  const s2=document.getElementById('selloVersion'), b=document.getElementById(ID);
  if(!s2||!b)return;
  const rs=s2.getBoundingClientRect(), rb=b.getBoundingClientRect();
  if(rs.width<2||rs.height<2)return;
  const solapa=!(rb.right<=rs.left||rb.left>=rs.right||rb.bottom<=rs.top||rb.top>=rs.bottom);
  const dx=solapa?Math.round(rb.right-rs.left+4):0;
  s2.style.translate=dx?('-'+dx+'px 0'):'';
 }
 function soloEnLobby(){
  const b=document.getElementById(ID); if(!b)return;
  b.style.display=ventanaEncima()?'none':'flex';
 }
 let vigiaPuesto=false;
 function vigilar(){
  soloEnLobby();apartaSello();
  if(vigiaPuesto)return; vigiaPuesto=true;
  try{const o=new MutationObserver(function(){soloEnLobby();apartaSello();});o.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','hidden','open']});}catch(e){}
  setInterval(function(){soloEnLobby();apartaSello();},700);
 }
 /* 12 dic · Sam: cuando hay una actualizacion pendiente, el juego lo avisa en el
    lobby y le da el boton para descargarla. Si se abre con ?actualizar=1 (el enlace
    de la notificacion), el panel de descarga se abre solo. */
 function barraActualizacion(){
  /* 14 dic - Sam: nada de carteles de "hay una actualizacion". La app se
     actualiza sola: el service worker hace skipWaiting y clients.claim y, al
     abrir, miraVersion() aplica la nueva sin preguntar. Aqui no se dibuja nada. */
  const viejo=document.getElementById('mcAvisoActualizar'); if(viejo)viejo.remove();
  return;
  if(!document.getElementById('lobby')||!document.getElementById('lbStart'))return;
  const d=document.createElement('div');
  d.id='mcAvisoActualizar';
  d.style.cssText='position:absolute;left:50%;top:78px;transform:translateX(-50%);z-index:94;max-width:min(92vw,460px);padding:9px 11px;border-radius:12px;background:#16223a;border:1px solid #93afd0;color:#fff;font:700 12px system-ui;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.45)';
  const t=document.createElement('div');t.id='mcAvisoTxt';t.style.marginBottom='7px';t.textContent='Hay una actualización del juego.';
  const b=document.createElement('button');b.type='button';b.textContent='Descargar actualización';
  b.style.cssText='padding:9px 12px;border-radius:10px;border:1px solid #91a7c7;background:#2f6bd8;color:#fff;font:800 13px system-ui;cursor:pointer';
  b.onclick=function(e){e.preventDefault();e.stopPropagation();d.remove();pulsar();};
  d.append(t,b);document.getElementById('lobby').appendChild(d);
 }
 /* 12 dic · Sam: los mundos descargados no se actualizan solos y quiere que si se
    pueda. Aqui se actualizan en segundo plano al abrir el juego, sin tocar nada y
    sin abrir el panel: solo baja los archivos que cambiaron. Si algo falla (sin
    conexion, el telefono no deja), entonces si sale el aviso con el boton. */
 /* 15 dic - Sam: al abrir solo tiene que salir el lobby; la unica ventana que
    puede salir sola es la de actualizacion, y solo si de verdad hay algo que
    bajar. Nada mientras juega o mientras escribe el nombre. Si la cierra, no
    vuelve a salir en esa sesion. */
 function enLobby(){try{const b=document.getElementById('lbStart');if(!b)return false;const r=b.getBoundingClientRect();return r.width>4&&r.height>4;}catch(e){return false;}}
 function escribiendoNombre(){try{const i=document.getElementById('nmIn')||document.getElementById('nm');if(!i)return false;const r=i.getBoundingClientRect();return r.width>4&&r.height>4;}catch(e){return false;}}
 function abreSoloSiHay(man,hay){
  try{
   if(document.getElementById(PANEL))return false;
   if(!enLobby())return false;
   if(escribiendoNombre())return false;
   try{if(sessionStorage.getItem('mc_panel_auto')===String(hay))return false;}catch(e0){}
   try{sessionStorage.setItem('mc_panel_auto',String(hay));}catch(e1){}
   pulsar();
   return true;
  }catch(e){return false;}
 }
 async function actualizaSolo(){
  if(window.__triedLobby) return;
  try{
   const man=await conTiempo(leerManifiesto(),10000,null);
   const hechos=leido();
   const tengo=hechos.ver||null;
   const hay=await verPublicada(man);
   if(!man||!hay||!tengo||String(hay)===String(tengo)){miraVersion();return;}
   /* hay actualizacion de verdad: la ventana sale sola, con lo que cambio */
   if(abreSoloSiHay(man,hay))return;
   const grupos=[];
   if(man.nucleo&&man.nucleo.length)grupos.push({k:'nucleo',lista:man.nucleo});
   Object.keys(man.mundos||{}).forEach(function(k){const m=man.mundos[k];if(m&&m.archivos&&m.archivos.length)grupos.push({k:k,lista:m.archivos});});
   let fallos=0;
   for(let i=0;i<grupos.length;i++){
    const g=grupos[i], ya=hechos[g.k];
    const pend=g.lista.filter(function(f){return !ya||ya[f.u]!==f.sha;});
    if(!pend.length)continue;
    if(window.__triedLobby) return;
    const r=await pedirCache(pend);
    if(r&&r.ok){
     /* 14 dic - aqui tambien: el libro solo se escribe con lo que se comprobo
        en la cache, archivo por archivo. Antes se apuntaba con solo pedirlo. */
     const reg=hechos[g.k]||{};let guardados=0;
     for(let q=0;q<pend.length;q++){const f=pend[q];if(await enCache(f.u)){reg[f.u]=f.sha;guardados++;}}
     g.lista.forEach(function(f){if((f.bytes||0)<=1)reg[f.u]='vacio';});
     hechos[g.k]=reg;guardaHecho(hechos);
     if(guardados<pend.length)fallos++;
    }
    else fallos++;
   }
   /* 14 dic - antes la version se anotaba solo si no habia fallos de bloque, y
      el bloque del nucleo siempre daba uno: por eso el libro se quedaba viejo.
      Ahora manda la comprobacion real de la cache. */
   let realFin=null;try{realFin=await cuentaReal(man);}catch(e){}
   if(realFin&&realFin.faltan===0){hechos.ver=hay;hechos.fecha=(await fechaPublicada(man))||null;guardaHecho(hechos);try{if(window.__mcSelloVersion)window.__mcSelloVersion(hay);}catch(e){}const d=document.getElementById('mcAvisoActualizar');if(d)d.remove();return;}
   miraVersion();
  }catch(e){miraVersion();}
 }
 async function miraVersion(){
  let hay=null; try{const m=await conTiempo(leerManifiesto(),8000,null);hay=await verPublicada(m);}catch(e){}
  const tengo=leido().ver||null;
  const d=document.getElementById('mcAvisoActualizar');
  const hayNueva=!!(tengo&&hay&&String(hay)!==String(tengo));
  /* 13 dic - si aparece una version nueva mientras el panel esta abierto, el
     panel seguia diciendo «Al dia» debajo del aviso de actualizacion. Un solo
     estado, un solo mensaje: se repinta el estado del panel. */
  if(hayNueva&&document.getElementById('mcDlEstado')){try{pintaEstado();}catch(e){}}
  if(d)d.remove();
  /* sin cartel: si hay version nueva, el panel de descarga ya lo dice en su
     estado y la actualizacion se aplica sola al abrir. */
 }
 let avisoPendiente=false, avisoHecho=false;
 function pintaAviso(){
  if(!avisoPendiente||document.getElementById('mcAvisoDescarga'))return;
  if(document.getElementById('mcAvisoInstalar'))return;
  /* 14 dic - con el panel abierto, el aviso de descarga se dibujaba encima del
     panel y tapaba el bloque de instalar. Dentro del panel no va nada encima. */
  if(document.getElementById('mcDescargaPanel'))return;
  const host=document.getElementById('lobby');
  if(!host||!document.getElementById('lbStart'))return;
  const d=document.createElement('div');
  d.id='mcAvisoDescarga';
  d.style.cssText='position:absolute;left:50%;top:78px;transform:translateX(-50%);z-index:95;max-width:min(92vw,460px);padding:10px 12px;border-radius:12px;background:#16223a;border:1px solid #93afd0;color:#fff;font:700 12px system-ui;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.45)';
  const t=document.createElement('div');t.textContent='Juega sin conexión en este teléfono.';t.style.marginBottom='7px';
  const b=document.createElement('button');b.type='button';b.textContent='Descargar e instalar aplicación';
  b.style.cssText='padding:9px 12px;border-radius:10px;border:1px solid #91a7c7;background:#253957;color:#fff;font:800 13px system-ui;cursor:pointer';
  const x=document.createElement('button');x.type='button';x.textContent='Ahora no';
  x.style.cssText='margin-left:8px;padding:9px 10px;border-radius:10px;border:1px solid #567096;background:transparent;color:#cfe0f5;font:700 12px system-ui;cursor:pointer';
  b.onclick=function(){avisoPendiente=false;try{localStorage.setItem('mc_aviso_descarga_576','1');}catch(e){}d.remove();pulsar();};
  x.onclick=function(){avisoPendiente=false;try{localStorage.setItem('mc_aviso_descarga_576','1');}catch(e){}d.remove();};
  d.append(t,b,x);host.appendChild(d);avisoHecho=true;
 }
 function ofrecerInstalar(){
  try{ if(yaInstaladaApp())return; if(sessionStorage.getItem('mc_instalar_visto')==='1')return; }catch(e){return;}
  const host=document.getElementById('lobby'); if(!host||!document.getElementById('lbStart'))return;
  if(document.getElementById('mcAvisoInstalar'))return;
  /* 14 dic - Sam: la tarjeta tapaba el centro del lobby y el boton Guardar, y
     habia dos «Ahora no» (el otro era el aviso de descarga). Ahora es una
     franja angosta abajo, una sola vez, y no se dibuja si el panel ya esta. */
  if(document.getElementById('mcDescargaPanel'))return;
  const d=document.createElement('div'); d.id='mcAvisoInstalar';
  d.style.cssText='position:absolute;left:50%;bottom:6px;transform:translateX(-50%);z-index:96;max-width:min(92vw,460px);padding:6px 9px;border-radius:10px;background:#16223a;border:1px solid #9ad9b0;color:#fff;font:700 11px/1.3 system-ui;text-align:center;display:flex;align-items:center;gap:6px;box-shadow:0 4px 12px rgba(0,0,0,.4)';
  const t=document.createElement('div');t.textContent=yaInstalada()?'Ya está instalada. Aquí se actualiza.':'Instala el juego en este teléfono.';t.style.flex='0 1 auto';
  const b=document.createElement('button');b.type='button';b.id='mcAvisoInstalarBtn';b.textContent='Instalar la aplicación';
  b.style.cssText='flex:0 0 auto;padding:6px 10px;border-radius:8px;border:1px solid #9ad9b0;background:#1f6b3f;color:#fff;font:800 12px system-ui;cursor:pointer';
  const x=document.createElement('button');x.type='button';x.textContent='Ahora no';
  x.style.cssText='flex:0 0 auto;padding:6px 8px;border-radius:8px;border:1px solid #567096;background:transparent;color:#cfe0f5;font:700 11px system-ui;cursor:pointer';
  b.onclick=function(){const r=hacerInstalar();try{sessionStorage.setItem('mc_instalar_visto','1');}catch(e){}
   if(r==='sin'){t.textContent=sinAviso();b.style.display='none';return;} d.remove();};
  x.onclick=function(){try{sessionStorage.setItem('mc_instalar_visto','1');}catch(e){}d.remove();};
  d.append(t,b,x);host.appendChild(d);
 }
 function avisoPrimeraVez(){
  /* 15 dic - Sam: esta tarjeta salia sola al abrir. Ya no se llama; la
     descarga se ofrece desde su boton. */
  return;
 }
 function intenta(){
  /* 15 dic - Sam: la franja de instalar no debe salir sola encima del lobby al
     abrir. Se ofrece desde su boton (el de arriba a la derecha), que ya la
     abre cuando el jugador lo toca. */
  /* 15 dic - Sam: al abrir, nada delante del lobby: ni la tarjeta de descarga.
     Se sigue ofreciendo desde el boton de arriba a la derecha. */
  montar();vigilar();
  if(!document.getElementById(ID))setTimeout(montar,1500);
  try{
   const q=new URLSearchParams(location.search);
   if(q.get('actualizar')==='1'){setTimeout(function(){try{pulsar();}catch(e){}},900);}
  }catch(e){}
  setTimeout(function(){ if(window.__triedLobby) return; actualizaSolo(); },9000);
  setTimeout(miraVersion,6000);
  setInterval(miraVersion,60000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){intenta();avisoPrimeraVez();});
 else {intenta();avisoPrimeraVez();}
 let n=0;const t=setInterval(function(){montar();vigilar();if(++n>20)clearInterval(t);},1000);
})();

/* ============================================================
   DESCARGA DE TODOS LOS MUNDOS - 13 dic 2026
   Sam: "Todo esto son juegos con avances míos y todo lo demás, nada debe
   faltar". Hasta hoy el juego guardaba SOLO el mundo que estabas jugando, y
   al abrir otro sin conexión decía "este mundo no está guardado".

   Esto recorre el manifiesto publicado y guarda los archivos de TODOS los
   mundos, uno por uno, y marca cada uno como listo para jugar sin red.
   No cambia el motor ni el lobby: usa el mismo mensaje que ya usaba el juego
   para guardar un mundo (cache-mundo) y la misma marca (mc_offline_worlds_570).
   ============================================================ */
(function () {
  'use strict';
  if (window.__mcDescargaTodo) return;
  window.__mcDescargaTodo = 1;

  var CLAVE = 'mc_offline_worlds_570';

  function marcas() { try { return JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { return {}; } }
  function marcar(k) {
    try {
      var d = marcas(); d[k] = Date.now();
      localStorage.setItem(CLAVE, JSON.stringify(d));
      document.dispatchEvent(new CustomEvent('mc:offline-estado', { detail: { k: k, ready: true } }));
    } catch (e) {}
  }

  function guardarMundo(reg, k, core) {
    return new Promise(function (done) {
      var ch = new MessageChannel();
      var fin = false;
      var t = setTimeout(function () { if (!fin) { fin = true; done(false); } }, 30000);
      ch.port1.onmessage = function (ev) {
        if (fin) return; fin = true; clearTimeout(t);
        done(!!(ev.data && ev.data.ok));
      };
      try { reg.active.postMessage({ tipo: 'cache-mundo', ver: 570, k: k, core: core, extras: [] }, [ch.port2]); }
      catch (e) { if (!fin) { fin = true; clearTimeout(t); done(false); } }
    });
  }

  async function corre() {
    if (!navigator.onLine || !navigator.serviceWorker) return;
    var reg = null;
    try { reg = await navigator.serviceWorker.ready; } catch (e) { return; }
    if (!reg || !reg.active) return;
    var man = null;
    try { man = await (await fetch('manifiesto-mundos2.json?v=' + Date.now(), { cache: 'no-store' })).json(); } catch (e) { return; }
    var mundos = (man && man.mundos) || {};
    var base = new URL('./', location.href);
    var engine = new URL('juego570.js?v=1', base).href;
    var hechos = 0, fallos = 0;
    for (var k in mundos) {
      if (!Object.prototype.hasOwnProperty.call(mundos, k)) continue;
      var w = mundos[k] || {};
      var core = [engine];
      try { if (w.modulo) core.push(new URL(w.modulo, base).href); } catch (e) {}
      (w.archivos || []).forEach(function (a) { try { if (a && a.u) core.push(new URL(a.u, base).href); } catch (e) {} });
      if (core.length < 2) continue;
      var ok = await guardarMundo(reg, k, core);
      if (ok) { marcar(k); hechos++; } else { fallos++; }
    }
    /* Los mundos que arma el propio motor (plano, desierto, nieve...) no tienen
       archivos aparte: sus piezas ya estan en la descarga del juego. Solo les
       falta la marca para que el lobby los deje abrir sin conexion. */
    var DEL_MOTOR = ['principal', 'plano', 'islas', 'desierto', 'nieve', 'flotantes', 'pueblo'];
    DEL_MOTOR.forEach(function (k) { try { if (!mundos[k]) marcar(k); } catch (e) {} });
    window.__mcDescargaTodoEstado = { mundos: Object.keys(mundos).length, guardados: hechos, fallos: fallos, marcas: Object.keys(marcas()).length, cuando: Date.now() };
  }

  addEventListener('load', function () { setTimeout(function () { try { corre(); } catch (e) {} }, 4000); });
  window.__mcDescargaTodoAhora = corre;
  window.__mcDescargaTodoEstado = window.__mcDescargaTodoEstado || null;
})();

/* ============================================================
   14 dic 2026 (sw600) - LA PAGINA SE PONE AL DIA UNA SOLA VEZ
   Cuando entra un service worker nuevo (sw600), su activate borra las caches
   viejas y avisa a las pestañas abiertas con {tipo:'mc-sw-nuevo'}. Aqui se
   decide que hacer con ese aviso:
   - Si el jugador esta dentro de un mundo, NO se recarga: se espera a que
     vuelva al lobby (se mira cada 5 segundos, hasta 10 minutos).
   - Si esta en el lobby, se recarga UNA sola vez (queda anotado en
     sessionStorage, asi que no entra en un bucle).
   Los datos del jugador no se tocan: viven en localStorage.
   ============================================================ */
(function () {
  'use strict';
  if (window.__mcSwNuevo) return;
  window.__mcSwNuevo = 1;
  var esperas = 0;
  function jugando() { try { return !!(window.__w && window.__w.me); } catch (e) { return false; } }
  function recarga() {
    if (jugando() && esperas < 120) { esperas++; setTimeout(recarga, 5000); return; }
    var marca = '';
    try { marca = sessionStorage.getItem('mc_recarga_sw') || ''; } catch (e) {}
    if (marca === 'sw600') return;
    try { sessionStorage.setItem('mc_recarga_sw', 'sw600'); } catch (e) {}
    try { location.replace('./?v=' + Date.now()); } catch (e) { try { location.reload(); } catch (e2) {} }
  }
  try {
    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('message', function (ev) {
        var d = ev && ev.data;
        if (d && d.tipo === 'mc-sw-nuevo') recarga();
      });
    }
  } catch (e) {}
  window.__mcSwNuevoRecarga = recarga;
})();
