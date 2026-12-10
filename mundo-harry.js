/* ============================================================================
   mundo-harry.js — Mundo "Harry Potter" para Mundo Cubos.

   Módulo aparte: NO toca index.html ni barras.js. Se registra solo al cargar
   (window.MUNDOS.gen.harry) y añade su mundo, su tarjeta, su barra y su HUD.

   Qué trae, todo propio de este módulo:
     - Castillo de Hogwarts: muralla, Gran Comedor con mesas y velas flotantes,
       torres con tejado, patio con fuente.
     - Campo de Quidditch con tres aros de oro y gradas.
     - Bosque Prohibido con claro de piedra.
     - Aldea de Hogsmeade con casitas.
     - Objetivo con victoria y derrota: destruir los 3 horrocruxes y derrotar
       a Voldemort.
     - Barra propia: varita (Expelliarmus), Expecto Patronum, poción, Mapa del
       Merodeador y Accio. Sin pico, hacha, pala ni bloques de obra.
     - Héroes propios (Harry, Hermione, Ron, Dumbledore) que pelean, y villanos
       propios (mortífagos, dementores, el basilisco y Voldemort).
     - Nada del motor: ni bots Mateo/Valeria/Santiago, ni animales, ni carteles
       de otros mundos, ni los drones ni las camaras de vigilancia que el motor
       monta por su cuenta (aqui se apagan antes de que se monten).
     - Rendimiento: cada personaje es UNA malla fusionada con colores por
       vertice y los 76 halos de luz son un solo objeto de puntos. Antes eran
       ~200 cajas sueltas y 77 sprites: los dibujos por fotograma bajan de ~219
       a ~70 en la misma vista.
   Determinista: misma semilla = mismo mundo byte a byte.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.gen&&M.gen.harry)return;
M.gen=M.gen||{};M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};
M.clima=M.clima||{};M.semillas=M.semillas||{};M.spawn=M.spawn||{};
M.lugares=M.lugares||{};M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};

var SX=320,SZ=320,SY=48;
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,CRISTALAZUL:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,
 LINTERNA:28,LUZ:29,PUERTA:30,PUERTAAB:31};

M.nombres.harry='Harry Potter';
M.mobs.harry={};
M.cielo.harry=0x33477a;
M.noche.harry=0x161c38;
M.clima.harry='clear';
M.semillas.harry=1997;

/* El motor monta drones y camaras de vigilancia en cualquier mundo que los
   declare en barras.js. Aqui no son de este mundo: se apagan antes de que
   drones.js y vigilancia.js se carguen (este modulo va antes en el index). */
try{
 if(M.drones)delete M.drones.harry;
 win.CUBOS_DRONES_AUTO=false;
 win.CUBOS_VIGILANCIA_AUTO=false;
}catch(e){}

var PAD=13;
var LUG={
 spawn:[160,300],
 puerta:[160,264],
 patio:[160,121],
 castillo:[160,80],
 comedor:[160,82],
 torre:[104,50],
 quidditch:[74,248],
 bosque:[262,244],
 claro:[270,262],
 aldea:[56,172]
};
M.spawn.harry=[LUG.spawn[0],LUG.spawn[1]];
M.lugares.harry={
 castillo:LUG.castillo,grancomedor:LUG.comedor,patio:LUG.patio,
 quidditch:LUG.quidditch,bosque:LUG.bosque,aldea:LUG.aldea
};

/* ------------------------------ azar determinista -------------------------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);
 t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}
function huella(w){var h=2166136261;for(var i=0;i<w.length;i++){h^=w[i];h=Math.imul(h,16777619)}
 return (h>>>0).toString(16)}

var LETREROS=[];
var LUCES=[];
var HU='';

/* ================================ EL MUNDO ================================= */
M.gen.harry=function(ctx){
 var W=ctx.world,HM=ctx.heightMap,IDX=ctx.idx;
 var sd=M.semilla('harry')|0,R=mulberry32((sd^0x51ed270b)>>>0);
 var x,y,z,i;
 LETREROS.length=0;LUCES.length=0;

 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function get(x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return -1;return W[IDX(x,y,z)]}
 function box(x0,y0,z0,x1,y1,z1,t){for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y,z,t)}
 function disco(cx,cz,r,yy,t,hola){for(var dx=-r;dx<=r;dx++)for(var dz=-r;dz<=r;dz++){if(dx*dx+dz*dz<=r*r&&(!hola||dx*dx+dz*dz>=hola*hola))put(cx+dx,yy,cz+dz,t)}}

 /* ---- 1. terreno: pradera llana, laderas en el borde ---- */
 W.fill(0);
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var n1=vn(x/52,z/52,sd+1),n2=vn(x/17,z/17,sd+2);
  var edge=Math.min(x,z,SX-1-x,SZ-1-z);
  var h=PAD;
  if(edge<14)h=PAD+Math.round((14-edge)*(0.55+0.5*n1));
  if(h>SY-8)h=SY-8;
  HM[z*SX+x]=h;
  for(y=0;y<=h;y++)put(x,y,z,y===h?(h>PAD+1?B.PIEDRA:(n2>0.72?B.TIERRA:B.PASTO)):B.TIERRA);
 }

 /* ---- 2. camino de piedra: entrada -> castillo ---- */
 for(z=140;z<=306;z++)for(x=156;x<=164;x++)put(x,PAD,z,B.ADOQUIN);
 for(z=138;z<=148;z++)for(x=150;x<=170;x++)put(x,PAD,z,B.ADOQUIN);

 /* ---- 3. muralla del castillo ---- */
 var M0={x0:96,z0:44,x1:224,z1:140};
 function muro(x0,z0,x1,z1,h0,h1,t){
  for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++){
   var borde=(x===x0||x===x1||z===z0||z===z1);
   if(!borde)continue;
   for(y=h0;y<=h1;y++)put(x,y,z,t);
  }
 }
 muro(M0.x0,M0.z0,M0.x1,M0.z1,14,22,B.SBRICK);
 for(x=M0.x0;x<=M0.x1;x++)for(z=M0.z0;z<=M0.z1;z++){
  if(x!==M0.x0&&x!==M0.x1&&z!==M0.z0&&z!==M0.z1)continue;
  if(((x+z)&1)===0)put(x,23,z,B.SBRICK);
 }
 for(x=152;x<=168;x++)for(y=14;y<=17;y++){put(x,y,138,B.AIRE);put(x,y,139,B.AIRE);put(x,y,140,B.AIRE)}
 for(x=152;x<=168;x++){put(x,18,138,B.SBRICK);put(x,19,138,B.SBRICK);put(x,20,138,B.SBRICK)}
 put(151,15,137,B.ANTORCHA);put(169,15,137,B.ANTORCHA);
 LUCES.push({x:151.5,y:15.5,z:137.5,tipo:'antorcha'});
 LUCES.push({x:169.5,y:15.5,z:137.5,tipo:'antorcha'});
 for(x=100;x<=220;x++)for(z=106;z<=136;z++)put(x,PAD,z,B.ADOQUIN);

 /* ---- 4. Gran Comedor ---- */
 var G={x0:120,z0:58,x1:200,z1:104};
 muro(G.x0,G.z0,G.x1,G.z1,14,21,B.ADOQUIN);
 for(x=G.x0;x<=G.x1;x++)for(z=G.z0;z<=G.z1;z++)put(x,22,z,B.PIEDRA);
 for(x=G.x0;x<=G.x1;x++){put(x,23,G.z0,B.SBRICK);put(x,23,G.z1,B.SBRICK)}
 for(z=G.z0;z<=G.z1;z++){put(G.x0,23,z,B.SBRICK);put(G.x1,23,z,B.SBRICK)}
 for(x=156;x<=164;x++)for(y=14;y<=17;y++)put(x,y,G.z1,B.AIRE);
 put(160,18,G.z1,B.SBRICK);
 for(x=128;x<=192;x+=8){put(x,17,G.z0,B.CRISTALAZUL);put(x,18,G.z0,B.CRISTALAZUL);put(x,17,G.z1,B.CRISTALAZUL)}
 for(z=66;z<=98;z+=8){put(G.x0,17,z,B.CRISTALAZUL);put(G.x1,17,z,B.CRISTALAZUL)}
 for(x=G.x0+1;x<G.x1;x++)for(z=G.z0+1;z<G.z1;z++)put(x,PAD,z,(x>=154&&x<=166)?B.SBRICK:B.ADOQUIN);
 for(z=68;z<=98;z+=6){
  for(x=130;x<=148;x++)put(x,14,z,B.TABLON);
  for(x=172;x<=190;x++)put(x,14,z,B.TABLON);
 }
 for(x=136;x<=184;x++){put(x,14,62,B.TABLON);put(x,14,63,B.MADERAOSC)}
 put(160,14,60,B.MADERAOSC);put(160,15,60,B.MADERAOSC);
 for(z=70;z<=90;z+=10){put(121,17,z,B.TERRACOTA);put(121,18,z,B.TERRACOTA);put(199,17,z,B.TERRACOTA);put(199,18,z,B.TERRACOTA)}
 for(x=128;x<=192;x+=16){for(z=66;z<=98;z+=16){put(x,19,z,B.ANTORCHA);LUCES.push({x:x+0.5,y:19.5,z:z+0.5,tipo:'vela'})}}
 for(x=140;x<=180;x+=10){for(z=70;z<=96;z+=9){LUCES.push({x:x+0.5,y:17.6+((x+z)%3)*0.5,z:z+0.5,tipo:'vela'})}}

 /* ---- 5. torres ---- */
 function torre(cx,cz,r,alto,mat,techo){
  var yy,dx,dz;
  for(yy=14;yy<=alto;yy++)for(dx=-r;dx<=r;dx++)for(dz=-r;dz<=r;dz++){
   var d=Math.sqrt(dx*dx+dz*dz);
   if(d<=r&&d>=r-1)put(cx+dx,yy,cz+dz,mat);
  }
  for(yy=0;yy<5;yy++){var rr=Math.max(1,r-yy);disco(cx,cz,rr,alto+1+yy,techo)}
  put(cx,alto+6,cz,B.ORO);
  LUCES.push({x:cx+0.5,y:alto+5.4,z:cz+0.5,tipo:'antorcha'});
  for(yy=18;yy<=alto-2;yy+=4){put(cx+r,yy,cz,B.CRISTALAZUL);put(cx-r,yy,cz,B.CRISTALAZUL);put(cx,yy,cz+r,B.CRISTALAZUL);put(cx,yy,cz-r,B.CRISTALAZUL)}
 }
 torre(102,50,4,34,B.SBRICK,B.TERRACOTA);
 torre(218,50,4,34,B.SBRICK,B.TERRACOTA);
 torre(102,134,4,28,B.SBRICK,B.TERRACOTA);
 torre(218,134,4,28,B.SBRICK,B.TERRACOTA);
 torre(160,50,5,38,B.ADOQUIN,B.TERRACOTA);
 torre(146,138,3,26,B.SBRICK,B.TERRACOTA);
 torre(174,138,3,26,B.SBRICK,B.TERRACOTA);

 /* ---- 6. patio: fuente ---- */
 for(var fx=-3;fx<=3;fx++)for(var fz=-3;fz<=3;fz++){
  var fd=Math.sqrt(fx*fx+fz*fz);
  if(fd>2.2&&fd<=3.2)put(160+fx,14,120+fz,B.MARMOL);
  else if(fd<=2.2)put(160+fx,PAD,120+fz,B.CRISTALAZUL);
 }
 put(160,15,120,B.MARMOL);put(160,16,120,B.CRISTALAZUL);put(160,17,120,B.MARMOL);
 LUCES.push({x:160.5,y:17.5,z:120.5,tipo:'agua'});

 /* ---- 7. campo de Quidditch ---- */
 var Q={x0:38,z0:208,x1:112,z1:288};
 for(x=Q.x0;x<=Q.x1;x++)for(z=Q.z0;z<=Q.z1;z++){
  var ex=(x-75)/37,ez=(z-248)/40;
  if(ex*ex+ez*ez<=1)put(x,PAD,z,B.PASTO);
 }
 for(var a=0;a<720;a++){
  var an=a*Math.PI/180;
  var lx=Math.round(75+37*Math.cos(an)),lz=Math.round(248+40*Math.sin(an));
  put(lx,PAD,lz,B.NIEVE);
 }
 for(a=0;a<360;a+=6){var ca=a*Math.PI/180;put(Math.round(75+7*Math.cos(ca)),PAD,Math.round(248+7*Math.sin(ca)),B.NIEVE)}
 function aro(cx,cy,cz){
  var k;
  for(k=0;k<48;k++){var t2=k*Math.PI/24;var rx=Math.round(cx+3.2*Math.cos(t2)),ry=Math.round(cy+3.2*Math.sin(t2));
   put(rx,ry,cz,B.ORO);put(rx,ry,cz+1,B.ORO)}
  for(var ay=14;ay<cy-3;ay++)put(cx,ay,cz,B.MADERAOSC);
 }
 aro(56,19,218);aro(75,22,216);aro(94,19,218);
 for(i=0;i<3;i++){
  var sx=Q.x1-4+i*2;
  for(z=Q.z0+4;z<=Q.z1-4;z++)for(y=14;y<=14+i;y++)put(sx,y,z,B.TABLON);
 }
 put(75,14,286,B.MADERAOSC);put(75,15,286,B.MADERAOSC);put(75,16,286,B.TERRACOTA);

 /* ---- 8. Bosque Prohibido ---- */
 for(z=180;z<=312;z++)for(x=208;x<=312;x++){
  if(x<0||z<0||x>=SX||z>=SZ)continue;
  var fdist=Math.hypot(x-270,z-262);
  if(fdist<9)continue;
  if(sh(x,z,sd+7)>0.5){
   var th=4+Math.floor(sh(x,z,sd+8)*4);
   var base=PAD;
   for(y=1;y<=th;y++)put(x,base+y,z,B.TRONCO);
   for(var lx2=-2;lx2<=2;lx2++)for(var lz2=-2;lz2<=2;lz2++)for(var ly=0;ly<=2;ly++){
    if(Math.abs(lx2)+Math.abs(lz2)+ly>3)continue;
    if(sh(x+lx2,z+lz2,sd+9+ly)<0.35)continue;
    put(x+lx2,base+th-1+ly,z+lz2,B.HOJAS);
   }
  }else put(x,PAD,z,B.TIERRA);
 }
 for(var cdx=-8;cdx<=8;cdx++)for(var cdz=-8;cdz<=8;cdz++){
  var cd=Math.sqrt(cdx*cdx+cdz*cdz);
  if(cd<=8)put(270+cdx,PAD,262+cdz,B.ADOQUIN);
  if(cd>6.6&&cd<=8)put(270+cdx,14,262+cdz,B.MARMOL);
 }
 put(270,14,262,B.MARMOL);put(270,15,262,B.MARMOL);
 LUCES.push({x:270.5,y:16,z:262.5,tipo:'magia'});

 /* ---- 9. Hogsmeade ---- */
 function casa(x0,z0,w,d){
  var x1=x0+w-1,z1=z0+d-1;
  for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++){
   put(x,PAD,z,B.TABLON);
   for(y=14;y<=16;y++){
    var bd=(x===x0||x===x1||z===z0||z===z1);
    if(bd)put(x,y,z,((x===x0||x===x1)&&(z===z0||z===z1))?B.MADERAOSC:B.LADRILLO);
   }
  }
  var mx=x0+((w/2)|0),mz=z1;
  put(mx,14,mz,B.AIRE);put(mx,15,mz,B.AIRE);
  for(var k2=0;k2<3;k2++){
   for(x=x0-1+k2;x<=x1+1-k2;x++)for(z=z0-1+k2;z<=z1+1-k2;z++)put(x,17+k2,z,B.TERRACOTA);
  }
  put(x0,18,z0,B.ANTORCHA);LUCES.push({x:x0+0.5,y:18.5,z:z0+0.5,tipo:'antorcha'});
 }
 casa(42,152,9,7);casa(62,166,10,8);casa(38,188,8,7);casa(64,196,9,7);
 for(x=48;x<=72;x++)for(z=176;z<=186;z++)put(x,PAD,z,B.ADOQUIN);

 /* ---- 10. faroles del patio y del camino ---- */
 for(x=104;x<=216;x+=8){put(x,14,136,B.MARMOL);LUCES.push({x:x+0.5,y:15,z:136.5,tipo:'farol'})}
 for(z=150;z<=256;z+=14){
  put(150,14,z,B.MADERAOSC);put(150,15,z,B.ANTORCHA);LUCES.push({x:150.5,y:15.5,z:z+0.5,tipo:'farol'});
  put(170,14,z,B.MADERAOSC);put(170,15,z,B.ANTORCHA);LUCES.push({x:170.5,y:15.5,z:z+0.5,tipo:'farol'});
 }

 /* ---- 11. carteles del mundo ---- */
 LETREROS.push({t:'HOGWARTS',sub:'Colegio de Magia y Hechicería',x:160,y:20.4,z:141.15,w:18,h:4.4,rot:0});
 LETREROS.push({t:'GRAN COMEDOR',sub:'',x:160,y:19.6,z:59.1,w:11,h:2.8,rot:0});
 LETREROS.push({t:'QUIDDITCH',sub:'',x:75,y:16.5,z:292,w:10,h:2.4,rot:Math.PI,rot:0});
 LETREROS.push({t:'BOSQUE PROHIBIDO',sub:'',x:208,y:16,z:236,w:12,h:2.6,rot:-Math.PI/2});

 HU=huella(W);
 M.spawn.harry=[LUG.spawn[0],LUG.spawn[1]];
 M.yaGenerado.harry=true;
 win.__harryHuella=HU;
 win.__harryLetreros=LETREROS;
 win.__harryLuces=LUCES;
};

