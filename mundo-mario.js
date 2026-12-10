/* ============================================================================
   mundo-mario.js — Mundo "Mario Kart" para Mundo Cubos
   Módulo aparte: se registra solo en window.MUNDOS al cargar. No edita
   mundos.js ni index.html. Genera una pista de carreras, karts manejables,
   bots que corren y una carrera de 3 vueltas con cronómetro.
   Todo el terreno es determinista (semilla fija, sin Math.random).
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
M.nombres.mario='Mario Kart';
M.cielo.mario=0x86c9ff;
M.noche.mario=0x0b1533;
M.clima.mario='clear';
M.semillas.mario=1985;
// sin animales sueltos: la lista de suelo vacía impide que aparezca ninguno
M.mobs.mario={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};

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
M.gen.mario=function(ctx){
 var sd=M.semilla?M.semilla('mario'):M.semillas.mario;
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
  var base=9+Math.round(4*vn(x/46,z/46,sd)+2*vn(x/17,z/17,sd+1));
  var h;
  if(d<RH+KERB+0.4)h=TY;
  else if(d<RH+KERB+7)h=Math.round(TY+(base-TY)*smt((d-(RH+KERB+0.4))/6.6));
  else h=base;
  h=clamp(h,4,SY-14);
  heightMap[z*SX+x]=h;
  for(var y=0;y<=h;y++){
   var t=B.PIEDRA;
   if(y===h)t=B.PASTO;
   else if(y>=h-3)t=B.TIERRA;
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
  var sup=B.PASTO;
  if(d<RH)sup=ROAD;
  else if(d<RH+KERB){
   var par=si>=0?Math.floor(si/2)%2:0;
   sup=par?K1:K2;
  }else if(d<WALL-0.5)sup=B.PASTO;
  // suelo y aire limpio arriba
  for(y=0;y<y0;y++)world[idx(x,y,z)]=(y>=y0-3)?B.TIERRA:B.PIEDRA;
  world[idx(x,y0,z)]=sup;
  for(y=y0+1;y<Math.min(SY,y0+16);y++)world[idx(x,y,z)]=0;
  if(d>=WALL-0.5&&d<WALL+0.6){
   // valla: muro bajo de piedra con poste de madera cada 6 bloques
   world[idx(x,y0+1,z)]=B.SBRICK;
   if(si>=0&&si%6===0)world[idx(x,y0+2,z)]=B.TABLON;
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
   for(var y=TY+1;y<=TY+6;y++)set(px,y,pz,B.LADRILLO);
  }
  var a=Math.round(pm.x+pm.nx*(RH+1.4)),b=Math.round(pm.x-pm.nx*(RH+1.4));
  var az=Math.round(pm.z+pm.nz*(RH+1.4)),bz=Math.round(pm.z-pm.nz*(RH+1.4));
  var pasos=Math.max(Math.abs(a-b),Math.abs(az-bz));
  for(var i2=0;i2<=pasos;i2++){
   var f2=i2/pasos,xx=Math.round(a+(b-a)*f2),zz=Math.round(az+(bz-az)*f2);
   set(xx,TY+6,zz,(i2%2)?K1:ROAD);
   set(xx,TY+7,zz,B.LADRILLO);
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
  for(f=0;f<filas;f++){
   var yy=TY+1+f;
   for(i=-mitad;i<=mitad;i++){
    px=Math.round(bx+ox*f+pm.tx*i);pz=Math.round(bz+oz*f+pm.tz*i);
    if(dist(px,pz)<WALL+1.3)continue;
    for(var y2=TY+1;y2<yy;y2++)set(px,y2,pz,B.HORMIGON);
    set(px,yy,pz,B.LANA);
    var rr=sh(px*3+1,pz*7+5,sd+9);
    if(rr>0.35){
     var col=rr>0.92?B.NEON:(rr>0.8?B.ORO:(rr>0.64?B.NIEVE:(rr>0.5?B.TERRACOTA:B.LADRILLO)));
     set(px,yy+1,pz,col);
    }
   }
  }
  // muro con lona detrás de la última fila
  var yt=TY+1+filas;
  for(i=-mitad;i<=mitad;i++){
   px=Math.round(bx+ox*(filas+0.6)+pm.tx*i);pz=Math.round(bz+oz*(filas+0.6)+pm.tz*i);
   if(dist(px,pz)<WALL+1.3)continue;
   set(px,yt,pz,B.LANA);set(px,yt+1,pz,(i%3===0)?B.NIEVE:B.LANA);
  }
  return [Math.round(bx+ox*2),Math.round(bz+oz*2)];
 }

 var stands=[];
 stands.push(tribuna(6,22,4));
 stands.push(tribuna(Math.floor(P.N*0.34),18,4));
 stands.push(tribuna(Math.floor(P.N*0.68),18,4));

 // árboles fuera del circuito
 for(z=3;z<SZ-3;z++)for(x=3;x<SX-3;x++){
  d=dist(x,z);
  if(d<WALL+4)continue;
  var hh=heightMap[z*SX+x];
  if(get(x,hh,z)!==B.PASTO)continue;
  var q2=sh(x*5+3,z*11+7,sd+31);
  if(q2<0.982)continue;
  var alto2=4+Math.floor(sh(x,z,sd+41)*3),y2;
  for(y2=1;y2<=alto2;y2++)set(x,hh+y2,z,B.TRONCO);
  var ty2=hh+alto2;
  for(var dx2=-2;dx2<=2;dx2++)for(var dz2=-2;dz2<=2;dz2++){
   if(Math.abs(dx2)===2&&Math.abs(dz2)===2)continue;
   set(x+dx2,ty2,z+dz2,B.HOJAS);
   if(Math.abs(dx2)<2&&Math.abs(dz2)<2)set(x+dx2,ty2+1,z+dz2,B.HOJAS);
  }
 }

 // setas decorativas y conos junto al piano
 for(var mi=0;mi<P.N;mi+=17){
  var pm2=P.m[mi];
  if(mi%34===0){
   var sx2=Math.round(pm2.x+pm2.nx*(WALL-0.3)),sz2=Math.round(pm2.z+pm2.nz*(WALL-0.3));
   var gy=heightMap[sz2*SX+sx2];
   set(sx2,gy+1,sz2,K1);set(sx2,gy+2,sz2,B.LADRILLO);set(sx2+1,gy+2,sz2,B.LADRILLO);
   set(sx2-1,gy+2,sz2,B.LADRILLO);set(sx2,gy+2,sz2+1,B.LADRILLO);
  }else{
   var cx2=Math.round(pm2.x+pm2.nx*(RH+KERB+0.9)),cz2=Math.round(pm2.z+pm2.nz*(RH+KERB+0.9));
   set(cx2,TY+1,cz2,B.TERRACOTA);
  }
 }

 M.spawn.mario=[Math.round(P.m[P.N-6].x),Math.round(P.m[P.N-6].z)];
 M.lugares.mario={meta:[Math.round(P.m[0].x),Math.round(P.m[0].z)],tribunas:stands};
 if(ctx.wonders){
  ctx.wonders.push(['Línea de meta',Math.round(P.m[0].x),Math.round(P.m[0].z)]);
  for(var wi=0;wi<stands.length;wi++)ctx.wonders.push(['Tribuna '+(wi+1),stands[wi][0],stands[wi][1]]);
 }
 PISTA=P;
 M.yaGenerado.mario=true;
 return true;
};

/* =========================== MOTOR DE CARRERA ============================= */
var karts=[],estado='libre',st={fase:'libre',tCuenta:0,t0:0,tFin:0};
var inp={izq:0,der:0,acel:0,freno:0};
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
function choca(m,x,z,yaw){
 var fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
 var pts=[[fx*1.2,0],[fx*0.95+rx*0.82,0],[fx*0.95-rx*0.82,0],[-fx*0.9+rx*0.82,0],[-fx*0.9-rx*0.82,0]];
 for(var i=0;i<pts.length;i++)if(solidoEn(m,x+pts[i][0],TY+1,z+pts[i][1]))return true;
 return false;
}
// física arcade del kart: acelera, frena, gira, rebota en la valla
function pasoKart(k,dt,i,m){
 var acel=i.acel?1:0,freno=i.freno?1:0,giro=(i.der?1:0)-(i.izq?1:0);
 var sup=superficie(m,k.x,k.z);
 var vmax=sup==='asfalto'?17.5:(sup==='piano'?15.5:9.5);
 if(k.turbo>0){k.turbo-=dt;vmax+=10}
 if(acel)k.v+=(k.v<0?26:13)*dt;
 if(freno)k.v-=(k.v>0?30:9)*dt;
 if(!acel&&!freno){var fr=4.2*dt;if(k.v>0)k.v=Math.max(0,k.v-fr);else if(k.v<0)k.v=Math.min(0,k.v+fr)}
 if(k.v>vmax)k.v=Math.max(vmax,k.v-14*dt);
 if(k.v<-6)k.v=-6;
 var vr=Math.min(1,Math.abs(k.v)/4.0);
 var turn=2.55*vr*(k.v<0?-1:1);
 k.yaw-=giro*turn*dt;
 var fx=-Math.sin(k.yaw),fz=-Math.cos(k.yaw);
 var pasos=Math.max(1,Math.ceil(Math.abs(k.v)*dt/0.3));
 for(var s=0;s<pasos;s++){
  var nx=k.x+fx*k.v*dt/pasos,nz=k.z+fz*k.v*dt/pasos;
  if(nx<2||nz<2||nx>SX-2||nz>SZ-2){k.v*=-0.2;break}
  if(choca(m,nx,nz,k.yaw)){k.v*=-0.28;k.choques=(k.choques||0)+1;break}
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
 var si=buscarCerca(k.si,k.x,k.z,70);k.si=si;
 var look=Math.round(8+k.v*0.55);
 var a=PISTA.m[(si+look)%PISTA.N];
 var ox=a.x+a.nx*k.off,oz=a.z+a.nz*k.off;
 var dx=ox-k.x,dz=oz-k.z;
 var des=Math.atan2(-dx,-dz);
 var dif=angNorm(des-k.yaw);
 var c1=PISTA.m[si].ang,c2=PISTA.m[(si+Math.round(look*0.8))%PISTA.N].ang;
 var curv=Math.abs(angNorm(c2-c1));
 var vmax=(17.5-curv*13)*k.skill;
 var i2={izq:dif>0.04,der:dif<-0.04,acel:true,freno:false};
 if(k.v>vmax){i2.acel=false;i2.freno=true}
 if(Math.abs(dif)>0.7)i2.acel=false;
 pasoKart(k,dt,i2,m);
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
 var volante=caja(0.06,0.32,0.32,0x111111);volante.position.set(0,1.05,-0.35);g.add(volante);
 g.userData.ruedas=ruedas;
 return g;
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
 m.position.set(px,py,pz);m.rotation.y=ry;escena.add(m);decor.push(m);return m;
}

/* ------------------------- estilo del modo carrera ------------------------ */
function inyectarCss(){
 if(win.__mkCss)return;win.__mkCss=1;
 var st=document.createElement('style');
 st.textContent='body.mk-conduciendo #bar,body.mk-conduciendo #hearts,body.mk-conduciendo #cross,'+
  'body.mk-conduciendo #bFly,body.mk-conduciendo #bInv,body.mk-conduciendo #bJump,'+
  'body.mk-conduciendo #bDown,body.mk-conduciendo #stick,body.mk-conduciendo #bMic,'+
  'body.mk-conduciendo #hud,body.mk-conduciendo #bSet,body.mk-conduciendo #bBuild{display:none!important}';
 document.head.appendChild(st);
}

/* --------------------------------- HUD ------------------------------------ */
var hud=null,ctl=null,msgEl=null,btnSubir=null;
function crearHud(){
 if(hud)return;
 hud=document.createElement('div');hud.id='mkHud';
 hud.style.cssText='position:fixed;left:0;right:0;top:calc(max(6px,env(safe-area-inset-top)) + 2px);z-index:8;pointer-events:none;text-align:center;font-family:system-ui,-apple-system,sans-serif;display:none';
 hud.innerHTML='<div style="display:inline-flex;gap:6px;align-items:center;justify-content:center">'+
  '<span id="mkVuelta" style="background:#000b;border:3px solid #fff;border-radius:12px;padding:3px 10px;font-weight:900;font-size:16px;color:#ffd400;text-shadow:0 2px 0 #000">VUELTA 1/3</span>'+
  '<span id="mkTiempo" style="background:#000b;border:3px solid #fff;border-radius:12px;padding:3px 10px;font-weight:900;font-size:16px;color:#fff">0:00.00</span>'+
  '<span id="mkPos" style="background:#000b;border:3px solid #fff;border-radius:12px;padding:3px 10px;font-weight:900;font-size:16px;color:#7fffa0">1º/4</span></div>'+
  '<div id="mkVel" style="margin-top:4px;font-weight:900;font-size:13px;color:#fff;text-shadow:0 2px 4px #000">0 km/h</div>'+
  '<div id="mkMsg" style="position:fixed;left:0;right:0;top:30%;font-weight:900;font-size:46px;color:#ffe066;text-shadow:0 4px 0 #b06a00,0 0 18px #000;opacity:0;transition:opacity .2s"></div>';
 document.body.appendChild(hud);
 msgEl=hud.querySelector('#mkMsg');
}
function grande(t,ms){
 if(!msgEl)return;
 msgEl.textContent=t;msgEl.style.opacity='1';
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
 ctl.style.cssText='position:fixed;inset:0;z-index:8;display:none;touch-action:none';
 var mk=function(id,txt,estilo){
  var b=document.createElement('button');b.id=id;b.textContent=txt;
  b.style.cssText='position:absolute;border:4px solid #fff;border-radius:50%;font:900 30px system-ui;color:#fff;touch-action:none;pointer-events:auto;'+estilo;
  var on=function(e){e.preventDefault();e.stopPropagation();inp[id==='mkA'?'acel':id==='mkB'?'freno':id==='mkL'?'izq':'der']=1;b.style.opacity='.55'};
  var off=function(e){if(e){e.preventDefault();e.stopPropagation()}inp[id==='mkA'?'acel':id==='mkB'?'freno':id==='mkL'?'izq':'der']=0;b.style.opacity='1'};
  b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);
  b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);
  b.addEventListener('touchstart',function(e){e.preventDefault();on(e)},{passive:false});
  b.addEventListener('touchend',function(e){e.preventDefault();off(e)},{passive:false});
  ctl.appendChild(b);return b;
 };
 mk('mkL','◀','left:12px;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 96px);width:76px;height:76px;background:#0009');
 mk('mkR','▶','left:100px;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 96px);width:76px;height:76px;background:#0009');
 mk('mkA','A','right:12px;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 96px);width:92px;height:92px;background:#1f9a3f');
 mk('mkB','B','right:112px;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 70px);width:70px;height:70px;background:#b32d2d;font-size:24px');
 var sal=document.createElement('button');sal.textContent='Salir';
 sal.style.cssText='position:absolute;right:10px;top:calc(max(8px,env(safe-area-inset-top)) + 60px);padding:8px 14px;border:3px solid #fff;border-radius:10px;background:#0009;color:#fff;font:800 14px system-ui;pointer-events:auto';
 sal.addEventListener('click',function(e){e.stopPropagation();bajar()});
 ctl.appendChild(sal);
 document.body.appendChild(ctl);
}
function actualizarHud(ahora){
 if(!hud||estado!=='kart')return;
 var p=karts[0];
 var v=Math.min(VUELTAS,vueltaDe(p)+1);
 var el=hud.querySelector('#mkVuelta');
 if(el)el.textContent=(st.fase==='fin'?'META · ':'VUELTA ')+Math.min(VUELTAS,v)+'/'+VUELTAS;
 var t=st.fase==='corre'?(ahora-st.t0):(st.fase==='fin'?(st.tFin-st.t0):0);
 el=hud.querySelector('#mkTiempo');if(el)el.textContent=fmt(t);
 var pos=1;
 for(var i=1;i<karts.length;i++)if((karts[i].startSi+karts[i].total)>(p.startSi+p.total))pos++;
 el=hud.querySelector('#mkPos');if(el)el.textContent=pos+'º/'+karts.length;
 el=hud.querySelector('#mkVel');
 if(el)el.textContent=Math.round(Math.abs(p.v)*3.1)+' km/h'+(p.turbo>0?'  ⚡':'');
}

