import { FileText } from "lucide-react";
import Image from "next/image";
import { linkWhatsApp, SISTEMAS, type Sistema } from "@/lib/negocio";
import { Boton } from "./boton";
import { EncabezadoSeccion } from "./encabezado-seccion";

/*
 * Programas propios que se instalan en el local. Van aparte de los trabajos de páginas web.
 * Las dos fichas comparten las filas (subgrid) para que se puedan comparar renglón a renglón.
 */
function FichaSistema({ sistema }: { sistema: Sistema }) {
  return (
    <article className="aparecer grid content-start lg:row-span-5 lg:grid-rows-subgrid">
      <div className="lamina">
        <Image
          src={sistema.imagen}
          alt={sistema.alt}
          width={1600}
          height={1000}
          sizes="(min-width: 1024px) 600px, 100vw"
          className="h-auto w-full"
        />
      </div>
      <div className="mt-6">
        <h3 className="titulo text-subtitulo">{sistema.nombre}</h3>
        <p className="mt-1 text-piedra">{sistema.rubro}</p>
      </div>
      <p className="mt-4 max-w-[52ch]">{sistema.resumen}</p>
      <ul
        className="mt-6 border-t border-tinta"
        aria-label={`Qué hace ${sistema.nombre}`}
      >
        {sistema.funciones.map((f) => (
          <li
            key={f}
            className="border-b border-linea py-3 text-[1rem] leading-relaxed"
          >
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Boton href={linkWhatsApp(sistema.mensaje)} externo>
          Pedir una demostración
          <span className="sr-only"> de {sistema.nombre} por WhatsApp</span>
        </Boton>
        <Boton
          href={sistema.propuesta}
          externo
          variante="secundario"
          flecha="ninguna"
          icono={<FileText className="size-5 shrink-0" aria-hidden="true" />}
        >
          Ver propuesta (PDF)
          <span className="sr-only"> de {sistema.nombre}</span>
        </Boton>
      </div>
    </article>
  );
}

export function Sistemas() {
  return (
    <section
      id="sistemas"
      className="border-t border-linea py-20 md:py-32"
    >
      <div className="contenedor">
        <EncabezadoSeccion
          numero="02"
          nombre="Sistemas"
          titulo="Programas para vender y controlar el stock."
        >
          Además de páginas web, hacemos sistemas propios para comercios. Los
          instalamos en tu local y te enseñamos a usarlos.
        </EncabezadoSeccion>

        <div className="mt-16 grid gap-y-20 md:mt-24 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-0">
          {SISTEMAS.map((s) => (
            <FichaSistema key={s.nombre} sistema={s} />
          ))}
        </div>

        <p className="mt-12 max-w-[75ch] text-[0.9375rem] text-piedra">
          Los dos funcionan en una computadora con Windows e imprimen un
          comprobante interno, que no es factura legal. Las pantallas muestran
          datos de ejemplo.
        </p>
      </div>
    </section>
  );
}
