import Link from "next/link";
import { dolares, linkWhatsApp, PAQUETES } from "@/lib/negocio";
import { EncabezadoSeccion } from "./encabezado-seccion";

export function Servicios() {
  return (
    <section
      id="servicios"
      className="border-y border-linea bg-blanco-puro py-20 md:py-32"
    >
      <div className="contenedor">
        <EncabezadoSeccion
          numero="02"
          nombre="Servicios"
          titulo="Cuatro formas de empezar."
        >
          Elegí el que se parece a lo que necesitás. Si no encaja ninguno, lo
          armamos a medida.
        </EncabezadoSeccion>

        <ul className="mt-14 grid border-t border-l border-linea md:mt-20 md:grid-cols-2">
          {PAQUETES.map((p, i) => (
            <li
              key={p.id}
              className="aparecer flex flex-col border-r border-b border-linea p-6 sm:p-8 lg:p-10"
            >
              <span className="dato text-piedra">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="titulo mt-3 text-subtitulo">{p.nombre}</h3>
              <p className="mt-3 text-piedra">{p.para}</p>
              <ul className="mt-6 space-y-2 text-[1rem]">
                {p.incluye.map((x) => (
                  <li key={x} className="grid grid-cols-[1.25rem_1fr]">
                    <span aria-hidden="true" className="text-piedra">
                      —
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
              {(p.plazo || p.precioDesde) && (
                <dl className="dato mt-8 grid grid-cols-2 gap-4 border-t border-linea pt-4">
                  <div>
                    <dt className="text-piedra uppercase">Plazo</dt>
                    <dd className="mt-1">{p.plazo ?? "Según el proyecto"}</dd>
                  </div>
                  <div>
                    <dt className="text-piedra uppercase">Precio</dt>
                    <dd className="mt-1">
                      {p.precioDesde
                        ? `Desde ${dolares(p.precioDesde)}`
                        : "A cotizar"}
                    </dd>
                  </div>
                </dl>
              )}
              <a
                href={linkWhatsApp(p.mensaje)}
                target="_blank"
                rel="noopener noreferrer"
                className="enlace mt-auto inline-block self-start pt-8 font-medium"
              >
                Pedir presupuesto de este paquete →
                <span className="sr-only"> (abre WhatsApp)</span>
              </a>
            </li>
          ))}
        </ul>

        {PAQUETES.every((p) => !p.plazo && !p.precioDesde) && (
          <p className="dato mt-6 text-piedra">
            Precio y plazo de cada paquete: te los pasamos por escrito en la
            propuesta, antes de empezar.
          </p>
        )}
        <p className="mt-10 text-piedra">
          ¿Solo querés que tu WhatsApp Business responda solo? Mirá{" "}
          <Link href="/empleado-de-whatsapp" className="enlace">
            El empleado de WhatsApp
          </Link>
          , nuestro kit para configurarlo en 15 minutos.
        </p>
      </div>
    </section>
  );
}
