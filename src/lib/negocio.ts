// Datos de DUCH. Cambiá aquí y se actualiza toda la página.

export const URL_SITIO = "https://www.duchweb.com";

export const WHATSAPP = "595982990708"; // 0982 990 708 con código de Paraguay
export const WHATSAPP_LEGIBLE = "0982 990 708";
export const EMAIL = "duchtechnogies@gmail.com"; // confirmado por el dueño (así se escribe)
export const INSTAGRAM_USUARIO = "duchtechnologies";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_USUARIO}/`;
export const TIKTOK_USUARIO = "duch.technologies";
export const TIKTOK_URL = `https://www.tiktok.com/@${TIKTOK_USUARIO}`;

export function linkWhatsApp(mensaje = "Hola DUCH, quiero pedir un presupuesto para la página web de mi negocio.") {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
}

export const SECCIONES = [
  { id: "trabajos", texto: "Trabajos" },
  { id: "sistemas", texto: "Sistemas" },
  { id: "servicios", texto: "Servicios" },
  { id: "proceso", texto: "Cómo trabajamos" },
  { id: "estudio", texto: "Estudio" },
  { id: "preguntas", texto: "Preguntas" },
] as const;

/* ---------- Trabajos ----------
   Casos con problema, qué hicimos y resultado. "concepto" = diseño propio, no es un cliente. */
export type Caso = {
  numero: string;
  nombre: string;
  rubro: string;
  tipo: "cliente" | "concepto";
  problema: string;
  hicimos: string;
  resultado: string;
  imagen: string;
  imagenTam: [number, number];
  alt: string;
  /** Página publicada o demo navegable */
  enlace?: { href: string; texto: string; externo?: boolean };
  ficha: string[];
};

export const CASOS: Caso[] = [
  {
    numero: "01",
    nombre: "Residencias 128",
    rubro: "Inmobiliaria · Maqueta 3D",
    tipo: "concepto",
    problema:
      "Vender departamentos en pozo es difícil: el comprador no puede recorrer algo que todavía no existe, y un plano en PDF no se entiende.",
    hicimos:
      "Una maqueta 3D que se abre en el navegador. Se gira el edificio, se separan los pisos, cada unidad muestra si está disponible, reservada o vendida, y se recorre el interior amueblado.",
    resultado:
      "El comprador elige su unidad solo y pide la cotización por WhatsApp con el número de departamento ya escrito. La inmobiliaria cambia precios y disponibilidad desde un panel.",
    imagen: "/images/trabajos/residencias-disponibilidad.webp",
    imagenTam: [1440, 900],
    alt: "Maqueta 3D de Residencias 128 con cada departamento pintado según su estado: verde disponible, amarillo reservado, rojo vendido",
    enlace: { href: "/proyectos/residencias-128/index.html", texto: "Abrir la maqueta 3D" },
    ficha: ["Three.js", "Disponibilidad por unidad", "Panel de precios"],
  },
  {
    numero: "02",
    nombre: "Microstudio",
    rubro: "Salón de belleza · Nilda Servin",
    tipo: "cliente",
    problema:
      "Un salón con tres profesionales y horarios distintos: el cliente tenía que preguntar todo por mensaje para saber quién hace qué y cuándo atiende.",
    hicimos:
      "Una página con identidad propia a partir de su logo: carta de servicios, el equipo con el horario de cada uno, antes y después de trabajos reales, fotos del local y una agenda.",
    resultado:
      "La agenda solo deja elegir días y horas en que atiende cada profesional, y el pedido llega por WhatsApp con el servicio, la profesional y la hora ya escritos.",
    imagen: "/images/trabajos/microstudio.webp",
    imagenTam: [1440, 900],
    alt: "Portada de la página de Microstudio: el logo del ojo con el nombre Nilda Servin y el título Amamos cuidar tu belleza y esencia natural",
    enlace: { href: "https://microstudiopy.com/", texto: "Ver en microstudiopy.com", externo: true },
    ficha: ["Agenda por profesional", "Antes y después", "Dominio propio"],
  },
  {
    numero: "03",
    nombre: "Magali Torres",
    rubro: "Invitación digital",
    tipo: "cliente",
    problema: "Una invitación en PDF o en imagen se pierde en el chat y no dice nada de quien la manda.",
    hicimos: "Una invitación web que se abre tocando un televisor retro lleno de color, con todos los datos del evento.",
    resultado: "Se comparte con un enlace por WhatsApp y se ve perfecta en el celular. Está publicada con dominio propio.",
    imagen: "/images/portafolio/magali.webp",
    imagenTam: [1080, 1333],
    alt: "Invitación de Magartes: un televisor retro con barras de colores y el botón Abrir invitación",
    enlace: { href: "https://magartes.com/", texto: "Ver en magartes.com", externo: true },
    ficha: ["Invitación web", "Animación", "Dominio propio"],
  },
];

