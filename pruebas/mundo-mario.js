/* ============================================================================
   mundo-mario.js — Mundo "Mario Kart" para Mundo Cubos
   Módulo aparte: se registra solo en window.MUNDOS al cargar. No edita
   mundos.js ni index.html. Genera una pista de carreras, karts manejables,
   bots que corren y una carrera de 3 vueltas con cronómetro.
   Todo el terreno es determinista (semilla fija, sin Math.random).
   v15 (9 dic 2026): el panel de resultados ("¡META!") queda por encima de
                    todo (z-index 200) y mientras esta abierto se apagan los
                    controles del motor y del mundo (joystick, A, B, item,
                    Bajarte, HUD, minimapa, Drones, grabar): antes el joystick
                    y los botones A/B se dibujaban encima y se comian el toque
                    de "Salir" y "Correr otra vez". El boton "Bajarte" pasa a
                    la columna izquierda, debajo de Drones, para no pisar el
                    aviso "Objetivo a N m" que sale centrado arriba.
   v14 (9 dic 2026): expone window.MUNDO_DRON para el dron del motor:
                    mision, peligros (caparazones en vuelo), enemigos,
                    objetivos, fase y jugador. Solo lectura: son datos que
                    el modulo ya calcula, sin mecanicas nuevas.
   v13 (9 dic 2026): en el movil el boton "Subir al kart" baja al borde
                    inferior (la barra sube, asi que hay sitio) y la barra
                    de 9 huecos queda arriba igual caminando que
                    conduciendo; al bajarte ya no cambia el cielo ni la luz,
                    porque los lleva el motor y el modulo no los toca.
   v12 (9 dic 2026): en pantallas estrechas el boton Drones baja 22 px para
                    dejar 12 px libres con "Subir al kart".
   v11 (9 dic 2026): en pantallas estrechas el marcador se alinea a la derecha
                    (no pisa el boton Drones) y la barra de 9 huecos sube justo
                    debajo de "Bajarte" mientras conduces; Drones queda por encima
                    de la capa de controles y se puede tocar.
   v10 (9 dic 2026): la pista del desierto (mario2) deja de ser una copia de
                    Mario: arena, dunas, cactus, piedras, valla de adobe, arco
                    de arena con viga de oro, gradas de adobe mas bajas y
                    carteles propios (COPA DESIERTO).
   v9 (9 dic 2026): el boton Drones solo sube mientras conduces; al caminar
                    se queda donde estaba (arriba tapaba el panel de "Eres:").
   v8 (9 dic 2026): la barra sigue visible conduciendo y la camara no se
                    fuerza a 3ª persona al bajarte (tapaba la vista el avatar).
   v7 (9 dic 2026): volante compacto abajo a la derecha, Bajarte y Drones
                    recolocados, mano sin bloque delante de la camara.
   v6 (9 dic 2026): barra propia del mundo (el volante) y botones del kart.
   v5 (9 dic 2026): arreglo del kart que no se veia al entrar al mundo.
   1) Los karts se colocan tambien mientras se camina (antes solo se pintaban
      durante la carrera, asi que no habia ningun rival a la vista).
   2) El boton "Subir al kart" esta siempre visible y dice la distancia.
   3) Se aparece detras de la parrilla, mirando a los 5 rivales.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__marioCargado)return;
M.__marioCargado=1;

var SX=320,SZ=320,SY=48;
// ids de bloque del motor (TYPES de index.html)
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,HIELO:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

var TY=13;            // y del bloque de superficie de la pista
var RH=3.5;           // medio ancho del asfalto
var KERB=1.0;         // ancho del piano (borde rojo/blanco)
var RUN=2.0;          // hierba de escape antes de la valla
var WALL=RH+KERB+RUN; // distancia del centro a la valla
var ROAD=B.HORMIGON,K1=B.NIEVE,K2=B.LADRILLO;
var VUELTAS=3;

/* ------------------------------ registro ---------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};
M.gen=M.gen||{};M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};
/* 15 dic 2026 - Sam: en los mundos de kart no existe la rejilla destructible
   del mundo principal ni el guardado de posicion del mundo principal. El
   mundo se anuncia aqui y los modulos del nucleo (guardado-sitio.js) lo leen
   sin que haya que tocar el nucleo. Los demas mundos no cambian. */
M.kart=M.kart||{};M.kart.mario=1;M.kart.mario2=1;M.kart.mario3=1;M.kart.mario4=1;M.kart.mario5=1;
M.nombres.mario='Mario Kart';
M.cielo.mario=0x86c9ff;
M.noche.mario=0x0b1533;
M.clima.mario='clear';
M.semillas.mario=1985;
M.nombres.mario2='Mario Kart · Pista del desierto';
M.cielo.mario2=0xf0a25e;
M.noche.mario2=0x2a1440;
M.clima.mario2='clear';
M.semillas.mario2=4477;
// sin animales sueltos: la lista de suelo vacía impide que aparezca ninguno
M.mobs.mario={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
M.mobs.mario2={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
function pistaCfg(id){
 if(id==='mario2')return {ctrl:CTRL2,road:B.ARENA,k1:B.TERRACOTA,k2:B.ORO,tronco:B.MADERAOSC,dens:0.995,desierto:true};
 if(id==='mario3')return {ctrl:CTRL3,road:B.PIEDRA,k1:B.NIEVE,k2:B.ORO,tronco:B.MADERAOSC,dens:0.99,desierto:false,obst:7};
 if(id==='mario4')return {ctrl:CTRL4,road:B.ADOQUIN,k1:B.NIEVE,k2:B.TERRACOTA,tronco:B.MADERAOSC,dens:0.988,desierto:false,obst:9};
 if(id==='mario5')return {ctrl:CTRL5,road:B.ARENA,k1:B.LANA,k2:B.HORMIGON,tronco:B.TRONCO,dens:0.986,desierto:false,obst:5};
 return {ctrl:CTRL,road:B.HORMIGON,k1:B.NIEVE,k2:B.LADRILLO,tronco:B.TRONCO,dens:0.982,desierto:false};
}
M.nombres.mario3='Mario Kart · Sierpe';M.cielo.mario3=0x9fd0ff;M.noche.mario3=0x101a2e;M.clima.mario3='clear';M.semillas.mario3=7331;
M.nombres.mario4='Mario Kart · Volcan';M.cielo.mario4=0xd98a5a;M.noche.mario4=0x2a0f10;M.clima.mario4='clear';M.semillas.mario4=9917;
M.nombres.mario5='Mario Kart · Costa';M.cielo.mario5=0x8fd8e8;M.noche.mario5=0x0a2233;M.clima.mario5='clear';M.semillas.mario5=5153;
M.mobs.mario3={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
M.mobs.mario4={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
M.mobs.mario5={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
function esMario(w){return w==='mario'||w==='mario2'||w==='mario3'||w==='mario4'||w==='mario5'}
// portada del menu para la segunda pista (el motor usa window.PORTADAS)
(function(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.mario2)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,150);gr.addColorStop(0,'#f2a25e');gr.addColorStop(1,'#8a3f6a');
  g.fillStyle=gr;g.fillRect(0,0,320,150);
  g.fillStyle='#ffe9a8';g.beginPath();g.arc(252,42,22,0,6.3);g.fill();
  g.fillStyle='#e8cf9a';g.fillRect(0,84,320,66);
  g.fillStyle='#c9b077';g.beginPath();g.moveTo(52,150);g.lineTo(122,150);g.lineTo(196,84);g.lineTo(150,84);g.closePath();g.fill();
  g.fillStyle='#b9a06a';g.beginPath();g.moveTo(122,150);g.lineTo(190,150);g.lineTo(220,84);g.lineTo(196,84);g.closePath();g.fill();
  for(var i=0;i<7;i++){g.fillStyle=i%2?'#e03a2a':'#f5f0e0';g.fillRect(150+i*8,146-i*8,7,4)}
  g.fillStyle='#2a2a2a';g.fillRect(96,124,20,16);g.fillRect(146,124,20,16);
  g.fillStyle='#d42a2a';g.fillRect(100,102,58,28);
  g.fillStyle='#111111';g.fillRect(108,92,34,12);
  g.fillStyle='#f1c27d';g.fillRect(116,84,16,12);
  g.fillStyle='#e03a2a';g.beginPath();g.arc(186,102,11,3.1416,6.2832);g.fill();
  g.fillStyle='#ffffff';g.beginPath();g.arc(182,99,3,0,6.3);g.fill();g.beginPath();g.arc(190,100,2.4,0,6.3);g.fill();
  g.fillStyle='#f4e6c8';g.fillRect(181,102,10,11);
  for(var y=0;y<3;y++)for(var x=0;x<4;x++){g.fillStyle=((x+y)%2)?'#ffffff':'#111111';g.fillRect(28+x*11,24+y*11,11,11)}
  win.PORTADAS.mario2=cv.toDataURL('image/jpeg',0.72);
 }catch(e){}
})();

/* ---------------------------- ruido determinista -------------------------- */
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295}
function smt(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=smt(x-xi),zf=smt(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}
function clamp(v,a,b){return v<a?a:(v>b?b:v)}

/* ------------------------------- la pista -------------------------------- */
// puntos de control del circuito (cerrado). Recta larga a la izquierda,
// chicane arriba, curvón abierto a la derecha y horquilla abajo.
var CTRL=[[62,220],[62,160],[62,120],[68,98],[86,78],[112,64],[148,58],[184,60],
 [206,72],[224,90],[244,86],[260,102],[268,134],[266,170],[256,202],[238,226],
 [212,242],[180,250],[148,248],[118,240],[94,242],[76,244],[64,236]];
// segundo trazado: oval con horquilla arriba y ese del desierto
var CTRL2=[[54,74],[96,58],[140,54],[178,66],[206,90],[224,120],[236,152],[228,186],
 [206,210],[176,222],[146,214],[124,196],[104,200],[86,216],[64,214],[50,192],
 [44,160],[44,118]];

/* 15 dic 2026 - Sam: «agrega mas pistas y mas dificiles». Tres circuitos
   nuevos, cerrados, con curvas cerradas y horquillas. Cada uno tiene su
   dificultad declarada y su propio record. */
// mario3: Sierpe - curvas muy cerradas y horquilla abajo (dificil)
var CTRL3=[[60,240],[60,200],[60,160],[66,132],[84,112],[110,104],[132,112],[138,136],
 [124,156],[104,168],[102,190],[118,206],[146,208],[176,198],[206,180],[230,156],
 [250,136],[268,140],[276,166],[270,196],[246,216],[216,224],[186,236],[156,252],
 [124,258],[92,254],[70,248]];
// mario4: Volcan - rectangulo largo con chicane arriba y dos paellas (dificil)
var CTRL4=[[56,60],[100,56],[140,52],[180,52],[220,58],[252,72],[268,96],[262,124],
 [240,138],[214,132],[196,148],[204,172],[228,184],[254,198],[266,222],[252,246],
 [220,252],[184,246],[150,238],[116,246],[84,254],[60,240],[48,212],[52,180],
 [58,148],[52,112],[46,84]];
// mario5: Costa - riñon con ese suave (media)
var CTRL5=[[70,80],[110,64],[152,60],[192,68],[226,86],[248,112],[254,144],[240,172],
 [214,190],[184,196],[158,212],[140,236],[112,246],[84,238],[66,216],[60,186],
 [66,156],[60,126],[58,100]];

function chaikin(P,it){
 var Q=P,i,k;
 for(k=0;k<it;k++){
  Q=[];
  for(i=0;i<P.length;i++){
   var a=P[i],b=P[(i+1)%P.length];
   Q.push([a[0]*0.75+b[0]*0.25,a[1]*0.75+b[1]*0.25]);
   Q.push([a[0]*0.25+b[0]*0.75,a[1]*0.25+b[1]*0.75]);
  }
  P=Q;
 }
 return Q;
}

function muestrear(){
 var P=chaikin(CTRL,3),i,L=[],tot=0;
 for(i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length];var d=Math.hypot(b[0]-a[0],b[1]-a[1]);L.push(d);tot+=d}
 var n=Math.max(160,Math.round(tot/0.8)),out=[],acc=0,seg=0;
 for(var k=0;k<n;k++){
  var s=k*tot/n;
  while(seg<L.length-1&&acc+L[seg]<s){acc+=L[seg];seg++}
  var f=(s-acc)/(L[seg]||1),p0=P[seg],p1=P[(seg+1)%P.length];
  out.push([p0[0]+(p1[0]-p0[0])*f,p0[1]+(p1[1]-p0[1])*f]);
 }
 var ms=[];
 for(i=0;i<n;i++){
  var pr=out[(i-1+n)%n],nx=out[(i+1)%n];
  var tx=nx[0]-pr[0],tz=nx[1]-pr[1],l=Math.hypot(tx,tz)||1;
  tx/=l;tz/=l;
  ms.push({x:out[i][0],z:out[i][1],tx:tx,tz:tz,ang:Math.atan2(-tx,-tz),
   nx:-tz,nz:tx,s:tot*i/n});
 }
 return {m:ms,N:n,largo:tot};
}

// campo de distancias: para cada celda, distancia al eje y muestra más cercana
function campoPista(P){
 var N=P.N,m=P.m;
 var dist=new Float32Array(SX*SZ),near=new Int32Array(SX*SZ);
 var i,c;
 for(i=0;i<SX*SZ;i++){dist[i]=999;near[i]=-1}
 var R=Math.ceil(WALL+3);
 for(i=0;i<N;i++){
  var p=m[i],x0=Math.max(0,Math.floor(p.x-R)),x1=Math.min(SX-1,Math.ceil(p.x+R));
  var z0=Math.max(0,Math.floor(p.z-R)),z1=Math.min(SZ-1,Math.ceil(p.z+R));
  for(var z=z0;z<=z1;z++)for(var x=x0;x<=x1;x++){
   var dx=x+0.5-p.x,dz=z+0.5-p.z,d=Math.sqrt(dx*dx+dz*dz);
   c=z*SX+x;
   if(d<dist[c]){dist[c]=d;near[c]=i}
  }
 }
 return {dist:dist,near:near};
}

var PISTA=null;   // {m,N,largo,dist,near} de la última generación

/* --------------------------- generación del mundo ------------------------- */
/* cartel de circuito: panel con marco, texto y color de carrera */
function crearCartel(txt,n){
 var cv=document.createElement('canvas');cv.width=512;cv.height=128;
 var g=cv.getContext('2d');
 var fondos=['#101010','#0d2a4a','#2a0d0d','#0d2a12'];
 var bordes=['#f2c14e','#4fc3f7','#ff7043','#66bb6a'];
 g.fillStyle=fondos[n%fondos.length];g.fillRect(0,0,512,128);
 g.strokeStyle=bordes[n%bordes.length];g.lineWidth=8;g.strokeRect(5,5,502,118);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffffff';
 var fs=68;g.font='bold '+fs+'px system-ui,sans-serif';
 var wpx=g.measureText(txt).width;
 if(wpx>470){fs=Math.floor(fs*470/wpx);g.font='bold '+fs+'px system-ui,sans-serif'}
 g.fillText(txt,256,68);
 var tex=new THREE.CanvasTexture(cv);
 var ancho=5.2,alto=1.3;
 var malla=new THREE.Mesh(new THREE.PlaneGeometry(ancho,alto),
  new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));
 var poste=new THREE.Mesh(new THREE.BoxGeometry(0.22,3.4,0.22),
  new THREE.MeshBasicMaterial({color:0x8a8a8a}));
 poste.position.y=-1.7;
 var grp=new THREE.Group();grp.add(malla);grp.add(poste);
 textoDoble(malla);
 grp.userData.cartel=1;
 return grp;
}

function generarPista(ctx,id){
 var cfg=pistaCfg(id);
 var DES=!!cfg.desierto;   // mario2: pista del desierto, terreno y decorado propios
 CTRL=cfg.ctrl;ROAD=cfg.road;K1=cfg.k1;K2=cfg.k2;
 var sd=M.semilla?M.semilla(id):M.semillas[id];
 var P=muestrear(),CP=campoPista(P);
 P.dist=CP.dist;P.near=CP.near;
 var world=ctx.world,heightMap=ctx.heightMap,idx=ctx.idx;

 function dentro(x,y,z){return x>=0&&z>=0&&x<SX&&z<SZ&&y>=0&&y<SY}
 function set(x,y,z,t){if(!dentro(x,y,z))return;world[idx(x,y,z)]=t}
 function get(x,y,z){if(!dentro(x,y,z))return -1;return world[idx(x,y,z)]}
 function alto(x,z){return heightMap[z*SX+x]}
 function dist(x,z){x=x|0;z=z|0;if(x<0||z<0||x>=SX||z>=SZ)return 999;return CP.dist[z*SX+x]}
 function cerca(x,z){x=x|0;z=z|0;if(x<0||z<0||x>=SX||z>=SZ)return -1;return CP.near[z*SX+x]}

 /* --- 1. terreno: colinas suaves y pista plana en TY --- */
 world.fill(0);
 for(var z=0;z<SZ;z++)for(var x=0;x<SX;x++){
  var d=dist(x,z);
  var base=DES?(9+Math.round(5*vn(x/62,z/41,sd)+2*vn(x/19,z/19,sd+1))):(9+Math.round(4*vn(x/46,z/46,sd)+2*vn(x/17,z/17,sd+1)));
  var h;
  if(d<RH+KERB+0.4)h=TY;
  else if(d<RH+KERB+7)h=Math.round(TY+(base-TY)*smt((d-(RH+KERB+0.4))/6.6));
  else h=base;
  h=clamp(h,4,SY-14);
  heightMap[z*SX+x]=h;
  for(var y=0;y<=h;y++){
   var t=B.PIEDRA;
   if(y===h)t=DES?B.ARENA:B.PASTO;
   else if(y>=h-3)t=DES?B.TERRACOTA:B.TIERRA;
   world[idx(x,y,z)]=t;
  }
 }

 /* --- 2. la cinta de asfalto, pianos, escape y valla --- */
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  d=dist(x,z);
  if(d>WALL+1.2)continue;
  var si=cerca(x,z);
  var y0=TY;
  heightMap[z*SX+x]=y0;
  var sup=DES?B.ARENA:B.PASTO;
  if(d<RH)sup=ROAD;
  else if(d<RH+KERB){
   var par=si>=0?Math.floor(si/2)%2:0;
   sup=par?K1:K2;
  }else if(d<WALL-0.5)sup=DES?B.ARENA:B.PASTO;
  // suelo y aire limpio arriba
  for(y=0;y<y0;y++)world[idx(x,y,z)]=(y>=y0-3)?B.TIERRA:B.PIEDRA;
  world[idx(x,y0,z)]=sup;
  for(y=y0+1;y<Math.min(SY,y0+16);y++)world[idx(x,y,z)]=0;
  if(d>=WALL-0.5&&d<WALL+0.6){
   /* 15 dic 2026 - Sam: «el mapa no esta personalizado para Mario Kart... ni
      arboles de la aldea, ni casas, ni muro de piedra». Fuera el muro de piedra:
      aqui va la valla del circuito, blanca y roja a tramos de 3 muestras, dos
      bloques de alto y remate blanco cada 6. Es el mismo patron del piano, asi
      que la pista se lee como una pista de karts desde la primera curva. */
   var tramo=(si>=0?Math.floor(si/3)%2:0);
   world[idx(x,y0+1,z)]=tramo?B.LADRILLO:B.NIEVE;
   world[idx(x,y0+2,z)]=tramo?B.LADRILLO:B.NIEVE;
   if(si>=0&&si%6===0)world[idx(x,y0+3,z)]=B.NIEVE;
  }
 }

 /* --- 2b. obstaculos: bloques solidos dentro del asfalto, a los lados, que
    obligan a trazar. Se ponen a RH-0.7 del centro, asi nunca cierran la pista
    (el hueco libre siempre es mas ancho que el kart). --- */
 if(cfg.obst){
  for(var oi=0;oi<cfg.obst;oi++){
   var siO=Math.floor(P.N*(0.12+0.76*(oi+0.5)/cfg.obst));
   var pmO=P.m[siO%P.N];
   var ladoO=(oi%2)?1:-1;
   /* 15 dic 2026 - Sam: los pilares SE QUEDAN donde estan. Dijo: «hay unos
      bloques sobre la carretera... y ese es el chiste del juego, tienes que ir
      manejando atento». No se mueven de la linea de conduccion. */
   var ox2=Math.round(pmO.x+pmO.nx*ladoO*(RH-0.7)),oz2=Math.round(pmO.z+pmO.nz*ladoO*(RH-0.7));
   set(ox2,TY+1,oz2,B.PIEDRA);set(ox2,TY+2,oz2,B.PIEDRA);
  }
 }

 /* --- 3. línea de meta a cuadros --- */
 for(var s0=0;s0<3;s0++){
  var pm=P.m[s0];
  for(var q=0;q<9;q++){
   var off=(q-4)*0.9;
   var mx=Math.round(pm.x+pm.nx*off),mz=Math.round(pm.z+pm.nz*off);
   set(mx,TY,mz,((q+s0)%2)?K1:ROAD);
  }
 }

 /* --- 4. arco de meta --- */
 (function(){
  var pm=P.m[1];
  for(var lado=-1;lado<=1;lado+=2){
   var px=Math.round(pm.x+pm.nx*(RH+1.4)*lado),pz=Math.round(pm.z+pm.nz*(RH+1.4)*lado);
   for(var y=TY+1;y<=TY+6;y++)set(px,y,pz,DES?B.ARENA:B.LADRILLO);
  }
  var a=Math.round(pm.x+pm.nx*(RH+1.4)),b=Math.round(pm.x-pm.nx*(RH+1.4));
  var az=Math.round(pm.z+pm.nz*(RH+1.4)),bz=Math.round(pm.z-pm.nz*(RH+1.4));
  var pasos=Math.max(Math.abs(a-b),Math.abs(az-bz));
  for(var i2=0;i2<=pasos;i2++){
   var f2=i2/pasos,xx=Math.round(a+(b-a)*f2),zz=Math.round(az+(bz-az)*f2);
   set(xx,TY+6,zz,(i2%2)?K1:ROAD);
   set(xx,TY+7,zz,DES?B.ORO:B.LADRILLO);
  }
 })();

 /* --- 5. tribunas, público, árboles y vallas de publicidad --- */
 var centro={x:0,z:0};
 for(var ci=0;ci<P.N;ci++){centro.x+=P.m[ci].x;centro.z+=P.m[ci].z}
 centro.x/=P.N;centro.z/=P.N;

 function tribuna(si,largo,filas){
  var pm=P.m[si%P.N];
  var ox=pm.x-centro.x,oz=pm.z-centro.z,ol=Math.hypot(ox,oz)||1;ox/=ol;oz/=ol;
  var bx=pm.x+ox*(WALL+2),bz=pm.z+oz*(WALL+2);
  var mitad=Math.round(largo/2),f,i,px,pz,y;
  for(f=0;f<=filas;f++)for(i=-mitad;i<=mitad;i++){
   px=Math.round(bx+ox*f+pm.tx*i);pz=Math.round(bz+oz*f+pm.tz*i);
   if(dist(px,pz)<WALL+1.3)continue;
   for(y=0;y<=TY;y++)set(px,y,pz,y<TY?B.TIERRA:B.PASTO);
   for(y=TY+1;y<SY;y++)set(px,y,pz,0);
   heightMap[pz*SX+px]=TY;
  }
  var asientos=[];
  for(f=0;f<filas;f++){
   var yy=TY+1+f;
   for(i=-mitad;i<=mitad;i++){
    px=Math.round(bx+ox*f+pm.tx*i);pz=Math.round(bz+oz*f+pm.tz*i);
    if(dist(px,pz)<WALL+1.3)continue;
    for(var y2=TY+1;y2<yy;y2++)set(px,y2,pz,DES?B.TERRACOTA:B.HORMIGON);
    set(px,yy,pz,DES?B.ARENA:B.LANA);
    asientos.push([px,yy+1,pz]);
    var rr=sh(px*3+1,pz*7+5,sd+9);
    if(rr>0.35){
     var col=DES?(rr>0.9?B.ORO:(rr>0.7?B.MADERAOSC:(rr>0.45?B.TERRACOTA:B.ARENA))):(rr>0.92?B.NEON:(rr>0.8?B.ORO:(rr>0.64?B.NIEVE:(rr>0.5?B.TERRACOTA:B.LADRILLO))));
     set(px,yy+1,pz,col);
    }
   }
  }
  // muro con lona detrás de la última fila
  var yt=TY+1+filas;
  for(i=-mitad;i<=mitad;i++){
   px=Math.round(bx+ox*(filas+0.6)+pm.tx*i);pz=Math.round(bz+oz*(filas+0.6)+pm.tz*i);
   if(dist(px,pz)<WALL+1.3)continue;
   set(px,yt,pz,DES?B.TERRACOTA:B.LANA);set(px,yt+1,pz,DES?B.MADERAOSC:((i%3===0)?B.NIEVE:B.LANA));
  }
  for(i=0;i<asientos.length;i++)P.sitios.push(asientos[i]);
  return [Math.round(bx+ox*2),Math.round(bz+oz*2)];
 }

 P.sitios=[];
 var stands=[];
 if(DES){
  // gradas de adobe: mas bajas, mas cortas y en otro sitio que las de Mario
  stands.push(tribuna(14,16,3));
  stands.push(tribuna(Math.floor(P.N*0.45),14,3));
  stands.push(tribuna(Math.floor(P.N*0.80),20,3));
 }else{
  stands.push(tribuna(6,22,4));
  stands.push(tribuna(Math.floor(P.N*0.34),18,4));
  stands.push(tribuna(Math.floor(P.N*0.68),18,4));
 }

 /* --- 5a. CARTELES DEL CIRCUITO (15 dic 2026) ---------------------------
    Sam: «Los carteles no son propios del juego de karts, tiene los del mundo
    principal». Los de la aldea (CINE, RESTAURANTE, TIENDA) los pone
    mundos.js en todas partes; aqui se sustituyen por los de una carrera:
    META, CURVA, BOXES, TURBO, MARIO KART y el patrocinador CUBOS. */
 var carteles=[];
 (function(){
  try{
   var TXT=[['META',0.015],['CURVA',0.16],['MARIO KART',0.30],['CURVA',0.44],
            ['BOXES',0.57],['TURBO',0.70],['CURVA',0.83],['CUBOS',0.93]];
   for(var i=0;i<TXT.length;i++){
    var si2=Math.floor(P.N*TXT[i][1])%P.N,pm2=P.m[si2];
    var g=crearCartel(TXT[i][0],i);
    var lado=(i%2)?1:-1;
    g.position.set(pm2.x+pm2.nx*lado*(WALL+3),TY+3.6,pm2.z+pm2.nz*lado*(WALL+3));
    /* de cara al que llega por la pista, no al centro del circuito */
    g.rotation.y=pm2.ang;
    carteles.push(g);
   }
  }catch(e){}
 })();
 win.__mkCarteles=function(){return carteles.length};
 win.__mkCartelesArr=function(){return carteles};

 /* --- 5b. PUBLICO (15 dic 2026) ------------------------------------------
    Sam: «no hay personas viendo el juego alrededor de la pista asi como en la
    realidad». En cada grada ya habia un bloque de color por asiento; eso no se
    mueve. Aqui se pone gente de verdad: muñeco de dos piezas (cuerpo + cabeza)
    en una parte de los asientos, con su color, y se mueven cuando el kart pasa
    cerca: se balancean todo el rato y saltan al pasar. Todo con geometria
    compartida y como mucho 72 muñecos por pista, para que no cueste fluidez en
    el telefono: solo se animan los que estan a menos de 45 bloques. */
 var publico=[], GEO_CUERPO=null, GEO_CABEZA=null, MATS={};
 (function(){
  try{
   var sitios=P.sitios||[];
   if(!sitios.length)return;
   var cada=Math.max(1,Math.floor(sitios.length/72));
   for(var i=0;i<sitios.length;i+=cada){
    var s3=sitios[i],x=s3[0],y=s3[1],z=s3[2];
    var r1=sh(x*7+3,z*13+5,sd+101),r2=sh(x*11+7,z*5+9,sd+211),r3=sh(x*3+2,z*3+1,sd+307);
    publico.push({x:x+0.5,y:y,z:z+0.5,base:y,fase:r1*6.28,salto:0,
      ropa:Math.floor(r1*8)%8,piel:Math.floor(r2*6)%6,giro:Math.round(r3*4)*Math.PI/2,g:null});
   }
  }catch(e){}
 })();
 var COL_ROPA=[0xe03a2a,0x2a6fd4,0x1f9a3f,0xffd400,0x9b30c9,0xf07a1a,0xffffff,0x222222];
 var COL_PIEL=[0xf2c9a0,0xe0a878,0x8d5524,0xffdbac,0xc68642,0xf1c27d];
 function crearPublico(){
  /* la escena del motor no existe cuando se genera el mundo: los muñecos se
     crean en el primer cuadro en que ya hay escena. */
  if(!escena||!publico.length)return false;
  if(!GEO_CUERPO){
   GEO_CUERPO=new THREE.BoxGeometry(0.42,0.62,0.30);
   GEO_CABEZA=new THREE.BoxGeometry(0.34,0.34,0.34);
  }
  for(var i=0;i<publico.length;i++){
   var q=publico[i];
   if(q.g)continue;
   var cr=COL_ROPA[q.ropa],cp=COL_PIEL[q.piel];
   var mR=MATS[cr]||(MATS[cr]=new THREE.MeshBasicMaterial({color:cr}));
   var mP=MATS[cp]||(MATS[cp]=new THREE.MeshBasicMaterial({color:cp}));
   var g=new THREE.Group();
   var cuerpo=new THREE.Mesh(GEO_CUERPO,mR);cuerpo.position.y=0.31;g.add(cuerpo);
   var cabeza=new THREE.Mesh(GEO_CABEZA,mP);cabeza.position.y=0.79;g.add(cabeza);
   g.position.set(q.x,q.y,q.z);
   g.rotation.y=q.giro;
   escena.add(g);
   q.g=g;
  }
  return true;
 }
 function engancharCarteles(){
  if(!carteles.length||!escena)return;
  for(var i=0;i<carteles.length;i++){
   if(carteles[i].parent)continue;
   escena.add(carteles[i]);
  }
 }
 var tUltLimpieza=0;
 /* 15 dic 2026 - Sam y el probador: «la camara se mete dentro del arco y se ve
    el ladrillo por dentro». El motor comprueba la camara solo contra BLOQUES
    (setCam -> libreCam usa get(), el voxel) y ademas arranca la prueba a 4 m:
    si el primer punto ya esta dentro de algo, encoge la distancia sin mirar la
    malla del arco, que es un Mesh y nunca ve. Aqui se corrige en los mundos de
    kart, despues del motor: si la camara cae dentro de un bloque o dentro de un
    poste del arco, se saca hacia fuera, sin cambiar la direccion de la vista. */
 var postesArco=null;
 /* El arco del juego son dos POSTES de bloques (generarPista, paso 4) a RH+1,4
    del centro de la pista en la muestra 1, de TY+1 a TY+6, y la viga a TY+6/TY+7.
    Aqui se miden esos postes en coordenadas de mundo para poder sacar la camara
    de dentro si cae en uno. El cartel MARIO KART (mArco) es un plano aparte. */
 function medirPostesArco(){
  try{
   postesArco=[];
   if(!PISTA||!PISTA.m||!PISTA.m[1])return;
   var pm=PISTA.m[1],nx=pm.nx||0,nz=pm.nz||0;
   for(var lado=-1;lado<=1;lado+=2){
    postesArco.push({x:Math.round(pm.x+nx*(RH+1.4)*lado),y:TY+3.5,z:Math.round(pm.z+nz*(RH+1.4)*lado),r:0.8,alto:3.2});
   }
  }catch(e){postesArco=null}
 }
 function sacarCamaraDelArco(){
  try{
   if(estado!=='kart'||!W||!W.camera)return;
   var c=W.camera.position;
   /* 1) la camara dentro de un bloque: se acerca al jugador hasta salir */
   if(typeof W.get==='function'){
    for(var k=0;k<12;k++){
     if(W.get(Math.floor(c.x),Math.floor(c.y),Math.floor(c.z))===0)break;
     var px=W.me.x-c.x,py=(W.me.y+1.35)-c.y,pz=W.me.z-c.z;
     var pl=Math.hypot(px,py,pz)||1;
     c.x+=px/pl*0.45;c.y+=py/pl*0.45;c.z+=pz/pl*0.45;
     if(Math.hypot(W.me.x-c.x,W.me.y+1.35-c.y,W.me.z-c.z)<1.2)break;
    }
   }
   /* 2) la camara dentro de un poste del arco (malla) */
   if(!postesArco)medirPostesArco();
   if(postesArco&&postesArco.length){
    for(var i=0;i<postesArco.length;i++){
     var q=postesArco[i];
     if(c.y<q.y-q.alto||c.y>q.y+q.alto)continue;
     var dx=c.x-q.x,dz=c.z-q.z,dh=Math.sqrt(dx*dx+dz*dz);
     if(dh>=q.r)continue;
     var f=(q.r+0.05)/(dh||0.001);
     c.x=q.x+dx*f;c.z=q.z+dz*f;
     try{W.camera.lookAt(W.me.x,W.me.y+1.35,W.me.z)}catch(e){}
    }
   }
  }catch(e){}
 }
 try{ win.__mkArco=function(){try{if(!postesArco)medirPostesArco();return postesArco}catch(e){return null}};
      win.__mkSacarCam=sacarCamaraDelArco; }catch(e){}
 function animarPublico(t){
  try{engancharCarteles()}catch(e){}
  try{ if(estado==='kart'&&t-tUltLimpieza>500){tUltLimpieza=t;limpiarAvataresSobreKarts()} }catch(e){}
  try{ if(estado==='kart'&&st.fase!=='meta'){ponerAvatarEnKart();ponerPilotoEnKart()} else asegurarAvatarAPie(); }catch(e){}
  try{ sacarCamaraDelArco() }catch(e){}
  try{
   if(!publico.length||!crearPublico()){requestAnimationFrame(animarPublico);return}
   var cam=null;try{cam=(W&&W.camera)?W.camera.position:null}catch(e){}
   var cx=cam?cam.x:0,cz=cam?cam.z:0;
   for(var i=0;i<publico.length;i++){
    var q=publico[i],g=q.g;
    if(!g)continue;
    var dx=g.position.x-cx,dz=g.position.z-cz;
    var d2=dx*dx+dz*dz;
    if(d2>45*45)continue;                 /* lejos: ni se toca, no cuesta */
    if(d2<18*18)q.salto=Math.min(1,q.salto+0.09);else q.salto=Math.max(0,q.salto-0.06);
    g.position.y=q.base+Math.sin(t*0.004+q.fase)*0.05+q.salto*Math.abs(Math.sin(t*0.018+q.fase))*0.30;
    g.rotation.z=Math.sin(t*0.003+q.fase)*0.06;
   }
  }catch(e){}
  requestAnimationFrame(animarPublico);
 }
 win.__mkPublico=function(){return publico.length};
 win.__mkPublicoArr=function(){return publico.map(function(q){return q.g})};
 win.__mkPublicoCreados=function(){var n=0;for(var i=0;i<publico.length;i++)if(publico[i].g)n++;return n};
 requestAnimationFrame(animarPublico);

 /* --- 5c. MOBILIARIO DE CIRCUITO (15 dic 2026) --------------------------
    Sam: «el mapa no esta personalizado para Mario Kart». Aqui habia un bosque
    de la aldea (tronco + copa de hojas) pegado a la valla y en el desierto
    cactus. Se quita entero: en el circuito no queda ni un arbol, ni una copa,
    ni un tronco. En su sitio va lo que tiene una pista de karts: pilas de
    neumaticos, postes con bandera y vallas de publicidad. Ralo a proposito
    (1,5% de las casillas de la franja) para no tapar la vista ni costar
    fluidez en el telefono. */
 for(z=3;z<SZ-3;z++)for(x=3;x<SX-3;x++){
  d=dist(x,z);
  if(d<WALL+2.2||d>WALL+9)continue;
  var hh=heightMap[z*SX+x];
  if(get(x,hh,z)!==(DES?B.ARENA:B.PASTO))continue;
  var q2=sh(x*5+3,z*11+7,sd+31);
  if(q2<0.985)continue;
  var clase=Math.floor(sh(x*13+1,z*3+7,sd+77)*3);
  if(clase===0){
   /* pila de neumaticos: dos bloques oscuros */
   set(x,hh+1,z,B.MADERAOSC);set(x,hh+2,z,B.MADERAOSC);
  }else if(clase===1){
   /* poste blanco con bandera */
   set(x,hh+1,z,B.NIEVE);set(x,hh+2,z,B.NIEVE);
   set(x,hh+3,z,q2>0.996?B.LADRILLO:B.NIEVE);
  }else{
   /* valla de publicidad baja */
   set(x,hh+1,z,B.NIEVE);
   if(sh(x+3,z+9,sd+91)>0.5)set(x+1,hh+1,z,B.LADRILLO);
  }
 }

 // setas decorativas y conos junto al piano
 for(var mi=0;mi<P.N;mi+=17){
  var pm2=P.m[mi];
  if(mi%34===0){
   var sx2=Math.round(pm2.x+pm2.nx*(WALL-0.3)),sz2=Math.round(pm2.z+pm2.nz*(WALL-0.3));
   var gy=heightMap[sz2*SX+sx2];
   set(sx2,gy+1,sz2,DES?B.PIEDRA:K1);set(sx2,gy+2,sz2,DES?B.ARENA:B.LADRILLO);set(sx2+1,gy+2,sz2,DES?B.ARENA:B.LADRILLO);
   set(sx2-1,gy+2,sz2,DES?B.ARENA:B.LADRILLO);set(sx2,gy+2,sz2+1,DES?B.ARENA:B.LADRILLO);
  }else{
   var cx2=Math.round(pm2.x+pm2.nx*(RH+KERB+0.9)),cz2=Math.round(pm2.z+pm2.nz*(RH+KERB+0.9));
   set(cx2,TY+1,cz2,DES?B.MADERAOSC:B.TERRACOTA);
  }
 }

 M.spawn[id]=[Math.round(P.m[P.N-40].x),Math.round(P.m[P.N-40].z)];
 M.lugares[id]={meta:[Math.round(P.m[0].x),Math.round(P.m[0].z)],tribunas:stands};
 if(ctx.wonders){
  ctx.wonders.push(['Línea de meta',Math.round(P.m[0].x),Math.round(P.m[0].z)]);
  for(var wi=0;wi<stands.length;wi++)ctx.wonders.push(['Tribuna '+(wi+1),stands[wi][0],stands[wi][1]]);
 }
 PISTA=P;
 M.yaGenerado[id]=true;
 return true;
}
M.gen.mario=function(ctx){return generarPista(ctx,'mario')};
M.gen.mario2=function(ctx){return generarPista(ctx,'mario2')};
M.gen.mario3=function(ctx){return generarPista(ctx,'mario3')};
M.gen.mario4=function(ctx){return generarPista(ctx,'mario4')};
M.gen.mario5=function(ctx){return generarPista(ctx,'mario5')};

