import { EncabezadoSeccion } from "./encabezado-seccion";
import { Marca } from "./marca";

export function Estudio() {
  return (
    <section id="estudio" className="border-y border-linea bg-papel-2 py-20 md:py-32">
      <div className="contenedor">
        <EncabezadoSeccion
          numero="04"
          nombre="Estudio"
          titulo="Hablás con quien diseña y programa tu página."
        />
        <div className="mt-12 md:mt-16">
          <div className="aparecer max-w-[44rem] space-y-5 text-lead">
            <p>
              DUCH Technologies es un estudio paraguayo de diseño y desarrollo web. No hay vendedores en el medio: quien
              te responde por WhatsApp es quien diseña tu página, la programa y la publica.
            </p>
            <p className="text-piedra">
              Lo hacemos porque acá casi todos los negocios venden por WhatsApp, y una buena página es la forma más
              directa de que ese WhatsApp suene más. Que el cliente llegue sabiendo qué vendés, cuánto cuesta y cómo
              reservar, y solo te escriba para cerrar.
            </p>
            <p className="text-piedra">
              Por eso no usamos plantillas. Antes de diseñar te preguntamos qué te consultan todos los días, y la página
              responde eso.
            </p>
          </div>
          {/* Firma del estudio: fila propia a todo el ancho, como el sello de una lámina */}
          <div className="aparecer mt-16 overflow-hidden border-t border-tinta pt-8 md:mt-24" aria-hidden="true">
            <Marca grande />
          </div>
        </div>
      </div>
    </section>
  );
}
