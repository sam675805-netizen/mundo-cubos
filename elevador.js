/*! elevador.js — elevador con cabina para Mundo Cubos
 *  Módulo aparte: NO modifica index.html.
 *  Carga:  <script src="elevador.js?v=2"></script>   (después del script del juego)
 *  Expone: window.MundoElevador
 *
 *  Qué agrega: una torre de 4 pisos cerca del punto de inicio, con cabina real
 *  (paredes, piso, techo, luz, puerta corrediza), barandal, banco y espejo,
 *  panel de botones adentro, puertas de piso que abren al llegar y el hueco
 *  del pozo cerrado cuando la cabina no está.
 */
(function(){
'use strict';
if(window.MundoElevador&&window.MundoElevador.cargado)return;

var CFG={
  pisos:4,            // niveles de la torre
  altoPiso:4,         // bloques entre pisos
  durPuerta:0.55,     // segundos que tarda la puerta en abrir o cerrar
  esperaAbierto:4.5,  // segundos que la puerta queda abierta sin uso
  segPorBloque:0.20,  // ritmo del viaje
  techo:2.35          // altura libre dentro de la cabina
};

/* ids de bloque del juego (TYPES de index.html) */
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,
  CRISTAL:8,LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,
  SBRICK:19,MARMOL:20,HORMIGON:21,TINT:22,TERRACOTA:23,ORO:24,DWOOD:25,NEON:26,
  ANTORCHA:27,LINTERNA:28,GLOW:29,PUERTA:30,PUERTA_AB:31};
/* teselas del atlas 6x6 (T.* de index.html) */
var T={STONE:3,GLASS:9,PLANK:12,LAMP:14,SBRICK:17,MARBLE:18,CONC:19,TINT:20,
  TERRA:21,GOLD:22,DWOOD:23,NEON:24,LANT:26,GLOW:27,DOOR:28};
var AT=6;
/* suelo firme: pasto, tierra, piedra, arena, nieve. Tronco y hojas quedan fuera
   a proposito: asi la torre nunca se planta encima ni dentro de un arbol. */
var NATURAL={1:1,2:1,3:1,6:1,14:1};
var ARBOL={4:1,5:1};

/* ---------------- acceso al motor ---------------- */
var W=null,me=null,get=null,setB=null,scene=null,atlasTex=null,SY=48,SX=320,SZ=320;
var E={sitio:null,piso:0,y:0,estado:'quieto',puerta:0,t:0,destino:null,pendiente:null,
  cabG:null,cabY:0,piezas:null,ui:null,avisos:[]};

function esperarMotor(){
  var w=window.__w;
  if(!w||!w.me||!w.get||!w.setBlock||!w.camera||typeof window.THREE==='undefined'){
    E.intentos=(E.intentos||0)+1;
    if(E.intentos<900)setTimeout(esperarMotor,90);
    return;
  }
  try{arrancar(w);}catch(e){console.error('[elevador] no pude arrancar',e);}
}
var MUNDOS_ELEVADOR={principal:1,plano:1,islas:1,desierto:1,nieve:1,flotantes:1,pueblo:1};
function mundoPideElevador(nombre){try{var M=window.MUNDOS;var D=M&&M.elevador;if(D){if(typeof D==='function'){if(D(nombre))return true}else if(D[nombre])return true}}catch(e){}return !!MUNDOS_ELEVADOR[nombre]}
function arrancar(w){   if(!mundoPideElevador(w&&w.WORLD)){return}
  W=w;me=w.me;get=w.get;setB=w.setBlock;scene=w.camera.parent||null;
  SY=Math.round(w.world.length/(320*320))||48;
  if(!scene){console.warn('[elevador] sin escena');return;}
  buscarAtlas();
  var sitio=elegirSitio(true)||elegirSitio(false);
  if(!sitio){console.warn('[elevador] no encontré un lugar plano libre');return;}
  E.sitio=sitio;
  E.y=sitio.g0;
  construirTorre(sitio);
  construirCabina(sitio);
  montarPanel();
  bucle();
  window.MundoElevador=api();
  try{console.log('[elevador] listo en '+sitio.sx+','+sitio.sz+' base '+sitio.g0);}catch(e){}
}

/* la textura del atlas del juego: la saco del primer chunk que la use */
function buscarAtlas(){
  scene.traverse(function(o){
    if(atlasTex||!o.material)return;
    var m=Array.isArray(o.material)?o.material[0]:o.material;
    var tx=m&&m.map;
    if(tx&&tx.image&&tx.image.width===96&&tx.image.height===96)atlasTex=tx;
  });
}

/* ---------------- geometría con el atlas del juego ---------------- */
/* caras: +x,-x,+y,-y,+z,-z  (mismo orden y sombreado que los chunks) */
var CARAS=[
  {s:0.82,v:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]]},
  {s:0.82,v:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]},
  {s:1.00,v:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]},
  {s:0.50,v:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},
  {s:0.68,v:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]},
  {s:0.68,v:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]}
];
function nuevoBuf(){return {pos:[],col:[],bl:[],uv:[],ind:[],vi:0};}
function cara(buf,p,tile,shade,bl){
  var u0=(tile%AT)/AT, v0=1-(Math.floor(tile/AT)+1)/AT, d=1/AT;
  var uv=[[u0,v0],[u0+d,v0],[u0+d,v0+d],[u0,v0+d]];
  for(var i=0;i<4;i++){
    buf.pos.push(p[i][0],p[i][1],p[i][2]);
    buf.col.push(shade,shade,shade);
    buf.bl.push(bl);
    buf.uv.push(uv[i][0],uv[i][1]);
  }
  var n=buf.vi;
  buf.ind.push(n,n+1,n+2,n,n+2,n+3);
  buf.vi+=4;
}
/* caja con una tesela por cara; tiles puede ser número o array de 6; bl número o array de 6 */
function caja(buf,x0,y0,z0,x1,y1,z1,tiles,bl){
  for(var f=0;f<6;f++){
    var t=Array.isArray(tiles)?tiles[f]:tiles;
    if(t===null||t===undefined)continue;
    var b=Array.isArray(bl)?bl[f]:bl;
    var C=CARAS[f],p=[];
    for(var k=0;k<4;k++){
      var v=C.v[k];
      p.push([x0+(x1-x0)*v[0], y0+(y1-y0)*v[1], z0+(z1-z0)*v[2]]);
    }
    cara(buf,p,t,C.s,b);
  }
}
function materialJuego(){
  var m=new THREE.MeshBasicMaterial({map:atlasTex,vertexColors:true,alphaTest:0.4});
  var uL=(W&&W.uLight)||{value:1};
  m.onBeforeCompile=function(sh){
    sh.uniforms.uLight=uL;
    sh.vertexShader=sh.vertexShader
      .replace('#include <common>','#include <common>\nattribute float bl;varying float vBl;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvBl=bl;');
    sh.fragmentShader=sh.fragmentShader
      .replace('#include <common>','#include <common>\nvarying float vBl;uniform float uLight;')
      .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=uLight+(1.0-uLight)*vBl;');
  };
  m.customProgramCacheKey=function(){return 'elevador-lit';};
  return m;
}
var MAT=null;
function malla(buf){
  if(!MAT)MAT=materialJuego();
  if(!buf.vi)return null;
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(buf.pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(buf.col,3));
  g.setAttribute('bl',new THREE.Float32BufferAttribute(buf.bl,1));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(buf.uv,2));
  g.setIndex(buf.ind);
  g.computeBoundingSphere();
  var m=new THREE.Mesh(g,MAT);
  m.frustumCulled=false;
  return m;
}

