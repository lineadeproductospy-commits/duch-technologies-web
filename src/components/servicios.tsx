import Link from "next/link";
import { dolares, linkWhatsApp, PAQUETES } from "@/lib/negocio";
import { rutaServicio, servicioDePaquete } from "@/lib/servicios";

/*
 * Servicios como una planilla de obra: una fila por paquete, con lo que incluye a la vista.
 * Se lee de corrido y se compara sin abrir nada; nada de tarjetas iguales en grilla.
 */
export function Servicios() {
  return (
    <section
      id="servicios"
      className="border-y border-linea bg-blanco-puro py-20 md:py-32"
    >
      <div className="contenedor grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <div className="cota pt-3">
            <p className="etiqueta">
              <span className="text-tinta">02</span> Servicios
            </p>
          </div>
          <h2 className="titulo mt-8 text-titulo">Cuatro formas de empezar.</h2>
          <p className="mt-6 max-w-[34ch] text-piedra">
            Elegí la que se parece a lo que necesitás. Si no encaja ninguna, la
            armamos a medida.
          </p>
          {PAQUETES.every((p) => !p.precioDesde) && (
            <p className="dato mt-6 max-w-[34ch] text-piedra">
              El precio de cada paquete te lo pasamos por escrito en la
              propuesta, antes de empezar.
            </p>
          )}
        </div>

        <ol className="border-t border-tinta lg:col-span-8">
          {PAQUETES.map((p, i) => {
            const servicio = servicioDePaquete(p.id);
            return (
            <li
              key={p.id}
              className="aparecer grid gap-5 border-b border-linea-fuerte py-8 md:grid-cols-[3rem_1fr_1fr] md:gap-6"
            >
              <span className="dato text-piedra">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="titulo text-subtitulo">{p.nombre}</h3>
                <p className="mt-3 text-piedra">{p.para}</p>
                {p.precioDesde && (
                  <p className="dato mt-4">Desde {dolares(p.precioDesde)}</p>
                )}
                <a
                  href={linkWhatsApp(p.mensaje)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="enlace mt-5 inline-block font-medium"
                >
                  Pedir presupuesto →
                  <span className="sr-only">
                    {" "}
                    de {p.nombre} (abre WhatsApp)
                  </span>
                </a>
                {servicio && (
                  <Link
                    href={rutaServicio(servicio)}
                    className="enlace mt-3 block w-fit text-[0.9375rem]"
                  >
                    {servicio.enlace}: cómo funciona
                  </Link>
                )}
              </div>
              <ul
                className="space-y-2 text-[0.9375rem] md:border-l md:border-linea md:pl-6"
                aria-label={`Qué incluye ${p.nombre}`}
              >
                {p.incluye.map((x) => (
                  <li key={x} className="grid grid-cols-[1.25rem_1fr]">
                    <span aria-hidden="true" className="text-piedra">
                      —
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </li>
            );
          })}
        </ol>
      </div>
      <div className="contenedor">
        <p className="mt-12 text-piedra lg:ml-[calc(100%*4/12+2rem)]">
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
