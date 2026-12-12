/* ============================================================================
   mundo-deadlock.js — Mundo "Deadlock" para Mundo Cubos.
   Autocontenido: NO toca index.html, lobby.js, pad-final.js, mapa.js ni camara.js.
   Dos carriles, torretas, un héroe por bando, súbditos que avanzan solos y un
   núcleo al final de cada carril. Gana quien destruye el núcleo enemigo.
   Tres habilidades con recarga en botones propios + ataque en el pad.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__deadlockCargado)return;
M.__deadlockCargado=1;

var SX=320,SZ=320,SY=48;
var B={AIRE:0,PIEDRA:3,LADRILLO:7,ADOQUIN:12,HORMIGON:21,MARMOL:20,NEON:26,LAMPARA:13};
var ARENA={x0:120,x1:200,z0:120,z1:200};
var BASE_Y={x:160,z:196}, BASE_E={x:160,z:124};
var CARRIL_IZQ=138, CARRIL_DER=182;

/* ------------------------------ registro ---------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};
M.gen=M.gen||{};M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};
M.nombres.deadlock='Deadlock';
M.cielo.deadlock=0x2a1f3d;
M.noche.deadlock=0x120c1e;
M.semillas.deadlock=2002;
M.spawn.deadlock=[160,198];
M.lugares.deadlock={baseAzul:[BASE_Y.x,BASE_Y.z],baseRoja:[BASE_E.x,BASE_E.z],
 carrilIzq:[CARRIL_IZQ,160],carrilDer:[CARRIL_DER,160]};
M.yaGenerado.deadlock=true;
M.mobs.deadlock={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
M.bots=M.bots||{};M.bots.deadlock={n:0};

var HM=new Int16Array(SX*SZ);
function idx(x,z){return z*SX+x}

/* ================================ GENERADOR =============================== */
M.gen.deadlock=function(ctx){
 var W=ctx.world,IDX=ctx.idx,x,y,z;
 var H=22;
 W.fill(0);
 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function box(x0,y0,z0,x1,y1,z1,t){for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y,z,t)}
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var dentro=x>=ARENA.x0-2&&x<=ARENA.x1+2&&z>=ARENA.z0-2&&z<=ARENA.z1+2;
  if(dentro){
   for(y=H-6;y<H;y++)put(x,y,z,B.PIEDRA);
   put(x,H-1,z,(x+z)%7===0?B.ADOQUIN:B.HORMIGON);
  }else{
   for(y=0;y<H;y++)put(x,y,z,B.PIEDRA);
  }
 }
 /* muros del mapa */
 box(ARENA.x0,H,ARENA.z0,ARENA.x1,H+3,ARENA.z0,B.MARMOL);
 box(ARENA.x0,H,ARENA.z1,ARENA.x1,H+3,ARENA.z1,B.MARMOL);
 box(ARENA.x0,H,ARENA.z0,ARENA.x0,H+3,ARENA.z1,B.MARMOL);
 box(ARENA.x1,H,ARENA.z0,ARENA.x1,H+3,ARENA.z1,B.MARMOL);
 /* muro central que separa los dos carriles (deja hueco en el medio) */
 box(158,H,140,162,H+2,158,B.LADRILLO);
 box(158,H,172,162,H+2,184,B.LADRILLO);
 /* muros de cada carril: pasillo con recodos */
 box(150,H,150,150,H+2,166,B.HORMIGON);
 box(170,H,150,170,H+2,166,B.HORMIGON);
 box(128,H,170,128,H+2,186,B.HORMIGON);
 box(192,H,170,192,H+2,186,B.HORMIGON);
 /* decorado neón en las bases */
 box(BASE_Y.x-6,H,BASE_Y.z,BASE_Y.x+6,H,BASE_Y.z,B.NEON);
 box(BASE_E.x-6,H,BASE_E.z,BASE_E.x+6,H,BASE_E.z,B.NEON);
 for(z=ARENA.z0;z<=ARENA.z1;z++)for(x=ARENA.x0;x<=ARENA.x1;x++){
  var top=H-1;
  for(y=H;y<H+5;y++)if(W[IDX(x,y,z)])top=y;
  HM[idx(x,z)]=top+1;
 }
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++)if(x<ARENA.x0||x>ARENA.x1||z<ARENA.z0||z>ARENA.z1)HM[idx(x,z)]=H+3;
 return true;
};

/* ------------------------------ utilidades -------------------------------- */
function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function suelo(x,z){x=clamp(Math.floor(x),0,SX-1);z=clamp(Math.floor(z),0,SZ-1);return HM[idx(x,z)]}
function pitido(f,d,vol){
 try{
  if(!win.__dlAC)win.__dlAC=new (win.AudioContext||win.webkitAudioContext)();
  var a=win.__dlAC,o=a.createOscillator(),g=a.createGain();
  o.type='sawtooth';o.frequency.value=f;
  g.gain.setValueAtTime(vol||0.05,a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+(d||0.1));
  o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+(d||0.1));
 }catch(e){}
}

/* ================================ ESTADO ================================== */
var RT={listo:false,ultimo:0,frames:0,seg:0,err:0,escala:1,ticks:0,t0real:0,rapido:false};
var W=null,G=null,escena=null;
var fase='jugando';
var yo={vida:320,vidaMax:320,vivo:true,escudo:0,oro:0,nivel:1,atkCd:0,muertes:0};
var nucleoY={hp:1600,hpMax:1600,x:BASE_Y.x,z:BASE_Y.z,g:null};
var nucleoE={hp:1600,hpMax:1600,x:BASE_E.x,z:BASE_E.z,g:null};
var torres=[], subditos=[], heroes=[], proyectiles=[];
var HAB=[
 {k:'q',n:'ONDA',cd:8,t:0,dur:0.35,color:'#7ad7ff'},
 {k:'e',n:'ESCUDO',cd:14,t:0,dur:0,color:'#9fe3a1'},
 {k:'r',n:'TORMENTA',cd:26,t:0,dur:5,color:'#ffb84a'}
];
var oleadaT=6, oleadaN=0;