/* ---------------- elegir el lugar ---------------- */
function topSolido(x,z){
  for(var y=SY-1;y>=0;y--){var t=get(x,y,z);if(t!==0&&t!==B.AGUA)return y;}
  return -1;
}
function elegirSitio(despejado){
  var H=CFG.altoPiso, alto=(CFG.pisos-1)*H+4; // altura total de la torre
  var px=Math.floor(me.x), pz=Math.floor(me.z);
  var mejor=null,mejorNota=1e9;
  var maravillas=(W.wonders||[]).map(function(w){
    var rr=(w[0]==='Aldea')?15:(w[0]==='Castillo'?21:(w[0]==='Gran Pirámide'?23:12));
    return {n:w[0],x:w[1],z:w[2],r:rr};
  });
  for(var r=8;r<=40;r+=2){
    for(var a=0;a<16;a++){
      var ang=a*Math.PI/8;
      var sx=Math.round(me.x+Math.cos(ang)*r)-1;
      var sz=Math.round(me.z+Math.sin(ang)*r);
      var ok=true,spread=0,mx=-1,mn=99,tops={};
      if(sx-2<2||sx+4>SX-2||sz-4<2||sz+4>SZ-2)continue;
      for(var x=sx-1;x<=sx+2&&ok;x++){
        for(var z=sz-3;z<=sz+2&&ok;z++){
          var ty=topSolido(x,z);
          if(ty<2||ty>SY-alto-4){ok=false;break;}
          var t=get(x,ty,z);
          if(!NATURAL[t]){ok=false;break;}
          if(x>=px-1&&x<=px+1&&z>=pz-1&&z<=pz+1){ok=false;break;}
          tops[x+','+z]=ty;
          if(ty>mx)mx=ty; if(ty<mn)mn=ty;
          /* el aire arriba del predio tiene que estar libre */
          for(var cy=ty+1;cy<=ty+6;cy++){if(get(x,cy,z)!==B.AIRE){ok=false;break;}}
        }
      }
      if(!ok)continue;
      /* nada de troncos ni hojas pegados al predio: la torre quedaria escondida */
      if(despejado){
      for(var bx=sx-2;bx<=sx+3&&ok;bx++){
        for(var bz=sz-4;bz<=sz+3&&ok;bz++){
          var by=topSolido(bx,bz);
          for(var yy=by+1;yy<=by+9;yy++){if(ARBOL[get(bx,yy,bz)]){ok=false;break;}}
        }
      }
      }
      if(!ok)continue;
      spread=mx-mn;
      if(spread>2)continue;
      var choca=false;
      var lista=(W.builtList||[]);
      for(var i=0;i<lista.length;i++){
        var e=lista[i];
        if(!e)continue;
        if(sx-1<e.x0+e.w+2&&sx+2>e.x0-3&&sz-3<e.z0+e.d+2&&sz+2>e.z0-3){choca=true;break;}
      }
      if(choca)continue;
      var cercaW=false;
      for(var wi=0;wi<maravillas.length;wi++){
        var mw=maravillas[wi];
        if(Math.hypot(mw.x-(sx+1),mw.z-(sz+1))<mw.r){cercaW=true;break;}
      }
      if(cercaW)continue;
      var nota=spread*3+r*0.4;
      if(nota<mejorNota){mejorNota=nota;mejor={sx:sx,sz:sz,g0:mx+1,tops:tops,alto:alto,r:r};}
    }
    if(mejor&&mejorNota<5)break;
  }
  return mejor;
}

