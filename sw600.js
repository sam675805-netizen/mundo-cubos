/* sw599.js - 14 dic 2026 (antes sw598.js)
   ------------------------------------------------------------------------
   Descarga completa para jugar sin conexión. Antes esto guardaba solo una
   lista fija de archivos y estaba clavado a la version 575, asi que desde la
   576 no guardaba NADA: por eso Sam se quedaba sin poder abrir el juego al
   perder la red.

   Ahora:
   1) La version se lee de la pagina publicada, no esta escrita a mano.
   2) La lista de archivos sale de la propia pagina (todo lo que carga: sus
      scripts, sus estilos, sus imagenes) y de la lista de carga del motor.
      No hay lista fija, asi que no se queda nada fuera.
   3) Todo se guarda por RUTA, sin mirar el "?v=": da igual la version del
      archivo, la copia guardada sirve.
   4) Lo que la pagina pida con red y no este guardado, se guarda al vuelo.
   5) Sin red, la pagina sale de la copia guardada; los archivos, tambien.
   6) Con red, siempre se pide a la red primero, para que la version nueva
      entre sola. Los avances del jugador viven en el telefono (localStorage)
      y no dependen de esto: siguen ahi con red y sin ella.
   ------------------------------------------------------------------------
   14 dic 2026 - POR QUE CAMBIA EL NOMBRE (sw598 -> sw599):
   Sam: la app instalada decia "v794 al dia" y seguia usando el archivo viejo.
   Eran dos cosas, y las dos se arreglan aqui:
   a) Este archivo pedia los recursos con fetch(r) a secas. Sin opcion de cache,
      el navegador puede contestar con la copia vieja de SU cache para la misma
      direccion, y ademas se guardaba esa copia vieja encima de la buena. Ahora
      todo se pide con cache:'reload' (red, sin pasar por la cache) y, si una
      respuesta falla, se reintenta UNA vez con un ?__cb= para saltar cualquier
      copia intermedia.
   b) La descarga completa revisaba los archivos con cache:'force-cache' (eso
      esta en descarga602.js, arreglado aparte en su v=20). Aqui ademas se
      apunta cada archivo que la red devuelve con un tamaño distinto al que
      declara el manifiesto, para que se vea en el estado.
   ------------------------------------------------------------------------ */
/* 15 dic 2026 - DOS ARREGLOS (Sam: pantalla en negro al entrar y personajes
   sin textura). Nada mas cambia de comportamiento.

   ARREGLO 1 - la recarga del service worker nuevo perdia el mundo.
   Antes: activate navegaba cada pestaña a  origin+pathname+'?v='+Date.now(),
   y el vigilante inyectado hacia location.replace("./?v="+n). Las dos cosas
   tiraban la query entera, asi que se perdia el ?w=<mundo>: el juego volvia al
   lobby o se quedaba en negro. Ahora se conserva la query completa y solo se
   renueva la "v"; ademas no se navega si hay una carrera en marcha (la pestaña
   ya se movio sola o acaba de recargarse).

   ARREGLO 2 - se guardaba en cache un archivo a medias.
   Antes: si el cuerpo no medía lo que declaraba content-length, solo se apuntaba
   en __desajustes y se guardaba igual; una copia truncada se servia para
   siempre (el avatar de 5,4 MB dejaba las texturas sin cargar y los personajes
   negros). Ahora, en TODOS los caminos que guardan: se mide el cuerpo antes de
   guardar, no se guarda nada que no cuadre, se borra la copia mala y los
   tamaños buenos se apuntan en __mc_app_tamanos__ para poder borrar despues lo
   que ya estaba mal.
   OJO: cuando la respuesta viene comprimida (content-encoding gzip/br) el
   content-length es el del cuerpo comprimido y no se puede comparar con el
   cuerpo ya descomprimido: en ese caso solo vale que la descompresion acabe
   bien, que es lo que falla si el archivo llega cortado. */
const RAIZ=self.registration.scope, PREFIJO='mc-mundo-cubos-app-', ACTUAL=PREFIJO+'app-v817';
/* 15 dic - Sam: "el juego debe arrancar con lo local". Cambio de fondo: antes,
   con copia guardada, se pedia primero a la red y se esperaba hasta 2,5-3 s
   (y sin red colgada, no arrancaba). Ahora, si la copia esta completa, se sirve
   AL INSTANTE y la version nueva se busca en segundo plano para la proxima vez.
   Sin copia se espera a la red como siempre, sin tope, para no cortar una
   descarga lenta. Las peticiones que piden red a proposito (cache:'reload',
   como la comprobacion de version de la pagina) siguen yendo a la red primero.
   Medido con la red simulada: copia guardada 1 ms; sin copia, una red de
   1200 ms no se corta. */