/* ================================ AMBIENTE ================================= */
var RT={listo:false,grupo:null,halos:[],halosPts:null,luna:null,estrellas:null,niebla:0};

function mundoActual(){try{return (window.__w&&window.__w.WORLD)||''}catch(e){return ''}}
function escena(){try{return window.__w.camera.parent}catch(e){return null}}

function texturaHalo(){
 var cv=document.createElement('canvas');cv.width=128;cv.height=128;
 var g=cv.getContext('2d');
 var gr=g.createRadialGradient(64,64,2,64,64,62);
 gr.addColorStop(0,'rgba(255,255,255,1)');
 gr.addColorStop(0.35,'rgba(255,240,200,0.55)');
 gr.addColorStop(1,'rgba(255,220,150,0)');
 g.fillStyle=gr;g.fillRect(0,0,128,128);
 var t=new THREE.CanvasTexture(cv);t.magFilter=THREE.LinearFilter;return t;
}

function cartel(L){
 var cv=document.createElement('canvas');cv.width=1024;cv.height=256;
 var g=cv.getContext('2d');
 g.clearRect(0,0,1024,256);
 g.fillStyle='rgba(12,16,30,0.82)';
 g.fillRect(0,0,1024,256);
 g.strokeStyle='#c8a44a';g.lineWidth=10;g.strokeRect(8,8,1008,240);
 g.fillStyle='#f2e6c2';g.textAlign='center';
 g.font='900 150px "Arial Narrow",Arial,sans-serif';
 var fs=150,ancho=g.measureText(L.t).width;
 if(ancho>930){fs=Math.max(72,Math.floor(150*930/ancho));g.font='900 '+fs+'px "Arial Narrow",Arial,sans-serif'}
 g.fillText(L.t,512,L.sub?128:160);
 if(L.sub){g.font='700 44px Arial,sans-serif';g.fillStyle='#c8a44a';g.fillText(L.sub,512,206)}
 var tex=new THREE.CanvasTexture(cv);tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;
 var malla=new THREE.Mesh(new THREE.PlaneGeometry(L.w,L.h),
  new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));
 malla.position.set(L.x,L.y,L.z);malla.rotation.y=L.rot||0;
 (RT.grupo||escena()).add(malla);
 return malla;
}

function crearHalos(){
 var n=LUCES.length,i;
 if(!n)return;
 var pos=new Float32Array(n*3),col=new Float32Array(n*3),tam=new Float32Array(n),fas=new Float32Array(n);
 var c=new THREE.Color();
 for(i=0;i<n;i++){
  var L=LUCES[i];
  var hex=L.tipo==='magia'?0x9fd8ff:(L.tipo==='agua'?0x7fc8ff:(L.tipo==='vela'?0xffd9a0:0xffb066));
  c.setHex(hex);
  pos[i*3]=L.x;pos[i*3+1]=L.y;pos[i*3+2]=L.z;
  col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
  tam[i]=L.tipo==='magia'?6:(L.tipo==='agua'?4.5:3);
  fas[i]=0.6+Math.random()*0.8;
  RT.halos.push({x:L.x,y:L.y,z:L.z,tam:tam[i]});
 }
 var geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 geo.setAttribute('aColor',new THREE.BufferAttribute(col,3));
 geo.setAttribute('aTam',new THREE.BufferAttribute(tam,1));
 geo.setAttribute('aFase',new THREE.BufferAttribute(fas,1));
 var mat=new THREE.ShaderMaterial({
  uniforms:{uTime:{value:0},uTex:{value:texturaHalo()},uEscala:{value:800},
   uNebCerca:{value:10},uNebLejos:{value:96}},
  vertexShader:[
   'attribute vec3 aColor;attribute float aTam;attribute float aFase;',
   'uniform float uTime;uniform float uEscala;uniform float uNebCerca;uniform float uNebLejos;',
   'varying vec3 vColor;varying float vAlfa;',
   'void main(){',
   ' vColor=aColor;',
   ' float pulso=0.72+0.28*sin(uTime*aFase*2.7+aFase*6.0);',
   ' vAlfa=clamp(pulso,0.25,1.0);',
   ' float s=aTam*(0.94+0.08*sin(uTime*aFase*2.1+aFase*6.0));',
   ' vec4 mv=modelViewMatrix*vec4(position,1.0);',
   ' float d=max(0.001,-mv.z);',
   ' vAlfa*=1.0-clamp((d-uNebCerca)/max(0.001,uNebLejos-uNebCerca),0.0,1.0);',
   ' gl_PointSize=max(1.0,s*uEscala/d);',
   ' gl_Position=projectionMatrix*mv;',
   '}'].join('\n'),
  fragmentShader:[
   'uniform sampler2D uTex;varying vec3 vColor;varying float vAlfa;',
   'void main(){',
   ' vec4 tx=texture2D(uTex,gl_PointCoord);',
   ' gl_FragColor=vec4(vColor*tx.rgb,tx.a*vAlfa*0.85);',
   '}'].join('\n'),
  transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
 });
 var pts=new THREE.Points(geo,mat);
 pts.frustumCulled=false;
 RT.grupo.add(pts);
 RT.halosPts=pts;
}

function crearLuna(){
 var cv=document.createElement('canvas');cv.width=128;cv.height=128;
 var g=cv.getContext('2d');
 var gr=g.createRadialGradient(64,64,10,64,64,62);
 gr.addColorStop(0,'rgba(240,244,255,0.95)');
 gr.addColorStop(0.55,'rgba(200,215,255,0.35)');
 gr.addColorStop(1,'rgba(160,180,255,0)');
 g.fillStyle=gr;g.fillRect(0,0,128,128);
 var tex=new THREE.CanvasTexture(cv);
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false}));
 sp.scale.set(60,60,1);
 (RT.grupo||escena()).add(sp);
 RT.luna=sp;
}

function arrancar(){
 var W=window.__w;
 if(!W||!W.WORLD||!W.camera){setTimeout(arrancar,250);return}
 if(mundoActual()!=='harry')return;
 if(RT.listo)return;
 var scene=W.camera.parent;
 if(!scene||typeof THREE==='undefined'){setTimeout(arrancar,300);return}
 RT.listo=true;
 RT.grupo=new THREE.Group();scene.add(RT.grupo);
 var i;

 try{if(W.setWeather)W.setWeather('clear')}catch(e){}
 crearLuna();crearHalos();
 var Ls=(window.__harryLetreros||[]);
 for(i=0;i<Ls.length;i++){try{cartel(Ls[i])}catch(e){}}

 // salida: en el camino, mirando al castillo
 try{var me0=W.me;me0.x=LUG.spawn[0]+.5;me0.y=PAD+1.2;me0.z=LUG.spawn[1]+.5;
  me0.yaw=0;me0.pitch=0.02;me0.vx=0;me0.vy=0;me0.vz=0}catch(e){}

 try{juegoArrancar()}catch(e){}

 var t0=performance.now();
 function paso(t){
  var dt=Math.min(0.05,(t-t0)/1000);t0=t;
  try{tick(dt,t/1000)}catch(e){}
  requestAnimationFrame(paso);
 }
 requestAnimationFrame(paso);
}

/* etiquetas de nombre: tamaño estable y sin tapar la pantalla de cerca */
function ajustarEtiquetas(me){
 if(!me)return;
 var i,o,d,k;
 for(i=0;i<J.heroes.length;i++){
  o=J.heroes[i];if(!o.sp)continue;
  d=Math.hypot(me.x-o.x,me.z-o.z);
  k=Math.max(0.42,Math.min(1.25,d/15));
  o.sp.scale.set(1.45*k,0.36*k,1);
  o.sp.visible=d<30&&!o.caido;
 }
 for(i=0;i<J.bichos.length;i++){
  o=J.bichos[i];if(!o.sp)continue;
  d=Math.hypot(me.x-o.x,me.z-o.z);
  k=Math.max(0.42,Math.min(1.25,d/15));
  o.sp.scale.set(1.6*k,0.4*k,1);
  o.sp.visible=d<32&&o.hp>0;
 }
}