/* ---------------- la torre de bloques ---------------- */
var PUERTAS={};       // k -> 1 abierta / 0 cerrada
function puertaPiso(k,abierta){
  var s=E.sitio;if(!s)return;
  var y0=s.g0+k*CFG.altoPiso, sx=s.sx, sz=s.sz;
  var t=abierta?B.AIRE:B.CRISTAL;
  if(PUERTAS[k]===(abierta?1:0))return;
  PUERTAS[k]=abierta?1:0;
  for(var x=sx;x<=sx+1;x++)for(var y=y0;y<=y0+1;y++)setB(x,y,sz-1,t);
}
function construirTorre(s){
  var H=CFG.altoPiso, sx=s.sx, sz=s.sz, g0=s.g0;
  var P=function(x,y,z,t){setB(x,y,z,t===undefined?B.HORMIGON:t);};
  var x,z,y,k;
  /* cimientos hasta el suelo en todo el predio */
  for(x=sx-1;x<=sx+2;x++)for(z=sz-3;z<=sz+2;z++){
    var ty=s.tops[x+','+z];if(ty===undefined)ty=topSolido(x,z);
    for(y=ty+1;y<=g0-1;y++)P(x,y,z);
  }
  var yt=g0+(CFG.pisos-1)*H+3;
  for(k=0;k<CFG.pisos;k++){
    var y0=g0+k*H;
    /* losa del piso (el pozo queda hueco arriba de la planta baja) */
    for(x=sx-1;x<=sx+2;x++)for(z=sz-3;z<=sz+2;z++){
      if(k>0&&x>=sx&&x<=sx+1&&z>=sz&&z<=sz+1)continue;
      P(x,y0-1,z);
    }
    /* columnas de marmol en las esquinas */
    for(y=y0;y<=y0+3;y++){
      P(sx-1,y,sz-1,B.MARMOL);P(sx+2,y,sz-1,B.MARMOL);
      P(sx-1,y,sz+2,B.MARMOL);P(sx+2,y,sz+2,B.MARMOL);
    }
    /* fachada de cristal con banda de hormigon arriba y abajo */
    for(y=y0;y<=y0+3;y++){
      var banda=(y===y0||y===y0+3);
      P(sx,y,sz+2,banda?B.HORMIGON:B.CRISTAL);
      P(sx+1,y,sz+2,banda?B.HORMIGON:B.CRISTAL);
      P(sx-1,y,sz,banda?B.HORMIGON:B.CRISTAL);
      P(sx-1,y,sz+1,banda?B.HORMIGON:B.CRISTAL);
      P(sx+2,y,sz,banda?B.HORMIGON:B.CRISTAL);
      P(sx+2,y,sz+1,banda?B.HORMIGON:B.CRISTAL);
    }
    /* frente: hueco de puerta abajo y ventanal arriba */
    P(sx,y0+2,sz-1,B.CRISTAL);P(sx+1,y0+2,sz-1,B.CRISTAL);
    P(sx,y0+3,sz-1,B.HORMIGON);P(sx+1,y0+3,sz-1,B.HORMIGON);
    /* puerta de piso cerrada: el pozo queda tapado */
    PUERTAS[k]=-1;puertaPiso(k,false);
    /* terraza: baranda de cristal a los costados y al frente */
    for(z=sz-3;z<=sz-2;z++){
      P(sx-1,y0,z);P(sx-1,y0+1,z,B.CRISTAL);
      P(sx+2,y0,z);P(sx+2,y0+1,z,B.CRISTAL);
    }
    if(k>0){P(sx,y0+1,sz-3,B.CRISTAL);P(sx+1,y0+1,sz-3,B.CRISTAL);}
    /* luz del descanso */
    if(k<CFG.pisos-1){
      P(sx,y0+3,sz-3,B.GLOW);P(sx+1,y0+3,sz-3,B.GLOW);
    }
  }
  /* azotea */
  for(x=sx-1;x<=sx+2;x++)for(z=sz-3;z<=sz+2;z++)P(x,yt,z);
  P(sx,yt,sz-3,B.GLOW);P(sx+1,yt,sz-3,B.GLOW);
  /* numero de piso luminoso sobre cada puerta */
  for(k=0;k<CFG.pisos;k++)P(sx+1,g0+k*H+2,sz-1,B.NEON);
  E.torre={yt:yt};
}