/* ============================== ESCENA 3D ================================= */
var GEO={};
function geo(){if(!GEO.b)GEO.b=new THREE.BoxGeometry(1,1,1);return GEO.b}
var MATS={};
function mat(c){if(!MATS[c])MATS[c]=new THREE.MeshBasicMaterial({color:c,fog:true});return MATS[c]}
function caja(w,h,d,c){var m=new THREE.Mesh(geo(),mat(c));m.scale.set(w,h,d);return m}
function texto(t,ancho){
 var cv=document.createElement('canvas');cv.width=256;cv.height=64;
 var g=cv.getContext('2d');
 g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,0,256,64);
 g.fillStyle='#fff';g.font='900 34px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillText(t,128,34);
 return new THREE.CanvasTexture(cv);
}
function torre(x,z,equipo){
 var g=new THREE.Group();
 var col=equipo==='AZUL'?0x4a8fe0:0xe0654a;
 var base=caja(2.2,1.2,2.2,0x2b3446);base.position.y=0.6;g.add(base);
 var cuerpo=caja(1.6,4.4,1.6,col);cuerpo.position.y=3.2;g.add(cuerpo);
 var punta=caja(1.1,1.1,1.1,0xffe066);punta.position.y=5.8;g.add(punta);
 g.position.set(x+.5,suelo(x,z),z+.5);
 G.add(g);
 return {x:x+.5,z:z+.5,y:suelo(x,z),hp:640,hpMax:640,equipo:equipo,g:g,cd:0,rango:13,dmg:26,viva:true};
}
function nucleo(x,z,equipo){
 var g=new THREE.Group();
 var col=equipo==='AZUL'?0x4a8fe0:0xe0654a;
 var base=caja(5,1,5,0x22283a);base.position.y=.5;g.add(base);
 var cuerpo=caja(3.2,3.6,3.2,col);cuerpo.position.y=2.8;g.add(cuerpo);
 var cima=caja(1.6,1.6,1.6,0xfff2a8);cima.position.y=5.2;g.add(cima);
 g.position.set(x+.5,suelo(x,z),z+.5);
 G.add(g);
 return g;
}
function heroe(x,z,equipo,nombre){
 var g=new THREE.Group();
 var col=equipo==='AZUL'?0x3d7bd6:0xd9743d;
 var cuerpo=caja(.7,1,1,.0+col);cuerpo.scale.set(.7,1,.5);cuerpo.position.y=1.05;g.add(cuerpo);
 var cabeza=caja(.5,.5,.5,0xe8bd93);cabeza.position.y=1.8;g.add(cabeza);
 var capa=caja(.9,1.1,.14,col);capa.position.set(0,1.1,.3);g.add(capa);
 var arma=caja(.12,.12,.9,0xdfe6ee);arma.position.set(.35,1.2,-.4);g.add(arma);
 g.position.set(x,suelo(x,z),z);
 G.add(g);
 return {x:x,z:z,y:suelo(x,z),equipo:equipo,nombre:nombre,hp:340,hpMax:340,vivo:true,g:g,cd:0,mira:0,yaw:0};
}
function subdito(x,z,equipo,pot){
 var g=new THREE.Group();
 var col=equipo==='AZUL'?0x6fa8ff:0xff8a6f;
 var cuerpo=caja(.46,.6,.36,col);cuerpo.position.y=.62;g.add(cuerpo);
 var cabeza=caja(.3,.3,.3,0xd9c9a8);cabeza.position.y=1.02;g.add(cabeza);
 g.position.set(x,suelo(x,z),z);
 G.add(g);
 return {x:x,z:z,y:suelo(x,z),equipo:equipo,hp:70+(pot||0),hpMax:70+(pot||0),vivo:true,g:g,cd:0,ruta:0,yaw:0};
}
/* rutas de cada carril (de base azul a base roja) */
function rutaCarril(izq){
 var cx=izq?CARRIL_IZQ:CARRIL_DER;
 return [[cx,186],[cx,172],[cx,160],[cx,148],[cx,136]];
}
/* las nubes del motor se ven como losas grises con cielo oscuro: se ocultan aqui */
var nubesOcultas=[];
function ocultarNubesMotor(){
 if(!escena)return;
 for(var i=0;i<escena.children.length;i++){
  var c=escena.children[i];
  if(c.type!=='Mesh'||!c.geometry||c.geometry.type!=='BoxGeometry')continue;
  if(!c.position||c.position.y<SY-2)continue;
  if(c.material&&c.material.fog===false&&c.visible){c.visible=false;nubesOcultas.push(c)}
 }
}
function mostrarNubesMotor(){
 for(var i=0;i<nubesOcultas.length;i++){try{nubesOcultas[i].visible=true}catch(e){}}
 nubesOcultas=[];
}
function crearEscena(){
 escena=W.camera.parent;
 G=new THREE.Group();escena.add(G);
 nucleoY.g=nucleo(BASE_Y.x,BASE_Y.z,'AZUL');
 nucleoE.g=nucleo(BASE_E.x,BASE_E.z,'ROJO');
 var spY=new THREE.Mesh(new THREE.PlaneGeometry(9,2.4),new THREE.MeshBasicMaterial({map:texto('TU NÚCLEO'),transparent:true,side:THREE.DoubleSide,fog:false}));
 spY.position.set(BASE_Y.x+.5,suelo(BASE_Y.x,BASE_Y.z)+7,BASE_Y.z);
 G.add(spY);
 var spE=new THREE.Mesh(new THREE.PlaneGeometry(9,2.4),new THREE.MeshBasicMaterial({map:texto('NÚCLEO ENEMIGO'),transparent:true,side:THREE.DoubleSide,fog:false}));
 spE.position.set(BASE_E.x+.5,suelo(BASE_E.x,BASE_E.z)+7,BASE_E.z);
 G.add(spE);
 torres=[];
 torres.push(torre(CARRIL_IZQ,176,'AZUL'));
 torres.push(torre(CARRIL_IZQ,150,'AZUL'));
 torres.push(torre(CARRIL_IZQ,144,'ROJO'));
 torres.push(torre(CARRIL_IZQ,170,'ROJO'));
 torres.push(torre(CARRIL_DER,176,'AZUL'));
 torres.push(torre(CARRIL_DER,150,'AZUL'));
 torres.push(torre(CARRIL_DER,144,'ROJO'));
 torres.push(torre(CARRIL_DER,170,'ROJO'));
 heroes=[];
 heroes.push(heroe(BASE_E.x-6,BASE_E.z+8,'ROJO','Heraldo'));
}