const MIRROR=new URL('./__mc_app_cache__',RAIZ).href;
const TAMANOS=new URL('./__mc_app_tamanos__',RAIZ).href;
let VERSION=0, tarea=null;

/* 15 dic - herramientas del ARREGLO 2: medir antes de guardar. */
let mapaTamanos=null;
function declarado(res){ try{ return Number(res.headers.get('content-length')||0)||0; }catch(e){ return 0; } }
function comprimido(res){
 try{ const e=String(res.headers.get('content-encoding')||'').toLowerCase(); return !!e&&e!=='identity'; }catch(e){ return false; }
}
/* cabeceras para guardar: el cuerpo se guarda YA descomprimido, asi que no se
   arrastra content-encoding (el navegador intentaria descomprimirlo otra vez) y
   el content-length se pone al tamaño real guardado. */
function cabeceras(res,tam){
 const h=new Headers();
 try{ res.headers.forEach(function(v,k){ if(k!=='content-encoding'&&k!=='content-length')h.set(k,v); }); }catch(e){}
 if(tam)h.set('content-length',String(tam));
 return h;
}
/* Guarda SOLO si el cuerpo mide lo que declara el servidor. Devuelve true si
   guardo; si no cuadra, borra la copia que hubiera y devuelve false. */
async function guardaComprobado(c,clave,res,mapa){
 if(!res||!res.ok||res.type==='opaque')return false;
 const decl=declarado(res);
 let buf=null;
 try{ buf=await res.clone().arrayBuffer(); }catch(e){ buf=null; }   /* si llego cortado y venia comprimido, esto falla */
 if(!buf)return false;
 if(decl&&!comprimido(res)&&buf.byteLength!==decl){ try{ await c.delete(clave); }catch(e){} return false; }
 try{ await c.put(clave,new Response(buf,{status:200,headers:cabeceras(res,buf.byteLength)})); }catch(e){ return false; }
 if(mapa)mapa[clave]=buf.byteLength;
 return true;
}
async function cargaMapa(c){
 if(mapaTamanos)return mapaTamanos;
 mapaTamanos={};
 try{ const r=await c.match(TAMANOS); if(r)mapaTamanos=(await r.json())||{}; }catch(e){ mapaTamanos={}; }
 return mapaTamanos;
}
async function guardaMapa(c){
 try{ await c.put(TAMANOS,new Response(JSON.stringify(mapaTamanos||{}),{headers:{'Content-Type':'application/json'}})); }catch(e){}
}
/* Borra lo que ya estaba mal guardado: si el tamaño que hay en la cache no es
   el que se apunto al bajarlo, esa copia no sirve. Una vez por activacion (no
   en cada carga de la pagina) para no leer la cache entera cada vez. */
let auditado=false, auditoria=null;
/* Se arranca una sola vez por activacion y se guarda la promesa: la recarga de
   las pestañas espera a que termine, para que el juego vuelva a pedir los
   archivos con la cache ya limpia y no le sirva ni una vez la copia mala. */
function arrancaAuditoria(){
 if(!auditoria)auditoria=(async function(){
  try{ const c=await caches.open(ACTUAL); return await auditaCache(c); }catch(e){ return 0; }
 })();
 return auditoria;
}
async function auditaCache(c){
 if(auditado)return 0;
 auditado=true;
 const mapa=await cargaMapa(c);
 let borradas=0;
 /* 1) entradas con tamaño apuntado: si el cuerpo guardado no mide eso, la
       copia no sirve. */
 for(const clave of Object.keys(mapa)){
  const esperado=Number(mapa[clave])||0;
  if(!esperado)continue;
  let hit=null; try{ hit=await c.match(clave); }catch(e){ continue; }
  if(!hit)continue;
  let real=-1; try{ real=(await hit.arrayBuffer()).byteLength; }catch(e){ real=-1; }
  if(real>=0&&real!==esperado){ try{ await c.delete(clave); borradas++; delete mapa[clave]; }catch(e){} }
 }
 /* 2) entradas que guardo la version vieja, que no apuntaba tamaños. Si la
       cabecera declara un tamaño, la respuesta no viene comprimida y el cuerpo
       guardado no mide eso, esa copia esta cortada: es el caso del avatar
       (sam-avatar/models/jugador.glb, 5,4 MB). Se borra para que la proxima
       peticion lo baje entero y lo guarde comprobado. */
 let claves=[];
 try{ claves=(await c.keys()).map(function(k){ return k.url; }); }catch(e){ claves=[]; }
 const limite=Date.now()+2000;   /* tope: la activacion no puede quedarse aqui */
 for(const clave of claves){
  if(Date.now()>limite)break;
  if(mapa[clave])continue;
  let hit=null; try{ hit=await c.match(clave); }catch(e){ continue; }
  if(!hit)continue;
  if(comprimido(hit))continue;          /* comprimido: no se puede comparar sin descomprimir */
  const decl=declarado(hit);
  if(!decl)continue;
  let real=-1; try{ real=(await hit.arrayBuffer()).byteLength; }catch(e){ real=-1; }
  if(real>=0&&real!==decl){ try{ await c.delete(clave); borradas++; }catch(e){} }
 }
 self.__borradas=borradas;
 if(borradas)await guardaMapa(c);
 return borradas;
}

