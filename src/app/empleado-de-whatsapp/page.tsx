import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BotonLuz } from "@/components/boton-luz";
import { KIT_WHATSAPP, WHATSAPP_LEGIBLE, guaranies, linkWhatsApp } from "@/lib/negocio";

export const metadata: Metadata = {
  title: "El empleado de WhatsApp | Automatizá tu WhatsApp Business | DUCH Technologies",
  description:
    "Kit digital para que WhatsApp Business atienda mientras dormís: bienvenida, mensaje de ausencia, respuestas rápidas y etiquetas escritas para tu negocio en 15 minutos.",
  alternates: { canonical: "/empleado-de-whatsapp" },
  openGraph: {
    title: "El empleado de WhatsApp | DUCH Technologies",
    description: "Que tu WhatsApp atienda mientras dormís o cuando no hay nadie en el negocio.",
    type: "website",
    locale: "es_PY",
    images: [{ url: "/images/productos/empleado-whatsapp.webp", width: 1080, height: 1080, alt: "El empleado de WhatsApp" }],
  },
};

const INCLUYE = [
  "Mensaje de bienvenida que sale solo",
  "Mensaje de ausencia para cuando está cerrado",
  "12 a 20 respuestas rápidas con atajo (/precios, /delivery, /pedido…)",
  "Etiquetas para no perder ningún pedido",
  "Textos del catálogo y preguntas frecuentes",
  "Descripción del perfil de empresa",
  "Ficha lista para un asistente de IA, si lo tenés",
  "Checklist para cargar todo en 15 minutos",
];

const PASOS = [
  {
    titulo: "Pegás el prompt",
    texto: "Lo abrís en ChatGPT, Claude o Gemini (sirve la versión gratis) y lo pegás tal cual.",
  },
  {
    titulo: "Respondés 5 preguntas",
    texto: "Cómo se llama tu negocio, horarios, precios, cómo entregás y cómo cobrás. Como si le hablaras a un empleado nuevo.",
  },
  {
    titulo: "Cargás todo en WhatsApp",
    texto: "La IA te entrega cada texto listo para copiar. La guía te muestra dónde va cada uno en WhatsApp Business.",
  },
];

const ARCHIVOS = [
  { titulo: "Guía en PDF", texto: "12 páginas, paso a paso, con capturas de dónde tocar." },
  { titulo: "El prompt", texto: "En un archivo de texto, listo para copiar y pegar." },
  { titulo: "3 ejemplos resueltos", texto: "Lomitería, peluquería y tienda de ropa online, para que veas el resultado antes de empezar." },
];

const PREGUNTAS = [
  {
    p: "¿Cómo compro?",
    r: `Tocás el botón y se abre nuestro WhatsApp (${WHATSAPP_LEGIBLE}) con el mensaje ya escrito. Te pasamos los datos para pagar por transferencia o QR, nos mandás el comprobante y te enviamos los archivos por el mismo chat.`,
  },
  {
    p: "¿Puedo ver algo antes de pagar?",
    r: "Sí. Pedinos una muestra por WhatsApp y te mandamos una página de la guía o un ejemplo resuelto.",
  },
  {
    p: "¿Esto conecta un robot a mi WhatsApp?",
    r: "No, y preferimos decirlo claro. El kit usa las funciones gratis que ya trae WhatsApp Business: bienvenida, ausencia, respuestas rápidas, etiquetas y catálogo. Lo que hace es escribirte todo eso bien y para tu rubro, así lo dejás funcionando hoy sin pagar nada más.",
  },
  {
    p: "¿Necesito saber de tecnología?",
    r: "No. Si usás WhatsApp, podés hacerlo. Necesitás tu celular con WhatsApp Business (gratis), una cuenta gratis de ChatGPT, Claude o Gemini y unos 15 minutos.",
  },
  {
    p: "¿Sirve para mi rubro?",
    r: "Sirve para cualquier negocio que atiende por WhatsApp: comida, peluquerías, tiendas, servicios, profesionales. El prompt adapta los textos a lo que respondas.",
  },
];