/* ================================ HUD ==================================== */
function crearHud(){
 if(document.getElementById('dlHud'))return;
 var d=document.createElement('div');
 d.id='dlHud';
 d.style.cssText='position:fixed;inset:0;z-index:7;pointer-events:none;font-family:system-ui,sans-serif;display:none';
 d.innerHTML=
  '<div style="position:absolute;left:50%;transform:translateX(-50%);top:calc(max(6px,env(safe-area-inset-top)) + 2px);'+
   'display:flex;flex-direction:column;gap:2px;align-items:center;background:#12081fcc;border:2px solid #ffffff33;'+
   'border-radius:10px;padding:3px 10px;color:#fff;font:900 11px system-ui;white-space:nowrap">'+
   '<div style="display:flex;gap:10px;align-items:center">'+
   '<span style="color:#7fb3ff">TU NÚCLEO <span id="dlNy">100%</span></span>'+
   '<span style="opacity:.6">·</span>'+
   '<span style="color:#ff9a7a">ENEMIGO <span id="dlNe">100%</span></span></div>'+
   '<div id="dlObj" style="font:800 10px system-ui;opacity:.92"></div></div>'+
  '<div id="dlMsg" style="position:absolute;left:50%;top:30%;transform:translateX(-50%);max-width:82vw;text-align:center;'+
   'color:#fff;font:900 15px system-ui;text-shadow:0 2px 6px #000;opacity:0;transition:opacity .25s"></div>'+
  '<div style="position:absolute;left:10px;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 78px);width:130px">'+
   '<div style="height:9px;background:#0009;border:2px solid #ffffff66;border-radius:6px;overflow:hidden">'+
   '<div id="dlVidaB" style="height:100%;width:100%;background:#4cd964"></div></div>'+
   '<div id="dlVidaT" style="color:#fff;font:900 10px system-ui;text-shadow:0 1px 2px #000;margin-top:2px">320</div></div>';
 document.body.appendChild(d);
 RT.hud=d;
 /* tres habilidades: botones propios con recarga visible */
 for(var i=0;i<3;i++){
  var b=document.createElement('button');
  b.id='dlHab'+i;
  b.style.cssText='position:fixed;z-index:9;width:56px;height:56px;border-radius:50%;border:3px solid #ffffff99;'+
   'background:#160f26cc;color:#fff;font:900 10px system-ui;touch-action:manipulation;display:none;padding:0;line-height:1.05;'+
   'left:calc(50% - 93px + '+(i*62)+'px);bottom:calc(max(8px,env(safe-area-inset-bottom)) + 8px)';
  b.innerHTML='<span style="display:block;font-size:13px">'+['Q','E','R'][i]+'</span><span style="font-size:8px">'+HAB[i].n+'</span>';
  b.dataset.i=i;
  b.addEventListener('pointerdown',function(e){
   e.preventDefault();e.stopPropagation();
   lanzarHab(+this.dataset.i);
  });
  document.body.appendChild(b);
 }
 var br=document.createElement('button');br.id='dlOtra';
 br.style.cssText='position:fixed;z-index:12;left:50%;top:62%;transform:translateX(-50%);padding:14px 26px;border-radius:12px;'+
  'border:3px solid #fff;background:#2d4a7a;color:#fff;font:900 16px system-ui;display:none;touch-action:manipulation';
 br.textContent='JUGAR OTRA VEZ';
 br.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();reiniciar()});
 document.body.appendChild(br);
 if(!document.getElementById('dlCss')){
  var st=document.createElement('style');st.id='dlCss';
  st.textContent='#hearts,#mm,#status,#bar,#wpHud,#hud,#plist,#tip{display:none!important}'+
   '#padF [data-k="picar"],#padF [data-k="curar"],#padF [data-k="cuerpo"],#padF [data-k="inventario"],'+
   '#padF [data-k="emotes"],#padF [data-k="w1"],#padF [data-k="w2"],#padF [data-k="w3"],#padF [data-k="w4"],'+
   '#padF [data-k="arma"],#padF [data-k="evolucion"],#padF [data-k="marcar"],#padF [data-k="apuntar"]{display:none!important}'+
   '#mcSalir2{left:8px!important;right:auto!important}';
  document.head.appendChild(st);
 }
}
function aviso(t,ms){
 var e=document.getElementById('dlMsg');if(!e)return;
 e.textContent=t;e.style.opacity='1';
 clearTimeout(aviso._t);
 aviso._t=setTimeout(function(){e.style.opacity='0'},ms||1500);
}
function pintarHud(){
 var ny=document.getElementById('dlNy'),ne=document.getElementById('dlNe');
 if(ny)ny.textContent=Math.max(0,Math.round(100*nucleoY.hp/nucleoY.hpMax))+'%';
 if(ne)ne.textContent=Math.max(0,Math.round(100*nucleoE.hp/nucleoE.hpMax))+'%';
 var o=document.getElementById('dlObj');
 if(o){
  var txt='';
  if(fase==='jugando')txt='Empuja el carril y tumba el núcleo rojo';
  else if(fase==='victoria')txt='Ganaste: núcleo enemigo destruido';
  else if(fase==='derrota')txt='Perdiste: tu núcleo cayó';
  o.textContent=txt;
 }
 var vb=document.getElementById('dlVidaB'),vt=document.getElementById('dlVidaT');
 if(vb){vb.style.width=Math.max(0,Math.min(100,100*yo.vida/yo.vidaMax))+'%';
  vb.style.background=yo.vida>200?'#4cd964':(yo.vida>90?'#ffd24a':'#ff4b3e')}
 if(vt)vt.textContent=Math.round(Math.max(0,yo.vida))+(yo.escudo>0?' +'+Math.round(yo.escudo):'');
 for(var i=0;i<3;i++){
  var b=document.getElementById('dlHab'+i);
  if(!b)continue;
  b.style.display=(fase==='jugando')?'block':'none';
  var h=HAB[i];
  if(h.t>0){b.style.opacity='.45';b.style.borderColor='#ffffff44';
   b.querySelector('span').textContent=Math.ceil(h.t)+'s'}
  else{b.style.opacity='1';b.style.borderColor='#ffffff99';
   b.querySelector('span').textContent=['Q','E','R'][i]}
 }
 var bo=document.getElementById('dlOtra');
 if(bo)bo.style.display=(fase==='victoria'||fase==='derrota')?'block':'none';
}

