import { CASOS, CONCEPTOS, PAQUETES } from "@/lib/negocio";

/* ---------- Páginas de servicio (/servicios/...) ----------
   Una por paquete. Cada una responde una búsqueda distinta en Google, por eso el
   texto es propio y no se repite. Lo que incluye y el mensaje salen de PAQUETES. */
export type Ejemplo = { nombre: string; detalle: string; imagen: string; alt: string; href: string };

export type Servicio = {
  paquete: string;
  slug: string;
  /** Texto corto para menús y enlaces */
  enlace: string;
  tituloSeo: string;
  descripcion: string;
  h1: string;
  intro: string;
  bloques: { titulo: string; parrafos: string[] }[];
  ejemplos: Ejemplo[];
  preguntas: { pregunta: string; respuesta: string }[];
};

function caso(nombre: string): Ejemplo {
  const c = CASOS.find((x) => x.nombre === nombre);
  if (!c?.enlace) throw new Error(`Falta el caso ${nombre}`);
  return {
    nombre: c.nombre,
    detalle: `${c.rubro} · ${c.tipo === "cliente" ? "Cliente" : "Concepto"}`,
    imagen: c.imagen,
    alt: c.alt,
    href: c.enlace.href,
  };
}

function concepto(nombre: string): Ejemplo {
  const c = CONCEPTOS.find((x) => x.nombre === nombre);
  if (!c) throw new Error(`Falta el concepto ${nombre}`);
  return { nombre: c.nombre, detalle: `${c.rubro} · Concepto`, imagen: c.imagen, alt: c.alt, href: c.demo };
}

