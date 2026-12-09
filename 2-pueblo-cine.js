/* Pueblo de Cubos - cine: taquilla, fila, boleto, puerta, palomitas y pelicula (v3, sala grande) */
(function(){
"use strict";
var CX=80,CZ=200;
var SALA={x0:74,x1:86,z0:168,z1:189};
var TAQ={x0:84,x1:86,z0:198,z1:199,cx:85,cz:198.5};
var PAL={cx:80,cz:189.5};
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
 c.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:78px;z-index:41;padding:4px 10px;border-radius:8px;background:'+bg+';color:'+fg+';font:800 12px system-ui;border:2px solid #7a4a12';
 document.body.appendChild(c);
}
function enMenu(){try{var nm=document.getElementById('nm');return !!(nm&&getComputedStyle(nm).display!=='none')}catch(e){return false}}
function guardiaMenu(){
 var abierto=enMenu(),ids=['cineBoleto','cinePalomitas','verTag'],i;
 for(i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(!e)continue;
  if(abierto){if(e.style.display!=='none'){e.setAttribute('data-antes',e.style.display||'');e.style.display='none'}}
  else if(e.style.display==='none'){e.style.display=e.getAttribute('data-antes')||''}
 }
}
function quitarChip(id){var e=document.getElementById(id);if(e&&e.parentNode)e.parentNode.removeChild(e)}
function mirando(ox,oz){
 var W=w();if(!W||!W.me)return false;
 var me=W.me,dx=ox-me.x,dz=oz-me.z,d=Math.sqrt(dx*dx+dz*dz);
 if(d>4.6)return false;
 var yaw=me.yaw||0,fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 if(d<0.001)return true;
 return (fx*dx+fz*dz)/d>0.82;
}
function chips(){
 if(enMenu()){quitarChip('cineBoleto');quitarChip('cinePalomitas');return}
 var W=w();
 if(!W||W.WORLD!=='pueblo'){quitarChip('cineBoleto');quitarChip('cinePalomitas');return}
 var me=W.me;
 var dentro=me&&me.x>=SALA.x0&&me.x<=SALA.x1&&me.z>=SALA.z0&&me.z<=SALA.z1;
 if(dentro){quitarChip('cineBoleto');quitarChip('cinePalomitas');return}
 var taq=mirando(TAQ.cx,TAQ.cz),pal=mirando(PAL.cx,PAL.cz);
 if(taq&&!bandera('mc_boleto')){quitarChip('cinePalomitas');chip('cineBoleto','\uD83C\uDF9F Boleto del cine','#f2c14e','#241a00');return}
 if(pal&&!bandera('mc_palomitas')){quitarChip('cineBoleto');chip('cinePalomitas','\uD83C\uDF7F Palomitas','#fff3c4','#3a2a00');return}
 quitarChip('cineBoleto');quitarChip('cinePalomitas');
}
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
 for(i=76;i<=78;i++){try{W.setBlock(i,16,189,4)}catch(e){}}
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
var peliMalla=null,peliTex=null,peliVideo=null;
var camPeli=null,renPeli=null,texCam=null,lienzoCam=null,camIdx=0,ultimoCambioCam=0,modoPeli='ninguno';
// v17: las 4 camaras de rodaje suben a 12 bloques sobre el piso (y=26) con poste, brazo e inclinacion
var CAMARAS=[
 {n:'plaza',          ancla:[94,214], m:[79,13.2,203]},
 {n:'plaza oeste',    ancla:[54,220], m:[82,13.2,205]},
 {n:'cine',           ancla:[73,190], m:[80,13.6,199]},
 {n:'camino de entrada', ancla:[82,233], m:[80,13.2,214]}
];
// v18: ninguna camara de rodaje se planta en el paso. Cada una cuelga del techo
// de un edificio (ancla), con un poste corto dentro de esa celda y un brazo que
// sale hacia su zona. El punto de filmacion p se calcula en la punta del brazo.
var ALTO_CAM=26, BRAZO_CAM=1.9;
function techoEn(x,z){
 var W=w(); if(!W||!W.get) return 13;
 for(var y=44;y>=0;y--){ try{ if(W.get(x,y,z)) return y; }catch(e){ break; } }
 return 13;
}
function esTecho(x,z){ return techoEn(x,z)>=18; }
// Si la celda ancla no esta cargada o no es un techo, se busca el techo mas
// cercano; si no hay, la camara espera. Nunca se planta un poste en el paso.
function buscarAncla(c){
 if(esTecho(c.ancla[0],c.ancla[1])) return c.ancla;
 var mejor=null;
 for(var r=1;r<=12;r++){
  for(var dx=-r;dx<=r;dx++)for(var dz=-r;dz<=r;dz++){
   if(Math.abs(dx)!==r&&Math.abs(dz)!==r) continue;
   var x=c.ancla[0]+dx,z=c.ancla[1]+dz;
   if(!esTecho(x,z)) continue;
   var d=Math.abs(dx)+Math.abs(dz), dm=Math.hypot(x-c.m[0],z-c.m[2]);
   if(dm>22) continue;
   if(!mejor||d<mejor.d) mejor={x:x,z:z,d:d};
  }
  if(mejor) break;
 }
 return mejor?[mejor.x,mejor.z]:null;
}
for(var _ci=0;_ci<CAMARAS.length;_ci++){
 var _c=CAMARAS[_ci], _a=_c.ancla;
 _c.base=Math.min(techoEn(_a[0],_a[1])+1, ALTO_CAM);
 _c.rot=Math.atan2(_c.m[0]-_a[0], _c.m[2]-_a[1]);
 _c.p=[_a[0]+0.5+Math.sin(_c.rot)*BRAZO_CAM, ALTO_CAM, _a[1]+0.5+Math.cos(_c.rot)*BRAZO_CAM];
}
function escenaPeli(){var W=w();try{return (W.camera&&W.camera.parent)||(W.mobs&&W.mobs[0]&&W.mobs[0].g&&W.mobs[0].g.parent)||null}catch(e){return null}}
function planoPeli(){
 var sc=escenaPeli();if(!sc)return null;
 if(peliMalla)return peliMalla;
 try{
  var mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
  peliMalla=new THREE.Mesh(new THREE.PlaneGeometry(11,3.44),mat);
  peliMalla.position.set(CX,17.2,167.25);peliMalla.rotation.y=0;
  sc.add(peliMalla);
 }catch(e){return null}
 return peliMalla;
}
function videoRespaldo(){
 var W=w();if(!W||W.WORLD!=='pueblo')return;
 var m=planoPeli();if(!m||peliVideo)return;
 try{
  var v=document.createElement('video');
  v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');
  v.style.cssText='position:fixed;left:-10px;top:-10px;width:2px;height:2px;opacity:0;pointer-events:none';
  try{
   var b64=window.__PELI_B64||'';var bin=atob(b64);var u8=new Uint8Array(bin.length);
   for(var bi=0;bi<bin.length;bi++)u8[bi]=bin.charCodeAt(bi);
   v.src=URL.createObjectURL(new Blob([u8],{type:'video/mp4'}));
  }catch(e){v.src='pelicula.mp4'}
  document.body.appendChild(v);
  peliVideo=v;peliTex=new THREE.VideoTexture(v);peliTex.minFilter=THREE.LinearFilter;peliTex.magFilter=THREE.LinearFilter;
  m.material.map=peliTex;m.material.needsUpdate=true;
  v.play().catch(function(){});
  modoPeli='video';
 }catch(e){}
}
var camsVis=[];
function construirCamaras(){
 var sc=escenaPeli();if(!sc||camsVis.length>=CAMARAS.length)return;
 var i, faltan=false;
 for(i=0;i<CAMARAS.length;i++){
  if(camsVis[i]) continue;
  var c=CAMARAS[i];
  var an=buscarAncla(c);
  if(!an){ faltan=true; continue; }          // sin techo cargado: espera, no poste
  if(an[0]!==c.ancla[0]||an[1]!==c.ancla[1]){
   c.ancla=[an[0],an[1]];
   c.base=Math.min(techoEn(an[0],an[1])+1,ALTO_CAM);
   c.rot=Math.atan2(c.m[0]-an[0],c.m[2]-an[1]);
   c.p=[an[0]+0.5+Math.sin(c.rot)*BRAZO_CAM, ALTO_CAM, an[1]+0.5+Math.cos(c.rot)*BRAZO_CAM];
  }
  var base=c.base, alto=ALTO_CAM-base, brazo=BRAZO_CAM;
  var g=new THREE.Group();
  var gris=new THREE.MeshBasicMaterial({color:0x9a9a9a});
  var acero=new THREE.MeshBasicMaterial({color:0x54585f});
  // placa de anclaje sobre el techo (dentro de la celda del edificio)
  var placa=new THREE.Mesh(new THREE.BoxGeometry(0.86,0.2,0.86),acero);
  placa.position.y=0.1;g.add(placa);
  // poste corto: solo dentro de la celda del techo, nunca en el paso
  if(alto>0.2){
   var poste=new THREE.Mesh(new THREE.BoxGeometry(0.26,alto,0.26),gris);
   poste.position.y=alto/2;g.add(poste);
  }
  // mensula: brazo horizontal hacia la zona
  var brazoM=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.16,brazo),gris);
  brazoM.position.set(0,ALTO_CAM-base-0.12,brazo/2);g.add(brazoM);
  var riostra=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.1,1.15),gris);
  riostra.position.set(0,ALTO_CAM-base-0.66,brazo*0.44);riostra.rotation.x=-0.62;g.add(riostra);
  var cab=new THREE.Group();cab.position.set(0,ALTO_CAM-base-0.5,brazo+0.42);g.add(cab);
  var caja=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0x262626}));
  var lente=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.42,0.16),new THREE.MeshBasicMaterial({color:0x7fd4ff}));
  lente.position.set(0,0,0.56);
  var luzMat=new THREE.MeshBasicMaterial({color:0x4a1010});
  var luz=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.34,0.34),luzMat);
  luz.position.set(0,0.68,0);
  cab.add(caja);cab.add(lente);cab.add(luz);
  g.add(cab);
  g.position.set(c.ancla[0]+0.5,base,c.ancla[1]+0.5);
  g.rotation.y=c.rot;
  cab.rotation.x=Math.atan2(ALTO_CAM-c.m[1],Math.hypot(c.p[0]-c.ancla[0],c.p[2]-c.ancla[1]));  // inclinada hacia su zona
  sc.add(g);
  camsVis[i]={g:g,luz:luzMat};
 }
 if(faltan) setTimeout(function(){ try{ construirCamaras(); }catch(e){} }, 1500);
}