function tick(dt,t){
 var W=window.__w;if(!W||mundoActual()!=='harry')return;
 var scene=W.camera&&W.camera.parent;
 var me=W.me,i;
 ajustarEtiquetas(me);

 // cielo de atardecer: azul violáceo, niebla corta
 if(scene&&scene.fog){scene.fog.near=10;scene.fog.far=96;
   /* el motor cambia el color del cielo por su ciclo de luz: este mundo es de noche siempre */
   if(scene.fog.color.getHex()!==M.noche.harry)scene.fog.color.setHex(M.noche.harry);
   if(scene.background&&scene.background.isColor&&scene.background.getHex()!==M.noche.harry)scene.background.setHex(M.noche.harry);}
 try{if(W.uLight){if(W.uLight.value<0.74)W.uLight.value=0.74;if(W.uLight.value>0.88)W.uLight.value=0.88}}catch(e){}
 if(RT.luna&&W.camera){
  var cp=W.camera.position;
  RT.luna.position.set(cp.x-110,cp.y+140,cp.z-170);
 }
 if(RT.halosPts){
  var uh=RT.halosPts.material.uniforms;
  uh.uTime.value=t;
  uh.uEscala.value=(window.innerHeight*(window.devicePixelRatio||1)*0.5)/Math.tan(((W.camera.fov||75))*Math.PI/360);
  if(scene&&scene.fog){uh.uNebCerca.value=scene.fog.near;uh.uNebLejos.value=scene.fog.far}
 }
 try{juegoTick(dt,t)}catch(e){}
}

/* =============================== JUEGO ====================================
   Harry Potter, completo y jugable:
     - Objetivo: destruir los 3 horrocruxes y derrotar a Voldemort.
     - Barra propia con varita y hechizos, toda con función real.
     - Héroes que pelean contigo y villanos propios con sus ataques.
     - Se puede perder: si tu vida llega a cero, cae el mundo.
   ========================================================================= */
var J={on:false,idBicho:1,municionDron:48,ultimoDisparoDron:0,estado:'juego',horrocruxes:0,muertes:0,voldemort:false,
 t:0,tic:0,avisoT:0,ultimoUso:0,manoSel:-1,mano:null,
 hud:null,btn:null,msg:null,over:null,interact:null,
 pociones:2,patronumCd:0,proyectiles:[],chispas:[],heroes:[],bichos:[],
 objetivo:0,voldemortM:null};

var ITEM={varita:900,patronum:901,pocion:902,mapa:903,accio:904};
var BARRA=[900,901,902,903,904,0,0,0,0];

/* ------------------------------- iconos ---------------------------------- */
function px(g,u,color,x,y,w,h){g.fillStyle=color;g.fillRect(x*u,y*u,w*u,h*u)}
function iconoBarra(t){
 var cv=document.createElement('canvas');cv.width=16;cv.height=16;
 var g=cv.getContext('2d');var u=1;
 if(t===900){ // varita
  px(g,u,'#5a3a18',4,10,2,4);px(g,u,'#6b4620',5,9,2,3);
  px(g,u,'#d8c07a',6,8,2,2);px(g,u,'#e8d79a',7,6,2,2);px(g,u,'#fff2c0',8,4,2,2);px(g,u,'#fffbe0',9,3,1,1);
  px(g,u,'#8a6a2a',4,12,3,1);
 }else if(t===901){ // patronum: ciervo de luz
  px(g,u,'#cfe8ff',7,4,2,3);px(g,u,'#eaf6ff',6,3,4,2);
  px(g,u,'#cfe8ff',4,3,2,1);px(g,u,'#cfe8ff',10,3,2,1);
  px(g,u,'#eaf6ff',7,7,2,5);px(g,u,'#cfe8ff',6,9,4,1);px(g,u,'#cfe8ff',8,11,1,3);
  px(g,u,'#a8d8ff',5,12,1,2);px(g,u,'#a8d8ff',10,12,1,2);
 }else if(t===902){ // poción
  px(g,u,'#8a5a2a',7,2,2,2);px(g,u,'#c8b25a',6,1,4,1);
  px(g,u,'#cfe0ff',6,4,4,2);px(g,u,'#7fd48a',5,6,6,5);px(g,u,'#4fae58',5,10,6,2);
  px(g,u,'#bff0c8',6,7,1,1);px(g,u,'#bff0c8',9,8,1,1);
 }else if(t===903){ // mapa del merodeador
  px(g,u,'#e8dcc0',3,3,10,10);px(g,u,'#b8a888',3,3,10,1);px(g,u,'#b8a888',3,12,10,1);
  px(g,u,'#8a6a3a',4,5,2,1);px(g,u,'#8a6a3a',7,7,3,1);px(g,u,'#8a6a3a',5,9,4,1);
  px(g,u,'#a83232',10,5,2,2);
 }else if(t===904){ // accio: mano y estela
  px(g,u,'#e8c8a0',6,8,4,4);px(g,u,'#d8b088',5,9,1,2);px(g,u,'#d8b088',10,9,1,2);px(g,u,'#d8b088',7,7,1,1);px(g,u,'#d8b088',9,7,1,1);
  px(g,u,'#8fd8ff',2,4,2,2);px(g,u,'#bfeaff',3,6,2,2);px(g,u,'#8fd8ff',2,8,2,2);
 }
 return cv.toDataURL('image/png');
}
var ICONOS={};
ICONOS[900]=iconoBarra(900);ICONOS[901]=iconoBarra(901);ICONOS[902]=iconoBarra(902);
ICONOS[903]=iconoBarra(903);ICONOS[904]=iconoBarra(904);

/* --------------------------------- HUD ----------------------------------- */
function crearHUD(){
 if(J.hud)return;
 var d=document.createElement('div');d.id='hpHud';
 d.style.cssText='position:fixed;left:8px;top:218px;z-index:7;font:800 12px/16px system-ui,sans-serif;'+
  'color:#f0e6d0;background:rgba(10,12,26,.86);border:2px solid #4a3a6a;border-radius:9px;'+
  'padding:7px 9px;max-width:198px;pointer-events:none;text-shadow:1px 1px 0 #000';
 document.body.appendChild(d);J.hud=d;

 var b=document.createElement('button');b.id='hpBtn';
 b.style.cssText='position:fixed;left:14px;bottom:296px;z-index:9;min-width:96px;height:56px;'+
  'padding:0 14px;font:900 15px system-ui,sans-serif;border:4px solid #2a1a3a;border-radius:28px;'+
  'background:#5a2a8a;color:#fff;touch-action:manipulation;box-shadow:0 3px 0 #0007';
 b.textContent='ACCIÓN';
 b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();accion()});
 b.addEventListener('touchstart',function(e){e.preventDefault();e.stopPropagation();accion()},{passive:false});
 document.body.appendChild(b);J.btn=b;

 var m=document.createElement('div');m.id='hpMsg';
 /* los avisos van en la columna izquierda, debajo del panel: ni en el centro de
    la pantalla ni encima del minimapa */
 m.style.cssText='position:fixed;left:8px;top:370px;z-index:8;'+
  'font:800 12px/16px system-ui,sans-serif;color:#fff;background:rgba(16,10,30,.92);'+
  'border:2px solid #6a4aa0;border-radius:8px;padding:6px 9px;max-width:198px;text-align:left;'+
  'opacity:0;transition:opacity .3s;pointer-events:none;text-shadow:1px 1px 0 #000';
 document.body.appendChild(m);J.msg=m;

 var o=document.createElement('div');o.id='hpOver';
 o.style.cssText='position:fixed;inset:0;z-index:30;display:none;flex-direction:column;'+
  'align-items:center;justify-content:center;gap:12px;background:rgba(6,6,14,.94);'+
  'font-family:system-ui,sans-serif;color:#f0e6d0;text-align:center;padding:24px';
 o.innerHTML='<div id="hpOverT" style="font:900 34px/38px system-ui;letter-spacing:2px"></div>'+
  '<div id="hpOverS" style="font:700 15px/21px system-ui;color:#b9b2c6;max-width:300px"></div>'+
  '<button id="hpOverB" style="margin-top:8px;padding:14px 22px;font:900 16px system-ui;'+
  'border:4px solid #2a1a3a;border-radius:10px;background:#5a2a8a;color:#fff;touch-action:manipulation">'+
  'Jugar otra vez</button>';
 document.body.appendChild(o);J.over=o;
 o.querySelector('#hpOverB').addEventListener('click',function(e){e.preventDefault();reiniciar()});
}

function aviso(txt,seg){
 if(!J.msg)return;
 J.msg.textContent=txt;J.msg.style.opacity=1;J.avisoT=seg||2.4;
}

function actualizarHUD(){
 if(!J.hud)return;
 var W=window.__w,me=W&&W.me;if(!me)return;
 var hp=Math.max(0,Math.round(me.hp));
 var ob=J.objetivo===0?'Destruye los 3 horrocruxes':
        J.objetivo===1?'Los horrocruxes están rotos. Derrota a Voldemort':
        'El mundo está a salvo';
 var v='<div style="color:#c8a44a;font-size:10px;letter-spacing:1px">HARRY POTTER</div>'+
  '<div style="color:#e8d79a;font-size:11px;line-height:14px;margin:1px 0 4px">'+ob+'</div>'+
  '<div>Horrocruxes '+J.horrocruxes+'/3 &nbsp;·&nbsp; Pócimas '+J.pociones+'</div>'+
  '<div>Villanos '+J.bichos.length+' &nbsp;·&nbsp; Caídos '+J.muertes+'</div>'+
  '<div style="font-size:11px;color:#b9a8d8">Héroes en pie '+heroesVivos()+'/4</div>'+
  '<div style="margin-top:4px">VIDA '+hp+'/20</div>'+
  '<div style="height:6px;background:#241a30;border-radius:3px;overflow:hidden;margin-top:2px">'+
  '<div style="height:6px;width:'+(hp*5)+'%;background:'+(hp>10?'#7a4ac8':hp>4?'#c8781e':'#d02020')+'"></div></div>';
 J.hud.innerHTML=v;
 try{if(J.msg){var rb=J.hud.getBoundingClientRect();J.msg.style.top=Math.round(rb.bottom+6)+'px'}}catch(e){}
}

function actualizarBoton(){
 if(!J.btn)return;
 var txt='ACCIÓN';
 if(J.interact){
  txt=J.interact.tipo==='horrocruxe'?'DESTRUIR':J.interact.tipo==='heroe'?'HABLAR':'USAR';
 }else{
  var W=window.__w,sel=W&&W.me?W.me.hot[W.me.slot]:0;
  txt=sel===900?'EXPECTO':sel===901?'PATRONUM':sel===902?'CURAR':sel===903?'MAPA':sel===904?'ACCIO':'ACCIÓN';
 }
 if(J.btn.textContent!==txt)J.btn.textContent=txt;
 J.btn.style.background=J.interact?'#2f6a4a':'#5a2a8a';
}

/* ------------------------- personajes: mallas ---------------------------- */
function cajaM(g,w,h,d,col,x,y,z,rx,rz){
 var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:col}));
 m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;g.add(m);return m;
}
function nombreSprite(txt,col){
 var cv=document.createElement('canvas');cv.width=256;cv.height=64;
 var g=cv.getContext('2d');
 g.fillStyle='rgba(8,10,20,0.55)';g.fillRect(0,12,256,40);
 g.font='800 30px system-ui,Arial';g.textAlign='center';g.textBaseline='middle';
 g.fillStyle=col||'#f0e6d0';g.fillText(txt,128,32);
 var tex=new THREE.CanvasTexture(cv);tex.magFilter=THREE.LinearFilter;
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,depthTest:false}));
 sp.scale.set(2.2,0.55,1);return sp;
}
/* ---- personajes: una sola malla fusionada por personaje (1 dibujo cada uno) ----
   Antes cada personaje eran 15-26 cajas sueltas: 12 personajes = ~200 dibujos
   por fotograma. Ahora cada uno es una geometria con colores por vertice. */
