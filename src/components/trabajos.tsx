import Image from "next/image";
import Link from "next/link";
import { CASOS, CONCEPTOS, type Caso } from "@/lib/negocio";
import { EncabezadoSeccion } from "./encabezado-seccion";

function Sello({ tipo }: { tipo: Caso["tipo"] }) {
  return (
    <span
      className={`dato inline-block border px-2 py-0.5 uppercase ${
        tipo === "cliente"
          ? "border-tinta text-tinta"
          : "border-linea-fuerte text-piedra"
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
        sizes={
          vertical
            ? "(min-width: 768px) 26rem, 100vw"
            : "(min-width: 1024px) 760px, 100vw"
        }
        className="h-auto w-full"
      />
    </div>
  );

  return (
    <article
      id={`caso-${caso.numero}`}
      className="lamina-grupo aparecer grid gap-8 md:grid-cols-12 md:gap-10"
    >
      <div className={`md:col-span-7 ${invertido ? "md:order-2" : ""}`}>
        {caso.enlace ? (
          <a
            href={caso.enlace.href}
            {...(caso.enlace.externo
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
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
            [
              caso.tipo === "concepto" ? "Qué logra" : "Resultado",
              caso.resultado,
            ],
          ].map(([rotulo, texto]) => (
            <div
              key={rotulo}
              className="grid gap-1 border-b border-linea py-4 sm:grid-cols-[8.5rem_1fr] sm:gap-4"
            >
              <dt className="dato pt-0.5 text-piedra uppercase">{rotulo}</dt>
              <dd className="text-[1rem] leading-relaxed">{texto}</dd>
            </div>
          ))}
        </dl>

        <ul
          className="mt-5 flex flex-wrap gap-x-4 gap-y-1"
          aria-label="Qué incluye"
        >
          {caso.ficha.map((f) => (
            <li key={f} className="dato text-piedra">
              + {f}
            </li>
          ))}
        </ul>

        {caso.enlace && (
          <a
            href={caso.enlace.href}
            {...(caso.enlace.externo
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="enlace mt-6 inline-block font-medium"
          >
            {caso.enlace.texto} ↗
            {caso.enlace.externo && (
              <span className="sr-only"> (se abre en otra pestaña)</span>
            )}
          </a>
        )}
      </div>
    </article>
  );
}

export function Trabajos() {
  return (
    <section id="trabajos" className="pt-10 pb-20 md:pt-14 md:pb-32">
      <div className="contenedor">
        <EncabezadoSeccion
          numero="01"
          nombre="Trabajos"
          titulo="Lo que hicimos y para qué sirvió."
        >
          Cada caso cuenta el problema del negocio, qué construimos y qué
          cambió. Marcamos como <span className="dato">concepto</span> lo que es
          diseño propio y no un cliente.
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
              Diseños propios, no clientes: muestran cómo resolvemos cada rubro.
              Todos se abren y se navegan.
            </p>
          </div>
          {/* Índice de láminas: una fila por concepto, no tarjetas repetidas */}
          <ol className="mt-8 border-t border-tinta">
            {CONCEPTOS.map((c, i) => (
              <li
                key={c.nombre}
                className="aparecer border-b border-linea-fuerte"
              >
                <Link
                  href={c.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lamina-grupo group grid grid-cols-[5.5rem_1fr] items-center gap-4 py-4 sm:grid-cols-[2.5rem_9rem_minmax(0,1fr)_auto] sm:gap-6 md:grid-cols-[2.5rem_9rem_12rem_minmax(0,1fr)_auto] lg:grid-cols-[2.5rem_11rem_14rem_minmax(0,1fr)_auto]"
                >
                  <span className="dato hidden text-piedra sm:block">
                    C{String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="lamina block aspect-[16/10]">
                    <Image
                      src={c.imagen}
                      alt=""
                      width={2880}
                      height={1800}
                      sizes="176px"
                      className="h-full w-full object-cover object-top"
                    />
                  </span>
                  <span className="min-w-0 md:contents">
                    <span className="block md:self-center">
                      <span className="block font-semibold transition-colors duration-150 group-hover:text-ladrillo">
                        {c.nombre}
                      </span>
                      <span className="dato block text-piedra">{c.rubro}</span>
                    </span>
                    <span className="mt-1 block text-[0.9375rem] text-piedra md:mt-0 md:self-center">
                      {c.idea}
                    </span>
                  </span>
                  <span className="dato hidden items-center gap-3 sm:flex">
                    <span className="border border-linea-fuerte px-2 py-0.5 text-piedra uppercase">
                      Concepto
                    </span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    >
                      ↗
                    </span>
                  </span>
                  <span className="sr-only">
                    Abrir el diseño, se abre en otra pestaña
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
