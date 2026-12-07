/* ============================================================
   TUS DATOS — edita este archivo para personalizar la web.
   Los proyectos (web y diseño) están en js/proyectos.js
   ============================================================ */

const SITE = {
  marca: "ComikSama",
  nombre: 'Christian "Comik" Tapia',
  rol: "Frontend Dev & Diseñador Digital",
  ubicacion: "La Serena, Chile",
  // Datos de contacto en trozos (se arman al usarlos) para que no queden como texto corrido
  emailU: "christian.tapia.dev", emailD: "gmail.com",
  telGrupos: ["+56", "9", "2208", "4711"],
  get email() { return this.emailU + "@" + this.emailD; },
  get telefono() { return this.telGrupos.join(" "); },
  get telefonoLink() { return this.telGrupos.join(""); },
  linkedin: "https://www.linkedin.com/in/christian-tapia-araya/",
  github: "https://github.com/ComikSama",
  cvPdf: "CV_Christian_Tapia_Developer.pdf",
  formspree: "https://formspree.io/f/mkndlvly"
};

const MARCAS = ["Nestlé", "CCU", "Pepsi", "Savory", "Purina"];

const CV = {
  perfil: "Desde siempre me llamaron Comik. Empecé en el diseño gráfico por influencia de mi madre, decoradora de interiores, y con los años descubrí que el código era otra forma de crear cosas hermosas. Hoy combino los dos mundos: diseño lo que otros tienen que implementar, y lo implemento yo mismo.",
  sobre2: "Actualmente estudio Ingeniería en Informática, con foco en llevar mis proyectos al siguiente nivel técnico y migrar de lleno al desarrollo web.",
  experiencia: [
    { cargo: "Diseñador Gráfico & Desarrollador Web", lugar: "Hermes Graphics · La Serena", periodo: "2024 – 2026",
      texto: "Diseño gráfico, producción publicitaria e implementación de soluciones visuales para marcas como Nestlé, CCU, Savory, Pepsi y Purina." },
    { cargo: "Diseñador Gráfico & Front-End Dev", lugar: "Arancio Publicidad · La Serena", periodo: "2022 – 2024",
      texto: "Diseño web y programación para empresas y pymes locales. Desarrollo de sitios a medida sin CMS." },
    { cargo: "Diseñador & Producción Gráfica", lugar: "GráficaG · La Serena", periodo: "2018 – 2022",
      texto: "Logotipos, señalética, gigantografías, vinilado vehicular e instalación de adhesivos." }
  ],
  estudios: [
    { cargo: "Ingeniería en Informática", lugar: "IACC · Santiago", periodo: "en curso",
      texto: "Desarrollo de aplicaciones web, análisis de sistemas, bases de datos e integración de soluciones tecnológicas para entornos digitales." },
    { cargo: "Diseño Gráfico", lugar: "INACAP · La Serena", periodo: "egresado",
      texto: "Comunicación visual, branding, diseño editorial, identidad corporativa y desarrollo de experiencias digitales centradas en el usuario." }
  ],
  stack: [
    { grupo: "Frontend", items: ["HTML5", "CSS3", "JavaScript", "Bootstrap", "React ✦"] },
    { grupo: "Backend", items: ["PHP", "MySQL", "REST APIs"] },
    { grupo: "Diseño", items: ["Photoshop", "Illustrator", "InDesign", "Premiere Pro"] },
    { grupo: "Herramientas", items: ["Git", "GitHub", "VS Code"] }
  ]
};

/* ============================================================
   CONTENIDO DE VENTA — edítalo con libertad
   ============================================================ */
const WA_MENSAJE = "Hola Christian, vi tu portafolio y quiero cotizar un proyecto.";