function camaras(){
 var W=w();if(!W||W.WORLD!=='pueblo')return;
 var sc=escenaPeli();if(!sc)return;
 var m=planoPeli();if(!m)return;
 if(!renPeli){
  try{
   lienzoCam=document.createElement('canvas');lienzoCam.width=640;lienzoCam.height=200;
   renPeli=new THREE.WebGLRenderer({canvas:lienzoCam,antialias:false});
   renPeli.setSize(640,200,false);
   camPeli=new THREE.PerspectiveCamera(16,3.2,0.1,320);
   texCam=new THREE.CanvasTexture(lienzoCam);
   m.material.map=texCam;m.material.needsUpdate=true;
   modoPeli='camara';
  }catch(e){videoRespaldo();return}
 }
 var ahora=performance.now();
 if(!ultimoCambioCam||ahora-ultimoCambioCam>7000){ultimoCambioCam=ahora;camIdx=(camIdx+1)%CAMARAS.length}
 var c=CAMARAS[camIdx];
 try{
  camPeli.position.set(c.p[0],c.p[1],c.p[2]);
  camPeli.lookAt(c.m[0],c.m[1],c.m[2]);
  var propia=camsVis[camIdx]&&camsVis[camIdx].g;
  if(propia)propia.visible=false;
  renPeli.render(sc,camPeli);
  if(propia)propia.visible=true;
  texCam.needsUpdate=true;
 }catch(e){modoPeli='error:'+e.message}
}
var ultimoCamRender=0,ultimoAvisoCam=0,ultimoChips=0;
var ultimoAviso=0,ultimoSpawn=0,ultimoBots=0;
var pitchListo=false;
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
 try{guardiaMenu()}catch(e){}
 try{
  var W=w();if(!W||!W.me)return;
  if(W.WORLD!=='pueblo')return;
  if(!construido){construido=construir();if(construido)setTimeout(hacerFila,1200);return}
  if(performance.now()-ultimoCamRender>250){ultimoCamRender=performance.now();construirCamaras();camaras();if(modoPeli==='ninguno')videoRespaldo();
   var vi;for(vi=0;vi<camsVis.length;vi++){try{camsVis[vi].luz.color.setHex(vi===camIdx?0xff2020:0x4a1010)}catch(e){}}}
  if(!pitchListo){pitchListo=true;try{var sp0=[80,220];if(window.MUNDOS&&MUNDOS.spawn&&MUNDOS.spawn.pueblo)sp0=MUNDOS.spawn.pueblo;if(Math.hypot(me.x-sp0[0],me.z-sp0[1])<12&&Math.abs(me.pitch)<0.05)me.pitch=0.10}catch(e){}}
  if(performance.now()-ultimoChips>700){ultimoChips=performance.now();try{chips()}catch(e){}}
  if(performance.now()-ultimoBots>2000){ultimoBots=performance.now();apartarBots()}
  if(performance.now()-ultimoSpawn>3000){ultimoSpawn=performance.now();hacerFila()}
  for(var i=0;i<fila.length;i++){var m=fila[i];if(!m.__fila)continue;
   m.x=m.__fila[0];m.z=m.__fila[2];m.y=m.__fila[1];m.vy=0;m.yaw=Math.PI;m.ground=1;
   if(m.g){m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=Math.PI;m.g.visible=true}}
  var me=W.me;
  if(!bandera('mc_boleto')&&Math.hypot(me.x-TAQ.cx,me.z-TAQ.cz)<3.2){marcar('mc_boleto');chips();tip('Taquilla: aqu\u00ed tienes tu boleto del cine. Ya puedes entrar a la sala.')}
  var dentro=me.x>=SALA.x0&&me.x<=SALA.x1&&me.z>=SALA.z0&&me.z<=SALA.z1;
  if(dentro&&!bandera('mc_boleto')){
   me.x=CX;me.z=192.5;me.y=14.6;me.vy=0;
   if(performance.now()-ultimoAviso>2500){ultimoAviso=performance.now();tipFuerte('Sin boleto no se entra a la sala. La taquilla est\u00e1 en la plaza.')}
  }
  if(dentro&&bandera('mc_boleto')&&!bandera('mc_palomitas')&&Math.hypot(me.x-PAL.cx,me.z-PAL.cz)<2.6){marcar('mc_palomitas');chips();tip('Palomitas listas. Disfruta la pel\u00edcula.')}
  if(performance.now()-ultimoAvisoCam>3000){
   for(var ci=0;ci<CAMARAS.length;ci++){var cc=CAMARAS[ci];
    if(Math.hypot(me.x-cc.p[0],me.z-cc.p[2])<4.6){ultimoAvisoCam=performance.now();
     tip('C\u00e1mara de '+cc.n+(ci===camIdx?' \u00b7 transmitiendo':' \u00b7 en espera'));break}}
  }
 }catch(e){}
}
chips();
setTimeout(function(){try{tick()}catch(e){}},1500);
setInterval(tick,250);
window.__cine={get listo(){return !!window.__cineListo},get fila(){return fila.length},get boleto(){return bandera('mc_boleto')},get palomitas(){return bandera('mc_palomitas')},get peli(){return modoPeli},get camara(){return {modo:modoPeli,indice:camIdx,nombre:(CAMARAS[camIdx]||{}).n,visibles:camsVis.length}},dar:function(){marcar('mc_boleto');chips()},quitar:function(){try{localStorage.removeItem('mc_boleto');localStorage.removeItem('mc_palomitas')}catch(e){}chips()}};
})();