/* ---------------- la cabina ---------------- */
var CAB={ancho:0.95,pared:0.07,alto:2.35,puerta:0.50,desliz:0.45};
function construirCabina(s){
  var g=new THREE.Group();
  g.position.set(s.sx+1,s.g0,s.sz+1);
  var b=nuevoBuf(), A=CAB.ancho, P=CAB.pared, AL=CAB.alto, PU=CAB.puerta;
  var LIT=1, OSC=0.07;
  /* piso de tablon oscuro */
  caja(b,-A,-0.16,-A, A,0,A, [T.CONC,T.CONC,T.DWOOD,T.CONC,T.CONC,T.CONC], [OSC,OSC,LIT,OSC,OSC,OSC]);
  /* techo */
  caja(b,-A,AL,-A, A,AL+0.12,A, [T.CONC,T.CONC,T.CONC,T.MARBLE,T.CONC,T.CONC], [OSC,OSC,OSC,LIT,OSC,OSC]);
  /* lámpara del techo, mas ancha para que se note */
  caja(b,-0.38,AL-0.09,-0.38, 0.38,AL,0.38, T.GLOW, LIT);
  caja(b,-0.22,AL-0.12,-0.22, 0.22,AL-0.09,0.22, T.LANT, LIT);
  /* pared del fondo (z+), cara interior de madera */
  caja(b,-A,0,A-P, A,AL,A, [T.CONC,T.CONC,T.CONC,T.CONC,T.CONC,T.PLANK], [OSC,OSC,OSC,OSC,OSC,LIT]);
  /* pared izquierda (x-), cara interior de madera */
  caja(b,-A,0,-A, -A+P,AL,A-P, [T.PLANK,T.CONC,T.MARBLE,T.MARBLE,T.MARBLE,T.MARBLE], [LIT,OSC,LIT,LIT,LIT,LIT]);
  /* pared derecha (x+), cara interior de madera */
  caja(b,A-P,0,-A, A,AL,A-P, [T.CONC,T.PLANK,T.MARBLE,T.MARBLE,T.MARBLE,T.MARBLE], [OSC,LIT,LIT,LIT,LIT,LIT]);
  /* frente: jambas fijas y dintel */
  caja(b,-A,0,-A, -PU,AL,-A+P, T.MARBLE, LIT);
  caja(b,PU,0,-A, A,AL,-A+P, T.MARBLE, LIT);
  caja(b,-PU,2.15,-A, PU,AL,-A+P, T.MARBLE, LIT);
  caja(b,-0.62,2.02,-A+0.01, 0.62,2.14,-A+P, T.GLOW, LIT);   /* aviso luminoso sobre la puerta */
  /* barandal: tubo a lo largo de la pared izquierda y del fondo */
  var RL=1.02;
  caja(b,-A+P+0.02,RL,-A+P, -A+P+0.10,RL+0.08,A-P, T.GOLD, LIT);
  caja(b,-A+P,RL,A-P-0.12, A-0.30,RL+0.08,A-P-0.04, T.GOLD, LIT);
  for(var i=0;i<3;i++){
    var zz=-0.7+i*0.72;
    caja(b,-A+P+0.02,0,zz, -A+P+0.09,RL,zz+0.06, T.CONC, LIT);
  }
  caja(b,0.10,0,A-P-0.11, 0.17,RL,A-P-0.05, T.CONC, LIT);
  /* banco en el rincon del fondo, a la derecha */
  caja(b,0.46,0.40,0.16, A-P-0.02,0.47,0.84, T.PLANK, LIT);
  caja(b,0.52,0.10,0.22, A-P-0.06,0.40,0.34, T.DWOOD, LIT);
  caja(b,0.52,0.10,0.68, A-P-0.06,0.40,0.80, T.DWOOD, LIT);
  caja(b,A-P-0.10,0.47,0.16, A-P-0.04,0.95,0.84, T.PLANK, LIT);  /* respaldo */
  /* espejo en la pared del fondo, con marco */
  caja(b,-0.34,1.30,A-P-0.02, 0.34,1.94,A-P+0.01, T.GOLD, LIT);
  caja(b,-0.28,1.36,A-P-0.045, 0.28,1.88,A-P-0.02, T.TINT, LIT);
  /* panel de botones junto a la puerta (lado izquierdo al entrar) */
  caja(b,-0.80,0.95,-A+0.005, -0.46,1.66,-A+0.05, T.CONC, LIT);
  for(var k=0;k<CFG.pisos;k++){
    var by=1.02+k*0.145;
    caja(b,-0.74,by,-A-0.02, -0.68,by+0.06,-A+0.005, T.NEON, LIT);
  }
  caja(b,-0.64,1.10,-A-0.02, -0.50,1.34,-A+0.005, T.GLOW, LIT);   /* marcador del piso */
  var est=malla(b);
  if(est){est.name='elevador-cabina';g.add(est);}
  /* hojas de la puerta corrediza */
  var hb=nuevoBuf();
  caja(hb,0,0,-0.035, CAB.puerta,2.15,0.035, [T.MARBLE,T.MARBLE,T.MARBLE,T.MARBLE,T.MARBLE,T.MARBLE], LIT);
  caja(hb,CAB.puerta-0.16,1.00,0.035, CAB.puerta-0.10,1.34,0.055, T.GOLD, LIT);
  var h1=malla(hb);
  var hb2=nuevoBuf();
  caja(hb2,-CAB.puerta,0,-0.035, 0,2.15,0.035, [T.MARBLE,T.MARBLE,T.MARBLE,T.MARBLE,T.MARBLE,T.MARBLE], LIT);
  caja(hb2,-CAB.puerta+0.10,1.00,0.035, -CAB.puerta+0.16,1.34,0.055, T.GOLD, LIT);
  var h2=malla(hb2);
  var d1=new THREE.Group(), d2=new THREE.Group();
  if(h1){h1.name='elevador-hoja1';d1.add(h1);} if(h2){h2.name='elevador-hoja2';d2.add(h2);}
  d1.position.set(0,0,-A+0.06); d2.position.set(0,0,-A+0.06);
  g.add(d1); g.add(d2);
  scene.add(g);
  E.cabG=g; E.cabY=s.g0; E.hoja1=d1; E.hoja2=d2; E.y=s.g0;
}

