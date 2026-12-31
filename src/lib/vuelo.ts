import { CASOS, CONCEPTOS, linkWhatsApp } from "./negocio";

/* Las páginas que flotan en la portada, en el orden en que pasan. */
export type Pagina = {
  id: string;
  nombre: string;
  detalle: string;
  /** Ruta sin extensión: hay una captura .webp y otra -m.webp para celular. Sin imagen es la hoja en blanco. */
  imagen: string | null;
  href: string;
};

function deConcepto(nombre: string, id: string): Pagina {
  const c = CONCEPTOS.find((x) => x.nombre === nombre);
  if (!c) throw new Error(`Falta el concepto ${nombre}`);
  return { id, nombre: c.nombre, detalle: `${c.rubro}, concepto`, imagen: `/images/vuelo/${id}`, href: c.demo };
}

function deCaso(nombre: string, id: string): Pagina {
  const c = CASOS.find((x) => x.nombre === nombre);
  if (!c?.enlace) throw new Error(`Falta el caso ${nombre}`);
  return {
    id,
    nombre: c.nombre,
    detalle: `${c.rubro.split(" · ")[0]}, ${c.tipo}`,
    imagen: `/images/vuelo/${id}`,
    href: c.enlace.href,
  };
}

export const PAGINAS: Pagina[] = [
  deConcepto("DUCH Burger", "burger"),
  deCaso("Microstudio", "microstudio"),
  deConcepto("DUCH Propiedades", "propiedades"),
  deConcepto("DUCH Barbería", "barberia"),
  deConcepto("Duch Tour", "tour"),
  deCaso("Residencias 128", "residencias"),
  deConcepto("DUCH Dental", "dental"),
  deConcepto("DUCH Muebles", "muebles"),
  deCaso("Magali Torres", "magali"),
  deConcepto("Duch Salon", "salon"),
  { id: "tuya", nombre: "Tu negocio", detalle: "Esta hoja sigue en blanco", imagen: null, href: "#contacto" },
];

export const mensajeQuieroUna = (nombre: string) =>
  linkWhatsApp(`Hola DUCH, vi ${nombre} en su página y quiero una parecida para mi negocio.`);