/* =========================== MOTOR DE CARRERA ============================= */
var karts=[],estado='libre',st={fase:'libre',tCuenta:0,t0:0,tFin:0,reloj:0};
var inp={izq:0,der:0,acel:0,freno:0,salto:0};
/* 11 dic 2026: puente para el pad principal (pad-final.js). El teclado de kart
   vive ahora dentro del pad, asi que el pad necesita mover inp y llamar al
   item y a Bajarte. Solo expone eso: no cambia ninguna regla del juego. */
try{win.__mkSalto=function(){return karts[0]?(karts[0].y||0):0};}catch(e){}
try{win.__mkItemActual=function(){return karts[0]?(karts[0].item||''):''};}catch(e){}
try{win.__mkCajas={info:function(){var o=[];for(var i=0;i<boxes.length;i++){var b=boxes[i];o.push({i:i,x:+b.x.toFixed(1),z:+b.z.toFixed(1),y:+(b.y||0).toFixed(2),activo:!!b.activo,anim:+(b.anim||0)})}return {n:boxes.length,traza:trazaCajas.slice(-24),cajas:o}},
 poner:function(x,z,yaw){try{var k=karts[0];k.x=x;k.z=z;if(yaw!==undefined)k.yaw=yaw;k.v=0;k.y=0;k.vy=0;k.enAire=0;k.si=buscarCerca(k.si,x,z,200);return true}catch(e){return false}}}}catch(e){}
try{win.__mkPuente={inp:inp,estado:function(){return estado},usarItem:function(){usarItem()},bajar:function(){bajar()},recolocar:function(){try{return recolocar(karts[0])}catch(e){return false}}}}catch(e){}
var autoJugador=false;
var W=null;            // window.__w del motor
var escena=null;
var boxes=[],decor=[];
var mensajeEl=null,msgT=0;

function angNorm(a){while(a>Math.PI)a-=6.283185307;while(a<-Math.PI)a+=6.283185307;return a}
function solidoEn(m,x,y,z){return m.solido(Math.floor(x),y,Math.floor(z))}
function superficie(m,x,z){
 var t=m.bloque(Math.floor(x),TY,Math.floor(z));
 if(t===ROAD)return 'asfalto';
 if(t===K1||t===K2)return 'piano';
 return 'hierba';
}
/* 15 dic 2026 - el probador informo de un kart clavado contra el decorado que
   no salia ni con A ni con el joystick. Causa medida: choca() devolvia si o no,
   y si el kart ya estaba metido en un bloque, CUALQUIER paso (tambien hacia
   atras) seguia chocando, asi que la reversa no lo sacaba nunca. Ahora se
   cuentan los puntos en conflicto: se permite el paso cuando reduce el
   enganche, y solo se bloquea cuando lo aumenta o lo mantiene. Asi la reversa
   saca el kart y el choque no le quita el movimiento. */
function choquesDe(m,x,z,yaw){
 var fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
 var pts=[[fx*1.2,0],[fx*0.95+rx*0.82,0],[fx*0.95-rx*0.82,0],[-fx*0.9+rx*0.82,0],[-fx*0.9-rx*0.82,0]];
 var n=0;
 for(var i=0;i<pts.length;i++)if(solidoEn(m,x+pts[i][0],TY+1,z+pts[i][1]))n++;
 return n;
}
function choca(m,x,z,yaw){return choquesDe(m,x,z,yaw)>0}
// física arcade del kart: acelera, frena, gira, rebota en la valla
function recolocar(k){
 var mm=PISTA&&PISTA.m; if(!mm||!mm.length) return false;
 var p=mm[k.si]||mm[0], n=mm[(k.si+1)%PISTA.N]||p;
 k.x=p.x; k.z=p.z; k.v=0; k.turbo=0; k.slow=0; k.tFuera=0; k.tClavado=0;
 k.px=p.x; k.pz=p.z;
 k.yaw=Math.atan2(-(n.x-p.x),-(n.z-p.z));
 try{ grande('Kart en la pista',1200) }catch(e){}
 return true;
}
function pasoKart(k,dt,i,m){
 var acel=i.acel?1:0,freno=i.freno?1:0;
 var giro=(i.giro!==undefined&&i.giro!==0)?i.giro:((i.der?1:0)-(i.izq?1:0));
 var sup=superficie(m,k.x,k.z);
 var vmax=sup==='asfalto'?19.5:(sup==='piano'?17:10.5);
 /* 15 dic 2026 - salto del kart (Sam: «por eso pon el boton de saltar»).
    Impulso de 7.2 y gravedad de 18: altura maxima 7.2^2/(2*18) = 1.44 bloques,
    suficiente para llegar a las cajas que estan a 2 bloques del asfalto. */
 if(i.salto&&k.y<=0.001&&!k.enAire){k.vy=7.2;k.enAire=1;if(k===karts[0])try{audioTurbo()}catch(e){}}
 if(k.enAire){k.vy-=18*dt;k.y+=k.vy*dt;if(k.y<=0){k.y=0;k.vy=0;k.enAire=0}}
 if(k.turbo>0){k.turbo-=dt;vmax+=14}
 if(k.slow>0){k.slow-=dt;vmax=Math.min(vmax,6.5);acel=0}
 if(acel)k.v+=(k.v<0?26:(13+(k.turbo>0?11:0)))*dt;
 /* Sam (11 dic 07:34): B frena, y cuando el kart ya esta parado mete REVERSA.
    Es la forma de salir de un choque ahora que nadie lo recoloca solo. */
 if(freno){ if(k.v>0.15)k.v=Math.max(0,k.v-30*dt); else k.v=Math.max(-6.5,k.v-9*dt); }
 if(!acel&&!freno){var fr=4.2*dt;if(k.v>0)k.v=Math.max(0,k.v-fr);else if(k.v<0)k.v=Math.min(0,k.v+fr)}
 if(k.v>vmax)k.v=Math.max(vmax,k.v-14*dt);
 if(k.v<-6)k.v=-6;
 /* rescate: si se sale de la pista o se queda clavado, se vuelve a poner
    en el ultimo punto de la pista (Sam: me quedo atrapado en una
    carrera que no puedo terminar) */
 if(sup==='hierba'){ k.tFuera=(k.tFuera||0)+dt; } else { k.tFuera=0; }
 /* 15 dic 2026 - Sam: «te quedas clavado a 0 km/h en el pasto y no hay forma de
    volver». Fuera del asfalto no hay trazado al que volver, asi que se devuelve
    el kart al punto mas cercano de la pista. Se espera a que este parado (2,5 s)
    o a que lleve 6 s fuera, para no teletransportar a quien corta campo a
    proposito. Antes habia un rescate y se quito entero; ahora solo actua fuera
    de la pista, que es justo el caso en el que no hay salida. */
 if(PISTA&&(k.tFuera>2.5&&Math.abs(k.v)<1.2||k.tFuera>6)){
  var siR=buscarCerca(k.si||0,k.x,k.z,400);
  var NR=PISTA.N||1;
  var mR=PISTA.m[((siR%NR)+NR)%NR];
  if(mR){
   k.x=mR.x;k.z=mR.z;k.yaw=mR.ang;k.v=0;k.y=0;k.vy=0;k.enAire=0;
   k.si=siR;k.tFuera=0;k.tClavado=0;k.px=k.x;k.pz=k.z;
   if(k===karts[0])try{grande('Vuelves a la pista',1400)}catch(e){}
  }
 }
 /* clavado = empuja y no avanza. Antes se medía |v| y no servía: al chocar
    de morro contra la valla el kart rebota (v sube a 3 y cae a -0.9), así que
    |v| pasaba de 0.25 casi todo el rato, el contador se reiniciaba y no había
    rescate (medido: 340 choques en 6 s con A pulsada y el kart clavado en
    z=100). Ahora se mide lo que de verdad se ha movido: si empuja 2,5 s sin
    recorrer 1,2 unidades, se recoloca en la pista. */
 if(acel){ k.tAcel=0; } else { k.tAcel=(k.tAcel||0)+dt; }
 if(k.px===undefined||Math.hypot(k.x-k.px,k.z-k.pz)>1.2){ k.px=k.x; k.pz=k.z; k.tClavado=0; k.chWin=(k.choques||0); }
 else if(k.tAcel<0.5&&(k.choques||0)>=(k.chWin||0)+2){ k.tClavado=(k.tClavado||0)+dt; }
 /* Sam (11 dic 07:34): ya NO se recoloca solo. El kart se queda donde choco y
    el que lo saca es el jugador, con reversa y volante. Solo se le dice como. */
 /* 15 dic 2026 - Sam: el aviso salia conduciendo normal (medido a 28 km/h en
    plena recta). Ahora solo sale si de verdad esta atascado: parado o casi,
    sin haber avanzado, y tocando algo (valla o pilar). En cuanto se mueve, se
    borra. */
 if(k.tClavado>1.2&&Math.abs(k.v)<1.2&&choca(m,k.x,k.z,k.yaw)){
  var ah2=performance.now();
  if(!k.tAviso||ah2-k.tAviso>6000){k.tAviso=ah2;try{grande('Reversa con B para salir',1500)}catch(e){}}
 }else{k.tAviso=0}
 if(Math.abs(k.v)>1.5)k.tClavado=0;
 if(k.tClavado>60)k.tClavado=60;
 /* Sam (11 dic 07:34): el volante gira tambien parado y en reversa. Antes la
    autoridad era proporcional a |v| (parado no giraba nada) y en reversa se
    invertia. Ahora hay un minimo de 0.34 y el sentido es el mismo que
    avanzando, como en Mario Kart. */
 var vr=Math.min(1,Math.abs(k.v)/2.4);
 if(vr<0.34)vr=0.34;
 var turn=2.55*vr;
 k.yaw-=giro*turn*dt;
 var fx=-Math.sin(k.yaw),fz=-Math.cos(k.yaw);
 var pasos=Math.max(1,Math.ceil(Math.abs(k.v)*dt/0.3));
 var dentro=choquesDe(m,k.x,k.z,k.yaw);          /* enganche actual */
 for(var s=0;s<pasos;s++){
  var nx=k.x+fx*k.v*dt/pasos,nz=k.z+fz*k.v*dt/pasos;
  if(nx<2||nz<2||nx>SX-2||nz>SZ-2){k.v*=-0.2;break}
  var ahora=choquesDe(m,nx,nz,k.yaw);
  if(ahora>0&&ahora>=dentro){                    /* choca mas o igual: se frena */
   if(dentro===0){k.v*=-0.28;k.choques=(k.choques||0)+1}
   break;
  }
  k.x=nx;k.z=nz;
 }
 k.rueda=(k.rueda||0)+k.v*dt;
}
function buscarCerca(si,x,z,win){
 var N=PISTA.N,mm=PISTA.m,best=si,bd=1e9;
 for(var i=-win;i<=win;i++){
  var j=((si+i)%N+N)%N,p=mm[j],dx=p.x-x,dz=p.z-z,d=dx*dx+dz*dz;
  if(d<bd){bd=d;best=j}
 }
 return best;
}
function avanzar(k,siNuevo){
 var N=PISTA.N,d=siNuevo-k.si;
 if(d>N/2)d-=N;if(d<-N/2)d+=N;
 k.total+=d;k.si=siNuevo;
}
// la parrilla arranca detras de la linea: el primer cruce abre la vuelta 1, no la cierra
function vueltaDe(k){return Math.max(0,Math.floor((k.startSi+k.total)/PISTA.N)-1)}
function pasoBot(k,dt,m){
 var N=PISTA.N,mm=PISTA.m;
 var si=buscarCerca(k.si,k.x,k.z,70);k.si=si;
 var look=Math.round(7+k.v*0.62);
 var c1=mm[si].ang,c2=mm[(si+Math.round(look*1.5))%N].ang;
 var curv=angNorm(c2-c1);
 // linea de carrera: se cierra hacia el interior de la curva
 var apex=clamp(-curv*2.6,-1.5,1.5);
 var off=clamp(k.off+apex,-2.3,2.3);
 var a=mm[(si+look)%N];
 var ox=a.x+a.nx*off,oz=a.z+a.nz*off;
 // si otro kart va justo delante, se aparta un poco
 for(var q=0;q<karts.length;q++){
  var o=karts[q];if(o===k)continue;
  var ddx=o.x-k.x,ddz=o.z-k.z;
  if(ddx*ddx+ddz*ddz<9){
   var adelante=(-Math.sin(k.yaw))*ddx+(-Math.cos(k.yaw))*ddz;
   if(adelante>0){ox+=a.nx*(off>0?-1.1:1.1);oz+=a.nz*(off>0?-1.1:1.1)}
  }
 }
 var dx=ox-k.x,dz=oz-k.z;
 var des=Math.atan2(-dx,-dz);
 var dif=angNorm(des-k.yaw);
 // si se va al cesped, vuelve al centro de la pista
 var dcentro=Math.hypot(mm[si].x-k.x,mm[si].z-k.z);
 var fuera=dcentro>RH+KERB*0.5;
 if(fuera){dif=angNorm(Math.atan2(-(mm[si].x-k.x),-(mm[si].z-k.z))-k.yaw)}
 var vt=clamp((19.2-Math.abs(curv)*11.5)*k.skill,8,20);
 if(fuera)vt=Math.min(vt,9.5);
 var g2=clamp(-dif*1.7,-1,1);
 var i2={giro:Math.abs(g2)<0.02?0:g2,acel:true,freno:false};
 if(k.v>vt+0.5){i2.acel=false;i2.freno=true}
 else if(k.v>vt){i2.acel=false}
 if(Math.abs(dif)>0.62)i2.acel=false;
 if(k.item==='seta'&&Math.abs(curv)<0.12&&k.v>10){k.turbo=1.3;k.item=null}
 if(k.item==='caparazon'){
  var obj=kartDelante(k,16);
  if(obj){lanzarShell(k,1);k.item=null}
  else{var objAtras=kartDetras(k,12);if(objAtras){lanzarShell(k,-1);k.item=null}}
 }
 pasoKart(k,dt,i2,m);
}

function kartDelante(k,maxd){
 var mejor=null,md=maxd;
 for(var i=0;i<karts.length;i++){
  var o=karts[i];if(o===k)continue;
  var ddx=o.x-k.x,ddz=o.z-k.z;
  var adelante=(-Math.sin(k.yaw))*ddx+(-Math.cos(k.yaw))*ddz;
  if(adelante<=0)continue;
  var d=Math.hypot(ddx,ddz);
  if(d<md){md=d;mejor=o}
 }
 return mejor;
}
function kartDetras(k,maxd){
 var mejor=null,md=maxd;
 for(var i=0;i<karts.length;i++){
  var o=karts[i];if(o===k)continue;
  var ddx=o.x-k.x,ddz=o.z-k.z;
  var atras=(-Math.sin(k.yaw))*ddx+(-Math.cos(k.yaw))*ddz;
  if(atras>=-1)continue;
  var d=Math.hypot(ddx,ddz);
  if(d<md){md=d;mejor=o}
 }
 return mejor;
}
function lanzarShell(p,dir){
 var d0=dir||1;
 var sh=null;
 try{if(escena&&win.THREE){sh=crearCaparazon();sh.visible=true}}catch(e){sh=null}
 var s0=PISTA.m[p.si];
 shells.push({si:p.si,dir:d0,t:0,g:sh,dueño:p,x:s0.x+s0.nx*p.off,z:s0.z+s0.nz*p.off});
 if(p.bot)st.shellsBot=(st.shellsBot||0)+1;
}

/* ------------------------- carrera: orden y objetos ------------------------ */
function progreso(k){return (k.startSi+k.total)/PISTA.N}
function ordenarCarrera(arr){
 return arr.slice().sort(function(a,b){
  if(a.fin&&b.fin)return a.fin-b.fin;
  if(a.fin)return -1;
  if(b.fin)return 1;
  var dif=progreso(b)-progreso(a);
  if(Math.abs(dif)>0.004)return dif;
  return (a.place||9)-(b.place||9)});
}
function posiciones(){
 var arr=ordenarCarrera(karts);
 for(var i=0;i<arr.length;i++)arr[i].place=i+1;
 return arr;
}
var shells=[],luces=[],mejorRecord=0,estrellas=[],nubes=[];
function guardarMejor(ms){
 try{if(!mejorRecord||ms<mejorRecord){mejorRecord=ms;localStorage.setItem('mk_mejor_'+claveRecord(),String(Math.round(ms)))}}catch(e){}
}
function cargarMejor(){
 try{var v=parseFloat(localStorage.getItem('mk_mejor_'+claveRecord())||'0');if(v>0)mejorRecord=v}catch(e){}
}
function crearLuces(){
 var pm=PISTA.m[3];
 var g=new THREE.Group();
 g.position.set(pm.x,TY+5.4,pm.z);
 g.rotation.y=pm.ang;
 var barra=new THREE.Mesh(new THREE.BoxGeometry(3.2,0.5,0.35),matCol(0x222222));
 g.add(barra);
 luces=[];
 for(var i=0;i<3;i++){
  var m=new THREE.Mesh(new THREE.SphereGeometry(0.32,10,8),matCol(0x330000));
  m.position.set(-1.05+i*1.05,0,0.24);g.add(m);luces.push(m);
 }
 escena.add(g);
}
function actualizarLuces(){
 if(!luces.length)return;
 var enc=0;
 if(st.fase==='cuenta'){var falta=st.tCuenta-performance.now();enc=Math.min(3,Math.max(0,Math.ceil((3200-falta)/800)))}
 var verde=(st.fase==='corre'||st.fase==='fin');
 for(var i=0;i<luces.length;i++){
  var c=verde?0x22ff55:(i<enc?0xff2a2a:0x330000);
  if(luces[i].material.color.getHex()!==c)luces[i].material.color.setHex(c);
 }
}
var ITEMS=['seta','caparazon'];
function darItem(k){
 // 60% seta, 40% caparazon (determinista por kart y caja, no por Math.random)
 var n=(k.boxes||0)+1;k.boxes=n;
 k.item=(((k.startSi+n*37)%10)<6)?'seta':'caparazon';
}
function crearCaparazon(){
 var g=new THREE.Group();
 var c1=new THREE.Mesh(new THREE.SphereGeometry(0.42,10,8),matCol(0x2fae4a));
 g.add(c1);
 var c2=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.18,0.9),matCol(0xf5f5f5));
 c2.position.y=0.02;g.add(c2);
 var c3=new THREE.Mesh(new THREE.SphereGeometry(0.2,8,6),matCol(0xffe066));
 c3.position.y=0.42;g.add(c3);
 g.visible=false;escena.add(g);return g;
}
/* 15 dic 2026 - cada pista guarda su propio record (antes todas escribian en
   mk_mejor_mario y la marca del circuito salia tambien en las otras). */
function claveRecord(){
 var k='';try{k=new URL(location.href).searchParams.get('w')||''}catch(e){}
 if(!k){try{k=W&&W.WORLD||''}catch(e){}}
 return k||'mario';
}
function usarItem(){
 var p=karts[0];
 if(estado!=='kart'||st.fase!=='corre'||!p.item)return false;
 var it=p.item;p.item=null;p.boxes=0;
 if(it==='seta'){p.turbo=1.7;grande('¡TURBO!',700);audioTurbo()}
 else{
  lanzarShell(p);
  grande('¡CAPARAZÓN!',700);
 }
 actualizarHud(performance.now());
 return true;
}
function golpear(k,quien){
 k.slow=1.5;k.spin=1.1;k.v=Math.min(k.v,3);
 if(k===karts[0])grande('¡IMPACTO!',900);
}
function pasoShells(dt){
 var N=PISTA.N,ds=PISTA.largo/N,vs=26;
 for(var i=shells.length-1;i>=0;i--){
  var s=shells[i];s.t+=dt;
  s.si=((s.si+(s.dir||1)*vs*dt/ds)%N+N)%N;
  var p=PISTA.m[Math.floor(s.si)%N];
  s.x=p.x;s.z=p.z;
  if(s.g){s.g.position.set(p.x,TY+1.25,p.z);s.g.rotation.y+=dt*7}
  var hit=null;
  for(var q=0;q<karts.length;q++){
   var k=karts[q];if(k===s.dueño)continue;
   if(Math.hypot(k.x-s.x,k.z-s.z)<2.0){hit=k;break}
  }
  if(hit||s.t>5.5){
   if(hit)golpear(hit,s.dueño);
   if(s.g){s.g.visible=false;try{escena.remove(s.g)}catch(e){}}
   shells.splice(i,1);
  }
 }
}
function crearFlamas(k){
 var g=new THREE.Group();
 for(var i=0;i<3;i++){
  var f=new THREE.Mesh(new THREE.ConeGeometry(0.22-i*0.04,0.75,6),
   matCol(i===0?0xffe066:(i===1?0xff9a1a:0xff4d1a)));
  f.position.set(0,0.28,0.95+i*0.22);f.rotation.x=Math.PI/2;g.add(f);
 }
 g.position.set(0,0,0);g.visible=false;
 if(k.g)k.g.add(g);
 return g;
}
/* ------------------------------ modelos 3D -------------------------------- */
function matCol(c){return new THREE.MeshBasicMaterial({color:c})}
function caja(w,h,d,c){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),matCol(c))}
function crearKart(color,casco){
 var g=new THREE.Group();
 var chasis=caja(1.7,0.3,2.6,0x2a2a2a);chasis.position.y=0.45;g.add(chasis);
 var cuerpo=caja(1.45,0.55,2.0,color);cuerpo.position.set(0,0.78,0.1);g.add(cuerpo);
 var morro=caja(1.0,0.32,0.75,color);morro.position.set(0,0.66,-1.25);g.add(morro);
 var aleron=caja(1.5,0.12,0.42,0x1a1a1a);aleron.position.set(0,1.15,1.15);g.add(aleron);
 var asiento=caja(0.85,0.5,0.18,0x1a1a1a);asiento.position.set(0,1.0,0.85);g.add(asiento);
 var ruedas=[];
 for(var sx=-1;sx<=1;sx+=2)for(var sz=-1;sz<=1;sz+=2){
  var r=caja(0.34,0.62,0.62,0x111111);r.position.set(sx*0.88,0.33,sz*0.85);g.add(r);ruedas.push(r);
 }
 // piloto
 var torso=caja(0.5,0.55,0.34,0x2f6fd0);torso.position.set(0,1.2,0.55);g.add(torso);
 var cabeza=caja(0.44,0.44,0.44,0xf1c27d);cabeza.position.set(0,1.66,0.5);g.add(cabeza);
 var gorra=caja(0.48,0.16,0.48,casco);gorra.position.set(0,1.86,0.5);g.add(gorra);
 var visera=caja(0.44,0.08,0.2,casco);visera.position.set(0,1.8,0.24);g.add(visera);
 /* 15 dic 2026 - el kart trae su propio piloto (Sam: «el Mario que el kart trae
    de fabrica encima»). Se etiqueta para poder apagarlo cuando el jugador se
    monta y su avatar hace de conductor; en los karts de los bots se queda. */
 g.userData.piloto=[torso,cabeza,gorra,visera];
 var volante=caja(0.06,0.32,0.32,0x111111);volante.position.set(0,1.05,-0.35);g.add(volante);
 g.userData.ruedas=ruedas;
 var itG=new THREE.Group();itG.position.set(0,1.42,1.0);
 var seta=new THREE.Group();
 var sombrero=new THREE.Mesh(new THREE.SphereGeometry(0.3,10,6,0,6.283,0,1.5708),matCol(0xe03a2a));sombrero.position.y=0.24;seta.add(sombrero);
 var tallo=caja(0.22,0.26,0.22,0xf4e6c8);tallo.position.y=0.13;seta.add(tallo);
 for(var mm=0;mm<3;mm++){
  var man=new THREE.Mesh(new THREE.SphereGeometry(0.08,6,4),matCol(0xffffff));
  man.position.set(Math.cos(mm*2.1)*0.17,0.34,Math.sin(mm*2.1)*0.17);seta.add(man);
 }
 var cap=new THREE.Group();
 var capa=new THREE.Mesh(new THREE.SphereGeometry(0.3,10,6,0,6.283,0,1.5708),matCol(0x2fae4a));capa.position.y=0.18;cap.add(capa);
 var borde=new THREE.Mesh(new THREE.CylinderGeometry(0.31,0.31,0.1,10),matCol(0xf0e0b0));borde.position.y=0.16;cap.add(borde);
 seta.visible=false;cap.visible=false;
 itG.add(seta);itG.add(cap);g.add(itG);
 g.userData.itemSeta=seta;g.userData.itemCap=cap;
 return g;
}
/* 15 dic 2026 - Sam: «los carteles estan como espejo su texto». Todos los
   carteles, arcos y vallas se dibujaban en un plano de doble cara: por detras se
   veia la textura del reves, espejada. Aqui se convierte cada cartel en DOS
   planos de una sola cara, el segundo girado media vuelta: se mire por donde se
   mire, el texto se lee derecho. */
