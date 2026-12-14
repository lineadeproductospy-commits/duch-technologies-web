import { Plus } from "lucide-react";
import { PREGUNTAS } from "@/lib/negocio";
import { EncabezadoSeccion } from "./encabezado-seccion";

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="contenedor">
        <EncabezadoSeccion numero="05" nombre="Preguntas frecuentes" titulo="Lo que todos preguntan antes de empezar." />
        <div className="mt-12 border-t border-linea-fuerte md:mt-16 md:ml-[calc(100%*5/12)]">
          {PREGUNTAS.map((p) => (
            <details key={p.pregunta} className="group border-b border-linea-fuerte">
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
    </section>
  );
}
