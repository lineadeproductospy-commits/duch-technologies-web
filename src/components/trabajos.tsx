import Image from "next/image";
import { CASOS, type Caso } from "@/lib/negocio";
import { Conceptos } from "./conceptos";
import { Persiana } from "./persiana";

const MARCO: Record<string, string> = { "01": "#cfd4dc", "02": "#e9b999", "03": "var(--acento)" };

function FichaCaso({ caso }: { caso: Caso }) {
  const vertical = caso.imagenTam[1] > caso.imagenTam[0];
  const imagen = (
    <Image
      src={caso.imagen}
      alt={caso.alt}
      width={caso.imagenTam[0]}
      height={caso.imagenTam[1]}
      sizes={vertical ? "(min-width: 768px) 26rem, 100vw" : "(min-width: 1024px) 820px, 100vw"}
      className="block h-auto w-full"
    />
  );
  return (
    <article id={`caso-${caso.numero}`} className="caso" data-vertical={vertical || undefined}>
      <Persiana color={MARCO[caso.numero]} className="caso-vidriera">
        {caso.enlace ? (
          <a
            href={caso.enlace.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${caso.enlace.texto}: ${caso.nombre} (se abre en otra pestaña)`}
            className="block"
          >
            {imagen}
          </a>
        ) : (
          imagen
        )}
      </Persiana>
      <div className="caso-texto">
        <h3 className="titulo text-titulo">{caso.nombre}</h3>
        <p className="caso-rubro">
          {caso.rubro.replace(" · ", ", ")}. {caso.tipo === "cliente" ? "Cliente." : "Concepto propio, no es un cliente."}
        </p>
        <p>{caso.problema}</p>
        <p>{caso.hicimos}</p>
        <p className="caso-logro">{caso.resultado}</p>
        {caso.enlace && (
          <a href={caso.enlace.href} target="_blank" rel="noopener noreferrer" className="boton boton--secundario mt-3">
            {caso.enlace.texto}
            <span className="sr-only"> (se abre en otra pestaña)</span>
          </a>
        )}
      </div>
    </article>
  );
}

export function Trabajos() {
  return (
    <section id="trabajos">
      <div className="fondo-noche seccion">
        <div className="contenedor">
          <h2 className="titulo text-grande max-w-[14ch]">Levantá la persiana y mirá adentro.</h2>
          <p className="mt-6 max-w-[56ch] text-lead text-papel/80">
            Qué problema tenía cada negocio, qué hicimos y cómo quedó. Cuando el diseño es propio y no de un cliente, lo decimos.
          </p>
          <div className="casos">
            {CASOS.map((c) => (
              <FichaCaso key={c.numero} caso={c} />
            ))}
          </div>
        </div>
      </div>
      <Conceptos />
    </section>
  );
}