/* Diseños conceptuales: muestran el tipo de página que hacemos por rubro. No son clientes. */
export type Concepto = {
  nombre: string;
  rubro: string;
  idea: string;
  demo: string;
  imagen: string;
  alt: string;
  /** Otras versiones del mismo diseño (por ejemplo, dos formas de pedir turno). */
  versiones?: { texto: string; href: string }[];
};

export const CONCEPTOS: Concepto[] = [
  {
    nombre: "DUCH Burger",
    rubro: "Hamburguesería",
    idea: "Menú con fotos y pedido por WhatsApp en menos de un minuto.",
    demo: "/proyectos/brasa-y-pan/index.html",
    imagen: "/images/portafolio/brasa.webp",
    alt: "Página de la hamburguesería DUCH Burger con una hamburguesa a la leña",
  },
  {
    nombre: "DUCH Salón Premium",
    rubro: "Peluquería",
    idea: "Reserva paso a paso: servicio, profesional, día y hora.",
    demo: "/proyectos/salon-lapacho-premium/index.html",
    imagen: "/images/portafolio/pelu-premium.webp",
    alt: "Página premium de DUCH Salón con una clienta de ondas color caramelo",
  },
  {
    nombre: "DUCH Muebles",
    rubro: "Mueblería",
    idea: "Catálogo por categorías y pedido con costo de envío.",
    demo: "/proyectos/muebleria-lapacho/index.html",
    imagen: "/images/portafolio/muebleria.webp",
    alt: "Página de DUCH Muebles con un living de madera",
  },
  {
    nombre: "DUCH Propiedades",
    rubro: "Inmobiliaria",
    idea: "Buscador por zona y presupuesto, consulta con el código de cada propiedad.",
    demo: "/proyectos/propiedades-tajy/index.html",
    imagen: "/images/portafolio/inmobiliaria.webp",
    alt: "Página de la inmobiliaria DUCH Propiedades con Asunción al atardecer",
  },
  {
    nombre: "DUCH Dental",
    rubro: "Clínica odontológica",
    idea: "Agenda con día y hora en dos versiones: pedido por WhatsApp o reserva online con horarios libres.",
    demo: "/proyectos/clinica-mburucuya/index.html",
    imagen: "/images/portafolio/clinica.webp",
    alt: "Página de la clínica DUCH Dental con la recepción",
    versiones: [
      { texto: "Agenda por WhatsApp", href: "/proyectos/clinica-mburucuya/index.html" },
      { texto: "Agenda online", href: "/proyectos/clinica-mburucuya/agenda-online.html" },
    ],
  },
  {
    nombre: "DUCH Salón",
    rubro: "Peluquería",
    idea: "Lista de precios y un aviso que dice si está abierto ahora.",
    demo: "/proyectos/salon-lapacho/index.html",
    imagen: "/images/portafolio/pelu.webp",
    alt: "Página de la peluquería DUCH Salón en tonos vino y dorado",
  },
];

