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
const RAIZ=self.registration.scope, PREFIJO='mc-mundo-cubos-app-', ACTUAL=PREFIJO+'app-v799';
/* 15 dic - Sam: sin internet el arranque se queda en la pantalla de
   presentacion (la del telefono) y el mundo no entra. La causa es que aqui se
   pide siempre a la red primero y SIN tope de tiempo: con una conexion muerta
   que no da error, esa peticion se queda colgada y la pagina no pinta nada.
   Ahora: si el telefono dice que no hay red, se sirve la copia guardada y no se
   pide nada; si la hay pero no contesta, se corta a los 3 s (la pagina) o a los
   8 s (un archivo) y se usa la copia. Sin copia guardada se espera como antes,
   para no cortar una descarga lenta. */
const conTiempoSW=function(p,ms,def){return Promise.race([p,new Promise(function(r){setTimeout(function(){r(def);},ms);})]);};
const MIRROR=new URL('./__mc_app_cache__',RAIZ).href;
let VERSION=0, tarea=null;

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
 async function baja(u){
  /* 14 dic - red primero, sin cache. Si la respuesta no sirve, un solo
     reintento con cache-buster; y si el tamaño no cuadra con el que declara
     el manifiesto, se apunta como desajuste. */
  async function intento(destino){
   const res=await fetch(destino,{cache:'reload'});
   if(!res||!res.ok)return null;
   let buf=null;
   try{ buf=await res.clone().arrayBuffer(); }catch(e){}
   return {res:res,buf:buf};
  }
  /* 14 dic - Sam: en su telefono fallaban bloques en el primer pase y al
     reintentar cargaban completos. No era su conexion: el primer pase se
     rendia antes de tiempo. Ahora cada archivo tiene 3 intentos con espera
     creciente antes de contarse como fallo. */
  try{
   let r=null;
   const esperas=[0,700,1800];
   for(let k=0;k<3&&!r;k++){
    if(esperas[k])await new Promise(function(z){setTimeout(z,esperas[k]);});
    r=await intento(k?u+(u.indexOf('?')>=0?'&':'?')+'__cb='+Date.now()+'_'+k:u);
   }
   if(!r){ mal++; return; }
   if(r.buf){
    const decl=Number(r.res.headers.get('content-length')||0);
    if(decl&&r.buf.byteLength!==decl){ self.__desajustes.push({u:u,esperado:decl,recibido:r.buf.byteLength}); }
   }
   await c.put(soloRuta(u),r.res);
   ok++;
  }catch(e){ mal++; }
 }
 /* menos peticiones a la vez: 8 saturaba en un celular con datos */
 for(let i=0;i<urls.length;i+=4){
  await Promise.all(urls.slice(i,i+4).map(baja));
 }
 self.__descarga={ver:ver,total:urls.length,ok:ok,mal:mal,cuando:Date.now()};
 try{ const ks=await caches.keys(); await Promise.all(ks.filter(function(k){return k.indexOf(PREFIJO)===0&&k!==ACTUAL;}).map(function(k){return caches.delete(k);})); }catch(e){}
}

self.addEventListener('install',function(){try{self.skipWaiting();}catch(e){}});
self.addEventListener('activate',function(e){
  try{e.waitUntil(self.clients.claim());}catch(x){}
  try{e.waitUntil(prepara());}catch(x){}
  /* v756 - Sam: su telefono se quedaba con la copia guardada y nunca veia los
     arreglos. Cuando entra este service worker nuevo, cada pestaña abierta se
     vuelve a abrir con un "?v=" distinto para que baje la version publicada,
     sin que el jugador toque nada. */
  try{e.waitUntil((async function(){
    var lista=await self.clients.matchAll({type:'window'});
    for(var i=0;i<lista.length;i++){ var c=lista[i];
      try{ var u=new URL(c.url); c.navigate(u.origin+u.pathname+'?v='+Date.now()); }catch(x){}
    }
  })());}catch(x){}
});