function textoDoble(malla){
 try{
  if(!malla||!malla.material||malla.userData&&malla.userData.__doble)return malla;
  malla.material.side=THREE.FrontSide;
  malla.material.needsUpdate=true;
  var gemela=new THREE.Mesh(malla.geometry,malla.material);
  gemela.position.copy(malla.position);
  gemela.rotation.copy(malla.rotation);
  gemela.rotation.y+=Math.PI;
  gemela.position.x+=Math.sin(malla.rotation.y)*0.012;
  gemela.position.z+=Math.cos(malla.rotation.y)*0.012;
  gemela.userData.__doble=1;
  malla.userData=malla.userData||{};
  malla.userData.__doble=1;
  if(malla.parent)malla.parent.add(gemela);
  return malla;
 }catch(e){return malla}
}
function texturaTexto(txt,bg,fg,ancho,alto,fs){
 var cv=document.createElement('canvas');cv.width=ancho||512;cv.height=alto||128;
 var g=cv.getContext('2d');
 g.fillStyle=bg||'#1b1b1b';g.fillRect(0,0,cv.width,cv.height);
 g.strokeStyle='#ffd400';g.lineWidth=8;g.strokeRect(4,4,cv.width-8,cv.height-8);
 g.fillStyle=fg||'#ffe066';g.textAlign='center';g.textBaseline='middle';
 var f=fs||72;g.font='900 '+f+'px system-ui,sans-serif';
 while(g.measureText(txt).width>cv.width-40&&f>12){f-=4;g.font='900 '+f+'px system-ui,sans-serif'}
 g.fillText(txt,cv.width/2,cv.height/2+4);
 var tx=new THREE.CanvasTexture(cv);tx.minFilter=THREE.LinearFilter;return tx;
}
function cartel(txt,ancho,alto,px,py,pz,ry){
 var m=new THREE.Mesh(new THREE.PlaneGeometry(ancho,alto),
  new THREE.MeshBasicMaterial({map:texturaTexto(txt,'#111111','#ffe066'),side:THREE.DoubleSide}));
 m.position.set(px,py,pz);m.rotation.y=ry;escena.add(m);decor.push(m);
 textoDoble(m);return m;
}

/* ------------------------- estilo del modo carrera ------------------------ */
function inyectarCss(){
 if(win.__mkCss)return;win.__mkCss=1;
 var st=document.createElement('style');
 st.textContent='body.mk-conduciendo #hearts,body.mk-conduciendo #cross,'+
  'body.mk-conduciendo #bFly,body.mk-conduciendo #bInv,body.mk-conduciendo #bJump,'+
  'body.mk-conduciendo #bDown,body.mk-conduciendo #stick,body.mk-conduciendo #bMic,'+
  'body.mk-conduciendo #hud,body.mk-conduciendo #status,body.mk-conduciendo #bSet,body.mk-conduciendo #bBuild{display:none!important}'+
  'body.mk-conduciendo #bRun,body.mk-conduciendo #bCorrer{display:none!important}'+
 'body.mk-conduciendo #wsel{pointer-events:none!important}'+
 'body.mk-conduciendo #nm{display:none!important}'+
 /* Panel de resultados abierto: se apagan los controles del motor y del mundo
    (joystick, A, B, item, Bajarte, HUD, minimapa, Drones, grabar, salir) para
    que no se dibujen ni se coman el toque de "Correr otra vez" / "Salir". */
 'body.mk-meta #mkCtl,body.mk-meta #mkHud,body.mk-meta #mkSubir,'+
 'body.mk-meta #stick,body.mk-meta #bar,body.mk-meta .pbtn,'+
 'body.mk-meta #bJump,body.mk-meta #bFly,body.mk-meta #bInv,body.mk-meta #bMic,body.mk-meta #bDown,'+
 'body.mk-meta #bBuild,body.mk-meta #bSet,body.mk-meta #bChat,body.mk-meta #mcSalir,'+
 'body.mk-meta #mm,body.mk-meta #wpHud,body.mk-meta #hearts,body.mk-meta #status,'+
 'body.mk-meta #recBtn,body.mk-meta #liftUI,'+
 'body.mk-meta .mcdr-btn,body.mk-meta .mcdr-panel,body.mk-meta .mcdr-capa,'+
 'body.mk-meta .mcdr-volver,body.mk-meta .mcdr-soltar,body.mk-meta .mcdr-recoger{display:none!important}'+
 '@media (max-width:520px){body.mk-conduciendo #mkHud>div:first-child{width:100%!important;justify-content:flex-end!important;padding-right:8px!important;box-sizing:border-box!important}'+
 'body.mk-conduciendo #mkVuelta,body.mk-conduciendo #mkTiempo,body.mk-conduciendo #mkPos{font-size:12px!important;padding:2px 6px!important}}'+
 '@media (max-width:520px){#bar{top:calc(max(8px,env(safe-area-inset-top)) + 122px)!important;bottom:auto!important}}'+
 /* el sitio de #mkSubir lo decide colocarSubir() midiendo: esta regla lo
   estiraba de top a bottom en pantallas de menos de 520 px */
 'html.mkMundo #mkSubir{height:auto!important;width:auto!important;bottom:auto!important}'+
 /* 15 dic 2026 - Sam: en el mundo del kart no debe haber objetos del mundo
    principal. La barra de la mano (madera, antorcha, tablon...) se apaga en todo
    el mundo del kart, tambien a pie; la barra propia del kart va aparte. */
 'html.mkMundo #bar{display:none!important}'+
 'html.mkMundo #hearts{display:none!important}';
 document.head.appendChild(st);
}

/* ------------------------------- sonido ---------------------------------- */
var ac=null,oscM=null,ganM=null,filtroM=null,ruidoBuf=null;
function audioOn(){
 try{
  if(ac){if(ac.state==='suspended')ac.resume();return}
  var AC=win.AudioContext||win.webkitAudioContext;if(!AC)return;
  ac=new AC();
  oscM=ac.createOscillator();oscM.type='sawtooth';oscM.frequency.value=70;
  filtroM=ac.createBiquadFilter();filtroM.type='lowpass';filtroM.frequency.value=420;
  ganM=ac.createGain();ganM.gain.value=0.0001;
  oscM.connect(filtroM);filtroM.connect(ganM);ganM.connect(ac.destination);
  oscM.start();
  var n=Math.floor(ac.sampleRate*0.4),buf=ac.createBuffer(1,n,ac.sampleRate),dd=buf.getChannelData(0);
  for(var i=0;i<n;i++)dd[i]=(i%2?1:-1)*0.35*(1-i/n);
  ruidoBuf=buf;
  if(ac.state==='suspended')ac.resume();
 }catch(e){ac=null}
}
function audioMotor(v,turbo){
 try{
  if(!ac||!ganM)return;
  var f=Math.min(1,Math.abs(v)/19.5);
  oscM.frequency.setTargetAtTime(58+f*105+(turbo>0?28:0),ac.currentTime,0.06);
  filtroM.frequency.setTargetAtTime(320+f*980,ac.currentTime,0.08);
  ganM.gain.setTargetAtTime(estado==='kart'?0.03+f*0.035:0,ac.currentTime,0.08);
 }catch(e){}
}
function audioTurbo(){
 try{
  if(!ac||!ruidoBuf)return;
  var src=ac.createBufferSource();src.buffer=ruidoBuf;
  var f2=ac.createBiquadFilter();f2.type='bandpass';f2.Q.value=1.2;
  f2.frequency.setValueAtTime(500,ac.currentTime);f2.frequency.exponentialRampToValueAtTime(2400,ac.currentTime+0.45);
  var g2=ac.createGain();g2.gain.setValueAtTime(0.0001,ac.currentTime);
  g2.gain.exponentialRampToValueAtTime(0.16,ac.currentTime+0.05);
  g2.gain.exponentialRampToValueAtTime(0.0001,ac.currentTime+0.5);
  src.connect(f2);f2.connect(g2);g2.connect(ac.destination);
  src.start();src.stop(ac.currentTime+0.55);
 }catch(e){}
}
function audioOff(){try{if(ganM&&ac)ganM.gain.setTargetAtTime(0.0001,ac.currentTime,0.05)}catch(e){}}

/* --------------------------------- HUD ------------------------------------ */
var hud=null,ctl=null,msgEl=null,btnSubir=null,btnBajarte=null;
function crearHud(){
 if(hud)return;
 hud=document.createElement('div');hud.id='mkHud';
 hud.style.cssText='position:fixed;left:0;right:0;top:calc(max(6px,env(safe-area-inset-top)) + 2px);z-index:8;pointer-events:none;text-align:center;font-family:system-ui,-apple-system,sans-serif;display:none';
 hud.innerHTML='<div style="display:inline-flex;gap:6px;align-items:center;justify-content:center">'+
  '<span id="mkVuelta" style="background:#000b;border:3px solid #fff;border-radius:12px;padding:3px 10px;font-weight:900;font-size:16px;color:#ffd400;text-shadow:0 2px 0 #000">VUELTA 1/3</span>'+
  '<span id="mkTiempo" style="background:#000b;border:3px solid #fff;border-radius:12px;padding:3px 10px;font-weight:900;font-size:16px;color:#fff">0:00.00</span>'+
  '<span id="mkPos" style="background:#000b;border:3px solid #fff;border-radius:12px;padding:3px 10px;font-weight:900;font-size:16px;color:#7fffa0">1º/4</span></div>'+
  '<div style="margin-top:4px;display:flex;gap:10px;align-items:center;justify-content:center">'+
  '<span id="mkVel" style="font-weight:900;font-size:13px;color:#fff;text-shadow:0 2px 4px #000">0 km/h</span>'+
  '<span id="mkBest" style="font-weight:900;font-size:12px;color:#ffe066;text-shadow:0 2px 3px #000">MEJOR —</span></div>'+
  '<div id="mkMsg" style="position:fixed;left:0;right:0;top:30%;font-weight:900;font-size:46px;font-size:clamp(24px,8.2vw,46px);color:#ffe066;text-shadow:0 4px 0 #b06a00,0 0 18px #000;opacity:0;transition:opacity .2s"></div>';
 document.body.appendChild(hud);
 msgEl=hud.querySelector('#mkMsg');
}
function grande(t,ms){
 if(!msgEl)return;
 /* 11 dic 2026 (probador): al bajarse del kart se pone #mkMsg en
    display:none (linea de salida) y nada lo volvia a poner, asi que el aviso
    solo se veia la primera vez de la sesion. */
 msgEl.textContent=t;msgEl.style.display='block';msgEl.style.opacity='1';
 clearTimeout(msgT);msgT=setTimeout(function(){msgEl.style.opacity='0'},ms||1200);
}
function fmt(ms){
 if(ms<0)ms=0;
 var t=ms/1000,m=Math.floor(t/60),s=t-m*60;
 return m+':'+(s<10?'0':'')+s.toFixed(2);
}
function crearControles(){
 if(ctl)return;
 ctl=document.createElement('div');ctl.id='mkCtl';
 ctl.style.cssText='position:fixed;inset:0;z-index:30;display:none;touch-action:none';
 var mk=function(id,txt,estilo){
  var b=document.createElement('button');b.id=id;b.textContent=txt;
  b.style.cssText='position:absolute;border:4px solid #fff;border-radius:50%;font:900 30px system-ui;color:#fff;touch-action:none;pointer-events:auto;'+estilo;
  var on=function(e){e.preventDefault();e.stopPropagation();inp[id==='mkA'?'acel':id==='mkB'?'freno':id==='mkL'?'izq':'der']=1;b.style.opacity='.55';
   if(ac&&ac.state==='suspended')ac.resume();
   if(id==='mkA'){inp.tToque=performance.now();inp.lat=null}};
  var off=function(e){if(e){e.preventDefault();e.stopPropagation()}inp[id==='mkA'?'acel':id==='mkB'?'freno':id==='mkL'?'izq':'der']=0;b.style.opacity='1'};
  b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);
  b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);
  b.addEventListener('touchstart',function(e){e.preventDefault();on(e)},{passive:false});
  b.addEventListener('touchend',function(e){e.preventDefault();off(e)},{passive:false});
  ctl.appendChild(b);return b;
 };
 // volante tactil: pad horizontal proporcional, sin zona muerta
 /* volante compacto abajo a la derecha: aro, raya y centro, semitransparente.
    Antes era un rectangulo grande a la izquierda que parecia un minimapa. */
 var pad=document.createElement('div');pad.id='mkPad';
 pad.style.cssText='position:absolute;left:10px;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 6px);width:150px;height:150px;border-radius:50%;border:4px solid rgba(255,255,255,.6);background:rgba(0,0,0,.3);pointer-events:auto;touch-action:none;box-sizing:border-box';
 var aro=document.createElement('div');aro.id='mkAro';
 aro.style.cssText='position:absolute;inset:11px;border-radius:50%;border:10px solid rgba(240,240,240,.7);box-sizing:border-box';
 var raya=document.createElement('div');raya.id='mkRaya';
 raya.style.cssText='position:absolute;left:24px;right:24px;top:50%;height:9px;margin-top:-4px;border-radius:5px;background:rgba(240,240,240,.65);will-change:transform';
 var knob=document.createElement('div');knob.id='mkKnob';
 knob.style.cssText='position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(214,40,40,.85);border:3px solid rgba(255,255,255,.9);box-shadow:0 3px 10px #0006;will-change:transform';
 pad.appendChild(aro);pad.appendChild(raya);pad.appendChild(knob);
 var ptrPad=null;
 var moverPad=function(cx){
  var r=pad.getBoundingClientRect();
  var dx=(cx-(r.left+r.width/2))/(r.width*0.32);
  dx=Math.max(-1,Math.min(1,dx));
  inp.giro=Math.abs(dx)<0.02?0:dx;
  knob.style.transform='translateX('+(inp.giro*r.width*0.26).toFixed(1)+'px)';
  raya.style.transform='rotate('+(inp.giro*26).toFixed(1)+'deg)';
 };
 pad.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();if(ac&&ac.state==='suspended')ac.resume();ptrPad=e.pointerId;try{pad.setPointerCapture(ptrPad)}catch(_){}moverPad(e.clientX)});
 pad.addEventListener('pointermove',function(e){if(ptrPad===null||e.pointerId!==ptrPad)return;e.preventDefault();moverPad(e.clientX)});
 var soltarPad=function(e){if(e&&ptrPad!==null&&e.pointerId!==ptrPad)return;ptrPad=null;inp.giro=0;knob.style.transform='translateX(0)';raya.style.transform='rotate(0deg)'};
 pad.addEventListener('pointerup',soltarPad);pad.addEventListener('pointercancel',soltarPad);
 ctl.appendChild(pad);
 mk('mkA','A','right:14px;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 6px);width:96px;height:96px;background:#1f9a3f');
 mk('mkB','B','right:122px;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 10px);width:74px;height:74px;background:#b32d2d;font-size:26px');
 var it=document.createElement('button');it.id='mkItem';it.textContent='';
 it.style.cssText='position:absolute;right:30px;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 112px);width:66px;height:66px;border:4px solid #fff;border-radius:50%;background:#0009;color:#fff;font:900 32px system-ui;pointer-events:auto;display:block;opacity:.45;touch-action:none';
 it.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();
  if(!karts[0]||!karts[0].item){grande('Coge un item en las cajas ?',900);return}
  usarItem()});
 ctl.appendChild(it);
 var sal=document.createElement('button');sal.id='mkBajarte';sal.textContent='Bajarte';
 sal.style.cssText='position:absolute;left:8px;top:calc(max(8px,env(safe-area-inset-top)) + 58px);padding:8px 16px;border:3px solid #fff;border-radius:10px;background:#0009;color:#fff;font:800 14px system-ui;pointer-events:auto;white-space:nowrap';
 sal.addEventListener('click',function(e){e.stopPropagation();bajar()});
 ctl.appendChild(sal);btnBajarte=sal;
 document.body.appendChild(ctl);
 colocarBajarte();
 if(!win.__mkResize){win.__mkResize=1;win.addEventListener('resize',function(){colocarBajarte()})}
}
/* 11 dic 2026: "Subir al kart" estaba abajo al centro a 104 px del borde y en
   pantallas de 390 px de alto quedaba fuera de vista (y=420). Ahora se coloca
   midiendo: se baja por la columna izquierda hasta el primer hueco libre de su
   alto, contando mapa, lista de conectados, HUD, barra de casillas y los
   botones del pad; nunca se sale de la pantalla. */
var _tSub=0;
function colocarSubir(){
 if(!btnSubir)return;
 try{
  var W=window.innerWidth,H=window.innerHeight;
  var alto=btnSubir.offsetHeight||44, ancho=btnSubir.offsetWidth||150;
  var occ=[],i;
  /* Sam (11 dic 06:00): el aviso caia debajo del panel de chat (aviso en
     y=151, chat hasta y=260) porque solo contaban las cajas que cabian en la
     mitad izquierda (r.right < W*0.45) y el chat, al ser ancho, se
     descartaba. Ahora cuenta cualquier caja que se cruce con la franja
     horizontal del boton, salvo las capas a pantalla completa. */
  function tapa(r){
   if(r.width<=4||r.height<=4)return false;
   if(r.width>W*0.9&&r.height>H*0.6)return false;
   return r.left<8+ancho&&r.right>4;
  }
  var sel=['#mm','#plist','#hud','#bar','#mkHud','#pcManejar','#pcBajar','#bFS','#verTag','.mcdr-btn','#mcChatLista','#mcChat','#chatLog'];
  for(i=0;i<sel.length;i++){
   var e=document.querySelector(sel[i]);
   if(!e)continue;
   if(getComputedStyle(e).display==='none')continue;
   var r=e.getBoundingClientRect();
   if(tapa(r))occ.push(r);
  }
  var ch=document.querySelectorAll('[id^="mcChat"]');
  for(i=0;i<ch.length;i++){
   var rc=ch[i].getBoundingClientRect();
   if(tapa(rc))occ.push(rc);
  }
  var pf=document.querySelectorAll('#padF .pf');
  for(i=0;i<pf.length;i++){
   var q=pf[i].getBoundingClientRect();
   if(tapa(q))occ.push(q);
  }
  occ.sort(function(x,y){return x.top-y.top});
  var y=8;
  for(i=0;i<occ.length;i++){
   if(y+alto<=occ[i].top-6)break;
   if(occ[i].bottom+6>y)y=occ[i].bottom+6;
  }
  if(y+alto>H-8)y=Math.max(8,H-alto-8);
  btnSubir.style.left='8px';
  btnSubir.style.right='auto';
  btnSubir.style.transform='none';
  btnSubir.style.bottom='auto';
  btnSubir.style.top=Math.round(y)+'px';
 }catch(e){}
}

/* "Bajarte" vive en la columna izquierda, debajo del boton Drones y de la
   etiqueta de version: asi no pisa el aviso "Objetivo a N m" del dron, que
   sale centrado arriba, ni la barra de huecos. Se coloca midiendo lo que hay
   encima para que siga libre aunque cambie el tamano del texto. */
function colocarBajarte(){
 if(!btnBajarte)return;
 try{
  var y=0,r;
  var dr=document.querySelector('.mcdr-btn');
  if(dr&&getComputedStyle(dr).display!=='none'){r=dr.getBoundingClientRect();if(r.width>0&&r.bottom>y)y=r.bottom}
  var vt=document.getElementById('verTag');
  if(vt&&getComputedStyle(vt).display!=='none'){r=vt.getBoundingClientRect();if(r.width>0&&r.bottom>y)y=r.bottom}
  btnBajarte.style.top=Math.round(y+8)+'px';
 }catch(e){}
}

var _tBaj=0;
function actualizarHud(ahora){
 if(!hud||estado!=='kart')return;
 if(!(ahora-_tBaj<800)){_tBaj=ahora;colocarBajarte()}
 var p=karts[0];
 var v=Math.min(VUELTAS,vueltaDe(p)+1);
 var el=hud.querySelector('#mkVuelta');
 if(el)el.textContent=(st.fase==='fin'?'META · ':'VUELTA ')+Math.min(VUELTAS,v)+'/'+VUELTAS;
 var t=st.fase==='corre'?((st.reloj||0)-st.t0):(st.fase==='fin'?((st.tFin||0)-st.t0):0);
 el=hud.querySelector('#mkTiempo');if(el)el.textContent=fmt(t)+(st.pausa?' (pausa)':'');
 var pos=p.place||1;
 /* 15 dic 2026 - medido: el texto del marcador es «1º/16», pero el simbolo º
    pegado al 1 se lee como «19» en pantalla de telefono. Se separa con un
    espacio para que no se confunda con un puesto imposible. */
 el=hud.querySelector('#mkPos');if(el)el.textContent=pos+'º / '+karts.length;
 el=hud.querySelector('#mkVel');
 /* 15 dic 2026 - Sam: el marcador llego a verse en negativo. Nunca debe
    ensenar menos de cero: se muestra el valor absoluto y, si de verdad va
    hacia atras, se dice REVERSA. */
 if(el)el.textContent=(p.v<-0.5?'REVERSA ':'')+Math.round(Math.abs(p.v)*3.1)+' km/h'+(p.turbo>0?'  ⚡':'');
 el=hud.querySelector('#mkBest');
 if(el){var bm=p.bestLap||0,rec=mejorRecord||0;el.textContent='MEJOR '+(bm?fmt(bm):(rec?fmt(rec)+' (récord)':'—'))}
 el=document.getElementById('mkItem');
 if(el){el.textContent=p.item==='seta'?'🍄':(p.item==='caparazon'?'🐚':'');el.style.display='block';el.style.opacity=p.item?1:.45}
}

/* ---------------------------- entrar y salir ------------------------------ */
function apiMundo(){
 return {
  solido:function(x,y,z){var t=W.get(x,y,z);return t!==0&&t!==10&&t!==27&&t!==28&&t!==31},
  bloque:function(x,y,z){return W.get(x,y,z)}
 };
}
/* colorea el piloto de un kart para que no se vea como una silueta negra */
function colorearPiloto(k){
 try{
  var pil=(k.g&&k.g.userData&&k.g.userData.piloto)?k.g.userData.piloto:null;
  if(!pil)return;
  for(var i=0;i<pil.length;i++){
   var m=pil[i];if(!m||!m.material)continue;
   var mat=m.material,sum=mat.color?(mat.color.r+mat.color.g+mat.color.b):3;
   var alto=(m.position&&m.position.y>1.4);
   if(mat.color&&sum<0.55){
    if(alto)mat.color.setHex(k.color||0xffcc33);      /* casco/gorra: color del kart */
    else mat.color.setHex(0x2f6fd0);                  /* cuerpo: azul legible */
   }
  }
 }catch(e){}
}
function colocarKarts(){
 var N=PISTA.N,n=karts.length;
 /* 15 dic 2026 - Sam: con dieciséis karts la parrilla se amontonaba y al
    subirse se veía la cabeza del de delante. Ahora el jugador sale en la
    primera fila (vista despejada), las filas van cada 6 muestras (antes 4) y
    los lados a 2,2 bloques (antes 1,8): ningún kart queda encima de otro. */
 for(var i=0;i<n;i++){
  var row,off;
  if(i===0){row=0;off=0}
  else{var qq=i-1;row=1+Math.floor(qq/2);off=(qq%2?2.2:-2.2)}
  var si=((N-9-row*6)%N+N)%N,p=PISTA.m[si];
  karts[i].x=p.x+p.nx*off;karts[i].z=p.z+p.nz*off;
  karts[i].yaw=p.ang;karts[i].v=0;karts[i].turbo=0;karts[i].total=0;
  karts[i].si=si;karts[i].startSi=si;karts[i].vuelta=0;karts[i].lapT=0;karts[i].mejor=0;
  karts[i].choques=0;karts[i].rueda=0;karts[i].slow=0;karts[i].spin=0;
  karts[i].lapTimes=[];karts[i].bestLap=0;karts[i].item=null;karts[i].fin=0;
  if(karts[i].flamas)karts[i].flamas.visible=false;
 }
}
function limpiarEstorbos(){
 try{
  if(!escena||!PISTA)return;
  var N=PISTA.N;
  for(var i=escena.children.length-1;i>=0;i--){
   var g=escena.children[i];
   if(!g||g.__mkLimpio)continue;
   var alto=0;
   g.traverse(function(o){
    if(alto)return;
    if(!o.isMesh||!o.geometry||!o.material||!o.material.color)return;
    if(o.material.color.getHex()!==0x6e737b)return;
    var bb=o.geometry.boundingBox;
    if(!bb){try{o.geometry.computeBoundingBox()}catch(e){}bb=o.geometry.boundingBox}
    if(bb&&(bb.max.y-bb.min.y)>=9)alto=bb.max.y-bb.min.y;
   });
   if(!alto)continue;
   var px=g.position.x,pz=g.position.z,cerca=1e9;
   for(var s=0;s<N;s+=2){var q=PISTA.m[s];var dx=q.x-px,dz=q.z-pz,d2=dx*dx+dz*dz;if(d2<cerca)cerca=d2}
   if(Math.sqrt(cerca)<9){g.visible=false;g.__mkLimpio=1}
  }
 }catch(e){}
}
/* 15 dic 2026 - Sam: «se duplican los conductores». Medido: el avatar de a pie
   del jugador SI se oculta, pero los de los BOTS se quedan de pie junto a su
   kart (dos grupos de 18 y 19 piezas a 4-6 bloques sobre el asfalto). Al
   montarse se ocultan los de los bots que corren y al bajarse vuelven. */
var avataresBots=[];
function ocultarAvataresBots(){
 avataresBots=[];
 try{
  var bs=W&&W.bots?W.bots:[];
  for(var i=0;i<bs.length;i++){
   var b=bs[i];
   var g=b&&(b.g||b.mesh||b.obj||b.modelo||b.avatar||b.group);
   if(g&&g.visible!==false){avataresBots.push(g);g.visible=false}
  }
 }catch(e){}
}
function devolverAvataresBots(){
 for(var i=0;i<avataresBots.length;i++){try{avataresBots[i].visible=true}catch(e){}}
 avataresBots=[];
}
/* Un solo conductor por kart: si el avatar del jugador esta visible sobre el
   kart, se apaga el piloto de fabrica de ESE kart; si el avatar no esta (el
   motor lo oculta), se queda el de fabrica. En los karts de los bots el piloto
   de fabrica siempre se queda. */
function avatarJugadorVisible(){
 try{
  var sc=(W&&W.camera&&W.camera.parent)||null;if(!sc)return false;
  var p=karts[0];if(!p)return false;
  var propio=(p.g&&p.g.userData&&p.g.userData.piloto)?p.g.userData.piloto:null;
  for(var i=0;i<sc.children.length;i++){
   var o=sc.children[i];
   if(!o.position||!o.children||o.children.length<4||o.visible===false)continue;
   if(o===p.g)continue;
   var dx=o.position.x-p.x,dz=o.position.z-p.z;
   if(dx*dx+dz*dz>4)continue;
   if(o.children.length===p.g.children.length)continue;
   return true;
  }
 }catch(e){}
 return false;
}
/* 15 dic 2026 - Sam: «un bot a pie no puede quedarse de pie sobre un kart, ni
   el suyo ni el de otro» (Panda Audaz de pie encima del kart de Crim). Cada
   500 ms se mira si hay un avatar de a pie visible pegado a un kart y se
   oculta. Solo se ocultan grupos de 4+ piezas a menos de 2,2 bloques de un
   kart: el publico (2 piezas) y los carteles (2) no entran nunca. Se
   devuelven todos al bajarse. */
var avataresTapados=[];
function limpiarAvataresSobreKarts(){
 try{
  var sc=(W&&W.camera&&W.camera.parent)||null;if(!sc)return;
  var ks=[];for(var i=0;i<sc.children.length;i++){var o=sc.children[i];if(o.userData&&o.userData.piloto)ks.push(o)}
  if(!ks.length)return;
  for(var j=0;j<sc.children.length;j++){
   var g=sc.children[j];
   if(!g.position||!g.children||g.children.length<4||g.visible===false)continue;
   if(g.userData&&g.userData.piloto)continue;
   var esKart=false;for(var q=0;q<ks.length;q++){if(ks[q]===g){esKart=true;break}}
   if(esKart)continue;
   for(var k2=0;k2<ks.length;k2++){
    var kk=ks[k2];
    if(g.children.length===kk.children.length)break;
    var dx=g.position.x-kk.position.x,dz=g.position.z-kk.position.z;
    if(dx*dx+dz*dz>4.84)continue;
    if(avataresTapados.indexOf(g)<0)avataresTapados.push(g);
    g.visible=false;
    break;
   }
  }
 }catch(e){}
}
function devolverAvataresTapados(){
 for(var i=0;i<avataresTapados.length;i++){try{avataresTapados[i].visible=true}catch(e){}}
 avataresTapados=[];
}
/* 15 dic 2026 - Sam: «el que maneja es SU personaje, no el Mario de fabrica».
   Montado: se apaga el piloto de fabrica del kart del jugador y el avatar del
   jugador (window.__samAvatar.obj, que existe) se pone en el asiento. El motor
   lo vuelve a esconder cada cuadro, asi que se reafirma en el bucle de dibujo.
   Los karts de los bots no se tocan. */
