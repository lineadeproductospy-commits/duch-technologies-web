import {
  EMAIL,
  INSTAGRAM_URL,
  INSTAGRAM_USUARIO,
  linkWhatsApp,
  TIKTOK_URL,
  TIKTOK_USUARIO,
  WHATSAPP_LEGIBLE,
} from "@/lib/negocio";
import { FormularioConsulta } from "./formulario-consulta";

export function Contacto() {
  const canales = [
    {
      rotulo: "WhatsApp",
      valor: WHATSAPP_LEGIBLE,
      href: linkWhatsApp(),
      externo: true,
    },
    {
      rotulo: "Instagram",
      valor: `@${INSTAGRAM_USUARIO}`,
      href: INSTAGRAM_URL,
      externo: true,
    },
    {
      rotulo: "TikTok",
      valor: `@${TIKTOK_USUARIO}`,
      href: TIKTOK_URL,
      externo: true,
    },
    { rotulo: "Correo", valor: EMAIL, href: `mailto:${EMAIL}`, externo: false },
  ];

  return (
    <section id="contacto" className="bg-tinta py-20 text-papel md:py-32">
      <div className="contenedor">
        <div className="cota cota--clara pt-3">
          <p className="etiqueta text-papel/70">
            <span className="text-papel">06</span> Contacto
          </p>
        </div>
        <div className="mt-8 grid gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7">
            <h2 className="titulo text-titulo">
              Contanos qué vendés y te decimos qué página te sirve.
            </h2>
            <p className="mt-6 max-w-[40ch] text-lead text-papel/75">
              Completá estos tres datos y te abrimos WhatsApp con la consulta
              escrita. Te respondemos con una propuesta concreta.
            </p>
            <div className="mt-10">
              <FormularioConsulta />
            </div>
          </div>
          <dl className="self-start md:col-span-5 md:pt-2">
            {canales.map((c) => (
              <div
                key={c.rotulo}
                className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-papel/20 py-4"
              >
                <dt className="dato pt-1 text-papel/60 uppercase">
                  {c.rotulo}
                </dt>
                <dd>
                  <a
                    href={c.href}
                    {...(c.externo
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="break-all underline decoration-papel/30 underline-offset-4 transition-colors duration-150 hover:decoration-papel"
                  >
                    {c.valor}
                    {c.externo && (
                      <span className="sr-only">
                        {" "}
                        (se abre en otra pestaña)
                      </span>
                    )}
                  </a>
                </dd>
              </div>
            ))}
            <div className="grid grid-cols-[6.5rem_1fr] gap-4 py-4">
              <dt className="dato pt-1 text-papel/60 uppercase">Dónde</dt>
              <dd>Paraguay. Trabajamos en persona o a distancia.</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