/* ============================== HABILIDADES =============================== */
function lanzarHab(i){
 if(fase!=='jugando'||!yo.vivo)return false;
 var h=HAB[i];
 if(h.t>0)return false;
 var m=W.me;
 h.t=h.cd;
 if(i===0){ /* ONDA: daño en cono corto delante */
  var dany=0;
  for(var j=0;j<subditos.length;j++){var s=subditos[j];
   if(s.vivo&&s.equipo==='ROJO'&&Math.hypot(s.x-m.x,s.z-m.z)<9){s.hp-=95;dany++;if(s.hp<=0)matarSubdito(s)}}
  for(j=0;j<heroes.length;j++){var e=heroes[j];
   if(e.vivo&&e.equipo==='ROJO'&&Math.hypot(e.x-m.x,e.z-m.z)<9){e.hp-=110;dany++}}
  for(j=0;j<torres.length;j++){var t=torres[j];
   if(t.viva&&t.equipo==='ROJO'&&Math.hypot(t.x-m.x,t.z-m.z)<9){t.hp-=80;dany++}}
  if(nucleoE&&Math.hypot(nucleoE.x-m.x,nucleoE.z-m.z)<10)nucleoE.hp-=70;
  aviso('ONDA: '+dany+' alcanzados',1200);
  pitido(420,.16,.06);
 }else if(i===1){ /* ESCUDO */
  yo.escudo=Math.min(160,yo.escudo+130);
  aviso('ESCUDO +130',1200);
  pitido(760,.14,.05);
 }else{ /* TORMENTA: daño en área durante 5 s */
  yo.tormenta=5;
  aviso('TORMENTA: 5 s de daño en área',1400);
  pitido(220,.3,.07);
 }
 pintarHud();
 return true;
}
function pasoTormenta(dt){
 if(!yo.tormenta)return;
 yo.tormenta-=dt;
 var m=W.me,i;
 for(i=0;i<subditos.length;i++){var s=subditos[i];
  if(s.vivo&&s.equipo==='ROJO'&&Math.hypot(s.x-m.x,s.z-m.z)<11){s.hp-=36*dt;if(s.hp<=0)matarSubdito(s)}}
 for(i=0;i<heroes.length;i++){var e=heroes[i];
  if(e.vivo&&e.equipo==='ROJO'&&Math.hypot(e.x-m.x,e.z-m.z)<11)e.hp-=30*dt}
 for(i=0;i<torres.length;i++){var t=torres[i];
  if(t.viva&&t.equipo==='ROJO'&&Math.hypot(t.x-m.x,t.z-m.z)<11){t.hp-=22*dt;if(t.hp<=0)matarTorre(t)}}
 if(nucleoE&&Math.hypot(nucleoE.x-m.x,nucleoE.z-m.z)<11)nucleoE.hp-=18*dt;
 if(yo.tormenta<=0)yo.tormenta=0;
}

/* =============================== COMBATE ================================= */
function matarSubdito(s){
 s.vivo=false;s.g.visible=false;
 if(s.equipo==='ROJO'){yo.oro+=18;yo.muertes++}
}
function matarTorre(t){
 t.viva=false;t.g.visible=false;
 aviso(t.equipo==='ROJO'?'¡Torreta enemiga destruida!':'¡Perdiste una torreta!',1800);
 pitido(t.equipo==='ROJO'?520:150,.25);
}
function atacar(){
 if(fase!=='jugando'||!yo.vivo)return false;
 if(yo.atkCd>0)return false;
 yo.atkCd=0.42;
 var m=W.me,i,mejor=null,md=1e9;
 for(i=0;i<subditos.length;i++){
  var s=subditos[i];if(!s.vivo||s.equipo!=='ROJO')continue;
  var d=Math.hypot(s.x-m.x,s.z-m.z);
  if(d<11&&d<md){md=d;mejor={tipo:'sub',o:s}}
 }
 for(i=0;i<heroes.length;i++){
  var e=heroes[i];if(!e.vivo||e.equipo!=='ROJO')continue;
  var d2=Math.hypot(e.x-m.x,e.z-m.z);
  if(d2<11&&d2<md){md=d2;mejor={tipo:'heroe',o:e}}
 }
 for(i=0;i<torres.length;i++){
  var t=torres[i];if(!t.viva||t.equipo!=='ROJO')continue;
  var d3=Math.hypot(t.x-m.x,t.z-m.z);
  if(d3<10&&d3<md){md=d3;mejor={tipo:'torre',o:t}}
 }
 if(nucleoE&&Math.hypot(nucleoE.x-m.x,nucleoE.z-m.z)<10&&md>9){mejor={tipo:'nucleo'};md=9}
 pitido(300,.05,.04);
 if(!mejor)return false;
 var dmg=32+yo.nivel*4;
 if(mejor.tipo==='sub'){mejor.o.hp-=dmg;if(mejor.o.hp<=0)matarSubdito(mejor.o)}
 else if(mejor.tipo==='heroe'){mejor.o.hp-=dmg;if(mejor.o.hp<=0){mejor.o.vivo=false;mejor.o.g.visible=false;mejor.o.respawn=18;yo.oro+=120;yo.nivel++;aviso('¡Héroe enemigo derrotado! Nivel '+yo.nivel,1800)}}
 else if(mejor.tipo==='torre'){mejor.o.hp-=dmg;if(mejor.o.hp<=0)matarTorre(mejor.o)}
 else if(mejor.tipo==='nucleo'){nucleoE.hp-=dmg}
 return true;
}