function ponerAvatarEnKart(){
 /* 15 dic 2026 - Sam y el probador: «el cuerpo real del jugador se queda de pie
    en la carretera, detras del kart». El avatar del jugador (__samAvatar.obj) lo
    recoloca sam-avatar.js pegado a la CAMARA en cada cuadro: si se deja en el
    arbol, queda un muñeco negro de pie delante de la camara, y ademas este
    codigo lo volvia a colgar cada cuadro. Montado no se dibuja ninguno: el unico
    modelo del jugador es el piloto del kart (ponerPilotoEnKart). Aqui solo se
    saca del arbol y no se fuerza visible. */
 try{
  win.__mkMontado=0;
  var A=win.__samAvatar;
  if(A&&A.obj){
   var o=A.obj,raiz=o;
   while(raiz.parent&&raiz.parent!==escena)raiz=raiz.parent;
   if(raiz.parent===escena)try{escena.remove(raiz)}catch(e){}
  }
 }catch(e){}
}
/* 15 dic 2026 - Sam: «el carro rojo va vacio, tiene que ir tu personaje», y
   main: «fijate como se construyen los pilotos rivales y haz lo mismo para el
   jugador». Los rivales llevan el piloto de fabrica del kart (torso, cabeza,
   gorra y visera) recoloreado. El jugador lleva el mismo piloto, con SUS
   colores: la piel y la ropa salen de la paleta del jugador (window.__pal, la
   misma que usa el cuerpo del mundo) y la cara se pinta en el frontal de la
   cabeza. Nada de copiar el cuerpo del juego a mano: esa copia salia oscura. */
function caraDePiloto(piel,pelo){
 try{
  var pal=null;try{pal=window.__pal?window.__pal():null}catch(e){}
  var cv=document.createElement('canvas');cv.width=8;cv.height=8;
  var g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  if(pal&&pal.cara){
   try{g.drawImage(pal.cara,0,0,8,8)}catch(e){g.fillStyle=piel;g.fillRect(0,0,8,8)}
  }else{
   g.fillStyle=piel;g.fillRect(0,0,8,8);
   g.fillStyle=pelo;g.fillRect(0,0,8,2);
  }
  g.fillStyle='#20242c';g.fillRect(1,3,2,2);g.fillRect(5,3,2,2);
  g.fillStyle='#8a4a3a';g.fillRect(2,6,4,1);
  var t=new THREE.CanvasTexture(cv);
  t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;
  return t;
 }catch(e){return null}
}
var pilotoPintado=0;
function ponerPilotoEnKart(){
 try{
  var p=karts[0];if(!p||!p.g)return;
  var pil=p.g.userData.piloto;if(!pil)return;
  if(!pilotoPintado){
   pilotoPintado=1;
   var pal=null;try{pal=window.__pal?window.__pal():null}catch(e){}
   var piel=(pal&&pal.piel)||'#e8b98f',pelo=(pal&&pal.pelo)||'#4a3220';
   var ropa=(pal&&pal.ropa)||null;
   if(!ropa){try{ropa='#'+new THREE.Color().setHSL(((W.me.hue||200)%360)/360,.62,.5).getHexString()}catch(e){ropa='#2f6fd0'}}
   var torso=pil[0],cabeza=pil[1],gorra=pil[2],visera=pil[3];
   try{ torso.material=matCol(new THREE.Color(ropa).getHex()) }catch(e){}
   var sk=null,hr=null;
   try{ sk=new THREE.MeshBasicMaterial({color:new THREE.Color(piel).getHex()}); hr=new THREE.MeshBasicMaterial({color:new THREE.Color(pelo).getHex()}) }catch(e){}
   var tex=caraDePiloto(piel,pelo);
   var caraM=tex?new THREE.MeshBasicMaterial({map:tex}):sk;
   /* la cara va en el frontal de la cabeza. El piloto mira al morro del kart,
      que esta en -Z, o sea la cara -Z de la caja: indice 5. */
   if(sk)cabeza.material=[sk,sk,hr,sk,hr,caraM];
   try{ gorra.material=matCol(p.color||0xd42a2a); visera.material=matCol(p.color||0xd42a2a) }catch(e){}
  }
  for(var i=0;i<pil.length;i++)pil[i].visible=true;
 }catch(e){}
}
function quitarPilotoDelKart(){
 try{ if(pilotoKart&&pilotoKart.parent)pilotoKart.parent.remove(pilotoKart) }catch(e){}
 pilotoKart=null;
}
/* 15 dic 2026 - Sam: «al caminar en Mario Kart desaparece mi personaje al estar
   en 2da y 3ra persona». Medido a pie en el mundo del kart: el objeto del
   avatar (__samAvatar.obj) esta en visible=false en las tres vistas, con sus 10
   mallas en la capa 1 y la camara tambien en la capa 1 (o sea que NO es un
   problema de capas: es que alguien lo apaga). En primera persona da igual
   porque no hay cuerpo que ver; en segunda y tercera se nota.
   Aqui se fuerza visible en segunda y tercera, solo en los mundos de kart, y en
   primera se deja como estaba para no tapar la vista. */
/* Una sola regla para el visible del avatar, porque el motor lo apaga cada
   cuadro: montado SIEMPRE se ve (va de conductor); a pie se ve en 2da y 3ra
   persona y se deja oculto en 1ra, que es cuando el cuerpo taparia la vista. */
function forzarVisibleAvatar(o){
 try{
  if(!o.__mkForzado){
   Object.defineProperty(o,'visible',{configurable:true,get:function(){
    if(window.__mkMontado)return true;
    var w=window.__w;
    var v=(w&&w.camView!==undefined)?w.camView:0;
    return v!==0;
   },set:function(){}});
   o.__mkForzado=1;
  }
 }catch(e){}
}
function asegurarAvatarAPie(){
 try{
  if(estado==='kart')return;
  var A=win.__samAvatar;if(!A||!A.obj)return;
  var o=A.obj;
  win.__mkMontado=0;
  forzarVisibleAvatar(o);
 }catch(e){}
}
/* 15 dic 2026 - Sam: «los personajes salen negros». Medido en la carrera: el
   muñeco del jugador (AvatarRoot) seguia EN EL ARBOL a 4 m del kart, de pie, y
   es la silueta negra que se ve al lado. En el mundo de kart no pinta nada: se
   QUITA del arbol mientras se conduce (no se esconde) y vuelve si el jugador
   se baja del kart. */
var avataresFuera=[];
function quitarAvatarDelArbol(){
 try{
  if(estado!=='kart')return;
  var sc=(W&&W.camera&&W.camera.parent)||null;if(!sc)return;
  var lista=sc.children.slice();
  for(var i=0;i<lista.length;i++){
   var o=lista[i];
   if(!o||!o.children||!o.children.length)continue;
   var tiene=false;
   for(var j=0;j<o.children.length;j++){
    var c=o.children[j];
    if(c&&typeof c.name==='string'&&c.name.indexOf('Avatar')===0){tiene=true;break}
   }
   if(!tiene)continue;
   avataresFuera.push({el:o,pai:o.parent});
   try{sc.remove(o)}catch(e){}
  }
 }catch(e){}
}
function devolverAvatarDelArbol(){
 try{
  for(var i=avataresFuera.length-1;i>=0;i--){
   var r=avataresFuera[i];
   if(r.el&&r.pai){try{r.pai.add(r.el)}catch(e){}}
  }
 }catch(e){}
 avataresFuera=[];
}
function quitarAvatarDelKart(){
 try{
  var A=win.__samAvatar;
  if(A&&A.obj){
   try{ A.obj.scale.setScalar(A.obj.__mkEsc||1); }catch(e){}
   win.__mkMontado=0;
  }
  var p=karts[0];
  if(p&&p.g&&p.g.userData.piloto){for(var i=0;i<p.g.userData.piloto.length;i++)p.g.userData.piloto[i].visible=true}
 }catch(e){}
}
function ajustarPiloto(){
 try{
  var p=karts[0];if(!p||!p.g||!p.g.userData.piloto)return;
  var pil=p.g.userData.piloto;
  var hayAvatar=avatarJugadorVisible();
  for(var i=0;i<pil.length;i++)pil[i].visible=!hayAvatar;
 }catch(e){}
}
function montar(){
 if(estado==='kart'||!PISTA||!W)return;
 arranqueHecho=1;
 crearHud();crearControles();cargarMejor();cargarVista();aplicarVista();quitarBotonCorrer();quitarHudPrincipal();quitarAvatarDelArbol();
 try{setTimeout(pintarBotonOjo,600);setTimeout(pintarBotonOjo,2000);setTimeout(pintarBotonOjo,4000);
  setInterval(function(){if(estado==='kart')pintarBotonOjo()},500)}catch(e){}
 try{if(metaEl&&metaEl.parentNode)metaEl.parentNode.removeChild(metaEl);metaEl=null}catch(e){}
 colocarKarts();
 /* 15 dic 2026 - el kart de la parrilla no acaba donde estaba al generar el
    mundo, asi que el cartel del arco se orienta AQUI, con la posicion real del
    jugador: su normal apunta al morro y se lee de frente desde la salida. */
 try{
  if(mArco&&karts[0]){
   var vxA=karts[0].x-mArco.position.x,vzA=karts[0].z-mArco.position.z,olA=Math.hypot(vxA,vzA)||1;
   mArco.rotation.y=Math.atan2(vxA,vzA);
   mArco.position.x=pm.x+(vxA/olA)*0.65;
   mArco.position.z=pm.z+(vzA/olA)*0.65;
  }
 }catch(e){}
 estado='kart';st.fase='cuenta';st.tCuenta=performance.now()+3200;st.t0=0;st.reloj=0;
 /* si no hay host conocido, se espera 2,5 s (a que llegue la tabla del que ya
    esta corriendo) y solo entonces se reclama el mando. */
 try{setTimeout(function(){try{if(!mkHostVivo()&&!mkHostId)mkReclamarHost()}catch(e){}},2500)}catch(e){}
 inp.acel=inp.freno=inp.izq=inp.der=0;inp.giro=0;
 try{W.me.fly=false;W.me.vy=0;var tp=document.getElementById('tip');if(tp)tp.style.opacity=0}catch(e){}
 hud.style.display='block';ctl.style.display='block';
 try{var bv=document.getElementById('mkVista');if(bv){bv.style.display='block';bv.textContent=etiquetaVista()}}catch(e){}
 inyectarCss();document.body.classList.remove('mk-meta');document.body.classList.add('mk-conduciendo');
 if(btnSubir)btnSubir.style.display='none';
 var p=karts[0];
 W.me.x=p.x;W.me.y=TY+1;W.me.z=p.z;W.me.yaw=p.yaw;
 grande('¿LISTO?',900);
 audioOn();
 try{cargarComentarista()}catch(e){}
 try{ ajustarPiloto(); setTimeout(ajustarPiloto,600); setTimeout(ajustarPiloto,1800); }catch(e){}
 try{ medirPostesArco(); setTimeout(medirPostesArco,800); }catch(e){}
 try{ repasarCinta(); setTimeout(repasarCinta,1200); setTimeout(repasarCinta,3000); }catch(e){}
 /* ocultarAvataresBots(): probado y NO quita los dos grupos de 18-19 piezas
    que flotan sobre la pista (siguen visibles despues de ocultar W.bots), asi
    que queda desactivado hasta identificar esos grupos. */
 limpiarEstorbos();setTimeout(limpiarEstorbos,700);setTimeout(limpiarEstorbos,2200);setTimeout(limpiarEstorbos,5000);
}
/* 15 dic 2026 - Sam: «el asfalto se borra en un tramo, no es que me salga».
   Medido sobre el trazado completo (934 muestras, mario3): 929 tienen asfalto en
   el centro y 5 no. Cuatro de esas cinco son un HUECO de verdad, en los indices
   876-877 (celdas 87;252 y 86;252) y 882-883 (82;251): ahi el bloque del centro
   esta en AIRE y el de debajo tambien, o sea un pozo de hasta 2 bloques en mitad
   de la cinta. La quinta (indice 1) es la linea de meta a cuadros, que va en K1 a
   proposito. No falla la condicion de pintado: esas celdas se pintan y algo que
   corre despues las deja vacias. Repasando la cinta entera y volviendo a poner el
   asfalto, el hueco no vuelve (medido: tapado a mano con setBlock, 4 s despues
   sigue tapado). Aqui se hace ese repaso: al arrancar el mundo y otra vez al
   montar, cuando ya no queda nadie escribiendo. */
function repasarCinta(){
 try{
  if(!PISTA||!PISTA.m||!W||typeof W.setBlock!=='function')return -1;
  var N=PISTA.N,ancho=Math.max(1,Math.floor(RH-0.6)),puestos=0;
  for(var i=0;i<N;i++){
   var p=PISTA.m[i];if(!p)continue;
   var nx=p.nx||0,nz=p.nz||0;
   for(var o=-ancho;o<=ancho;o++){
    var x=Math.round(p.x+nx*o),z=Math.round(p.z+nz*o);
    /* solo se tapa lo que esta en AIRE: la linea de meta a cuadros y los pianos
       son bloques de verdad y se quedan como estan. */
    if(W.get(x,TY,z)!==0)continue;
    try{W.setBlock(x,TY,z,ROAD)}catch(e){}
    try{ if(W.get(x,TY-1,z)===0)W.setBlock(x,TY-1,z,B.TIERRA) }catch(e){}
    puestos++;
   }
  }
  return puestos;
 }catch(e){return -1}
}
function bajar(){
 if(estado!=='kart')return;
 try{ if(karts[0]&&karts[0].g&&karts[0].g.userData.piloto){var pp=karts[0].g.userData.piloto;for(var qi=0;qi<pp.length;qi++)pp[qi].visible=true} }catch(e){}
 try{ devolverAvataresTapados() }catch(e){}
 try{ quitarAvatarDelKart() }catch(e){}
 try{ quitarPilotoDelKart() }catch(e){}
 estado='libre';
 try{aplicarCuerpoKartPropio()}catch(e){}
 try{devolverHudPrincipal()}catch(e){}
 try{devolverAvatarDelArbol()}catch(e){}
 inp.acel=inp.freno=inp.izq=inp.der=0;inp.giro=0;
 if(hud)hud.style.display='none';
 if(ctl)ctl.style.display='none';
 try{var bv2=document.getElementById('mkVista');if(bv2)bv2.style.display='none'}catch(e){}
 try{document.body.classList.remove('mk-meta')}catch(e){}
 document.body.classList.remove('mk-conduciendo');
 var p=karts[0];
 W.me.x=p.x+2;W.me.z=p.z+2;W.me.y=TY+1;W.me.vy=0;
 /* la camara se queda como la tenia el jugador: nada de forzar 3a persona */
 try{if(metaEl&&metaEl.parentNode)metaEl.parentNode.removeChild(metaEl);metaEl=null}catch(e){}
 try{if(msgEl){clearTimeout(msgT);msgEl.textContent='';msgEl.style.opacity='0';msgEl.style.display='none'}}catch(e){}
 audioOff();
}
var metaEl=null;
function zPanelModal(){
 try{
  var p=document.createElement('div');p.className='panel-modal';
  p.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:1px;pointer-events:none';
  document.body.appendChild(p);
  var z=parseInt(getComputedStyle(p).zIndex,10)||0;
  if(p.parentNode)p.parentNode.removeChild(p);
  return z;
 }catch(e){return 0}
}
function mostrarMeta(){
 try{
  if(metaEl&&metaEl.parentNode)metaEl.parentNode.removeChild(metaEl);
  var ord=posiciones(),rows='';
  for(var i=0;i<ord.length;i++){
   var k=ord[i],yo=(k===karts[0]);
   rows+='<div style="display:flex;gap:6px;align-items:center;padding:7px 8px;border-radius:8px;margin:4px 0;background:'+(yo?'#ffe06622':'#ffffff12')+'">'+
    '<span style="width:26px;font:900 16px system-ui;color:'+(k.place===1?'#ffd400':'#fff')+'">'+k.place+'º</span>'+
    '<span style="flex:1;font:800 15px system-ui;color:'+(yo?'#ffe066':'#fff')+'">'+k.nombre+'</span>'+
    '<span style="font:700 13px system-ui;color:#dfe8f2">'+(k.fin?fmt(k.fin):'en pista')+'</span>'+
    '<span style="width:86px;text-align:right;font:700 11px system-ui;color:#9fb3c8">'+(k.bestLap?fmt(k.bestLap):'—')+'</span></div>';
  }
  metaEl=document.createElement('div');metaEl.id='mkMeta';
  /* El panel lleva la clase .panel-modal: la regla raiz de index.html la pone
     en z-index 9999, por encima del joystick y de A/B. Si esa regla todavia no
     esta publicada, el z-index de reserva (200) se aplica al montarlo. */
  metaEl.className='panel-modal';
  metaEl.style.cssText='position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#00000099;padding:16px;font-family:system-ui,-apple-system,sans-serif';
  /* mientras el panel esta abierto se apagan los controles (joystick, A, B,
     item, Bajarte) y el resto de botones/HUD del motor y del mundo */
  try{document.body.classList.add('mk-meta')}catch(e){}
  metaEl.innerHTML='<div style="width:100%;max-width:430px;max-height:94vh;overflow-y:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;background:#1b1b1f;border:4px solid #fff;border-radius:14px;padding:14px;box-shadow:0 10px 30px #000a">'+
   '<div style="text-align:center;font:900 26px system-ui;color:#ffd400;text-shadow:0 3px 0 #000">¡META!</div>'+
   '<div style="text-align:center;font:800 15px system-ui;color:#fff;margin:2px 0 8px">Quedaste '+karts[0].place+'º de '+karts.length+' · '+fmt((st.tFin||0)-st.t0)+'</div>'+
   '<div style="display:flex;gap:6px;padding:0 8px"><span style="flex:1;white-space:nowrap;font:800 10px system-ui;color:#8fa3b8">PILOTO</span><span style="white-space:nowrap;font:800 10px system-ui;color:#8fa3b8">TIEMPO</span><span style="width:86px;white-space:nowrap;text-align:right;font:800 10px system-ui;color:#8fa3b8">MEJOR VUELTA</span></div>'+
   rows+
   '<div style="margin-top:10px;padding:8px;border-radius:8px;background:#ffffff10">'+
    '<div style="font:800 12px system-ui;color:#8fa3b8;margin-bottom:6px">RESUMEN DE LA CARRERA</div>'+
    '<video id="mkVidResumen" controls playsinline style="display:none;width:100%;border-radius:6px;margin-bottom:6px"></video>'+
    '<div style="display:flex;gap:8px">'+
     '<button id="mkVerResumen" style="flex:1;padding:11px;border:0;border-radius:8px;background:#2f5f9a;color:#fff;font:800 14px system-ui;touch-action:manipulation">Ver resumen</button>'+
     '<button id="mkBajarResumen" disabled style="flex:1;padding:11px;border:0;border-radius:8px;background:#3a7a3a;color:#fff;font:800 14px system-ui;touch-action:manipulation;opacity:.6">Preparando…</button>'+
    '</div></div>'+
   '<div style="display:flex;gap:8px;margin-top:12px">'+
   '<button id="mkOtra" style="flex:1;padding:14px;border:0;border-radius:10px;background:#1f9a3f;color:#fff;font:900 16px system-ui;touch-action:manipulation">Correr otra vez</button>'+
   '<button id="mkSalir2" style="flex:0 0 104px;padding:14px;border:0;border-radius:10px;background:#b32d2d;color:#fff;font:900 16px system-ui;touch-action:manipulation">Salir</button></div>'+
   '</div>';
  document.body.appendChild(metaEl);
  /* z-index de reserva: solo si la regla raiz de .panel-modal no esta en la
     pagina (si esta, manda ella con 9999 y no se toca nada en linea). */
  if(zPanelModal()<9000){try{metaEl.style.zIndex='200'}catch(e){}}
  metaEl.querySelector('#mkOtra').addEventListener('click',function(e){e.stopPropagation();reiniciar()});
  metaEl.querySelector('#mkSalir2').addEventListener('click',function(e){e.stopPropagation();bajar()});
  var vres=metaEl.querySelector('#mkVerResumen');
  if(vres)vres.addEventListener('click',function(e){e.stopPropagation();verResumen()});
  var bres=metaEl.querySelector('#mkBajarResumen');
  if(bres)bres.addEventListener('click',function(e){e.stopPropagation();bajarResumen()});
  if(mkResumen)ponerResumenEnPanel();
 }catch(e){}
}
function reiniciar(){
 try{
  if(metaEl&&metaEl.parentNode)metaEl.parentNode.removeChild(metaEl);
  metaEl=null;
  for(var i=shells.length-1;i>=0;i--){try{escena.remove(shells[i].g)}catch(e){}}
  shells=[];
  for(var b=0;b<boxes.length;b++){boxes[b].activo=true;boxes[b].g.visible=true;boxes[b].t=0;boxes[b].mask=0}
  colocarKarts();
  st.fase='cuenta';st.tCuenta=performance.now()+3200;st.t0=0;st.tFin=0;st.reloj=0;
  inp.acel=inp.freno=inp.izq=inp.der=0;inp.giro=0;
  if(hud)hud.style.display='block';
  if(ctl)ctl.style.display='block';
  try{document.body.classList.remove('mk-meta')}catch(e){}
  colocarBajarte();
  document.body.classList.add('mk-conduciendo');
  if(btnSubir)btnSubir.style.display='none';
  var p=karts[0];
  W.me.x=p.x;W.me.y=TY+1;W.me.z=p.z;W.me.yaw=p.yaw;
  actualizarHud(performance.now());
  grande('¿LISTO?',900);
 }catch(e){}
}
/* Sam (11 dic 07:44): si un panel abierto tapa el boton "Subir al kart", el
   toque se lo come el panel y parece que el kart no sirve. Cada 500 ms se mira
   quien recibe el toque en el centro del boton; si no es el boton, se apaga
   (opacity 0, sin pointer-events) y vuelve solo cuando el panel se cierra. No
   se le sube el z-index: un boton flotando encima de un panel se toca donde no
   debe. Se usa opacity y no display:none para que su caja siga midiendose. */
function mirarSiTapado(){
 if(!btnSubir||estado==='kart')return;
 var r=btnSubir.getBoundingClientRect();
 if(r.width<4||r.height<4)return;
 var cx=Math.round(r.left+r.width/2),cy=Math.round(r.top+r.height/2);
 var top=null;
 try{var lista=document.elementsFromPoint(cx,cy);top=lista&&lista.length?lista[0]:null}catch(e){}
 if(!top){try{top=document.elementFromPoint(cx,cy)}catch(e){}}
 var tapado=!(top&&(top===btnSubir||btnSubir.contains(top)));
 if(tapado!==!!btnSubir.__tapado){
  btnSubir.__tapado=tapado;
  btnSubir.style.opacity=tapado?'0':'';
 }
}
function pasoLibre(){
 if(!btnSubir||!W||!PISTA||estado==='kart')return;
 var p=karts[0],d=Math.hypot(W.me.x-p.x,W.me.z-p.z);
 btnSubir.style.display='block';
 var _ah=performance.now();
 if(_ah-_tSub>500){_tSub=_ah;colocarSubir();mirarSiTapado();}
 var txt=d<6?'\uD83C\uDFCE  Subir al kart':'\uD83C\uDFCE  Subir al kart \u00b7 a '+Math.round(d)+' m';
 if(btnSubir.textContent!==txt)btnSubir.textContent=txt;
}