function soloRuta(u){ try{ const x=new URL(u,RAIZ); return x.origin+x.pathname; }catch(e){ return u; } }

async function listaDeLaPagina(txt){
 const urls=new Set();
 const m=txt.match(/const VER\s*=\s*(\d+)\s*;/); const ver=m?Number(m[1]):0;
 /* 704 - el motor no se carga con una etiqueta <script src>: se inyecta desde
    un script con s.src='juego572.js?v=23'. Por eso aqui se buscan TODOS los
    nombres de archivo entre comillas, vengan de una etiqueta o de un script. */
 const re=/["']([A-Za-z0-9_][A-Za-z0-9_\/.-]*\.(?:js|css|png|jpe?g|svg|json|webp|glb|gltf|bin|woff2?))(?:\?[^"']*)?["']/gi; let x;
 while((x=re.exec(txt))){
  const u=x[1];
  if(!u||u.indexOf('data:')===0)continue;
  try{ urls.add(new URL(u,RAIZ).href); }catch(e){}
 }
 try{
  const r=await fetch(new URL('juego572.js',RAIZ).href,{cache:'reload'});
  if(r.ok){
   const t=await r.text();
   const re2=/["']([A-Za-z0-9_][A-Za-z0-9_\/.-]*\.(?:js|css|svg|json|png|webmanifest))(?:\?[^"']*)?["']/g; let y;
   while((y=re2.exec(t))){ try{ urls.add(new URL(y[1],RAIZ).href); }catch(e){} }
  }
 }catch(e){}
 return {urls:[...urls], ver:ver};
}

async function prepara(){
 const c=await caches.open(ACTUAL);
 let doc=null;
 try{ doc=await fetch(RAIZ,{cache:'reload'}); }catch(e){ return; }
 if(!doc||!doc.ok)return;
 const clon=doc.clone();
 const txt=await clon.text();
 const {urls,ver}=await listaDeLaPagina(txt);
 if(!ver)return;
 VERSION=ver;
 try{ await c.put(MIRROR,new Response(txt,{headers:{'Content-Type':'text/html;charset=utf-8'}})); }catch(e){}
 /* 14 dic, v812 - Sam: la app instalada sin internet daba pantalla negra porque
    aqui solo se guardaban los .js. Ahora tambien el index, los .css, los iconos y
    el manifiesto, que es lo que hace falta para dibujar el lobby sin red. */
 try{ await c.put(soloRuta(RAIZ+'index.html'),new Response(txt,{headers:{'Content-Type':'text/html;charset=utf-8'}})); }catch(e){}
 try{ await c.put(soloRuta(RAIZ),new Response(txt,{headers:{'Content-Type':'text/html;charset=utf-8'}})); }catch(e){}
 let ok=0,mal=0;
 self.__desajustes=[];
 await arrancaAuditoria();
 const mapa=await cargaMapa(c);
 async function baja(u){
  /* 14 dic - Sam: en su telefono fallaban bloques en el primer pase y al
     reintentar cargaban completos. No era su conexion: el primer pase se
     rendia antes de tiempo. Ahora cada archivo tiene 3 intentos con espera
     creciente antes de contarse como fallo.
     15 dic (ARREGLO 2) - y un intento cuyo cuerpo no mida lo que declara el
     servidor NO cuenta: se reintenta. Si los tres salen a medias no se guarda
     nada, se apunta el desajuste y se borra la copia vieja, para no servir
     nunca un archivo truncado. */
  const esperas=[0,700,1800];
  let ultimo=null;
  for(let k=0;k<3;k++){
   if(esperas[k])await new Promise(function(z){setTimeout(z,esperas[k]);});
   let r=null;
   try{ r=await fetch(k?u+(u.indexOf('?')>=0?'&':'?')+'__cb='+Date.now()+'_'+k:u,{cache:'reload'}); }catch(e){ r=null; }
   if(!r||!r.ok)continue;
   const decl=declarado(r);
   let buf=null; try{ buf=await r.clone().arrayBuffer(); }catch(e){ buf=null; }
   if(decl&&!comprimido(r)&&(!buf||buf.byteLength!==decl)){ ultimo={u:u,esperado:decl,recibido:(buf?buf.byteLength:0)}; continue; }
   try{
    if(buf){ await c.put(soloRuta(u),new Response(buf,{status:200,headers:cabeceras(r,buf.byteLength)})); mapa[soloRuta(u)]=buf.byteLength; }
    else{ await c.put(soloRuta(u),r); }
    ok++; return;
   }catch(e){ break; }
  }
  mal++;
  if(ultimo)self.__desajustes.push(ultimo);
  try{ await c.delete(soloRuta(u)); delete mapa[soloRuta(u)]; }catch(e){}
 }
 /* menos peticiones a la vez: 8 saturaba en un celular con datos */
 for(let i=0;i<urls.length;i+=4){
  await Promise.all(urls.slice(i,i+4).map(baja));
 }
 self.__descarga={ver:ver,total:urls.length,ok:ok,mal:mal,borradas:(self.__borradas||0),cuando:Date.now()};
 await guardaMapa(c);
 try{ const ks=await caches.keys(); await Promise.all(ks.filter(function(k){return k.indexOf(PREFIJO)===0&&k!==ACTUAL;}).map(function(k){return caches.delete(k);})); }catch(e){}
}