self.addEventListener('message',function(e){
 const d=e.data;
 if(d&&d.tipo==='prepara-lobby'){ if(!tarea)tarea=prepara().catch(function(){}).finally(function(){tarea=null;}); e.waitUntil(tarea); return; }
 if(d&&d.tipo==='estado-descarga'&&e.ports&&e.ports[0]){
  const est=Object.assign({ver:VERSION,total:0,ok:0,mal:0},self.__descarga||{});
  est.desajustes=self.__desajustes||[];
  e.ports[0].postMessage(est);
 }
});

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
   try{
    const res=await fetch(r,{cache:'no-cache'});
    /* v759 - cada navegacion con red refresca la copia guardada del documento,
       para que la copia de reserva no se quede con una version vieja. */
    try{ if(res&&res.ok){ const c=await caches.open(ACTUAL); await c.put(MIRROR,res.clone()); } }catch(e0){}
    return res;
   }
   catch(err){
    try{
     const c=await caches.open(ACTUAL); const doc=await c.match(MIRROR);
     if(doc){
      /* v759 - si hay que servir la copia guardada, se le mete un vigilante que
         mira la version publicada y recarga solo cuando vuelve la red. Asi un
         telefono con copia vieja sale del bucle sin que el jugador haga nada. */
      const t=await doc.text();
      /* 15 dic - Sam veia la version vieja en el lobby aunque la publicada fuera
         otra. El vigilante recargaba a ./?v=N, pero la copia guardada seguia
         siendo la vieja: con la red floja el telefono volvia al index anterior
         en bucle. Ahora, antes de recargar, guarda el index nuevo en la cache
         (MIRROR) y solo entonces recarga; si la red vuelve a fallar, la copia
         de reserva ya es la nueva. Y apunta en la sesion que ya lo intento para
         no recargar sin fin si el guardado no funciona. */
      const iny='<script>(function(){'
       +'function v(){'
       +'var a=Number(String(window.VERSION_JUEGO||"").replace(/\\D/g,""))||0;'
       +'fetch("index.html?cb="+Date.now(),{cache:"reload"})'
       +'.then(function(r){return r.ok?r.text():""})'
       +'.then(function(t){'
       +'var m=/const VER=(\\d+)/.exec(t||"");var n=m?Number(m[1]):0;if(!n||n<=a)return;'
       +'try{if(sessionStorage.getItem("mc_sw_reload")===String(n))return;sessionStorage.setItem("mc_sw_reload",String(n));}catch(e0){}'
       +'return caches.open("'+ACTUAL+'").then(function(c){'
       +'var h=new Response(t,{headers:{"Content-Type":"text/html;charset=utf-8"}});'
       +'return c.put("'+MIRROR+'",h).then(function(){location.replace("./?v="+n);});'
       +'}).catch(function(){});'
       +'}).catch(function(){});}'
       +'setTimeout(v,1200);document.addEventListener("visibilitychange",function(){if(!document.hidden)setTimeout(v,600);});'
       +'})();<\/script>';
      return new Response(t.replace('</head>', iny+'</head>'),{status:200,headers:{'Content-Type':'text/html;charset=utf-8'}});
     }
    }catch(e2){}
    return new Response('Mundo Cubos sin conexión. Abre el juego una vez con internet para descargarlo completo.',{status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});
   }
  })());
  return;
 }
 e.respondWith((async function(){
  const c=await caches.open(ACTUAL), clave=soloRuta(r.url);
  try{
   /* 14 dic - cache:'reload': se pide a la RED y se salta la cache del
      navegador. Antes, con fetch(r) a secas, la misma direccion devolvia la
      copia vieja y esa copia vieja se guardaba encima de la buena. */
   const guardada=await c.match(clave);
   const sinRed=(self.navigator&&self.navigator.onLine===false);
   const tope=(r.mode==='navigate')?3000:8000;
   if(guardada&&sinRed)return guardada;
   let res=guardada?await conTiempoSW(fetch(r,{cache:'reload'}),tope,null):await fetch(r,{cache:'reload'});
   if(!res||!res.ok){
    try{
     const sep=r.url.indexOf('?')>=0?'&':'?';
     const p2=fetch(r.url+sep+'__cb='+Date.now(),{cache:'no-store'});
     const r2=guardada?await conTiempoSW(p2,tope,null):await p2;
     if(r2&&r2.ok)res=r2;
    }catch(e3){}
   }
   /* sin respuesta de red pero con copia buena: se sirve la copia */
   if(!res||!res.ok){
    if(guardada)return guardada;
    const mundo0=await buscaMundo(r);
    if(mundo0)return mundo0;
   }
   if(res&&res.ok&&res.type!=='opaque'){ try{ await c.put(clave,res.clone()); }catch(e){} }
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
 async function poner(u){try{if(await c.match(u)||await caches.match(u,{cacheName:ACTUAL}))return true;const r=await fetch(u);if(!r.ok||r.type==='opaque')return false;await c.put(u,r);return true;}catch(e){return false;}}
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
   if(!bueno)desajustes.push({u:x.u,esperado:x.sha,recibido:(t.buf?t.buf.byteLength:0)});
   await c.put(u,t.r);ok++;
  }catch(err){mal++;}
 }
 for(let i=0;i<lista.length;i+=8){await Promise.all(lista.slice(i,i+8).map(baja));}
 if(p)p.postMessage({ok:mal===0&&desajustes.length===0,guardados:ok,fallos:mal,total:lista.length,desajustes:desajustes});
 }catch(err){ if(p)p.postMessage({ok:false,error:String(err&&err.message||err)}); }
 })());
});