/* --------------------------- decoración 3D -------------------------------- */
function arcoPista(si,txt){
 var pm=PISTA.m[((si%PISTA.N)+PISTA.N)%PISTA.N];
 var g=new THREE.Group();
 g.position.set(pm.x,TY,pm.z);
 g.rotation.y=pm.ang;
 var ancho=WALL*2+1.6;
 for(var sgn=-1;sgn<=1;sgn+=2){
  var post=new THREE.Mesh(new THREE.BoxGeometry(0.95,5.4,0.95),matCol(MUNDO2?B.ARENA:B.LADRILLO));
  post.position.set(sgn*ancho/2,2.7,0);g.add(post);
 }
 var viga=new THREE.Mesh(new THREE.BoxGeometry(ancho+1.1,1.0,1.0),matCol(MUNDO2?B.ORO:B.LADRILLO));
 viga.position.y=5.6;g.add(viga);
 var cart=new THREE.Mesh(new THREE.PlaneGeometry(ancho-0.6,2.1),
  new THREE.MeshBasicMaterial({map:texturaTexto(txt,'#1b3a8a','#ffe066'),side:THREE.DoubleSide}));
 cart.position.set(0,7.0,0);g.add(cart);textoDoble(cart);
 escena.add(g);decor.push(cart);
 return g;
}
var MUNDO2=false;   // true en la pista del desierto
var mArco=null;     // cartel grande del arco de salida (se orienta al montarse)
function crearEscenaMario(){
 escena=W.camera.parent;
 /* 15 dic 2026 - Sam: «el mapa no esta personalizado para Mario Kart». Lo que
    habia en la escena antes de construir el circuito es el mundo principal
    (arboles, casas, muro de piedra, hierba base). Se guarda esa lista y al final
    se apaga lo que este cerca del trazado; el suelo grande, el cielo y las
    nubes se quedan. Lo que construye este archivo se marca para no tocarlo. */
 var previosMundo=[];
 try{previosMundo=escena.children.slice()}catch(e){}
 /* Todo lo que este archivo agregue a la escena durante la construccion queda
    marcado como propio; lo que llegue despues (trozos del mundo principal que se
    cargan mientras se juega) no lleva marca y la limpieza periodica lo apaga. */
 try{
  var addOriginal=escena.add;
  escena.add=function(o){try{if(o)o.__mk=1}catch(e){}return addOriginal.call(escena,o)};
 }catch(e){}
 MUNDO2=!!(W&&W.WORLD==='mario2');
 var defs=[
  {n:'Tú',color:0xd42a2a,casco:0xd42a2a,off:0,skill:1,bot:false},
  {n:'Luigi',color:0x2fa84f,casco:0x2fa84f,off:-1.5,skill:0.90,bot:true},
  {n:'Peach',color:0xe86ab0,casco:0xe86ab0,off:1.5,skill:0.95,bot:true},
  {n:'Bowser',color:0xf0a020,casco:0x3a2a1a,off:0,skill:1.0,bot:true},
  {n:'Yoshi',color:0x63c132,casco:0x2f7a1c,off:0,skill:0.92,bot:true},
  {n:'Wario',color:0x8b3fbf,casco:0xf2d21a,off:0,skill:0.97,bot:true}];
 karts=[];
 estrellas=[];
 try{escena.traverse(function(o){if(o.isPoints)estrellas.push(o)})}catch(e){}
 nubes=[];
 try{escena.traverse(function(o){if(o.isMesh&&o.material&&o.material.color&&!o.material.map&&o.position&&o.position.y>TY+18&&o.geometry&&o.geometry.type==='BoxGeometry')nubes.push(o)})}catch(e){}
 for(var i=0;i<defs.length;i++){
  var d=defs[i];
  karts.push({nombre:d.n,bot:d.bot,off:d.off,skill:d.skill,color:d.color,
   x:0,z:0,yaw:0,v:0,y:0,vy:0,enAire:0,turbo:0,si:0,startSi:0,total:0,vuelta:0,lapT:0,mejor:0,choques:0,
   lapTimes:[],bestLap:0,item:null,slow:0,spin:0,fin:0,place:i+1,flamas:null,
   g:crearKart(d.color,d.casco)});
  escena.add(karts[i].g);
  karts[i].flamas=crearFlamas(karts[i]);
  /* 15 dic 2026 - Sam: «los personajes salen negros, sin textura». Los pilotos
     de los rivales llevaban piezas oscuras (casco 0x111111) y se leian como
     siluetas. Aqui se les da color legible: el torso y el casco con el color
     del kart y la cabeza con tono de piel, sin tocar sam-avatar ni personaje.js.
     El piloto del jugador (i=0) se deja como estaba. */
  if(i>0)try{colorearPiloto(karts[i])}catch(e){}
 }
 colocarKarts();
 animarKarts(0);
 // cajas de objetos: cubos giratorios sobre la pista
 var paso=Math.max(1,Math.floor(PISTA.N/9));
 for(var si=Math.floor(PISTA.N*0.10);si<PISTA.N*0.94;si+=paso){
  var p=PISTA.m[si];
  for(var q=-1;q<=1;q++){
   var g=new THREE.Group();
   var cubo=new THREE.Mesh(new THREE.BoxGeometry(0.86,0.86,0.86),
    new THREE.MeshBasicMaterial({color:0x7fe4ff,transparent:true,opacity:0.9}));
   g.add(cubo);
   var marco=new THREE.Mesh(new THREE.BoxGeometry(0.98,0.98,0.98),
    new THREE.MeshBasicMaterial({color:0xffe066,wireframe:true}));
   g.add(marco);
   /* 15 dic - Sam: los cubos se recogen por cercania, asi que se bajan al ras
    de la pista para que se vean alcanzables (antes flotaban a 2 bloques). */
   g.position.set(p.x+p.nx*q*1.9,TY+2.0,p.z+p.nz*q*1.9);
   escena.add(g);
   boxes.push({g:g,activo:true,t:0,x:g.position.x,z:g.position.z,y:g.position.y});
  }
 }
 // bloques de interrogación flotando
 for(var bi=Math.floor(PISTA.N*0.12);bi<PISTA.N;bi+=Math.floor(PISTA.N/5)){
  var pb=PISTA.m[bi];
  var mb=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),
   new THREE.MeshBasicMaterial({map:(MUNDO2?texturaTexto('?','#b06a2a','#ffe9b0',128,128,96):texturaTexto('?','#ffb300','#fff8d0',128,128,96))}));
  mb.position.set(pb.x,TY+4.2,pb.z);escena.add(mb);decor.push(mb);
  var mb2=mb.clone();mb2.position.set(pb.x+pb.nx*2.4,TY+4.2,pb.z+pb.nz*2.4);escena.add(mb2);decor.push(mb2);
  var mb3=mb.clone();mb3.position.set(pb.x-pb.nx*2.4,TY+4.2,pb.z-pb.nz*2.4);escena.add(mb3);decor.push(mb3);
 }
 // vallas de publicidad alrededor del circuito
 var carteles=MUNDO2?['COPA DESIERTO','DUNAS','TURBO ARENA','ARENA','OASIS','META']:['MARIO KART','CHAMPINON CUP','SUPER SETA','VUELTA RAPIDA','TURBO','META'];
 var centro={x:0,z:0};
 for(var ci=0;ci<PISTA.N;ci++){centro.x+=PISTA.m[ci].x;centro.z+=PISTA.m[ci].z}
 centro.x/=PISTA.N;centro.z/=PISTA.N;
 for(var t2=0;t2<carteles.length;t2++){
  var idx2=Math.floor(PISTA.N*(t2/carteles.length)+PISTA.N*0.02);
  var pc=PISTA.m[idx2%PISTA.N];
  var ox=pc.x-centro.x,oz=pc.z-centro.z,ol=Math.hypot(ox,oz)||1;ox/=ol;oz/=ol;
  var px=pc.x+ox*(WALL+6.6),pz=pc.z+oz*(WALL+6.6);
  /* antes miraban al centro del circuito y desde la recta se veian de canto;
     ahora miran en el sentido de la pista, como el arco de meta */
  cartel(carteles[t2],6.4,1.75,px,TY+4.1,pz,pc.ang);
 }
 // cartel grande sobre el arco de meta
 var pm=PISTA.m[1];
 /* 15 dic 2026 - defecto publicado: este cartel se veia DE CANTO. Su rotation.y
    salia de la normal lateral (1,57 rad, o sea girado 90 grados respecto a la
    pista) y desde la parrilla solo se veia una franja. Ahora mira en el sentido
    de la pista, que es el que hace que se lea de frente al llegar. */
 /* 15 dic 2026 - medido por el publicador en la escena viva: los dos planos
    tenian normales (-1,0,0,02) y (0,0,-1), o sea uno de canto y el otro de
    espaldas al kart, y las letras quedaban cortadas por la viga. Ahora el cartel
    se gira para mirar AL KART de la parrilla (su normal apunta al punto de
    salida, sea cual sea la orientacion de la pista) y sube 1,2 bloques para
    quedar entero por encima del ladrillo. */
 /* 15 dic 2026 - el cartel del arco se dibuja con UNA sola cara y su normal
    apuntando al punto de salida, medido en el mundo. Asi se lee de frente desde
    la parrilla, no hay copia de espaldas que estorbe y no puede quedar de canto:
    el giro sale del vector real entre el cartel y el kart, no de la normal del
    trazado. */
 var pk0=PISTA.m[(PISTA.N-9)%PISTA.N];
 mArco=new THREE.Mesh(new THREE.PlaneGeometry(11,2.2),
  new THREE.MeshBasicMaterial({map:texturaTexto(MUNDO2?'COPA DESIERTO':'MARIO KART','#111111','#ffe066'),side:THREE.FrontSide}));
 /* el cartel va pegado a la cara del arco que mira al jugador, a la altura de
    la viga: desde la parrilla se lee de frente, no por encima de la cabeza */
 mArco.position.set(pm.x,TY+5.7,pm.z);
 /* el giro se saca del kart YA colocado en la parrilla, no de una muestra: asi
    la normal apunta al morro del jugador con la posicion real */
 var kr0=(karts[0]&&karts[0].x!==undefined)?karts[0]:pk0;
 mArco.rotation.y=Math.atan2(kr0.x-mArco.position.x,kr0.z-mArco.position.z);
 escena.add(mArco);decor.push(mArco);
 win.__mkArcoNormal=function(){return {ry:+mArco.rotation.y.toFixed(3),
  nx:+Math.sin(mArco.rotation.y).toFixed(3),nz:+Math.cos(mArco.rotation.y).toFixed(3),
  ax:+mArco.position.x.toFixed(1),ay:+mArco.position.y.toFixed(1),az:+mArco.position.z.toFixed(1),
  kx:+(karts[0]?karts[0].x:pk0.x).toFixed(1),kz:+(karts[0]?karts[0].z:pk0.z).toFixed(1)}};
 // semaforo de salida y ambiente de pista
 crearLuces();
 arcoPista(Math.floor(PISTA.N*0.34),MUNDO2?'DUNAS DEL SUR':'CHAMPIÑÓN CUP');
 arcoPista(Math.floor(PISTA.N*0.68),MUNDO2?'TURBO DE ARENA':'VUELTA RÁPIDA');
 for(var ni=0;ni<10;ni++){
  var pn=PISTA.m[Math.floor(PISTA.N*(ni/10)+PISTA.N*0.03)];
  var onx=pn.x-centro.x,onz=pn.z-centro.z,onl=Math.hypot(onx,onz)||1;onx/=onl;onz/=onl;
  for(var cap=0;cap<3;cap++){
   var neu=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.42,8),matCol(MUNDO2?(cap===1?0xd9a24a:0x7a5a2a):(cap===1?0xd42a2a:0x1c1c1c)));
   neu.position.set(pn.x+onx*(WALL+1.1),TY+0.21+cap*0.42,pn.z+onz*(WALL+1.1));
   escena.add(neu);
  }
  var siPole=Math.floor(PISTA.N*(ni/10)+PISTA.N*0.03);
  if(siPole<70||siPole>PISTA.N-70)continue;
  var poste=new THREE.Mesh(new THREE.BoxGeometry(0.16,3.6,0.16),matCol(0xdddddd));
  poste.position.set(pn.x+onx*(WALL+4.2),TY+1.8,pn.z+onz*(WALL+4.2));escena.add(poste);
  var band=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.0),new THREE.MeshBasicMaterial({map:texturaTexto(ni%2?'GO':'MK','#d42a2a','#ffffff'),side:THREE.DoubleSide}));
  band.position.set(pn.x+onx*(WALL+4.2),TY+3.5,pn.z+onz*(WALL+4.2));
  band.rotation.y=Math.atan2(-onx,-onz);escena.add(band);decor.push(band);
 }
 // montañas de fondo para que el circuito no flote en el vacío
 var distPista=function(x,z){var best=1e9;for(var i2=0;i2<PISTA.N;i2+=4){var p2=PISTA.m[i2];var dd=(p2.x-x)*(p2.x-x)+(p2.z-z)*(p2.z-z);if(dd<best)best=dd}return Math.sqrt(best)};
 for(var mi=0;mi<14;mi++){
  var ang=mi*0.4488;
  var rad=118+((mi*37)%26);
  var mx=centro.x+Math.cos(ang)*rad,mz=centro.z+Math.sin(ang)*rad;
  if(mx<10||mz<10||mx>SX-10||mz>SZ-10)continue;
  if(distPista(mx,mz)<52)continue;
  var h=16+((mi*53)%14);
  var mon=new THREE.Mesh(new THREE.ConeGeometry(13+((mi*29)%7),h,5),matCol(MUNDO2?(mi%2?0xc79a52:0xdcb96a):(mi%2?0x2f7a3f:0x3d8a4a)));
  mon.position.set(mx,TY+h/2-1,mz);escena.add(mon);
  var pico=new THREE.Mesh(new THREE.ConeGeometry(4.2,h*0.28,5),matCol(MUNDO2?0x9a7642:0xf2f7ff));
  pico.position.set(mx,TY+h-1-h*0.14,mz);escena.add(pico);
 }
 // botón para subirse
 btnSubir=document.createElement('button');
 btnSubir.id='mkSubir';
 btnSubir.textContent='🏎  Subir al kart';
 btnSubir.style.cssText='position:fixed;left:8px;right:auto;top:8px;bottom:auto;transform:none;z-index:60;display:none;padding:12px 16px;border:4px solid #fff;border-radius:14px;background:#d42a2a;color:#fff;font:900 15px system-ui;box-shadow:0 4px 0 #7a1010;touch-action:manipulation;white-space:nowrap';
 btnSubir.addEventListener('click',function(e){e.preventDefault();montar()});
 document.body.appendChild(btnSubir);
 try{
  /* 15 dic 2026 - Sam: el mapa tiene que ser del circuito. El mundo principal
     viene por trozos de 16x16 con el terreno y los props en la misma malla, asi
     que no se pueden quitar los arboles sin quitar el suelo. Se apaga el mundo
     principal entero y aqui se pone el suelo del circuito, con su color. */
  var colSuelo = (W.WORLD==='mario2'||W.WORLD==='mario4') ? 0xd9b36a : ((W.WORLD==='mario5') ? 0xe6d6a8 : 0x3f8a3a);
  try{
   var suelo = new THREE.Mesh(new THREE.PlaneGeometry(1400,1400), new THREE.MeshLambertMaterial({color:colSuelo}));
   suelo.rotation.x = -Math.PI/2;
   suelo.position.set(centro.x, TY-0.06, centro.z);
   suelo.__mk = 1;
   escena.add(suelo);
  }catch(e){}
  try{escena.add=addOriginal}catch(e){}
  limpiarMundoPrincipal(previosMundo);
 }catch(e){}
}
/* El mundo principal se va cargando por trozos mientras se juega, asi que una
   sola limpieza al construir el circuito no basta: cada segundo se apaga lo que
   no sea de este archivo (los mios estan en miosMK o marcados con __mk). */
var miosMK=[],mkLimpiezaT=0;
function limpiarMundoPeriodico(){
 try{
  var ahora=performance.now();
  if(ahora-mkLimpiezaT<1000)return;
  mkLimpiezaT=ahora;
  if(!escena)return;
  for(var i=0;i<escena.children.length;i++){
   var o=escena.children[i];
   if(!o||o.__mk||o.__mkFuera)continue;
   if(o.isCamera||o.isLight||o.isPoints)continue;
   if(o.name==='ambCielo'||o.name==='ambNubes')continue;
   var luz=false;
   try{o.traverse(function(x){if(x&&x.isLight)luz=true})}catch(e){}
   if(luz)continue;
   var c2x=(o.position&&o.position.x)||0,c2z=(o.position&&o.position.z)||0,dm=1e9;
   for(var j2=0;j2<PISTA.N;j2+=6){
    var p2=PISTA.m[j2],d2=(p2.x-c2x)*(p2.x-c2x)+(p2.z-c2z)*(p2.z-c2z);
    if(d2<dm)dm=d2;
   }
   if(Math.sqrt(dm)<12)continue;
   o.visible=false;o.__mkFuera=1;
  }
 }catch(e){}
}
/* 15 dic 2026 - Sam: en el mundo del kart no debe quedar nada del mundo
   principal. La pista y el terreno los genera este archivo como BLOQUES, y los
   arboles, casas y muro del mundo principal tambien son bloques dentro del mismo
   mundo (apagar mallas se llevaba la pista por delante). Asi que aqui se borran
   BLOQUES por tipo fuera de la franja del trazado: madera, hojas, ladrillo,
   cristal, terracota, lana, neon y tablon. El terreno (pasto, tierra, piedra,
   arena, hormigon) y la pista no se tocan. Despues se marcan los trozos para que
   el motor los vuelva a dibujar. */
function limpiarBloquesMundo(){
 try{
  var w=win.__w;
  /* Solo en los mundos de kart. En cualquier otro mundo no se ejecuta. */
  if(!w||!esMario(w.WORLD))return 0;
  if(!w.world||!w.idx||!PISTA||!PISTA.dist){win.__mkBloques=-1;return -1}
  var world=w.world,idx=w.idx,dist=PISTA.dist,SX=320,SZ=320,SY=48;
  /* Medido en una columna con casa (x=76, z=53..56): suelo tierra (2), piso y
     remates 12/14, paredes ladrillo (7) y techo ladrillo. Arboles: tronco y
     hojas del motor (4/5) y 12/14. Se borran esos tipos fuera de la franja. */
  /* Lista explicita: NO estan 1 (pasto), 2 (tierra) ni 3 (piedra), que son el
     suelo, ni el asfalto/borde de la pista (ademas la franja de 14 bloques
     alrededor del trazado no se toca nunca). */
  var fuera={};
  fuera[4]=1;fuera[5]=1;fuera[7]=1;fuera[8]=1;fuera[12]=1;fuera[14]=1;
  fuera[19]=1;fuera[23]=1;fuera[25]=1;fuera[26]=1;fuera[40]=1;fuera[41]=1;
  fuera[42]=1;fuera[56]=1;
  if(B.TABLON!==undefined)fuera[B.TABLON]=1;
  var n=0,chunks={};
  for(var z=0;z<SZ;z++){
   for(var x=0;x<SX;x++){
    var d=dist[z*SX+x];
    if(d===undefined||d<14)continue;
    for(var y=0;y<SY;y++){
     var v=world[idx(x,y,z)];
     if(v&&fuera[v]===1){world[idx(x,y,z)]=0;n++;chunks[Math.floor(z/16)*20+Math.floor(x/16)]=1}
    }
   }
  }
  try{
   var dirty=w.MI&&w.MI.dirty;
   if(dirty)for(var k in chunks)dirty.add(k);
  }catch(e){}
  win.__mkBloques=n;
  try{win.__mkLimpiosTrozos=Object.keys(chunks).length}catch(e){}
  return n;
 }catch(e){win.__mkBloques=-2;return -2}
}
function limpiarMundoPrincipal(previos){
 try{
  if(!previos||!previos.length)return 0;
  var fuera=0;
  for(var i=0;i<previos.length;i++){
   var o=previos[i];
   if(!o||o.__mk||o.__mkFuera)continue;
   if(o.isCamera||o.isLight||o.isPoints)continue;
   if(o.name==='ambCielo'||o.name==='ambNubes')continue;
   var tieneLuz=false;
   try{o.traverse(function(x){if(x&&x.isLight)tieneLuz=true})}catch(e){}
   if(tieneLuz)continue;
   /* OJO (medido): la pista NO es un objeto aparte. La genera el motor como
      bloques dentro del mismo trozo de mundo que el terreno y los arboles, asi
      que apagar trozos enteros se lleva la pista por delante. Aqui solo se
      apagan props sueltos (position lejos del trazado) y lo enorme se respeta.
      Para quitar arboles y casas hay que borrar sus BLOQUES, no sus mallas:
      eso queda para la siguiente pasada. */
   var x=(o.position&&o.position.x)||0,z=(o.position&&o.position.z)||0;
   var ancho=0,prof=0;
   try{
    var T=win.THREE;
    if(T&&T.Box3&&o.isMesh){var bb=new T.Box3().setFromObject(o);ancho=bb.max.x-bb.min.x;prof=bb.max.z-bb.min.z}
   }catch(e){}
   if(ancho>90||prof>90)continue;
   var d2=1e9;
   for(var j=0;j<PISTA.N;j+=6){
    var pm2=PISTA.m[j],dd2=(pm2.x-x)*(pm2.x-x)+(pm2.z-z)*(pm2.z-z);
    if(dd2<d2)d2=dd2;
   }
   if(Math.sqrt(d2)<70){o.visible=false;o.__mkFuera=1;fuera++}
  }
  win.__mkLimpios=fuera;
  return fuera;
 }catch(e){return 0}
}
var ultimoT=0;
function animarKarts(dt){
 for(var i=0;i<karts.length;i++){
  var k=karts[i],g=k.g;if(!g)continue;
  g.position.set(k.x,TY+1+(k.y||0),k.z);
  g.rotation.y=k.yaw;
  var rd=g.userData.ruedas;
  if(rd)for(var w=0;w<rd.length;w++)rd[w].rotation.x=k.rueda/0.31;
  var esc=1+(k.turbo>0?0.06*Math.sin(performance.now()/40):0);
  g.scale.set(esc,esc,esc);
  if(k.flamas){
   var enc=k.turbo>0;
   if(k.flamas.visible!==enc)k.flamas.visible=enc;
   if(enc){var s2=0.85+0.5*Math.abs(Math.sin(performance.now()/45));k.flamas.scale.set(1,s2,1)}
  }
  var iseta=g.userData.itemSeta,icap=g.userData.itemCap;
  if(iseta){
   var ts=k.item==='seta',tc=k.item==='caparazon';
   if(iseta.visible!==ts)iseta.visible=ts;
   if(icap.visible!==tc)icap.visible=tc;
   if(ts||tc){var bob=Math.sin(performance.now()/220)*0.07;
    iseta.position.y=bob;icap.position.y=bob;
    iseta.rotation.y+=dt*1.5;icap.rotation.y+=dt*1.5}
  }
  if(k.spin>0){k.spin-=dt;g.rotation.y=k.yaw+Math.sin(performance.now()/60)*0.5}
 }
}
function animarCajas(dt){
 var ahora=performance.now();
 for(var i=0;i<boxes.length;i++){
  var b=boxes[i];
  if(b.anim>0){
   b.anim-=dt;
   var f2=Math.max(0,b.anim/0.5);
   b.g.rotation.y+=dt*15;b.g.rotation.x+=dt*10;
   b.g.scale.set(f2,f2,f2);
   b.g.position.y+=dt*2.2;
   if(b.anim<=0){b.anim=0;b.g.visible=false;b.g.scale.set(1,1,1);b.g.position.y=TY+2.0}
   continue;
  }
  if(!b.activo){if(ahora>b.t){b.activo=true;b.g.visible=true;b.mask=0}continue}
  b.g.rotation.y+=dt*1.6;b.g.rotation.x+=dt*0.7;
  b.g.position.y=TY+2.0+Math.sin(ahora/500+i)*0.12;
 }
 for(var d2=0;d2<decor.length;d2++)decor[d2].rotation.y+=dt*0.25;
}
/* 15 dic 2026 - instrumento de medida (solo lectura): guarda las ultimas
   comprobaciones de cada caja para poder ver POR QUE no se coge. */
var trazaCajas=[];
function trazaCaja(r){try{trazaCajas.push(r);if(trazaCajas.length>80)trazaCajas.shift()}catch(e){}}
function audioCaja(){
 try{
  if(!ac)return;
  var o=ac.createOscillator(),g2=ac.createGain();
  o.type='square';o.frequency.setValueAtTime(760,ac.currentTime);
  o.frequency.exponentialRampToValueAtTime(1900,ac.currentTime+0.09);
  g2.gain.setValueAtTime(0.0001,ac.currentTime);
  g2.gain.exponentialRampToValueAtTime(0.22,ac.currentTime+0.02);
  g2.gain.exponentialRampToValueAtTime(0.0001,ac.currentTime+0.3);
  o.connect(g2);g2.connect(ac.destination);o.start();o.stop(ac.currentTime+0.32);
 }catch(e){}
}
/* el cubo revienta: se encoge girando y desaparece, como en Mario Kart */
function reventarCaja(b){
 try{b.anim=0.5;b.activo=false;b.t=performance.now()+4000;b.mask=0;b.g.visible=true}catch(e){}
}
function recogerCajas(){
 for(var q=0;q<karts.length;q++){
  var p=karts[q];
  for(var i=0;i<boxes.length;i++){
   var b=boxes[i];if(!b.activo)continue;
   if(b.mask===undefined)b.mask=0;
   if(b.mask&(1<<q))continue;
   var altoCaja=(b.y===undefined)?(TY+2):b.y;
   var altoKart=TY+1+(p.y||0);
   trazaCaja({q:q,caja:i,d:+Math.hypot(b.x-p.x,b.z-p.z).toFixed(2),ac:altoCaja,ak:+altoKart.toFixed(2),dif:+Math.abs(altoCaja-altoKart).toFixed(2),mask:b.mask});
   /* 15 dic 2026 - Sam: «de toda la carrera nunca coleccionas nada de los dados».
      La caja se crea a TY+2 y el kart va a TY+1: la diferencia es 1,0 y el margen
      era 0,6, asi que TODAS las cajas se descartaban y el ITEM nunca se llenaba.
      Ahora se mide la distancia vertical en valor absoluto y el margen es la
      altura real de la caja (1 bloque): pasar por debajo la recoge, una caja
      muy por encima sigue sin recogerse. */
   if(Math.abs(altoCaja-altoKart)>1.6)continue;
   if(Math.hypot(b.x-p.x,b.z-p.z)<1.9){
    b.mask|=(1<<q);
    if(b.mask===((1<<karts.length)-1)){b.activo=false;b.g.visible=false;b.t=performance.now()+4000}
    if(!p.bot){
     if(!p.item){darItem(p);grande(p.item==='seta'?'¡CHAMPIÑÓN!':'¡CAPARAZÓN!',800);audioCaja();reventarCaja(b)}
    }else{
     p.boxes=(p.boxes||0)+1;
     if(!p.item)p.item=(((p.boxes*7+p.startSi)%5)<3)?'seta':'caparazon';
    }
   }
  }
 }
}
/* ====================== COMENTARISTA (banca de frases) ====================
   15 dic 2026 - Sam: narracion tipo transmision de futbol. La banca viene en dos
   archivos: comentarista.mp3 (todas las frases seguidas) y comentarista.json
   (situacion, inicio y duracion de cada una, medidos). Se carga una vez y se
   corta con el reloj de audio: no hay un archivo por frase ni 52 peticiones.
   Reglas: habla solo cuando pasa algo, nunca dos frases seguidas, y mientras
   habla el motor baja 6 dB. */
var comAudio=null,comDatos=null,comPorSit={},comUltima=-99,comPlace=0,comPrimero=0,comVuelta=-1,comMejor=0,comListo=0,destinoGrab=null;
function cargarComentarista(){
 try{
  if(comListo||win.__mkComCargando)return;win.__mkComCargando=1;
  if(!ac)audioOn();
  if(!ac)return;
  fetch('comentarista.json?v=1').then(function(r){return r.json()}).then(function(j){
   comDatos=j;comPorSit={};
   for(var i=0;i<j.frases.length;i++){
    var f=j.frases[i];
    (comPorSit[f.situacion]=comPorSit[f.situacion]||[]).push(f);
   }
   return fetch('comentarista.mp3?v=1');
  }).then(function(r){return r.arrayBuffer()}).then(function(b){
   return new Promise(function(res,rej){
    try{ac.decodeAudioData(b,res,function(e){rej(e)})}catch(e){rej(e)}
   });
  }).then(function(buf){
   comAudio=buf;comListo=1;win.__mkComListo=1;win.__mkComFrases=comDatos?comDatos.frases.length:0;
  }).catch(function(e){win.__mkComError=String(e).slice(0,120)});
 }catch(e){win.__mkComError=String(e).slice(0,120)}
}
function hablar(sit){
 try{
  if(!comListo||!comAudio||!comPorSit[sit])return false;
  var ahora=ac.currentTime;
  if(ahora-comUltima<1.6)return false;
  var arr=comPorSit[sit],f=arr[Math.floor(Math.random()*arr.length)];
  var src=ac.createBufferSource();src.buffer=comAudio;
  var g=ac.createGain();g.gain.value=0.95;
  src.connect(g);g.connect(ac.destination);
  if(destinoGrab){try{g.connect(destinoGrab)}catch(e){}}
  src.start(ahora,f.inicio,f.dur);
  comUltima=ahora;win.__mkComUltima=sit;
  /* el motor baja 6 dB mientras habla y vuelve despues */
  try{
   if(ganM){
    var v0=ganM.gain.value;
    ganM.gain.cancelScheduledValues(ahora);
    ganM.gain.setValueAtTime(v0,ahora);
    ganM.gain.linearRampToValueAtTime(v0*0.5,ahora+0.15);
    ganM.gain.setValueAtTime(v0*0.5,ahora+f.dur);
    ganM.gain.linearRampToValueAtTime(v0,ahora+f.dur+0.3);
   }
  }catch(e){}
  return true;
 }catch(e){return false}
}
function comentarioTick(){
 try{
  if(!comListo||!karts[0]||estado!=='kart')return;
  var k=karts[0],vv=vueltaDe(k);
  /* 15 dic 2026 - el resumen solo grababa choques y llegada. Ahora cada suceso
     que merece la pena abre tambien su tramo de grabacion. */
  if(comPlace&&(k.place||1)<comPlace){hablar('adelantas');tramoResumen('adelantamiento',2600)}
  else if(comPlace&&(k.place||1)>comPlace){hablar('te_adelantan');tramoResumen('te_adelantan',2400)}
  if((k.place||1)===1&&!comPrimero){comPrimero=1;hablar('primero');tramoResumen('primero',2800)}
  else if((k.place||1)!==1&&comPrimero){comPrimero=0;hablar('pierdes_primero')}
  if(vv!==comVuelta){comVuelta=vv;if(vv>=VUELTAS-1&&vv>0){hablar('ultima_vuelta');tramoResumen('ultima vuelta',3000)}}
  if(k.bestLap&&(!comMejor||k.bestLap<comMejor-50)){comMejor=k.bestLap;hablar('vuelta_rapida');tramoResumen('vuelta rapida',2400)}
  comPlace=k.place||1;
 }catch(e){}
}
/* ====================== DRONES DE RETRANSMISION ==========================
   15 dic 2026 - Sam: «quiero que los drones sean autonomos en cuanto a video,
   grabar y sacar las mejores escenas de cada competencia». Cuatro drones con
   papel fijo (persecucion, lateral, aerea y meta). Cada uno calcula su plano;
   el director elige cual esta en antena y se corta en seco entre ellos cuando
   pasa algo (adelantamiento, choque, ultima vuelta, llegada). La grabacion va
   sobre el lienzo del juego: se graba solo cuando hay algo que grabar. */
var DRONES=[],dronEnAntena=0,dronCambio=0,dronMotivo='salida',dronPlaceUlt=0,dronChUlt=0;
function crearDrones(){
 if(DRONES.length||!escena)return;
 var colores=[0xff5533,0x33aaff,0xffcc33,0x66dd66];
 for(var i=0;i<4;i++){
  var g=new THREE.Group();
  var cuerpo=new THREE.Mesh(new THREE.BoxGeometry(0.52,0.16,0.52),matCol(colores[i]));
  g.add(cuerpo);
  for(var b=0;b<4;b++){
   var rot=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.04,0.12),matCol(0x222222));
   rot.position.set((b%2?1:-1)*0.34,0.08,(b<2?1:-1)*0.34);g.add(rot);
  }
  g.userData.dron=i;escena.add(g);DRONES.push(g);
 }
}
function poseDron(i){
 var k=karts[0],mm=PISTA&&PISTA.m;if(!k||!mm)return null;
 var si=((k.si||0)%PISTA.N+PISTA.N)%PISTA.N,p=mm[si];
 var fx=-Math.sin(k.yaw||0),fz=-Math.cos(k.yaw||0),px=-fz,pz=fx;
 var o={x:k.x,y:TY+3,z:k.z,tx:k.x,ty:TY+1.5,tz:k.z,fov:70};
 if(i===0){                       /* persecucion: detras y bajo */
  o.x=k.x-fx*6.4;o.z=k.z-fz*6.4;o.y=TY+2.6;
  o.tx=k.x+fx*5;o.tz=k.z+fz*5;o.ty=TY+1.5;o.fov=74;
 }else if(i===1){                 /* lateral: al lado, a la altura del kart */
  var lado=(Math.floor(((k.total||0)/140))%2)?1:-1;
  o.x=k.x+px*lado*7.2;o.z=k.z+pz*lado*7.2;o.y=TY+2.1;
  o.tx=k.x;o.tz=k.z;o.ty=TY+1.3;o.fov=60;
 }else if(i===2){                 /* aerea: alto, mirando al grupo */
  o.x=k.x-fx*9;o.z=k.z-fz*9;o.y=TY+15;
  o.tx=k.x+fx*9;o.tz=k.z+fz*9;o.ty=TY+1;o.fov=56;
 }else{                           /* meta: fija en la linea */
  var m0=mm[3]||p;
  o.x=m0.x+m0.nx*7.5;o.z=m0.z+m0.nz*7.5;o.y=TY+4.2;
  o.tx=k.x;o.tz=k.z;o.ty=TY+1.4;o.fov=44;
 }
 /* 15 dic 2026 - medido: con el kart pegado a la valla, la camara del dron caia
    dentro del muro y se veia todo ladrillo rojo. Se sube hasta salir del solido,
    como ya hacia la camara de antes. */
 try{
  var mm2=apiMundo();
  for(var q=0;q<8;q++){if(solidoEn(mm2,o.x,Math.floor(o.y),o.z))o.y+=0.8;else break}
 }catch(e){}
 return o;
}
function directorDrones(ahora){
 try{
  if(!DRONES.length)crearDrones();
  if(!karts[0])return;
  var k=karts[0],vv=vueltaDe(k),quiero=dronEnAntena,motivo=dronMotivo;
  if(st.fase==='fin'){quiero=3;motivo='llegada'}
  else if(vv>=VUELTAS-1&&vv>0){quiero=2;motivo='ultima vuelta'}
  else if((k.choques||0)>dronChUlt){quiero=1;motivo='choque'}
  else if(dronPlaceUlt&&(k.place||1)<dronPlaceUlt){quiero=1;motivo='adelantamiento'}
  /* se guardan DESPUES de comparar: antes se comparaba contra el valor de este
     mismo cuadro y no saltaba nunca */
  if((k.choques||0)>dronChUlt)dronChUlt=k.choques||0;
  if(k.place)dronPlaceUlt=k.place;
  var enganche=Math.max(2.6,ahora-dronCambio);
  if(motivo==='choque'&&(k.choques||0)<=dronChUlt&&dronEnAntena===1&&dronMotivo==='choque'){motivo=dronMotivo;quiero=dronEnAntena}
  if(quiero!==dronEnAntena&&(ahora-dronCambio>2600||motivo==='llegada'||motivo==='choque')){
   dronEnAntena=quiero;dronCambio=ahora;dronMotivo=motivo;
   try{tramoResumen(motivo,motivo==='llegada'?4000:2600)}catch(e){}
   if(motivo==='choque')try{hablar('choque')}catch(e){}
  }
  try{dibujarCamaraDron()}catch(e){}
  for(var i=0;i<DRONES.length;i++){
   var g=DRONES[i],o=poseDron(i);if(!g||!o)continue;
   g.position.set(o.x,o.y,o.z);
   g.lookAt(o.tx,o.ty,o.tz);
   g.visible=(i!==0||estado==='kart');
  }
 }catch(e){}
}
/* ------------------------ grabacion del resumen ------------------------- */
var grabador=null,grabPausado=true,grabTrozos=[],grabTotal=0,grabMax=30000,mkResumen=null,grabListo=0;
/* 15 dic 2026 - Sam: «no quiere una grabacion de pantalla. Quiere que se grabe
   DENTRO del juego, desde la vista del dron en movimiento». Se dibuja un segundo
   lienzo de 480x270 con la camara del dron en antena y se graba ESE lienzo, no
   el que ve el jugador. Solo se dibuja mientras hay un tramo grabando, asi que
   fuera de los momentos buenos no cuesta nada. */