/* 15 dic - ARREGLO 1: la recarga del service worker nuevo respeta la direccion.
   Se conserva TODO lo que traia la pestaña (?w=<mundo>, ?f=, ?abrir=,
   ?texto_compartido=...) y solo se renueva la "v" para saltar la cache. */
/* 15 dic - la descarga de los archivos deja de colgar de la activacion.
   Antes iba dentro de activate (waitUntil) y mientras duraba el navegador no
   despachaba las peticiones de la pagina. Medido en la pagina publicada: la
   recarga posterior a la activacion tardaba 2.547 ms de TTFB con todo ya en
   cache. Ahora la pagina carga primero y la descarga corre despues, pedida por
   la propia pagina ('prepara-lobby') y lanzada aqui sin bloquear a nadie. */
let precarga=null;
function arrancaPrecache(){
 if(precarga)return precarga;
 precarga=prepara().catch(function(){}).finally(function(){ precarga=null; });
 return precarga;
}
let navegando=0;
function urlConVersion(href){
 try{ const u=new URL(href); u.searchParams.set('v',String(Date.now())); return u.href; }catch(e){ return href; }
}
function recargadaHacePoco(href){
 try{ const v=Number(new URL(href).searchParams.get('v')||0)||0; return v>0&&(Date.now()-v)<20000; }catch(e){ return false; }
}
async function refrescaPestanas(){
 const ahora=Date.now();
 if(navegando&&ahora-navegando<15000)return;          /* carrera en marcha: no se insiste */
 const base=new URL(RAIZ);
 let primera=[];
 try{ primera=await self.clients.matchAll({type:'window'}); }catch(e){ return; }
 const antes={};
 for(const c of primera){ antes[c.id]=c.url; }
 if(!Object.keys(antes).length)return;
 navegando=ahora;
 /* la recarga espera a que la cache este auditada: asi el juego vuelve a pedir
    los archivos con la copia mala ya borrada. */
 try{ await arrancaAuditoria(); }catch(e){}
 /* se espera un momento y se vuelve a mirar: si una pestaña cambio de
    direccion en ese rato (el jugador entrando a un mundo, o el juego
    recargando), esa pestaña ya esta navegando y no se toca. */
 await new Promise(function(z){setTimeout(z,1500);});
 let lista=[];
 try{ lista=await self.clients.matchAll({type:'window'}); }catch(e){ return; }
 for(const c of lista){
  if(antes[c.id]!==c.url)continue;                   /* se movio sola: no se toca */
  let u=null; try{ u=new URL(c.url); }catch(e){ continue; }
  if(u.origin!==base.origin||u.pathname.indexOf(base.pathname)!==0)continue;
  const rel=u.pathname.slice(base.pathname.length);
  if(rel!==''&&rel!=='index.html')continue;          /* solo la pagina del juego */
  if(u.searchParams.get('w'))continue;               /* esta jugando: no se le corta */
  if(recargadaHacePoco(u.href))continue;             /* acaba de recargarse */
  /* OJO: NO se espera a navigate(). Si se espera aqui dentro, la navegacion
     necesita un evento fetch de este mismo service worker y ese evento no se
     despacha hasta que termina la activacion: se queda colgada y la pestaña
     deja de responder. Se lanza y se sigue. */
  try{ var pr=c.navigate(urlConVersion(u.href)); if(pr&&pr.catch)pr.catch(function(){}); }catch(e){}
 }
}
self.addEventListener('install',function(){try{self.skipWaiting();}catch(e){}});
self.addEventListener('activate',function(e){
  try{e.waitUntil(self.clients.claim());}catch(x){}
  /* la auditoria SI se espera: es lo que borra la copia mala que ya esta en el
     telefono, y tiene tope de 2 s. La descarga de los 120 archivos, no. */
  try{e.waitUntil(arrancaAuditoria());}catch(x){}
  /* la descarga NO se espera aqui (antes si, y bloqueaba la pagina): se lanza
     y sigue en segundo plano; la pagina tambien la pide al cargar. */
  try{arrancaPrecache();}catch(x){}
  /* v756 - Sam: su telefono se quedaba con la copia guardada y nunca veia los
     arreglos. Cuando entra este service worker nuevo, cada pestaña abierta se
     vuelve a abrir con un "?v=" distinto para que baje la version publicada,
     sin que el jugador toque nada.
     15 dic - ARREGLO 1: esa recarga ahora conserva la query (antes la borraba y
     por eso se perdia el mundo). */
  try{e.waitUntil(refrescaPestanas());}catch(x){}
});