export default function EmpleadoDeWhatsApp() {
  const comprar = linkWhatsApp(KIT_WHATSAPP.mensaje);
  const muestra = linkWhatsApp('Hola DUCH! ¿Me pasan una muestra de "El empleado de WhatsApp"?');

  return (
    <main id="contenido" className="relative overflow-hidden pb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-10%] right-[-10%] h-[60vh] w-[60vw] rounded-full bg-[#25d366] opacity-[0.10] blur-[140px]"
      />

      {/* Portada */}
      <section className="contenedor pt-24 md:pt-32">
        <Link href="/#portafolio" className="text-sm text-texto-3 transition-colors duration-200 hover:text-blanco">
          ← Volver a DUCH Technologies
        </Link>

        <div className="mt-12 grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="etiqueta">Producto digital</p>
            <h1 className="mt-6 font-display text-titulo leading-[1] font-medium tracking-[-0.035em]">
              El empleado de <span className="font-serif text-[#25d366] italic">WhatsApp</span>
            </h1>
            <p className="mt-6 max-w-[44ch] text-lead text-texto-2">
              Que tu WhatsApp atienda mientras dormís o cuando no hay nadie en el negocio. Respondés 5
              preguntas y la IA te escribe todo lo que tu WhatsApp Business necesita.
            </p>

            <div className="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-5xl font-medium tracking-tight">{guaranies(KIT_WHATSAPP.precio)}</span>
              <span className="text-texto-3 line-through">{guaranies(KIT_WHATSAPP.precioNormal)}</span>
              <span className="rounded-full border border-[#25d366]/40 bg-[#25d366]/10 px-3 py-1 text-xs font-semibold text-[#5be38f]">
                Precio de lanzamiento
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <BotonLuz href={comprar} externo>
                Comprar por WhatsApp
              </BotonLuz>
              <BotonLuz href={muestra} externo variante="secundario" tamano="chico" flecha="diagonal">
                Pedir una muestra gratis
              </BotonLuz>
            </div>
            <p className="mt-5 text-sm text-texto-3">
              Pagás por transferencia o QR y recibís los archivos en el mismo chat.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-[520px] overflow-hidden rounded-[28px] shadow-[0_40px_120px_-40px_rgba(37,211,102,0.45)] ring-1 ring-white/10">
              <Image
                src="/images/productos/empleado-whatsapp.webp"
                alt="Un celular con WhatsApp Business respondiendo solo: mensaje de ausencia y respuesta rápida de delivery de una lomitería"
                width={1080}
                height={1080}
                priority
                sizes="(min-width: 1024px) 520px, 90vw"
                className="block h-auto w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Qué incluye */}
      <section className="contenedor mt-28 md:mt-36">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="etiqueta">Lo que vas a tener</p>
            <h2 className="mt-6 font-display text-subtitulo leading-[1.05] font-medium tracking-[-0.03em]">
              Tu WhatsApp Business configurado como el de un negocio grande.
            </h2>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {INCLUYE.map((item) => (
              <li key={item} className="flex gap-3 rounded-2xl border border-linea bg-white/[0.03] p-4 text-texto-2">
                <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-[#25d366]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="contenedor mt-28 md:mt-36">
        <p className="etiqueta">Cómo funciona</p>
        <h2 className="mt-6 font-display text-subtitulo leading-[1.05] font-medium tracking-[-0.03em]">
          Tres pasos, quince minutos.
        </h2>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {PASOS.map((paso, i) => (
            <li key={paso.titulo} className="rounded-3xl border border-linea bg-gris/60 p-7">
              <span className="font-display text-4xl font-medium text-[#25d366] tabular-nums">{i + 1}</span>
              <h3 className="mt-4 font-display text-xl font-medium">{paso.titulo}</h3>
              <p className="mt-3 text-texto-2">{paso.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Vista previa de la guía */}
      <section className="contenedor mt-28 md:mt-36">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="etiqueta">Qué recibís</p>
            <h2 className="mt-6 font-display text-subtitulo leading-[1.05] font-medium tracking-[-0.03em]">
              Así se ve la guía por dentro.
            </h2>
          </div>
          <ul className="grid gap-2 text-texto-2 lg:max-w-[42ch]">
            {ARCHIVOS.map((a) => (
              <li key={a.titulo}>
                <span className="font-medium text-blanco">{a.titulo}:</span> {a.texto}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="overflow-hidden rounded-xl ring-1 ring-white/10">
              <Image
                src={`/images/productos/empleado-guia-${n}.webp`}
                alt={`Página ${n} de la guía El empleado de WhatsApp`}
                width={662}
                height={936}
                sizes="(min-width: 768px) 25vw, 50vw"
                className="block h-auto w-full"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Preguntas */}
      <section className="contenedor mt-28 max-w-3xl md:mt-36">
        <p className="etiqueta">Antes de comprar</p>
        <h2 className="mt-6 font-display text-subtitulo leading-[1.05] font-medium tracking-[-0.03em]">
          Preguntas frecuentes
        </h2>
        <div className="mt-10 grid gap-3">
          {PREGUNTAS.map((q) => (
            <details key={q.p} className="group rounded-2xl border border-linea bg-white/[0.03] p-5 open:bg-white/[0.05]">
              <summary className="cursor-pointer list-none font-medium text-blanco marker:hidden">
                <span className="flex items-center justify-between gap-4">
                  {q.p}
                  <span aria-hidden="true" className="text-texto-3 transition-transform duration-200 group-open:rotate-45">
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-texto-2">{q.r}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Cierre */}
      <section className="contenedor mt-28 md:mt-36">
        <div className="rounded-[32px] border border-[#25d366]/25 bg-[radial-gradient(ellipse_at_top,rgba(37,211,102,0.16),transparent_70%)] px-6 py-14 text-center md:px-16">
          <h2 className="mx-auto max-w-[22ch] font-display text-subtitulo leading-[1.05] font-medium tracking-[-0.03em]">
            Dejá de contestar lo mismo cuarenta veces por día.
          </h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-texto-2">
            {guaranies(KIT_WHATSAPP.precio)} por única vez. Te escribimos por WhatsApp y en minutos tenés el kit.
          </p>
          <div className="mt-8 flex justify-center">
            <BotonLuz href={comprar} externo>
              Comprar por WhatsApp
            </BotonLuz>
          </div>
        </div>
      </section>
    </main>
  );
}