var cvDron=null,renDron=null,camDron=null;
function prepararCamaraDron(){
 if(renDron)return true;
 try{
  cvDron=document.createElement('canvas');cvDron.width=480;cvDron.height=270;
  renDron=new THREE.WebGLRenderer({canvas:cvDron,antialias:false,alpha:false});
  renDron.setSize(480,270,false);
  camDron=new THREE.PerspectiveCamera(70,480/270,0.1,420);
  return true;
 }catch(e){cvDron=null;renDron=null;return false}
}
function dibujarCamaraDron(){
 if(!grabador||grabPausado||!renDron)return;
 try{
  var o=poseDron(dronEnAntena);if(!o)return;
  camDron.position.set(o.x,o.y,o.z);
  camDron.lookAt(o.tx,o.ty,o.tz);
  if(Math.abs(camDron.fov-o.fov)>0.3){camDron.fov=o.fov;camDron.updateProjectionMatrix()}
  renDron.render(escena,camDron);
 }catch(e){}
}
function arrancarGrabacion(){
 try{
  if(grabador)return;
  if(!window.MediaRecorder)return;
  if(!prepararCamaraDron())return;
  var stm=cvDron.captureStream(30);
  /* audio del propio juego: el motor ya lo genera con WebAudio; se engancha su
     salida a la grabacion sin archivos externos */
  try{
   if(!ac)audioOn();
   if(ac&&ac.createMediaStreamDestination){
    var dest=ac.createMediaStreamDestination();destinoGrab=dest;
    if(ganM){try{ganM.connect(dest)}catch(e){}}
    var at=dest.stream.getAudioTracks();
    for(var a=0;a<at.length;a++)stm.addTrack(at[a]);
    win.__mkAudioGrab=at.length;
   }
  }catch(e){}
  grabador=new MediaRecorder(stm,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:2500000});
  grabTrozos=[];grabTotal=0;mkResumen=null;grabListo=0;
  grabador.ondataavailable=function(e){if(e.data&&e.data.size)grabTrozos.push(e.data)};
  grabador.start(250);grabador.pause();grabPausado=true;
 }catch(e){grabador=null}
}
function tramoResumen(motivo,ms){
 try{
  if(!grabador||grabTotal>=grabMax)return 0;
  if(!grabPausado)return 0;
  var dur=Math.min(ms||2600,grabMax-grabTotal);
  grabador.resume();grabPausado=false;grabTotal+=dur;
  try{(win.__mkTramos=win.__mkTramos||[]).push({motivo:motivo,ms:dur})}catch(e){}
  setTimeout(function(){try{if(grabador&&!grabPausado){grabador.pause();grabPausado=true}}catch(e){}},dur);
  return dur;
 }catch(e){return 0}
}
function cerrarResumen(){
 try{
  if(!grabador)return;
  if(!grabPausado){grabador.pause();grabPausado=true}
  var g2=grabador;
  g2.onstop=function(){
   try{
    mkResumen=new Blob(grabTrozos,{type:g2.mimeType||'video/webm'});
    grabListo=1;win.__mkResumenBytes=mkResumen.size;
    try{ponerResumenEnPanel()}catch(e){}
   }catch(e){}
  };
  g2.stop();grabador=null;
 }catch(e){}
}
function ponerResumenEnPanel(){
 try{
  var b=document.getElementById('mkBajarResumen');if(!b||!mkResumen)return;
  b.disabled=false;
  b.textContent='Descargar resumen ('+(mkResumen.size/1048576).toFixed(1)+' MB)';
 }catch(e){}
}
function verResumen(){
 try{
  if(!mkResumen)return;
  var url=URL.createObjectURL(mkResumen);
  var v=document.getElementById('mkVidResumen');
  if(v){v.src=url;v.style.display='block';v.play();}
 }catch(e){}
}
function bajarResumen(){
 try{
  if(!mkResumen)return;
  var url=URL.createObjectURL(mkResumen);
  var a=document.createElement('a');
  a.href=url;a.download='mundo-cubos-resumen.webm';
  document.body.appendChild(a);a.click();
  setTimeout(function(){try{a.remove();URL.revokeObjectURL(url)}catch(e){}},4000);
 }catch(e){}
}
win.__mkDrones=function(){
 return {enAntena:dronEnAntena,motivo:dronMotivo,cuantos:DRONES.length,
  grabadoMs:grabTotal,bytes:mkResumen?mkResumen.size:0,listo:grabListo};
};
win.__mkTramo=tramoResumen;
win.__mkBlobResumen=function(){return mkResumen};
win.__mkCom=function(){return {listo:comListo,frases:comDatos?comDatos.frases.length:0,ultima:win.__mkComUltima||'',error:win.__mkComError||''}};
win.__mkHablar=hablar;
win.__mkDronCam=function(){return {ancho:cvDron?cvDron.width:0,alto:cvDron?cvDron.height:0,audio:win.__mkAudioGrab||0}};
win.__mkCerrarResumen=cerrarResumen;
win.__mkGrabar=arrancarGrabacion;
/* 15 dic 2026 - Sam: el boton de camaras tiene que cambiar de verdad entre
   primera, segunda y tercera persona, y recordar la elegida. 2 = tercera (la de
   siempre), 1 = segunda, 0 = primera. Se guarda en mk_vista y se aplica tambien
   a W.camView, que es lo que esconde el cuerpo del jugador en primera persona. */
var vistaKart=2;
function cargarVista(){try{var v=parseInt(localStorage.getItem('mk_vista')||'2',10);if(v>=0&&v<=2)vistaKart=v}catch(e){}}
function aplicarVista(){/* 15 dic 2026 - medido: W.camView es un GETTER, asi que
   asignarlo no cambiaba nada y el motor seguia en 1RA. Se usa su propia funcion
   setCamView, que es la que ademas apaga el muñeco en primera persona. */
 try{if(!W)return;var v=(vistaKart===2?1:(vistaKart===1?2:0));
  if(W.camView!==v){W.setCamView(v);var tp=document.getElementById('tip');if(tp){tp.style.opacity=0;tp.textContent=''}}
 }catch(e){}}
function etiquetaVista(){return vistaKart===0?'1ª':(vistaKart===1?'2ª':'3ª')}
/* 15 dic 2026 - Sam: en primera persona el morro rojo del kart tapaba media
   pantalla. Se saca el kart del jugador del ARBOL mientras la vista es la
   primera; la fisica y la posicion (karts[0].x/z/yaw/v) no cambian: solo no se
   dibuja el tuyo. Al volver a 2a o 3a vuelve a entrar. */
var kartPropioFuera=0;
function aplicarCuerpoKartPropio(){
 try{
  var k=karts[0];
  if(!k||!k.g||!escena)return;
  var sacar=(vistaKart===0&&estado==='kart');
  if(sacar){if(k.g.parent)escena.remove(k.g);kartPropioFuera=1}
  else if(!sacar&&!k.g.parent){escena.add(k.g);kartPropioFuera=0}
 }catch(e){}
}
function cicloVista(){
 vistaKart=(vistaKart+2)%3;          /* 2 -> 1 -> 0 -> 2 */
 try{localStorage.setItem('mk_vista',String(vistaKart))}catch(e){}
 aplicarVista();
 pintarBotonOjo();
 try{grande('Vista '+etiquetaVista(),700)}catch(e){}
}
/* 15 dic 2026 - Sam: del juego principal en la pantalla del kart solo se va el
   boton de correr. El microfono se QUEDA (lo pidio el 15 dic), y chat y emotes
   tambien. Se busca por su texto porque el boton lo pinta pad-final597. */
/* 15 dic 2026 - Sam: en el mundo de kart no queda NINGUNA funcion del mundo
   principal. Los botones de la mochila, picar, curar, cuerpo, disparar,
   mirilla, marcar, recargar, correr y moverse se QUITAN del arbol (no se
   esconden con display:none) mientras se conduce. Se guardan para poder
   devolverlos si el jugador se baja del kart y vuelve a ir a pie. Se quedan,
   como pidio Sam: CHAT, EMOTES, MICROFONO, y los controles del kart. */
var HUD_PRINCIPAL=['inventario','correr','mover','apuntar','marcar','recargar','curar','picar','cuerpo','disparar','evolucion','arma'];
var hudQuitado=[];
function quitarHudPrincipal(){
 try{
  /* 15 dic 2026 - Sam: en la captura de carrera seguia leyendose RECARGAR y se
     veia la mira del mundo principal. No son botones del pad: RECARGAR es una
     etiqueta que crea modo-creativo.js en el body y la mira es del sistema de
     apuntar. Se quitan del arbol igual que los demas. */
  var extras=['mcEtqRecargar','mira'];
  for(var e2=0;e2<extras.length;e2++){
   var ex=document.getElementById(extras[e2]);
   if(ex&&ex.parentNode){hudQuitado.push({el:ex,pai:ex.parentNode,her:ex.nextSibling});ex.parentNode.removeChild(ex)}
  }
  for(var i=0;i<HUD_PRINCIPAL.length;i++){
   /* 15 dic 2026 - se buscaba solo dentro de #padF y el pad monta algunos botones
      fuera de ese contenedor (MIRILLA seguia en pantalla). Ahora se buscan en
      todo el documento; las claves del kart (pcA, pcB, pcItem, pcSaltar) no se
      llaman igual, asi que no se tocan. */
   var els=document.querySelectorAll('[data-k="'+HUD_PRINCIPAL[i]+'"]');
   for(var j=0;j<els.length;j++){
    var el=els[j];
    if(!el||!el.parentNode)continue;
    hudQuitado.push({el:el,pai:el.parentNode,her:el.nextSibling});
    el.parentNode.removeChild(el);
   }
  }
 }catch(e){}
}
/* 15 dic 2026 - Sam: la etiqueta RECARGAR volvia a aparecer sola (la crea
   modo-creativo.js cada poco). Quitarla cada 300 ms dejaba huecos donde se
   colaba. Ahora se vigila el arbol: en cuanto entra en el body, se saca. */
function vigilarHudPrincipal(){
 try{
  if(win.__mkHudObs)return;win.__mkHudObs=1;
  var mo=new MutationObserver(function(){
   try{
    if(!document.body.classList.contains('mk-conduciendo'))return;
    var ids=['mcEtqRecargar','mira'];
    for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&e.parentNode)e.parentNode.removeChild(e)}
    /* el muñeco del jugador vuelve a entrar en la escena solo (lo reinserta
       sam-avatar): se saca tambien en cuanto aparece. */
    quitarAvatarDelArbol();
   }catch(e){}
  });
  mo.observe(document.body,{childList:true,subtree:true});
 }catch(e){}
}
function devolverHudPrincipal(){
 try{
  for(var i=hudQuitado.length-1;i>=0;i--){
   var r=hudQuitado[i];
   if(!r.el||!r.pai)continue;
   try{r.pai.insertBefore(r.el,r.her&&r.her.parentNode===r.pai?r.her:null)}catch(e){try{r.pai.appendChild(r.el)}catch(_){}}
  }
 }catch(e){}
 hudQuitado=[];
}
function quitarBotonCorrer(){
 try{
  var bs=document.querySelectorAll('button,div[role="button"],span');
  for(var i=0;i<bs.length;i++){
   var b=bs[i],t=(b.textContent||'').trim();
   if(/^correr$/i.test(t)&&!b.__mkCorrer){
    b.__mkCorrer=1;b.style.display='none';
   }
  }
 }catch(e){}
}
function botonOjo(){
 try{
  var bs=document.querySelectorAll('button');
  for(var i=0;i<bs.length;i++){
   var b=bs[i],t=(b.textContent||'').trim();
   if(/^[123]\s*[aAª]$/.test(t)&&!b.__mkOjo){
    b.__mkOjo=1;
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();cicloVista()},true);
    return b;
   }
  }
 }catch(e){}
 return null;
}
var ojoEl=null;
/* 15 dic 2026 - medido: el boton del ojo que pinta pad-final597 NO se ve mientras
   se conduce (vive en el HUD que el modo carrera esconde). Asi que el boton de
   camaras del kart es uno propio, visible solo conduciendo, colocado entre el
   engranaje y el circulo de ITEM, y ademas se le escribe la etiqueta al del ojo
   para que las dos cosas digan lo mismo cuando el del ojo se vea. */
function botonKartVista(){
 try{
  if(document.getElementById('mkVista'))return document.getElementById('mkVista');
  var b=document.createElement('button');b.id='mkVista';b.textContent='3ª';
  b.style.cssText='position:fixed;right:10px;top:172px;width:52px;height:52px;border-radius:50%;'+
   'border:3px solid #fff;background:#000d;color:#fff;font:900 16px system-ui;'+
   'display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px #0008;'+
   'touch-action:manipulation;pointer-events:auto;z-index:61';
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();cicloVista()},true);
  b.addEventListener('touchend',function(e){e.preventDefault();e.stopPropagation();cicloVista()},{passive:false});
  document.body.appendChild(b);
  return b;
 }catch(e){return null}
}
function pintarBotonOjo(){
 try{
  var t=(vistaKart===0?'1ª':(vistaKart===1?'2ª':'3ª'));
  var bk=botonKartVista();
  if(bk){
   bk.style.display=(estado==='kart')?'flex':'none';
   if((bk.textContent||'').trim()!==t)bk.textContent=t;
  }
  if(!ojoEl||!ojoEl.parentNode)ojoEl=botonOjo();
  if(ojoEl&&(ojoEl.textContent||'').trim()!==t)ojoEl.textContent=t;
 }catch(e){}
}
function camaraKart(){
 /* el motor resetea camView cada cuadro: se vuelve a poner aqui para que el
    cuerpo del jugador se esconda solo en primera persona */
 try{aplicarVista()}catch(e){}
 try{pintarBotonOjo()}catch(e){}
 try{aplicarCuerpoKartPropio()}catch(e){}
 var p=karts[0],fx=-Math.sin(p.yaw),fz=-Math.cos(p.yaw);
 var dist=7.2+Math.abs(p.v)*0.08;
 if(vistaKart===1){dist=4.2+Math.abs(p.v)*0.05}
 else if(vistaKart===0){dist=0.2}
 var altoV=(vistaKart===0?(TY+1+1.85):(vistaKart===1?(TY+1+2.6):(TY+1+3.9)));
 var cx=p.x-fx*dist,cz=p.z-fz*dist,cy=altoV;
 var m=apiMundo();
 for(var k=0;k<7;k++){if(solidoEn(m,cx,Math.floor(cy),cz))cy+=0.7;else break}
 W.camera.position.set(cx,cy,cz);
 if(vistaKart===0)W.camera.lookAt(p.x+fx*9,TY+2.1,p.z+fz*9);
 else W.camera.lookAt(p.x+fx*6.5,TY+2.55,p.z+fz*6.5);
 var fov=72+Math.min(16,Math.abs(p.v)*0.85);
 if(Math.abs(W.camera.fov-fov)>0.3){W.camera.fov=fov;W.camera.updateProjectionMatrix()}
}
function leerTeclado(){
 if(teclas['ArrowLeft']||teclas['KeyA'])inp.izq=1;
 if(teclas['ArrowRight']||teclas['KeyD'])inp.der=1;
 if(teclas['ArrowUp']||teclas['KeyW']||teclas['Space'])inp.acel=1;
 if(teclas['ArrowDown']||teclas['KeyS'])inp.freno=1;
}
var teclas={};
function instalarTeclado(){
 if(win.__mkTeclas)return;win.__mkTeclas=1;
 win.addEventListener('keydown',function(e){teclas[e.code]=1});
 win.addEventListener('keyup',function(e){teclas[e.code]=0});
}
/* 15 dic 2026 - Sam: «al caminar en Mario Kart desaparece mi personaje al estar
   en 2da y 3ra persona». Medido en la version servida: a pie en el mundo del
   kart lo que se ve es el cuerpo generico del juego (el muñeco elegido lo
   apaga sam-avatar.js con su propia regla). Ese cuerpo lo esconde personaje.js
   mandando sus mallas a la CAPA 31 cuando la camara queda a menos de
   max(2,5; alto*1,35) bloques del jugador; en el kart la tercera persona queda
   a 3,23 m y la segunda a 4,05, o sea pegadas al umbral: cualquier acercamiento
   de la camara al caminar lo pasa y el personaje desaparece de golpe.
   Aqui, solo en los mundos de kart, se devuelve la capa original de cada malla
   cuando la vista NO es la primera, y se manda a la 31 solo en primera persona
   (que es cuando el cuerpo taparia la vista). No se toca personaje.js ni
   sam-avatar.js: se corrige el resultado cada cuadro. */
var cuerpoJuegoMK=null,cuerpoJuegoMKT=0;
/* 15 dic 2026 - el cuerpo del jugador se guarda ANTES de quitarlo del arbol: es
   el que se copia para el piloto del kart. Sin esta referencia, cuando toca
   montar el piloto el cuerpo ya no esta en la escena y no habia nada que copiar
   (medido: 0 pilotos en el kart). */
var cuerpoGuardado=null;
function vigilarCuerpoJuego(){
 try{
  /* 15 dic 2026 - el cuerpo generico del motor se quita SOLO mientras se
     conduce. A pie tiene que existir: es el cuerpo real, el que va en la
     posicion del jugador con su rotacion. Si se quita a pie, lo unico que
     queda es la copia del muñeco que sigue a la CAMARA, y por eso la camara
     acaba dentro de la cabeza (pantalla negra). */
  if(estado!=='kart'){cuerpoJuegoMK=null;cuerpoJuegoMKT=0;return}
  var ahora=performance.now(),w=win.__w,me=w&&w.me;
  if(!cuerpoJuegoMK||ahora-cuerpoJuegoMKT>3000){
   cuerpoJuegoMKT=ahora;cuerpoJuegoMK=null;
   var cam=w&&w.camera,raiz=(cam&&cam.parent)||escena;
   /* El cuerpo del jugador se reconoce por su marca (headG y legL), pero en el
      mapa puede haber varios grupos asi (los bots del mundo principal). Se elige
      el que esta pegado a la posicion del jugador, no el primero que aparezca. */
   var cand=[];
   var juntar=function(r){try{r.traverse(function(o){if(o.isGroup&&o.userData&&o.userData.headG&&o.userData.legL&&!o.userData.__mkPiloto)cand.push(o)})}catch(e){}};
   if(raiz)juntar(raiz);
   if(!cand.length){var Av=win.__samAvatar;if(Av&&Av.escena&&Av.escena!==raiz)juntar(Av.escena)}
   if(cand.length){
    var V3=cam&&cam.position?cam.position.constructor:null,tmp=V3?new V3():null;
    var mejor=null,mejorD=9e9;
    for(var i=0;i<cand.length;i++){
     var g=cand[i],d=0;
     if(me&&V3){
      var cx=0,cy=0,cz=0,n=0;
      try{g.traverse(function(o){if(!o.isMesh)return;o.getWorldPosition(tmp);cx+=tmp.x;cy+=tmp.y;cz+=tmp.z;n++})}catch(e){}
      if(n){cx/=n;cy/=n;cz/=n;d=Math.sqrt((cx-me.x)*(cx-me.x)+(cz-me.z)*(cz-me.z))}
      else d=Math.hypot((g.position.x||0)-me.x,(g.position.z||0)-me.z);
     }
     if(d<mejorD){mejorD=d;mejor=g}
    }
    if(mejor&&mejorD<3.5)cuerpoJuegoMK=mejor;
   }
  }
  var g2=cuerpoJuegoMK;if(!g2)return;
  /* 15 dic 2026 - Sam, textual: «te dije que eliminaras de raiz toda funcion del
     juego principal, no que solo lo ocultaras». El cuerpo generico del juego
     principal NO se manda a la capa 31 ni se apaga: se QUITA del arbol. Si el
     motor lo vuelve a colgar, se vuelve a quitar en la siguiente pasada. */
  try{
   if(!cuerpoGuardado&&g2)cuerpoGuardado=g2;
   if(g2.parent)g2.parent.remove(g2);
   cuerpoJuegoMK=null;cuerpoJuegoMKT=0;
  }catch(e){}
 }catch(e){}
}
/* 15 dic 2026 - Sam eligio B: los jugadores reales corren la carrera, como en el
   mundo principal. El motor ya tiene la lista de los otros jugadores en
   window.__w.peers (Map: id -> {id, name, hue, x, y, z, yaw, g}), con los diez
   simulados dentro como bot0..bot9. Aqui se le da un kart a cada persona real
   (id que no empiece por "bot" y que no sea uno mismo), con su nombre encima y
   su color, y se coloca donde esa persona dice que esta. Su avatar de a pie se
   oculta mientras su kart esta en la pista, para que no salgan dos modelos. */
var kartsRed={},kartsRedT=0;
function colorDeHue(h){
 try{var c=new THREE.Color();c.setHSL((((h|0)%360)+360)%360/360,0.68,0.5);return c.getHex()}catch(e){return 0x2f6fd0}
}
function etiquetaRed(txt){
 try{
  var tx=texturaTexto(String(txt||'Jugador').slice(0,12),'#101010','#8ef0ff',256,64,44);
  var m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,0.42),new THREE.MeshBasicMaterial({map:tx,transparent:true,side:THREE.DoubleSide}));
  return m;
 }catch(e){return null}
}
function nuevoKartSimulado(nombre,hue){
 try{
  var k={nombre:nombre,bot:true,off:(Math.random()*2-1)*1.2,skill:0.9+Math.random()*0.18,color:colorDeHue(hue),
   x:0,z:0,yaw:0,v:0,y:0,vy:0,enAire:0,turbo:0,si:0,startSi:0,total:0,vuelta:0,lapT:0,mejor:0,choques:0,
   lapTimes:[],bestLap:0,item:null,slow:0,spin:0,fin:0,place:karts.length+1,flamas:null,
   g:crearKart(colorDeHue(hue),0x111111)};
  k.g.__mk=1;
  escena.add(k.g);
  try{k.flamas=crearFlamas(k)}catch(e){}
  try{colorearPiloto(k)}catch(e){}
  karts.push(k);
  try{colocarKarts()}catch(e){}
  return k;
 }catch(e){return null}
}
function actualizarKartsRed(){
 try{
  if(!escena||!W||!W.peers)return;
  var ahora=performance.now();
  if(ahora-kartsRedT<120)return;kartsRedT=ahora;
  var yo=(W.me&&W.me.id)||'',vivos={},nuevos=0;
  W.peers.forEach(function(p,id){
   try{
    if(!p||!id)return;
    if(String(id).indexOf('bot')===0){
     /* 15 dic 2026 - Sam: los diez simulados no pueden estar de pie en la pista,
        tienen que correr. Se les da un kart de la parrilla y se conduce con la
        MISMA logica que los otros cinco (pasoBot recorre karts desde el 1). Su
        avatar de a pie se apaga: un solo modelo por jugador. */
     if(p.g&&p.g.visible!==false)p.g.visible=false;
     if(estado!=='kart'&&p.name){
      var ya=false;
      for(var q=0;q<karts.length;q++){if(karts[q].nombre===p.name){ya=true;break}}
      if(!ya)nuevoKartSimulado(p.name,p.hue||0);
     }
     return;
    }
    if(yo&&id===yo)return;
    if(p.x===undefined||p.z===undefined)return;
    vivos[id]=1;
    var k=kartsRed[id];
    if(!k){
     var g=crearKart(colorDeHue(p.hue||0),0x111111);
     g.position.set(p.x,TY+1,p.z);
     escena.add(g);
     /* 15 dic 2026 - Sam: salian dos carteles «Jugador» superpuestos. Solo se
        pone etiqueta si el jugador tiene nombre; sin nombre, no hay cartel. */
     var et=(p.name&&String(p.name).trim()&&p.name!=='Jugador')?etiquetaRed(p.name):null;
     if(et){et.position.set(0,2.15,0);g.add(et)}
     g.__mk=1;
     k=kartsRed[id]={g:g,nombre:p.name||'Jugador'};nuevos++;
    }
    k.g.position.x=p.x;k.g.position.z=p.z;
    if(p.yaw!==undefined)k.g.rotation.y=p.yaw;
    if(p.g&&p.g.visible!==false)p.g.visible=false;
   }catch(e){}
  });
  for(var id2 in kartsRed){
   if(!vivos[id2]){try{escena.remove(kartsRed[id2].g)}catch(e){}delete kartsRed[id2]}
  }
  if(nuevos)win.__mkKartsRed=nuevos;
 }catch(e){}
}
/* 15 dic 2026 - Medido en la pagina viva: los diez simulados solo aparecian si
   el motor los recibia como peers, y eso depende de que este telefono sea el host
   de la simulacion. Si no lo es, la parrilla se quedaba en 6. Aqui, a los 3 s de
   estar en el mundo del kart, se crean en local los que falten (por nombre, para
   no duplicar si los peers llegan despues). */
var mkSimT=0,mkSimHecho=0;
function asegurarSimulados(){
 try{
  if(mkSimHecho||!karts.length)return;
  var ahora=performance.now();
  if(!mkSimT)mkSimT=ahora;
  if(ahora-mkSimT<3000)return;
  mkSimHecho=1;
  var nombres=['Astro','Samurái','Cactus','Alien','Abeja','Piña','Taco','Crim','Cyber','Eugenia'];
  var tonos=[210,20,100,190,50,40,25,0,300,330];
  for(var i=0;i<nombres.length;i++){
   var ya=false;
   for(var q=0;q<karts.length;q++){if(karts[q].nombre===nombres[i]){ya=true;break}}
   if(!ya)nuevoKartSimulado(nombres[i],tonos[i]);
  }
  win.__mkSimulados=karts.length;
 }catch(e){}
}
function paso(dt){
 if(!W||!esMario(W.WORLD))return;
 vigilarCuerpoJuego();
 asegurarSimulados();
 actualizarKartsRed();
 publicarCarrera();
 /* Sam (11 dic 07:34): si el kart esta clavado (parado y sin avanzar) el reloj
    se para, para que la vuelta no se le cuente como si fuera normal; se
    reanuda solo en cuanto el kart se mueve. Los rivales van con el mismo
    reloj, asi que nadie gana tiempo mientras el jugador esta atascado. */
 /* 15 dic 2026 - Sam: el reloj corre desde la cuenta atras hasta la meta, se
    mueva el kart o no. Antes se paraba solo a los 0,7 s sin moverse y ponia
    «(pausa)»: era una ayuda automatica que nadie pidio. El calculo de vueltas
    usa este mismo reloj, asi que sigue igual de coherente; lo unico que cambia
    es que ya no se detiene. */
 st.pausa=false;
 st.reloj=(st.reloj||0)+dt*1000;
 if(estado!=='kart'){pasoLibre();animarKarts(dt);animarCajas(dt);return}
 var ahora=performance.now(),m=apiMundo(),p=karts[0];
 if(st.fase==='cuenta'){
  var falta=st.tCuenta-ahora;
  if(falta<=0){
   st.fase='corre';st.t0=st.reloj;p.lapT=st.reloj;
   try{arrancarGrabacion()}catch(e){}
   try{hablar('salida');tramoResumen('salida',3000)}catch(e){}
   for(var q=1;q<karts.length;q++)karts[q].lapT=st.reloj;
   grande('¡YA!',800);
  }else{
   var n=Math.ceil(falta/1000);
   if(msgEl&&msgEl.textContent!==String(n))grande(String(n),400);
  }
  inp.acel=inp.freno=inp.izq=inp.der=0;
  actualizarLuces();
  posiciones();
  actualizarHud(ahora);
 }else if(st.fase==='corre'||st.fase==='fin'){
  leerTeclado();
  if(st.fase==='fin'){inp.acel=0}
  if(autoJugador&&st.fase==='corre')pasoBot(p,dt,m);else pasoKart(p,dt,inp,m);
  st.dtMs=+(dt*1000).toFixed(1);
  if(inp.tToque&&inp.lat===null&&Math.abs(p.v)>0.02)inp.lat=Math.round(performance.now()-inp.tToque);
  for(var i=1;i<karts.length;i++){if(karts[i].fuera)continue;pasoBot(karts[i],dt,m)}
  avanzar(p,buscarCerca(p.si,p.x,p.z,80));
  for(i=1;i<karts.length;i++){var b=karts[i];avanzar(b,buscarCerca(b.si,b.x,b.z,100))}
  pasoShells(dt);
  posiciones();
  try{directorDrones(performance.now())}catch(e){}
  try{comentarioTick()}catch(e){}
  for(i=0;i<karts.length;i++){
   var kk=karts[i],vv=vueltaDe(kk);
   if(vv>kk.vuelta){
    var tl=st.reloj-kk.lapT;kk.lapT=st.reloj;kk.vuelta=vv;
    if(vv<=VUELTAS){kk.lapTimes.push(tl);if(!kk.bestLap||tl<kk.bestLap)kk.bestLap=tl}
    if(vv>=VUELTAS&&!kk.fin){kk.fin=st.reloj-st.t0;if(metaEl&&i>0){posiciones();mostrarMeta()}}
    if(i===0&&st.fase==='corre'){
     if(kk.bestLap&&tl<=kk.bestLap)guardarMejor(tl);
     if(vv>=VUELTAS){st.fase='fin';st.tFin=st.reloj;grande('¡META! '+fmt(ahora-st.t0),2600);posiciones();
      try{hablar((karts[0].place||9)===1?'meta_primero':((karts[0].place||9)<=3?'meta_podio':'meta_atras'))}catch(e){}
      try{cerrarResumen()}catch(e){};mostrarMeta()}
     else grande('VUELTA '+(vv+1)+'/'+VUELTAS+'   '+fmt(tl),1400);
    }
   }
  }
  actualizarLuces();
  recogerCajas();
 }
 /* 15 dic 2026 - el motor avisa «Te saque de los bloques» y recoloca al muñeco
    cuando lo encuentra dentro de un bloque. Si el kart se mete en un pilar, ese
    aviso salta sin que el jugador haya hecho nada. Ahora solo se pega el muñeco
    al kart cuando la celda del kart esta libre: el kart nunca se recoloca solo,
    y el motor no tiene motivo para rescatar al muñeco. */
 var libreKart=true;
 /* 15 dic 2026 - medido: el minimapa se quedaba congelado en la parrilla
    porque aqui se miraba el bloque del SUELO (TY, que es el asfalto: solido)
    y entonces nunca se copiaba la posicion del kart al jugador. Se mira la
    celda de arriba, que es donde va el cuerpo. */
 try{libreKart=!solidoEn(apiMundo(),p.x,TY+1,p.z)}catch(e){libreKart=true}
 if(libreKart){W.me.x=p.x;W.me.y=TY+1;W.me.z=p.z;W.me.yaw=p.yaw;
 W.me.vx=0;W.me.vz=0;}
 /* El cielo, la luz, las estrellas y las nubes los lleva el motor. Antes se
    forzaba el dia mientras conducias, asi que al bajarte el mundo volvia a su
    hora y parecia que algo apagaba el cielo. Ahora el modulo no toca nada. */
 try{if(W.brk)W.brk.holding=false}catch(e){}
 audioMotor(p.v,p.turbo);
 animarKarts(dt);animarCajas(dt);camaraKart();
 // los aldeanos del motor no tienen nada que hacer en una carrera: se quedan quietos
 try{
  for(var b2=0;b2<W.bots.length;b2++){
   var bb=W.bots[b2];
   /* 15 dic 2026 - Sam: lo que no es del kart se QUITA del arbol, no se esconde.
      Los aldeanos del motor se eliminan de la escena en el mundo de kart. */
   if(!bb.__mk){
    bb.__mk=1;bb.obra=null;
    try{if(bb.g&&bb.g.parent)bb.g.parent.remove(bb.g)}catch(e){}
   }
   bb.job={type:'look',x:bb.x,z:bb.z,until:ahora+1e9};
   bb.preg=null;bb.wait=1e9;
  }
 }catch(e){}
 actualizarHud(ahora);
}