/* ---------- Sistemas ----------
   Programas propios para comercios, aparte de las páginas web.
   La propuesta es un PDF en public/sistemas/: para actualizarla, reemplazá el archivo con el mismo nombre.
   Los precios están solo en el PDF. */
export type Sistema = {
  nombre: string;
  rubro: string;
  resumen: string;
  funciones: string[];
  imagen: string;
  alt: string;
  propuesta: string;
  mensaje: string;
};

export const SISTEMAS: Sistema[] = [
  {
    nombre: "DUCH STOCK PRO",
    rubro: "Para ferreterías",
    resumen: "Une las ventas, el stock y las compras de la ferretería. Cada venta descuenta el stock al instante.",
    funciones: [
      "Vende por caja, unidad, metro o kilo",
      "Avisa qué está por agotarse y cuánto pedir",
      "Muestra la ganancia estimada por categoría",
      "Reportes en Excel y PDF",
    ],
    imagen: "/images/sistemas/duch-stock-pro.webp",
    alt: "Punto de venta de DUCH STOCK PRO: tornillos con precio por unidad y por caja, y el ticket en curso",
    propuesta: "/sistemas/propuesta-duch-stock-pro.pdf",
    mensaje: "Hola DUCH, quiero una demostración de DUCH STOCK PRO para mi ferretería.",
  },
  {
    nombre: "DUCH MARKET",
    rubro: "Para despensas",
    resumen: "Lleva el fiado, los vencimientos, las ventas y la caja de la despensa en la computadora.",
    funciones: [
      "Cuenta de fiado por cliente, con su límite",
      "Avisa qué vence y no deja vender lo vencido",
      "Cierre de caja que muestra si falta plata",
      "Pedidos al proveedor escritos para WhatsApp",
    ],
    imagen: "/images/sistemas/duch-market.webp",
    alt: "Punto de venta de DUCH MARKET: productos de despensa con su precio y el ticket en curso",
    propuesta: "/sistemas/propuesta-duch-market.pdf",
    mensaje: "Hola DUCH, quiero una demostración de DUCH MARKET para mi despensa.",
  },
];

/* ---------- Servicios ----------
   precioDesde en dólares (USD): con null no se muestra precio. */
export type Paquete = {
  id: string;
  nombre: string;
  para: string;
  incluye: string[];
  precioDesde: number | null;
  mensaje: string;
};

export const PAQUETES: Paquete[] = [
  {
    id: "landing",
    nombre: "Landing para negocios",
    para: "Una sola página clara, con todo lo que el cliente pregunta antes de comprar, para que te encuentre y te escriba.",
    incluye: [
      "Diseño a medida con tu logo y tus colores",
      "Botón a tu WhatsApp con el mensaje armado",
      "Servicios o productos con precios",
      "Ubicación, horarios y redes",
      "Datos para aparecer en Google",
    ],
    precioDesde: null,
    mensaje: "Hola DUCH, quiero presupuesto para una Landing para mi negocio.",
  },
  {
    id: "corporativo",
    nombre: "Sitio corporativo",
    para: "Para empresas que necesitan explicar qué hacen, mostrar sus trabajos y generar confianza antes de la primera reunión.",
    incluye: [
      "Varias páginas: empresa, servicios, trabajos y contacto",
      "Textos ordenados para que se entiendan rápido",
      "Contacto por WhatsApp y correo",
      "SEO por página y vista previa para compartir",
      "Dominio propio y certificado de seguridad",
    ],
    precioDesde: null,
    mensaje: "Hola DUCH, quiero presupuesto para un Sitio corporativo.",
  },
  {
    id: "turnos",
    nombre: "Agenda y turnos online",
    para: "Para salones, clínicas y consultorios: el cliente reserva solo, a cualquier hora, sin esperar respuesta.",
    incluye: [
      "Servicios con duración y precio",
      "Agenda por profesional según su horario real",
      "El turno llega a WhatsApp con todos los datos",
      "Aviso de abierto o cerrado según el día y la hora",
      "Pensada primero para el celular",
    ],
    precioDesde: null,
    mensaje: "Hola DUCH, quiero presupuesto para una Agenda de turnos online.",
  },
  {
    id: "3d",
    nombre: "Experiencia 3D inmobiliaria",
    para: "Para desarrolladoras e inmobiliarias que venden en pozo: el edificio en 3D, unidad por unidad.",
    incluye: [
      "Maqueta 3D que se gira y se separa por pisos",
      "Disponibilidad por colores en cada unidad",
      "Ficha de cada departamento y recorrido interior",
      "Panel para cambiar precios y estado",
      "Cotización por WhatsApp con la unidad elegida",
    ],
    precioDesde: null,
    mensaje: "Hola DUCH, quiero presupuesto para una Experiencia 3D inmobiliaria.",
  },
];