/* ---------------- mando del elevador ---------------- */
function yPiso(k){return E.sitio.g0+k*CFG.altoPiso;}
function viajar(k){
  if(!E.sitio)return;
  E.estado='viaje';E.t=0;E.desde=E.y;E.hasta=yPiso(k);E.destino=k;
  E.dur=Math.max(0.75,Math.abs(E.hasta-E.desde)*CFG.segPorBloque);
  E.dir=E.hasta>E.desde?1:(E.hasta<E.desde?-1:0);
  sonido('arranque');
}
function abrirPuertas(){
  if(!E.sitio||E.estado==='viaje')return;
  if(E.estado==='abierto'){E.t=0;return;}
  E.estado='abriendo';E.t=0;E.pendiente=null;sonido('ding');
}
function cerrarPuertas(){
  if(!E.sitio||E.estado==='viaje')return;
  if(E.puerta<=0){E.estado='quieto';return;}
  E.estado='cerrando';E.t=0;
}
function pedir(k){
  if(!E.sitio)return false;
  k=Math.max(0,Math.min(CFG.pisos-1,k|0));
  if(E.estado==='viaje'){E.pendiente=k;return true;}
  if(k===E.piso){abrirPuertas();return true;}
  E.pendiente=k;
  if(E.puerta>0)cerrarPuertas();
  else{var d=E.pendiente;E.pendiente=null;viajar(d);}
  return true;
}
function paso(dt){
  if(!E.sitio)return;
  E.t+=dt;
  if(E.estado==='abriendo'){
    E.puerta=Math.min(1,E.puerta+dt/CFG.durPuerta);
    if(E.puerta>=1){E.puerta=1;E.estado='abierto';E.t=0;}
  }else if(E.estado==='abierto'){
    E.puerta=1;
    if(E.t>CFG.esperaAbierto&&!pasajeroDentro())cerrarPuertas();
  }else if(E.estado==='cerrando'){
    E.puerta=Math.max(0,E.puerta-dt/CFG.durPuerta);
    if(E.puerta<=0){
      E.puerta=0;E.estado='quieto';E.t=0;
      if(typeof E.pendiente==='number'&&E.pendiente!==E.piso){var d=E.pendiente;E.pendiente=null;viajar(d);}
    }
  }else if(E.estado==='viaje'){
    var k=Math.min(1,E.t/E.dur);
    var e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    E.y=E.desde+(E.hasta-E.desde)*e;
    if(k>=1){
      E.y=E.hasta;E.piso=E.destino;E.estado='quieto';E.t=0;E.puerta=0;
      if(typeof E.pendiente==='number'&&E.pendiente!==E.piso){var d2=E.pendiente;E.pendiente=null;viajar(d2);}
      else{E.pendiente=null;abrirPuertas();}
    }
  }
  for(var f=0;f<CFG.pisos;f++)puertaPiso(f,f===E.piso&&E.puerta>0.02&&E.estado!=='viaje');
  if(E.hoja1)E.hoja1.position.x=E.puerta*CAB.desliz;
  if(E.hoja2)E.hoja2.position.x=-E.puerta*CAB.desliz;
  if(E.cabG)E.cabG.position.y=E.y;
  sostenerJugador();
}

