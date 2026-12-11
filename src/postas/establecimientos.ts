// Establecimientos de salud públicos de San Juan de Lurigancho.
// Fuente: OpenStreetMap (© colaboradores de OpenStreetMap, licencia ODbL), consultado el 2026-12-05.
// Solo se incluyen establecimientos del MINSA, EsSalud, SISOL y el hospital municipal.
// «vacunacion: true» marca los establecimientos del MINSA, que aplican las vacunas del esquema nacional.
// La municipalidad debe validar esta lista (nombres, ubicación y puntos de vacunación) antes de publicar la app.
export const fuente = '© colaboradores de OpenStreetMap';

export const establecimientos: Establecimiento[] = [
  {"id": "w116948941", "nombre": "Hospital EsSalud Diaz Ufano", "entidad": "EsSalud", "hospital": true, "vacunacion": false, "latitude": -11.968503, "longitude": -76.995635, "direccion": "Rio Pampa Marca"},
  {"id": "w554971747", "nombre": "Hospital Municipal de San Juan de Lurigancho", "entidad": "Municipal", "hospital": true, "vacunacion": false, "latitude": -11.975169, "longitude": -77.002316, "direccion": "Las Camelias"},
  {"id": "w187076624", "nombre": "Hospital de San Juan de Lurigancho", "entidad": "MINSA", "hospital": true, "vacunacion": true, "latitude": -11.966232, "longitude": -77.003619, "direccion": ""},
  {"id": "w397415848", "nombre": "Ayacucho", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.98739, "longitude": -77.017131, "direccion": ""},
  {"id": "w397556295", "nombre": "Centro de Salud 10 de Octubre", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.944976, "longitude": -76.987798, "direccion": ""},
  {"id": "w397404849", "nombre": "Centro de Salud 15 de Enero", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.01113, "longitude": -77.018746, "direccion": ""},
  {"id": "w397404850", "nombre": "Centro de Salud Azcarrunz Alto", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.017086, "longitude": -77.001072, "direccion": ""},
  {"id": "w397423267", "nombre": "Centro de Salud Bayovar", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.951906, "longitude": -76.991664, "direccion": ""},
  {"id": "w835157220", "nombre": "Centro de Salud Caja de Agua", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.026869, "longitude": -77.01496, "direccion": "Jirón Moquegua 202"},
  {"id": "w397376010", "nombre": "Centro de Salud Campoy", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.021508, "longitude": -76.960113, "direccion": ""},
  {"id": "w397404852", "nombre": "Centro de Salud Chacarilla de Otero", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.021133, "longitude": -77.006953, "direccion": "Jirón José Antonio Encinas 155"},
  {"id": "w397556296", "nombre": "Centro de Salud Cruz de Motupe", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.940753, "longitude": -76.974622, "direccion": ""},
  {"id": "w397376011", "nombre": "Centro de Salud Daniel Alcides Carrión", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.02323, "longitude": -76.977052, "direccion": "Jirón Alfonso Ugarte"},
  {"id": "w397556297", "nombre": "Centro de Salud Enrique Montenegro", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.937328, "longitude": -76.971149, "direccion": ""},
  {"id": "w67624614", "nombre": "Centro de Salud Ganimedes", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.983394, "longitude": -77.011418, "direccion": "Avenida El Sol"},
  {"id": "w397415849", "nombre": "Centro de Salud Huascar II", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.966809, "longitude": -77.011078, "direccion": ""},
  {"id": "w119442072", "nombre": "Centro de Salud Jaime Zubieta", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.963251, "longitude": -76.988805, "direccion": ""},
  {"id": "w397556299", "nombre": "Centro de Salud José Carlos Mariátegui", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.945117, "longitude": -76.984538, "direccion": ""},
  {"id": "w397415850", "nombre": "Centro de Salud La Huayrona", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.993919, "longitude": -77.00659, "direccion": "Calle Las Gemas"},
  {"id": "w397404853", "nombre": "Centro de Salud La Libertad", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.004188, "longitude": -76.995867, "direccion": "Jirón Las Margaritas 1545"},
  {"id": "w183453703", "nombre": "Centro de Salud Mangomarca", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.010766, "longitude": -76.979605, "direccion": ""},
  {"id": "w397556300", "nombre": "Centro de Salud Mariscal Caceres", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.949519, "longitude": -76.981015, "direccion": ""},
  {"id": "w513978220", "nombre": "Centro de Salud Materno Infatil Pedro Abraham López Guillen", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.92351, "longitude": -76.961244, "direccion": ""},
  {"id": "w397415851", "nombre": "Centro de Salud Medalla Milagrosa", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.977165, "longitude": -77.00608, "direccion": "Avenida El Parque"},
  {"id": "w366012271", "nombre": "Centro de Salud Proyectos Especiales", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.956034, "longitude": -76.992419, "direccion": ""},
  {"id": "w397415852", "nombre": "Centro de Salud Sagrada Familia", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.976632, "longitude": -76.988763, "direccion": ""},
  {"id": "w397404854", "nombre": "Centro de Salud San Fernando", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.002775, "longitude": -77.010592, "direccion": "Jirón Las Ortigas 1893"},
  {"id": "w397404855", "nombre": "Centro de Salud San Hilarión", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.995753, "longitude": -77.01609, "direccion": "Jirón Los Silicios"},
  {"id": "w397404856", "nombre": "Centro de Salud Santa Fe de Totorita", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.997049, "longitude": -76.996019, "direccion": ""},
  {"id": "w397556301", "nombre": "Centro de Salud Su Santidad Juan Pablo II", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.944751, "longitude": -76.990704, "direccion": "Del Paso"},
  {"id": "w397376012", "nombre": "Centro de Salud Zárate", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.023182, "longitude": -76.994692, "direccion": ""},
  {"id": "n7072797546", "nombre": "Cesar Vallejo", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.947191, "longitude": -77.007645, "direccion": ""},
  {"id": "n7070477155", "nombre": "El Paraiso", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.001368, "longitude": -76.986818, "direccion": ""},
  {"id": "n7070474856", "nombre": "El Valle", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.879721, "longitude": -76.953625, "direccion": ""},
  {"id": "w437505730", "nombre": "EsSalud-Centro del Adulto Meyor", "entidad": "EsSalud", "hospital": false, "vacunacion": false, "latitude": -11.964778, "longitude": -76.990605, "direccion": ""},
  {"id": "w397423268", "nombre": "Huascar XV", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.955541, "longitude": -77.00224, "direccion": "Avenida Rio Grande"},
  {"id": "w397556298", "nombre": "José Carlos Mariátegui V Etapa", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.931352, "longitude": -76.990436, "direccion": ""},
  {"id": "n7070169062", "nombre": "Piedra Liza", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.032561, "longitude": -77.012887, "direccion": ""},
  {"id": "w825984162", "nombre": "Puesto de Salud César Vallejo", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.939718, "longitude": -76.965722, "direccion": ""},
  {"id": "n6571236792", "nombre": "SISOL Salud Centro Médico José Carlos Mariátegui", "entidad": "SISOL", "hospital": false, "vacunacion": false, "latitude": -11.938054, "longitude": -76.989922, "direccion": "Ampliacion Oeste"},
  {"id": "n6571210749", "nombre": "SISOL Salud Centro Médico Juan Pablo II", "entidad": "SISOL", "hospital": false, "vacunacion": false, "latitude": -11.980626, "longitude": -76.984069, "direccion": "Calle 16"},
  {"id": "n6571222015", "nombre": "SISOL Salud Centro Médico Señor de los Milagros", "entidad": "SISOL", "hospital": false, "vacunacion": false, "latitude": -11.968191, "longitude": -76.98616, "direccion": "Jirón Las Margaritas"},
  {"id": "n6571247132", "nombre": "SISOL Salud Centro Médico Trabajadores Hospital del Niño", "entidad": "SISOL", "hospital": false, "vacunacion": false, "latitude": -11.958567, "longitude": -76.990319, "direccion": "Avenida Republica de Polonia"},
  {"id": "w169309866", "nombre": "SISOL Salud San Juan de Lurigancho", "entidad": "SISOL", "hospital": false, "vacunacion": false, "latitude": -12.008406, "longitude": -77.003643, "direccion": "Avenida Próceres de la Independencia"},
  {"id": "w397415853", "nombre": "Santa Maria", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.965069, "longitude": -76.976003, "direccion": ""},
  {"id": "n7072920787", "nombre": "Santa Rosa de Lima", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -12.005394, "longitude": -77.016424, "direccion": ""},
  {"id": "w397423269", "nombre": "Tupac Amaru II", "entidad": "MINSA", "hospital": false, "vacunacion": true, "latitude": -11.955842, "longitude": -76.975735, "direccion": ""},
];

export type Entidad = 'MINSA' | 'EsSalud' | 'SISOL' | 'Municipal';
export type Establecimiento = { id: string; nombre: string; entidad: Entidad; hospital: boolean; vacunacion: boolean; latitude: number; longitude: number; direccion: string };
