import Image from "next/image";
import { linkWhatsApp, WHATSAPP_LEGIBLE } from "@/lib/negocio";
import { Boton } from "./boton";
import { IconoWhatsApp } from "./iconos";

export function Portada() {
  return (
    <section id="inicio" className="relative overflow-hidden pt-14 pb-20 md:pt-24 md:pb-28">
      <div aria-hidden="true" className="grilla-plano absolute inset-x-0 top-0 h-[70%]" />
      <div className="contenedor relative">
        <p className="etiqueta">Estudio web · Paraguay</p>
        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <h1 className="titulo text-hero lg:col-span-8">Páginas web que hacen que tus clientes te escriban.</h1>
          <p className="max-w-[34rem] text-lead text-piedra lg:col-span-4 lg:pb-3">
            Diseñamos y programamos sitios para comercios, salones, empresas e inmobiliarias. Sin plantillas: cada
            página se arma para lo que vendés y para quien te compra.
          </p>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Boton href={linkWhatsApp()} externo icono={<IconoWhatsApp className="size-5" />} className="w-full sm:w-auto">
            Pedir presupuesto por WhatsApp
          </Boton>
          <a href="#trabajos" className="enlace font-medium">
            Ver trabajos ↓
          </a>
        </div>
        <p className="dato mt-5 text-piedra">WhatsApp {WHATSAPP_LEGIBLE}</p>

        <figure className="mt-16 md:mt-20">
          <a href="#caso-01" className="lamina-grupo block" aria-label="Ver el caso Residencias 128">
            <div className="lamina">
              <Image
                src="/images/trabajos/residencias-pisos-separados.webp"
                alt="Maqueta 3D de Residencias 128 con los cuatro pisos separados en el aire, árboles, la calle y el selector de pisos"
                width={1440}
                height={900}
                priority
                sizes="(min-width: 1376px) 1280px, (min-width: 768px) calc(100vw - 96px), calc(100vw - 40px)"
                className="h-auto w-full"
              />
            </div>
          </a>
          <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-tinta pt-3">
            <span className="dato">Caso 01 · Residencias 128 · Concepto</span>
            <span className="text-[0.9375rem] text-piedra">
              Edificio en 3D con disponibilidad por unidad y recorrido interior.
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