/* el jugador que va adentro no se cae ni atraviesa las paredes */
function enCabina(px,pz){
  var s=E.sitio;
  return px>s.sx+0.02&&px<s.sx+1.98&&pz>s.sz+0.02&&pz<s.sz+1.98;
}
function enHueco(px,pz){
  var s=E.sitio;
  return px>s.sx+0.02&&px<s.sx+1.98&&pz>s.sz-1.0&&pz<s.sz+1.98;
}
function pasajeroDentro(){
  if(!me||me.dead)return false;
  return enCabina(me.x,me.z)&&Math.abs(me.y-E.y)<1.2;
}
function sostenerJugador(){
  if(!me||me.dead||!E.sitio)return;
  var s=E.sitio;
  if(Math.abs(me.y-E.y)>=1.3)return;
  if(!enHueco(me.x,me.z))return;
  var enViaje=E.estado==='viaje';
  if(enViaje||E.puerta<0.45){
    var x0=s.sx+0.44,x1=s.sx+1.56,z0=s.sz+0.44,z1=s.sz+1.56;
    if(me.x<x0)me.x=x0; if(me.x>x1)me.x=x1;
    if(me.z<z0)me.z=z0; if(me.z>z1)me.z=z1;
  }
  if(enViaje||me.y<E.y+0.14){
    me.y=E.y;me.vy=0;me.ground=true;me.fly=false;me.peak=E.y;
  }
}

