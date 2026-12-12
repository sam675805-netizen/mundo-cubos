/* Descargar e instalar: un solo boton en el selector de mundos.
   Paso 1 instala la app si el navegador lo ofrece. Paso 2 baja los mundos con progreso real,
   pide almacenamiento permanente y muestra cuanto ocupa, con boton para liberar espacio. */
(function(){
 const ID='mcDescargaBoton', PANEL='mcDescargaPanel';
 let avisoInstalar=null, corriendo=false;
 addEventListener('beforeinstallprompt',function(e){e.preventDefault();avisoInstalar=e;});

 function listaMundos(){
  const ids=[];
  document.querySelectorAll('[id^="wcar_"]').forEach(function(b){ids.push(b.id.slice(5));});
  if(!ids.length&&Array.isArray(window.LISTA_MUNDOS))window.LISTA_MUNDOS.forEach(function(k){ids.push(String(k));});
  return [...new Set(ids)];
 }
 function peso(b){if(!b&&b!==0)return '—';return b<1048576?(b/1024).toFixed(0)+' KB':(b/1048576).toFixed(1)+' MB';}
 function conTiempo(p,ms,def){return Promise.race([p,new Promise(function(r){setTimeout(function(){r(def);},ms);})]);}
async function usoBytes(){try{const e=await conTiempo(navigator.storage.estimate(),3000,{usage:0});return (e&&e.usage)||0;}catch(e){return 0;}}
 async function cachesMundo(){try{return (await caches.keys()).filter(function(k){return k.indexOf('mc-mundo-cubos-mundo')===0;});}catch(e){return [];}}

 function panel(){
  let p=document.getElementById(PANEL);
  if(p)return p;
  const host=document.getElementById('lobby')||document.body;
  p=document.createElement('section');p.id=PANEL;p.setAttribute('role','dialog');p.setAttribute('aria-label','Descargar e instalar');
  p.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:87;width:min(90vw,460px);max-height:84vh;overflow:auto;color:#fff;background:#111c31;border:1px solid #93afd0;border-radius:13px;padding:12px;font:700 13px system-ui';
  const h=document.createElement('h3');h.textContent='Descargar e instalar aplicación';
  const paso=document.createElement('p');paso.id='mcDlPaso';paso.setAttribute('aria-live','polite');paso.textContent='Listo para empezar.';
  const barra=document.createElement('div');barra.style.cssText='height:10px;background:#0d182a;border:1px solid #567096;border-radius:6px;overflow:hidden';
  const relleno=document.createElement('div');relleno.id='mcDlBarra';relleno.style.cssText='height:100%;width:0;background:#4f8cff;transition:width .2s';barra.appendChild(relleno);
  const detalle=document.createElement('p');detalle.id='mcDlDetalle';detalle.setAttribute('aria-live','polite');detalle.style.cssText='font-weight:600;color:#aec4e0';
  const lib=document.createElement('button');lib.textContent='Liberar espacio';lib.type='button';
  const cerrar=document.createElement('button');cerrar.textContent='Cerrar';cerrar.type='button';
  [lib,cerrar].forEach(function(b){b.style.cssText='border:1px solid #91a7c7;border-radius:8px;margin:4px 4px 0 0;padding:8px 10px;background:#253957;color:#fff'});
  p.append(h,paso,barra,detalle,lib,cerrar);host.appendChild(p);
  cerrar.onclick=function(){if(!corriendo)p.remove();};
  lib.onclick=async function(){
   if(corriendo){detalle.textContent='Espera a que termine la descarga.';return;}
   lib.disabled=true;detalle.textContent='Borrando los mundos guardados...';
   try{const ks=await cachesMundo();await Promise.all(ks.map(function(k){return caches.delete(k);}));
    localStorage.removeItem('mc_offline_worlds_570');
    detalle.textContent='Espacio liberado. Ahora ocupa '+peso(await usoBytes())+'.';
   }catch(e){detalle.textContent='No se pudo liberar todo el espacio.';}
   lib.disabled=false;
  };
  return p;
 }
 function pinta(txt,frac,texto){
  const paso=document.getElementById('mcDlPaso'),barra=document.getElementById('mcDlBarra'),d=document.getElementById('mcDlDetalle');
  if(paso&&txt!=null)paso.textContent=txt;
  if(barra&&frac!=null)barra.style.width=Math.max(0,Math.min(100,Math.round(frac*100)))+'%';
  if(d&&texto!=null)d.textContent=texto;
 }
 function enIframe(id,ms){
  return new Promise(function(res){
   const f=document.createElement('iframe');
   f.style.cssText='position:absolute;left:-9999px;top:0;width:420px;height:320px;border:0';
   f.src='./?w='+encodeURIComponent(id)+'&descarga=1';
   let hecho=false;
   const fin=function(ok){if(hecho)return;hecho=true;try{f.remove();}catch(e){}res(ok);};
   f.onload=function(){setTimeout(function(){fin(true);},ms);};
   f.onerror=function(){fin(false);};
   setTimeout(function(){fin(false);},ms+15000);
   document.body.appendChild(f);
  });
 }
 async function descargar(){
  if(corriendo)return;corriendo=true;
  const mundos=listaMundos();
  const yaOffline=function(k){try{return !!window.__mcPuedeJugarSinRed&&window.__mcPuedeJugarSinRed(k);}catch(e){return false;}};
  const pendientes=mundos.filter(function(k){return !yaOffline(k);});
  const antes=await usoBytes();
  pinta('Pidiendo almacenamiento permanente...',0.02,' ');
  let persistente=false;
  try{persistente=!!(await conTiempo(navigator.storage.persist(),3000,false));}catch(e){}
  pinta(null,0.05,persistente?'Almacenamiento permanente concedido.':'El sistema no concedió el almacenamiento permanente; puede borrar los mundos si falta espacio.');
  let hechos=0, fallos=0;
  for(let i=0;i<pendientes.length;i++){
   const k=pendientes[i];
   pinta('Descargando mundo '+(i+1)+' de '+pendientes.length+' ('+k+')...',0.05+0.9*((i)/Math.max(1,pendientes.length)),null);
   await enIframe(k,12000);
   try{if(window.__mcGuardarMundoSinRed)await window.__mcGuardarMundoSinRed(k);}catch(e){}
   if(yaOffline(k))hechos++;else fallos++;
   const us=await usoBytes();
   pinta(null,0.05+0.9*((i+1)/Math.max(1,pendientes.length)),'Guardados '+hechos+' de '+pendientes.length+'. Ocupa '+peso(us)+' (antes '+peso(antes)+').');
  }
  const us=await usoBytes();
  const cs=await cachesMundo();
  pinta('Terminado.',1,'Guardados '+hechos+' mundos'+(fallos?', '+fallos+' no se pudieron guardar':'')+'. Ocupa en total '+peso(us)+' en '+cs.length+' mundos en el teléfono.');
  corriendo=false;
 }
 async function pulsar(){
  try{
  panel();pinta('Empezando...',0.01,' ');
  if(avisoInstalar){try{avisoInstalar.prompt();avisoInstalar=null;pinta('Instalación solicitada.',0.02,' ');}catch(e){}}
  else{pinta('Este navegador no ofrece instalar solo. Para instalarla: menú de Chrome (tres puntos) > Instalar aplicación.',0.02,' ');}
  await descargar();
  }catch(err){pinta('Error: '+(err&&err.message||err),0.02,' ');}
 }
 function montar(){
  if(document.getElementById(ID))return;
  const orden=document.getElementById('lbOrden');
  if(!orden||!orden.parentElement)return;
  const b=document.createElement('button');b.id=ID;b.type='button';b.textContent='Descargar e instalar aplicación';
  b.style.cssText='padding:6px 9px;border-radius:8px;border:1px solid #567096;background:#16223a;color:#fff;font:700 12px system-ui;cursor:pointer';
  b.onclick=function(e){e.preventDefault();pulsar();};
  orden.parentElement.appendChild(b);
 }
 function intenta(){montar();if(!document.getElementById(ID))setTimeout(montar,1500);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',intenta);else intenta();
 let n=0;const t=setInterval(function(){montar();if(++n>20)clearInterval(t);},1000);
})();
