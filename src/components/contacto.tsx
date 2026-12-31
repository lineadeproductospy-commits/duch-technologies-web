"use client";

import { useState } from "react";
import {
  EMAIL, INSTAGRAM_URL, INSTAGRAM_USUARIO, linkWhatsApp, TIKTOK_URL, TIKTOK_USUARIO, WHATSAPP_LEGIBLE,
} from "@/lib/negocio";
import { FormularioConsulta } from "./formulario-consulta";

const CANALES = [
  { rotulo: "WhatsApp", valor: WHATSAPP_LEGIBLE, href: linkWhatsApp(), externo: true },
  { rotulo: "Instagram", valor: `@${INSTAGRAM_USUARIO}`, href: INSTAGRAM_URL, externo: true },
  { rotulo: "TikTok", valor: `@${TIKTOK_USUARIO}`, href: TIKTOK_URL, externo: true },
  { rotulo: "Correo", valor: EMAIL, href: `mailto:${EMAIL}`, externo: false },
];

/** Amanece y queda un local libre: el cartel se enciende con el nombre que escribe el visitante. */
export function Contacto() {
  const [negocio, setNegocio] = useState("");
  const nombre = negocio.trim();
  const letras = Math.max(9, nombre.length || 10);
  return (
    <section id="contacto" className="amanecer seccion">
      <div className="contenedor contacto">
        <div>
          <div>
            <h2 className="titulo text-grande">Este local está libre. Ponele tu cartel.</h2>
          <p className="mt-6 max-w-[46ch] text-lead">
            Contanos qué vendés y te decimos qué página te sirve. Completá los datos y te abrimos WhatsApp con la consulta
            escrita.
            </p>
          </div>
          <div className="contacto-formulario lg:mt-8">
            <FormularioConsulta alEscribirNegocio={setNegocio} />
          </div>
        </div>
        <div className="local-libre" aria-hidden="true">
          <div className="local-pared">
            <div className="local-cartel" data-prendido={nombre ? true : undefined}>
              <span style={{ fontSize: `min(4.2rem, ${(118 / letras).toFixed(2)}cqi)` }}>{nombre || "Tu negocio"}</span>
            </div>
            <div className="local-toldo" />
            <div className="local-vano">
              <div className="local-web">
                <b>{nombre || "Tu negocio"}</b>
                <span>{nombre ? "ya está en internet" : "todavía no abrió"}</span>
              </div>
              <span className="local-hoja" data-abierta={nombre ? true : undefined} />
            </div>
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