export const SERVICIOS: Servicio[] = [
  {
    paquete: "landing",
    slug: "pagina-web-para-negocios",
    enlace: "Página web para negocios",
    tituloSeo: "Página web para negocios en Paraguay | DUCH",
    descripcion:
      "Página web a medida para tu negocio en Paraguay: servicios, precios, ubicación, horarios y un botón a tu WhatsApp con el mensaje armado. Pedí tu presupuesto.",
    h1: "Página web para tu negocio, con el cliente a un toque de tu WhatsApp.",
    intro:
      "Una sola página que contesta lo que te preguntan todos los días: qué vendés, cuánto cuesta, dónde estás y a qué hora abrís. El cliente llega al chat ya decidido.",
    bloques: [
      {
        titulo: "Para qué sirve si ya tenés Instagram",
        parrafos: [
          "En Instagram el precio está en una historia vieja, el horario en la biografía y la ubicación en un comentario. Una página web junta todo en un solo enlace, ordenado y siempre actualizado.",
          "Además, Instagram lo ve quien ya te sigue. Una página propia también puede aparecer cuando alguien busca en Google lo que vendés en tu ciudad.",
        ],
      },
      {
        titulo: "Para qué negocios la hacemos",
        parrafos: [
          "Hamburgueserías y restaurantes que quieren mostrar el menú, mueblerías con catálogo, peluquerías con lista de precios, talleres, tiendas y profesionales que trabajan por su cuenta.",
          "No partimos de una plantilla: el diseño sale de tu logo, tus colores y lo que tus clientes te consultan.",
        ],
      },
    ],
    ejemplos: [concepto("DUCH Burger"), concepto("DUCH Muebles")],
    preguntas: [
      {
        pregunta: "¿Una sola página alcanza para mi negocio?",
        respuesta:
          "Si vendés pocos productos o servicios y cerrás por WhatsApp, casi siempre sí. Si necesitás explicar varias áreas o mostrar muchos trabajos, conviene un sitio de varias páginas. Te decimos cuál te sirve antes de presupuestar.",
      },
      {
        pregunta: "¿Mi página va a aparecer en Google?",
        respuesta:
          "La entregamos preparada para eso: título, descripción, datos del negocio y carga rápida. En qué puesto aparece lo decide Google según la competencia de tu rubro, así que no prometemos un lugar.",
      },
    ],
  },
  {
    paquete: "corporativo",
    slug: "pagina-web-para-empresas",
    enlace: "Página web para empresas",
    tituloSeo: "Página web para empresas en Paraguay | DUCH",
    descripcion:
      "Diseño web corporativo en Paraguay: empresa, servicios, trabajos y contacto en un sitio a medida, con SEO por página, dominio propio y certificado de seguridad.",
    h1: "Página web para empresas que se explican antes de la primera reunión.",
    intro:
      "Quien está por contratarte te busca primero. Un sitio corporativo le muestra qué hacés, para quién trabajaste y cómo contactarte, sin que tengas que mandar un PDF.",
    bloques: [
      {
        titulo: "Cada servicio, en su propia página",
        parrafos: [
          "Un sitio corporativo separa lo que hacés en páginas distintas. El visitante va directo a lo que le interesa y Google entiende de qué trata cada una.",
          "Por eso cada página lleva su título, su descripción y su vista previa para cuando alguien la comparte por WhatsApp o LinkedIn.",
        ],
      },
      {
        titulo: "Textos que se entienden rápido",
        parrafos: [
          "No hace falta que nos des todo redactado. Nos contás cómo trabajás y ordenamos la información para que alguien de afuera la entienda sin conocer tu rubro.",
          "El dominio queda a nombre de tu empresa, sea .com o .com.py.",
        ],
      },
    ],
    ejemplos: [concepto("DUCH Propiedades"), caso("Microstudio")],
    preguntas: [
      {
        pregunta: "Ya tenemos una página vieja, ¿se puede rehacer?",
        respuesta:
          "Sí. Revisamos qué contenido sirve, lo pasamos al diseño nuevo y redirigimos las direcciones anteriores para que los enlaces que ya circulan sigan funcionando.",
      },
      {
        pregunta: "¿Qué tenemos que preparar?",
        respuesta:
          "El logo, si lo tenés, la lista de servicios y fotos de tus trabajos o de tu equipo. Si falta algo, te decimos qué fotos sacar y cómo.",
      },
    ],
  },
  {
    paquete: "turnos",
    slug: "agenda-de-turnos-online",
    enlace: "Agenda de turnos online",
    tituloSeo: "Agenda de turnos online en Paraguay | DUCH",
    descripcion:
      "Agenda de turnos online para salones, clínicas y consultorios de Paraguay: el cliente elige servicio, profesional, día y hora, y el pedido llega a tu WhatsApp.",
    h1: "Agenda de turnos online para dejar de coordinar horarios por mensaje.",
    intro:
      "El cliente elige el servicio, el profesional, el día y la hora desde el celular. A vos te llega el pedido por WhatsApp con todo escrito.",
    bloques: [
      {
        titulo: "Solo se ofrecen los horarios en que atendés",
        parrafos: [
          "Cada profesional tiene sus días y sus horas. La agenda muestra únicamente esos, así nadie pide un turno para el día que no trabajás.",
          "Así funciona la de Microstudio, un salón con tres profesionales y horarios distintos: el pedido llega con el servicio, la profesional y la hora.",
        ],
      },
      {
        titulo: "Por WhatsApp o con reserva directa",
        parrafos: [
          "Hay dos formas. En la primera, el cliente arma el pedido y vos lo confirmás por WhatsApp. En la segunda, ve los horarios libres y reserva directamente.",
          "La primera es más simple y alcanza para la mayoría de los salones. La segunda conviene cuando hay muchos turnos por día, como en una clínica. Podés probar las dos en nuestro diseño de clínica dental.",
        ],
      },
    ],
    ejemplos: [caso("Microstudio"), concepto("DUCH Dental")],
    preguntas: [
      {
        pregunta: "¿Mis clientes tienen que instalar una aplicación?",
        respuesta: "No. La agenda se abre en el navegador del celular con un enlace, que podés poner en tu Instagram o mandar por WhatsApp.",
      },
      {
        pregunta: "¿Qué pasa si cambio mis horarios?",
        respuesta:
          "Nos escribís y lo actualizamos. Si tu proyecto incluye panel, lo cambiás vos mismo.",
      },
    ],
  },
  {
    paquete: "3d",
    slug: "maqueta-3d-inmobiliaria",
    enlace: "Maqueta 3D inmobiliaria",
    tituloSeo: "Maqueta 3D inmobiliaria interactiva en Paraguay | DUCH",
    descripcion:
      "Maqueta 3D interactiva para vender departamentos en pozo en Paraguay: se gira el edificio, se separan los pisos y cada unidad muestra si está disponible.",
    h1: "Maqueta 3D para vender departamentos que todavía no existen.",
    intro:
      "El comprador gira el edificio, separa los pisos, entra a la unidad y pide la cotización. Todo desde el navegador, en el celular o en la pantalla de tu sala de ventas.",
    bloques: [
      {
        titulo: "El problema de vender en pozo con un PDF",
        parrafos: [
          "Un plano no le dice al comprador cómo se ve su departamento, en qué piso queda ni qué unidades siguen libres. Esas dudas terminan en mensajes que tu equipo responde uno por uno.",
          "En la maqueta cada unidad está pintada según su estado: disponible, reservada o vendida.",
        ],
      },
      {
        titulo: "Tu equipo cambia los precios",
        parrafos: [
          "Un panel permite actualizar precio y disponibilidad de cada departamento sin llamarnos.",
          "Cuando alguien pide una cotización, el WhatsApp llega con el número de unidad ya escrito.",
        ],
      },
    ],
    ejemplos: [caso("Residencias 128"), concepto("DUCH Propiedades")],
    preguntas: [
      {
        pregunta: "¿Hay que instalar algo para ver la maqueta?",
        respuesta: "No. Se abre con un enlace en el navegador, igual que cualquier página web.",
      },
      {
        pregunta: "¿Qué necesitan de la desarrolladora?",
        respuesta:
          "Los planos del edificio, la lista de unidades con su superficie y precio, y las referencias de terminaciones. Con eso definimos el alcance y te pasamos la propuesta por escrito.",
      },
    ],
  },
];

export const rutaServicio = (s: Servicio) => `/servicios/${s.slug}`;

export function servicioDePaquete(id: string) {
  return SERVICIOS.find((s) => s.paquete === id);
}

export function paqueteDe(s: Servicio) {
  const p = PAQUETES.find((x) => x.id === s.paquete);
  if (!p) throw new Error(`Falta el paquete ${s.paquete}`);
  return p;
}
