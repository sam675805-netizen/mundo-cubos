/* Abre el selector sin red después de guardar el lobby completo. No descarga otros mundos. */
const VERSION=567, RAIZ=self.registration.scope, PREFIJO='mc-mundo-cubos-lobby-', ACTUAL=PREFIJO+VERSION, MIRROR=new URL('./__mc_lobby_cache__',RAIZ).href;
const INICIO=[
 'manifest567.json','app-cubo-192.svg','app-cubo-512.svg','lista-mundos.js?v=3','inicio-directo.js?v=7','portadas.js?v=5',
 'hud.css?v=6','lobby.css?v=30','aviso-franja.js?v=1','thumbs.js?v=101','mundos.js?v=27','barras.js?v=6','pelicula.js?v=1','pueblo-cine.js?v=19',
 'personaje-lobby.js?v=2','misiones.js?v=6','lobby567.js?v=1','pad-final.js?v=64',
 'mochila.js?v=2','golpe-cerca.js?v=1','parche-picar.js?v=1','piedra-bots.js?v=1','chat-instinct.js?v=40','emotes-panel.js?v=8',
 'personaje-mundo.js?v=4','vitrina-3d.js?v=1','monturas.js?v=6','mapa.js?v=9','modo-creativo.js?v=1','fps-contador.js?v=1','precarga567.js?v=1','sello-personal.js?v=1'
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
   return new Response('<meta charset=utf-8><title>Mundo Cubos sin conexión</title><p>Conéctate una vez y abre Mundo Cubos para preparar el lobby sin internet.</p>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});
  }));return;
 }
 if(SHELL.has(r.url))e.respondWith(fetch(r).catch(async()=>await (await caches.open(ACTUAL)).match(r)||Response.error()));
});