/* ---------------- avisos y sonido ---------------- */
var avisoEl=null;
function aviso(txt){
  if(!avisoEl){
    avisoEl=document.createElement('div');
    avisoEl.id='elevAviso';
    avisoEl.style.cssText='position:fixed;left:50%;top:26%;transform:translateX(-50%);z-index:41;'+
      'background:#000a;color:#fff;padding:8px 14px;border-radius:10px;font:800 15px system-ui,sans-serif;'+
      'pointer-events:none;opacity:0;transition:opacity .25s;text-align:center';
    document.body.appendChild(avisoEl);
  }
  avisoEl.textContent=txt;
  avisoEl.style.opacity=1;
  clearTimeout(avisoEl._t);
  avisoEl._t=setTimeout(function(){avisoEl.style.opacity=0;},2200);
}
var actxAudio=null;
function sonido(tipo){
  try{
    if(!actxAudio){
      var AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      actxAudio=new AC();
    }
    var a=actxAudio;if(a.state==='suspended')a.resume();
    var o=a.createOscillator(),g=a.createGain();
    o.connect(g);g.connect(a.destination);
    var t=a.currentTime;
    if(tipo==='ding'){
      o.type='sine';o.frequency.setValueAtTime(1180,t);
      g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.12,t+0.02);
      g.gain.exponentialRampToValueAtTime(0.0001,t+0.55);o.start(t);o.stop(t+0.6);
    }else if(tipo==='arranque'){
      o.type='sine';o.frequency.setValueAtTime(320,t);o.frequency.linearRampToValueAtTime(210,t+0.35);
      g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.05,t+0.05);
      g.gain.exponentialRampToValueAtTime(0.0001,t+0.4);o.start(t);o.stop(t+0.45);
    }else{
      o.type='square';o.frequency.setValueAtTime(760,t);
      g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.05,t+0.01);
      g.gain.exponentialRampToValueAtTime(0.0001,t+0.12);o.start(t);o.stop(t+0.14);
    }
  }catch(e){}
}