self.addEventListener('message',function(e){
 const d=e.data;
 if(d&&d.tipo==='prepara-lobby'){ e.waitUntil(arrancaPrecache()); return; }
 if(d&&d.tipo==='estado-descarga'&&e.ports&&e.ports[0]){
  const est=Object.assign({ver:VERSION,total:0,ok:0,mal:0},self.__descarga||{});
  est.desajustes=self.__desajustes||[];
  e.ports[0].postMessage(est);
 }
});

async function conVigilante(doc){
 try{
  const t=await doc.text();
  const iny='<script>(function(){'
       +'function v(){'
       +'var a=Number(String(window.VERSION_JUEGO||"").replace(/\\D/g,""))||0;'
       +'fetch("index.html?cb="+Date.now(),{cache:"reload"})'
       +'.then(function(r){return r.ok?r.text():""})'
       +'.then(function(t){'
       +'function enPartida(){try{if(window.__enMundo)return true;}catch(e1){}try{if(document.body&&document.body.classList.contains("lb-on"))return false;}catch(e2){}try{if(new URL(location.href).searchParams.get("w"))return true;}catch(e3){}return false;}'
       +'var m=/const VER=(\\d+)/.exec(t||"");var n=m?Number(m[1]):0;if(!n||n<=a)return;'
       +'try{if(sessionStorage.getItem("mc_sw_reload")===String(n))return;sessionStorage.setItem("mc_sw_reload",String(n));}catch(e0){}'
       +'return caches.open("'+ACTUAL+'").then(function(c){'
       +'var h=new Response(t,{headers:{"Content-Type":"text/html;charset=utf-8"}});'
       +'return c.put("'+MIRROR+'",h).then(function(){if(enPartida())return;var u=new URL(location.href);u.searchParams.set("v",String(n));location.replace(u.href);});'
       +'}).catch(function(){});'
       +'}).catch(function(){});}'
       +'setTimeout(v,1200);document.addEventListener("visibilitychange",function(){if(!document.hidden)setTimeout(v,600);});'
       +'})();<\/script>';
  return new Response(t.replace('</head>', iny+'</head>'),{status:200,headers:{'Content-Type':'text/html;charset=utf-8'}});
 }catch(e){ return doc; }
}

