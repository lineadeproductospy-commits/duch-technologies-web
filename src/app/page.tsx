import { Contacto } from "@/components/contacto";
import { Encabezado } from "@/components/encabezado";
import { Estudio } from "@/components/estudio";
import { Pie } from "@/components/pie";
import { Portada } from "@/components/portada";
import { Preguntas } from "@/components/preguntas";
import { Proceso } from "@/components/proceso";
import { Servicios } from "@/components/servicios";
import { Sistemas } from "@/components/sistemas";
import { Trabajos } from "@/components/trabajos";
import { rutaServicio, servicioDePaquete } from "@/lib/servicios";
import { EMAIL, INSTAGRAM_URL, PAQUETES, TIKTOK_URL, URL_SITIO, WHATSAPP } from "@/lib/negocio";

/** Otras formas en que la gente escribe la marca */
const NOMBRES = ["DUCH Technologies", "Duch Web", "duchweb.com"];

export default function Home() {
  // Datos estructurados de negocio local (sin dirección pública: atiende en todo Paraguay)
  const negocio = {
    "@type": "ProfessionalService",
    "@id": `${URL_SITIO}/#negocio`,
    name: "DUCH",
    alternateName: NOMBRES,
    description:
      "Estudio de diseño y desarrollo web en Paraguay: landings, sitios corporativos, agenda de turnos online y experiencias 3D para inmobiliarias.",
    url: URL_SITIO,
    logo: `${URL_SITIO}/icon.svg`,
    image: `${URL_SITIO}/images/og-duch.jpg`,
    telephone: `+${WHATSAPP}`,
    email: EMAIL,
    areaServed: { "@type": "Country", name: "Paraguay" },
    address: { "@type": "PostalAddress", addressCountry: "PY" },
    knowsLanguage: "es",
    sameAs: [INSTAGRAM_URL, TIKTOK_URL],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Servicios",
      itemListElement: PAQUETES.map((p) => {
        const servicio = servicioDePaquete(p.id);
        return {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: p.nombre,
            description: p.para,
            ...(servicio && { url: `${URL_SITIO}${rutaServicio(servicio)}` }),
          },
        };
      }),
    },
  };
  // El nombre del sitio que Google muestra arriba del resultado sale de este bloque
  const sitio = {
    "@type": "WebSite",
    "@id": `${URL_SITIO}/#sitio`,
    name: "DUCH",
    alternateName: NOMBRES,
    url: `${URL_SITIO}/`,
    inLanguage: "es-PY",
    publisher: { "@id": `${URL_SITIO}/#negocio` },
  };
  const jsonLd = { "@context": "https://schema.org", "@graph": [sitio, negocio] };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Encabezado />
      <main id="contenido">
        <Portada />
        <Trabajos />
        <Sistemas />
        <Servicios />
        <Proceso />
        <Estudio />
        <Preguntas />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}
