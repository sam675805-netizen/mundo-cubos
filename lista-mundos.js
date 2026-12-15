/* Directorio de mundos de Mundo Cubos.
   Para agregar un mundo: agrega una entrada en lista.mundos y, si quieres que salga en una
   seccion, pon su clave en la categoria que le toque. Nada mas: index.html lee este archivo
   y dibuja el directorio, no hay listas escritas dentro de la pagina.
   Cada entrada: clave (lo que va despues de ?w=), nombre (lo que se ve), lugar (subtitulo),
   fecha (para la etiqueta "Nuevo"), portada (ruta de imagen o null para portada automatica),
   enlace (como se abre) y publicado (false = no aparece en el directorio, pero el enlace funciona).
   Jugar un mundo es solo abrir su enlace. Ver a otros jugadores en vivo es otra cosa y no
   depende de este archivo. */
window.LISTA_MUNDOS = {
  version: 1,
  categorias: [
    { nombre: 'Mundos del motor', mundos: ['principal','plano','islas','desierto','nieve','flotantes','pueblo'] },
    { nombre: 'Mundos de juego', mundos: ['mario','mario2','mario3','mario4','mario5','bob','re','futurista','montanas','inframundo','fortnite','dragonball','pocoyo','harry','panales','backyardigans','cs2','warframe','poe2','gtavi','deadlock'] }
  ],
  mundos: [
    { clave:'pueblo',        nombre:'Pueblo de Cubos',                    lugar:'Plaza, cine, restaurante y tienda', fecha:'2026-12-09', portada:null, enlace:'?w=pueblo',        publicado:true },
    { clave:'principal',     nombre:'Mundo principal',                    lugar:'Bosque, castillo y aldea',          fecha:'2026-12-09', portada:null, enlace:'?w=principal',     publicado:true },
    { clave:'plano',         nombre:'Mundo plano (construir)',            lugar:'Construir libre',                   fecha:'2026-12-09', portada:null, enlace:'?w=plano',         publicado:true },
    { clave:'flotantes',     nombre:'Islas flotantes',                    lugar:'Islas en el cielo',                 fecha:'2026-12-09', portada:null, enlace:'?w=flotantes',     publicado:true },
    { clave:'nieve',         nombre:'Mundo nevado',                       lugar:'Nieve, hielo y osos',               fecha:'2026-12-09', portada:null, enlace:'?w=nieve',         publicado:true },
    { clave:'desierto',      nombre:'Desierto',                           lugar:'Dunas, oasis y aldea',              fecha:'2026-12-09', portada:null, enlace:'?w=desierto',      publicado:true },
    { clave:'islas',         nombre:'Mundo de islas (aventura)',          lugar:'Aventura entre islas',              fecha:'2026-12-09', portada:null, enlace:'?w=islas',         publicado:true },
    { clave:'mario',         nombre:'Mario Kart',                         lugar:'Circuito, karts y 3 vueltas',       fecha:'2026-12-09', portada:null, enlace:'?w=mario',         publicado:true },
    { clave:'mario2',        nombre:'Mario Kart · Pista del desierto',    lugar:'Circuito del desierto, otro trazado',fecha:'2026-12-09', portada:null, enlace:'?w=mario2',        publicado:true },
    { clave:'mario3',        nombre:'Mario Kart · Sierpe',                lugar:'Curvas cerradas y horquilla · Difícil',fecha:'2026-12-15', portada:null, enlace:'?w=mario3',      publicado:true },
    { clave:'mario4',        nombre:'Mario Kart · Volcán',                lugar:'Chicane y paellas · Difícil',        fecha:'2026-12-15', portada:null, enlace:'?w=mario4',      publicado:true },
    { clave:'mario5',        nombre:'Mario Kart · Costa',                 lugar:'Ese suave junto al mar · Media',     fecha:'2026-12-15', portada:null, enlace:'?w=mario5',      publicado:true },
    { clave:'bob',           nombre:'Bob Esponja',                        lugar:'Fondo de Bikini, medusas y el Crustaceo', fecha:'2026-12-09', portada:null, enlace:'?w=bob',      publicado:true },
    { clave:'re',            nombre:'Resident Evil',                      lugar:'Mansión Spencer y calles oscuras',  fecha:'2026-12-09', portada:null, enlace:'?w=re',            publicado:true },
    { clave:'futurista',     nombre:'Mundo futurista',                    lugar:'Ciudad de neón, torres y maglev',   fecha:'2026-12-09', portada:null, enlace:'?w=futurista',     publicado:true },
    { clave:'montanas',      nombre:'Mundo Montañas',                     lugar:'Picos nevados, refugios y cima',    fecha:'2026-12-09', portada:null, enlace:'?w=montanas',      publicado:true },
    { clave:'inframundo',    nombre:'Inframundo',                         lugar:'Cavernas, lava y el trono',         fecha:'2026-12-09', portada:null, enlace:'?w=inframundo',    publicado:true },
    { clave:'fortnite',      nombre:'Isla Fortnite',                      lugar:'Isla, autobús, tormenta y #1',      fecha:'2026-12-09', portada:null, enlace:'?w=fortnite',      publicado:true },
    { clave:'dragonball',    nombre:'Dragón Ball',                        lugar:'Islas, esferas, nube y Shenron',    fecha:'2026-12-09', portada:null, enlace:'?w=dragonball',    publicado:true },
    { clave:'pocoyo',        nombre:'Mundo Pocoyó',                       lugar:'Pradera, fuente y picnic',          fecha:'2026-12-09', portada:null, enlace:'?w=pocoyo',        publicado:true },
    { clave:'harry',         nombre:'Harry Potter',                       lugar:'Castillo, Quidditch y bosque',      fecha:'2026-12-09', portada:null, enlace:'?w=harry',         publicado:true },
    { clave:'panales',       nombre:'Aventuras en pañales',               lugar:'Casa, patio y mesa gigante',        fecha:'2026-12-09', portada:null, enlace:'?w=panales',       publicado:true },
    { clave:'backyardigans', nombre:'Los Backyardigans',                  lugar:'Patio, pistas y tesoro pirata',     fecha:'2026-12-09', portada:null, enlace:'?w=backyardigans', publicado:true },
    { clave:'highland',      nombre:'Vereda de altura',                   lugar:'Vereda entre pinos, cuesta arriba', fecha:'2026-12-10', portada:null, enlace:'?w=highland',      publicado:false },
    { clave:'canyon',        nombre:'Paso del cañón',                     lugar:'Canon de arenisca y pasarelas',     fecha:'2026-12-10', portada:null, enlace:'?w=canyon',        publicado:false },
    { clave:'cs2',           nombre:'Counter-Strike',                     lugar:'Rondas 5v5, sitio de bomba y primera a 5', fecha:'2026-12-11', portada:null, enlace:'?w=cs2',      publicado:true },
    { clave:'warframe',      nombre:'Warframe',                           lugar:'Aguanta 5 oleadas y sal de la nave con vida', fecha:'2026-12-11', portada:null, enlace:'?w=warframe', publicado:true },
    { clave:'poe2',          nombre:'Path of Exile 2',                    lugar:'Mazmorra con botin y jefe',                fecha:'2026-12-11', portada:null, enlace:'?w=poe2',     publicado:true },
    { clave:'gtavi',         nombre:'GTA VI',                            lugar:'Ciudad, coche, tres misiones y policia',   fecha:'2026-12-11', portada:null, enlace:'?w=gtavi',    publicado:true },
    { clave:'deadlock',      nombre:'Deadlock',                             lugar:'Dos carriles, torretas, súbditos y 3 habilidades', fecha:'2026-12-11', portada:null, enlace:'?w=deadlock', publicado:true }
  ]
};