/* ============================== OLEADAS / IA ============================= */
function crearOleada(){
 oleadaN++;
 var pot=oleadaN*7;
 var i;
 var carriles=[CARRIL_IZQ,CARRIL_DER];
 for(var c=0;c<2;c++){
  for(i=0;i<2;i++){
   subditos.push(subdito(carriles[c]+(i?1.4:-1.4),BASE_Y.z-5,'AZUL',oleadaN*4));
   subditos.push(subdito(carriles[c]+(i?1.4:-1.4),BASE_E.z+5,'ROJO',pot));
  }
 }
 aviso('Oleada '+oleadaN,1200);
}
function avanzarSubdito(s,dt){
 var paso=2.6*dt;
 var objetivo=s.equipo==='AZUL'?nucleoE:nucleoY;
 var cerca=Math.abs(s.z-objetivo.z)<11;
 var nx=s.x,nz=s.z;
 if(cerca){
  var dx=objetivo.x-s.x,dz=objetivo.z-s.z,d=Math.hypot(dx,dz)||1;
  nx=s.x+dx/d*paso;nz=s.z+dz/d*paso;
 }else{
  var dy=(s.equipo==='AZUL')?-1:1;
  nz=s.z+dy*paso;
  var cx=s.x<160?CARRIL_IZQ:CARRIL_DER;
  if(Math.abs(s.x-cx)>0.8)nx=s.x+(cx>s.x?1:-1)*Math.min(1.2,paso);
 }
 var hA=suelo(s.x,s.z);
 if(Math.abs(suelo(nx,s.z)-hA)<=1.2)s.x=nx;
 if(Math.abs(suelo(s.x,nz)-hA)<=1.2)s.z=nz;
 s.y=suelo(s.x,s.z);
 s.yaw=dy<0?0:Math.PI;
 s.g.position.set(s.x,s.y,s.z);
 s.g.rotation.y=s.yaw;
}
function enemigoCerca(x,z,equipo,rango){
 var mejor=null,md=rango,i;
 for(i=0;i<subditos.length;i++){
  var s=subditos[i];
  if(!s.vivo||s.equipo===equipo)continue;
  var d=Math.hypot(s.x-x,s.z-z);
  if(d<md){md=d;mejor={tipo:'sub',o:s,d:d}}
 }
 for(i=0;i<torres.length;i++){
  var t=torres[i];
  if(!t.viva||t.equipo===equipo)continue;
  var d2=Math.hypot(t.x-x,t.z-z);
  if(d2<md){md=d2;mejor={tipo:'torre',o:t,d:d2}}
 }
 var nuc=equipo==='AZUL'?nucleoE:nucleoY;
 var d3=Math.hypot(nuc.x-x,nuc.z-z);
 if(d3<md){md=d3;mejor={tipo:'nucleo',o:nuc,d:d3}}
 for(i=0;i<heroes.length;i++){
  var h=heroes[i];
  if(!h.vivo||h.equipo===equipo)continue;
  var d4=Math.hypot(h.x-x,h.z-z);
  if(d4<md){md=d4;mejor={tipo:'heroe',o:h,d:d4}}
 }
 if(equipo==='ROJO'&&yo.vivo){
  var m=W.me;
  var d5=Math.hypot(m.x-x,m.z-z);
  if(d5<md){md=d5;mejor={tipo:'jugador',d:d5}}
 }
 return mejor;
}
function objetivoHeroe(x,z,equipo,rango){
 var mejor=null,md=rango,i;
 for(i=0;i<torres.length;i++){
  var t=torres[i];
  if(!t.viva||t.equipo===equipo)continue;
  var d=Math.hypot(t.x-x,t.z-z);
  if(d<md){md=d;mejor={tipo:'torre',o:t,d:d}}
 }
 var nuc=equipo==='AZUL'?nucleoE:nucleoY;
 var d3=Math.hypot(nuc.x-x,nuc.z-z);
 if(d3<md){md=d3;mejor={tipo:'nucleo',o:nuc,d:d3}}
 if(equipo==='ROJO'&&yo.vivo){
  var m=W.me,d5=Math.hypot(m.x-x,m.z-z);
  if(d5<md){md=d5;mejor={tipo:'jugador',d:d5}}
 }
 return mejor;
}
function pasoSubditos(dt){
 var i,j,s;
 for(i=0;i<subditos.length;i++){
  s=subditos[i];
  if(!s.vivo)continue;
  var nuc=s.equipo==='AZUL'?nucleoE:nucleoY;
  var dn=Math.hypot(nuc.x-s.x,nuc.z-s.z);
  var obj=dn<12?{tipo:'nucleo',o:nuc,d:dn}:enemigoCerca(s.x,s.z,s.equipo,6.5);
  if(obj){
   s.cd-=dt;
   if(s.cd<=0){
    s.cd=0.9;
    var dmg=6+(oleadaN*0.6);
    if(obj.tipo==='sub'){obj.o.hp-=dmg;if(obj.o.hp<=0)matarSubdito(obj.o)}
    else if(obj.tipo==='torre'){obj.o.hp-=dmg*1.1;if(obj.o.hp<=0)matarTorre(obj.o)}
    else if(obj.tipo==='nucleo'){obj.o.hp-=dmg*1.5}
    else if(obj.tipo==='heroe'){obj.o.hp-=dmg*0.8;if(obj.o.hp<=0){obj.o.vivo=false;obj.o.g.visible=false;obj.o.respawn=18}}
    else if(obj.tipo==='jugador'){daniarJugador(dmg*0.8,'súbdito')}
   }
   /* mirar al enemigo */
   var ax=obj.o?obj.o.x:W.me.x, az=obj.o?obj.o.z:W.me.z;
   s.g.rotation.y=Math.atan2(-(ax-s.x),-(az-s.z));
  }else avanzarSubdito(s,dt);
 }
}
function pasoHeroes(dt){
 for(var i=0;i<heroes.length;i++){
  var h=heroes[i];
  if(!h.vivo){
   h.respawn=(h.respawn||0)-dt;
   if(h.respawn<=0){
    h.vivo=true;h.hp=h.hpMax;h.g.visible=true;
    h.x=BASE_E.x-6;h.z=BASE_E.z+8;h.y=suelo(h.x,h.z);h.g.position.set(h.x,h.y,h.z);
   }
   continue;
  }
  var nucH=h.equipo==='AZUL'?nucleoE:nucleoY;
  var dnH=Math.hypot(nucH.x-h.x,nucH.z-h.z);
  var obj=dnH<14?{tipo:'nucleo',o:nucH,d:dnH}:objetivoHeroe(h.x,h.z,h.equipo,12);
  if(obj){
   h.cd-=dt;
   if(h.cd<=0){
    h.cd=1.1;
    var dmg=26;
    if(obj.tipo==='jugador')daniarJugador(dmg,'Heraldo');
    else if(obj.tipo==='sub'){obj.o.hp-=dmg;if(obj.o.hp<=0)matarSubdito(obj.o)}
    else if(obj.tipo==='torre'){obj.o.hp-=dmg*0.8;if(obj.o.hp<=0)matarTorre(obj.o)}
    else if(obj.tipo==='nucleo'){obj.o.hp-=dmg}
   }
   var ax=obj.o?obj.o.x:W.me.x, az=obj.o?obj.o.z:W.me.z;
   h.g.rotation.y=Math.atan2(-(ax-h.x),-(az-h.z));
  }else{
   /* empuja por el carril derecho hacia tu núcleo (sur) */
   var nz=h.z+2.4*dt;
   var cx=CARRIL_DER;
   var nx=h.x+(cx>h.x?1:-1)*Math.min(1.2,2.4*dt);
   var hA=suelo(h.x,h.z);
   if(Math.abs(suelo(nx,h.z)-hA)<=1.2)h.x=nx;
   if(Math.abs(suelo(h.x,nz)-hA)<=1.2)h.z=nz;
   h.y=suelo(h.x,h.z);
   h.g.position.set(h.x,h.y,h.z);
   h.g.rotation.y=0;
  }
 }
}
function pasoTorres(dt){
 for(var i=0;i<torres.length;i++){
  var t=torres[i];
  if(!t.viva)continue;
  t.cd-=dt;
  if(t.cd>0)continue;
  var obj=enemigoCerca(t.x,t.z,t.equipo,t.rango);
  if(!obj)continue;
  t.cd=1.3;
  if(obj.tipo==='jugador'){daniarJugador(t.dmg,'torreta');t.g.rotation.y=Math.atan2(-(W.me.x-t.x),-(W.me.z-t.z))}
  else if(obj.tipo==='sub'){obj.o.hp-=t.dmg;if(obj.o.hp<=0)matarSubdito(obj.o)}
  else if(obj.tipo==='heroe'){obj.o.hp-=t.dmg;if(obj.o.hp<=0){obj.o.vivo=false;obj.o.g.visible=false;obj.o.respawn=18}}
  else if(obj.tipo==='nucleo'){obj.o.hp-=t.dmg}
 }
}
function daniarJugador(d,quien){
 if(!yo.vivo||fase!=='jugando')return;
 if(yo.escudo>0){
  var abs=Math.min(yo.escudo,d);
  yo.escudo-=abs;d-=abs;
 }
 if(d>0)yo.vida-=d;
 if(yo.vida<=0){
  yo.vida=0;yo.vivo=false;
  aviso('Caíste · reapareces en 4 s',2000);
  pitido(150,.3);
  yo.respawn=4;
 }
 pintarHud();
}