/* ---------------- panel de botones en pantalla ---------------- */
function montarPanel(){
  var d=document.createElement('div');
  d.id='elevUI';
  d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:78px;z-index:40;'+
    'display:none;flex-direction:column;gap:6px;align-items:center;touch-action:manipulation';
  var cab=document.createElement('div');
  cab.style.cssText='display:flex;gap:8px;align-items:center;background:#000b;border:3px solid #555;'+
    'border-radius:6px;padding:4px 10px;font:800 13px system-ui,sans-serif;color:#fff;letter-spacing:.5px';
  var piso=document.createElement('span');piso.id='elevPisoTxt';piso.textContent='PISO 1';
  var dir=document.createElement('span');dir.id='elevDirTxt';dir.style.cssText='color:#ffd400;font-size:12px';
  cab.appendChild(piso);cab.appendChild(dir);
  d.appendChild(cab);
  var fila=document.createElement('div');
  fila.style.cssText='display:flex;gap:6px';
  var btns=[];
  for(var k=0;k<CFG.pisos;k++){
    (function(kk){
      var b=document.createElement('button');
      b.textContent=String(kk+1);
      b.style.cssText='width:46px;height:44px;font:900 19px system-ui,sans-serif;color:#fff;'+
        'background:#c47a1a;border:3px solid #373737;border-radius:8px;touch-action:manipulation;padding:0';
      b.addEventListener('touchstart',function(e){e.preventDefault();pedir(kk);},{passive:false});
      b.addEventListener('click',function(e){e.preventDefault();pedir(kk);});
      fila.appendChild(b);btns.push(b);
    })(k);
  }
  d.appendChild(fila);
  document.body.appendChild(d);
  E.ui=d;E.uiPiso=piso;E.uiDir=dir;E.uiBtns=btns;
}
function actualizarUI(){
  if(!E.ui||!E.sitio||!me)return;
  var s=E.sitio;
  var dentro=enCabina(me.x,me.z)&&Math.abs(me.y-E.y)<2.4;
  var enTerraza=me.x>s.sx-1.3&&me.x<s.sx+3.3&&me.z>s.sz-3.4&&me.z<s.sz-0.4&&Math.abs(me.y-E.y)<2.4;
  var ver=!!(dentro||enTerraza);
  E.ui.style.display=ver?'flex':'none';
  if(!ver)return;
  E.uiPiso.textContent='PISO '+(E.piso+1)+'/'+CFG.pisos;
  var dir='';
  if(E.estado==='viaje')dir=E.dir>0?'▲ SUBIENDO':'▼ BAJANDO';
  else if(E.estado==='abierto'||E.estado==='abriendo')dir='◀▶ PUERTA ABIERTA';
  else if(E.estado==='cerrando')dir='◀▶ CERRANDO';
  else if(typeof E.pendiente==='number')dir='→ PISO '+(E.pendiente+1);
  E.uiDir.textContent=dir;
  for(var k=0;k<CFG.pisos;k++){
    var b=E.uiBtns[k];
    if(!b)continue;
    var actual=(k===E.piso);
    var pedido=(typeof E.pendiente==='number'&&E.pendiente===k);
    b.style.background=pedido?'#2f7fd1':(actual?'#2fd16a':'#c47a1a');
    b.style.borderColor=actual?'#fff':'#373737';
  }
}

/* ---------------- bucle ---------------- */
var ultimoT=0;
function bucle(){
  var t=performance.now();
  var dt=ultimoT?Math.min(0.1,(t-ultimoT)/1000):0.016;
  ultimoT=t;
  try{paso(dt);actualizarUI();}catch(e){}
  requestAnimationFrame(bucle);
}

/* ---------------- api pública ---------------- */
function api(){
  return {
    cargado:true,version:'elevador-2',
    pisos:CFG.pisos,
    irA:function(k){return pedir(k);},
    llamar:function(k){return pedir(k);},
    abrir:abrirPuertas,cerrar:cerrarPuertas,
    estado:function(){
      return {piso:E.piso+1,pisos:CFG.pisos,estado:E.estado,puerta:+E.puerta.toFixed(2),
        y:+E.y.toFixed(2),pasajero:pasajeroDentro(),
        sitio:E.sitio?{sx:E.sitio.sx,sz:E.sitio.sz,g0:E.sitio.g0}:null};
    },
    _debug:{E:E,me:function(){return me;}}
  };
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(esperarMotor,250);});
else setTimeout(esperarMotor,250);
})();
