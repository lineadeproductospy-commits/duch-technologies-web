import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Boton } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { IconoWhatsApp } from "@/components/iconos";
import { Pie } from "@/components/pie";
import { linkWhatsApp, URL_SITIO } from "@/lib/negocio";
import { paqueteDe, rutaServicio, SERVICIOS } from "@/lib/servicios";

export function generateStaticParams() {
  return SERVICIOS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/servicios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = SERVICIOS.find((x) => x.slug === slug);
  if (!s) return {};
  return {
    title: s.tituloSeo,
    description: s.descripcion,
    alternates: { canonical: rutaServicio(s) },
    openGraph: {
      title: s.tituloSeo,
      description: s.descripcion,
      url: rutaServicio(s),
      siteName: "DUCH",
      type: "website",
      locale: "es_PY",
      images: [{ url: "/images/og-duch.jpg", width: 1200, height: 630, alt: "DUCH, páginas web a medida en Paraguay" }],
    },
  };
}

export default async function PaginaServicio({ params }: PageProps<"/servicios/[slug]">) {
  const { slug } = await params;
  const s = SERVICIOS.find((x) => x.slug === slug);
  if (!s) notFound();

  const paquete = paqueteDe(s);
  const url = `${URL_SITIO}${rutaServicio(s)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: s.enlace,
        description: s.descripcion,
        url,
        areaServed: { "@type": "Country", name: "Paraguay" },
        provider: { "@type": "ProfessionalService", "@id": `${URL_SITIO}/#negocio`, name: "DUCH", url: URL_SITIO },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: URL_SITIO },
          { "@type": "ListItem", position: 2, name: s.enlace, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Encabezado />
      <main id="contenido">
        <section className="contenedor pt-8 pb-16 md:pt-12 md:pb-24">
          <nav aria-label="Ruta" className="dato text-piedra">
            <Link href="/" className="enlace">
              Inicio
            </Link>{" "}
            / <span aria-current="page">{s.enlace}</span>
          </nav>
          <div className="mt-8 grid border border-tinta lg:grid-cols-12">
            <div className="px-5 py-8 sm:px-8 md:py-12 lg:col-span-8">
              <h1 className="titulo text-titulo">{s.h1}</h1>
              <p className="mt-6 max-w-[56ch] text-lead text-piedra">{s.intro}</p>
              <Boton
                href={linkWhatsApp(paquete.mensaje)}
                externo
                icono={<IconoWhatsApp className="size-5" />}
                className="mt-8"
              >
                Pedir presupuesto por WhatsApp
              </Boton>
            </div>
            <div className="border-t border-tinta lg:col-span-4 lg:border-t-0 lg:border-l">
              <h2 className="etiqueta w-full border-b border-tinta px-5 py-3 sm:px-6">Qué incluye</h2>
              <ul>
                {paquete.incluye.map((x) => (
                  <li key={x} className="border-b border-linea px-5 py-3 text-[0.9375rem] last:border-b-0 sm:px-6">
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="border-y border-linea bg-blanco-puro py-16 md:py-24">
          <div className="contenedor grid gap-14 md:grid-cols-2 md:gap-12">
            {s.bloques.map((b) => (
              <div key={b.titulo} className="cota pt-8">
                <h2 className="titulo text-subtitulo">{b.titulo}</h2>
                <div className="mt-5 max-w-[56ch] space-y-4 text-piedra">
                  {b.parrafos.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="contenedor py-16 md:py-24">
          <h2 className="titulo text-titulo">Miralo funcionando.</h2>
          <p className="mt-5 max-w-[56ch] text-piedra">
            Se abren y se navegan. Los marcados como concepto son diseños propios, no clientes.
          </p>
          <ul className="mt-10 grid gap-10 md:grid-cols-2 md:gap-8">
            {s.ejemplos.map((e) => (
              <li key={e.nombre} className="lamina-grupo">
                <a href={e.href} target="_blank" rel="noopener noreferrer" className="block">
                  <span className="lamina block">
                    <Image
                      src={e.imagen}
                      alt={e.alt}
                      width={1440}
                      height={900}
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="aspect-[16/10] w-full object-cover object-top"
                    />
                  </span>
                  <span className="enlace mt-4 inline-block text-lg font-semibold">{e.nombre} ↗</span>
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
                <p className="dato mt-1 text-piedra">{e.detalle}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-linea py-16 md:py-24">
          <div className="contenedor grid gap-8 md:grid-cols-12">
            <h2 className="titulo text-subtitulo md:col-span-4">Antes de pedir tu presupuesto</h2>
            <dl className="border-t border-linea-fuerte md:col-span-8">
              {s.preguntas.map((p) => (
                <div key={p.pregunta} className="border-b border-linea-fuerte py-6">
                  <dt className="text-lg font-semibold">{p.pregunta}</dt>
                  <dd className="mt-2 max-w-[60ch] text-piedra">{p.respuesta}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="bg-tinta py-16 text-papel md:py-24">
          <div className="contenedor grid gap-10 md:grid-cols-12">
            <div className="md:col-span-7">
              <h2 className="titulo text-titulo">Contanos qué necesitás.</h2>
              <p className="mt-5 max-w-[44ch] text-papel/75">
                Te respondemos con una propuesta por escrito: qué incluye, cuánto cuesta y cuándo está lista.
              </p>
              <Boton
                href={linkWhatsApp(paquete.mensaje)}
                externo
                icono={<IconoWhatsApp className="size-5" />}
                className="mt-8"
              >
                Escribir por WhatsApp
              </Boton>
            </div>
            <nav aria-label="Otros servicios" className="md:col-span-5">
              <p className="etiqueta text-papel/70">Otros servicios</p>
              <ul className="mt-4">
                {SERVICIOS.filter((o) => o.slug !== s.slug).map((o) => (
                  <li key={o.slug} className="border-b border-papel/20">
                    <Link href={rutaServicio(o)} className="block py-4 hover:underline">
                      {o.enlace}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>
      </main>
      <Pie />
    </>
  );
}
