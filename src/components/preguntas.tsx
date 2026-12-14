import { Plus } from "lucide-react";
import { linkWhatsApp, PREGUNTAS } from "@/lib/negocio";

export function Preguntas() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PREGUNTAS.map((p) => ({
      "@type": "Question",
      name: p.pregunta,
      acceptedAnswer: { "@type": "Answer", text: p.respuesta },
    })),
  };

  return (
    <section id="preguntas" className="py-20 md:py-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="contenedor">
        <div className="border-t border-tinta pt-3">
          <p className="etiqueta">
            <span className="text-tinta">05</span> Preguntas frecuentes
          </p>
        </div>
        <div className="mt-8 grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:sticky md:top-28 md:col-span-5 md:self-start">
            <h2 className="titulo text-titulo">
              Lo que todos preguntan antes de empezar.
            </h2>
            <p className="mt-6 max-w-[34ch] text-piedra">
              ¿Tu pregunta no está?{" "}
              <a
                href={linkWhatsApp(
                  "Hola DUCH, tengo una consulta sobre una página web.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="enlace"
              >
                Escribinos por WhatsApp
              </a>
              .
            </p>
          </div>
          <div className="border-t border-linea-fuerte md:col-span-7">
            {PREGUNTAS.map((p) => (
              <details
                key={p.pregunta}
                className="group border-b border-linea-fuerte"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold transition-colors duration-150 hover:text-ladrillo sm:text-xl [&::-webkit-details-marker]:hidden">
                  {p.pregunta}
                  <Plus
                    className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-45"
                    aria-hidden="true"
                  />
                </summary>
                <p className="max-w-[60ch] pb-6 text-piedra">{p.respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
