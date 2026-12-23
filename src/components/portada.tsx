import Image from "next/image";
import { linkWhatsApp, WHATSAPP_LEGIBLE } from "@/lib/negocio";
import { Boton } from "./boton";
import { IconoWhatsApp } from "./iconos";

/*
 * Portada como una lámina de arquitectura: el trabajo ocupa el dibujo y el "cajetín"
 * (el recuadro de datos que tiene todo plano) dice qué hacemos, para quién y cómo pedirlo.
 */
const DATOS = [
  ["Hacemos", "Landings, sitios corporativos, agenda de turnos y maquetas 3D"],
  ["Para", "Comercios, salones, empresas e inmobiliarias"],
  ["Contacto", `WhatsApp ${WHATSAPP_LEGIBLE}`],
] as const;

export function Portada() {
  return (
    <section id="inicio" className="relative pt-6 pb-20 md:pt-10 md:pb-28">
      <div className="contenedor">
        <div className="grid border border-tinta lg:grid-cols-12">
          {/* Cajetín */}
          <div className="order-1 flex flex-col border-tinta lg:order-2 lg:col-span-5 lg:border-l xl:col-span-4">
            <div className="flex items-baseline justify-between border-b border-tinta px-5 py-3 sm:px-6">
              <span className="etiqueta">Diseño web en Paraguay</span>
              <span className="dato hidden text-piedra sm:inline">
                Lámina 00
              </span>
            </div>
            <div className="px-5 pt-7 pb-8 sm:px-6">
              <h1 className="titulo text-[clamp(2.25rem,1.6rem+2.6vw,3.5rem)]">
                Páginas web que hacen que tus clientes te escriban.
              </h1>
              <p className="mt-5 text-piedra">
                DUCH diseña y programa páginas web a medida en Paraguay. Sin
                plantillas: cada página se arma para lo que vendés y para quien te compra.
              </p>
              <Boton
                href={linkWhatsApp()}
                externo
                ancho
                icono={<IconoWhatsApp className="size-5" />}
                className="mt-7"
              >
                Pedir presupuesto por WhatsApp
              </Boton>
            </div>
            <dl className="mt-auto border-t border-tinta">
              {DATOS.map(([rotulo, valor]) => (
                <div
                  key={rotulo}
                  className="grid grid-cols-[5.5rem_1fr] gap-3 border-b border-linea px-5 py-3 last:border-b-0 sm:px-6"
                >
                  <dt className="dato pt-0.5 text-piedra uppercase">
                    {rotulo}
                  </dt>
                  <dd className="text-[0.9375rem]">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Dibujo: un trabajo real */}
          <figure className="lamina-grupo relative order-2 border-t border-tinta lg:order-1 lg:col-span-7 lg:border-t-0 xl:col-span-8">
            <a
              href="#caso-01"
              className="block h-full overflow-hidden"
              aria-label="Ver el caso Residencias 128"
            >
              <Image
                src="/images/trabajos/residencias-pisos-separados.webp"
                alt="Maqueta 3D de Residencias 128 con los cuatro pisos separados en el aire, árboles, la calle y el selector de pisos"
                width={1440}
                height={900}
                priority
                sizes="(min-width: 1280px) 850px, (min-width: 1024px) 58vw, 100vw"
                className="h-full w-full aspect-[4/3] object-cover object-[0%_20%] lg:aspect-auto lg:min-h-[34rem]"
              />
            </a>
            <figcaption className="absolute bottom-0 left-0 border-t border-r border-tinta bg-papel px-4 py-2">
              <span className="dato">Caso 01 · Residencias 128 · Concepto</span>
            </figcaption>
          </figure>
        </div>
        <p className="mt-4 text-right">
          <a href="#trabajos" className="enlace text-[0.9375rem]">
            Ver los trabajos ↓
          </a>
        </p>
      </div>
    </section>
  );
}