const SERVICIOS = [
  { ic: "◧", titulo: "Sitios web a medida",
    texto: "Programados desde cero: sin plantillas ni CMS pesado. Rápidos, seguros, optimizados para SEO y pensados para convertir visitas en clientes.",
    puntos: ["Diseño responsive", "SEO y velocidad de carga", "Formularios y botón de WhatsApp"] },
  { ic: "✦", titulo: "Identidad y branding",
    texto: "Logotipo, paleta, tipografía y aplicaciones para que tu marca se reconozca de un vistazo y se recuerde.",
    puntos: ["Logotipos", "Manual de uso", "Diseño de local y aplicaciones"] },
  { ic: "⚙", titulo: "Sistemas y tiendas a medida",
    texto: "E-commerce, cotizadores en tiempo real, paneles de administración y dashboards. Control total del código y cero dependencias externas.",
    puntos: ["Carrito y checkout", "Panel de administración propio", "PHP + MySQL"] },
  { ic: "⟳", titulo: "Migración y rediseño",
    texto: "¿Tu sitio en WordPress es lento o difícil de mantener? Lo llevo a código propio: más rápido, mejor posicionado y bajo tu control.",
    puntos: ["Mejor SEO", "Carga más veloz", "Sin plugins que se rompen"] },
  { ic: "▣", titulo: "Producción gráfica y publicitaria",
    texto: "Letreros volumétricos con LED, vinilado vehicular, telas PVC y gigantografías. Del diseño a la instalación, con la misma mano.",
    puntos: ["Letreros de acrílico con LED", "Vinil vehicular", "Telas PVC y gigantografías"] }
];

/* nombre = debe coincidir con el name del proyecto en js/proyectos.js */
const CASOS = [
  { nombre: "WSAM Rediseño", etiqueta: "Migración", reto: "Un sitio en WordPress que rendía por debajo de lo que el negocio necesitaba.",
    solucion: "Lo reconstruí en código propio.", resultado: "Mejora notable en SEO, velocidad de carga y experiencia de usuario." },
  { nombre: "Hermes Gestión Inmobiliaria", etiqueta: "Web + sistema", reto: "Mostrar proyectos de parcelas y gestionar el agendamiento de visitas.",
    solucion: "Sitio con formulario de agendamiento, indicadores en tiempo real y dashboard de gestión.", resultado: "Un solo lugar para captar clientes y gestionar el negocio." },
  { nombre: "CotizaFácil — Arancio", etiqueta: "Herramienta a medida", reto: "Cotizar a mano cada pedido toma tiempo y frena ventas.",
    solucion: "Un cotizador dinámico: el cliente elige producto y materialidad.", resultado: "Precio total al instante, sin esperar respuesta." },
  { nombre: "Angelo's Pizza", etiqueta: "Marca + web", reto: "Una cadena que necesitaba identidad, local y pedidos online coherentes.",
    solucion: "Logotipo, diseño de local y un sitio con armador de pizza, promociones y pedido por WhatsApp.", resultado: "La misma marca, de la fachada a la pantalla." }
];

const GARANTIAS = [
  { ic: "◉", t: "Ves el diseño antes de programar", d: "Apruebas estructura, color y tipografía primero. Cero sorpresas al final." },
  { ic: "⌘", t: "El código es tuyo", d: "Sin plugins, sin licencias ni dependencias de terceros. Te entrego un sitio que puedes llevar donde quieras." },
  { ic: "$", t: "Precio y plazo claros", d: "Cotización por escrito antes de empezar: qué incluye, cuánto cuesta y cuándo queda listo." },
  { ic: "☏", t: "Hablas con quien lo hace", d: "Respuesta directa por WhatsApp. Sin ejecutivos de cuenta ni tickets de por medio." }
];

const PROCESO = [
  { n: "01", t: "Conversamos", d: "Me cuentas tu negocio, tu objetivo y a quién quieres llegar. Sin tecnicismos." },
  { n: "02", t: "Diseño", d: "Propongo el look: estructura, color y tipografía. Ves cómo se verá antes de programar." },
  { n: "03", t: "Desarrollo", d: "Lo programo a medida, rápido y responsive. Pruebas en todos los dispositivos." },
  { n: "04", t: "Lanzamiento", d: "Publicamos, lo dejo funcionando y te acompaño después de la entrega." }
];

