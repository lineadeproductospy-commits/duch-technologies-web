import Link from "next/link";
import type { ComponentType } from "react";
import { dolares, linkWhatsApp, PAQUETES } from "@/lib/negocio";
import { rutaServicio, servicioDePaquete } from "@/lib/servicios";
import { DemoChat, DemoSitio, DemoTurnos } from "./demos";
import { DemoMaqueta } from "./maqueta/demo-maqueta";

const DEMOS: Record<string, ComponentType> = { landing: DemoChat, corporativo: DemoSitio, turnos: DemoTurnos, "3d": DemoMaqueta };

/** Cada servicio se explica con una muestra chica que funciona. */
export function Servicios() {
  return (
    <section id="servicios" className="fondo-blanco seccion">
      <div className="contenedor">
        <h2 className="titulo text-grande max-w-[13ch]">Cuatro formas de estar en internet.</h2>
        <p className="mt-6 max-w-[56ch] text-lead text-piedra">
          Tocá cada muestra para ver cómo funciona. Si no encaja ninguna, la armamos a medida. El precio te lo pasamos por
          escrito en la propuesta, antes de empezar.
        </p>
      </div>
      <div className="servicios">
        {PAQUETES.map((p) => {
          const Demo = DEMOS[p.id];
          const servicio = servicioDePaquete(p.id);
          return (
            <article key={p.id} className="servicio contenedor">
              <div className="servicio-texto">
                <h3 className="titulo text-titulo">{p.nombre}</h3>
                <p className="mt-4 text-lead">{p.para}</p>
                <ul>
                  {p.incluye.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                {p.precioDesde && <p className="mt-4 font-semibold">Desde {dolares(p.precioDesde)}</p>}
                <p className="servicio-acciones">
                  <a href={linkWhatsApp(p.mensaje)} target="_blank" rel="noopener noreferrer" className="boton boton--primario">
                    Pedir presupuesto<span className="sr-only"> de {p.nombre} (abre WhatsApp)</span>
                  </a>
                  {servicio && (
                    <Link href={rutaServicio(servicio)} className="enlace">
                      {servicio.enlace}: cómo funciona
                    </Link>
                  )}
                </p>
              </div>
              <div className={`servicio-demo servicio-demo--${p.id}`}>
                <Demo />
              </div>
            </article>
          );
        })}
      </div>
      <p className="contenedor mt-16 text-lead">
        ¿Solo querés que tu WhatsApp Business responda solo? Mirá{" "}
        <Link href="/empleado-de-whatsapp" className="enlace">
          El empleado de WhatsApp
        </Link>
        , nuestro kit para configurarlo en 15 minutos.
      </p>
    </section>
  );
}