/* ============================== MEDICIONES ================================ */
function hashArr(a){
 var h=2166136261;
 for(var i=0;i<a.length;i+=1){h^=a[i];h=Math.imul(h,16777619)}
 return (h>>>0).toString(16);
}
function mundoTemporal(id){
 var world=new Uint8Array(SX*SY*SZ),heightMap=new Int16Array(SX*SZ);
 var idx=function(x,y,z){return (y*SZ+z)*SX+x};
 var ctx={world:world,heightMap:heightMap,idx:idx,SX:SX,SY:SY,SZ:SZ,SEA:10,Sb:function(){},wonders:[],structChests:[]};
 M.gen[id||'mario'](ctx);
 return {world:world,heightMap:heightMap,idx:idx,
  solido:function(x,y,z){if(x<0||y<0||z<0||x>=SX||y>=SY||z>=SZ)return true;
   var t=world[idx(x,y,z)];return t!==0&&t!==10&&t!==27&&t!==28&&t!==31},
  bloque:function(x,y,z){if(x<0||y<0||z<0||x>=SX||y>=SY||z>=SZ)return 0;return world[idx(x,y,z)]}};
}
function kartEnGrid(off,row){
 var N=PISTA.N,si=((N-9-row*4)%N+N)%N,p=PISTA.m[si];
 return {x:p.x+p.nx*off,z:p.z+p.nz*off,yaw:p.ang,v:0,turbo:0,off:off,skill:1,
  si:si,startSi:si,total:0,vuelta:0,choques:0,rueda:0};
}
function medirTodo(){
 var r={},t0=Date.now();
 var A=mundoTemporal(),B2=mundoTemporal();
 var d=0;
 for(var i=0;i<A.world.length;i++)if(A.world[i]!==B2.world[i])d++;
 r.determinismo={hash1:hashArr(A.world),hash2:hashArr(B2.world),
  hashAltura1:hashArr(A.heightMap),hashAltura2:hashArr(B2.heightMap),
  iguales:hashArr(A.world)===hashArr(B2.world)&&hashArr(A.heightMap)===hashArr(B2.heightMap),
  bloquesDistintos:d,ms:Date.now()-t0};
 var P=PISTA,sinAsfalto=0,bloqueadas=0,muestras=P.N;
 for(i=0;i<P.N;i++){
  var pm=P.m[i];
  var offs=[-2.5,-1.2,0,1.2,2.5];
  for(var o=0;o<offs.length;o++){
   var x=Math.floor(pm.x+pm.nx*offs[o]),z=Math.floor(pm.z+pm.nz*offs[o]);
   if(A.bloque(x,TY,z)!==ROAD)sinAsfalto++;
   if(A.solido(x,TY+1,z)||A.solido(x,TY+2,z))bloqueadas++;
  }
 }
 r.pista={muestras:muestras,largo:+P.largo.toFixed(1),puntosSinAsfalto:sinAsfalto,
  celdasBloqueadas:bloqueadas,ancho:RH*2};
 // el kart se mueve
 var k=kartEnGrid(0,3),x0=k.x,z0=k.z,vmax=0,choques0=0;
 for(var t=0;t<2.5;t+=1/60){
  pasoKart(k,1/60,{acel:1,izq:0,der:0,freno:0},A);
  if(k.v>vmax)vmax=k.v;
 }
 choques0=k.choques||0;
 r.kart={avance:+Math.hypot(k.x-x0,k.z-z0).toFixed(2),velMaxKmh:Math.round(vmax*3.1),
  velMaxBloques:+vmax.toFixed(2),choques:choques0,arranco:vmax>6};
 // una vuelta completa en piloto automático
 var kp=kartEnGrid(0,3),tiempo=0,vueltas=0;
 for(t=0;t<300;t+=1/60){
  pasoBot(kp,1/60,A);
  avanzar(kp,buscarCerca(kp.si,kp.x,kp.z,100));
  vueltas=vueltaDe(kp);tiempo=t;
  if(vueltas>=VUELTAS)break;
 }
 r.vuelta={vueltas:vueltas,tiempo:+tiempo.toFixed(2),tiempoVuelta:+(tiempo/VUELTAS).toFixed(2),
  completo:vueltas>=VUELTAS,choques:kp.choques||0};
 // los 3 rivales corren 3 vueltas
 var bots=[],b0=Date.now();
 for(i=1;i<=5;i++){
  var b=kartEnGrid(i%2?1.5:-1.5,i-1);
  b.skill=[0.90,0.95,1.0,0.92,0.97][i-1];b.off=[-1.5,1.5,0,0,0][i-1];
  var lf=0,lapT=0,laps=[],fuera=0,dmax=0,vT=0;
  for(t=0;t<300;t+=1/60){
   pasoBot(b,1/60,A);
   avanzar(b,buscarCerca(b.si,b.x,b.z,100));
   var pm=PISTA.m[b.si],dd=Math.hypot(pm.x-b.x,pm.z-b.z);
   if(dd>RH+KERB)fuera++;
   if(dd>dmax)dmax=dd;
   var vv=vueltaDe(b);
   if(vv>lf){laps.push(+(t-lapT).toFixed(2));lapT=t;lf=vv}
   vT=t;
   if(vv>=VUELTAS)break;
  }
  bots.push({skill:b.skill,vuelta:vueltaDe(b),tiempo:+vT.toFixed(2),vueltas:laps,
   fueraFrames:fuera,distMaxCentro:+dmax.toFixed(2),choques:b.choques||0});
 }
 bots.sort(function(a,b2){return a.tiempo-b2.tiempo});
 r.bots={cuenta:bots.length,terminan:bots.filter(function(x){return x.vuelta>=VUELTAS}).length,
  tiempos:bots.map(function(x){return x.tiempo}),
  distintos:bots.every(function(x,j){return j===0||x.tiempo!==bots[j-1].tiempo}),
  detalle:bots,ms:Date.now()-b0};
 // los 4 juntos: la posicion cambia de verdad
 var eq=[],cambios=0,lastPos=null,log=[];
 for(i=0;i<6;i++){
  var q=kartEnGrid(i===0?0:(i%2?1.5:-1.5),(i===0?4:i-1));
  q.skill=[1.0,0.90,0.95,1.0,0.92,0.97][i];q.off=[0,-1.5,1.5,0,0,0][i];
  q.nombre=['Tú','Luigi','Peach','Bowser','Yoshi','Wario'][i];q.bot=(i>0);
  eq.push(q);
 }
 for(t=0;t<300;t+=1/60){
  for(i=0;i<6;i++){pasoBot(eq[i],1/60,A);avanzar(eq[i],buscarCerca(eq[i].si,eq[i].x,eq[i].z,100))}
  if(Math.round(t*240)%60===0){
   var ord=ordenarCarrera(eq);
   for(i=0;i<ord.length;i++)ord[i].place=i+1;
   var pos=eq[0].place;
   if(lastPos!==null&&pos!==lastPos){cambios++;if(log.length<14)log.push(+t.toFixed(1)+'->'+pos)}
   lastPos=pos;
  }
  var fin=0;for(i=0;i<6;i++)if(vueltaDe(eq[i])>=VUELTAS)fin++;
  if(fin===6)break;
 }
 r.carrera={cambiosDePosicion:cambios,log:log,posFinal:lastPos,
  tiempos:eq.map(function(k){return {n:k.nombre,t:+(vueltaDe(k)>=VUELTAS?1:0)}}),
  todosTerminan:eq.every(function(k){return vueltaDe(k)>=VUELTAS})};
 // un rival con caparazon detras de otro: lo lanza
 var kartsAntes=karts;
 var del=kartEnGrid(0,0),kb=kartEnGrid(0,2);
 kb.bot=true;kb.item='caparazon';kb.skill=1;del.bot=false;del.nombre='Delante';kb.nombre='Rival';
 var shAntes=st.shellsBot||0;
 karts=[del,kb];
 for(t=0;t<0.6;t+=1/60)pasoBot(kb,1/60,A);
 karts=kartsAntes;
 var lanzados=(st.shellsBot||0)-shAntes;
 for(var zz=shells.length-1;zz>=0;zz--){try{escena.remove(shells[zz].g)}catch(e){}shells.splice(zz,1)}
 // y si lleva a alguien pegado detras, dispara hacia atras
 var kartsAntes2=karts;
 var kb2=kartEnGrid(0,0),pers=kartEnGrid(0,2);
 kb2.bot=true;kb2.item='caparazon';kb2.skill=1;pers.bot=true;
 pers.nombre='Perseguidor';kb2.nombre='Rival';
 var shA2=st.shellsBot||0;
 karts=[pers,kb2];
 for(t=0;t<0.6;t+=1/60)pasoBot(kb2,1/60,A);
 karts=kartsAntes2;
 var atras=(st.shellsBot||0)-shA2;
 var dirAtras=shells.length?shells[shells.length-1].dir:0;
 for(var zz2=shells.length-1;zz2>=0;zz2--){try{escena.remove(shells[zz2].g)}catch(e){}shells.splice(zz2,1)}
 r.objetos={caparazonesRival:lanzados,caparazonesAtras:atras,direccionAtras:dirAtras,
  itemTrasLanzar:kb.item,shellsActivos:shells.length};
 // champiñón: acelera de verdad
 var base=kartEnGrid(0,3),conTurbo=kartEnGrid(0,3);
 conTurbo.turbo=1.7;
 var vb=0,vt2=0,xb=base.x,zb=base.z,xt=conTurbo.x,zt=conTurbo.z;
 for(t=0;t<4;t+=1/60){
  pasoKart(base,1/60,{acel:1,izq:0,der:0,freno:0},A);
  pasoKart(conTurbo,1/60,{acel:1,izq:0,der:0,freno:0},A);
  if(base.v>vb)vb=base.v;
  if(conTurbo.v>vt2)vt2=conTurbo.v;
 }
 r.setas={velSin:+vb.toFixed(2),velCon:+vt2.toFixed(2),masKmh:Math.round((vt2-vb)*3.1),
  avanceSin:+Math.hypot(base.x-xb,base.z-zb).toFixed(2),
  avanceCon:+Math.hypot(conTurbo.x-xt,conTurbo.z-zt).toFixed(2)};
 // cáscara: frena al de adelante
 var ks=kartEnGrid(0,3),vAntes=0,vDespues=0;
 for(t=0;t<3;t+=1/60)pasoKart(ks,1/60,{acel:1,izq:0,der:0,freno:0},A);
 vAntes=ks.v;ks.slow=1.5;
 for(t=0;t<1.2;t+=1/60)pasoKart(ks,1/60,{acel:1,izq:0,der:0,freno:0},A);
 vDespues=ks.v;
 r.caparazon={velAntes:+vAntes.toFixed(2),velDespues:+vDespues.toFixed(2),frena:vDespues<vAntes*0.6};
 // controles: volante proporcional, arranque y frenada
 var kc=kartEnGrid(0,3);
 for(t=0;t<2.5;t+=1/60)pasoKart(kc,1/60,{acel:1,freno:0,giro:0},A);
 var vGiro=kc.v,y0=kc.yaw;
 for(t=0;t<0.3;t+=1/60)pasoKart(kc,1/60,{acel:1,freno:0,giro:1},A);
 var gTope=Math.abs(kc.yaw-y0)*180/Math.PI/0.3;
 var kc2=kartEnGrid(0,3);
 for(t=0;t<2.5;t+=1/60)pasoKart(kc2,1/60,{acel:1,freno:0,giro:0},A);
 var y1=kc2.yaw;
 for(t=0;t<0.3;t+=1/60)pasoKart(kc2,1/60,{acel:1,freno:0,giro:0.5},A);
 var gMedio=Math.abs(kc2.yaw-y1)*180/Math.PI/0.3;
 var ka=kartEnGrid(0,3),ta=0;
 while(ka.v<19.45&&ta<10){pasoKart(ka,1/60,{acel:1,freno:0,giro:0},A);ta+=1/60}
 var kf=kartEnGrid(0,3);
 for(t=0;t<3;t+=1/60)pasoKart(kf,1/60,{acel:1,freno:0,giro:0},A);
 var vf0=kf.v,tf=0;
 while(kf.v>0.05&&tf<10){pasoKart(kf,1/60,{acel:0,freno:1,giro:0},A);tf+=1/60}
 r.controles={velGiro:+vGiro.toFixed(2),gradosPorSegTope:+gTope.toFixed(1),gradosPorSegMedio:+gMedio.toFixed(1),
  proporcion:+(gMedio/(gTope||1)).toFixed(2),arranque0aMax:+ta.toFixed(2),
  frenada:{desde:+vf0.toFixed(2),tiempo:+tf.toFixed(2)}};
 // segunda pista: existe y es distinta
 var pista1=PISTA;
 var W2=mundoTemporal('mario2');
 var p2=PISTA;
 var b2=kartEnGrid(0,0),f2=0,d2=0,laps2=[],lf2=0,lapT2=0,tt2=0;
 for(t=0;t<300;t+=1/60){
  pasoBot(b2,1/60,W2);
  avanzar(b2,buscarCerca(b2.si,b2.x,b2.z,100));
  var pm3=PISTA.m[b2.si],dd3=Math.hypot(pm3.x-b2.x,pm3.z-b2.z);
  if(dd3>RH+KERB)f2++;
  if(dd3>d2)d2=dd3;
  var vv3=vueltaDe(b2);
  if(vv3>lf2){laps2.push(+(t-lapT2).toFixed(2));lapT2=t;lf2=vv3}
  tt2=t;
  if(vv3>=VUELTAS)break;
 }
 r.pista2={muestras:p2.N,largo:+p2.largo.toFixed(1),
  distinta:(p2.N!==835||Math.abs(p2.largo-667.8)>1),
  vueltaCompleta:vueltaDe(b2)>=VUELTAS,tiempo:+tt2.toFixed(2),vueltas:laps2,
  fueraFrames:f2,distMaxCentro:+d2.toFixed(2),choques:b2.choques||0};
 PISTA=pista1;
 r.totalMs=Date.now()-t0;
 return r;
}

/* --------------------------- arranque del módulo --------------------------- */
function enganchar(){
 if(win.__mkHook)return;win.__mkHook=1;
 if(!escena)return;
 var orig=escena.updateMatrixWorld;
 escena.updateMatrixWorld=function(){
  try{
   var ahora=performance.now();
   var dt=ultimoT?Math.min(0.06,(ahora-ultimoT)/1000):0.016;
   if(dt>0.0005){ultimoT=ahora;paso(dt)}
  }catch(e){if(!win.__mkErr){win.__mkErr=1;try{console.warn('[mario]',e)}catch(_){}}}
  return orig.apply(this,arguments);
 };
}
function ajustarEtiquetas(){
 try{
  var ws=document.getElementById('wsel');if(!ws)return;
  var bs=ws.getElementsByTagName('button');
  for(var i=0;i<bs.length;i++){
   var b=bs[i];if(!b.id||b.id.indexOf('w_')!==0)continue;
   var cap=null,ds=b.getElementsByTagName('div');
   for(c=0;c<ds.length;c++){if(/bottom:\s*0/.test(ds[c].style.cssText||'')){cap=ds[c];break}}
   if(!cap||cap.__mkAjustado)continue;
   cap.__mkAjustado=1;
   var tn=null;
   for(c=cap.firstChild;c;c=c.nextSibling){if(c.nodeType===3&&c.nodeValue&&c.nodeValue.replace(/\s/g,'')){tn=c;break}}
   if(!tn)continue;
   // el nombre del mundo como mucho en dos lineas, con puntos suspensivos si no cabe
   var sp=document.createElement('span');
   sp.style.cssText='display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden';
   cap.replaceChild(sp,tn);sp.appendChild(tn);
  }
 }catch(e){}
}
function vigilarMenu(){
 if(win.__mkMenuVig)return;
 var ws=document.getElementById('wsel');if(!ws)return;
 win.__mkMenuVig=1;
 try{new MutationObserver(function(){ajustarEtiquetas()}).observe(ws,{childList:true})}catch(e){}
 ajustarEtiquetas();
}
/* 15 dic 2026 - Sam eligio B: los jugadores reales corren la carrera. El motor
   ya comparte presencia por MQTT en el canal del mundo: <canal>/p/<id> cada
   150 ms con {dv, n (nombre), h (color), x, y, z, r, hp}. Aqui se abre un
   cliente propio SOLO LECTURA sobre ese mismo canal para saber quien mas esta
   en la pista: los mensajes con dv:"bot" o de temas /p/botN se descartan porque
   esos son los diez simulados, no personas. No publica nada todavia. */
var redCli=null,redRemotos={},redVistos=0;
function canalRed(){
 try{
  var w=win.__w,O=(w&&w.WORLD)||'';
  return 'mundocubos-sam675805-v3'+(O==='principal'?'':(O?'-'+O:''));
 }catch(e){return 'mundocubos-sam675805-v3'}
}
function conectarRed(){
 if(redCli||typeof win.mqtt==='undefined')return;
 try{
  var cid='mkk_'+Math.random().toString(36).slice(2,9);
  redCli=win.mqtt.connect('wss://broker.hivemq.com:8884/mqtt',{clientId:cid,clean:true,connectTimeout:8000,reconnectPeriod:4000});
  redCli.on('connect',function(){try{redCli.subscribe(canalRed()+'/p/+',{qos:0});redCli.subscribe(canalRed()+'/mkc/+',{qos:0});redCli.subscribe(canalRed()+'/mkT',{qos:0});redCli.subscribe(canalRed()+'/mkH',{qos:0})}catch(e){}});
  redCli.on('message',function(t,p){
   try{
    if(!MK_RED_CARRERA&&(t.indexOf('/mkT')>0||t.indexOf('/mkH')>0||t.indexOf('/mkc/')>0))return;
    if(t.indexOf('/mkT')>0){
     try{
      var jt=JSON.parse(String(p));
      if(jt&&jt.tabla&&jt.host){
       /* no se cambia de host mientras el actual siga publicando: un recien
          llegado que se crea host no puede quitarle la carrera a nadie. */
       if(mkHostId&&mkHostId!==jt.host&&mkHostVivo())return;
       mkTablaHost=jt.tabla;mkTablaTs=performance.now();mkHostId=jt.host;
       if(jt.ganador)mkGanador=jt.ganador;
       /* el que llega tarde entra en la vuelta en la que va la carrera, sin reiniciarla */
       if(!mkEntrado&&!mkSoyHost()&&karts&&karts[0]){
        mkEntrado=1;
        for(var q2=0;q2<jt.tabla.length;q2++){
         var f=jt.tabla[q2];
         if(f&&f.id===jt.host&&(f.v|0)>(karts[0].vuelta|0)){karts[0].vuelta=f.v|0;break}
        }
       }
      }
     }catch(e){}
     return;
    }
    if(t.indexOf('/mkH')>0){
     try{var jh=JSON.parse(String(p));if(jh&&jh.id&&(!mkHostId||!mkHostVivo()||jh.id===mkHostId)){mkHostId=jh.id;mkHostTs=performance.now()}}catch(e){}
     return;
    }
    if(t.indexOf('/mkc/')>0){mkRecibirCarrera(t,p);return}
    var i=t.lastIndexOf('/p/');if(i<0)return;
    var pid=t.slice(i+3);
    if(!pid||pid.indexOf('bot')===0)return;
    var s=String(p);if(!s)return;
    var j=JSON.parse(s);if(!j||j.dv==='bot')return;
    redVistos++;
    redRemotos[pid]={id:pid,nombre:j.n||'Jugador',hue:(j.h|0),x:+j.x||0,y:+j.y||0,z:+j.z||0,ts:performance.now()};
   }catch(e){}
  });
 }catch(e){redCli=null}
}
/* 15 dic 2026 - Sam eligio B: estado de carrera compartido. Cada telefono publica
   su vuelta, su puesto y si cruzo la meta en <canal>/mkc/<id> cada 200 ms, y
   todos leen lo mismo: la clasificacion se arma con lo que manda cada uno y el
   ganador es el primer mensaje de meta que llega (por reloj de cada telefono,
   desempatando por nombre si llegan en el mismo segundo). */
/* 15 dic 2026 - El estado de carrera compartido queda APAGADO hasta que Sam
   decida el modelo de partidas (servidor, anfitrion o sala). Con esto en false no
   publica ni lee nada de carrera; el resto del kart funciona igual. */
var MK_RED_CARRERA=false;
var mkCarrera={},mkCarPub=0,mkGanador=null,mkGanAvisado='';
/* 15 dic 2026 - Sam eligio B, y el reparto lo aprobo main: UN telefono manda.
   El host corre la carrera y publica la tabla entera en <canal>/mkT; los demas
   solo pintan su kart y muestran esa tabla. Si el host deja de publicar 3,2 s,
   el siguiente por id (orden alfabetico de ids reales) toma el mando: todos
   calculan lo mismo sin hablarlo, asi que no hay dos hosts a la vez. */
var mkTablaHost=null,mkTablaTs=0,mkHostId='';
/* 15 dic 2026 - Sam: el juego es abierto, cualquiera entra a competir, pero nadie
   puede quedarse con la carrera. El host es el telefono que ARRANCO la carrera y
   sigue siendolo mientras este; no se elige por id. El mando solo cambia si el
   host desaparece de verdad (sin tabla durante 3,2 s), y entonces lo toma un
   jugador que YA estaba (mas de 6 s en el mundo), nunca uno que acaba de entrar. */
var mkDesde=performance.now(),mkHostTs=0,mkEntrado=0;
function mkSoyHost(){
 try{var w=win.__w;return !!(mkHostId&&w&&w.me&&mkHostId===w.me.id)}catch(e){return false}
}
function mkHostVivo(){
 return !!(mkHostId&&mkTablaHost&&(performance.now()-mkTablaTs<3200));
}
function mkReclamarHost(){
 try{
  if(!redCli||!redCli.connected)return false;
  var w=win.__w,me=w&&w.me;if(!me||!me.id)return false;
  mkHostId=me.id;mkHostTs=performance.now();
  redCli.publish(canalRed()+'/mkH',JSON.stringify({id:me.id,n:me.name,ts:Date.now()}),{qos:0,retain:true});
  return true;
 }catch(e){return false}
}
function mkTablaPropia(){
 var w=win.__w,me=w&&w.me,out=[];
 try{
  for(var i=0;i<karts.length;i++){
   var k=karts[i];
   out.push({id:i===0?((me&&me.id)||'yo'):('bot:'+k.nombre),n:k.nombre,v:k.vuelta||0,p:k.place||i+1,fin:k.fin?1:0,mejor:+(k.bestLap||0)});
  }
  for(var id in mkCarrera){
   var r=mkCarrera[id];
   if(r.fin===undefined)continue;
   var ya=false;
   for(var q=0;q<out.length;q++)if(out[q].id===id){ya=true;break}
   if(!ya)out.push({id:id,n:r.n,v:r.v,fin:r.fin,mejor:r.mejor,p:0});
  }
  out.sort(function(a,b){if(b.fin!==a.fin)return b.fin-a.fin;if(b.v!==a.v)return b.v-a.v;return a.p-b.p});
  for(var j=0;j<out.length;j++)out[j].p=j+1;
 }catch(e){}
 return out;
}
function mkRecibirCarrera(t,p){
 try{
  var id=t.slice(t.lastIndexOf('/')+1);if(!id)return;
  var j=JSON.parse(String(p));if(!j)return;
  mkCarrera[id]={id:id,n:j.n||'Jugador',v:j.v|0,pos:j.p|0,fin:j.fin|0,mejor:+j.mejor||0,ms:+j.ms||0,ts:performance.now()};
  if(j.fin){
   if(!mkGanador||j.ms<mkGanador.ms||(j.ms===mkGanador.ms&&String(j.n)<String(mkGanador.n)))mkGanador={n:j.n||'Jugador',ms:j.ms||0,id:id};
  }
 }catch(e){}
}
function mkClasificacion(){
 var ahora=performance.now(),out=[];
 for(var k in mkCarrera){var r=mkCarrera[k];if(ahora-r.ts<7000)out.push(r);else delete mkCarrera[k]}
 out.sort(function(a,b){if(b.fin!==a.fin)return b.fin-a.fin;if(b.v!==a.v)return b.v-a.v;return a.pos-b.pos});
 return out;
}
function publicarCarrera(){
 try{
  if(!MK_RED_CARRERA)return;
  if(!redCli||!redCli.connected)return;
  var ahora=performance.now();
  if(ahora-mkCarPub<200)return;mkCarPub=ahora;
  var w=win.__w,me=w&&w.me,p=karts&&karts[0];
  if(!me||!p)return;
  var pay={n:me.name,v:p.vuelta||0,p:p.place||0,fin:p.fin?1:0,mejor:+(p.bestLap||0),ms:Date.now()};
  redCli.publish(canalRed()+'/mkc/'+me.id,JSON.stringify(pay),{qos:0});
  if(!mkHostVivo()&&!mkSoyHost()&&(ahora-mkDesde>6000))mkReclamarHost();
  if(mkSoyHost()){
   var tab=mkTablaPropia();
   redCli.publish(canalRed()+'/mkT',JSON.stringify({host:me.id,ms:Date.now(),tabla:tab,ganador:mkGanador}),{qos:0});
  }
  if(mkGanador&&mkGanAvisado!==mkGanador.n){
   mkGanAvisado=mkGanador.n;
   try{if(typeof grande==='function')grande('Gana '+mkGanador.n,2600)}catch(e){}
  }
 }catch(e){}
}
function redRemotosVivos(){
 var ahora=performance.now(),out=[];
 for(var k in redRemotos){var r=redRemotos[k];if(ahora-r.ts<6500)out.push(r);else delete redRemotos[k]}
 return out;
}
win.__mkLimpiar=function(){return limpiarBloquesMundo()};
/* MEDICION de la parrilla (15 dic 2026). Para cada kart devuelve: posicion, el
   angulo con el que mira, el angulo de la pista en su muestra y la distancia al
   primer bloque solido en la direccion en la que mira. Sirve para separar un
   problema de orientacion de uno de bloques. */
win.__mkParrilla=function(){
 var out=[];
 try{
  if(!PISTA||!PISTA.m||!W)return out;
  for(var i=0;i<karts.length;i++){
   var k=karts[i],N=PISTA.N,si=((k.si%N)+N)%N,p=PISTA.m[si],pn=PISTA.m[(si+1)%N];
   var angP=Math.atan2(-(pn.x-p.x),-(pn.z-p.z));
   var fx=-Math.sin(k.yaw),fz=-Math.cos(k.yaw),primero=null,tipo=0;
   for(var d=1;d<=120&&primero===null;d++){
    var x=Math.floor(k.x+fx*d),z=Math.floor(k.z+fz*d);
    for(var y=TY+1;y<=TY+3;y++){var t=W.get(x,y,z);if(t){primero=d;tipo=t;break}}
   }
   out.push({i:i,si:si,x:+k.x.toFixed(2),z:+k.z.toFixed(2),
    yaw:+k.yaw.toFixed(3),angPista:+angP.toFixed(3),
    dif:+angNorm(k.yaw-angP).toFixed(3),primero:primero,tipo:tipo});
  }
 }catch(e){}
 return out;
};
/* pone el kart del jugador en la posicion i de la parrilla (0 = primera fila) */
win.__mkAlSlot=function(i){
 try{
  var N=PISTA.N,row,off;
  if(i===0){row=0;off=0}else{var qq=i-1;row=1+Math.floor(qq/2);off=(qq%2?2.2:-2.2)}
  var si=((N-9-row*6)%N+N)%N,p=PISTA.m[si],ps=PISTA.m[(si+1)%N],k=karts[0];
  k.x=p.x+p.nx*off;k.z=p.z+p.nz*off;k.si=si;k.startSi=si;k.total=0;
  k.yaw=Math.atan2(-(ps.x-p.x),-(ps.z-p.z));
  return {i:i,si:si,x:+k.x.toFixed(2),z:+k.z.toFixed(2)};
 }catch(e){return {error:String(e)}}
};
win.__mkRed={canal:canalRed,remotos:redRemotosVivos,vistos:function(){return redVistos},cli:function(){return !!redCli},carrera:function(){var w=win.__w;return {ganador:mkGanador,host:mkHostId,hostVivo:mkHostVivo(),soyHost:mkSoyHost(),entrado:mkEntrado,tablaHost:mkTablaHost,tabla:mkClasificacion(),yo:(w&&w.me&&w.me.name)||'',conectado:!!(redCli&&redCli.connected)}},karts:function(){var o=[];for(var k in kartsRed)o.push({id:k,n:kartsRed[k].nombre,x:+kartsRed[k].g.position.x.toFixed(1),z:+kartsRed[k].g.position.z.toFixed(1)});return o}};
function arrancar(){
 if(!win.__w||!win.THREE)return false;
 W=win.__w;
 if(!esMario(W.WORLD))return true;
 try{conectarRed()}catch(e){}
 /* 15 dic 2026 - Sam: «en el mundo de kart la pista no puede usar la rejilla
    destructible del mundo principal» y el agujero de la captura era la
    destruccion de bloques del mundo principal activa sobre el asfalto. Se apaga
    con la llave que ya trae el motor (NOBREAK): puedeRomper() devuelve false y
    ningun toque, ni el pad, ni un bot, ni el estado que venga del mundo
    principal puede abrir un hueco en la pista. La pista arranca entera. */
 try{ if(!W.NOBREAK){ W.setNoBreak(true); var tp0=document.getElementById('tip'); if(tp0){tp0.style.opacity=0;tp0.textContent=''} } }catch(e){}
 try{ if(W.brk)W.brk.holding=false }catch(e){}
 /* 15 dic 2026 - medido: la banca tardaba 4,1 s en cargar y la cuenta atras son
    3 s, asi que la salida se quedaba sin frase. Se carga al entrar al mundo,
    antes de la parrilla. */
 try{cargarComentarista()}catch(e){}
 try{
  /* DESACTIVADO en esta entrega (main, 15 dic): el borrado de bloques todavia
     no llega a pantalla porque el array que se edita no es el que dibuja el
     motor. Se deja la funcion, sin llamarla, para la siguiente entrega. */
  if(false){limpiarBloquesMundo()}
 }catch(e){}
 /* La lista del mundo principal se toma aqui, antes de que este archivo construya
    la pista: asi la pista y sus bordes quedan de nuestro lado y la limpieza solo
    apaga lo que ya estaba (arboles, casas, muro, hierba base). */
 try{
  var esc0=(W.camera&&W.camera.parent)||null;
  win.__mkPrevios=esc0?esc0.children.slice():[];
 }catch(e){win.__mkPrevios=[]}
 try{vigilarMenu()}catch(e){}
 if(!PISTA)return true;
 try{
  crearEscenaMario();
  instalarTeclado();
  enganchar();
  win.__mkListo=1;
 }catch(e){try{console.warn('[mario] arranque',e)}catch(_){}}
 return true;
}
/* --------------- barra de la mano: objeto propio del kart ------------------ */
/* En Mario Kart no hay pico, hacha ni pala: la barra lleva el objeto del kart,
   el volante, con su icono. Con el volante en la mano, un toque en el mundo te
   sube al kart; es la misma accion que el boton "Subir al kart", no una nueva.
   Contrato con el nucleo (window.MUNDOS.barra):
     MUNDOS.barra[mundo]      = [idVolante]
     MUNDOS.barraIconos[mundo]= {id: dataURL PNG 32x32} */