/* ================================ PARTIDA ================================= */
function reiniciar(){
 fase='jugando';
 yo.vida=yo.vidaMax;yo.vivo=true;yo.escudo=0;yo.oro=0;yo.nivel=1;yo.atkCd=0;yo.muertes=0;yo.tormenta=0;yo.respawn=0;
 nucleoY.hp=nucleoY.hpMax;nucleoE.hp=nucleoE.hpMax;
 oleadaN=0;oleadaT=5;
 var i;
 for(i=0;i<subditos.length;i++){try{G.remove(subditos[i].g)}catch(e){}}
 subditos=[];
 for(i=0;i<torres.length;i++){
  var t=torres[i];t.viva=true;t.hp=t.hpMax;t.g.visible=true;
 }
 for(i=0;i<heroes.length;i++){
  var h=heroes[i];h.vivo=true;h.hp=h.hpMax;h.g.visible=true;
  h.x=BASE_E.x-6;h.z=BASE_E.z+8;h.y=suelo(h.x,h.z);h.g.position.set(h.x,h.y,h.z);
 }
 for(i=0;i<HAB.length;i++)HAB[i].t=0;
 var me=W.me;
 me.x=BASE_Y.x+.5;me.z=BASE_Y.z+.5;me.y=suelo(me.x,me.z);
 me.vx=me.vy=me.vz=0;me.peak=me.y;me.yaw=0;me.pitch=-0.05;
 try{W.setCamView(0)}catch(e){}
 pintarHud();
}
function paso(dt){
 RT.frames++;RT.seg+=dt;
 try{if(W.brk&&W.brk.holding)W.brk.holding=false}catch(e){}
 if(W.me.hp<20)W.me.hp=20;
 var i;
 if(fase==='jugando'){
  oleadaT-=dt;
  if(oleadaT<=0){crearOleada();oleadaT=26}
  if(yo.atkCd>0)yo.atkCd-=dt;
  for(i=0;i<HAB.length;i++)if(HAB[i].t>0)HAB[i].t=Math.max(0,HAB[i].t-dt);
  if(!yo.vivo){
   yo.respawn-=dt;
   if(yo.respawn<=0){
    yo.vivo=true;yo.vida=yo.vidaMax;yo.escudo=0;
    var me=W.me;
    me.x=BASE_Y.x+.5;me.z=BASE_Y.z+.5;me.y=suelo(me.x,me.z);me.vx=me.vy=me.vz=0;
    aviso('De vuelta en la base',1400);
   }
  }
  pasoSubditos(dt);
  pasoHeroes(dt);
  pasoTorres(dt);
  pasoTormenta(dt);
  if(nucleoE.hp<=0){nucleoE.hp=0;fase='victoria';aviso('¡Núcleo enemigo destruido!',3000);pitido(880,.4)}
  else if(nucleoY.hp<=0){nucleoY.hp=0;fase='derrota';aviso('Tu núcleo cayó',3000);pitido(120,.5)}
 }
 pintarHud();
}

