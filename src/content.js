// Todos los textos del sitio, tomados del perfil de César. Los enlaces vacíos no se muestran.
export const CONTACT = { mail: 'hire@cbeltran.dev', github: '', linkedin: '' };

export const ROLE = 'Desarrollador backend Java. Tutor e instructor de IA en CodiGo by Tecsup.';

export const PROFILE = {
  phrase: 'Que algo funcione no me basta. Quiero entender por qué.',
  text: 'Me dedico a la parte de un sistema que guarda la información, la ordena y decide quién puede verla. Trabajo sobre todo con Java y Spring Boot, y aprendo como mejor me sale: construyendo.',
  facts: [
    ['Hoy', 'Tutor de Java y Spring Boot, e instructor de productividad con IA'],
    ['Formación', 'Egresado de SISE y del bootcamp de CodiGo by Tecsup'],
    ['Idiomas', 'Español, inglés B1'],
    ['Dónde', 'Huancayo, Perú'],
  ],
};

export const WORK = [
  { id: 'sistemas', title: 'Ordeno lo que está disperso.', text: 'Construyo aplicaciones que registran, consultan y protegen la información de un negocio.',
    list: ['Gestión de productos, clientes y ventas', 'Accesos distintos para cada persona', 'Datos bien organizados desde el inicio', 'Conexión con las pantallas que la gente usa'] },
  { id: 'ensenanza', right: true, title: 'Explico hasta que se entiende.', text: 'Soy tutor de Java y Spring Boot en CodiGo by Tecsup. Acompaño a personas y a grupos, desde las bases hasta lo avanzado.',
    list: ['Tutorías individuales y grupales', 'Guías propias, con ejemplos comentados', 'Ejercicios resueltos en vivo'] },
  { id: 'ia', title: 'Pongo a prueba la IA.', text: 'Dicto Productividad Exponencial con IA, un taller virtual de 14 horas. También exploro cómo puede ayudar a una empresa con sus documentos y tareas repetidas.',
    list: ['Rediseñé el plan del curso', 'Preparo sesiones, guías y demostraciones', 'Enseño para qué sirve cada herramienta y dónde falla'] },
];

export const PROJECTS = [
  { id: 'sgiv', name: 'SGIV', line: 'Un negocio familiar que hoy cabe en un cuaderno.', url: '',
    rows: [['El problema', 'Una venta al por mayor de alimento para animales anota a mano qué entra, qué sale y quién debe.'],
      ['Mi parte', 'Soy el único desarrollador. Estoy diseñando el sistema de inventario, ventas, créditos y cierre de caja.'],
      ['Estado', 'En desarrollo desde noviembre de 2026. Mientras tanto, preparo un Excel provisional para el negocio.']],
    tech: 'Spring Boot, PostgreSQL, React' },
  { id: 'cinehub', name: 'CineHub', line: 'Películas, personas y lo que unas dejan en las otras.', url: '',
    rows: [['Qué es', 'Un catálogo de películas con cuentas, categorías y valoraciones.'],
      ['Mi parte', 'Proyecto personal, hecho completo: la base de datos, la seguridad y las pantallas.']],
    tech: 'Java, Spring Boot, PostgreSQL, React, Docker' },
  { id: 'tienda', name: 'Tienda', line: 'Una tienda sin vitrina, solo lo de adentro.', url: '',
    rows: [['Qué es', 'Un proyecto de práctica para ir más hondo en cómo se construye un backend.'],
      ['Qué trabajé', 'Permisos por persona, errores bien tratados y respuestas más rápidas.']],
    tech: 'Java 17, Spring Boot, PostgreSQL, Redis, MongoDB' },
];

export const PATH = [
  ['SISE', 'Estudié desarrollo de sistemas. Egresé en enero de 2025.'],
  ['Bootcamp', 'Entré a CodiGo by Tecsup como alumno. Un docente me recomendó como tutor.'],
  ['Tutor', 'Volví al mismo lugar, ahora para enseñar Java y Spring Boot.'],
  ['Instructor', 'Dicto un taller de productividad con IA y preparo sus materiales.'],
  ['SGIV', 'Desde noviembre de 2026 diseño un sistema para un negocio real.'],
];

export const TOOLS = [
  { title: 'Lo que uso en mis proyectos', list: ['Java', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'MongoDB', 'Redis', 'React', 'Tailwind CSS', 'Docker'] },
  { title: 'Lo que estoy aprendiendo', off: true, list: ['Microservicios', 'CQRS', 'RAG', 'Agentes de IA'] },
];
export const BEYOND = 'Metal progresivo, fábricas en Satisfactory, servidores de videojuegos, historias que construyen mundos y astronomía.';
