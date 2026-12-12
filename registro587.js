/* Registro del dispositivo: guarda el token de este teléfono en Firestore para poder avisarle
   cuando haya una versión nueva del juego. No guarda nada más: solo el token y la fecha. */
(function(){
 const PROY='mundo-cubos-notificaciones';
 const CLAVE='mc_registro_587';
 async function sha256(txt){
  const b=new TextEncoder().encode(txt);
  const h=await crypto.subtle.digest('SHA-256',b);
  return Array.from(new Uint8Array(h)).map(v=>v.toString(16).padStart(2,'0')).join('');
 }
 async function guardar(token){
  const id=(await sha256(token)).slice(0,32);
  const url='https://firestore.googleapis.com/v1/projects/'+PROY+'/databases/(default)/documents/dispositivos?documentId='+id;
  const cuerpo={fields:{token:{stringValue:token},ts:{integerValue:String(Date.now())}}};
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(cuerpo)});
  if(r.ok){try{localStorage.setItem(CLAVE,'1');}catch(e){}return true;}
  return false;
 }
 async function intenta(){
  try{
   if(!('Notification' in window)||Notification.permission!=='granted')return;
   if(localStorage.getItem('mc_push_consent')!=='1')return;
   if(localStorage.getItem(CLAVE)==='1')return;
   const cfg=await fetch('push-config572.json',{cache:'no-store'}).then(function(r){return r.json();});
   if(!cfg||!cfg.firebase||!cfg.vapid)return;
   const sdk='https://www.gstatic.com/firebasejs/12.7.0/';
   const app=await import(sdk+'firebase-app.js');
   const msg=await import(sdk+'firebase-messaging.js');
   if(!await msg.isSupported())return;
   const m=msg.getMessaging(app.initializeApp(cfg.firebase));
   const reg=await navigator.serviceWorker.ready;
   const token=await msg.getToken(m,{vapidKey:cfg.vapid,serviceWorkerRegistration:reg});
   if(token)await guardar(token);
  }catch(e){}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(intenta,3000);});
 else setTimeout(intenta,3000);
 setTimeout(intenta,20000);
})();