/* ---------------------------- entrar y salir ------------------------------ */
function apiMundo(){
 return {
  solido:function(x,y,z){var t=W.get(x,y,z);return t!==0&&t!==10&&t!==27&&t!==28&&t!==31},
  bloque:function(x,y,z){return W.get(x,y,z)}
 };
}
function colocarKarts(){
 var N=PISTA.N;
 var grid=[[-1.8],[1.8],[0],[-1.8]];
 for(var i=0;i<karts.length;i++){
  var row=i,si=((N-9-row*4)%N+N)%N,p=PISTA.m[si],off=grid[i][0];
  karts[i].x=p.x+p.nx*off;karts[i].z=p.z+p.nz*off;
  karts[i].yaw=p.ang;karts[i].v=0;karts[i].turbo=0;karts[i].total=0;
  karts[i].si=si;karts[i].startSi=si;karts[i].vuelta=0;karts[i].lapT=0;karts[i].mejor=0;
  karts[i].choques=0;
 }
}
function montar(){
 if(estado==='kart'||!PISTA||!W)return;
 crearHud();crearControles();
 colocarKarts();
 estado='kart';st.fase='cuenta';st.tCuenta=performance.now()+3200;st.t0=0;
 inp.acel=inp.freno=inp.izq=inp.der=0;
 try{W.me.fly=false;W.me.vy=0;if(W.camView!==0)W.setCamView(0);var tp=document.getElementById('tip');if(tp)tp.style.opacity=0}catch(e){}
 hud.style.display='block';ctl.style.display='block';
 inyectarCss();document.body.classList.add('mk-conduciendo');
 if(btnSubir)btnSubir.style.display='none';
 var p=karts[0];
 W.me.x=p.x;W.me.y=TY+1;W.me.z=p.z;W.me.yaw=p.yaw;
 grande('¿LISTO?',900);
}
function bajar(){
 if(estado!=='kart')return;
 estado='libre';
 inp.acel=inp.freno=inp.izq=inp.der=0;
 if(hud)hud.style.display='none';
 if(ctl)ctl.style.display='none';
 document.body.classList.remove('mk-conduciendo');
 var p=karts[0];
 W.me.x=p.x+2;W.me.z=p.z+2;W.me.y=TY+1;W.me.vy=0;
 try{W.setCamView(1)}catch(e){}
 try{if(msgEl){clearTimeout(msgT);msgEl.textContent='';msgEl.style.opacity='0';msgEl.style.display='none'}}catch(e){}
}
function pasoLibre(){
 if(!btnSubir||!W||!PISTA||estado==='kart')return;
 var p=karts[0],d=Math.hypot(W.me.x-p.x,W.me.z-p.z);
 btnSubir.style.display=d<6?'block':'none';
}