var GEO_CACHE={};
function fusionar(partes){
 var pos=[],nor=[],col=[],i,k;
 var m4=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),
     v=new THREE.Vector3(),uno=new THREE.Vector3(1,1,1),cc=new THREE.Color();
 for(i=0;i<partes.length;i++){
  var p=partes[i];
  var g=new THREE.BoxGeometry(p.w,p.h,p.d);
  if(g.index)g=g.toNonIndexed();
  eu.set(p.rx||0,p.ry||0,p.rz||0);q.setFromEuler(eu);
  v.set(p.x,p.y,p.z);m4.compose(v,q,uno);
  g.applyMatrix4(m4);
  var pa=g.attributes.position.array,na=g.attributes.normal.array;
  cc.setHex(p.col);
  for(k=0;k<pa.length;k+=3){
   pos.push(pa[k],pa[k+1],pa[k+2]);
   nor.push(na[k],na[k+1],na[k+2]);
   col.push(cc.r,cc.g,cc.b);
  }
  g.dispose();
 }
 var geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 return geo;
}
function malla(partes,clave){
 var g=new THREE.Group(),geo=null;
 if(clave){geo=GEO_CACHE[clave]||null;if(!geo){geo=fusionar(partes);GEO_CACHE[clave]=geo}}
 if(!geo)geo=fusionar(partes);
 g.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true})));
 return g;
}
function partesHumano(opt){
 var robe=opt.robe,skin=opt.skin,hair=opt.hair,acc=opt.acc,P=[];
 function c(w,h,d,col,x,y,z,rx,rz){P.push({w:w,h:h,d:d,col:col,x:x,y:y,z:z,rx:rx||0,rz:rz||0})}
 // piernas y zapatos
 c(.16,.62,.18,0x241c14,-.13,.31,0);c(.16,.62,.18,0x241c14,.13,.31,0);
 c(.19,.10,.26,0x14100c,-.13,.05,-.03);c(.19,.10,.26,0x14100c,.13,.05,-.03);
 // tunica
 c(.52,.86,.30,robe,0,.98,0);
 c(.58,.16,.34,robe,0,.56,0);
 // cuello y escudo
 c(.24,.10,.22,acc||0x8a1a1a,0,1.44,-.02);
 // brazos
 c(.14,.66,.16,robe,-.32,1.0,0);c(.14,.66,.16,robe,.32,1.0,0);
 c(.13,.13,.15,skin,-.32,.62,-.02);c(.13,.13,.15,skin,.32,.62,-.02);
 // cabeza
 c(.34,.36,.32,skin,0,1.66,0);
 c(.36,.14,.34,hair,0,1.86,0);
 c(.36,.30,.10,hair,0,1.70,.16);
 if(opt.glasses){c(.10,.10,.04,0x111111,-.09,1.68,-.17);c(.10,.10,.04,0x111111,.09,1.68,-.17);c(.06,.03,.03,0x111111,0,1.68,-.17)}
 if(opt.beard){c(.30,.34,.16,0xf0f0f0,0,1.50,-.10);c(.22,.10,.14,0xf0f0f0,0,1.36,-.10)}
 // varita en la mano derecha
 c(.035,.035,.34,0x6b4620,.32,.72,-.14,.9,0);
 return P;
}
function humano(opt,extra,clave){
 var P=partesHumano(opt),i;
 if(extra)for(i=0;i<extra.length;i++)P.push(extra[i]);
 var g=malla(P,clave);
 g.scale.setScalar(opt.esc||1);
 return g;
}
function mallaHeroe(n){
 if(n==='Harry')return humano({robe:0x1a1a22,skin:0xd8a878,hair:0x14100c,acc:0x8a1a1a,glasses:true},null,'heroe-harry');
 if(n==='Hermione')return humano({robe:0x241a2a,skin:0xd8b088,hair:0x4a2a14,acc:0x8a6a2a},null,'heroe-hermione');
 if(n==='Ron')return humano({robe:0x1a1a22,skin:0xe0b890,hair:0xa8401a,acc:0x8a6a2a},null,'heroe-ron');
 return humano({robe:0x4a2a6a,skin:0xe0c0a0,hair:0xf0f0f0,acc:0xc8a44a,beard:true,esc:1.06},null,'heroe-dumbledore');
}
function mallaMortifago(){
 return humano({robe:0x14121a,skin:0x9a9aa8,hair:0x0a0a10,acc:0x2a2a34},[
  {w:.30,h:.16,d:.06,col:0xc8ccd8,x:0,y:1.66,z:-.17},      // mascara
  {w:.08,h:.04,d:.03,col:0x111111,x:-.08,y:1.70,z:-.20},
  {w:.08,h:.04,d:.03,col:0x111111,x:.08,y:1.70,z:-.20},
  {w:.06,h:.06,d:.60,col:0x1a1a24,x:-.34,y:.9,z:.12,rx:1.2} // capa
 ],'mortifago');
}
function mallaDementor(){
 var P=[];
 function c(w,h,d,col,x,y,z,rx){P.push({w:w,h:h,d:d,col:col,x:x,y:y,z:z,rx:rx||0,rz:0})}
 c(.62,1.5,.36,0x0a0a12,0,1.05,0);
 for(var i=0;i<7;i++)c(.16,.7+Math.random()*.5,.10,0x08080e,-.34+i*.11,.35,0,(Math.random()-.5)*.3);
 c(.42,.44,.34,0x0a0a12,0,1.95,0);
 c(.34,.30,.06,0x020204,0,1.94,-.18);
 c(.10,.10,.06,0x4a6aff,-.09,1.98,-.21);
 c(.10,.10,.06,0x4a6aff,.09,1.98,-.21);
 c(.20,.20,.16,0x0a0a12,-.36,1.5,-.02);
 c(.20,.20,.16,0x0a0a12,.36,1.5,-.02);
 return malla(P);
}
function mallaBasilisco(){
 var P=[];
 function c(w,h,d,col,x,y,z,rx,rz){P.push({w:w,h:h,d:d,col:col,x:x,y:y,z:z,rx:rx||0,rz:rz||0})}
 for(var i=0;i<9;i++){
  var w=.62-i*.045;
  c(w,.5,w,0x2a5a24,Math.sin(i*.55)*.9,.42,-.55*i,0,0);
  c(w*.7,.16,w*.7,0x3a7a30,Math.sin(i*.55)*.9,.70,-.55*i,0,0);
 }
 c(.8,.62,1.0,0x2a5a24,0,.66,-.9);           // cabeza
 c(.6,.24,.5,0x3a7a30,0,.98,-.9);
 c(.18,.18,.14,0xffcc22,-.22,.74,-1.36);     // ojos
 c(.18,.18,.14,0xffcc22,.22,.74,-1.36);
 c(.10,.26,.10,0xf0f0e0,-.18,.46,-1.32,.2,0); // colmillos
 c(.10,.26,.10,0xf0f0e0,.18,.46,-1.32,.2,0);
 c(.12,.5,.12,0x1a3a16,-.3,.25,-.2);c(.12,.5,.12,0x1a3a16,.3,.25,-.2);
 return malla(P);
}
function mallaVoldemort(){
 return humano({robe:0x0e0e16,skin:0xd8d8d0,hair:0x101014,acc:0x1a1a24,esc:1.14},[
  {w:.30,h:.30,d:.06,col:0xe8e8e0,x:0,y:1.64,z:-.17},   // calavera
  {w:.10,h:.06,d:.04,col:0x8a1a1a,x:-.08,y:1.70,z:-.21},
  {w:.10,h:.06,d:.04,col:0x8a1a1a,x:.08,y:1.70,z:-.21},
  {w:.05,h:.05,d:.05,col:0x2a2a2a,x:0,y:1.62,z:-.21},
  {w:.06,h:.06,d:.70,col:0x0e0e16,x:-.36,y:.9,z:.1,rx:1.1}
 ],'voldemort');
}

/* ------------------------------ horrocruxes ------------------------------ */
var HORROCRUXES=[
 {k:'diario',n:'el diario de Tom Riddle',x:160.5,y:15.2,z:68.5,obj:null,roto:false},
 {k:'guardapelo',n:'el guardapelo de Slytherin',x:75.5,y:15.2,z:230.5,obj:null,roto:false},
 {k:'anillo',n:'el anillo de Gaunt',x:270.5,y:16.2,z:262.5,obj:null,roto:false}
];

var HEROES=[
 {n:'Harry',x:155.5,z:291.5,hp:26,hpMax:26,dmg:6,esp:1.35,alc:14,vel:3.0,caido:false},
 {n:'Hermione',x:164.5,z:291.5,hp:24,hpMax:24,dmg:6,esp:1.45,alc:14,vel:3.0,caido:false},
 {n:'Ron',x:151.5,z:287.5,hp:24,hpMax:24,dmg:5,esp:1.5,alc:13,vel:2.9,caido:false},
 {n:'Dumbledore',x:168.5,z:287.5,hp:44,hpMax:44,dmg:9,esp:1.2,alc:16,vel:2.6,caido:false}
];

var VILLANOS=[
 {tipo:'mortifago',n:'Mortífago',x:160,z:152},
 {tipo:'mortifago',n:'Mortífago',x:141,z:124},
 {tipo:'mortifago',n:'Mortífago',x:180,z:124},
 {tipo:'mortifago',n:'Mortífago',x:88,z:246},
 {tipo:'dementor',n:'Dementor',x:226,z:206},
 {tipo:'dementor',n:'Dementor',x:246,z:286},
 {tipo:'dementor',n:'Dementor',x:196,z:188},
 {tipo:'basilisco',n:'Basilisco',x:270,z:266}
];

/* --------------------------- enemigos: datos ----------------------------- */
var ENEM={
 mortifago:{hp:45,vel:2.4,dmg:3,alc:17,esp:2.4,n:'Mortífago',rango:true},
 dementor:{hp:40,vel:1.8,dmg:2,alc:6.5,esp:1.4,n:'Dementor',aura:true},
 basilisco:{hp:150,vel:3.2,dmg:6,alc:3.4,esp:1.6,n:'Basilisco'},
 voldemort:{hp:320,vel:2.6,dmg:7,alc:19,esp:1.9,n:'Voldemort',rango:true,armor:2}
};

function heroesVivos(){var n=0,i;for(i=0;i<J.heroes.length;i++)if(!J.heroes[i].caido)n++;return n}
function bichosVivos(){var n=0,i;for(i=0;i<J.bichos.length;i++)if(J.bichos[i].hp>0)n++;return n}

function crearHeroe(h){
 var sc=escena();if(!sc||typeof THREE==='undefined')return null;
 var g=mallaHeroe(h.n);
 var y0=PAD+1;
 g.position.set(h.x,y0,h.z);
 sc.add(g);
 var sp=nombreSprite(h.n,'#f0d79a');sp.position.set(0,2.5,0);g.add(sp);
 var o={n:h.n,x:h.x,y:y0,z:h.z,hp:h.hp,hpMax:h.hpMax,dmg:h.dmg,esp:h.esp,alc:h.alc,vel:h.vel,
  caido:false,g:g,sp:sp,yaw:0,atk:0,fase:Math.random()*6.28,flash:0};
 J.heroes.push(o);return o;
}
function crearBicho(v){
 var sc=escena();if(!sc||typeof THREE==='undefined')return null;
 var E=ENEM[v.tipo];if(!E)return null;
 var g=v.tipo==='mortifago'?mallaMortifago():(v.tipo==='dementor'?mallaDementor():(v.tipo==='basilisco'?mallaBasilisco():mallaVoldemort()));
 var y0=PAD+1;
 g.position.set(v.x,y0,v.z);
 sc.add(g);
 var sp=nombreSprite(v.n||E.n,'#ff8a7a');sp.position.set(0,v.tipo==='basilisco'?2.2:2.5,0);g.add(sp);
 var o={id:J.idBicho++,tipo:v.tipo,n:v.n||E.n,x:v.x,y:y0,z:v.z,hp:E.hp,hpMax:E.hp,atk:1.2,esp:E.esp,
  dmg:E.dmg,alc:E.alc,vel:E.vel,rango:!!E.rango,aura:!!E.aura,armor:E.armor||0,
  g:g,sp:sp,yaw:0,fase:Math.random()*6.28,flash:0,kx:0,kz:0,baseY:y0};
 J.bichos.push(o);return o;
}

function crearHorrocruxes(){
 var sc=escena();if(!sc||typeof THREE==='undefined')return;
 var tex=null;try{tex=texturaHalo()}catch(e){}
 for(var i=0;i<HORROCRUXES.length;i++){
  var h=HORROCRUXES[i];
  var g=new THREE.Group();
  var col=h.k==='diario'?0xd8c07a:(h.k==='anillo'?0xe0cc7a:0x8fd8a0);
  var m=new THREE.Mesh(new THREE.BoxGeometry(.34,.34,.34),new THREE.MeshBasicMaterial({color:col}));
  g.add(m);
  var halo=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:col,transparent:true,
   opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));
  halo.scale.set(2.2,2.2,1);g.add(halo);
  g.position.set(h.x,h.y,h.z);
  sc.add(g);
  h.obj=g;h.halo=halo;
 }
}