/* ============================== ENGANCHES ================================= */
var disparoOrig=null;
function instalarPad(){
 var a=win.__accion=win.__accion||{};
 if(a.disparar&&!a.__dl){disparoOrig=a.disparar;a.disparar=function(){return atacar()};a.disparar.__dl=1}
 win.__mcMunicion={
  leer:function(){return {mano:Math.max(0,3-0),mochila:0,manoMax:3}},
  cargar:function(){return false}
 };
}
function quitarPad(){
 try{
  var a=win.__accion;
  if(a&&a.disparar&&a.disparar.__dl&&disparoOrig)a.disparar=disparoOrig;
 }catch(e){}
 try{delete win.__mcMunicion}catch(e){}
}
function limpiar(){
 RT.listo=false;
 if(RT.nubesT){clearInterval(RT.nubesT);RT.nubesT=0}
 mostrarNubesMotor();
 quitarPad();
 var ids=['dlHud','dlOtra','dlHab0','dlHab1','dlHab2'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&e.parentNode)e.parentNode.removeChild(e)}
 var css=document.getElementById('dlCss');if(css&&css.parentNode)css.parentNode.removeChild(css);
 if(G&&escena){try{escena.remove(G)}catch(e){}}
 G=null;subditos=[];torres=[];heroes=[];
}
function jugando(){
 try{
  var nm=document.getElementById('nm');
  if(!nm||getComputedStyle(nm).display!=='none')return false;
  if(document.body.classList.contains('lb-on'))return false;
  return true;
 }catch(e){return false}
}
function iniciar(){
 if(RT.listo)return;
 if(!win.__w||!win.THREE)return;
 W=win.__w;
 if(!W.camera||!W.camera.parent)return;
 RT.listo=true;
 try{
  crearEscena();crearHud();instalarPad();reiniciar();
  ocultarNubesMotor();
  if(!RT.nubesT)RT.nubesT=setInterval(ocultarNubesMotor,2000);
 }catch(e){RT.err=1;try{console.warn('[deadlock] arranque a medias',e&&e.message)}catch(e2){}}
}
function tick(ts){
 var dt=RT.ultimo?Math.min(0.05,(ts-RT.ultimo)/1000):0.016;
 RT.ultimo=ts;
 try{
  var w=win.__w;
  if(w&&w.WORLD==='deadlock'){
   W=w;
   if(jugando()){
    if(!RT.listo)iniciar();
    if(RT.listo){
     var h=document.getElementById('dlHud');if(h)h.style.display='block';
     RT.ticks++;if(!RT.t0real)RT.t0real=ts;
     if(!RT.rapido){
      var rep=RT.escala>1?Math.min(12,RT.escala):1;
      for(var q=0;q<rep;q++)paso(dt);
     }
    }
   }else{
    var h2=document.getElementById('dlHud');if(h2)h2.style.display='none';
    for(var i=0;i<3;i++){var b=document.getElementById('dlHab'+i);if(b)b.style.display='none'}
    var bo=document.getElementById('dlOtra');if(bo)bo.style.display='none';
   }
  }else if(RT.listo)limpiar();
 }catch(e){if(!RT.err){RT.err=1;try{console.warn('[deadlock]',e)}catch(_){}}}
 win.requestAnimationFrame(tick);
}