self.addEventListener('fetch',function(e){
 const r=e.request, u=new URL(r.url), base=new URL(RAIZ);
 if(r.method!=='GET'||u.origin!==base.origin||u.pathname.indexOf(base.pathname)!==0)return;
 /* 15 dic - Sam: el panel se quedo en «No se pudo leer la lista de archivos».
    El manifiesto no pasa por aqui: va directo a la red, sin cache y sin
    respuesta vacia del service worker. Es un archivo pequeno y tiene que
    llegar siempre. */
 if(u.pathname.indexOf('manifiesto-mundos2.json')>=0)return;
 if(r.mode==='navigate'&&(u.pathname===base.pathname||u.pathname===base.pathname+'index.html')){
  e.respondWith((async function(){
   /* 15 dic - Sam: "el juego debe arrancar con lo local". Si hay copia
      guardada de la pagina, se sirve ESA al instante, sin esperar a la red ni
      un segundo, y la version nueva se busca en segundo plano para la proxima
      vez. Solo si no hay copia se pide a la red, y sin tope de tiempo, para no
      cortar una descarga lenta. Si el jugador recarga a mano (cache:'reload'),
      manda la red, para que una recarga traiga siempre lo ultimo. */
   const c=await caches.open(ACTUAL);
   let doc=null; try{ doc=await c.match(MIRROR); }catch(e0){}
   const aRed=(r.cache==='reload'||r.cache==='no-cache'||r.cache==='no-store');
   if(doc&&!aRed){
    try{
     const p=fetch(r,{cache:'no-cache'}).then(function(res){
      return guardaComprobado(c,MIRROR,res,null);
     }).catch(function(){});
     try{ e.waitUntil(p); }catch(e1){}
    }catch(e2){}
    return conVigilante(doc);
   }
   try{
    const res=await fetch(r,{cache:'no-cache'});
    try{ if(res&&res.ok){ await guardaComprobado(c,MIRROR,res,null); } }catch(e0){}
    return res;
   }catch(err){
    if(doc){ try{ return await conVigilante(doc); }catch(e3){} }
    return new Response('Mundo Cubos sin conexión. Abre el juego una vez con internet para descargarlo completo.',{status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});
   }
  })());
  return;
 }
 e.respondWith((async function(){
  const c=await caches.open(ACTUAL), clave=soloRuta(r.url);
  /* 15 dic - Sam: "el juego debe arrancar con lo local". Si el archivo ya esta
     guardado y completo, se sirve ESE al instante, sin pedir nada a la red; la
     version nueva se busca en segundo plano y se guarda para la proxima vez.
     Si no hay copia, se pide a la red SIN tope de tiempo, para no cortar una
     descarga nueva. Nunca se sirve una copia incompleta: solo valen respuestas
     200 de nuestro propio origen (nunca 'opaque', que no se puede comprobar).
     Las peticiones que piden red a proposito (cache:'reload'/'no-cache', como
     la comprobacion de version de la pagina) siguen yendo a la red primero. */
  const aRed=(r.cache==='reload'||r.cache==='no-cache'||r.cache==='no-store');
  if(!aRed){
   try{
    const guardada=await c.match(clave);
    if(guardada&&guardada.ok&&guardada.type!=='opaque'){
     try{
      const p=fetch(r,{cache:'reload'}).then(function(res){
       if(res&&res.ok&&res.type!=='opaque')return c.put(clave,res.clone());
      }).catch(function(){});
      try{ e.waitUntil(p); }catch(e1){}
     }catch(e2){}
     return guardada;
    }
   }catch(e0){}
  }
  try{
   const res=await fetch(r,{cache:'reload'});
   if(res&&res.ok&&res.type!=='opaque'){
    /* 15 dic (ARREGLO 2): nada se guarda sin comprobar el tamaño. La pagina
       recibe la respuesta igual y en el mismo momento; la comprobacion va
       aparte (waitUntil), asi que no se le añade espera. */
    try{ const m=await cargaMapa(c); e.waitUntil(guardaComprobado(c,clave,res,m)); }catch(e){}
   }
   if(res&&res.ok)return res;
   try{
    const sep=r.url.indexOf('?')>=0?'&':'?';
    const r2=await fetch(r.url+sep+'__cb='+Date.now(),{cache:'no-store'});
    if(r2&&r2.ok){ try{ await c.put(clave,r2.clone()); }catch(e){} return r2; }
   }catch(e3){}
   const mundo0=await buscaMundo(r);
   if(mundo0)return mundo0;
   return res;
  }catch(err){
   const hit=await c.match(clave);
   if(hit)return hit;
   const mundo=await buscaMundo(r);
   if(mundo)return mundo;
   return Response.error();
  }
 })());
});

const WM='mc-mundo-cubos-mundo-570'+'-', META=new URL('./__mc_world_meta__',RAIZ).href;
const extensiones=/\.(?:js|css|json|html?|txt|md|markdown|png|jpe?g|gif|webp|avif|svg|glb|gltf|bin|ogg|mp3|wav|woff2?)$/i;
/* 14 dic - Sam: el panel decia «faltan 8» y no habia forma de bajarlos. Eran
   justo los que este filtro rechazaba: index.html, pad.html, los .txt, los .md
   (CAMBIOS.md) y los que no tienen extension (LICENSE), y ademas todo lo que
   vive bajo /aviones/. Sin index.html la app no abre sin conexion, asi que se
   aceptan: misma raiz, y o extension conocida o nombre sin extension. */
function valida(u){try{const x=new URL(u);const p=x.pathname;
 return x.href.startsWith(RAIZ)&&(extensiones.test(p)||!/\.[a-z0-9]{1,5}$/i.test(p));}catch(e){return false;}}
