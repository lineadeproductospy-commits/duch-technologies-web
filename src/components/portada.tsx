import { linkWhatsApp } from "@/lib/negocio";
import { Boton } from "./boton";
import { Cuadra } from "./cuadra/cuadra";
import { IconoWhatsApp } from "./iconos";

/*
 * Portada: una cuadra de locales. Cae la noche, bajan las persianas y sobre cada una
 * se enciende la página web del negocio. El texto va primero y se lee sin esperar la animación.
 */
export function Portada() {
  return (
    <section id="inicio" className="portada">
      <Cuadra>
        <div className="portada-texto">
          <h1 className="titulo">
            <span className="block">Tu local cierra.</span>
            <span className="block">Tu página web no.</span>
          </h1>
          <p>
            DUCH diseña y programa páginas web a medida en Paraguay. A cualquier hora muestran qué vendés, cuánto cuesta
            y cómo pedirlo, para que tus clientes te escriban por WhatsApp.
          </p>
          <Boton href={linkWhatsApp()} externo flecha="ninguna" icono={<IconoWhatsApp className="size-5" />}>
            Pedir presupuesto por WhatsApp
          </Boton>
        </div>
      </Cuadra>
    </section>
  );
}
