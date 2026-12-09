/* Pueblo de Cubos - cine: taquilla, fila, boleto y puerta (v1) */
(function(){
"use strict";
var CX=80,CZ=200;
var SALA={x0:75,x1:85,z0:183,z1:189};
var TAQ={x0:84,x1:86,z0:192,z1:193,cx:85,cz:192.5};
function tip(t){try{var e=document.getElementById('tip');if(!e)return;e.textContent=t;e.style.opacity=1;clearTimeout(tip.t);tip.t=setTimeout(function(){e.style.opacity=0},3600)}catch(e){}}
function w(){return window.__w}
function boleto(){try{return localStorage.getItem('mc_boleto')==='1'}catch(e){return false}}
function darBoleto(){try{localStorage.setItem('mc_boleto','1')}catch(e){}window.__boleto=1;chip();}
function chip(){
 var c=document.getElementById('cineBoleto');
 if(!boleto()){if(c&&c.parentNode)c.parentNode.removeChild(c);return}
 if(c)return;
 c=document.createElement('div');c.id='cineBoleto';
 c.textContent='\uD83C\uDF9F Boleto del cine';
 c.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:41;padding:6px 12px;border-radius:8px;background:#f2c14e;color:#241a00;font:800 13px system-ui;border:2px solid #7a4a12';
 document.body.appendChild(c);
}
var construido=false;
function construir(){
 var W=w();if(!W||!W.setBlock)return false;
 if(window.__cineListo)return true;
 if(!W.WORLD||W.WORLD!=='pueblo')return false;
 var y=14,i;
 for(i=TAQ.x0;i<=TAQ.x1;i++){try{W.setBlock(i,y,TAQ.z1,4)}catch(e){}}          // mostrador
 try{W.setBlock(TAQ.x0,y,TAQ.z0,4);W.setBlock(TAQ.x1,y,TAQ.z0,4)}catch(e){}      // laterales
 try{W.setBlock(TAQ.x0,y+1,TAQ.z0,4);W.setBlock(TAQ.x1,y+1,TAQ.z0,4)}catch(e){}  // postes
 try{W.setBlock(TAQ.x0,y+2,TAQ.z0,4);W.setBlock(TAQ.x1,y+2,TAQ.z0,4)}catch(e){}
 try{W.setBlock(TAQ.cx,y+3,TAQ.z0,4)}catch(e){}                                  // dintel
 window.__cineListo={taquilla:[TAQ.cx,TAQ.cz],sala:[SALA.x0,SALA.z0,SALA.x1,SALA.z1]};
 return true;
}
var fila=[];
function hacerFila(){
 var W=w();if(!W||!W.spawnMob)return;
 if(!construido)return;
 var vivos=0;for(var j=0;j<fila.length;j++)if((W.mobs||[]).indexOf(fila[j])>=0)vivos++;
 if(vivos>=3)return;
 fila.length=0;
 var puestos=[[TAQ.cx+0.5,14,TAQ.z1+1.5],[TAQ.cx+0.5,14,TAQ.z1+3.5],[TAQ.cx+0.5,14,TAQ.z1+5.5]];
 for(var i=0;i<puestos.length;i++){
  try{W.spawnMob('villager',puestos[i][0],puestos[i][1],puestos[i][2])}catch(e){continue}
  var ms=W.mobs||[];var m=ms[ms.length-1];
  if(m&&m.kind==='villager'){m.__fila=puestos[i];fila.push(m)}
 }
}
var ultimoAviso=0,ultimoSpawn=0;
function tick(){
 try{
  var W=w();if(!W||!W.me)return;
  if(W.WORLD!=='pueblo')return;
  if(!construido){construido=construir();if(construido)setTimeout(hacerFila,1200);return}
  if(performance.now()-ultimoSpawn>3000){ultimoSpawn=performance.now();hacerFila()}
  for(var i=0;i<fila.length;i++){var m=fila[i];if(!m.__fila)continue;
   m.x=m.__fila[0];m.z=m.__fila[2];m.y=m.__fila[1];m.vy=0;m.yaw=Math.PI;m.ground=1;
   if(m.g){m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=Math.PI;m.g.visible=true}
  }
  var me=W.me;
  if(!boleto()&&Math.hypot(me.x-TAQ.cx,me.z-TAQ.cz)<3.2){darBoleto();tip('Taquilla: aqu\u00ed tienes tu boleto del cine. Ya puedes entrar a la sala.');}
  var dentro=me.x>=SALA.x0&&me.x<=SALA.x1&&me.z>=SALA.z0&&me.z<=SALA.z1;
  if(dentro&&!boleto()){
   me.x=CX;me.z=191.5;me.y=14.6;me.vy=0;
   if(performance.now()-ultimoAviso>2500){ultimoAviso=performance.now();tip('Sin boleto no se entra a la sala. La taquilla est\u00e1 en la plaza.')}
  }
 }catch(e){}
}
chip();
setTimeout(function(){try{tick()}catch(e){}},1500);
setInterval(tick,250);
window.__cine={get listo(){return !!window.__cineListo},get fila(){return fila.length},get boleto(){return boleto()},dar:darBoleto,quitar:function(){try{localStorage.removeItem('mc_boleto')}catch(e){}window.__boleto=0;chip()}};
})();