/* --------------------------- decoración 3D -------------------------------- */
function crearEscenaMario(){
 escena=W.camera.parent;
 var defs=[
  {n:'Tú',color:0xd42a2a,casco:0xd42a2a,off:0,skill:1,bot:false},
  {n:'Luigi',color:0x2fa84f,casco:0x2fa84f,off:-1.5,skill:0.90,bot:true},
  {n:'Peach',color:0xe86ab0,casco:0xe86ab0,off:1.5,skill:0.95,bot:true},
  {n:'Bowser',color:0xf0a020,casco:0x3a2a1a,off:0,skill:1.0,bot:true}];
 karts=[];
 for(var i=0;i<defs.length;i++){
  var d=defs[i];
  karts.push({nombre:d.n,bot:d.bot,off:d.off,skill:d.skill,color:d.color,
   x:0,z:0,yaw:0,v:0,turbo:0,si:0,startSi:0,total:0,vuelta:0,lapT:0,mejor:0,choques:0,
   g:crearKart(d.color,d.casco)});
  escena.add(karts[i].g);
 }
 colocarKarts();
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
   g.position.set(p.x+p.nx*q*1.9,TY+2.0,p.z+p.nz*q*1.9);
   escena.add(g);
   boxes.push({g:g,activo:true,t:0,x:g.position.x,z:g.position.z});
  }
 }
 // bloques de interrogación flotando
 for(var bi=Math.floor(PISTA.N*0.12);bi<PISTA.N;bi+=Math.floor(PISTA.N/5)){
  var pb=PISTA.m[bi];
  var mb=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),
   new THREE.MeshBasicMaterial({map:texturaTexto('?','#ffb300','#fff8d0',128,128,96)}));
  mb.position.set(pb.x,TY+4.2,pb.z);escena.add(mb);decor.push(mb);
  var mb2=mb.clone();mb2.position.set(pb.x+pb.nx*2.4,TY+4.2,pb.z+pb.nz*2.4);escena.add(mb2);decor.push(mb2);
  var mb3=mb.clone();mb3.position.set(pb.x-pb.nx*2.4,TY+4.2,pb.z-pb.nz*2.4);escena.add(mb3);decor.push(mb3);
 }
 // vallas de publicidad alrededor del circuito
 var carteles=['MARIO KART','CHAMPINON CUP','SUPER SETA','VUELTA RAPIDA','TURBO','META'];
 var centro={x:0,z:0};
 for(var ci=0;ci<PISTA.N;ci++){centro.x+=PISTA.m[ci].x;centro.z+=PISTA.m[ci].z}
 centro.x/=PISTA.N;centro.z/=PISTA.N;
 for(var t2=0;t2<carteles.length;t2++){
  var idx2=Math.floor(PISTA.N*(t2/carteles.length)+PISTA.N*0.02);
  var pc=PISTA.m[idx2%PISTA.N];
  var ox=pc.x-centro.x,oz=pc.z-centro.z,ol=Math.hypot(ox,oz)||1;ox/=ol;oz/=ol;
  var px=pc.x+ox*(WALL+5),pz=pc.z+oz*(WALL+5);
  cartel(carteles[t2],7,1.9,px,TY+3.2,pz,Math.atan2(-ox,-oz));
 }
 // cartel grande sobre el arco de meta
 var pm=PISTA.m[1];
 cartel('MARIO KART',11,2.2,pm.x,TY+8.4,pm.z,Math.atan2(-pm.nx,-pm.nz));
 // botón para subirse
 btnSubir=document.createElement('button');
 btnSubir.id='mkSubir';
 btnSubir.textContent='🏎  Subir al kart';
 btnSubir.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(14px,env(safe-area-inset-bottom)) + 210px);z-index:7;display:none;padding:14px 22px;border:4px solid #fff;border-radius:14px;background:#d42a2a;color:#fff;font:900 17px system-ui;box-shadow:0 4px 0 #7a1010;touch-action:manipulation';
 btnSubir.addEventListener('click',function(e){e.preventDefault();montar()});
 document.body.appendChild(btnSubir);
}