/* -------------------- limpieza de lo que no es de este mundo -------------- */
var BOTNAMES=['Mateo','Valeria','Santiago','Camila','Emilio','Renata','Leo','Sofía'];
function ocultarBotsMotor(){
 try{
  var W=window.__w;if(!W||!W.bots)return;
  for(var i=0;i<W.bots.length;i++){
   var b=W.bots[i];if(!b)continue;
   if(b.g){b.g.visible=false;try{b.g.position.set(-600,-80,-600)}catch(e){}}
   if(b.x!==-600){b.x=-600;b.z=-600;b.y=-80}
   b._home={bx:6,bz:6,x:6.5,z:6.5};b.job=null;
   if(!isFinite(b.x)||!isFinite(b.z)){b.x=6.5;b.z=6.5;b.y=14.2}
  }
 }catch(e){}
}
function ocultarPeersBot(){
 try{
  var W=window.__w;if(!W||!W.peers)return;
  W.peers.forEach(function(p){
   var esBot=(p.dv==='bot');
   if(!esBot){for(var k=0;k<BOTNAMES.length;k++)if(p.name===BOTNAMES[k])esBot=true}
   if(!esBot)return;
   if(p.g){p.g.visible=false;try{p.g.position.set(-600,-80,-600)}catch(e){}}
   p.x=-600;p.z=-600;
  });
 }catch(e){}
}
var __barrasBot=[];
function limpiarBarrasBot(){
 try{
  var bs=document.querySelectorAll('.mcg-barra,.mcg-ko'),i,k;
  if(bs.length!==__barrasBot.length)__barrasBot=[];
  for(i=0;i<bs.length;i++){
   var tx=(bs[i].textContent||'');
   for(k=0;k<BOTNAMES.length;k++){
    if(tx.indexOf(BOTNAMES[k])>=0){bs[i].style.display='none';__barrasBot.push(bs[i]);break}
   }
  }
  for(i=0;i<__barrasBot.length;i++)__barrasBot[i].style.display='none';
 }catch(e){}
}
var __listaObs=null;
function vigilarLista(){
 try{
  if(__listaObs)return;
  var el=document.getElementById('plist');if(!el)return;
  __listaObs=new MutationObserver(function(){limpiarLista();limpiarBarrasBot()});
  __listaObs.observe(el,{childList:true,subtree:true,characterData:true});
 }catch(e){}
}
function limpiarLista(){
 try{
  var el=document.getElementById('plist');if(!el)return;
  var ds=el.children,i,k;
  for(i=ds.length-1;i>=0;i--){
   var tx=(ds[i].textContent||'');
   for(k=0;k<BOTNAMES.length;k++){if(tx.indexOf(BOTNAMES[k])>=0){try{ds[i].remove()}catch(e){}break}}
   if(tx.indexOf('jugando')>=0&&tx.indexOf('1 jugando')<0){
    try{ds[i].textContent=tx.replace(/👥\s*\d+\s*jugando/,'👥 1 jugando')}catch(e){}
   }
  }
 }catch(e){}
}
function quitarMobsMotor(){
 try{
  var W=window.__w;if(!W||!W.mobs)return 0;
  for(var i=W.mobs.length-1;i>=0;i--){
   try{W.mobs[i].g.parent.remove(W.mobs[i].g)}catch(e){}
   W.mobs.splice(i,1);
  }
  return 1;
 }catch(e){return 0}
}
function taparAjeno(){
 try{
  var bs=document.querySelectorAll('button'),i;
  for(i=0;i<bs.length;i++){
   var b=bs[i];
   if(b.id==='hpBtn')continue;
   if(b.style.display==='none')continue;
   var t=(b.textContent||'');
   if(t.indexOf('Drones')>=0||t.indexOf('🛩')>=0||t.indexOf('Vigilancia')>=0)b.style.display='none';
  }
 }catch(e){}
}
var __chatObs=null;
function filtrarChat(){
 try{
  if(__chatObs)return;
  var ds=document.querySelectorAll('body > div'),i,log=null;
  for(i=0;i<ds.length;i++){
   var st=ds[i].getAttribute('style')||'';
   if(/left:\s*8px/.test(st)&&/bottom:\s*210px/.test(st)){log=ds[i];break}
  }
  if(!log)return;
  var quitar=function(){
   var cs=log.children,i2;
   for(i2=cs.length-1;i2>=0;i2--){
    var tx=(cs[i2].textContent||'');
    for(var k=0;k<BOTNAMES.length;k++){
     if(tx.indexOf(BOTNAMES[k]+':')===0){try{cs[i2].remove()}catch(e){}break}
    }
   }
  };
  __chatObs=new MutationObserver(quitar);
  __chatObs.observe(log,{childList:true});
 }catch(e){}
}

/* interfaz del motor que no pinta nada en un mundo de un jugador:
   panel "Eres: ...", lista de jugadores, placa de nombre flotante y píldora "en línea".
   Además sube los corazones del motor justo encima de la barra. */
function limpiarMotorUI(){
 try{
  if(!document.getElementById('hpCss')){
   var st=document.createElement('style');st.id='hpCss';
   st.textContent='#hud,#status{display:none!important}'+
    '.mcg-barra,.mcg-ko{display:none!important}'+
    '#hearts{top:764px!important;bottom:auto!important}';
   document.head.appendChild(st);
  }
  var h=document.getElementById('hud');if(h&&h.style.display!=='none')h.style.display='none';
  var st=document.getElementById('status');if(st&&st.style.display!=='none')st.style.display='none';
  var bs=document.querySelectorAll('.mcg-barra,.mcg-ko'),i;
  for(i=0;i<bs.length;i++)if(bs[i].style.display!=='none')bs[i].style.display='none';
  var co=document.getElementById('hearts');
  if(co&&co.style.top!=='764px'){co.style.top='764px';co.style.bottom='auto'}
 }catch(e){}
}
/* El boton de chat del motor nace justo debajo del icono de salir y se encima
   con el. Aqui se coloca en la columna derecha, debajo del menu y sin tocar el
   minimapa. El icono de salir no se mueve: es de la raiz. */
function rectDe(e){try{var r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}}catch(x){return null}}
function seCruzan(a,b){return a&&b&&!(a.r<=b.l||b.r<=a.l||a.b<=b.t||b.b<=a.t)}
function acomodarBotonChat(){
 try{
  var ch=document.getElementById('bChat');
  if(!ch||getComputedStyle(ch).display==='none')return;
  var sal=document.getElementById('mcSalir'),menu=document.getElementById('bMenu'),mm=document.getElementById('mm');
  var ref=null;
  if(menu&&getComputedStyle(menu).display!=='none')ref=rectDe(menu);
  if(!ref&&sal&&getComputedStyle(sal).display!=='none')ref=rectDe(sal);
  if(!ref)return;
  var ancho=Math.round(ref.w)||48;
  var derecha=Math.round(innerWidth-ref.r);
  var ocupados=[rectDe(sal),rectDe(menu),rectDe(mm),rectDe(document.getElementById('recBtn'))];
  var otros=['bFly','bInv','bMic','bBuild','bSet'],k;
  for(k=0;k<otros.length;k++){var ob=document.getElementById(otros[k]);if(ob&&getComputedStyle(ob).display!=='none')ocupados.push(rectDe(ob))}
  var top=Math.round(ref.b+8),i,choque=true,intentos=0;
  while(choque&&intentos<6){
   choque=false;
   var mio={l:innerWidth-derecha-ancho,t:top,r:innerWidth-derecha,b:top+ancho,w:ancho,h:ancho};
   for(i=0;i<ocupados.length;i++)if(seCruzan(mio,ocupados[i])){choque=true;top=Math.round(ocupados[i].b+8)}
   intentos++;
  }
  if(top+ancho>innerHeight-8)return;
  if(ch.dataset.hpTop===String(top)&&ch.dataset.hpRight===String(derecha))return;
  ch.dataset.hpTop=String(top);ch.dataset.hpRight=String(derecha);
  ch.style.position='fixed';ch.style.left='auto';ch.style.bottom='auto';
  ch.style.right=derecha+'px';ch.style.top=top+'px';
 }catch(e){}
}
/* los drones del motor no son de este mundo: fuera */
function quitarDronesMotor(){
 try{
  var st=window.CUBOS_DRONES&&window.CUBOS_DRONES.estado?window.CUBOS_DRONES.estado():null;
  if(st&&st.drones>0&&window.CUBOS_DRONES.parar)window.CUBOS_DRONES.parar();
 }catch(e){}
 try{
  var sc=escena();if(!sc)return;
  for(var i=sc.children.length-1;i>=0;i--){
   var o=sc.children[i];
   if(o&&o.isGroup&&o.userData&&o.userData.rotores)sc.remove(o);
  }
 }catch(e){}
}
/* los corazones del motor estaban encima del joystick: se corren a su derecha */
function acomodarCorazones(){
 try{
  var co=document.getElementById('hearts');if(!co)return;
  var izq=Math.min(162,Math.max(8,innerWidth-170-8));
  if(co.dataset.hpIzq===String(izq))return;
  co.dataset.hpIzq=String(izq);
  co.style.left=izq+'px';co.style.transform='none';
 }catch(e){}
}
function vigilarInterfaz(){
 try{acomodarBotonChat();acomodarCorazones();quitarDronesMotor()}catch(e){}
}

/* las nubes del motor son cajas blancas flotando a y~60: de noche y en este mundo sobran */
function ocultarNubes(){
 try{
  var W=window.__w,sc=W&&W.camera&&W.camera.parent;if(!sc)return 0;
  var n=0;
  sc.traverse(function(o){
   if(o.type!=='Mesh'||!o.geometry||o.geometry.type!=='BoxGeometry')return;
   var m=o.material,g=o.geometry.parameters||{};
   if(!m||!m.color||m.map||!m.transparent)return;
   if(o.position.y<40)return;
   if(!(g.width>10&&g.height<5&&g.depth>5))return;
   if(o.visible){o.visible=false;n++}
  });
  return n;
 }catch(e){return 0}
}

/* ------------------------------- arranque -------------------------------- */
function juegoArrancar(){
 var W=window.__w;if(!W||!W.TYPES)return;
 if(J.on)return;
 var T=W.TYPES;
 var AV=[0.62,0.66,0.72];
 T[900]={n:'Varita',tool:'wand',dur:1,icon:0,icono:ICONOS[900],sinBarra:true,hard:1,opaque:true,avg:AV};
 T[901]={n:'Expecto Patronum',tool:'patronum',dur:1,icon:0,icono:ICONOS[901],sinBarra:true,hard:1,opaque:true,avg:[0.6,0.8,1]};
 T[902]={n:'Poción',tool:'potion',dur:1,icon:0,icono:ICONOS[902],sinBarra:true,hard:1,opaque:true,avg:[0.3,0.7,0.4]};
 T[903]={n:'Mapa del Merodeador',tool:'map',dur:1,icon:0,icono:ICONOS[903],sinBarra:true,hard:1,opaque:true,avg:[0.8,0.75,0.6]};
 T[904]={n:'Accio',tool:'accio',dur:1,icon:0,icono:ICONOS[904],sinBarra:true,hard:1,opaque:true,avg:[0.7,0.85,1]};
 M.barra=M.barra||{};
 M.barra.harry=BARRA.slice();
 M.barraIconos=M.barraIconos||{};
 M.barraIconos.harry={900:ICONOS[900],901:ICONOS[901],902:ICONOS[902],903:ICONOS[903],904:ICONOS[904]};
 var me=W.me,i;
 for(i=0;i<9;i++){me.hot[i]=BARRA[i];me.dur[i]=BARRA[i]?1:0}
 me.slot=0;
 J.on=true;
 crearHUD();
 crearHorrocruxes();
 for(i=0;i<HEROES.length;i++)crearHeroe(HEROES[i]);
 for(i=0;i<VILLANOS.length;i++)crearBicho(VILLANOS[i]);
 ocultarBotsMotor();ocultarPeersBot();quitarMobsMotor();taparAjeno();filtrarChat();limpiarLista();limpiarBarrasBot();vigilarLista();limpiarMotorUI();ocultarNubes();
 vigilarInterfaz();
 setInterval(vigilarInterfaz,700);
 crearMano();ocultarManoMotor();
 try{W.refreshBar()}catch(e){}
 aviso('Hogwarts te espera: destruye los 3 horrocruxes',4.5);
 setTimeout(function(){try{W.refreshBar()}catch(e){}},400);
 setTimeout(function(){try{W.refreshBar()}catch(e){}},1500);
}

/* ------------------------- mano en primera persona ----------------------
   El motor pinta un cubo delante de la cámara; aquí se apaga y se dibuja la
   varita en la mano.
   ---------------------------------------------------------------------- */
function ocultarManoMotor(){
 var cam=window.__w&&window.__w.camera,i;
 if(!cam)return;
 for(i=0;i<cam.children.length;i++){
  var c=cam.children[i];
  try{
   if(c&&c.isMesh){
    c.scale.set(0.0001,0.0001,0.0001);
    if(c.material){c.material.transparent=true;c.material.opacity=0}
   }
  }catch(e){}
 }
}
function crearMano(){
 var cam=window.__w&&window.__w.camera;
 if(!cam||typeof THREE==='undefined'||J.mano)return;
 var g=new THREE.Group();
 var caja=function(w,h,d,col,x,y,z,rx,rz){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:col}));
  m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;g.add(m);return m;
 };
 caja(.035,.035,.30,0x5a3a18,0,0,-.10,.12,0);
 caja(.04,.04,.16,0x6b4620,0,0,-.03,.12,0);
 caja(.038,.038,.14,0xd8c07a,0,.005,-.21,.12,0);
 caja(.07,.08,.10,0xd8a878,0,-.03,.09,.1,0);
 cam.add(g);J.mano=g;
 colocarMano(cam,g);
}
function colocarMano(cam,g){
 var z=0.62,fov=(cam.fov||75)*Math.PI/360,hh=z*Math.tan(fov),hw=hh*(cam.aspect||1);
 g.position.set(hw*0.52,-hh*0.40,-z);
 g.rotation.set(0.06,0.72,0);
 g.scale.setScalar(0.30);
}

