/* Enrollment is initiated only by a visible tap. The device token never leaves the device unless its owner copies it for a private test. */
(function(){
 const VER_SDK='12.7.0';
 async function config(){const data=await fetch('push-config571.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('NOT_READY');return r.json()});if(!data.firebase?.projectId||!data.vapid)throw Error('NOT_READY');return data;}
 let servicio=null,messaging=null;
 async function carga(){if(servicio)return servicio;servicio=config().then(async c=>{
  const sdk='https://www.gstatic.com/firebasejs/'+VER_SDK+'/';
  const [app,mod]=await Promise.all([import(sdk+'firebase-app.js'),import(sdk+'firebase-messaging.js')]);
  if(!await mod.isSupported())throw Error('NOT_SUPPORTED');
  messaging=mod.getMessaging(app.initializeApp(c.firebase));return {mod,publicKey:c.vapid};
 });return servicio;}
 function abrir(){
  if(document.getElementById('mcPushPanel'))return;
  const host=document.getElementById('lobby')||document.body;
  const p=document.createElement('section');p.id='mcPushPanel';p.setAttribute('role','dialog');p.setAttribute('aria-label','Notificaciones');p.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:85;width:min(88vw,440px);max-height:82vh;overflow:auto;color:#fff;background:#111c31;border:1px solid #93afd0;border-radius:13px;padding:12px;font:700 13px system-ui';
  function nodo(tag,t){const q=document.createElement(tag);q.textContent=t;return q;}
  const titulo=nodo('h3','Notificaciones de Mundo Cubos'), aviso=nodo('p','Actívalas si quieres recibir un aviso de prueba. Puedes desactivarlas cuando quieras.'), estado=nodo('p','');estado.setAttribute('aria-live','polite');
  const activar=nodo('button','Activar notificaciones'), baja=nodo('button','Desactivar'), salir=nodo('button','Cerrar');[activar,baja,salir].forEach(b=>{b.type='button';b.style.cssText='border:1px solid #91a7c7;border-radius:8px;margin:2px;padding:8px 10px;background:#253957;color:#fff'});
  const copie=nodo('button','Copiar código para prueba privada');copie.hidden=true;copie.type='button';
  let token=null;
  p.append(titulo,aviso,estado,activar,baja,copie,salir);host.appendChild(p);
  salir.onclick=()=>p.remove();
  activar.onclick=async()=>{
   if(!('Notification'in window)&&!navigator.serviceWorker){estado.textContent='Este navegador no admite notificaciones.';return;}
   if(!('Notification'in window)||!('PushManager'in window)){estado.textContent='Abre Mundo Cubos instalado desde el icono de inicio en un navegador compatible.';return;}
   try{
    const permiso=await Notification.requestPermission();
    if(permiso!=='granted'){estado.textContent='No se concedió permiso. Puedes cambiarlo en los ajustes del navegador.';return;}
    const {mod,publicKey}=await carga(),r=await navigator.serviceWorker.ready;
    token=await mod.getToken(messaging,{vapidKey:publicKey,serviceWorkerRegistration:r});
    if(!token)throw Error('TOKEN');
    localStorage.setItem('mc_push_consent','1');
    estado.textContent='Este navegador está inscrito. Todavía no se ha enviado un aviso.';
    copie.hidden=false;
   }catch(e){estado.textContent='No se pudo inscribir este navegador. No se envió ningún aviso.';}
  };
  baja.onclick=async()=>{try{const {mod}=await carga();await mod.deleteToken(messaging);const r=await navigator.serviceWorker.ready;const sub=await r.pushManager.getSubscription();if(sub)await sub.unsubscribe();localStorage.removeItem('mc_push_consent');token=null;copie.hidden=true;estado.textContent='Suscripción cancelada.';}catch(e){estado.textContent='No pude confirmar la baja. También puedes desactivar las notificaciones desde los ajustes.';}};
  copie.onclick=async()=>{if(!token)return;try{await navigator.clipboard.writeText(token);estado.textContent='Código copiado para la prueba privada. No lo compartas en grupos ni lo publiques.';}catch(e){estado.textContent='No se pudo copiar el código.';}};
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-mc-push]');if(b){e.preventDefault();abrir();}});
 function auto(){let q='';try{q=new URL(location.href).searchParams.get('avisos');}catch(e){}if(q==='1')abrir();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',auto);else auto();
})();
