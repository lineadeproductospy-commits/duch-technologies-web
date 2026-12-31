"use client";

import { useEffect, useRef, useState } from "react";
import {
  EMAIL, INSTAGRAM_URL, INSTAGRAM_USUARIO, linkWhatsApp, TIKTOK_URL, TIKTOK_USUARIO, WHATSAPP_LEGIBLE,
} from "@/lib/negocio";
import { Avion, type Doblez } from "./avion";
import { FormularioConsulta } from "./formulario-consulta";

const CANALES = [
  { rotulo: "WhatsApp", valor: WHATSAPP_LEGIBLE, href: linkWhatsApp(), externo: true },
  { rotulo: "Instagram", valor: `@${INSTAGRAM_USUARIO}`, href: INSTAGRAM_URL, externo: true },
  { rotulo: "TikTok", valor: `@${TIKTOK_USUARIO}`, href: TIKTOK_URL, externo: true },
  { rotulo: "Correo", valor: EMAIL, href: `mailto:${EMAIL}`, externo: false },
];

/** Una hoja en blanco toma el nombre que escribe el visitante y sale volando cuando envía la consulta. */
export function Contacto() {
  const [negocio, setNegocio] = useState("");
  const nombre = negocio.trim();
  const letras = Math.max(9, nombre.length || 10);
  const [vuela, setVuela] = useState(false);
  const avion = useRef<Doblez>(null);

  useEffect(() => {
    if (!vuela) return;
    let cuadro = 0;
    const inicio = performance.now();
    const doblar = (ahora: number) => {
      const s = (ahora - inicio) / 1000;
      avion.current?.poner(Math.min(1, s / 1.1));
      if (s < 3.4) cuadro = requestAnimationFrame(doblar);
      else {
        avion.current?.poner(0);
        setVuela(false);
      }
    };
    cuadro = requestAnimationFrame(doblar);
    return () => cancelAnimationFrame(cuadro);
  }, [vuela]);

  const despegar = () => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setVuela(true);
  };
  return (
    <section id="contacto" className="amanecer seccion">
      <div className="contenedor contacto">
        <div>
          <div>
            <h2 className="titulo text-grande">La próxima que despega es la tuya.</h2>
          <p className="mt-6 max-w-[46ch] text-lead">
            Contanos qué vendés y te decimos qué página te sirve. Completá los datos y te abrimos WhatsApp con la consulta
            escrita.
            </p>
          </div>
          <div className="contacto-formulario lg:mt-8">
            <FormularioConsulta alEscribirNegocio={setNegocio} alEnviar={despegar} />
          </div>
        </div>
        <div className="tu-hoja" data-vuela={vuela || undefined} aria-hidden="true">
          <div className="tu-hoja-papel">
            <Avion ref={avion} dibujo="blanco" />
            <p>
              <b style={{ fontSize: `min(3.6rem, ${(104 / letras).toFixed(2)}cqi)` }}>{nombre || "Tu negocio"}</b>
              <span>{nombre ? "lista para despegar" : "escribí el nombre y mirá la hoja"}</span>
            </p>
          </div>
        </div>
      </div>
      <ul className="contenedor canales">
        {CANALES.map((c) => (
          <li key={c.rotulo}>
            {c.rotulo}
            <a href={c.href} {...(c.externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {c.valor}
              {c.externo && <span className="sr-only"> (se abre en otra pestaña)</span>}
            </a>
          </li>
        ))}
        <li>
          Dónde<span>Todo Paraguay, en persona o a distancia</span>
        </li>
      </ul>
    </section>
  );
}