/* -------------------------------- combate -------------------------------- */
function camDir(){
 var W=window.__w,v=new THREE.Vector3();
 try{W.camera.getWorldDirection(v)}catch(e){}
 return v;
}
function bichoApun(maxD,cosMin){
 var W=window.__w,o=W.camera.position,d=camDir(),i,mejor=null,mejorC=cosMin;
 for(i=0;i<J.bichos.length;i++){
  var m=J.bichos[i];if(!m||m.hp<=0)continue;
  var vx=m.x-o.x,vy=(m.y+0.9)-o.y,vz=m.z-o.z,L=Math.sqrt(vx*vx+vy*vy+vz*vz);
  if(L<0.3||L>maxD)continue;
  var c=(vx*d.x+vy*d.y+vz*d.z)/L;
  if(c<mejorC)continue;
  try{if(!W.losClear(o.x,o.y,o.z,m.x,m.y+1,m.z))continue}catch(e){}
  mejorC=c;mejor=m;
 }
 return mejor;
}
function bichoCerca(maxD){
 var W=window.__w,me=W.me,i,mejor=null,mejorD=maxD;
 for(i=0;i<J.bichos.length;i++){
  var m=J.bichos[i];if(!m||m.hp<=0)continue;
  var d=Math.hypot(m.x-me.x,m.z-me.z);
  if(d<mejorD&&Math.abs(m.y-me.y)<3){mejorD=d;mejor=m}
 }
 return mejor;
}
function destello(x0,y0,z0,x1,y1,z1,col){
 try{
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([x0,y0,z0,x1,y1,z1],3));
  var l=new THREE.Line(g,new THREE.LineBasicMaterial({color:col,transparent:true,opacity:1}));
  escena().add(l);
  J.chispas.push({l:l,t:0.22});
 }catch(e){}
}
function anillo(x,y,z,col){
 try{
  var g=new THREE.Mesh(new THREE.RingGeometry(0.6,0.85,24),
   new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));
  g.rotation.x=-Math.PI/2;g.position.set(x,y+0.2,z);
  escena().add(g);
  J.chispas.push({l:g,t:0.5,crece:9});
 }catch(e){}
}
function herirBicho(m,d){
 if(!m||m.hp<=0)return 0;
 var dmg=Math.max(1,Math.round(d-(m.armor||0)));
 m.hp-=dmg;m.flash=.22;
 var W=window.__w,me=W.me;
 var dx=m.x-me.x,dz=m.z-me.z,l=Math.hypot(dx,dz)||1;
 m.kx=dx/l*1.1;m.kz=dz/l*1.1;
 if(m.hp<=0)matarBicho(m);
 return dmg;
}
function matarBicho(m){
 var i=J.bichos.indexOf(m);if(i>=0)J.bichos.splice(i,1);
 J.muertes++;
 try{m.g.parent.remove(m.g)}catch(e){}
 if(m.tipo==='voldemort'){
  J.voldemortM=null;
  aviso('¡Voldemort ha caído!',4);
  setTimeout(function(){ganar()},900);
 }else if(m.tipo==='basilisco'){aviso('El basilisco cae',3)}
}

/* -------------------------------- hechizos ------------------------------- */
function varita(){
 var W=window.__w,me=W.me;
 var m=bichoApun(30,0.965)||bichoCerca(3.0);
 var o=W.camera.position,d=camDir();
 destello(o.x,o.y-0.1,o.z,o.x+d.x*2.2,o.y-0.1+d.y*2.2,o.z+d.z*2.2,0xff5a3a);
 if(!m){aviso('Expelliarmus al aire');return 'aire'}
 herirBicho(m,12);
 destello(o.x,o.y,o.z,m.x,m.y+1,m.z,0xff4a2a);
 return 'impacto:'+(m.hp>0?m.hp:0);
}
function patronum(){
 var W=window.__w,me=W.me;
 if(J.patronumCd>0){aviso('El Patronum se recarga');return 'espera'}
 J.patronumCd=8;
 anillo(me.x,me.y,me.z,0xbfe8ff);
 var i,n=0;
 for(i=J.bichos.length-1;i>=0;i--){
  var m=J.bichos[i];if(!m||m.hp<=0)continue;
  var d=Math.hypot(m.x-me.x,m.z-me.z);
  if(d>8||Math.abs(m.y-me.y)>4)continue;
  var dmg=m.tipo==='dementor'?60:(m.tipo==='voldemort'?12:16);
  herirBicho(m,dmg);n++;
  destello(me.x,me.y+1,me.z,m.x,m.y+1,m.z,0xbfe8ff);
 }
 aviso(n?'Expecto Patronum: '+n+' alcanzados':'Expecto Patronum');
 return 'patronum:'+n;
}
function pocion(){
 var W=window.__w,me=W.me;
 if(J.pociones<=0){aviso('No te quedan pociones');return 'sin'}
 if(me.hp>=19.5){aviso('Estás entero');return 'lleno'}
 J.pociones--;
 me.hp=Math.min(19.9,me.hp+8);
 aviso('Poción: +8 de vida');
 return 'curado';
}
function mapa(){
 var h=HORROCRUXES[J.objetivo===0?0:0];
 if(J.objetivo!==0){aviso('Voldemort está en el patio del castillo');try{window.__w.addMark(160,121)}catch(e){}return 'mapa:voldemort'}
 var W=window.__w,me=W.me;
 for(var i=0;i<HORROCRUXES.length;i++){if(!HORROCRUXES[i].roto){h=HORROCRUXES[i];break}}
 if(!h){aviso('No queda ningún horrocruxe');return 'mapa:nada'}
 var dx=h.x-me.x,dz=h.z-me.z,d=Math.hypot(dx,dz);
 var rumbo=Math.abs(dx)>Math.abs(dz)?(dx>0?'al este':'al oeste'):(dz>0?'al sur':'al norte');
 aviso('Mapa: '+h.n+' a '+Math.round(d)+' bloques '+rumbo,5);
 try{window.__w.addMark(h.x,h.z)}catch(e){}
 return 'mapa:'+h.k;
}
function accio(){
 var W=window.__w,me=W.me;
 var h=null,i;
 for(i=0;i<HORROCRUXES.length;i++){var q=HORROCRUXES[i];if(q.roto)continue;
  if(Math.hypot(q.x-me.x,q.z-me.z)<9){h=q;break}}
 if(!h){aviso('Accio: no hay nada que atraer');return 'accio:nada'}
 return romperHorrocruxe(h);
}
function romperHorrocruxe(h){
 if(!h||h.roto)return 'roto';
 h.roto=true;
 try{h.obj.parent.remove(h.obj)}catch(e){}
 J.horrocruxes++;
 destello(h.x,h.y,h.z,h.x,h.y+3,h.z,0xd8c07a);
 aviso('Horrocruxe destruido ('+J.horrocruxes+'/3): '+h.n,4);
 if(J.horrocruxes>=3&&J.objetivo===0){
  J.objetivo=1;
  setTimeout(function(){
   aviso('¡Voldemort ha aparecido en el patio!',5);
   J.voldemortM=crearBicho({tipo:'voldemort',n:'Voldemort',x:160,z:121});
  },1200);
 }
 return 'roto:'+h.k;
}

/* ------------------------------ proyectiles ------------------------------ */
function lanzarBolt(ox,oy,oz,tx,ty,tz,col,dmg,duenio){
 var sc=escena();if(!sc||typeof THREE==='undefined')return;
 var m=new THREE.Mesh(new THREE.SphereGeometry(0.13,8,6),new THREE.MeshBasicMaterial({color:col}));
 m.position.set(ox,oy,oz);sc.add(m);
 J.proyectiles.push({m:m,x:ox,y:oy,z:oz,tx:tx,ty:ty,tz:tz,dmg:dmg,duenio:duenio,vida:2.2});
}
function moverHacia(o,dx,dz,vel,dt,alto){
 var W=window.__w;
 var L=Math.hypot(dx,dz)||1,px=dx/L*vel*dt,pz=dz/L*vel*dt;
 var nx=o.x+px,nz=o.z+pz;
 var libre=function(x,z){
  for(var k=0;k<(alto||2);k++){try{if(W.solidBox(x,o.y+k,z,0.34))return false}catch(e){return false}}
  return true;
 };
 if(libre(nx,nz)){o.x=nx;o.z=nz;return true}
 if(libre(nx,o.z)){o.x=nx;return true}
 if(libre(o.x,nz)){o.z=nz;return true}
 return false;
}
function actualizarProyectiles(dt){
 var W=window.__w,me=W&&W.me,i;
 for(i=J.proyectiles.length-1;i>=0;i--){
  var p=J.proyectiles[i];
  p.vida-=dt;
  var dx=p.tx-p.x,dy=p.ty-p.y,dz=p.tz-p.z,L=Math.hypot(dx,dy,dz);
  var sp=30*dt;
  if(L<=sp||p.vida<=0){
   // impacto
   if(p.duenio==='bicho'&&me&&!me.dead){
    if(Math.hypot(me.x-p.tx,me.z-p.tz)<1.8&&Math.abs(me.y+1-p.ty)<2.6){try{W.hurt(p.dmg)}catch(e){}}
    for(var h=0;h<J.heroes.length;h++){
     var H=J.heroes[h];if(H.caido)continue;
     if(Math.hypot(H.x-p.tx,H.z-p.tz)<1.6){H.hp-=p.dmg;H.flash=.22;if(H.hp<=0)caerHeroe(H)}
    }
   }else if(p.duenio==='heroe'){
    for(var b=0;b<J.bichos.length;b++){
     var M=J.bichos[b];if(!M||M.hp<=0)continue;
     if(Math.hypot(M.x-p.tx,M.z-p.tz)<1.7){herirBicho(M,p.dmg);break}
    }
   }
   try{p.m.parent.remove(p.m)}catch(e){}
   J.proyectiles.splice(i,1);
   continue;
  }
  p.x+=dx/L*sp;p.y+=dy/L*sp;p.z+=dz/L*sp;
  p.m.position.set(p.x,p.y,p.z);
 }
}
function caerHeroe(H){
 H.caido=true;H.hp=0;
 try{H.g.rotation.z=Math.PI/2;H.g.position.y=PAD+0.4;H.sp.visible=false}catch(e){}
 aviso(H.n+' ha caído. Sigue luchando',3);
}

/* -------------------------------- héroes --------------------------------- */
function actualizarHeroes(dt){
 var W=window.__w,me=W&&W.me;if(!me)return;
 var i,j;
 for(i=0;i<J.heroes.length;i++){
  var H=J.heroes[i];
  if(H.caido)continue;
  H.atk-=dt;H.flash=Math.max(0,H.flash-dt);H.fase+=dt*7;
  var mejor=null,md=22;
  for(j=0;j<J.bichos.length;j++){
   var M=J.bichos[j];if(!M||M.hp<=0)continue;
   var d=Math.hypot(M.x-H.x,M.z-H.z);
   if(d<md){md=d;mejor=M}
  }
  if(mejor){
   H.yaw=Math.atan2(mejor.x-H.x,mejor.z-H.z);
   if(md>Math.max(3.2,H.alc*0.55))moverHacia(H,mejor.x-H.x,mejor.z-H.z,H.vel,dt,2);
   else if(H.atk<=0){
    H.atk=H.esp;
    var col=H.n==='Dumbledore'?0x9fd8ff:(H.n==='Hermione'?0xffc247:0xff6a4a);
    lanzarBolt(H.x,H.y+1.2,H.z,mejor.x,mejor.y+1,mejor.z,col,H.dmg,'heroe');
   }
  }else{
   var dp=Math.hypot(me.x-H.x,me.z-H.z);
   if(dp>6.5){H.yaw=Math.atan2(me.x-H.x,me.z-H.z);moverHacia(H,me.x-H.x,me.z-H.z,H.vel*0.95,dt,2)}
   else if(dp<3.2){H.yaw=Math.atan2(H.x-me.x,H.z-me.z)}
  }
  try{
   H.g.position.set(H.x,H.y+Math.abs(Math.sin(H.fase))*0.04,H.z);
   H.g.rotation.y=H.yaw+Math.PI;
   var cs=H.g.children;
   for(j=0;j<cs.length;j++){
    var mt=cs[j].material;if(!mt||mt.map)continue;
    if(!mt.userData.base)mt.userData.base=mt.color.getHex();
    if(H.flash>0)mt.color.setHex(0xff5040);
    else if(mt.color.getHex()===0xff5040)mt.color.setHex(mt.userData.base);
   }
  }catch(e){}
 }
}

