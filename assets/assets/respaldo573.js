/* Respaldo: exporta e importa todo lo guardado del jugador en un solo archivo.
   No toca el inicio: se abre con el enlace ?respaldo=1 o con cualquier elemento que lleve data-mc-respaldo. */
(function(){
 const FORMATO=1, PREFIJO_APP='mundo-cubos';
 function esClave(k){return /^mc[_-]/.test(k)||k==='mc_selector_2';}
 function leerTodo(){const datos={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(esClave(k))datos[k]=localStorage.getItem(k);}return datos;}
 async function listaCache(){try{const ks=await caches.keys();return ks.filter(k=>k.indexOf('mc-mundo-cubos')===0);}catch(e){return [];}}
 function sello(){const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes());}
 async function armar(){
  const datos=leerTodo(), cache=await listaCache();
  return {app:PREFIJO_APP,formato:FORMATO,fecha:new Date().toISOString(),ver:(typeof VER==='number'?VER:null),datos,cache};
 }
 function peso(bytes){return bytes<1024?bytes+' B':(bytes<1048576?(bytes/1024).toFixed(1)+' KB':(bytes/1048576).toFixed(2)+' MB');}
 function abrir(){
  if(document.getElementById('mcRespaldoPanel'))return;
  const host=document.getElementById('lobby')||document.body;
  const p=document.createElement('section');p.id='mcRespaldoPanel';p.setAttribute('role','dialog');p.setAttribute('aria-label','Respaldo');
  p.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:86;width:min(88vw,440px);max-height:82vh;overflow:auto;color:#fff;background:#111c31;border:1px solid #93afd0;border-radius:13px;padding:12px;font:700 13px system-ui';
  const nodo=(t,x)=>{const q=document.createElement(t);q.textContent=x;return q;};
  const titulo=nodo('h3','Guardar y recuperar tu avance');
  const aviso=nodo('p','Exportar guarda en un archivo tus mundos creados, favoritos, ajustes, últimos jugados y la lista de mundos descargados. Importar lo devuelve todo tal como estaba.');
  const estado=nodo('p','');estado.setAttribute('aria-live','polite');
  const bExp=nodo('button','Exportar todo'), bImp=nodo('button','Importar'), salir=nodo('button','Cerrar');
  [bExp,bImp,salir].forEach(b=>{b.type='button';b.style.cssText='border:1px solid #91a7c7;border-radius:8px;margin:2px;padding:8px 10px;background:#253957;color:#fff'});
  const file=document.createElement('input');file.type='file';file.accept='.json,application/json';file.style.display='none';
  p.append(titulo,aviso,estado,bExp,bImp,file,salir);host.appendChild(p);
  salir.onclick=()=>p.remove();
  bExp.onclick=async()=>{
   try{
    const paquete=await armar();
    const texto=JSON.stringify(paquete);
    const blob=new Blob([texto],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download='mundo-cubos-respaldo-'+sello()+'.json';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),8000);
    const claves=Object.keys(paquete.datos).length;
    estado.textContent='Guardado: '+claves+' datos y '+paquete.cache.length+' mundos descargados en la lista. El archivo pesa '+peso(blob.size)+'. Búscalo en Descargas.';
   }catch(e){estado.textContent='No se pudo guardar el respaldo.';}
  };
  bImp.onclick=()=>file.click();
  file.onchange=async()=>{
   const f=file.files&&file.files[0];if(!f)return;
   try{
    const paquete=JSON.parse(await f.text());
    if(!paquete||paquete.app!==PREFIJO_APP||paquete.formato!==FORMATO||typeof paquete.datos!=='object'){estado.textContent='Ese archivo no es un respaldo de Mundo Cubos.';return;}
    const claves=Object.keys(paquete.datos);
    if(!claves.length){estado.textContent='El archivo no trae datos.';return;}
    claves.forEach(k=>{if(esClave(k))localStorage.setItem(k,paquete.datos[k]);});
    estado.textContent='Importado: '+claves.length+' datos. Recargando...';
    setTimeout(()=>location.reload(),900);
   }catch(e){estado.textContent='No se pudo leer el archivo.';}
  };
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-mc-respaldo]');if(b){e.preventDefault();abrir();}});
 function auto(){let q='';try{q=new URL(location.href).searchParams.get('respaldo');}catch(e){}if(q==='1')abrir();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',auto);else auto();
})();
