import { linkWhatsApp } from "@/lib/negocio";
import { Boton } from "./boton";
import { IconoWhatsApp } from "./iconos";
import { Vuelo } from "./vuelo/vuelo";

/*
 * Portada: las páginas web flotan en el cielo. Al pasar de una a otra, la que estaba se dobla
 * en avión de papel y sale volando. El texto va primero y se lee sin esperar la animación.
 */
export function Portada() {
  return (
    <section id="inicio" className="portada">
      <Vuelo>
        <div className="portada-texto">
          <h1 className="titulo">
            <span className="block">Páginas web que</span>
            <span className="block">levantan vuelo.</span>
          </h1>
          <p>
            DUCH diseña y programa páginas web a medida en Paraguay. Muestran qué vendés, cuánto cuesta y cómo pedirlo,
            para que tus clientes te escriban por WhatsApp.
          </p>
          <Boton href={linkWhatsApp()} externo flecha="ninguna" icono={<IconoWhatsApp className="size-5" />}>
            Pedir presupuesto por WhatsApp
          </Boton>
        </div>
      </Vuelo>
    </section>
  );
}