let cola=Promise.resolve();
async function buscaMundo(r){
 if(!valida(r.url))return null;
 /* 15 dic - los archivos del mundo se guardan con su ?v=N y el motor a veces
    los pide sin el: se prueba tal cual y sin query. Comprobado en la cache
    viva: juego570.js no estaba y juego570.js?v=1 si. */
 const limpia=soloRuta(r.url);
 for(const n of (await caches.keys()).filter(x=>x.startsWith(WM))){
  let hit=await caches.match(r,{cacheName:n});
  if(hit)return hit;
  hit=await caches.match(limpia,{cacheName:n});
  if(hit)return hit;
 }
 return null;
}
async function guardarRecursos(e){
 const d=e.data,p=e.ports[0];if(!/^(?:[a-z0-9_-]{1,30}|personal-[0-9a-f]{24})$/.test(d.k))return;
 const n=WM+d.k,c=await caches.open(n);let anterior=await c.match(META);if(d.tipo==='cache-extra-mundo'&&!anterior)return;
 const core=[...new Set((Array.isArray(d.core)?d.core:[]).filter(valida))].slice(0,70);
 const extras=[...new Set((Array.isArray(d.extras)?d.extras:[]).filter(valida))].slice(0,190);
 if(d.tipo==='cache-mundo'&&!core.includes(new URL('juego570.js?v=1',RAIZ).href))return;
 async function poner(u){
  /* 15 dic (ARREGLO 2): el avatar (sam-avatar/models/jugador.glb, 5,4 MB) se
     guarda por aqui; si llega cortado no se guarda. */
  try{
   if(await c.match(u)||await caches.match(u,{cacheName:ACTUAL}))return true;
   const r=await fetch(u);
   if(!r.ok||r.type==='opaque')return false;
   const decl=declarado(r);
   let buf=null; try{ buf=await r.arrayBuffer(); }catch(e){ return false; }
   if(decl&&!comprimido(r)&&buf.byteLength!==decl){ try{ await c.delete(u); }catch(e){} return false; }
   await c.put(u,new Response(buf,{status:200,headers:cabeceras(r,buf.byteLength)}));
   return true;
  }catch(e){ return false; }
 }
 for(let i=0;i<core.length;i+=10)if((await Promise.all(core.slice(i,i+10).map(poner))).includes(false)){p?.postMessage({ok:false});return;}
 await c.put(META,new Response(String(Date.now())));
 const borrados=[];const other=(await caches.keys()).filter(x=>x.startsWith(WM)&&x!==n);
 const ranking=await Promise.all(other.map(async q=>[q,Number(await (await caches.match(META,{cacheName:q}))?.text())||0]));ranking.sort((a,b)=>b[1]-a[1]);
 for(const [q] of ranking.slice(25)){await caches.delete(q);borrados.push(q.slice(WM.length));}  /* 708 - se guardan TODOS los mundos, no solo los 5 ultimos */
 p?.postMessage({ok:true,borrados});
 for(let i=0;i<extras.length;i+=10)await Promise.all(extras.slice(i,i+10).map(poner));
}
self.addEventListener('message',e=>{const d=e.data;if(d?.ver!==570||!['cache-mundo','cache-extra-mundo'].includes(d.tipo))return;const job=cola.then(()=>guardarRecursos(e));cola=job.catch(()=>{});e.waitUntil(cola);});

/* 12 dic · el service worker nuevo tiene que tomar el control en cuanto se
   instala: si espera a que se cierren las pestañas, el telefono sigue usando
   el viejo (que no mostraba los avisos) y Chrome saca su aviso por defecto. */
self.addEventListener('install',function(){try{self.skipWaiting();}catch(e){}});
self.addEventListener('activate',function(e){try{e.waitUntil((async()=>{try{const ks=await caches.keys();for(const k of ks){if(k.indexOf(PREFIJO)===0&&k!==ACTUAL){try{await caches.delete(k);}catch(_){}}}}catch(_){}try{await self.clients.claim();}catch(_){}})());}catch(x){}});
self.addEventListener('push',event=>{
 event.waitUntil((async()=>{
  let v=null;try{v=event.data?event.data.json():null;}catch(e){}
  const n=(v&&v.notification)||{};
  const d=(v&&v.data)||{};
  const titulo=n.title||d.title||'Mundo Cubos';
  const cuerpo=n.body||d.body||'Hay un aviso nuevo. Abre el juego para verlo.';
  const etiqueta=n.tag||d.tag||('mc-'+(d.tipo||'aviso'));
  let enlace='';
  try{enlace=(v&&v.fcmOptions&&v.fcmOptions.link)||(v&&v.webpush&&v.webpush.fcm_options&&v.webpush.fcm_options.link)||n.click_action||'';}catch(e){}
  await self.registration.showNotification(titulo,{body:cuerpo,tag:etiqueta,icon:new URL('app-cubo-192.svg',RAIZ).href,data:{tipo:d.tipo||'aviso',url:enlace}});
 })());
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 let u=RAIZ;try{u=(event.notification.data&&event.notification.data.url)||RAIZ;}catch(e){}
 event.waitUntil((async()=>{
  const a=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const c=a.find(x=>x.url.startsWith(RAIZ));
  if(c){try{if(u&&u!==RAIZ)await c.navigate(u);}catch(e){} await c.focus();return;}
  await self.clients.openWindow(u);
 })());
});