export const PASOS = [
  {
    titulo: "Reunión",
    texto: "Nos contás qué vendés, a quién y qué querés que pase cuando alguien entra a tu página. Por WhatsApp, llamada o en persona.",
  },
  {
    titulo: "Propuesta",
    texto: "Te pasamos por escrito qué incluye, cuánto cuesta y cuándo está lista. Sin sorpresas después.",
  },
  {
    titulo: "Diseño y ajustes",
    texto: "Ves la primera versión con tus textos y tus fotos, en tu propio celular. Cambiamos lo que haga falta antes de publicar.",
  },
  {
    titulo: "Publicación",
    texto: "La página queda en línea con tu dominio, hosting y certificado de seguridad, lista para tu Instagram y tu WhatsApp.",
  },
];

/* ---------- Preguntas frecuentes ---------- */
export const PREGUNTAS = [
  {
    pregunta: "¿Cuánto cuesta una página web?",
    respuesta:
      "Depende de lo que necesita tu negocio: no cuesta lo mismo una landing que una agenda de turnos o una maqueta 3D. Escribinos por WhatsApp, contanos qué tenés en mente y te pasamos un presupuesto cerrado, sin compromiso.",
  },
  {
    pregunta: "¿Cuánto tarda en estar lista?",
    respuesta:
      "Una landing sale mucho más rápido que un sitio con agenda o una experiencia 3D. El plazo exacto va escrito en la propuesta, antes de empezar.",
  },
  {
    pregunta: "¿Qué pasa con el dominio y el hosting?",
    respuesta:
      "Nos encargamos de todo: registramos tu dominio (.com o .com.py), publicamos la página y le ponemos el certificado de seguridad. El dominio queda a tu nombre. Su costo anual lo cobra el registrador y va aparte; te lo detallamos en la propuesta.",
  },
  {
    pregunta: "¿Puedo hacer cambios después de publicar?",
    respuesta:
      "Sí. Si cambian tus precios, tus horarios o tus fotos, nos escribís por WhatsApp y lo actualizamos. En los proyectos con panel, lo cambiás vos mismo.",
  },
  {
    pregunta: "¿Necesito tener logo y fotos?",
    respuesta:
      "No es obligatorio. Si los tenés, los usamos. Si no, te ayudamos a definir colores y te decimos qué fotos sacar con el celular para que la página se vea bien.",
  },
  {
    pregunta: "¿Cómo se paga?",
    respuesta: "La forma de pago y las cuotas van en la propuesta, antes de empezar. Sin letra chica.",
  },
];

/* ---------- Producto digital: El empleado de WhatsApp ----------
   Cambiá el precio aquí y se actualiza su página. */
export const MONEDA = "USD";

export const KIT_WHATSAPP = {
  /** En dólares (USD) */
  precio: 8,
  mensaje: 'Hola DUCH! Quiero "El empleado de WhatsApp". ¿Cómo hago el pago?',
};

export function dolares(n: number) {
  // Ej.: dolares(350) → "350 USD"
  return `${n} ${MONEDA}`;
}