/* ------------------------------ bucle ------------------------------------- */
var ultimoT=0;
function animarKarts(dt){
 for(var i=0;i<karts.length;i++){
  var k=karts[i],g=k.g;if(!g)continue;
  g.position.set(k.x,TY+1,k.z);
  g.rotation.y=k.yaw;
  var rd=g.userData.ruedas;
  if(rd)for(var w=0;w<rd.length;w++)rd[w].rotation.x=k.rueda/0.31;
  var esc=1+(k.turbo>0?0.06*Math.sin(performance.now()/40):0);
  g.scale.set(esc,esc,esc);
 }
}
function animarCajas(dt){
 var ahora=performance.now();
 for(var i=0;i<boxes.length;i++){
  var b=boxes[i];
  if(!b.activo){if(ahora>b.t){b.activo=true;b.g.visible=true}continue}
  b.g.rotation.y+=dt*1.6;b.g.rotation.x+=dt*0.7;
  b.g.position.y=TY+2.0+Math.sin(ahora/500+i)*0.12;
 }
 for(var d2=0;d2<decor.length;d2++)decor[d2].rotation.y+=dt*0.25;
}
function recogerCajas(){
 var p=karts[0];
 for(var i=0;i<boxes.length;i++){
  var b=boxes[i];if(!b.activo)continue;
  if(Math.hypot(b.x-p.x,b.z-p.z)<1.5){
   b.activo=false;b.g.visible=false;b.t=performance.now()+6000;
   p.turbo=1.5;
   grande('¡TURBO!',700);
  }
 }
}
function camaraKart(){
 var p=karts[0],fx=-Math.sin(p.yaw),fz=-Math.cos(p.yaw);
 var dist=7.2+Math.abs(p.v)*0.08;
 var cx=p.x-fx*dist,cz=p.z-fz*dist,cy=TY+1+3.9;
 var m=apiMundo();
 for(var k=0;k<7;k++){if(solidoEn(m,cx,Math.floor(cy),cz))cy+=0.7;else break}
 W.camera.position.set(cx,cy,cz);
 W.camera.lookAt(p.x+fx*6.5,TY+2.55,p.z+fz*6.5);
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
function paso(dt){
 if(!W||W.WORLD!=='mario')return;
 if(estado!=='kart'){pasoLibre();animarCajas(dt);return}
 var ahora=performance.now(),m=apiMundo(),p=karts[0];
 if(st.fase==='cuenta'){
  var falta=st.tCuenta-ahora;
  if(falta<=0){
   st.fase='corre';st.t0=ahora;p.lapT=ahora;
   for(var q=1;q<karts.length;q++)karts[q].lapT=ahora;
   grande('¡YA!',800);
  }else{
   var n=Math.ceil(falta/1000);
   if(msgEl&&msgEl.textContent!==String(n))grande(String(n),400);
  }
  inp.acel=inp.freno=inp.izq=inp.der=0;
 }else if(st.fase==='corre'||st.fase==='fin'){
  leerTeclado();
  if(st.fase==='fin'){inp.acel=0}
  if(autoJugador&&st.fase==='corre')pasoBot(p,dt,m);else pasoKart(p,dt,inp,m);
  for(var i=1;i<karts.length;i++)pasoBot(karts[i],dt,m);
  avanzar(p,buscarCerca(p.si,p.x,p.z,80));
  for(i=1;i<karts.length;i++){var b=karts[i];avanzar(b,buscarCerca(b.si,b.x,b.z,100))}
  var v=vueltaDe(p);
  if(v>p.vuelta&&st.fase==='corre'){
   var t=ahora-p.lapT;p.lapT=ahora;
   if(p.mejor===0||t<p.mejor)p.mejor=t;
   p.vuelta=v;
   if(v>=VUELTAS){st.fase='fin';st.tFin=ahora;grande('¡META! '+fmt(ahora-st.t0),3000)}
   else grande('VUELTA '+(v+1)+'/'+VUELTAS,1100);
  }
  recogerCajas();
 }
 W.me.x=p.x;W.me.y=TY+1;W.me.z=p.z;W.me.yaw=p.yaw;
 W.me.vx=0;W.me.vz=0;
 try{
  if(W.uLight)W.uLight.value=1;
  if(escena&&escena.background&&escena.background.isColor)escena.background.set(0x86c9ff);
  if(escena&&escena.fog)escena.fog.color.set(0xa8d8ff);
 }catch(e){}
 try{if(W.brk)W.brk.holding=false}catch(e){}
 animarKarts(dt);animarCajas(dt);camaraKart();
 // los aldeanos del motor no tienen nada que hacer en una carrera: se quedan quietos
 try{
  for(var b2=0;b2<W.bots.length;b2++){
   var bb=W.bots[b2];
   if(!bb.__mk){bb.__mk=1;bb.obra=null;if(bb.g)bb.g.scale.set(0.0001,0.0001,0.0001)}
   bb.x=4;bb.z=4;bb.y=40;
   if(bb.g){bb.g.visible=false;bb.g.position.set(4,40,4)}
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
function mundoTemporal(){
 var world=new Uint8Array(SX*SY*SZ),heightMap=new Int16Array(SX*SZ);
 var idx=function(x,y,z){return (y*SZ+z)*SX+x};
 var ctx={world:world,heightMap:heightMap,idx:idx,SX:SX,SY:SY,SZ:SZ,SEA:10,Sb:function(){},wonders:[],structChests:[]};
 M.gen.mario(ctx);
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
 // los bots corren
 var bots=[],b0=Date.now();
 for(i=1;i<=3;i++){
  var b=kartEnGrid(i%2?1.5:-1.5,i-1);
  b.skill=[0.90,0.95,1.0][i-1];b.off=[-1.5,1.5,0][i-1];
  for(t=0;t<12;t+=1/60){pasoBot(b,1/60,A);avanzar(b,buscarCerca(b.si,b.x,b.z,100))}
  bots.push({avance:+b.total.toFixed(1),vel:+b.v.toFixed(1),choques:b.choques||0});
 }
 r.bots={cuenta:3,avance:bots,ms:Date.now()-b0};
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
function arrancar(){
 if(!win.__w||!win.THREE)return false;
 W=win.__w;
 if(W.WORLD!=='mario')return true;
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
win.MARIO={version:'1.0',montar:montar,bajar:bajar,medir:medirTodo,
 auto:function(v){autoJugador=!!v;return autoJugador},
 simular:function(n,dtv){var d=dtv||1/60;for(var i=0;i<n;i++)paso(d);return st.fase},
 get estado(){return estado},
 get fase(){return st.fase},
 karts:function(){return karts.map(function(k){return {n:k.nombre,bot:!!k.bot,x:+k.x.toFixed(2),z:+k.z.toFixed(2),v:+k.v.toFixed(2),vuelta:vueltaDe(k)}})},
 pista:function(){return PISTA?{muestras:PISTA.N,largo:+PISTA.largo.toFixed(1)}:null}};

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

})();