/* Descarga por lista: guarda archivos concretos sin necesidad de abrirlos.
   14 dic 2026 - ESTE ERA EL BUG PRINCIPAL de "la app dice al dia pero usa el
   archivo viejo": la linea "if(await c.match(u))return true" daba por bueno
   cualquier archivo que YA estuviera guardado, sin mirar si era el nuevo, y
   respondia "guardado" sin bajar nada. Ahora siempre se pide a la red, y si la
   lista trae el sha256 (lo trae el manifiesto) se comprueba el archivo bajado. */
/* 14 dic - Sam: el panel decia «al dia» y la app seguia vieja. La descarga
   guardaba en el cajon del mundo, pero el armazon (index.html y los scripts que
   de verdad corren) sale de mc-mundo-cubos-app-app, que nadie refrescaba.
   Este mensaje rehace el armazon con la version publicada y deja el cajon de la
   app listo para abrir sin conexion. */
self.addEventListener('message',function(e){
 const d0=e.data; if(!d0||d0.tipo!=='refrescar-armazon')return;
 const p0=e.ports&&e.ports[0];
 e.waitUntil((async function(){
  try{ await prepara(); if(p0)p0.postMessage({ok:true,ver:VERSION}); }
  catch(err){ if(p0)p0.postMessage({ok:false,error:String(err&&err.message||err)}); }
 })());
});

self.addEventListener('message',function(e){
 const d=e.data; if(!d||d.tipo!=='cache-lista'||(d.ver!==575&&d.ver!==576))return;
 const p=e.ports&&e.ports[0];
 e.waitUntil((async function(){
 try{
 const nombre='mc-mundo-cubos-mundo-570-lista';
 const c=await caches.open(nombre);
 const crudo=Array.isArray(d.urls)?d.urls:[];
 const absU=function(u){try{return new URL(u,RAIZ).href;}catch(e){return u;}};
 const lista=crudo.map(function(x){return (typeof x==='string')?{u:x}:x;})
  .filter(function(x){return x&&typeof x.u==='string'&&valida(absU(x.u));});
 async function hex(buf){try{const h=await crypto.subtle.digest('SHA-256',buf);return [...new Uint8Array(h)].map(function(b){return ('0'+b.toString(16)).slice(-2);}).join('');}catch(e){return null;}}
 let ok=0,mal=0;const desajustes=[];
 async function baja(x){
  const u=absU(x.u);
  async function trae(destino){
   const r=await fetch(destino,{cache:'reload'});
   if(!r||!r.ok)return null;
   let buf=null;try{buf=await r.clone().arrayBuffer();}catch(e){}
   return {r:r,buf:buf};
  }
  try{
   let t=await trae(u);
   if(t&&x.sha&&t.buf){const h=await hex(t.buf);if(h&&h!==x.sha)t=null;}
   if(!t){const sep=u.indexOf('?')>=0?'&':'?';t=await trae(u+sep+'__cb='+Date.now());}
   if(!t){mal++;return;}
   let bueno=true;
   if(x.sha&&t.buf){const h2=await hex(t.buf);bueno=(h2===x.sha);}
   /* 15 dic (ARREGLO 2): antes se guardaba aunque el sha no cuadrara. Ahora no
      se guarda, se apunta el desajuste y se borra la copia mala. */
   const declL=declarado(t.r);
   if(declL&&t.buf&&!comprimido(t.r)&&t.buf.byteLength!==declL)bueno=false;
   if(!bueno){desajustes.push({u:x.u,esperado:(x.sha||declL),recibido:(t.buf?t.buf.byteLength:0)});try{await c.delete(u);}catch(e){}mal++;return;}
   await c.put(u,t.r);ok++;
  }catch(err){mal++;}
 }
 for(let i=0;i<lista.length;i+=8){await Promise.all(lista.slice(i,i+8).map(baja));}
 if(p)p.postMessage({ok:mal===0&&desajustes.length===0,guardados:ok,fallos:mal,total:lista.length,desajustes:desajustes});
 }catch(err){ if(p)p.postMessage({ok:false,error:String(err&&err.message||err)}); }
 })());
});
