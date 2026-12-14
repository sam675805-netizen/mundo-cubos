/* 602: la actualizacion automatica ya no arranca mientras el juego esta entrando (competia con el motor y dejaba INICIAR sin efecto).
   Descargar e instalar: un solo boton fijo arriba a la derecha del lobby, justo encima del recuadro del jugador.
   Se achica si no cabe; nunca cambia de sitio. Vive solo en el lobby: si hay una ventana encima
   (selector de mundos, personaje, equipo, nombre, su propio panel), el boton se oculta.
   Baja el nucleo y los mundos desde el manifiesto publicado (con hash), guarda cada archivo en el
   service worker, pide almacenamiento permanente, muestra cuanto ocupa y permite liberar espacio. */
(function(){
 const ID='mcDescargaBoton', PANEL='mcDescargaPanel', CLAVE='mc_descarga_hecha_575';
 let avisoInstalar=null, corriendo=false;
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
 function abs(u){try{return new URL(u,location.href).href;}catch(e){return u;}}
 function panel(){
  let p=document.getElementById(PANEL); if(p)return p;
  const host=document.getElementById('lobby')||document.body;
  p=document.createElement('section');p.id=PANEL;p.setAttribute('role','dialog');p.setAttribute('aria-label','Descargar e instalar');
  p.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:87;width:min(92vw,460px);max-height:min(88vh,88vw);display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;color:#fff;background:#111c31;border:1px solid #93afd0;border-radius:13px;padding:10px;font:700 13px system-ui';
  const h=document.createElement('h3');h.textContent='Descargar e instalar aplicación';h.style.cssText='margin:0 26px 6px 0;font:800 15px system-ui';
  const paso=document.createElement('p');paso.id='mcDlPaso';paso.setAttribute('aria-live','polite');paso.textContent='Listo para empezar.';
  const barra=document.createElement('div');barra.style.cssText='height:10px;background:#0d182a;border:1px solid #567096;border-radius:6px;overflow:hidden';
  const relleno=document.createElement('div');relleno.id='mcDlBarra';relleno.style.cssText='height:100%;width:0;background:#4f8cff;transition:width .2s';barra.appendChild(relleno);
  const est=document.createElement('p');est.id='mcDlEstado';est.setAttribute('aria-live','polite');est.style.cssText='flex:0 0 auto;margin:0 0 8px;padding:7px 9px;border-radius:8px;background:#0d182a;border:1px solid #3d5478;color:#cfe0f5;font:700 12px system-ui';
  const det=document.createElement('p');det.id='mcDlDetalle';det.setAttribute('aria-live','polite');det.style.cssText='font-weight:600;color:#aec4e0';
  const lib=document.createElement('button');lib.textContent='Liberar espacio';lib.type='button';
  const cerrar=document.createElement('button');cerrar.textContent='Cerrar';cerrar.type='button';
  [lib,cerrar].forEach(function(b){b.style.cssText='border:1px solid #91a7c7;border-radius:8px;margin:4px 4px 0 0;padding:8px 10px;background:#253957;color:#fff;flex:0 0 auto'});
  const lista=document.createElement('div');lista.id='mcDlLista';lista.style.cssText='display:none;margin:8px 0;padding:7px 9px;max-height:150px;overflow:auto;border-radius:8px;background:#0d182a;border:1px solid #3d5478;color:#bcd0ea;font:600 11px/1.5 system-ui';
  p.append(h,est,paso,barra,det,lista,lib,cerrar);host.appendChild(p);setTimeout(pintaEstado,50);
  cerrar.onclick=function(){if(!corriendo)p.remove();};
  lib.onclick=async function(){
   if(corriendo){det.textContent='Espera a que termine la descarga.';return;}
   lib.disabled=true;det.textContent='Borrando los archivos guardados...';
   try{
    const ks=(await caches.keys()).filter(function(k){return k.indexOf('mc-mundo-cubos')===0;});
    await Promise.all(ks.map(function(k){return caches.delete(k);}));
    localStorage.removeItem(CLAVE);localStorage.removeItem('mc_offline_worlds_570');
    det.textContent='Espacio liberado.';pintaEstado();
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
 async function pintaEstado(){
  const e=document.getElementById('mcDlEstado'); if(!e)return;
  const h=leido();
  const tengo=h.ver||null;
  let hay=null;
  try{const m=await conTiempo(fetch('manifiesto-mundos2.json',{cache:'no-store'}).then(function(r){return r.json();}),8000,null);hay=await verPublicada(m);}catch(err){}
  if(!tengo){e.textContent='Versión descargada: ninguna todavía.'+(hay?(' Hay v'+hay+' disponible.'):'');return;}
  if(hay&&String(tengo)===String(hay)){e.textContent='Versión descargada: v'+tengo+' · al día.';return;}
  if(hay){e.textContent='Versión descargada: v'+tengo+' · hay v'+hay+' disponible.';return;}
  e.textContent='Versión descargada: v'+tengo+' · no se pudo comprobar si hay una nueva (sin conexión).';
 }
 function pinta(txt,frac,texto){
  const paso=document.getElementById('mcDlPaso'),barra=document.getElementById('mcDlBarra'),d=document.getElementById('mcDlDetalle');
  if(paso&&txt!=null)paso.textContent=txt;
  if(barra&&frac!=null)barra.style.width=Math.max(0,Math.min(100,Math.round(frac*100)))+'%';
  if(d&&texto!=null)d.textContent=texto;
 }
 /* 13 dic - Sam: cuando el repositorio cambia, los archivos que ya no existen se
   quedaban guardados ocupando espacio. Antes de bajar, se borran de la cache los
   que estaban anotados y ya no estan en el manifiesto, y se dice cuanto se libero. */
async function limpiaViejos(man){
 const vivos={};
 (man.nucleo||[]).forEach(function(f){vivos[abs(f.u)]=1;});
 Object.keys(man.mundos||{}).forEach(function(k){((man.mundos[k]||{}).archivos||[]).forEach(function(f){vivos[abs(f.u)]=1;});});
 const h=leido(), viejos=[];
 Object.keys(h).forEach(function(k){
  if(h[k]&&typeof h[k]==='object'){
   Object.keys(h[k]).forEach(function(u){const A=abs(u);if(!vivos[A])viejos.push({k:k,u:u,A:A});});
  }
 });
 if(!viejos.length)return {n:0,b:0,fuera:0};
 let ks=[];
 try{ks=(await caches.keys()).filter(function(k){return k.indexOf('mc-mundo-cubos')===0;});}catch(e){ks=[];}
 let n=0,b=0,fuera=0;
 for(let i=0;i<viejos.length;i++){
  const A=viejos[i].A; let borrado=false;
  for(let j=0;j<ks.length;j++){
   try{
    const c=await caches.open(ks[j]);
    const r=await c.match(A);
    if(r){ try{b+=(await r.clone().blob()).size;}catch(e){} if(await c.delete(A))borrado=true; }
   }catch(e){}
  }
  if(!borrado)fuera++;
  try{delete h[viejos[i].k][viejos[i].u];}catch(e){}
  n++;
 }
 guardaHecho(h);
 return {n:n,b:b,fuera:fuera};
 }

async function pedirCache(files){
  /* 14 dic - antes se mandaba solo la direccion, y el service worker daba por
     bueno cualquier archivo que ya estuviera guardado: asi el telefono se
     quedaba con la copia vieja y la descarga decia "al dia". Ahora se manda
     tambien el sha256 y el tamaño del manifiesto, y el service worker comprueba
     lo que baja. */
  const reg=await navigator.serviceWorker.ready;
  if(!reg.active)return {ok:false,guardados:0,fallos:files.length};
  const ch=new MessageChannel();
  const res=new Promise(function(ok){const t=setTimeout(function(){ok({ok:false,timeout:true,guardados:0,fallos:files.length});},60000);ch.port1.onmessage=function(ev){clearTimeout(t);ok(ev.data||{});};});
  const lista=files.map(function(f){return (typeof f==='string')?f:{u:abs(f.u),sha:f.sha||'',bytes:f.bytes||0};});
  reg.active.postMessage({tipo:'cache-lista',ver:576,urls:lista},[ch.port2]);
  return res;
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
  el.style.display='block';
  el.innerHTML='<div id="mcDlCuenta" style="color:#fff;margin-bottom:4px">0 de '+n+' archivos - 0 KB descargados</div>'+html;
}

async function progreso(man){
  const todos=[]; (man.nucleo||[]).forEach(function(f){todos.push(f);});
  Object.keys(man.mundos||{}).forEach(function(k){((man.mundos[k]||{}).archivos||[]).forEach(function(f){todos.push(f);});});
  const cuenta=document.getElementById('mcDlCuenta');
  let hechos=0,bytes=0;
  for(let i=0;i<todos.length;i++){
    const f=todos[i];
    let ok=false, vacio=((f.bytes||0)<=1);
    /* 13 dic - Sam: los archivos de 0 bytes no tienen nada que guardar, se
       palomean igual y se cuentan. No se piden a la red ni a la cache. */
    if(vacio){ok=true;}else{
     /* 14 dic - antes pedia con cache:'force-cache', o sea "dame la copia
        guardada y no molestes a la red". Por eso una version nueva se
        "descargaba" con los archivos viejos. Ahora se pide a la red. */
     try{ const r=await fetch(abs(f.u),{cache:'reload'}); ok=!!(r&&r.ok); if(ok){try{await r.arrayBuffer();}catch(e){}} }catch(e){}
     if(!ok){ try{ const sep=abs(f.u).indexOf('?')>=0?'&':'?';
       const r2=await fetch(abs(f.u)+sep+'__cb='+Date.now(),{cache:'no-store'}); ok=!!(r2&&r2.ok); if(ok){try{await r2.arrayBuffer();}catch(e){}} }catch(e){} }
    }
    if(ok){hechos++;bytes+=(f.bytes||0);}
    const fila=document.getElementById('mcDlF'+i);
    if(fila){fila.style.color=ok?'#5ee08a':'#ff8a8a';fila.textContent=(ok?'OK ':'FALLA ')+fila.textContent;}
    if(cuenta)cuenta.textContent=hechos+' de '+todos.length+' archivos - '+peso(bytes)+' descargados';
    if(i%4===0)await new Promise(function(r){setTimeout(r,0);});
  }
  return {hechos:hechos,total:todos.length,bytes:bytes};
}

async function descargar(){
  if(corriendo)return;
  corriendo=true;
  try{
   pinta('Leyendo la lista publicada...',0.02,' ');
   const man=await conTiempo(fetch('manifiesto-mundos2.json',{cache:'no-store'}).then(function(r){return r.json();}),10000,null);
   if(!man){pinta('No se pudo leer la lista. Comprueba la conexión.',0.02,' ');return;}
    try{pintaLista(man);}catch(e){}
    try{ await progreso(man); }catch(e){}
    let liberado={n:0,b:0,fuera:0};
    try{ pinta('Revisando archivos viejos...',0.05,' '); liberado=await limpiaViejos(man); }catch(e){}
   const antes=await usoBytes();
   pinta('Pidiendo almacenamiento permanente...',0.04,' ');
   let persistente=false;
   try{persistente=!!(await conTiempo(navigator.storage.persist(),3000,false));}catch(e){}
   pinta(null,0.06,persistente?'Almacenamiento permanente concedido.':'El sistema no concedió el almacenamiento permanente; puede borrar los archivos si falta espacio.');
   const hechos=leido();
   const grupos=[];
   if(man.nucleo&&man.nucleo.length)grupos.push({k:'nucleo',lista:man.nucleo});
   Object.keys(man.mundos||{}).forEach(function(k){const m=man.mundos[k];if(m&&m.archivos&&m.archivos.length)grupos.push({k:k,lista:m.archivos});});
   const totalBytes=grupos.reduce(function(a,g){return a+g.lista.reduce(function(x,y){return x+(y.bytes||0);},0);},0);
   let bajados=0, okGrupos=0, fallos=0, dudosos=0;
   for(let i=0;i<grupos.length;i++){
    const g=grupos[i], ya=hechos[g.k];
    const pendientes=g.lista.filter(function(f){return (f.bytes||0)>1&&(!ya||ya[f.u]!==f.sha);});
    const bytesPend=pendientes.reduce(function(a,f){return a+(f.bytes||0);},0);
    pinta('Descargando '+(g.k==='nucleo'?'lo básico':g.k)+' ('+(i+1)+' de '+grupos.length+')...',0.06+0.9*(i/Math.max(1,grupos.length)),
      pendientes.length?('Bajando '+peso(bytesPend)+' de '+peso(totalBytes)+'. Lleva '+peso(bajados)+'.'):'Ya estaba al día.');
    if(pendientes.length){
     const r=await pedirCache(pendientes);
     if(r&&r.ok){
      const reg=hechos[g.k]||{};
      pendientes.forEach(function(f){reg[f.u]=f.sha;});
      g.lista.forEach(function(f){if((f.bytes||0)<=1)reg[f.u]='vacio';});
      hechos[g.k]=reg;guardaHecho(hechos);
      bajados+=bytesPend;okGrupos++;
     }else if(r&&r.desajustes&&r.desajustes.length&&!r.fallos){
      /* 14 dic - el archivo se bajo de la red y se guardo, pero no coincide con
         el manifiesto: el que esta viejo es el manifiesto, no la descarga. Se
         marca como distinto (para que la proxima lo vuelva a pedir) y se cuenta
         aparte, sin contarlo como fallo de red. */
      const malos={};r.desajustes.forEach(function(d){malos[d.u]=1;});
      const reg=hechos[g.k]||{};
      pendientes.forEach(function(f){ if(malos[f.u])reg[f.u]='distinto'; else reg[f.u]=f.sha; });
      g.lista.forEach(function(f){if((f.bytes||0)<=1)reg[f.u]='vacio';});
      hechos[g.k]=reg;guardaHecho(hechos);
      bajados+=bytesPend;okGrupos++;
      try{dudosos+=r.desajustes.length;}catch(e){}
      try{console.warn('Mundo Cubos: el manifiesto no coincide con lo publicado',r.desajustes);}catch(e){}
     }else{
      fallos++;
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
   hechos.ver=verAhora;hechos.fecha=(await fechaPublicada(man))||null;guardaHecho(hechos);pintaEstado();
   /* 13 dic - el resumen decia «Version 660» (el numero del manifiesto) y «Bajado
      ahora 0 KB» aunque hubiera guardado los 18 bloques. Ahora la version es la
      publicada con la que se acaba de actualizar, y si no habia nada que bajar
      se dice con palabras en vez de un cero. */
   const cuanto = bajados>0 ? ('Bajado ahora '+peso(bajados)+'.') : 'No hubo que bajar nada: ya estaban descargados.';
   pinta('Terminado.',1,'Guardados '+okGrupos+' de '+grupos.length+' bloques'+(fallos?(', '+fallos+' fallaron'):'')+'. '+cuanto+(dudosos?('Ojo: '+dudosos+' archivos no coinciden con la lista publicada; se bajó la versión que sirve el servidor. '):'')+(liberado.n?('Se liberaron '+liberado.n+' archivos viejos, '+peso(liberado.b)+'. '):'')+' Ocupa en el teléfono '+peso(us)+'. Versión '+(verAhora||'—')+'.');
   if(!fallos){try{if(window.__mcSelloVersion)window.__mcSelloVersion(verAhora);}catch(e){}}
  }finally{corriendo=false;}
 }
 async function pulsar(){
  try{
   panel();pinta('Comprobando la versión...',0.01,' ');
   if(avisoInstalar){try{avisoInstalar.prompt();avisoInstalar=null;}catch(e){}}
   const man=await conTiempo(fetch('manifiesto-mundos2.json',{cache:'no-store'}).then(function(r){return r.json();}),10000,null);
   if(!man){pinta('No se pudo leer la lista. Comprueba la conexión.',0.02,' ');return;}
   const hechos=leido();
   /* cuenta lo que hay guardado de verdad y compáralo con el manifiesto */
   const cuentaMan=function(m){let n=0;(m.nucleo||[]).forEach(function(){n++;});Object.keys(m.mundos||{}).forEach(function(k){n+=((m.mundos[k]||{}).archivos||[]).length;});return n;};
   let guardadosN=0;
   Object.keys(hechos).forEach(function(k){if(hechos[k]&&typeof hechos[k]==='object')guardadosN+=Object.keys(hechos[k]).length;});
   const totalMan=cuentaMan(man);
   if(guardadosN<totalMan){
    /* falta gente: aunque la version coincida, hay que bajar */
    pinta('Faltan archivos por bajar.',0.02,'Tienes '+guardadosN+' de '+totalMan+' archivos guardados. Se descarga lo que falta.');
    const p2=document.getElementById(PANEL);
    if(p2&&!document.getElementById('mcDlCompletar')){
     const b2=document.createElement('button');b2.id='mcDlCompletar';b2.type='button';b2.textContent='Completar la descarga';
     b2.style.cssText='border:1px solid #91a7c7;border-radius:8px;margin:4px 4px 0 0;padding:8px 10px;background:#253957;color:#fff';
     b2.onclick=function(){try{b2.remove();descargar();}catch(e){}};
     p2.appendChild(b2);
    }
    return;
   }
   const tengo=hechos.ver||null, hay=await verPublicada(man);
   const fPub=await fechaPublicada(man);
   const fecha=function(v){try{return new Date(fPub).toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'});}catch(e){return '';}};
   if(tengo&&hay&&String(tengo)===String(hay)){
    pinta('Al día.',1,'Ya tienes la versión '+tengo+' del '+fecha()+'. No hay nada nuevo que descargar. Ocupa '+peso(pesoGuardado(man))+' en el teléfono.');
    return;
   }
   if(tengo&&hay&&String(tengo)!==String(hay)){
    pinta('Hay una versión nueva.',0.0,'Tienes la '+tengo+' y ya está la '+hay+' del '+fecha()+'.');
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
  }catch(err){pinta('Error: '+((err&&err.message)||err),0.02,' ');}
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
  const viejo=document.getElementById('mcAvisoActualizar'); if(viejo)viejo.remove();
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
 async function actualizaSolo(){
  if(window.__triedLobby) return;
  try{
   const man=await conTiempo(fetch('manifiesto-mundos2.json',{cache:'no-store'}).then(function(r){return r.json();}),10000,null);
   const hechos=leido();
   const tengo=hechos.ver||null;
   const hay=await verPublicada(man);
   if(!man||!hay||!tengo||String(hay)===String(tengo)){miraVersion();return;}
   const grupos=[];
   if(man.nucleo&&man.nucleo.length)grupos.push({k:'nucleo',lista:man.nucleo});
   Object.keys(man.mundos||{}).forEach(function(k){const m=man.mundos[k];if(m&&m.archivos&&m.archivos.length)grupos.push({k:k,lista:m.archivos});});
   let fallos=0;
   for(let i=0;i<grupos.length;i++){
    const g=grupos[i], ya=hechos[g.k];
    const pend=g.lista.filter(function(f){return !ya||ya[f.u]!==f.sha;});
    if(!pend.length)continue;
    if(window.__triedLobby) return;
    const r=await pedirCache(pend.map(function(f){return abs(f.u);}));
    if(r&&r.ok){const reg=hechos[g.k]||{};pend.forEach(function(f){reg[f.u]=f.sha;});hechos[g.k]=reg;guardaHecho(hechos);}
    else fallos++;
   }
   if(!fallos){hechos.ver=hay;hechos.fecha=(await fechaPublicada(man))||null;guardaHecho(hechos);try{if(window.__mcSelloVersion)window.__mcSelloVersion(hay);}catch(e){}const d=document.getElementById('mcAvisoActualizar');if(d)d.remove();return;}
   miraVersion();
  }catch(e){miraVersion();}
 }
 async function miraVersion(){
  let hay=null; try{const m=await conTiempo(fetch('manifiesto-mundos2.json',{cache:'no-store'}).then(function(r){return r.json();}),8000,null);hay=await verPublicada(m);}catch(e){}
  const tengo=leido().ver||null;
  const d=document.getElementById('mcAvisoActualizar');
  const hayNueva=!!(tengo&&hay&&String(hay)!==String(tengo));
  /* 13 dic - si aparece una version nueva mientras el panel esta abierto, el
     panel seguia diciendo «Al dia» debajo del aviso de actualizacion. Un solo
     estado, un solo mensaje: se repinta el estado del panel. */
  if(hayNueva&&document.getElementById('mcDlEstado')){try{pintaEstado();}catch(e){}}
  if(hayNueva){
   if(d){const t=document.getElementById('mcAvisoTxt');if(t)t.textContent='Hay una actualización (v'+hay+'). Tu copia es la '+tengo+'.';return;}
   barraActualizacion();
   const t=document.getElementById('mcAvisoTxt');if(t)t.textContent='Hay una actualización (v'+hay+'). Tu copia es la '+tengo+'.';
  }else if(d){d.remove();}
 }
 let avisoPendiente=false, avisoHecho=false;
 function pintaAviso(){
  if(!avisoPendiente||document.getElementById('mcAvisoDescarga'))return;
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
 function avisoPrimeraVez(){
  try{ if(localStorage.getItem('mc_aviso_descarga_576'))return; }catch(e){return;}
  avisoPendiente=true;
  let n=0;const t=setInterval(function(){pintaAviso();if(avisoHecho||++n>60||!avisoPendiente)clearInterval(t);},500);
  pintaAviso();
 }
 function intenta(){
  montar();pintaAviso();vigilar();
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
 let n=0;const t=setInterval(function(){montar();pintaAviso();vigilar();if(++n>20)clearInterval(t);},1000);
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