/* -------------------------------- villanos ------------------------------- */
function objetivoCercano(m){
 var W=window.__w,me=W&&W.me,i;
 var best=null,bd=1e9;
 if(me&&!me.dead){
  var d=Math.hypot(me.x-m.x,me.z-m.z);
  if(d<bd){bd=d;best={quien:'jugador',x:me.x,y:me.y,z:me.z,d:d}}
 }
 for(i=0;i<J.heroes.length;i++){
  var H=J.heroes[i];if(H.caido)continue;
  var dh=Math.hypot(H.x-m.x,H.z-m.z);
  if(dh<bd){bd=dh;best={quien:'heroe',o:H,x:H.x,y:H.y,z:H.z,d:dh}}
 }
 return best;
}
function actualizarBichos(dt){
 var W=window.__w,me=W&&W.me;if(!me)return;
 var i;
 for(i=J.bichos.length-1;i>=0;i--){
  var m=J.bichos[i];if(!m||m.hp<=0)continue;
  m.atk-=dt;m.flash=Math.max(0,m.flash-dt);m.fase+=dt*(m.tipo==='basilisco'?9:5);
  if(m.kx||m.kz){m.x+=m.kx*dt;m.z+=m.kz*dt;m.kx*=0.82;m.kz*=0.82;if(Math.abs(m.kx)<0.02)m.kx=0;if(Math.abs(m.kz)<0.02)m.kz=0}
  var t=objetivoCercano(m);
  if(!t)continue;
  m.yaw=Math.atan2(t.x-m.x,t.z-m.z);
  if(m.tipo==='voldemort'){
   m.tel=(m.tel===undefined?7:m.tel)-dt;
   if(m.tel<=0&&t.d<8){
    m.tel=8;
    var a=Math.random()*6.283;
    var nx=Math.max(100,Math.min(220,me.x+Math.cos(a)*9)),nz=Math.max(106,Math.min(136,me.z+Math.sin(a)*9));
    try{if(!W.solidBox(nx,PAD+1,nz,0.4)){m.x=nx;m.z=nz}}catch(e){}
    destello(m.x,PAD+1,m.z,m.x,PAD+3,m.z,0x8a4aff);
   }
  }
  if(m.tipo==='dementor'){
   if(t.d>6)moverHacia(m,t.x-m.x,t.z-m.z,m.vel,dt,3);
   m.y=m.baseY+Math.sin(m.fase*0.9)*0.5+0.7;
   if(t.d<=6.5&&m.atk<=0){
    m.atk=m.esp;
    if(t.quien==='jugador'){try{W.hurt(m.dmg)}catch(e){}}
    else if(t.o){t.o.hp-=m.dmg;t.o.flash=.22;if(t.o.hp<=0)caerHeroe(t.o)}
    destello(m.x,m.y+1,m.z,t.x,t.y+1,t.z,0x6a8aff);
   }
  }else if(m.tipo==='basilisco'){
   if(t.d>3.4)moverHacia(m,t.x-m.x,t.z-m.z,m.vel,dt,3);
   else if(m.atk<=0){
    m.atk=m.esp;
    if(t.quien==='jugador'){try{W.hurt(m.dmg)}catch(e){}}
    else if(t.o){t.o.hp-=m.dmg;t.o.flash=.22;if(t.o.hp<=0)caerHeroe(t.o)}
    destello(m.x,m.y+1,m.z,t.x,t.y+1,t.z,0xffcc22);
   }
  }else{
   // mortífago y Voldemort: se acercan a distancia de tiro y lanzan
   if(t.d>Math.min(m.alc,12))moverHacia(m,t.x-m.x,t.z-m.z,m.vel,dt,2);
   if(t.d<=m.alc&&m.atk<=0){
    m.atk=m.esp;
    var col=m.tipo==='voldemort'?0x8aff6a:0x7aff8a;
    lanzarBolt(m.x,m.y+1.3,m.z,t.x,t.y+1,t.z,col,m.dmg,'bicho');
   }
  }
  try{
   m.g.position.set(m.x,m.y+Math.abs(Math.sin(m.fase))*0.05,m.z);
   m.g.rotation.y=m.yaw+Math.PI;
   var cs=m.g.children;
   for(var j=0;j<cs.length;j++){
    var mt=cs[j].material;if(!mt||mt.map)continue;
    if(!mt.userData.base)mt.userData.base=mt.color.getHex();
    if(m.flash>0)mt.color.setHex(0xff4030);
    else if(mt.color.getHex()===0xff4030)mt.color.setHex(mt.userData.base);
   }
  }catch(e){}
 }
}

/* ------------------------- lo que no debe montarse ----------------------- */
(function sinDrones(){
 try{
  var q=new URLSearchParams(location.search).get('w');
  if(!q){try{q=localStorage.getItem('mc_world')}catch(e){}}
  if(q==='harry')window.CUBOS_DRONES_AUTO=false;
 }catch(e){}
})();

/* ----------------------------- interacciones ----------------------------- */
function buscarInteract(){
 var W=window.__w,me=W&&W.me,i;if(!me)return null;
 for(i=0;i<HORROCRUXES.length;i++){
  var h=HORROCRUXES[i];if(h.roto)continue;
  if(Math.hypot(h.x-me.x,h.z-me.z)<3.4&&Math.abs(me.y-h.y)<3.2)return {tipo:'horrocruxe',h:h};
 }
 for(i=0;i<J.heroes.length;i++){
  var H=J.heroes[i];if(H.caido)continue;
  if(Math.hypot(H.x-me.x,H.z-me.z)<2.8&&Math.abs(me.y-H.y)<2.5)return {tipo:'heroe',h:H};
 }
 return null;
}
var FRASES={
 Harry:['Vamos juntos, queda poco.','Ese horrocruxe no se destruye solo.','Cuidado con los dementores.'],
 Hermione:['El libro dice que el basilisco teme al canto del gallo.','Un Patronum los ahuyenta.','Ya casi está.'],
 Ron:['¿Otra vez al bosque?','Mi varita está un poco rota.','No me dejes solo.'],
 Dumbledore:['La magia más poderosa es el amor.','Confía en tu varita.','El miedo no decide por ti.']
};
function accion(){
 var W=window.__w;
 if(!W||!J.on||J.estado!=='juego')return 'no';
 var ahora=performance.now();
 if(ahora-J.ultimoUso<250)return 'espera';
 J.ultimoUso=ahora;
 var it=J.interact;
 if(it){
  if(it.tipo==='horrocruxe')return romperHorrocruxe(it.h);
  if(it.tipo==='heroe'){
   var fr=FRASES[it.h.n]||['Vamos.'];
   aviso(it.h.n+': '+fr[Math.floor(Math.random()*fr.length)],3.4);
   return 'hablar';
  }
 }
 var sel=W.me.hot[W.me.slot];
 if(sel===900)return varita();
 if(sel===901)return patronum();
 if(sel===902)return pocion();
 if(sel===903)return mapa();
 if(sel===904)return accio();
 aviso('Elige un hechizo en la barra');
 return 'nada';
}

/* -------------------------------- final ---------------------------------- */
function cronometro(){
 var s=Math.floor(J.t),m=Math.floor(s/60);s=s%60;
 return m+':'+(s<10?'0':'')+s;
}
function terminar(titulo,texto,boton){
 if(!J.over)return;
 J.over.style.display='flex';
 J.over.querySelector('#hpOverT').textContent=titulo;
 J.over.querySelector('#hpOverS').innerHTML=texto;
 J.over.querySelector('#hpOverB').textContent=boton;
}
function ganar(){
 if(J.estado!=='juego')return;
 J.estado='ganado';
 J.over.querySelector('#hpOverT').style.color='#8fe0a0';
 J.overBuild=function(){return 'Hogwarts resiste. Voldemort ha caído en '+cronometro()+'.<br>Horrocruxes: 3/3 · Villanos derrotados: '+J.muertes+'.'};
 terminar('VICTORIA',J.overBuild(),'Jugar otra vez');
}
function perder(){
 if(J.estado!=='juego')return;
 J.estado='perdido';
 J.over.querySelector('#hpOverT').style.color='#e05a4a';
 J.overBuild=function(){return 'La oscuridad te alcanzó.<br>Horrocruxes: '+J.horrocruxes+'/3 · Villanos derrotados: '+J.muertes+'.'};
 terminar('HAS CAÍDO',J.overBuild(),'Reintentar');
}
function limpiarBichos(){
 var i;
 for(i=0;i<J.bichos.length;i++){try{J.bichos[i].g.parent.remove(J.bichos[i].g)}catch(e){}}
 J.bichos.length=0;J.voldemortM=null;
 for(i=0;i<J.proyectiles.length;i++){try{J.proyectiles[i].m.parent.remove(J.proyectiles[i].m)}catch(e){}}
 J.proyectiles.length=0;
}
function reiniciar(){
 var W=window.__w,me=W.me,i;
 J.estado='juego';J.horrocruxes=0;J.muertes=0;J.voldemort=false;J.t=0;J.overBuild=null;
 J.pociones=2;J.patronumCd=0;J.objetivo=0;J.ultimoUso=0;
 if(J.over)J.over.style.display='none';
 limpiarBichos();
 for(i=0;i<VILLANOS.length;i++)crearBicho(VILLANOS[i]);
 for(i=0;i<HORROCRUXES.length;i++){
  var h=HORROCRUXES[i];
  if(h.roto){h.roto=false;var sc=escena();
   if(sc&&typeof THREE!=='undefined'){
    var g=new THREE.Group();
    var col=h.k==='diario'?0xd8c07a:(h.k==='anillo'?0xe0cc7a:0x8fd8a0);
    var m=new THREE.Mesh(new THREE.BoxGeometry(.34,.34,.34),new THREE.MeshBasicMaterial({color:col}));
    g.add(m);g.position.set(h.x,h.y,h.z);sc.add(g);h.obj=g;
   }
  }
 }
 for(i=0;i<J.heroes.length;i++){
  var H=J.heroes[i],d=HEROES[i];
  H.hp=H.hpMax;H.caido=false;H.x=d.x;H.z=d.z;H.y=PAD+1;
  try{H.g.rotation.z=0;H.g.position.set(H.x,H.y,H.z);H.sp.visible=true}catch(e){}
 }
 try{
  me.x=LUG.spawn[0]+.5;me.y=PAD+1.2;me.z=LUG.spawn[1]+.5;
  me.yaw=0;me.pitch=0.02;me.vx=0;me.vy=0;me.vz=0;
  me.dead=false;me.hp=20;me.peak=me.y;
 }catch(e){}
 var dn=document.getElementById('death');if(dn)dn.style.display='none';
 aviso('Otra vez: 3 horrocruxes y Voldemort',4);
}

/* --------------------------------- tick ---------------------------------- */
function juegoTick(dt,t){
 var W=window.__w;
 if(!W||!J.on||mundoActual()!=='harry')return;
 var me=W.me;if(!me)return;
 if(J.estado==='juego')J.t+=dt;
 J.patronumCd=Math.max(0,J.patronumCd-dt);
 J.interact=J.estado==='juego'?buscarInteract():null;
 limpiarBarrasBot();
 actualizarBoton();actualizarHUD();
 actualizarProyectiles(dt);
 actualizarHeroes(dt);
 actualizarBichos(dt);
 for(var i=J.chispas.length-1;i>=0;i--){
  var c=J.chispas[i];c.t-=dt;
  try{
   if(c.l.material)c.l.material.opacity=Math.max(0,c.t*4);
   if(c.crece){var s=1+(0.5-c.t)*c.crece;c.l.scale.set(s,s,1)}
  }catch(e){}
  if(c.t<=0){try{c.l.parent.remove(c.l)}catch(e){}J.chispas.splice(i,1)}
 }
 J.chequeo=(J.chequeo||0)+dt;
 if(J.chequeo>0.7){J.chequeo=0;quitarMobsMotor();ocultarBotsMotor();ocultarPeersBot();filtrarChat();limpiarLista();limpiarBarrasBot()}
 J.tic+=dt;
 if(J.tic>1){J.tic=0;taparAjeno();limpiarMotorUI();ocultarNubes();ocultarManoMotor();if(J.mano&&W.camera)colocarMano(W.camera,J.mano);
  if(J.over&&J.overBuild&&J.estado!=='juego'){var _s=J.over.querySelector('#hpOverS');if(_s)_s.innerHTML=J.overBuild()}}
 if(J.avisoT>0){J.avisoT-=dt;if(J.avisoT<=0&&J.msg)J.msg.style.opacity=0}
 if(J.estado==='juego'){
  if(me.dead)perder();
  else if(J.objetivo===1&&J.voldemortM===null&&!bichosVivos()){/* Voldemort ya cayó */}
 }
}


/* ============================ CONTRATO DEL DRON ============================
   Lo que el dron del juego necesita saber de este mundo. Todo es opcional:
   el dron llama a lo que exista y se calla lo que no.
   ========================================================================== */
