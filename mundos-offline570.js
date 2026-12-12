/* Cache only confirmed entries and same-origin resources used by that world. */
(function(){
 const VERSION=570,K='mc_offline_worlds_570', base=new URL('./',location.href);
 const allowed=/\.(?:js|css|json|png|jpe?g|gif|webp|avif|svg|glb|gltf|bin|ogg|mp3|wav|woff2?)$/i;
 let activos={};const omit={avion:1};
 const key=k=>k==='dron'?'principal':String(k||'principal');
 function listado(){try{return JSON.parse(localStorage.getItem(K)||'{}');}catch(e){return {};}}
 function save(k,ready){try{const d=listado();if(ready)d[k]=Date.now();else delete d[k];localStorage.setItem(K,JSON.stringify(d));document.dispatchEvent(new CustomEvent('mc:offline-estado',{detail:{k,ready}}));}catch(e){}}
 window.__mcPuedeJugarSinRed=k=>!!listado()[key(k)];
 window.__mcGuardarMundoSinRed=async function(id){
  const k=key(id);if(!navigator.onLine||omit[k]||activos[k]||!navigator.serviceWorker||!Array.isArray(window.__mcCoreOffline))return;
  activos[k]=true;
  function local(raw){try{const u=new URL(raw,base);return u.origin===base.origin&&u.pathname.startsWith(base.pathname)&&allowed.test(u.pathname)?u.href:null;}catch(e){return null;}}
  const engine=local('juego570.js?v=1'), core=[engine,...window.__mcCoreOffline.map(local).filter(Boolean)];
  function extra(){return [...new Set(performance.getEntriesByType('resource').map(r=>local(r.name)).filter(Boolean))].slice(0,190);}
  try{
   const reg=await navigator.serviceWorker.ready;if(!reg.active)return;
   const ch=new MessageChannel();const res=new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('timeout')),60000);ch.port1.onmessage=e=>{clearTimeout(t);ok(e.data);};});
   reg.active.postMessage({tipo:'cache-mundo',ver:VERSION,k,core,extras:extra()},[ch.port2]);
   const r=await res;if(r?.ok){
    save(k,true);(r.borrados||[]).forEach(x=>save(x,false));
    const adicionales=()=>{if(navigator.onLine&&reg.active)reg.active.postMessage({tipo:'cache-extra-mundo',ver:VERSION,k,extras:extra()});};
    setTimeout(adicionales,3200);setTimeout(adicionales,8000);
   }
  }catch(e){}finally{delete activos[k];}
 };
})();
