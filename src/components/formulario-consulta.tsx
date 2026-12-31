"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { linkWhatsApp, PAQUETES } from "@/lib/negocio";

type Errores = Partial<Record<"nombre" | "negocio" | "necesidad", string>>;
type Estado = { tipo: "inicial" } | { tipo: "listo"; enlace: string };

const OTRA = "Otra cosa / no sé todavía";

/*
 * Arma la consulta y la abre en WhatsApp con todo escrito. No guarda nada en ningún servidor:
 * el mensaje lo envía la persona desde su propio WhatsApp.
 */
export function FormularioConsulta({
  alEscribirNegocio,
  alEnviar,
}: {
  alEscribirNegocio?: (nombre: string) => void;
  alEnviar?: () => void;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [errores, setErrores] = useState<Errores>({});
  const [estado, setEstado] = useState<Estado>({ tipo: "inicial" });

  function validar(datos: FormData): Errores {
    const e: Errores = {};
    const nombre = String(datos.get("nombre") ?? "").trim();
    const negocio = String(datos.get("negocio") ?? "").trim();
    if (nombre.length < 2) e.nombre = "Escribí tu nombre.";
    if (negocio.length < 2)
      e.negocio = "Contanos el nombre o el rubro de tu negocio.";
    if (!datos.get("necesidad")) e.necesidad = "Elegí una opción.";
    return e;
  }

  function enviar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const datos = new FormData(ev.currentTarget);
    const e = validar(datos);
    setErrores(e);
    const primero = Object.keys(e)[0];
    if (primero) {
      form.current?.querySelector<HTMLElement>(`[name="${primero}"]`)?.focus();
      setEstado({ tipo: "inicial" });
      return;
    }
    const detalle = String(datos.get("detalle") ?? "").trim();
    const mensaje = [
      `Hola DUCH, soy ${String(datos.get("nombre")).trim()}.`,
      `Mi negocio: ${String(datos.get("negocio")).trim()}.`,
      `Necesito: ${datos.get("necesidad")}.`,
      detalle && `Más detalles: ${detalle}`,
    ]
      .filter(Boolean)
      .join("\n");
    const enlace = linkWhatsApp(mensaje);
    window.open(enlace, "_blank", "noopener,noreferrer");
    // Si el navegador bloquea la ventana, el enlace queda visible para abrirlo a mano.
    setEstado({ tipo: "listo", enlace });
    alEnviar?.();
  }

  const campo = (nombre: keyof Errores) => ({
    id: `${id}-${nombre}`,
    name: nombre,
    "aria-invalid": errores[nombre] ? true : undefined,
    "aria-describedby": errores[nombre] ? `${id}-${nombre}-error` : undefined,
    onInput: (ev: FormEvent<HTMLInputElement | HTMLSelectElement>) => {
      if (nombre === "negocio") alEscribirNegocio?.(ev.currentTarget.value);
      if (errores[nombre]) setErrores((prev) => ({ ...prev, [nombre]: undefined }));
    },
  });

  const error = (nombre: keyof Errores) =>
    errores[nombre] ? (
      <p
        id={`${id}-${nombre}-error`}
        className="mt-1.5 text-[0.875rem] font-semibold text-[#8f1238]"
      >
        {errores[nombre]}
      </p>
    ) : null;

  return (
    <form
      ref={form}
      onSubmit={enviar}
      noValidate
      className="space-y-5"
      aria-describedby={`${id}-nota`}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${id}-nombre`}
            className="mb-2 block font-semibold"
          >
            Tu nombre
          </label>
          <input
            {...campo("nombre")}
            type="text"
            autoComplete="name"
            className="campo"
            maxLength={60}
          />
          {error("nombre")}
        </div>
        <div>
          <label
            htmlFor={`${id}-negocio`}
            className="mb-2 block font-semibold"
          >
            Tu negocio
          </label>
          <input
            {...campo("negocio")}
            type="text"
            autoComplete="organization"
            placeholder="Ej.: Lomitería El Gordo"
            className="campo"
            maxLength={80}
          />
          {error("negocio")}
        </div>
      </div>
      <div>
        <label
          htmlFor={`${id}-necesidad`}
          className="mb-2 block font-semibold"
        >
          Qué necesitás
        </label>
        <select {...campo("necesidad")} defaultValue="" className="campo">
          <option value="" disabled>
            Elegí una opción
          </option>
          {PAQUETES.map((p) => (
            <option key={p.id}>{p.nombre}</option>
          ))}
          <option>{OTRA}</option>
        </select>
        {error("necesidad")}
      </div>
      <div>
        <label
          htmlFor={`${id}-detalle`}
          className="mb-2 block font-semibold"
        >
          Algo más <span className="normal-case">(opcional)</span>
        </label>
        <textarea
          id={`${id}-detalle`}
          name="detalle"
          rows={3}
          maxLength={500}
          placeholder="Qué vendés, si ya tenés página, para cuándo la querés…"
          className="campo resize-y"
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
        <button type="submit" className="boton boton--primario">
          Enviar por WhatsApp
        </button>
        <p id={`${id}-nota`} className="text-[0.875rem] ">
          Se abre tu WhatsApp con el mensaje escrito. Vos decidís si lo enviás.
        </p>
      </div>
      <p
        role="status"
        aria-live="polite"
        className="min-h-[1.5rem] text-[0.9375rem]"
      >
        {estado.tipo === "listo" && (
          <>
            Listo, te abrimos WhatsApp. ¿No se abrió?{" "}
            <a
              href={estado.enlace}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              Tocá acá para abrirlo
            </a>
            .
          </>
        )}
      </p>
    </form>
  );
}
