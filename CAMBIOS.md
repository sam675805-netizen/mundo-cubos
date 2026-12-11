# Registro de cambios

Una linea por publicacion, en orden. No se reescribe el historial: se agrega al final.
Formato: fecha y hora (hora de Mexico) | archivo | que cambio | quien | sha256 del archivo servido | PROBADO o SIN PROBAR.
PROBADO = comprobado sobre la pagina servida: HTTP 200, sha256 del archivo servido igual al subido, y la pagina carga sin errores de JS.

2026-12-11 11:47 | iconos/ff/01-mochila.svg ... 17-puno.svg (17 archivos) | iconos nuevos del pad, copiados a iconos/ff/ | Instinct (agente publicador) | 17 archivos, 516-42.357 B; cada uno servido +1 byte (salto de linea final que anade el editor) | PROBADO
2026-12-11 11:47 | mapa.js | minimapa cuadrado (reemplaza el anterior) | Instinct (agente publicador) | 05015313fbf888b8c7e1fc1d47591a77c96f6b043a1e19a389b9df0cbc6fe1e3 | PROBADO
2026-12-11 11:47 | pad-final.js | pad con los glifos nuevos (94.491 B, quedo reemplazado el mismo dia) | Instinct (agente publicador) | 6f96ad3175509b6a83e0f9818fe8e8244767724ae43865d179c6eda3919ff4ad | PROBADO
2026-12-11 11:53 | index.html | regla #status centrada (left:50%;right:auto;transform:translateX(-50%)), el chip ya no pisa el boton de cerrar ni PICO; pad-final.js?v=55 y mapa.js?v=4 | Instinct (agente publicador) | caaaac3865766a0a2714c5b0154a64e50498b4274df7d1913b1b91fb8c2baace | PROBADO
2026-12-11 11:53 | pad-final.js | pad nuevo con hueco oculto para el boton propio de cada mundo (98.124 B), index subido a ?v=55 | Instinct (agente publicador) | 6499259e25ce570398dab6bda3873a9977d0af01c5ddb281f6f4d2c3bd86104c | PROBADO
2026-12-11 12:43 | iconos/ff/LEEME.txt | lista de los cinco paquetes de iconos guardados, con autor, licencia y enlace a la carpeta de Drive | Instinct (agente publicador) | 1898 B, servido en https://sam675805-netizen.github.io/mundo-cubos/iconos/ff/LEEME.txt | PROBADO
2026-12-11 17:25 | pad-final.js | pad de 21 botones: fila de armas 1,2,3,4 con glifo de arma; fuera CAJA, PISTOLA y CAMBIAR; AGACHADO fusionado en CUERPO; index a ?v=56 | hecho por el agente del pad, publicado por Instinct | 1c6965619283dcd822e58121921fca8b80cefc993ebc76e0c02cd28d388d39db | PROBADO
2026-12-11 17:25 | drones.js | panel de drones en rejilla, aviso al llamar y el dron aparece en cuadro; ?v=13 | hecho por el agente de rendimiento, publicado por Instinct | 3027fa48a7b796f544eb657506bd48840b78e774301983cb5ce34f2388cc2c1b | PROBADO
2026-12-11 17:25 | chat-instinct.js | botones CH / ME / GR en la cabecera y tamano guardado; ?v=34 | hecho por el agente de rendimiento, publicado por Instinct | 52e44ad436188663dcffc159138379b9fbba37aa2ff09b455db5fb9a0ac92fed | PROBADO
2026-12-11 17:25 | emotes-panel.js | los doce emotes se leen enteros en 800x360 y en 390x844; ?v=7 | hecho por el agente de rendimiento, publicado por Instinct | c9d36f0e0baf8d233b0ee650b17dbf5a78bb27e579f4e16cce0010867febe869 | PROBADO
2026-12-11 17:25 | index.html | union del paquete 1: pickSpawn con huecoLibreEnColumna y anillos, azar de reaparicion, desecharMob, linea de fps-contador y los tres cambios de camara (avisos 1RA/3RA/2DA, distancia 3,0 en 2DA, botones del selector); subidas a pad ?v=56, drones ?v=13, chat ?v=34, emotes ?v=7 | hecho por los agentes de rendimiento y personaje, publicado por Instinct | 7f3b1280c6b47d559be1ae42af2746e7432e0d5fdd84037d156856d038af420f | PROBADO
