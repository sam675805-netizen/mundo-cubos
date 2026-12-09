/* Pueblo de Cubos - cine: taquilla, fila, boleto, puerta, palomitas y pelicula (v3, sala grande) */
(function(){
"use strict";
var CX=80,CZ=200;
var SALA={x0:74,x1:86,z0:177,z1:189};
var TAQ={x0:84,x1:86,z0:192,z1:193,cx:85,cz:192.5};
var PAL={cx:77.5,cz:183.5};
function tip(t,hold){try{var e=document.getElementById('tip');if(!e)return;e.textContent=t;e.style.opacity=1;clearTimeout(tip.t);tip.t=setTimeout(function(){e.style.opacity=0},hold||3600)}catch(e){}}
function tipFuerte(t){tip(t,4200);setTimeout(function(){try{var e=document.getElementById('tip');if(e&&e.textContent!==t)tip(t,3600)}catch(x){}},450)}
function w(){return window.__w}
function bandera(k){try{return localStorage.getItem(k)==='1'}catch(e){return false}}
function marcar(k){try{localStorage.setItem(k,'1')}catch(e){}}
function chip(id,txt,bg,fg){
 var c=document.getElementById(id);
 if(!bandera(id==='cineBoleto'?'mc_boleto':'mc_palomitas')){if(c&&c.parentNode)c.parentNode.removeChild(c);return}
 if(c)return;
 c=document.createElement('div');c.id=id;c.textContent=txt;
 c.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:'+(id==='cineBoleto'?'96px':'136px')+';z-index:41;padding:6px 12px;border-radius:8px;background:'+bg+';color:'+fg+';font:800 13px system-ui;border:2px solid #7a4a12';
 document.body.appendChild(c);
}
function enMenu(){try{var nm=document.getElementById('nm');return !!(nm&&nm.style.display!=='none')}catch(e){return false}}
function chips(){
 if(enMenu()){var a=document.getElementById('cineBoleto'),b=document.getElementById('cinePalomitas');if(a&&a.parentNode)a.parentNode.removeChild(a);if(b&&b.parentNode)b.parentNode.removeChild(b);return}
 chip('cineBoleto','\uD83C\uDF9F Boleto del cine','#f2c14e','#241a00');chip('cinePalomitas','\uD83C\uDF7F Palomitas','#fff3c4','#3a2a00')}
var construido=false;
function construir(){
 var W=w();if(!W||!W.setBlock)return false;
 if(window.__cineListo)return true;
 if(!W.WORLD||W.WORLD!=='pueblo')return false;
 var y=14,i;
 for(i=TAQ.x0;i<=TAQ.x1;i++){try{W.setBlock(i,y,TAQ.z1,4)}catch(e){}}
 try{W.setBlock(TAQ.x0,y,TAQ.z0,4);W.setBlock(TAQ.x1,y,TAQ.z0,4)}catch(e){}
 try{W.setBlock(TAQ.x0,y+1,TAQ.z0,4);W.setBlock(TAQ.x1,y+1,TAQ.z0,4)}catch(e){}
 try{W.setBlock(TAQ.x0,y+2,TAQ.z0,4);W.setBlock(TAQ.x1,y+2,TAQ.z0,4)}catch(e){}
 try{W.setBlock(TAQ.cx,y+3,TAQ.z0,4)}catch(e){}
 for(i=76;i<=78;i++){try{W.setBlock(i,14,183,4)}catch(e){}}
 window.__cineListo={taquilla:[TAQ.cx,TAQ.cz],palomitas:[PAL.cx,PAL.cz],sala:[SALA.x0,SALA.z0,SALA.x1,SALA.z1]};
 return true;
}
var fila=[];
function hacerFila(){
 var W=w();if(!W||!W.spawnMob||!construido)return;
 var vivos=0,i;for(i=0;i<fila.length;i++)if((W.mobs||[]).indexOf(fila[i])>=0)vivos++;
 if(vivos>=3)return;
 fila.length=0;
 var puestos=[[TAQ.cx+0.5,14,TAQ.z1+1.5],[TAQ.cx+0.5,14,TAQ.z1+3.5],[TAQ.cx+0.5,14,TAQ.z1+5.5]];
 for(i=0;i<puestos.length;i++){
  try{W.spawnMob('villager',puestos[i][0],puestos[i][1],puestos[i][2])}catch(e){continue}
  var ms=W.mobs||[];var m=ms[ms.length-1];
  if(m&&m.kind==='villager'){m.__fila=puestos[i];fila.push(m)}
 }
}
var peliMalla=null,peliTex=null;
function pelicula(){
 var W=w();if(!W||W.WORLD!=='pueblo'||window.__peliLista)return;
 var sc=null;try{sc=(W.mobs&&W.mobs[0]&&W.mobs[0].g&&W.mobs[0].g.parent)||(W.camera&&W.camera.parent)||null}catch(e){}
 if(!sc)return;
 try{
  var cv=document.createElement('canvas');cv.width=512;cv.height=160;
  var g2=cv.getContext('2d');
  peliTex=new THREE.CanvasTexture(cv);
  peliMalla=new THREE.Mesh(new THREE.PlaneGeometry(11,3.44),new THREE.MeshBasicMaterial({map:peliTex,side:THREE.DoubleSide}));
  peliMalla.position.set(CX,16.6,177.25);peliMalla.rotation.y=0;
  sc.add(peliMalla);
  window.__peliDibujar=function(){
   var t=Date.now()/1000,seg=Math.floor(t/4)%4;
   g2.fillStyle='#0a0a14';g2.fillRect(0,0,512,160);
   if(seg===0){g2.fillStyle='#2a6fb0';g2.fillRect(0,0,512,112);g2.fillStyle='#3f8f4f';g2.fillRect(0,112,512,48);
    var y=120-Math.abs(Math.sin(t*2))*70;g2.fillStyle='#d9a300';g2.fillRect(60+((t*60)%400),y,34,34);}
   else if(seg===1){g2.fillStyle='#f2c14e';g2.font='bold 54px system-ui';g2.textAlign='center';g2.fillText('MUNDO CUBOS',256,76);
    g2.font='bold 24px system-ui';g2.fillStyle='#fff';g2.fillText('El pueblo de los cubos',256,118);}
   else if(seg===2){g2.fillStyle='#0b1233';g2.fillRect(0,0,512,160);
    for(var i=0;i<70;i++){g2.fillStyle='#fff';g2.fillRect((i*97+t*20)%512,(i*53)%160,2,2)}
    g2.fillStyle='#f2c14e';g2.beginPath();g2.arc(400,50,20,0,6.3);g2.fill();}
   else {var c=['#c0392b','#27ae60','#2980b9','#8e44ad'][Math.floor(t)%4];g2.fillStyle=c;g2.fillRect(0,0,512,160);
    g2.fillStyle='#fff';g2.font='bold 40px system-ui';g2.textAlign='center';g2.fillText('Escena '+((Math.floor(t)%4)+1),256,95);}
   peliTex.needsUpdate=true;
  };
  window.__peliDibujar();
  clearInterval(window.__peliT);window.__peliT=setInterval(function(){try{window.__peliDibujar()}catch(e){}},250);
  window.__peliLista=true;
 }catch(e){}
}
var ultimoAviso=0,ultimoSpawn=0,ultimoBots=0;
function apartarBots(){
 try{
  var W=w();if(!W||!W.bots||!W.bots.length)return;
  var sp=[80,220];try{if(window.MUNDOS&&MUNDOS.spawn&&MUNDOS.spawn.pueblo)sp=MUNDOS.spawn.pueblo}catch(e){}
  for(var i=0;i<W.bots.length;i++){var b=W.bots[i];if(!b||typeof b.x!=='number')continue;
   var d=Math.hypot(b.x-sp[0],b.z-sp[1]);
   if(d<18){var lado=(i%2)?-1:1;b.x=sp[0]+lado*16;b.z=sp[1]-14;b.tx=b.x;b.tz=b.z;b.yaw=0;
    if(b.g){b.g.position.set(b.x,b.y,b.z);b.g.rotation.y=0}}
  }
 }catch(e){}
}
function tick(){
 try{
  var W=w();if(!W||!W.me)return;
  if(W.WORLD!=='pueblo')return;
  if(!construido){construido=construir();if(construido)setTimeout(hacerFila,1200);return}
  pelicula();
  if(performance.now()-ultimoBots>2000){ultimoBots=performance.now();apartarBots()}
  if(performance.now()-ultimoSpawn>3000){ultimoSpawn=performance.now();hacerFila()}
  for(var i=0;i<fila.length;i++){var m=fila[i];if(!m.__fila)continue;
   m.x=m.__fila[0];m.z=m.__fila[2];m.y=m.__fila[1];m.vy=0;m.yaw=Math.PI;m.ground=1;
   if(m.g){m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=Math.PI;m.g.visible=true}}
  var me=W.me;
  if(!bandera('mc_boleto')&&Math.hypot(me.x-TAQ.cx,me.z-TAQ.cz)<3.2){marcar('mc_boleto');chips();tip('Taquilla: aqu\u00ed tienes tu boleto del cine. Ya puedes entrar a la sala.')}
  var dentro=me.x>=SALA.x0&&me.x<=SALA.x1&&me.z>=SALA.z0&&me.z<=SALA.z1;
  if(dentro&&!bandera('mc_boleto')){
   me.x=CX;me.z=191.5;me.y=14.6;me.vy=0;
   if(performance.now()-ultimoAviso>2500){ultimoAviso=performance.now();tipFuerte('Sin boleto no se entra a la sala. La taquilla est\u00e1 en la plaza.')}
  }
  if(dentro&&bandera('mc_boleto')&&!bandera('mc_palomitas')&&Math.hypot(me.x-PAL.cx,me.z-PAL.cz)<2.6){marcar('mc_palomitas');chips();tip('Palomitas listas. Disfruta la pel\u00edcula.')}
 }catch(e){}
}
chips();
setTimeout(function(){try{tick()}catch(e){}},1500);
setInterval(tick,250);
window.__cine={get listo(){return !!window.__cineListo},get fila(){return fila.length},get boleto(){return bandera('mc_boleto')},get palomitas(){return bandera('mc_palomitas')},get peli(){return !!window.__peliLista},dar:function(){marcar('mc_boleto');chips()},quitar:function(){try{localStorage.removeItem('mc_boleto');localStorage.removeItem('mc_palomitas')}catch(e){}chips()}};
})();
