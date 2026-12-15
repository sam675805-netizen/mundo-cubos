/* ============================================================================
   barras.js — registro por mundo para Mundo Cubos (v5, raíz).
   Registro puro: no toca el motor. Todo lo que el motor planta por su cuenta
   pasa por aquí y, si el mundo no lo declara, NO se planta (default NONE).
   Claves: M.barra, M.bots, M.mobsMotor, M.escena, M.drones, M.chat.
   ============================================================================ */
(function(){
'use strict';
var M=window.MUNDOS=window.MUNDOS||{};
M.barra=M.barra||{};
var B=M.barra;
/* herramientas: 16 pico, 17 hacha, 18 pala | bloques: 1 pasto, 2 tierra, 3 piedra,
   4 tronco, 5 hojas, 6 arena, 7 ladrillo, 8 cristal, 9 lana, 11 tablones,
   12 adoquín, 13 lámpara, 14 nieve, 19 ladrillo piedra, 20 mármol, 21 hormigón,
   22 cristal azul, 23 terracota, 24 oro, 25 madera oscura, 26 panel neón,
   27 antorcha, 28 linterna, 29 piedra luminosa, 30 puerta */
/* --- mundos del motor: declaran lo que ya tenían --- */
B.principal=[16,17,18,30,27,1,2,3,4];
B.plano=[16,17,18,27,11,12,8,22,24];
B.islas=[16,17,18,4,11,6,5,27,8];
B.desierto=[16,18,6,7,19,23,1,27,8];
B.nieve=[16,17,18,14,7,8,1,11,27];
B.flotantes=[16,17,18,4,8,11,5,22,27];
B.pueblo=[16,17,18,7,19,11,8,27,9];
/* --- mundos con barra propia de su módulo (aquí solo se apunta el hueco) --- */
B.futurista=[16,17,18,26,21,20,24,8,27];
B.re=[40,41,42,43,44,45,45,45,45];
B.mario=[];B.mario2=[];B.mario3=[];B.mario4=[];B.mario5=[];B.bob=[];B.fortnite=[];B.pocoyo=[];B.dragonball=[];B.harry=[900,901,902,903,904,0,0,0,0];B.backyardigans=[];B.panales=[];
/* --- bots del motor: por defecto NINGUNO --- */
M.bots=M.bots||{};
var POB={n:3,nombres:['Mateo','Valeria','Santiago'],mina:1,construye:1,vida:20};
M.bots.principal=POB;M.bots.plano=POB;M.bots.islas=POB;M.bots.desierto=POB;
M.bots.nieve=POB;M.bots.flotantes=POB;M.bots.pueblo=POB;
M.bots.re={n:3,nombres:['Jill','Carlos','Ada'],mina:0,construye:0,vida:20};
M.bots.mario={n:0};M.bots.mario2={n:0};M.bots.bob={n:0};M.bots.fortnite={n:0};
M.bots.futurista={n:0};M.bots.montanas={n:0};M.bots.inframundo={n:0};
M.bots.pocoyo={n:0};M.bots.dragonball={n:0};M.bots.harry={n:0};M.bots.backyardigans={n:0};M.bots.panales={n:0};
/* --- fauna del motor (vacas, cerdos, ovejas, aldeanos): por defecto NINGUNO --- */
M.mobsMotor=M.mobsMotor||{};
M.mobsMotor.principal=1;M.mobsMotor.plano=1;M.mobsMotor.islas=1;M.mobsMotor.desierto=1;
M.mobsMotor.nieve=1;M.mobsMotor.flotantes=1;M.mobsMotor.pueblo=1;
/* --- objetos de escena del motor (carteles del pueblo y drones): por defecto NINGUNO --- */
M.escena=M.escena||{};
M.escena.pueblo={letreros:1,drones:1};
/* --- dron por mundo --- */
/* --- accion de ataque del jugador por mundo: sin entrada, no hay boton --- */
M.accion=M.accion||{};
M.accion.re={boton:'Disparar',fn:'disparar'};
M.accion.fortnite={boton:'Disparar',fn:'disparar'};
M.accion.dragonball={boton:'Ki',fn:'disparar'};
/* --- dron por mundo --- */
M.drones=M.drones||{};
M.drones.pueblo={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:20,fasesDron:['suelo'],defiende:false};
M.drones.mario={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:24,fasesDron:['suelo','carrera','cuenta'],defiende:false};
M.drones.re={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:20,fasesDron:['suelo'],defiende:true,disparo:'disparar',municion:'municion'};
M.drones.fortnite={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:20,fasesDron:['suelo'],defiende:true,disparo:'disparar',municion:'municion'};
M.drones.futurista={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:20,fasesDron:['red'],defiende:true,disparo:'disparar',municion:'municion'};
M.drones.dragonball={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:20,fasesDron:['juego'],defiende:true,disparo:'disparar',municion:'municion'};
M.drones.harry={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:20,fasesDron:['juego'],defiende:true,disparo:'disparar',municion:'municion'};
M.drones.inframundo={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:20,fasesDron:['suelo'],defiende:false};
M.drones.montanas={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:20,fasesDron:['suelo'],defiende:false};
M.drones.backyardigans={api:'MUNDO_DRON',radioPeligro:10,segundosAviso:6,alturaMin:22,fasesDron:['juego'],defiende:true,disparo:'disparar',municion:'municion'};
M.drones.pocoyo={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:20,fasesDron:['juego'],defiende:false};
})();