/* ============================ API DE PRUEBAS ============================= */
win.DEADLOCK={
 version:'1.0',
 estado:function(){
  return {
   fase:fase,vida:+yo.vida.toFixed(1),vivo:yo.vivo,escudo:+yo.escudo.toFixed(1),
   nivel:yo.nivel,oro:yo.oro,muertes:yo.muertes,
   nucleoYo:+nucleoY.hp.toFixed(0),nucleoEnemigo:+nucleoE.hp.toFixed(0),
   torresVivas:torres.filter(function(t){return t.viva}).length,
   torresEnemigas:torres.filter(function(t){return t.viva&&t.equipo==='ROJO'}).length,
   subditos:subditos.filter(function(s){return s.vivo}).length,
   hab:HAB.map(function(h){return {k:h.k,t:+h.t.toFixed(1),cd:h.cd}}),
   oleada:oleadaN,atkCd:+yo.atkCd.toFixed(2),tormenta:+(yo.tormenta||0).toFixed(1),
   jugador:win.__w?{x:+win.__w.me.x.toFixed(1),y:+win.__w.me.y.toFixed(1),z:+win.__w.me.z.toFixed(1),yaw:+win.__w.me.yaw.toFixed(2)}:null,
   hud:!!(document.getElementById('dlHud')&&document.getElementById('dlHud').style.display==='block')
  };
 },
 iniciar:iniciar,reiniciar:reiniciar,atacar:atacar,hab:lanzarHab,
 poner:function(x,z,y){var m=win.__w.me;m.x=x;m.z=z;m.y=(y!=null?y:suelo(x,z));m.vx=m.vy=0;m.peak=m.y;return this.estado()},
 mirar:function(yaw,pitch){var m=win.__w.me;m.yaw=yaw;if(pitch!=null)m.pitch=pitch;return m.yaw},
 simular:function(n,dt){var d=dt||1/30;for(var i=0;i<n;i++)paso(d);RT.ultimo=0;return this.estado()},
 oleada:function(){crearOleada();return this.estado()},
 danar:function(n){daniarJugador(n,'prueba');return this.estado()},
 velocidad:function(n){RT.escala=Math.max(1,Math.min(12,n|0));return RT.escala},
 fpsReset:function(){RT.frames=0;RT.seg=0;RT.ticks=0;RT.t0real=performance.now();return 1},
 fps:function(){
  var reales=RT.t0real?((performance.now()-RT.t0real)/1000):0;
  return {pasos:RT.frames||0,segundos:+(RT.seg||0).toFixed(2),
   porSegundo:+(((RT.frames||0)/Math.max(0.001,RT.seg||0))).toFixed(1),
   cuadrosReales:RT.ticks||0,segundosReales:+reales.toFixed(2),
   fpsReales:+(reales>0.5?((RT.ticks||0)/reales):0).toFixed(1)};
 },
 /* partida completa: empuja y gana, y luego se queda atrás y pierde */
 medir:function(){
  RT.rapido=true;
  var r={},i;
  reiniciar();
  /* ganar: avanzar por el carril y golpear hasta tirar el núcleo */
  var pasos=0;
  while(fase==='jugando'&&pasos<9000){
   pasos++;
   var s=this.estado();
   if(s.vivo){
    /* empujar hasta el núcleo enemigo por el carril derecho */
    var m=win.__w.me;
    var nz=m.z-1.4;
    var nx=m.x+((CARRIL_DER>m.x?1:-1)*Math.min(1.0,1.4));
    if(nz>BASE_E.z+2){
     if(Math.abs(suelo(nx,nz)-suelo(m.x,m.z))<=1.2){m.x=nx;m.z=nz;m.y=suelo(nx,nz)}
    }else{
     var dx=BASE_E.x-m.x,dz=BASE_E.z-m.z,d=Math.hypot(dx,dz)||1;
     if(d>6){m.x+=dx/d*1.4;m.z+=dz/d*1.4;m.y=suelo(m.x,m.z)}
    }
    atacar();
    if(pasos%30===0)this.hab(0);
    if(pasos%70===0)this.hab(2);
   }
   paso(1/30);
  }
  r.ganar={fase:fase,pasos:pasos,nucleoEnemigo:+nucleoE.hp.toFixed(0),nucleoYo:+nucleoY.hp.toFixed(0),torresEnemigas:torres.filter(function(t){return t.viva&&t.equipo==='ROJO'}).length};
  /* perder: quedarse quieto en la base */
  reiniciar();
  pasos=0;
  while(fase==='jugando'&&pasos<9000){pasos++;paso(1/30)}
  r.perder={fase:fase,pasos:pasos,nucleoYo:+nucleoY.hp.toFixed(0),oleada:oleadaN};
  RT.rapido=false;
  return r;
 }
};

/* --------------------- miniatura del menú (window.PORTADAS) --------------- */
(function(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.deadlock)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var sk=g.createLinearGradient(0,0,0,150);
  sk.addColorStop(0,'#3b2b57');sk.addColorStop(.55,'#241a3a');sk.addColorStop(1,'#120c1e');
  g.fillStyle=sk;g.fillRect(0,0,320,150);
  /* dos carriles en perspectiva, anchos y claros */
  function carril(x0,x1){
   g.fillStyle='#4a4068';
   g.beginPath();g.moveTo(x0-34,150);g.lineTo(x1-9,34);g.lineTo(x1+9,34);g.lineTo(x0+34,150);g.closePath();g.fill();
   g.strokeStyle='#6d5f93';g.lineWidth=2;g.stroke();
  }
  carril(96,140);carril(224,180);
  /* núcleos: uno azul abajo, uno rojo arriba */
  g.fillStyle='#3d7bd6';g.fillRect(136,118,48,26);
  g.fillStyle='#7fb3ff';g.fillRect(150,108,20,14);
  g.fillStyle='#e0654a';g.fillRect(136,8,48,26);
  g.fillStyle='#ffb3a0';g.fillRect(150,14,20,14);
  /* torretas grandes */
  function torre(x,y,base,brillo){
   g.fillStyle='#1d2233';g.fillRect(x-13,y+10,26,7);
   g.fillStyle=base;g.fillRect(x-9,y-26,18,38);
   g.fillStyle=brillo;g.fillRect(x-7,y-36,14,12);
  }
  torre(80,104,'#3d7bd6','#ffe066');
  torre(240,104,'#3d7bd6','#ffe066');
  torre(120,44,'#e0654a','#ffe066');
  torre(200,44,'#e0654a','#ffe066');
  /* súbditos */
  g.fillStyle='#6fa8ff';
  g.fillRect(66,120,9,13);g.fillRect(92,132,9,13);g.fillRect(54,138,9,12);
  g.fillStyle='#ff8a6f';
  g.fillRect(226,58,9,13);g.fillRect(248,44,9,13);g.fillRect(206,32,9,12);
  /* héroe con capa en el carril izquierdo */
  g.fillStyle='#9fc3ff';g.fillRect(84,84,14,22);
  g.fillStyle='#e8bd93';g.fillRect(88,74,8,8);
  g.fillStyle='#ffd24a';g.fillRect(100,90,4,18);
  /* destello de habilidad */
  g.strokeStyle='#ffb84a';g.lineWidth=3;
  g.beginPath();g.arc(120,96,26,0.2,2.2);g.stroke();
  win.PORTADAS.deadlock=cv.toDataURL('image/jpeg',0.82);
 }catch(e){}
})();

/* ------------------------------ arranque -------------------------------- */
(function(){
 if(typeof document==='undefined')return;
 function empezar(){try{win.requestAnimationFrame(tick)}catch(e){}}
 if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(empezar,0);
 else document.addEventListener('DOMContentLoaded',function(){setTimeout(empezar,0)});
})();

})();
