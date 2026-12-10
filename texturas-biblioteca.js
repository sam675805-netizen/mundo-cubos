/*!
 * texturas-biblioteca.js - Mundo Cubos
 * Biblioteca de texturas por tipo de bloque, con variantes.
 *
 *   __texturas.tipos()                  -> los tipos, con sus variantes (sin bajar nada)
 *   __texturas.abrir('piedra')          -> baja SOLO la hoja de ese tipo
 *   __texturas.elegir('piedra','piedra-004') -> aplica esa variante y la recuerda
 *   __texturas.elegida('piedra')        -> variante puesta, o null
 *   __texturas.quitar('piedra')         -> vuelve al motor en ese tipo
 *   __texturas.lista() / poner(id) / actual()  -> los cuatro juegos completos, como atajos
 *
 * Al arrancar no baja ninguna hoja. Solo baja las de los tipos que el jugador
 * ya habia elegido (para devolverle su mundo como lo dejo) y el atlas del
 * atajo si tenia uno puesto.
 *
 * Todo el catalogo (tipos, nombres, origenes, licencias) va dentro de este
 * archivo; las hojas son PNG aparte y solo se piden al abrir un tipo.
 */
(function () {
  'use strict';

  var KEY_SET = 'mc_texturas';
  var KEY_TIPOS = 'mc_texturas_tipos';
  var AT = 6, COLS = 8;

  var CATALOGO = [{"id":"pasto","nombre":"Pasto","celdas":[0,1],"hoja":"hoja-pasto.png","n":4,"v":[["pasto-000","Grassy rocky terrain","luke100000","https://luke100000.itch.io/textures"],["pasto-001","Grass005 (ambientCG)","ambientcg","https://ambientcg.com/view?id=Grass005"],["pasto-002","Kenney casilla 0","kenney","https://kenney.nl/assets/voxel-pack"],["pasto-003","Kenney casilla 1","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"tierra","nombre":"Tierra","celdas":[2],"hoja":"hoja-tierra.png","n":4,"v":[["tierra-000","Cracked dry mud smooth","luke100000","https://luke100000.itch.io/textures"],["tierra-001","Demolition rubble smooth","luke100000","https://luke100000.itch.io/textures"],["tierra-002","dirt (Poly Haven)","polyhaven","https://polyhaven.com/a/dirt"],["tierra-003","Kenney casilla 2","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"piedra","nombre":"Piedra","celdas":[3],"hoja":"hoja-piedra.png","n":17,"v":[["piedra-000","Ancient granite wall smooth 1","luke100000","https://luke100000.itch.io/textures"],["piedra-001","Chipped coral stone wall","luke100000","https://luke100000.itch.io/textures"],["piedra-002","Chipped rock wall smooth","luke100000","https://luke100000.itch.io/textures"],["piedra-003","Cracked stone wall smooth","luke100000","https://luke100000.itch.io/textures"],["piedra-004","Crumbling rustic stone wall smooth","luke100000","https://luke100000.itch.io/textures"],["piedra-005","Earthy rock wall smooth 1","luke100000","https://luke100000.itch.io/textures"],["piedra-006","Embedded rock wall sharp","luke100000","https://luke100000.itch.io/textures"],["piedra-007","Eroded coastal rock wall","luke100000","https://luke100000.itch.io/textures"],["piedra-008","Eroded orange boulder smooth","luke100000","https://luke100000.itch.io/textures"],["piedra-009","Large gravel bright","luke100000","https://luke100000.itch.io/textures"],["piedra-010","Mossy coastal rocks 1","luke100000","https://luke100000.itch.io/textures"],["piedra-011","Old rustic stone wall sharp 1","luke100000","https://luke100000.itch.io/textures"],["piedra-012","Red desert rock bright 1","luke100000","https://luke100000.itch.io/textures"],["piedra-013","Stacked stone wall smooth 1","luke100000","https://luke100000.itch.io/textures"],["piedra-014","Stained brown rock wall smooth","luke100000","https://luke100000.itch.io/textures"],["piedra-015","gray_rocks (Poly Haven)","polyhaven","https://polyhaven.com/a/gray_rocks"],["piedra-016","Kenney casilla 3","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"tronco","nombre":"Tronco","celdas":[4,5],"hoja":"hoja-tronco.png","n":7,"v":[["tronco-000","Dark smooth bark sharp","luke100000","https://luke100000.itch.io/textures"],["tronco-001","Dry willow bark rough","luke100000","https://luke100000.itch.io/textures"],["tronco-002","Knotted tree bark 1","luke100000","https://luke100000.itch.io/textures"],["tronco-003","Plane tree bark bright","luke100000","https://luke100000.itch.io/textures"],["tronco-004","bark_brown_01 (Poly Haven)","polyhaven","https://polyhaven.com/a/bark_brown_01"],["tronco-005","Kenney casilla 4","kenney","https://kenney.nl/assets/voxel-pack"],["tronco-006","Kenney casilla 5","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"hojas","nombre":"Hojas","celdas":[6],"hoja":"hoja-hojas.png","n":4,"v":[["hojas-000","Forest mud leaves","luke100000","https://luke100000.itch.io/textures"],["hojas-001","Leafy garden stone path smooth","luke100000","https://luke100000.itch.io/textures"],["hojas-002","Moss002 (ambientCG)","ambientcg","https://ambientcg.com/view?id=Moss002"],["hojas-003","Kenney casilla 6","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"arena","nombre":"Arena","celdas":[7],"hoja":"hoja-arena.png","n":3,"v":[["arena-000","Damp coastal sand","luke100000","https://luke100000.itch.io/textures"],["arena-001","Ground093C (ambientCG)","ambientcg","https://ambientcg.com/view?id=Ground093C"],["arena-002","Kenney casilla 7","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"ladrillo","nombre":"Ladrillo","celdas":[8],"hoja":"hoja-ladrillo.png","n":22,"v":[["ladrillo-000","Beige mortar bricks etched","luke100000","https://luke100000.itch.io/textures"],["ladrillo-001","Broken medieval bricks weathered 1","luke100000","https://luke100000.itch.io/textures"],["ladrillo-002","Clean orange industrial bricks sharp 1","luke100000","https://luke100000.itch.io/textures"],["ladrillo-003","Clean white city bricks bright","luke100000","https://luke100000.itch.io/textures"],["ladrillo-004","Cracked red brick wall sharp","luke100000","https://luke100000.itch.io/textures"],["ladrillo-005","Crumbling brick floor smooth","luke100000","https://luke100000.itch.io/textures"],["ladrillo-006","Crumbling plaster bricks smooth 1","luke100000","https://luke100000.itch.io/textures"],["ladrillo-007","Crumbling red brick wall bright 1","luke100000","https://luke100000.itch.io/textures"],["ladrillo-008","Damaged random bricks smooth","luke100000","https://luke100000.itch.io/textures"],["ladrillo-009","Dirty medieval bricks bright 1","luke100000","https://luke100000.itch.io/textures"],["ladrillo-010","Dirty medieval bricks bright 2","luke100000","https://luke100000.itch.io/textures"],["ladrillo-011","Industrial factory bricks weathered","luke100000","https://luke100000.itch.io/textures"],["ladrillo-012","Modern brick wall sharp 1","luke100000","https://luke100000.itch.io/textures"],["ladrillo-013","Modern brick wall sharp 2","luke100000","https://luke100000.itch.io/textures"],["ladrillo-014","Modern red brick wall rough 1","luke100000","https://luke100000.itch.io/textures"],["ladrillo-015","Overgrown brick pavement sharp 1","luke100000","https://luke100000.itch.io/textures"],["ladrillo-016","Overgrown brick pavement sharp 2","luke100000","https://luke100000.itch.io/textures"],["ladrillo-017","Patterned plaster bricks sharp","luke100000","https://luke100000.itch.io/textures"],["ladrillo-018","Sloppy yellow bricks etched","luke100000","https://luke100000.itch.io/textures"],["ladrillo-019","Weathered red brick floor","luke100000","https://luke100000.itch.io/textures"],["ladrillo-020","Bricks101 (ambientCG)","ambientcg","https://ambientcg.com/view?id=Bricks101"],["ladrillo-021","Kenney casilla 8","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"vidrio","nombre":"Cristal","celdas":[9],"hoja":"hoja-vidrio.png","n":2,"v":[["vidrio-000","Reflective glass facade weathered 1","luke100000","https://luke100000.itch.io/textures"],["vidrio-001","Kenney casilla 9","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"lana","nombre":"Lana","celdas":[10],"hoja":"hoja-lana.png","n":7,"v":[["lana-000","Black crocodile leather sharp","luke100000","https://luke100000.itch.io/textures"],["lana-001","Blue diamond fabric","luke100000","https://luke100000.itch.io/textures"],["lana-002","Dark stitched leather 1","luke100000","https://luke100000.itch.io/textures"],["lana-003","Dark stitched leather bright","luke100000","https://luke100000.itch.io/textures"],["lana-004","Dark stitched leather smooth","luke100000","https://luke100000.itch.io/textures"],["lana-005","Medieval chainmail sharp","luke100000","https://luke100000.itch.io/textures"],["lana-006","Fabric019 (ambientCG)","ambientcg","https://ambientcg.com/view?id=Fabric019"]]},{"id":"agua","nombre":"Agua","celdas":[11],"hoja":"hoja-agua.png","n":3,"v":[["agua-000","Dark ocean tiles","luke100000","https://luke100000.itch.io/textures"],["agua-001","Flaked dry riverbed smooth","luke100000","https://luke100000.itch.io/textures"],["agua-002","Kenney casilla 11","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"tablones","nombre":"Tablones","celdas":[12],"hoja":"hoja-tablones.png","n":30,"v":[["tablones-000","Brown laminate floor sharp 1","luke100000","https://luke100000.itch.io/textures"],["tablones-001","Coastal grey planks bright","luke100000","https://luke100000.itch.io/textures"],["tablones-002","Cracked cabin planks smooth","luke100000","https://luke100000.itch.io/textures"],["tablones-003","Deteriorated tile floor smooth","luke100000","https://luke100000.itch.io/textures"],["tablones-004","Knotty raw plank wall rough","luke100000","https://luke100000.itch.io/textures"],["tablones-005","Light parquet floor sharp","luke100000","https://luke100000.itch.io/textures"],["tablones-006","Maroon weathered planks smooth 1","luke100000","https://luke100000.itch.io/textures"],["tablones-007","Monastery slate floor","luke100000","https://luke100000.itch.io/textures"],["tablones-008","Mossy klinker floor smooth","luke100000","https://luke100000.itch.io/textures"],["tablones-009","Mossy old planks sharp 1","luke100000","https://luke100000.itch.io/textures"],["tablones-010","Mossy rough cabin planks 1","luke100000","https://luke100000.itch.io/textures"],["tablones-011","Natural green bamboo sharp 1","luke100000","https://luke100000.itch.io/textures"],["tablones-012","Old brown stone floor smooth","luke100000","https://luke100000.itch.io/textures"],["tablones-013","Parquet floor","luke100000","https://luke100000.itch.io/textures"],["tablones-014","Patterned brown wood floor smooth","luke100000","https://luke100000.itch.io/textures"],["tablones-015","Peeling blue planks bright","luke100000","https://luke100000.itch.io/textures"],["tablones-016","Peeling distressed planks smooth","luke100000","https://luke100000.itch.io/textures"],["tablones-017","Polished wood smooth","luke100000","https://luke100000.itch.io/textures"],["tablones-018","Random light parquet dark","luke100000","https://luke100000.itch.io/textures"],["tablones-019","Rough cottage planks","luke100000","https://luke100000.itch.io/textures"],["tablones-020","Rough shed planks etched","luke100000","https://luke100000.itch.io/textures"],["tablones-021","Scratched yellow plank floor","luke100000","https://luke100000.itch.io/textures"],["tablones-022","Stacked cabin beams rough 1","luke100000","https://luke100000.itch.io/textures"],["tablones-023","Varnished laminate floor sharp","luke100000","https://luke100000.itch.io/textures"],["tablones-024","Versailles parquet weathered 1","luke100000","https://luke100000.itch.io/textures"],["tablones-025","Weathered coastal planks","luke100000","https://luke100000.itch.io/textures"],["tablones-026","Weathered even planks bright","luke100000","https://luke100000.itch.io/textures"],["tablones-027","Weathered medieval planks bright","luke100000","https://luke100000.itch.io/textures"],["tablones-028","brown_planks_08 (Poly Haven)","polyhaven","https://polyhaven.com/a/brown_planks_08"],["tablones-029","Kenney casilla 12","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"adoquin","nombre":"Adoquín","celdas":[13],"hoja":"hoja-adoquin.png","n":55,"v":[["adoquin-000","Black interlocking pavers bright 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-001","Black interlocking pavers smooth","luke100000","https://luke100000.itch.io/textures"],["adoquin-002","Black tiles","luke100000","https://luke100000.itch.io/textures"],["adoquin-003","Broken grey medieval tiles","luke100000","https://luke100000.itch.io/textures"],["adoquin-004","Clean paving stones rough","luke100000","https://luke100000.itch.io/textures"],["adoquin-005","Clean paving stones sharp","luke100000","https://luke100000.itch.io/textures"],["adoquin-006","Cobblestone pavers 3","luke100000","https://luke100000.itch.io/textures"],["adoquin-007","Cobblestone pavers sharp 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-008","Cobblestone pavers sharp 2","luke100000","https://luke100000.itch.io/textures"],["adoquin-009","Cobblestone pavers sharp 3","luke100000","https://luke100000.itch.io/textures"],["adoquin-010","Cracked patterned pavers weathered","luke100000","https://luke100000.itch.io/textures"],["adoquin-011","Cracked stone floor tiles rough","luke100000","https://luke100000.itch.io/textures"],["adoquin-012","Damaged large grey tiles etched","luke100000","https://luke100000.itch.io/textures"],["adoquin-013","Dark random tiles sharp 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-014","Dark random tiles sharp 2","luke100000","https://luke100000.itch.io/textures"],["adoquin-015","Dirty stone path tiles bright","luke100000","https://luke100000.itch.io/textures"],["adoquin-016","Dirty stone path tiles smooth 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-017","Dirty yellow square tiles","luke100000","https://luke100000.itch.io/textures"],["adoquin-018","Dirty yellow square tiles smooth","luke100000","https://luke100000.itch.io/textures"],["adoquin-019","Embedded pebble tiles smooth","luke100000","https://luke100000.itch.io/textures"],["adoquin-020","Grassy cobblestone path","luke100000","https://luke100000.itch.io/textures"],["adoquin-021","Grassy cobblestone path smooth","luke100000","https://luke100000.itch.io/textures"],["adoquin-022","Grey stone path bright","luke100000","https://luke100000.itch.io/textures"],["adoquin-023","Hexagonal pavers","luke100000","https://luke100000.itch.io/textures"],["adoquin-024","Interlocking pavers 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-025","Interlocking pavers 3","luke100000","https://luke100000.itch.io/textures"],["adoquin-026","Interlocking pavers rough","luke100000","https://luke100000.itch.io/textures"],["adoquin-027","Interlocking pavers weathered 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-028","Interlocking pavers weathered 2","luke100000","https://luke100000.itch.io/textures"],["adoquin-029","Interlocking pavers weathered 4","luke100000","https://luke100000.itch.io/textures"],["adoquin-030","Irregular round pavers smooth 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-031","Mossy blue pavement dark 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-032","Mossy blue pavement dark 2","luke100000","https://luke100000.itch.io/textures"],["adoquin-033","Mossy blue pavement weathered","luke100000","https://luke100000.itch.io/textures"],["adoquin-034","Mossy cobblestone walkway sharp 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-035","Mossy herringbone pavers rough 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-036","Muddy cobblestone path rough","luke100000","https://luke100000.itch.io/textures"],["adoquin-037","Muddy square cobblestones","luke100000","https://luke100000.itch.io/textures"],["adoquin-038","Multicolor patterned pavers sharp","luke100000","https://luke100000.itch.io/textures"],["adoquin-039","Old mossy cobblestone dark","luke100000","https://luke100000.itch.io/textures"],["adoquin-040","Old mossy pavement","luke100000","https://luke100000.itch.io/textures"],["adoquin-041","Old mossy pavement rough","luke100000","https://luke100000.itch.io/textures"],["adoquin-042","Rural cobblestones","luke100000","https://luke100000.itch.io/textures"],["adoquin-043","Smooth mossy cobblestones rough","luke100000","https://luke100000.itch.io/textures"],["adoquin-044","Speckled beige tiles","luke100000","https://luke100000.itch.io/textures"],["adoquin-045","Speckled beige tiles etched 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-046","Stacked mossy cobblestones","luke100000","https://luke100000.itch.io/textures"],["adoquin-047","Stained beige limestone tiles","luke100000","https://luke100000.itch.io/textures"],["adoquin-048","Stained beige limestone tiles rough","luke100000","https://luke100000.itch.io/textures"],["adoquin-049","Wet mossy cobblestones sharp","luke100000","https://luke100000.itch.io/textures"],["adoquin-050","White tiles weathered","luke100000","https://luke100000.itch.io/textures"],["adoquin-051","Worn brown klinkers rough","luke100000","https://luke100000.itch.io/textures"],["adoquin-052","Yellow white checker tiles weathered 1","luke100000","https://luke100000.itch.io/textures"],["adoquin-053","cobblestone_01 (Poly Haven)","polyhaven","https://polyhaven.com/a/cobblestone_01"],["adoquin-054","Kenney casilla 13","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"nieve","nombre":"Nieve","celdas":[15],"hoja":"hoja-nieve.png","n":4,"v":[["nieve-000","Green lake ice bright 1","luke100000","https://luke100000.itch.io/textures"],["nieve-001","Ice 001 1 frozen green ice lake shiny water default","luke100000","https://luke100000.itch.io/textures"],["nieve-002","snow_01 (Poly Haven)","polyhaven","https://polyhaven.com/a/snow_01"],["nieve-003","Kenney casilla 15","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"ladrillo_gris","nombre":"Ladrillo piedra","celdas":[17],"hoja":"hoja-ladrillo_gris.png","n":15,"v":[["ladrillo_gris-000","Ancient fortress wall sharp","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-001","Damaged mixed masonry wall sharp","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-002","Damp castle bricks sharp","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-003","Seaworn sandstone bricks sharp","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-004","Sloppy beige stone bricks rough","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-005","Sloppy grey stone bricks smooth","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-006","Sloppy red stone bricks sharp 1","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-007","Sloppy white stone bricks","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-008","Stone brick wall","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-009","Stone brick wall dark","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-010","Uneven white sandstone smooth 1","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-011","Weathered fortress wall sharp","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-012","Weathered fortress wall smooth","luke100000","https://luke100000.itch.io/textures"],["ladrillo_gris-013","japanese_stone_wall (Poly Haven)","polyhaven","https://polyhaven.com/a/japanese_stone_wall"],["ladrillo_gris-014","Kenney casilla 17","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"marmol","nombre":"Mármol","celdas":[18],"hoja":"hoja-marmol.png","n":6,"v":[["marmol-000","Clean white marble rough","luke100000","https://luke100000.itch.io/textures"],["marmol-001","Dirty checker marble sharp","luke100000","https://luke100000.itch.io/textures"],["marmol-002","Rugged marble rock sharp 1","luke100000","https://luke100000.itch.io/textures"],["marmol-003","Smooth onyx stone","luke100000","https://luke100000.itch.io/textures"],["marmol-004","Weathered onyx stone","luke100000","https://luke100000.itch.io/textures"],["marmol-005","Marble012 (ambientCG)","ambientcg","https://ambientcg.com/view?id=Marble012"]]},{"id":"concreto","nombre":"Hormigón","celdas":[19],"hoja":"hoja-concreto.png","n":13,"v":[["concreto-000","Abandoned mossy concrete","luke100000","https://luke100000.itch.io/textures"],["concreto-001","Cracked concrete floor 1","luke100000","https://luke100000.itch.io/textures"],["concreto-002","Grassy stamped concrete dark","luke100000","https://luke100000.itch.io/textures"],["concreto-003","Grooved concrete blocks bright","luke100000","https://luke100000.itch.io/textures"],["concreto-004","Light grey asphalt rough","luke100000","https://luke100000.itch.io/textures"],["concreto-005","Old concrete rock path smooth 1","luke100000","https://luke100000.itch.io/textures"],["concreto-006","Patterned concrete stone floor smooth","luke100000","https://luke100000.itch.io/textures"],["concreto-007","Ribbed concrete wall sharp","luke100000","https://luke100000.itch.io/textures"],["concreto-008","Rough concrete pavers sharp","luke100000","https://luke100000.itch.io/textures"],["concreto-009","Rubber gym tiles sharp","luke100000","https://luke100000.itch.io/textures"],["concreto-010","Vintage linoleum rough","luke100000","https://luke100000.itch.io/textures"],["concreto-011","Weathered herringbone concrete","luke100000","https://luke100000.itch.io/textures"],["concreto-012","Concrete034 (ambientCG)","ambientcg","https://ambientcg.com/view?id=Concrete034"]]},{"id":"terracota","nombre":"Terracota","celdas":[21],"hoja":"hoja-terracota.png","n":15,"v":[["terracota-000","Glazed terracotta sharp","luke100000","https://luke100000.itch.io/textures"],["terracota-001","Interlocking clay roof tiles","luke100000","https://luke100000.itch.io/textures"],["terracota-002","Mossy ceramic roof dark","luke100000","https://luke100000.itch.io/textures"],["terracota-003","Mossy ceramic roof sharp 1","luke100000","https://luke100000.itch.io/textures"],["terracota-004","Mossy grey roof tiles rough","luke100000","https://luke100000.itch.io/textures"],["terracota-005","Mossy red slate roof rough 1","luke100000","https://luke100000.itch.io/textures"],["terracota-006","Mossy slate roof weathered","luke100000","https://luke100000.itch.io/textures"],["terracota-007","Round slate roof tiles","luke100000","https://luke100000.itch.io/textures"],["terracota-008","Uneven clay roof tiles sharp","luke100000","https://luke100000.itch.io/textures"],["terracota-009","Weathered clay roof bright 1","luke100000","https://luke100000.itch.io/textures"],["terracota-010","Weathered clay roof sharp","luke100000","https://luke100000.itch.io/textures"],["terracota-011","Weathered wood shingles sharp 1","luke100000","https://luke100000.itch.io/textures"],["terracota-012","Weathered wood shingles smooth","luke100000","https://luke100000.itch.io/textures"],["terracota-013","GlazedTerracotta001 (ambientCG)","ambientcg","https://ambientcg.com/view?id=GlazedTerracotta001"],["terracota-014","Kenney casilla 21","kenney","https://kenney.nl/assets/voxel-pack"]]},{"id":"oro","nombre":"Oro","celdas":[22],"hoja":"hoja-oro.png","n":6,"v":[["oro-000","Corroded metal grid sharp 1","luke100000","https://luke100000.itch.io/textures"],["oro-001","Corrugated iron weathered","luke100000","https://luke100000.itch.io/textures"],["oro-002","Industrial diamond plate","luke100000","https://luke100000.itch.io/textures"],["oro-003","Peeling rusty metal smooth","luke100000","https://luke100000.itch.io/textures"],["oro-004","Rusted corrugated iron rough","luke100000","https://luke100000.itch.io/textures"],["oro-005","Rusted metal plates","luke100000","https://luke100000.itch.io/textures"]]},{"id":"madera_oscura","nombre":"Madera oscura","celdas":[23],"hoja":"hoja-madera_oscura.png","n":3,"v":[["madera_oscura-000","Damaged dark wood floor","luke100000","https://luke100000.itch.io/textures"],["madera_oscura-001","Distressed dark planks sharp","luke100000","https://luke100000.itch.io/textures"],["madera_oscura-002","dark_wood (Poly Haven)","polyhaven","https://polyhaven.com/a/dark_wood"]]}];
  var TIPO = {};
  CATALOGO.forEach(function (t) { TIPO[t.id] = t; });

  var ATAJOS = {
    original: { nombre: 'Original del motor', archivos: [], celdas: [] },
    kenney: { nombre: 'Kenney Voxel Pack (CC0)', archivos: ['atlas-pack-32.png'],
      celdas: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 15, 17, 21] },
    luke: { nombre: 'Luke100000 300+ CC0', archivos: ['atlas-luke-32.png'],
      celdas: [2, 3, 4, 5, 7, 8, 9, 12, 13, 17, 18, 19, 21, 23] },
    completo: { nombre: 'Juego completo (ambientCG + Poly Haven)', archivos: ['atlas-full-32.png', 'atlas-full-64.png'],
      celdas: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 13, 15, 17, 18, 19, 21, 23] }
  };

  var atajo = 'original';
  var elegidas = {};        /* tipo -> id de variante */
  var hojas = {};           /* tipo -> Image */
  var pidiendo = {};
  var fallo = {};
  var imgsAtajo = {};
  var pintados = [];
  var basePorTs = {};

  /* ---------------- atlas del motor y escena ---------------- */
  function esAtlas(cv) {
    return !!(cv && cv.getContext && cv.width === cv.height &&
      (cv.width === 96 || cv.width === 192 || cv.width === 384) && cv.width % AT === 0);
  }
  function atlasVivos() {
    var out = [], vistos = [], esc, w = window.__w;
    try { esc = w && w.camera && w.camera.parent; } catch (e) { esc = null; }
    if (!esc) return out;
    try {
      esc.traverse(function (o) {
        var ms = o.material ? (o.material.length ? o.material : [o.material]) : null;
        if (!ms) return;
        for (var i = 0; i < ms.length; i++) {
          var t = ms[i] && ms[i].map;
          if (!t || !t.image || !t.image.getContext) continue;
          var cv = t.image;
          if (vistos.indexOf(cv) >= 0 || !esAtlas(cv)) continue;
          vistos.push(cv); out.push({ cv: cv, tex: t });
        }
      });
    } catch (e) {}
    return out;
  }
  function baseDe(ts) {
    if (basePorTs[ts]) return basePorTs[ts];
    var A = window.__AMBIENTE;
    if (!A || !A.pintarAtlas) return null;
    try { basePorTs[ts] = A.pintarAtlas(ts); } catch (e) { return null; }
    return basePorTs[ts];
  }
  function archivoAtajo(n, ts) {
    var f = ATAJOS[n].archivos;
    if (!f.length) return null;
    if (n === 'completo') return (ts >= 64 && !fallo[f[1]]) ? f[1] : f[0];
    return f[0];
  }

  /* ---------------- descargas ---------------- */
  function pedirHoja(tipo, luego) {
    var t = TIPO[tipo];
    if (!t || hojas[tipo] || pidiendo[tipo]) { if (luego) luego(); return; }
    pidiendo[tipo] = 1;
    var i = new Image();
    i.onload = function () { hojas[tipo] = i; pidiendo[tipo] = 0; repintar(); if (luego) luego(); };
    i.onerror = function () { pidiendo[tipo] = 0; fallo[tipo] = 1; if (luego) luego(); };
    i.src = t.hoja;
  }
  function pedirAtajo(n, ts) {
    var f = archivoAtajo(n, ts);
    if (!f || imgsAtajo[f] || pidiendo[f]) return;
    pidiendo[f] = 1;
    var i = new Image();
    i.onload = function () { imgsAtajo[f] = i; pidiendo[f] = 0; repintar(); };
    i.onerror = function () { pidiendo[f] = 0; fallo[f] = 1; repintar(); };
    i.src = f;
  }

  /* ---------------- pintado ---------------- */
  function celdaDe(tipo, id) {
    var t = TIPO[tipo];
    if (!t) return -1;
    for (var k = 0; k < t.v.length; k++) if (t.v[k][0] === id) return k;
    return -1;
  }

  function pegarVariante(c, img, casilla, x, y, CS) {
    var sx = (casilla % COLS) * 32, sy = Math.floor(casilla / COLS) * 32;
    c.imageSmoothingEnabled = false;
    c.clearRect(x, y, CS, CS);
    c.drawImage(img, sx, sy, 32, 32, x, y, CS, CS);
  }

  /* el lado del pasto: la variante arriba y tierra abajo */
  function ladoPasto(c, img, casilla, x, y, CS, base, ts) {
    var tmp = document.createElement('canvas');
    tmp.width = tmp.height = CS;
    var g = tmp.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(base, x, y, CS, CS, 0, 0, CS, CS);        /* de fondo, la tierra del motor */
    var ti = hojas['tierra'];
    if (ti) {                                             /* si hay tierra elegida, esa */
      var tc = celdaDe('tierra', elegidas['tierra']);
      if (tc >= 0) {
        g.clearRect(0, 0, CS, CS);
        g.drawImage(ti, (tc % COLS) * 32, Math.floor(tc / COLS) * 32, 32, 32, 0, 0, CS, CS);
      }
    }
    var alto = Math.max(2, Math.round(CS * 0.27));
    g.drawImage(img, (casilla % COLS) * 32, Math.floor(casilla / COLS) * 32, 32, 32,
      0, 0, CS, alto);
    c.clearRect(x, y, CS, CS);
    c.drawImage(tmp, x, y);
  }

  function pintar(cv, ts) {
    var base = baseDe(ts);
    if (!base) return false;
    var c = cv.getContext('2d'), CS = cv.width / AT, i, k, t, x, y;

    /* 1. el atlas del motor, entero */
    c.clearRect(0, 0, cv.width, cv.height);
    c.drawImage(base, 0, 0);

    /* 2. el atajo elegido, si hay uno */
    var f = archivoAtajo(atajo, ts);
    if (f) {
      var ia = imgsAtajo[f];
      if (!ia) { pedirAtajo(atajo, ts); return false; }
      var T = ia.width / AT;
      c.imageSmoothingEnabled = false;
      for (k = 0; k < ATAJOS[atajo].celdas.length; k++) {
        i = ATAJOS[atajo].celdas[k];
        x = (i % AT) * CS; y = Math.floor(i / AT) * CS;
        c.clearRect(x, y, CS, CS);
        c.drawImage(ia, (i % AT) * T, Math.floor(i / AT) * T, T, T, x, y, CS, CS);
      }
    }

    /* 3. las variantes elegidas por tipo, encima de todo */
    for (var tipo in elegidas) {
      t = TIPO[tipo]; if (!t) continue;
      var img = hojas[tipo];
      if (!img) { pedirHoja(tipo); continue; }
      var cas = celdaDe(tipo, elegidas[tipo]);
      if (cas < 0) continue;
      for (k = 0; k < t.celdas.length; k++) {
        i = t.celdas[k];
        x = (i % AT) * CS; y = Math.floor(i / AT) * CS;
        if (tipo === 'pasto' && k === 1) ladoPasto(c, img, cas, x, y, CS, base, ts);
        else pegarVariante(c, img, cas, x, y, CS);
      }
    }
    return true;
  }

  function repintar() {
    var l = atlasVivos(), n = 0;
    for (var i = 0; i < l.length; i++) {
      if (pintar(l[i].cv, l[i].cv.width / AT)) { l[i].tex.needsUpdate = true; n++; }
    }
    return n;
  }

  function enganchar() {
    var A = window.__AMBIENTE;
    if (!A || A.__texBib) return;
    A.__texBib = 1;
    ['aplicar', 'ciclo'].forEach(function (k) {
      var f = A[k];
      if (typeof f !== 'function') return;
      A[k] = function () {
        var r = f.apply(this, arguments);
        try { repintar(); } catch (e) {}
        return r;
      };
    });
  }

  /* ---------------- guardado ---------------- */
  function guardarTipos() { try { localStorage.setItem(KEY_TIPOS, JSON.stringify(elegidas)); } catch (e) {} }

  /* ---------------- API ---------------- */
  function tipos() {
    return CATALOGO.map(function (t) {
      return { id: t.id, nombre: t.nombre, celdas: t.celdas.slice(), hoja: t.hoja,
        abierta: !!hojas[t.id], elegida: elegidas[t.id] || null,
        variantes: t.v.map(function (v) {
          return { id: v[0], nombre: v[1], origen: v[2], url: v[3] };
        }) };
    });
  }
  function abrir(tipo, luego) { pedirHoja(tipo, luego); }
  function elegir(tipo, id) {
    if (!TIPO[tipo]) return false;
    if (id === null || id === undefined) return quitar(tipo);
    if (celdaDe(tipo, id) < 0) return false;
    elegidas[tipo] = id;
    guardarTipos();
    pedirHoja(tipo);
    repintar();
    return true;
  }
  function quitar(tipo) {
    delete elegidas[tipo];
    guardarTipos(); repintar(); return true;
  }
  function pon(atajoId) {
    if (!ATAJOS[atajoId]) return false;
    atajo = atajoId;
    try { localStorage.setItem(KEY_SET, atajoId); } catch (e) {}
    repintar();
    return true;
  }

  window.__texturas = {
    tipos: tipos,
    abrir: abrir,
    elegir: elegir,
    quitar: quitar,
    elegida: function (tipo) { return elegidas[tipo] || null; },
    elegidas: function () { var o = {}; for (var k in elegidas) o[k] = elegidas[k]; return o; },
    lista: function () {
      return Object.keys(ATAJOS).map(function (k) {
        return { id: k, nombre: ATAJOS[k].nombre, archivos: ATAJOS[k].archivos.slice() };
      });
    },
    poner: pon,
    actual: function () { return atajo; },
    repintar: repintar
  };

  /* ---------------- arranque ---------------- */
  try {
    var g = localStorage.getItem(KEY_SET);
    if (ATAJOS[g]) atajo = g;
    var t = JSON.parse(localStorage.getItem(KEY_TIPOS) || '{}');
    for (var k in t) if (TIPO[k] && celdaDe(k, t[k]) >= 0) elegidas[k] = t[k];
  } catch (e) {}

  if (atajo !== 'original') pedirAtajo(atajo, 32);
  for (var tp in elegidas) pedirHoja(tp);

  enganchar();
  setTimeout(repintar, 600);
  setTimeout(repintar, 1500);
  setTimeout(repintar, 3000);
  setInterval(function () { enganchar(); repintar(); }, 2000);
})();