const POR_QUE = [
  { t: "Diseño y código en una sola mente", d: "Lo que diseño es lo que se programa. Nada se pierde entre un diseñador y un desarrollador que no se hablan." },
  { t: "Sin plantillas, sin CMS pesado", d: "Código propio: más rápido, más seguro y totalmente a tu medida." },
  { t: "Experiencia con marcas grandes", d: "8 años en diseño, con trabajos para Nestlé, CCU, Pepsi, Savory y Purina." },
  { t: "Trato directo", d: "Hablas con quien hace el trabajo. Sin intermediarios ni tickets." }
];

const FAQ = [
  { q: "¿Qué necesito para empezar?", a: "Solo contarme tu idea y tu objetivo. Si tienes logo, textos o referencias, genial; si no, te ayudo a definirlos." },
  { q: "¿Podré modificar mi sitio yo mismo?", a: "Si lo necesitas, construyo un panel de administración a tu medida para que gestiones contenidos sin tocar código." },
  { q: "¿Por qué sin WordPress ni plantillas?", a: "Porque el código propio carga más rápido, es más seguro y no depende de plugins que se rompen. Tu sitio se ve único y rinde mejor." },
  { q: "¿Cuánto cuesta y cuánto demora?", a: "Depende del alcance. Cuéntame qué necesitas y te envío una cotización con precio y plazo claros." },
  { q: "¿Diseñas también mi marca y piezas impresas?", a: "Sí. Logotipos, identidad, letreros, vinilos y gráfica publicitaria: del diseño a la instalación." }
];

/* Testimonios REALES de tus clientes. Si queda vacío, la sección no se muestra.
   Formato: { texto: "…", nombre: "Nombre", cargo: "Empresa" } */
const TESTIMONIOS = [];

/* ============================================================
   POR QUÉ PAGAR MÁS: comparativa y evidencia medida
   ============================================================ */
const COMPARATIVA = {
  columnas: ["Plantilla prediseñada", "Agencia grande", "A medida conmigo"],
  filas: [
    { c: "Diseño", a: "Plantilla que usan cientos de negocios", b: "Varios intermediarios entre tú y quien diseña", y: "Diseño único para tu marca, hecho por quien lo programa" },
    { c: "Código", a: "Plugins y temas de terceros que se desactualizan", b: "Depende del proveedor", y: "Código propio, sin dependencias innecesarias" },
    { c: "Marca + web", a: "Cada cosa con un proveedor distinto", b: "Se cobra por área y por separado", y: "Identidad y sitio coherentes, con la misma persona" },
    { c: "Posicionamiento (SEO)", a: "Básico, o un plugin que se configura a medias", b: "Suele ser un servicio aparte", y: "Estructura pensada para SEO desde el primer día" },
    { c: "Trato", a: "Soporte por tickets o correo genérico", b: "Ejecutivo de cuentas", y: "Directo con quien hace el trabajo" },
    { c: "A largo plazo", a: "Hay que parchar o rehacer cuando se queda corto", b: "Mantenciones y contratos recurrentes", y: "Se construye una vez y bien, con control total del código" }
  ]
};

/* Auditoría real hecha con Lighthouse (Chrome) — actualiza cuando mejores tus sitios */
const EVIDENCIA = {
  sitio: "wsam.cl", url: "https://www.wsam.cl", fecha: "6 dic 2026",
  items: [
    { v: 100, t: "SEO" },
    { v: 100, t: "Buenas prácticas" },
    { v: 93, t: "Accesibilidad" }
  ],
  nota: "Auditoría Lighthouse del sitio que migré de WordPress a código propio."
};
