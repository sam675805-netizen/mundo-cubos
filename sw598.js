/* Abre el selector sin red después de guardar el lobby completo. No descarga otros mundos. */
const VERSION=575, RAIZ=self.registration.scope, PREFIJO='mc-mundo-cubos-lobby-', ACTUAL=PREFIJO+VERSION, MIRROR=new URL('./__mc_lobby_cache__',RAIZ).href;
const INICIO=[
 'manifest567.json','app-cubo-192.svg','app-cubo-512.svg','lista-mundos.js?v=3','inicio-directo.js?v=7','portadas.js?v=5',
 'hud.css?v=6','lobby.css?v=30','aviso-franja.js?v=1','thumbs.js?v=101','mundos.js?v=27','barras.js?v=6','pelicula.js?v=1','pueblo-cine.js?v=19',
 'personaje-lobby.js?v=2','misiones.js?v=6','mundos-offline570.js?v=1','lobby572.js?v=1','pad-final.js?v=64',
 'mochila.js?v=2','golpe-cerca.js?v=1','parche-picar.js?v=1','piedra-bots.js?v=1','chat-instinct.js?v=40','emotes-panel.js?v=8',
 'personaje-mundo.js?v=4','vitrina-3d.js?v=1','monturas.js?v=6','mapa.js?v=9','modo-creativo.js?v=1','fps-contador.js?v=1','precarga572.js?v=1','sello-personal.js?v=1','push572.js?v=1','respaldo573.js?v=1'
].map(x=>new URL(x,RAIZ).href);
const SHELL=new Set(INICIO);
let tarea=null;
async function prepara(){
 const c=await caches.open(ACTUAL);if(await c.match(MIRROR))return;
 const doc=await fetch(RAIZ,{cache:'reload'});if(!doc.ok||!(await doc.clone().text()).includes('const VER='+VERSION+';'))return;
 await c.addAll(INICIO.map(u=>new Request(u,{cache:'reload'})));
 await c.put(MIRROR,doc);
 const ll=await caches.keys();await Promise.all(ll.filter(k=>k.startsWith(PREFIJO)&&k!==ACTUAL).map(k=>caches.delete(k)));
}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data?.tipo!=='prepara-lobby'||e.data.ver!==VERSION)return;
 if(!tarea)tarea=prepara().catch(()=>{}).finally(()=>{tarea=null;});e.waitUntil(tarea);});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url), base=new URL(RAIZ);
 if(r.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
 if(r.mode==='navigate'&&(u.pathname===base.pathname||u.pathname===base.pathname+'index.html')){
 e.respondWith(fetch(r,{cache:'no-cache'}).catch(async()=>{
 const doc=await (await caches.open(ACTUAL)).match(MIRROR);if(doc)return doc;
 return new Response(' Mundo Cubos sin conexión Conéctate una vez y abre Mundo Cubos para preparar el lobby sin internet. ',{status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});
 }));return;
 }
 e.respondWith(fetch(r).catch(async()=>await caches.match(r,{cacheName:ACTUAL})||await buscaMundo(r)||Response.error()));
});

const WM='mc-mundo-cubos-mundo-570'+'-', META=new URL('./__mc_world_meta__',RAIZ).href;
const extensiones=/\.(?:js|css|json|png|jpe?g|gif|webp|avif|svg|glb|gltf|bin|ogg|mp3|wav|woff2?)$/i;
function valida(u){try{const x=new URL(u);return x.href.startsWith(RAIZ)&&extensiones.test(x.pathname)&&!x.pathname.includes('/aviones/');}catch(e){return false;}}
let cola=Promise.resolve();
async function buscaMundo(r){if(!valida(r.url))return null;for(const n of (await caches.keys()).filter(x=>x.startsWith(WM))){const hit=await caches.match(r,{cacheName:n});if(hit)return hit;}return null;}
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
 for(const [q] of ranking.slice(5)){await caches.delete(q);borrados.push(q.slice(WM.length));}
 p?.postMessage({ok:true,borrados});
 for(let i=0;i<extras.length;i+=10)await Promise.all(extras.slice(i,i+10).map(poner));
}
self.addEventListener('message',e=>{const d=e.data;if(d?.ver!==570||!['cache-mundo','cache-extra-mundo'].includes(d.tipo))return;const job=cola.then(()=>guardarRecursos(e));cola=job.catch(()=>{});e.waitUntil(cola);});

/* 12 dic · el service worker nuevo tiene que tomar el control en cuanto se
   instala: si espera a que se cierren las pestañas, el telefono sigue usando
   el viejo (que no mostraba los avisos) y Chrome saca su aviso por defecto. */
self.addEventListener('install',function(){try{self.skipWaiting();}catch(e){}});
self.addEventListener('activate',function(e){try{e.waitUntil(self.clients.claim());}catch(x){}});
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
/* 13 dic - Sam: con la app abierta en segundo plano el toque no hacia nada
   visible. Ahora, si hay ventana del juego, se NAVEGA a la direccion del aviso
   y se enfoca la ventana nueva; si eso falla se enfoca la existente; y si aun
   asi no hay forma, se abre una ventana nueva. La direccion se resuelve
   absoluta contra la raiz del juego. */
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 let u=RAIZ;try{u=(event.notification.data&&event.notification.data.url)||RAIZ;}catch(e){}
 event.waitUntil((async()=>{
  let url=RAIZ;try{url=new URL(u,RAIZ).href;}catch(e){url=RAIZ;}
  const abrir=async()=>{try{await self.clients.openWindow(url);return true;}catch(e){}try{await self.clients.openWindow(RAIZ);return true;}catch(e){}return false;};
  let a=[];try{a=await self.clients.matchAll({type:'window',includeUncontrolled:true});}catch(e){}
  const c=a.find(x=>x.url&&x.url.startsWith(RAIZ));
  if(c){
   let hecho=false;
   try{const w=await c.navigate(url);if(w){await w.focus();hecho=true;}}catch(e){}
   if(!hecho){try{await c.focus();hecho=true;}catch(e){}}
   if(hecho)return;
  }
  await abrir();
 })());
});

/* Descarga por lista: guarda archivos concretos de un mundo sin necesidad de abrirlo. */
self.addEventListener('message',function(e){
 const d=e.data; if(!d||d.tipo!=='cache-lista'||d.ver!==575)return;
 const p=e.ports&&e.ports[0];
 e.waitUntil((async function(){
 try{
 const nombre='mc-mundo-cubos-mundo-570-lista';
 const c=await caches.open(nombre);
 const lista=(Array.isArray(d.urls)?d.urls:[]).filter(function(u){return typeof u==='string'&&valida(u);});
 let ok=0,mal=0;
 for(let i=0;i<lista.length;i+=8){
 const lote=lista.slice(i,i+8);
 const r=await Promise.all(lote.map(async function(u){
 try{ if(await c.match(u))return true;
 const res=await fetch(u,{cache:'no-cache'});
 if(!res.ok)return false;
 await c.put(u,res.clone());return true;
 }catch(err){return false;}
 }));
 r.forEach(function(x){x?ok++:mal++;});
 }
 if(p)p.postMessage({ok:mal===0,guardados:ok,fallos:mal,total:lista.length});
 }catch(err){ if(p)p.postMessage({ok:false,error:String(err&&err.message||err)}); }
 })());
});
