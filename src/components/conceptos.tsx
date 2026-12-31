"use client";

import Image from "next/image";
import { useState } from "react";
import { mensajeQuieroUna } from "@/lib/vuelo";
import { CONCEPTOS } from "@/lib/negocio";

/** Lista de diseños por rubro: al recorrerla, la página de al lado sale volando y entra la siguiente. */
export function Conceptos() {
  const [activo, setActivo] = useState(0);
  return (
    <div className="fondo-azul seccion">
      <div className="contenedor">
        <h2 className="titulo text-titulo max-w-[18ch]">¿Cuál se parece a tu negocio?</h2>
        <p className="mt-5 max-w-[54ch] text-lead">
          Son diseños propios, uno por rubro. Todos se abren y se prueban como si fueran de verdad.
        </p>
        <div className="conceptos">
          <ul>
            {CONCEPTOS.map((c, i) => (
              <li
                key={c.nombre}
                className="concepto"
                data-activo={i === activo || undefined}
                onPointerEnter={() => setActivo(i)}
                onFocus={() => setActivo(i)}
              >
                <h3>
                  <a href={c.demo} target="_blank" rel="noopener noreferrer">
                    {c.rubro} <small>{c.nombre}</small>
                    <span className="sr-only">(se abre en otra pestaña)</span>
                  </a>
                </h3>
                <Image src={c.imagen} alt="" width={2880} height={1800} sizes="100vw" className="concepto-foto" />
                <div className="concepto-pie">
                  <p>{c.idea}</p>
                  <p className="concepto-enlaces">
                    {(c.versiones ?? [{ texto: "Abrir la página", href: c.demo }]).map((v) => (
                      <a key={v.href} href={v.href} target="_blank" rel="noopener noreferrer">
                        {v.texto}
                        <span className="sr-only"> de {c.nombre} (se abre en otra pestaña)</span>
                      </a>
                    ))}
                    <a href={mensajeQuieroUna(c.nombre)} target="_blank" rel="noopener noreferrer">
                      Quiero una así<span className="sr-only">, como {c.nombre} (abre WhatsApp)</span>
                    </a>
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="conceptos-aire" aria-hidden="true">
            <div className="conceptos-marco">
              {CONCEPTOS.map((c, i) => (
                <Image
                  key={c.nombre}
                  src={c.imagen}
                  alt=""
                  width={2880}
                  height={1800}
                  sizes="(min-width: 1024px) 620px, 1px"
                  data-activo={i === activo || undefined}
                />
              ))}
            </div>
            <p>{CONCEPTOS[activo].nombre}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