function dronDestino(){
 var me=window.__w&&window.__w.me;
 if(J.objetivo===1)return {x:160,z:121,nombre:'Voldemort (patio del castillo)'};
 for(var i=0;i<HORROCRUXES.length;i++){
  var h=HORROCRUXES[i];if(h.roto)continue;
  return {x:h.x,z:h.z,nombre:h.n};
 }
 return me?{x:me.x,z:me.z,nombre:'sin objetivo'}:null;
}
function dronPeligros(){
 var me=window.__w&&window.__w.me,out=[],i;
 if(!me)return out;
 for(i=0;i<J.bichos.length;i++){
  var m=J.bichos[i];if(!m||m.hp<=0)continue;
  var d=Math.hypot(m.x-me.x,m.z-me.z);
  if(d>34)continue;
  out.push({id:m.id,tipo:m.tipo,nombre:m.n,x:+m.x.toFixed(1),z:+m.z.toFixed(1),
   dist:Math.round(d),hp:+m.hp.toFixed(0),meAtaca:d<=m.alc+4});
 }
 out.sort(function(a,b){return (b.meAtaca?1:0)-(a.meAtaca?1:0)||a.dist-b.dist});
 return out;
}
window.MUNDO_DRON={
 mision:function(){
  var hechos=J.horrocruxes+(J.objetivo===1?1:0);
  var aviso=J.estado==='ganado'?'Victoria: Hogwarts resiste':
            J.estado==='perdido'?'Has caído: la oscuridad gana':
            J.objetivo===0?'Destruye los 3 horrocruxes':'Derrota a Voldemort';
  return {aviso:aviso,destino:dronDestino(),hechos:hechos,total:4,fin:J.estado!=='juego'};
 },
 peligros:dronPeligros,
 enemigos:function(){
  var out=[],i;
  for(i=0;i<J.bichos.length;i++){var m=J.bichos[i];if(!m)continue;
   out.push({id:m.id,x:+m.x.toFixed(1),y:+m.y.toFixed(1),z:+m.z.toFixed(1),hp:+m.hp.toFixed(0),vivo:m.hp>0,nombre:m.n,tipo:m.tipo});}
  return out;
 },
 objetivos:function(){
  var out=[],i;
  for(i=0;i<HORROCRUXES.length;i++){var h=HORROCRUXES[i];if(h.roto)continue;
   out.push({x:h.x,y:h.y,z:h.z,nombre:h.n});}
  if(J.objetivo===1)out.push({x:160,y:PAD+1,z:121,nombre:'Voldemort'});
  return out;
 },
 fase:function(){return J.estado},
 jugador:function(){
  var me=window.__w&&window.__w.me;
  return me?{x:+me.x.toFixed(2),y:+me.y.toFixed(2),z:+me.z.toFixed(2),yaw:+(me.yaw||0).toFixed(2)}:null;
 },
 municion:function(){return J.municionDron},
 disparar:function(id){
  var ahora=performance.now();
  if(J.estado!=='juego'||J.municionDron<=0||ahora-J.ultimoDisparoDron<350)return false;
  var m=null,i;
  for(i=0;i<J.bichos.length;i++)if(J.bichos[i]&&J.bichos[i].id===id){m=J.bichos[i];break}
  if(!m||m.hp<=0)return false;
  J.ultimoDisparoDron=ahora;J.municionDron--;
  var me=window.__w.me;
  destello(me.x,me.y+3.2,me.z,m.x,m.y+1,m.z,0xffd27a);
  herirBicho(m,14);
  return true;
 }
};

/* ============================== API DE PRUEBAS ============================= */
function rumbo(dx,dz){
 return Math.abs(dx)>Math.abs(dz)?(dx>0?'al este':'al oeste'):(dz>0?'al sur':'al norte');
}
function solido(x,y,z){
 try{var W=window.__w;var t=W.get(Math.floor(x),Math.floor(y),Math.floor(z));
  return !(t===0||t===31)}catch(e){return true}
}
function libre(x,y,z){
 try{var W=window.__w;var t=W.get(Math.floor(x),Math.floor(y),Math.floor(z));
  return (t===0||t===31)}catch(e){return false}
}

window.__harry={
 version:'1.0',mundo:'harry',
 huella:function(){return HU},
 lugares:function(){return M.lugares.harry},
 spawn:function(){return M.spawn.harry.slice()},
 solido:solido,libre:libre,
 ir:function(x,z,y){try{var me=window.__w.me;me.x=x;me.z=z;me.y=(y==null?PAD+1.2:y);me.vy=0;me.peak=me.y;return true}catch(e){return false}},
 mirar:function(yaw,pitch){try{var me=window.__w.me;me.yaw=yaw;if(pitch!=null)me.pitch=pitch;return true}catch(e){return false}},
 estado:function(){
  var W=window.__w,me=W&&W.me,sc=W&&W.camera&&W.camera.parent;
  return {world:(W&&W.WORLD)||'',listo:RT.listo,
   jugador:me?{x:+me.x.toFixed(2),y:+me.y.toFixed(2),z:+me.z.toFixed(2),yaw:+me.yaw.toFixed(2)}:null,
   niebla:sc&&sc.fog?{near:+sc.fog.near.toFixed(1),far:+sc.fog.far.toFixed(1),color:'#'+sc.fog.color.getHexString()}:null,
   luz:W&&W.uLight?+W.uLight.value.toFixed(2):null,
   halos:RT.halos.length,carteles:(window.__harryLetreros||[]).length,
   botsMotor:(W&&W.bots)?W.bots.length:-1,mobsMotor:(W&&W.mobs)?W.mobs.length:-1};
 },
 juego:function(){
  var W=window.__w,me=W&&W.me;
  return {estado:J.estado,on:J.on,horrocruxes:J.horrocruxes,pociones:J.pociones,
   muertes:J.muertes,bichos:J.bichos.length,vivos:bichosVivos(),t:+(+J.t.toFixed(1)),
   vida:me?+me.hp.toFixed(1):null,objetivo:J.objetivo,voldemort:!!J.voldemortM,
   barra:me?me.hot.slice():[],slot:me?me.slot:null,
   interact:J.interact?J.interact.tipo:null,
   barraDeclarada:(M.barra.harry||[]).slice(),
   heroes:J.heroes.map(function(h){return {n:h.n,hp:+h.hp.toFixed(1),caido:h.caido,x:+h.x.toFixed(1),z:+h.z.toFixed(1)}}),
   bichosDet:J.bichos.map(function(m){return {tipo:m.tipo,n:m.n,hp:+m.hp.toFixed(1),x:+m.x.toFixed(1),y:+m.y.toFixed(1),z:+m.z.toFixed(1)}}),
   horrocruxesDet:HORROCRUXES.map(function(h){return {k:h.k,n:h.n,x:h.x,y:h.y,z:h.z,roto:h.roto}})}
 },
 accion:function(){return accion()},
 hechizo:function(id){
  if(id===900)return varita();if(id===901)return patronum();
  if(id===902)return pocion();if(id===903)return mapa();
  if(id===904)return accio();return 'nada';
 },
 reiniciar:function(){reiniciar();return J.estado},
 herir:function(n){try{window.__w.hurt(n);return +window.__w.me.hp.toFixed(1)}catch(e){return null}},
 matarBicho:function(){if(J.bichos[0]){herirBicho(J.bichos[0],999);return true}return false},
 forzarBicho:function(t,x,z){var m=crearBicho({tipo:t,n:(ENEM[t]||{}).n||t,x:x,z:z});return m?true:false},
 limpiarBichos:limpiarBichos,
 romperHorrocruxes:function(){for(var i=0;i<HORROCRUXES.length;i++)if(!HORROCRUXES[i].roto)romperHorrocruxe(HORROCRUXES[i]);return J.horrocruxes},
 matarVoldemort:function(){if(J.voldemortM){herirBicho(J.voldemortM,999);return true}return false},
 /* lo que necesita el dron: próximo objetivo y amenazas cercanas */
 objetivo:function(){
  var W=window.__w,me=W&&W.me;if(!me)return null;
  if(J.objetivo===1)return {n:'Voldemort',x:160,z:121,dist:Math.round(Math.hypot(160-me.x,121-me.z)),rumbo:rumbo(160-me.x,121-me.z)};
  for(var i=0;i<HORROCRUXES.length;i++){
   var h=HORROCRUXES[i];if(h.roto)continue;
   return {n:h.n,x:h.x,z:h.z,dist:Math.round(Math.hypot(h.x-me.x,h.z-me.z)),rumbo:rumbo(h.x-me.x,h.z-me.z)};
  }
  return null;
 },
 amenazas:function(maxD){
  var W=window.__w,me=W&&W.me;if(!me)return [];
  var out=[],i,m;
  for(i=0;i<J.bichos.length;i++){
   m=J.bichos[i];if(!m||m.hp<=0)continue;
   var d=Math.hypot(m.x-me.x,m.z-me.z);
   if(d<=(maxD||45))out.push({tipo:m.tipo,n:m.n,x:+m.x.toFixed(1),z:+m.z.toFixed(1),dist:Math.round(d),rumbo:rumbo(m.x-me.x,m.z-me.z),hp:+m.hp.toFixed(0)});
  }
  out.sort(function(a,b){return a.dist-b.dist});
  return out;
 },
 avisoDron:function(){
  var a=this.amenazas(30),o=this.objetivo();
  if(a.length)return a[0].n+' a '+a[0].dist+' bloques '+a[0].rumbo;
  if(o)return 'Objetivo: '+o.n+' a '+o.dist+' bloques '+o.rumbo;
  return 'Sin amenazas cerca';
 }
};

/* miniatura de la tarjeta del menú */
(function portada(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.harry)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d'),i;
  var gr=g.createLinearGradient(0,0,0,150);
  gr.addColorStop(0,'#1a2450');gr.addColorStop(0.5,'#33477a');gr.addColorStop(1,'#0b1024');
  g.fillStyle=gr;g.fillRect(0,0,320,150);
  g.fillStyle='rgba(240,244,255,0.9)';g.beginPath();g.arc(262,34,15,0,6.3);g.fill();
  for(i=0;i<26;i++){g.fillStyle='rgba(255,255,255,'+(0.25+((i*37)%50)/100)+')';g.fillRect((i*53)%320,(i*29)%70,2,2)}
  // colinas
  g.fillStyle='#0a1226';g.beginPath();g.moveTo(0,108);g.quadraticCurveTo(90,88,180,106);
  g.quadraticCurveTo(260,120,320,100);g.lineTo(320,150);g.lineTo(0,150);g.closePath();g.fill();
  // castillo
  g.fillStyle='#3a4258';g.fillRect(96,72,128,48);
  g.fillStyle='#2e3548';g.fillRect(96,72,128,6);
  g.fillStyle='#454e66';g.fillRect(84,58,20,62);g.fillRect(216,58,20,62);
  g.fillStyle='#2a3044';g.beginPath();g.moveTo(80,58);g.lineTo(94,36);g.lineTo(108,58);g.closePath();g.fill();
  g.beginPath();g.moveTo(212,58);g.lineTo(226,36);g.lineTo(240,58);g.closePath();g.fill();
  g.fillStyle='#4a5470';g.fillRect(148,44,24,76);
  g.fillStyle='#2a3044';g.beginPath();g.moveTo(144,44);g.lineTo(160,20);g.lineTo(176,44);g.closePath();g.fill();
  g.fillStyle='#ffd27a';
  var vv=[[106,84],[118,84],[150,86],[162,86],[198,84],[210,84],[154,64],[166,64]];
  for(i=0;i<vv.length;i++)g.fillRect(vv[i][0],vv[i][1],6,8);
  g.fillStyle='#c8a44a';g.fillRect(156,104,8,16);
  // aros de quidditch
  g.strokeStyle='#e0b84a';g.lineWidth=3;
  for(i=0;i<3;i++){g.beginPath();g.arc(40+i*18,116-i*6,7,0,6.3);g.stroke()}
  // bosque
  g.fillStyle='#081020';
  for(i=0;i<7;i++){var tx=246+i*11;g.beginPath();g.moveTo(tx,128);g.lineTo(tx+5,96+(i%3)*8);g.lineTo(tx+10,128);g.closePath();g.fill()}
  win.PORTADAS.harry=cv.toDataURL('image/jpeg',0.82);
 }catch(e){}
})();

if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(arrancar,0);
else document.addEventListener('DOMContentLoaded',function(){setTimeout(arrancar,0)});

function fixCard(){try{var ims=document.querySelectorAll('#w_harry img');var p=window.PORTADAS&&window.PORTADAS.harry;
 if(p)for(var i=0;i<ims.length;i++){if(ims[i].getAttribute('src')!==p)ims[i].setAttribute('src',p)}}catch(e){}}
setTimeout(fixCard,0);setTimeout(fixCard,800);setTimeout(fixCard,2600);

})();
