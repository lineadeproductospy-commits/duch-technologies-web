import { PASOS } from "@/lib/negocio";
import { EncabezadoSeccion } from "./encabezado-seccion";

/*
 * El proceso dibujado como una cota: una sola línea de medida con un remate por etapa.
 * En celular la línea pasa a ser vertical.
 */
export function Proceso() {
  return (
    <section id="proceso" className="py-20 md:py-32">
      <div className="contenedor">
        <EncabezadoSeccion
          numero="03"
          nombre="Cómo trabajamos"
          titulo="Cuatro pasos, sin vueltas."
        >
          Sabés qué pasa en cada etapa, cuánto cuesta y cuándo termina antes de
          pagar nada.
        </EncabezadoSeccion>

        <ol className="relative mt-14 grid gap-10 pl-8 md:mt-20 md:grid-cols-4 md:gap-8 md:pl-0">
          {/* Línea de cota continua */}
          <span
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-[3px] w-px bg-tinta md:top-[6px] md:right-0 md:bottom-auto md:left-0 md:h-px md:w-auto"
          />
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="aparecer relative md:pt-10">
              <span
                aria-hidden="true"
                className="absolute top-1 -left-8 size-[7px] bg-tinta md:top-[3px] md:left-0"
              />
              <span className="dato text-piedra">
                Etapa {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="titulo mt-2 text-subtitulo">
                <span className="sr-only">Paso {i + 1}: </span>
                {p.titulo}
              </h3>
              <p className="mt-3 text-piedra">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
