import Image from "next/image";
import Link from "next/link";
import { CASOS, CONCEPTOS, type Caso } from "@/lib/negocio";
import { EncabezadoSeccion } from "./encabezado-seccion";

function Sello({ tipo }: { tipo: Caso["tipo"] }) {
  return (
    <span
      className={`dato inline-block border px-2 py-0.5 uppercase ${
        tipo === "cliente" ? "border-tinta text-tinta" : "border-linea-fuerte text-piedra"
      }`}
    >
      {tipo === "cliente" ? "Cliente" : "Concepto"}
    </span>
  );
}

function FichaCaso({ caso, invertido }: { caso: Caso; invertido: boolean }) {
  const vertical = caso.imagenTam[1] > caso.imagenTam[0];
  const imagen = (
    <div className={`lamina ${vertical ? "mx-auto max-w-[26rem]" : ""}`}>
      <Image
        src={caso.imagen}
        alt={caso.alt}
        width={caso.imagenTam[0]}
        height={caso.imagenTam[1]}
        sizes={vertical ? "(min-width: 768px) 26rem, 100vw" : "(min-width: 1024px) 760px, 100vw"}
        className="h-auto w-full"
      />
    </div>
  );

  return (
    <article id={`caso-${caso.numero}`} className="lamina-grupo aparecer grid gap-8 md:grid-cols-12 md:gap-10">
      <div className={`md:col-span-7 ${invertido ? "md:order-2" : ""}`}>
        {caso.enlace ? (
          <a
            href={caso.enlace.href}
            {...(caso.enlace.externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={`${caso.enlace.texto}: ${caso.nombre}`}
            className="block"
          >
            {imagen}
          </a>
        ) : (
          imagen
        )}
      </div>

      <div className={`md:col-span-5 ${invertido ? "md:order-1" : ""}`}>
        <div className="flex items-center gap-3">
          <span className="dato text-piedra">Caso {caso.numero}</span>
          <Sello tipo={caso.tipo} />
        </div>
        <h3 className="titulo mt-4 text-subtitulo">{caso.nombre}</h3>
        <p className="mt-1 text-piedra">{caso.rubro}</p>

        <dl className="mt-8 border-t border-linea">
          {[
            ["Problema", caso.problema],
            ["Qué hicimos", caso.hicimos],
            [caso.tipo === "concepto" ? "Qué logra" : "Resultado", caso.resultado],
          ].map(([rotulo, texto]) => (
            <div key={rotulo} className="grid gap-1 border-b border-linea py-4 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
              <dt className="dato pt-0.5 text-piedra uppercase">{rotulo}</dt>
              <dd className="text-[1rem] leading-relaxed">{texto}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1" aria-label="Qué incluye">
          {caso.ficha.map((f) => (
            <li key={f} className="dato text-piedra">
              + {f}
            </li>
          ))}
        </ul>

        {caso.enlace && (
          <a
            href={caso.enlace.href}
            {...(caso.enlace.externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="enlace mt-6 inline-block font-medium"
          >
            {caso.enlace.texto} ↗
            {caso.enlace.externo && <span className="sr-only"> (se abre en otra pestaña)</span>}
          </a>
        )}
      </div>
    </article>
  );
}

export function Trabajos() {
  return (
    <section id="trabajos" className="py-20 md:py-32">
      <div className="contenedor">
        <EncabezadoSeccion numero="01" nombre="Trabajos" titulo="Lo que hicimos y para qué sirvió.">
          Cada caso cuenta el problema del negocio, qué construimos y qué cambió. Marcamos como{" "}
          <span className="dato">concepto</span> lo que es diseño propio y no un cliente.
        </EncabezadoSeccion>

        <div className="mt-16 space-y-24 md:mt-24 md:space-y-32">
          {CASOS.map((c, i) => (
            <FichaCaso key={c.nombre} caso={c} invertido={i % 2 === 1} />
          ))}
        </div>

        <div className="mt-28 md:mt-36">
          <div className="aparecer flex flex-wrap items-baseline justify-between gap-4 border-t border-tinta pt-3">
            <h3 className="titulo text-subtitulo">Conceptos por rubro</h3>
            <p className="max-w-[44ch] text-piedra">
              Diseños propios para mostrar cómo resolvemos cada tipo de negocio. Se pueden abrir y navegar.
            </p>
          </div>
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {CONCEPTOS.map((c) => (
              <li key={c.nombre} className="aparecer">
                <Link href={c.demo} target="_blank" rel="noopener noreferrer" className="lamina-grupo group block">
                  <div className="lamina aspect-[16/10]">
                    <Image
                      src={c.imagen}
                      alt={c.alt}
                      width={2880}
                      height={1800}
                      sizes="(min-width: 1024px) 410px, (min-width: 640px) 50vw, 100vw"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="font-semibold transition-colors duration-150 group-hover:text-ladrillo">
                      {c.nombre} ↗<span className="sr-only"> (se abre en otra pestaña)</span>
                    </span>
                    <span className="dato border border-linea-fuerte px-2 py-0.5 text-piedra uppercase">Concepto</span>
                  </div>
                  <p className="dato mt-1 text-piedra">{c.rubro}</p>
                  <p className="mt-2 text-[0.9375rem] text-piedra">{c.idea}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
