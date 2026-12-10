/* ============================================================================
   barras.js — barra de objetos por mundo para Mundo Cubos.
   Registro puro: no toca el motor. index.html lee window.MUNDOS.barra[WORLD]
   al arrancar y arma las 9 casillas de abajo con lo que ese mundo usa.
   Un mundo que no esté aquí usa la barra por defecto del motor.
   Ids de bloque/herramienta = TYPES de index.html.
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
B.principal=[16,17,18,30,27,1,2,3,4];
B.plano=[16,17,18,27,11,12,8,22,24];
B.islas=[16,17,18,4,11,6,5,27,8];
B.desierto=[16,18,6,7,19,23,1,27,8];
B.nieve=[16,17,18,14,7,8,1,11,27];
B.flotantes=[16,17,18,4,8,11,5,22,27];
B.pueblo=[16,17,18,7,19,11,8,27,9];
B.futurista=[16,17,18,26,21,20,24,8,27];
B.re=[16,17,18,30,28,7,19,11,27];
/* Qué mundos reciben los animales del motor (vacas, cerdos, ovejas y los
   aldeanos de la aldea). Por defecto NINGUNO: un mundo sin entrada aquí no
   recibe nada del motor. Se declara a propósito. */
M.mobsMotor=M.mobsMotor||{};
M.mobsMotor.principal=1;M.mobsMotor.plano=1;M.mobsMotor.islas=1;M.mobsMotor.desierto=1;
M.mobsMotor.nieve=1;M.mobsMotor.flotantes=1;M.mobsMotor.pueblo=1;
/* mundos que no son de construir: sin casillas de obra (la barra se oculta) */
B.mario=[];
B.mario2=[];
B.bob=[];
/* fortnite: sin casillas de obra del motor, su HUD manda */
B.fortnite=[];
})();
