import { PASOS } from "@/lib/negocio";
import { EncabezadoSeccion } from "./encabezado-seccion";

export function Proceso() {
  return (
    <section id="proceso" className="py-20 md:py-32">
      <div className="contenedor">
        <EncabezadoSeccion numero="03" nombre="Cómo trabajamos" titulo="Cuatro pasos, sin vueltas.">
          Sabés qué pasa en cada etapa, cuánto cuesta y cuándo termina antes de pagar nada.
        </EncabezadoSeccion>

        <ol className="mt-14 grid gap-10 sm:grid-cols-2 md:mt-20 lg:grid-cols-4 lg:gap-8">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="aparecer border-t border-linea-fuerte pt-5">
              <span className="titulo block text-[3rem] leading-none text-tinta" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-5 text-xl font-semibold">
                <span className="sr-only">Paso {i + 1}: </span>
                {p.titulo}
              </h3>
              <p className="mt-2 text-piedra">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