var ID_VOLANTE=92;
var ICONO_VOLANTE='';
function pintarIcono(fn){
 try{var c=document.createElement('canvas');c.width=c.height=32;var g=c.getContext('2d');fn(g);return c.toDataURL('image/png')}catch(e){return ''}
}
ICONO_VOLANTE=pintarIcono(function(g){
 g.clearRect(0,0,32,32);
 g.strokeStyle='#2b2b2b';g.lineWidth=6;g.beginPath();g.arc(16,16,11,0,6.2832);g.stroke();
 g.strokeStyle='#f2f2f2';g.lineWidth=3;g.beginPath();g.arc(16,16,11,0,6.2832);g.stroke();
 g.fillStyle='#d42a2a';g.beginPath();g.arc(16,16,4.8,0,6.2832);g.fill();
 g.strokeStyle='#2b2b2b';g.lineWidth=3;
 g.beginPath();g.moveTo(6.5,13.5);g.lineTo(25.5,13.5);g.stroke();
 g.beginPath();g.moveTo(16,17);g.lineTo(16,26.5);g.stroke();
});
function registrarTiposMario(){
 var T=null;
 try{if(typeof TYPES!=='undefined'&&TYPES)T=TYPES}catch(e){}
 if(!T){try{T=window.__w&&window.__w.TYPES}catch(e){}}
 if(!T)return false;
 if(T[ID_VOLANTE])return true;
 T[ID_VOLANTE]={n:'Volante',hard:0,snd:'dirt',tiles:[0,0,0,0,0,0],icon:0,
  icono:ICONO_VOLANTE,avg:[.85,.25,.25],sinBarra:true,noBloque:true,barra:true,
  tool:'volante'};
 try{T.length=Math.max(T.length,ID_VOLANTE+1)}catch(e){}
 return true;
}
M.barra=M.barra||{};M.barraIconos=M.barraIconos||{};
M.barraIconos.mario={};M.barraIconos.mario[ID_VOLANTE]=ICONO_VOLANTE;
M.barraIconos.mario2={};M.barraIconos.mario2[ID_VOLANTE]=ICONO_VOLANTE;
(function esperarTipos(n){
 if(registrarTiposMario()){
  try{M.barra.mario=[ID_VOLANTE];M.barra.mario2=[ID_VOLANTE]}catch(e){}
  refrescarBarra();
  setTimeout(refrescarBarra,400);setTimeout(refrescarBarra,1500);setTimeout(refrescarBarra,3500);
  return;
 }
 if(n>600)return;
 setTimeout(function(){esperarTipos(n+1)},5);
})(0);
function refrescarBarra(){
 try{if(win.__aplicarBarra)win.__aplicarBarra()}catch(e){}
 try{var w=window.__w;if(w&&w.refreshBar)w.refreshBar()}catch(e){}
}
function conVolante(){
 try{var w=window.__w;if(!w||!w.me||!esMario(w.WORLD))return false;return w.me.hot[w.me.slot]===ID_VOLANTE}catch(e){return false}
}
function usarVolante(){
 if(estado==='kart'){grande('Para bajarte toca "Bajarte"',1200);return}
 montar();
}
function engancharBarra(){
 var cv=document.getElementById('gl')||document.querySelector('canvas');
 if(!cv||cv.__mkBarra)return;
 cv.__mkBarra=true;
 cv.addEventListener('pointerdown',function(e){
  try{
   if(!W||!esMario(W.WORLD))return;
   if(conVolante()){e.preventDefault();e.stopPropagation();usarVolante()}
  }catch(_){}
 },true);
}
setTimeout(engancharBarra,1200);setTimeout(engancharBarra,4000);
/* El motor dibuja el objeto de la mano como un bloque de color pegado a la
   camara (0,2 x 0,2 x 0,2 a 0,55 delante): con el volante en la mano tapaba
   media pista. Mientras lo llevas se encoge a cero; al cambiar de objeto vuelve.
   Solo presentacion, no toca nada del kart. */
function manoFuera(){
 try{
  var w=window.__w,cam=w&&w.camera;
  if(!cam||!cam.children)return;
  var enMano=conVolante();
  for(var i=0;i<cam.children.length;i++){
   var c=cam.children[i];
   if(!c||!c.isMesh||!c.geometry||!c.geometry.parameters)continue;
   if(c.geometry.parameters.width!==0.2)continue;
   if(enMano){c.scale.set(0.0001,0.0001,0.0001);c.visible=false}
   else if(c.scale.x<0.01){c.scale.set(1,1,1);c.visible=true}
  }
 }catch(e){}
}
/* El boton Drones (drones.js) vive abajo a la izquierda y quedaba tapado:
   en el mundo de Mario sube arriba a la izquierda. */
(function estiloDrones(){
 try{
  var st=document.createElement('style');st.id='mkEstilo';
  st.textContent='html.mkMundo body.mk-conduciendo .mcdr-btn{left:8px;top:calc(max(8px,env(safe-area-inset-top)) + 8px);bottom:auto;z-index:40!important}'+
  '@media (max-width:520px){html.mkMundo body:not(.mk-conduciendo) .mcdr-btn{bottom:calc(max(8px,env(safe-area-inset-bottom)) + 54px)!important}}';
  (document.head||document.documentElement).appendChild(st);
 }catch(e){}
})();
function marcaMundoMario(){
 try{var w=window.__w;var m=!!(w&&w.WORLD&&esMario(w.WORLD));
  document.documentElement.classList.toggle('mkMundo',m)}catch(e){}
}
/* 15 dic 2026 - Sam: se entra A PIE, con su personaje, sobre la carretera, y se
   camina con el pad. Al montarse empieza la carrera. No hay cuenta atras antes.
   El punto de aparicion NO se toca desde aqui: lo pone el motor con
   MUNDOS.spawn[mundo], que este modulo ya deja en un punto de la pista (ver
   generarPista). Antes lo movia a mano y eso dejaba al muñeco desincronizado de
   la posicion del jugador: la camara acababa DENTRO de su cabeza (pantalla negra
   con la oreja y el ojo del personaje). Sin teletransporte, el motor coloca
   jugador y muñeco en el mismo sitio. */
/* 15 dic 2026 - a pie la camara del motor arranca en 1RA (dentro de la cabeza
   del personaje: pantalla negra con la oreja). Se pone la misma tercera persona
   que usan los demas mundos para caminar, UNA vez, sin mover al jugador. */
var camaraPuesta=0;
/* 15 dic 2026 - Sam, ultima palabra: «ya no le ponga a su personaje caminando y
   esas cosas, nada mas que empiece el juego y que tenga el personaje dentro del
   carro». El mundo de kart arranca MONTADO: en cuanto el lobby se cierra y la
   pista y el jugador existen, se sube al kart una sola vez. La marca
   arranqueHecho impide que se vuelva a montar solo despues de bajarse con
   "Bajarte". */
var arranqueHecho=0,arranqueEspera=0;
function arranqueMontado(){
 try{
  if(arranqueHecho||estado==='kart')return;
  if(document.body.classList.contains('lb-on'))return;
  var lb=document.getElementById('lb');if(lb&&getComputedStyle(lb).display!=='none')return;
  if(!W||!PISTA||!W.me)return;
  var ahora=performance.now();
  if(!arranqueEspera){arranqueEspera=ahora;return}
  if(ahora-arranqueEspera<900)return;
  montar();
 }catch(e){}
}
function entradaCamara(){
 try{
  if(camaraPuesta)return;
  var w=window.__w;
  if(!w||!w.me||estado==='kart')return;
  if(document.body.classList.contains('lb-on'))return;
  var lb=document.getElementById('lb');if(lb&&getComputedStyle(lb).display!=='none')return;
  camaraPuesta=1;
  w.setCamView(1);
  var tp=document.getElementById('tip');if(tp){tp.style.opacity=0;tp.textContent=''}
 }catch(e){}
}
(function cuidadoPresentacion(){
 inyectarCss();manoFuera();marcaMundoMario();
 setTimeout(function(){manoFuera();marcaMundoMario()},600);
 setTimeout(function(){manoFuera();marcaMundoMario()},2200);
 vigilarHudPrincipal();
 setInterval(function(){manoFuera();marcaMundoMario();arranqueMontado();if(document.body.classList.contains('mk-conduciendo')){quitarHudPrincipal();quitarAvatarDelArbol()}},300);
})();

/* ---------------------- API para el dron del motor ------------------------ */
/* El dron de drones.js lee este global. Todo es de solo lectura: son datos que
   el modulo ya calcula. Si algo no esta listo (pista sin construir, carrera sin
   empezar) devuelve null o arreglo vacio y el dron se calla. */
function dronJugador(){
 try{
  if(estado==='kart'&&karts[0]){var k=karts[0];return {x:k.x,y:TY+1,z:k.z,yaw:k.yaw}}
  var w=window.__w;
  if(w&&w.me)return {x:w.me.x,y:w.me.y,z:w.me.z,yaw:w.me.yaw||0};
 }catch(e){}
 return null;
}
function dronFase(){
 try{
  if(estado!=='kart')return 'suelo';
  if(st.fase==='fin')return 'fin';
  if(st.fase==='corre')return 'carrera';
  return 'cuenta';
 }catch(e){return 'suelo'}
}
function dronEnemigos(){
 var out=[];
 try{
  for(var i=1;i<karts.length;i++){
   var k=karts[i];
   out.push({x:k.x,y:TY+1,z:k.z,hp:1,vivo:!k.fin,nombre:k.nombre});
  }
 }catch(e){}
 return out;
}
function dronObjetivos(){
 var out=[];
 try{
  if(!PISTA||!karts[0])return out;
  var N=PISTA.N,p=karts[0];
  var si=((Math.floor(p.si||0)+4)%N+N)%N,pm=PISTA.m[si];
  var sm=PISTA.m[((Math.floor(p.startSi||0))%N+N)%N];
  if(pm)out.push({x:pm.x,y:TY,z:pm.z,nombre:'Siguiente punto'});
  if(sm)out.push({x:sm.x,y:TY,z:sm.z,nombre:'Meta'});
 }catch(e){}
 return out;
}
function dronMision(){
 var aviso='Circuito de Mario Kart',destino=null,hechos=0,total=0,fin=false;
 try{
  if(estado==='kart'&&karts[0]){
   var p=karts[0];
   total=VUELTAS;hechos=Math.min(VUELTAS,p.vuelta||0);
   fin=!!p.fin||st.fase==='fin';
   aviso=fin?'Carrera terminada':('Vuelta '+Math.min(VUELTAS,hechos+1)+' de '+VUELTAS);
   var o=dronObjetivos();
   if(o.length)destino={x:o[0].x,z:o[0].z,nombre:o[0].nombre};
  }else if(PISTA){
   var yo=dronJugador(),mejor=null,bd=1e9,i,m,d;
   if(yo)for(i=0;i<PISTA.N;i+=1){m=PISTA.m[i];d=Math.hypot(m.x-yo.x,m.z-yo.z);if(d<bd){bd=d;mejor=m}}
   if(!mejor&&karts[0])mejor=PISTA.m[((Math.floor(karts[0].startSi||0))%PISTA.N+PISTA.N)%PISTA.N];
   if(mejor)destino={x:mejor.x,z:mejor.z,nombre:bd>28?'Circuito':'A la pista'};
  }
 }catch(e){}
 return {aviso:aviso,destino:destino,hechos:hechos,total:total,fin:fin};
}
function dronPeligros(){
 var out=[];
 try{
  var yo=dronJugador();
  for(var i=0;i<shells.length;i++){
   var s=shells[i];
   if(!s||s.x===undefined||s.z===undefined)continue;
   var d=yo?Math.hypot(s.x-yo.x,s.z-yo.z):0;
   var mio=!!(karts[0]&&s.dueño===karts[0]);
   out.push({tipo:'caparazon',x:s.x,z:s.z,dist:+d.toFixed(1),hp:1,meAtaca:!mio});
  }
 }catch(e){}
 return out;
}
win.MUNDO_DRON={mision:dronMision,peligros:dronPeligros,enemigos:dronEnemigos,
 objetivos:dronObjetivos,fase:dronFase,jugador:dronJugador};

/* 15 dic 2026 - Sam/multijugador: el motor tiene que poder aceptar un kart de
   fuera (otro jugador real). Se crea con kartDeFuera y su cliente manda
   posicion y giro cada cuadro; entra en la clasificacion como uno mas y el
   piloto automatico no lo conduce. Sin choques entre karts (no existen hoy). */
function kartDeFuera(cfg){
 try{
  cfg=cfg||{};
  if(!escena||!PISTA)return null;
  var col=cfg.color||0x33aaff;
  var k={nombre:cfg.nombre||'Jugador',bot:false,fuera:true,off:0,skill:1,
   color:col,x:0,z:0,yaw:0,v:0,y:0,vy:0,enAire:0,turbo:0,si:0,startSi:0,total:0,
   vuelta:0,lapT:0,mejor:0,choques:0,lapTimes:[],bestLap:0,item:null,slow:0,
   spin:0,fin:0,place:karts.length+1,flamas:null,g:crearKart(col,0x111111)};
  k.g.__mk=1;escena.add(k.g);
  if(cfg.nombre&&String(cfg.nombre).trim()&&cfg.nombre!=='Jugador'){var et=etiquetaRed(cfg.nombre);if(et){et.position.set(0,2.15,0);k.g.add(et)}}
  karts.push(k);
  return {
   poner:function(x,z,yaw){
    k.x=x;k.z=z;
    if(yaw!==undefined)k.yaw=yaw;
    k.g.position.set(x,TY+1,z);
    if(yaw!==undefined)k.g.rotation.y=yaw;
    return k;
   },
   quitar:function(){
    try{escena.remove(k.g)}catch(e){}
    var i=karts.indexOf(k);if(i>0)karts.splice(i,1);
    return true;
   },
   kart:function(){return k}
  };
 }catch(e){return null}
}
/* gancho de prueba, solo lectura: el trazado y los tipos de bloque del asfalto,
   para poder medir la continuidad de la cinta desde fuera sin tocar nada. */
win.__mkPista=function(){try{return {N:PISTA?PISTA.N:0,ROAD:ROAD,K1:K1,K2:K2,TY:TY,WALL:WALL,RH:RH,
 m:(PISTA&&PISTA.m)?PISTA.m.map(function(p){return{x:p.x,z:p.z,ang:p.ang,nx:p.nx,nz:p.nz}}):[]}}catch(e){return null}};
win.MARIO={version:'2.6f',kartDeFuera:kartDeFuera,montar:montar,bajar:bajar,medir:medirTodo,correr:reiniciar,
 usar:usarItem,orden:function(){return posiciones().map(function(k){return {n:k.nombre,pos:k.place,fin:k.fin,best:k.bestLap,vuelta:k.vuelta}})},
 luces:function(){return luces.map(function(m){return m.material.color.getHex()})},
 item:function(){return karts[0]?karts[0].item:null},
 _k:function(i){return karts[i]||null},
 shells:function(){return shells.length},
 auto:function(v){autoJugador=!!v;return autoJugador},
 simular:function(n,dtv){var d=dtv||1/60;for(var i=0;i<n;i++)paso(d);ultimoT=0;return st.fase},
 get estado(){return estado},
 get fase(){return st.fase},
 karts:function(){return karts.map(function(k){return {n:k.nombre,bot:!!k.bot,x:+k.x.toFixed(2),z:+k.z.toFixed(2),v:+k.v.toFixed(2),vuelta:vueltaDe(k)}})},
 pista:function(){return PISTA?{muestras:PISTA.N,largo:+PISTA.largo.toFixed(1)}:null},
 control:function(g){if(g!==undefined){inp.giro=Math.max(-1,Math.min(1,g))}return {giro:inp.giro,acel:inp.acel,freno:inp.freno,izq:inp.izq,der:inp.der,lat:inp.lat,dtMs:st.dtMs||0}},
 objetos:function(){return {shellsBot:st.shellsBot||0,shells:shells.length}},
 audio:function(){return ac?{estado:ac.state,osc:+oscM.frequency.value,gan:+ganM.gain.value}:null}};

// miniatura del menú (la usa pintarCola de index.html)
(function(){
 try{
  if(typeof document==='undefined')return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var sky=g.createLinearGradient(0,0,0,150);
  sky.addColorStop(0,'#2f8fe0');sky.addColorStop(.6,'#c6e9ff');sky.addColorStop(1,'#d6eeff');
  g.fillStyle=sky;g.fillRect(0,0,320,150);
  g.fillStyle='#ffffffd9';
  for(var i=0;i<3;i++){g.beginPath();g.ellipse(58+i*102,20+(i%2)*7,21,7,0,0,6.3);g.fill()}
  // colinas
  g.fillStyle='#4aa64a';g.beginPath();g.moveTo(0,74);g.quadraticCurveTo(70,54,140,72);g.quadraticCurveTo(212,56,320,70);g.lineTo(320,150);g.lineTo(0,150);g.closePath();g.fill();
  g.fillStyle='#3d8f3d';g.beginPath();g.moveTo(0,96);g.quadraticCurveTo(96,82,204,96);g.quadraticCurveTo(268,104,320,92);g.lineTo(320,150);g.lineTo(0,150);g.closePath();g.fill();
  // pista en perspectiva
  g.fillStyle='#6e6e6e';g.beginPath();g.moveTo(88,150);g.lineTo(138,58);g.lineTo(182,58);g.lineTo(232,150);g.closePath();g.fill();
  g.strokeStyle='#f2f2f2';g.lineWidth=3;g.setLineDash([10,9]);
  g.beginPath();g.moveTo(160,150);g.lineTo(160,62);g.stroke();g.setLineDash([]);
  // bordillos rojo/blanco a los lados
  for(i=0;i<6;i++){var y0=150-i*15,y1=y0-9,dx=(150-y0)*0.16;
   g.fillStyle=i%2?'#e8e8e8':'#c0392b';
   g.beginPath();g.moveTo(88+dx,y0);g.lineTo(97+dx,y0);g.lineTo(97+dx-1.4,y1);g.lineTo(88+dx-1.4,y1);g.closePath();g.fill();
   g.beginPath();g.moveTo(223-dx,y0);g.lineTo(232-dx,y0);g.lineTo(232-dx+1.4,y1);g.lineTo(223-dx+1.4,y1);g.closePath();g.fill()}
  // arco de meta a cuadros
  g.fillStyle='#a33a2a';g.fillRect(126,44,7,16);g.fillRect(187,44,7,16);
  for(i=0;i<10;i++){g.fillStyle=i%2?'#ffffff':'#1b1b1b';g.fillRect(120+i*8.1,34,8.1,6)}
  for(i=0;i<10;i++){g.fillStyle=i%2?'#1b1b1b':'#ffffff';g.fillRect(120+i*8.1,40,8.1,6)}
  // bloques ?
  var qb=function(x,y){g.fillStyle='#f2b21a';g.fillRect(x,y,19,19);g.strokeStyle='#8a5a00';g.lineWidth=2;g.strokeRect(x,y,19,19);
   g.fillStyle='#7a4a00';g.font='900 14px system-ui,sans-serif';g.textAlign='center';g.fillText('?',x+9.5,y+14)};
  qb(70,44);qb(234,40);
  // seta
  g.fillStyle='#e33b2e';g.beginPath();g.arc(248,80,10,Math.PI,0);g.fill();
  g.fillStyle='#ffffff';g.beginPath();g.arc(244,75,3,0,6.3);g.fill();g.beginPath();g.arc(252,77,2.6,0,6.3);g.fill();
  g.fillStyle='#f7e7c8';g.fillRect(243,80,10,6);
  // kart rojo del jugador, debajo del arco
  g.fillStyle='#00000030';g.beginPath();g.ellipse(160,98,46,7,0,0,6.3);g.fill();
  g.fillStyle='#1b1b1b';g.beginPath();g.arc(128,92,7.5,0,6.3);g.fill();g.beginPath();g.arc(190,92,7.5,0,6.3);g.fill();
  g.fillStyle='#8f1f1f';g.fillRect(114,82,88,11);
  g.fillStyle='#d42a2a';g.fillRect(118,70,80,13);
  g.fillStyle='#b02020';g.fillRect(132,58,50,13);
  g.fillStyle='#f4c07a';g.fillRect(144,46,22,12);
  g.fillStyle='#d42a2a';g.fillRect(141,40,28,7);
  g.fillStyle='#ffe066';g.fillRect(124,74,8,5);g.fillRect(184,74,8,5);
  win.PORTADAS=win.PORTADAS||{};
  if(!win.PORTADAS.mario)win.PORTADAS.mario=cv.toDataURL('image/jpeg',0.8);
 }catch(e){}
})();

(function(){
 if(typeof document==='undefined')return;
 var n=0;
 function tick(){var ok=false;try{ok=arrancar()}catch(e){}if(ok)return;if(++n<1500)setTimeout(tick,100)}
 if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(tick,0);
 else document.addEventListener('DOMContentLoaded',function(){setTimeout(tick,0)});
})();

/* ==========================================================================
   6. PANEL PROPIO DEL KART Y CONTADOR DE ITEM (15 dic 2026)
   Sam: «El boton de configuracion personalizarlo para el juego de Mario karts
   porque trae funciones del juego principal». El engranaje del kart es
   #mcAjustes, que solo pulsaba #bSet (el panel del juego principal: modo
   creativo, romper bloques, permisos por jugador). Aqui, mientras se conduce,
   ese clic se intercepta y abre este panel, que solo tiene cosas de carrera.
   Tambien cuenta los items usados y lo escribe en el boton ITEM, porque el
   kart lleva uno a la vez y no habia ningun contador.
   ========================================================================== */
/* Los letreros de la aldea (CINE, RESTAURANTE, TIENDA) los pone mundos.js en
   TODOS los mundos. En las pistas de kart no pintan nada: se intercepta esa
   funcion solo para los mundos de kart y se devuelven los del circuito, que ya
   los pone generarPista(). Los demas mundos siguen igual. */
(function(){
 try{
  var M2=window.MUNDOS;
  if(!M2||typeof M2.ponerLetreros!=='function')return;
  var orig=M2.ponerLetreros;
  M2.ponerLetreros=function(){
   var w='';try{w=(window.__w&&window.__w.WORLD)||''}catch(e){}
   if(w==='mario'||w==='mario2'||w==='mario3'||w==='mario4'||w==='mario5'){
    window.__letreros=window.__letreros||[];
    return true;
   }
   return orig.apply(this,arguments);
  };
 }catch(e){}
})();

(function(){
 if(typeof document==='undefined')return;
 var PISTAS={mario:{n:'Circuito de Mario',d:'Facil'},mario2:{n:'Pista del desierto',d:'Media'},mario3:{n:'Sierpe',d:'Dificil'},mario4:{n:'Volcan',d:'Dificil'},mario5:{n:'Costa',d:'Media'}};
 var usados=0, panel=null;

 function clave(){
  var k='';try{k=new URL(location.href).searchParams.get('w')||''}catch(e){}
  return PISTAS[k]?k:'mario';
 }
 function css(){
  if(document.getElementById('mkAjustesCss'))return;
  var st=document.createElement('style');st.id='mkAjustesCss';
  st.textContent=
   '#mkPanelK{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483200;'+
   'width:min(430px,86vw);background:rgba(10,14,20,.96);border:3px solid rgba(255,255,255,.55);'+
   'border-radius:16px;padding:14px;color:#fff;font:800 14px/1.3 system-ui,Segoe UI,Roboto,sans-serif;'+
   'display:none;box-shadow:0 12px 40px rgba(0,0,0,.6)}'+
   '#mkPanelK.on{display:block}'+
   '#mkPanelK h3{margin:0 0 10px;font-size:16px;letter-spacing:.02em}'+
   '#mkPanelK .fila{display:flex;justify-content:space-between;gap:10px;padding:8px 10px;border-radius:10px;'+
   'background:rgba(255,255,255,.07);margin-bottom:8px;font-weight:700}'+
   '#mkPanelK .fila b{color:#ffe066}'+
   '#mkPanelK button{display:block;width:100%;margin-top:8px;padding:12px;border-radius:11px;border:2px solid rgba(255,255,255,.4);'+
   'background:rgba(31,154,63,.9);color:#fff;font:900 14px system-ui;touch-action:manipulation}'+
   '#mkPanelK button.gris{background:rgba(255,255,255,.14)}'+
   '#mkPanelK button.rojo{background:rgba(179,45,45,.92)}';
  (document.head||document.documentElement).appendChild(st);
 }
 function abrir(){
  css();
  if(!panel){
   panel=document.createElement('div');panel.id='mkPanelK';
   document.body.appendChild(panel);
  }
  var k=clave(),info=PISTAS[k];
  panel.innerHTML='<h3>Mario Kart · ajustes</h3>'+
   '<div class="fila"><span>Pista</span><b>'+info.n+'</b></div>'+
   '<div class="fila"><span>Dificultad</span><b>'+info.d+'</b></div>'+
   '<div class="fila"><span>Vueltas</span><b>'+VUELTAS+'</b></div>'+
   '<div class="fila"><span>Items usados</span><b>'+usados+'</b></div>'+
   '<button id="mkPKreiniciar">Reiniciar carrera</button>'+
   '<button id="mkPKsalir" class="rojo">Salir al menu de mundos</button>'+
   '<button id="mkPKcerrar" class="gris">Cerrar</button>';
  panel.className='on';
  panel.addEventListener('pointerdown',function(e){e.stopPropagation()},true);
  var b1=document.getElementById('mkPKreiniciar'),b2=document.getElementById('mkPKsalir'),b3=document.getElementById('mkPKcerrar');
  if(b1)b1.onclick=function(){try{location.reload()}catch(e){}};
  if(b2)b2.onclick=function(){var s2=document.getElementById('mcSalir2');if(s2){s2.click();return}try{location.href='./'}catch(e){}};
  if(b3)b3.onclick=cerrar;
 }
 function cerrar(){if(panel)panel.className=''}

 document.addEventListener('click',function(e){
  var t=e.target;
  var g=t&&t.closest?t.closest('#mcAjustes'):null;
  if(!g)return;
  if(!document.body.classList.contains('mk-conduciendo'))return;
  e.preventDefault();e.stopPropagation();
  abrir();
 },true);

 function envolver(){
  var p=win.__mkPuente;
  if(!p||p.__contado)return !!p;
  var orig=p.usarItem;
  p.usarItem=function(){var r=false;try{r=orig.apply(p,arguments)}catch(e){}if(r){usados++;pintarContador()}return r};
  p.__contado=1;
  p.usados=function(){return usados};
  return true;
 }
 function pintarContador(){
  var b=document.querySelector('#padCarro [data-k="pcItem"] .t');
  if(!b)return;
  b.textContent=usados?('ITEM x'+usados):'ITEM';
 }
 setInterval(function(){try{envolver();pintarContador()}catch(e){}},700);
 win.__mkAjustesKart={abrir:abrir,cerrar:cerrar,usados:function(){return usados}};

 /* ---- barra propia del kart y fuera la del mundo principal ----------------
    15 dic 2026 - Sam: «la barra inferior no esta configurada solo para Mario
    karts» y «la de vida no se ocupa en Mario Kart, si se ve sobra». Con el
    kart montado se esconden la barra de pico/pala/bloques y los corazones, y
    en su lugar va esta: item que llevas, items usados y las cajas que has
    cogido. Nada mas: en el kart no hay vida ni construccion. */
 (function(){
  var css2=document.createElement('style');css2.id='mkBarraKartCss';
  css2.textContent=
   'body.mk-conduciendo #bar,body.mk-conduciendo #hearts{display:none!important}'+
   '#mkBarraKart{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(6px + env(safe-area-inset-bottom));'+
   'z-index:44;display:none;gap:8px;align-items:center;padding:6px 12px;border-radius:14px;'+
   'background:rgba(10,14,20,.82);border:2px solid rgba(255,255,255,.45);color:#fff;'+
   'font:900 12px/1 system-ui,Segoe UI,Roboto,sans-serif;white-space:nowrap;pointer-events:none}'+
   'body.mk-conduciendo #mkBarraKart{display:flex}'+
   /* 15 dic 2026 - Sam: «SALTON» en vez de SALTAR y FRENAR encima de la A.
      Las etiquetas del pad del kart se achican y dejan de recortarse. */
   'body.mk-conduciendo.pf-carro #padCarro .pc{overflow:visible!important}'+
   'body.mk-conduciendo.pf-carro #padCarro .pc .t{font-size:.5em!important;letter-spacing:0!important;margin-top:.2em!important}'+
   'body.mk-conduciendo.pf-carro #padCarro .pc .d{box-shadow:0 0 0 2px rgba(255,255,255,.55),inset 0 0 0 1px rgba(255,255,255,.2)!important}'+
   /* 15 dic 2026 - el sello «Mario Kart · Sierpe» se montaba sobre la A. Su posicion
      se pone inline con !important desde sello-juego.js, asi que no se puede mover
      por left/right/bottom; con transform (que ese archivo no toca) se sube por
      encima de los botones y deja de pisarlos. */
   'body.mk-conduciendo #selloVersion{transform:translateY(-132px)!important}'+
   '#mkBarraKart .it{display:flex;align-items:center;gap:5px;padding:4px 8px;border-radius:9px;background:rgba(255,255,255,.12)}'+
   '#mkBarraKart .num{color:#ffe066}';
  (document.head||document.documentElement).appendChild(css2);
  var barra=document.createElement('div');barra.id='mkBarraKart';
  document.body.appendChild(barra);
  function pintarBarra(){
   var p=win.__mkPuente;
   var item='';
   try{item=window.__mkItemActual?window.__mkItemActual():''}catch(e){}
   var txt=(item==='seta')?'\uD83C\uDF44 CHAMPIÑON':(item==='caparazon'?'\uD83D\uDC1A CAPARAZON':'SIN ITEM');
   barra.innerHTML='<span class="it">ITEM <span class="num">'+txt+'</span></span>'+
    '<span class="it">USADOS <span class="num">'+usados+'</span></span>';
  }
  setInterval(function(){try{pintarBarra()}catch(e){}},400);
 })();
})();
})();
