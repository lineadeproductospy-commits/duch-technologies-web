import { CASOS, CONCEPTOS, linkWhatsApp } from "./negocio";

/* La cuadra: cada trabajo es un local. El orden es el orden en la vereda, de izquierda a derecha. */
export type Objeto =
  | "hamburguesa" | "poste" | "ojo" | "diente" | "sillon" | "edificio" | "globo" | "casa" | "tijera" | "tele" | "mas";

export type Local = {
  id: string;
  /** Cartel del frente */
  cartel: string;
  nombre: string;
  detalle: string;
  imagen: string | null;
  href: string;
  externo?: boolean;
  /** Pared, zócalo y color de la luz del cartel */
  pared: string;
  zocalo: string;
  luz: string;
  /** Remate de la fachada */
  remate: "recto" | "curvo" | "escalon" | "frontis";
  objeto: Objeto;
};

type Aspecto = Pick<Local, "id" | "cartel" | "pared" | "zocalo" | "luz" | "remate" | "objeto">;

function deConcepto(nombre: string, a: Aspecto): Local {
  const c = CONCEPTOS.find((x) => x.nombre === nombre);
  if (!c) throw new Error(`Falta el concepto ${nombre}`);
  return { ...a, nombre: c.nombre, detalle: `${c.rubro}, concepto`, imagen: `/images/cuadra/${a.id}.webp`, href: c.demo };
}

function deCaso(nombre: string, a: Aspecto): Local {
  const c = CASOS.find((x) => x.nombre === nombre);
  if (!c?.enlace) throw new Error(`Falta el caso ${nombre}`);
  return {
    ...a,
    nombre: c.nombre,
    detalle: `${c.rubro.split(" · ")[0]}, ${c.tipo}`,
    imagen: `/images/cuadra/${a.id}.webp`,
    href: c.enlace.href,
    externo: c.enlace.externo,
  };
}

export const LOCALES: Local[] = [
  deConcepto("DUCH Muebles", { id: "muebles", cartel: "Muebles", pared: "#e8d9bd", zocalo: "#6d4a2f", luz: "#ffd08a", remate: "frontis", objeto: "sillon" }),
  deConcepto("Duch Tour", { id: "tour", cartel: "Duch Tour", pared: "#2f9c95", zocalo: "#17524f", luz: "#ffd9a0", remate: "curvo", objeto: "globo" }),
  deConcepto("DUCH Barbería", { id: "barberia", cartel: "Barbería", pared: "#d9483b", zocalo: "#5c1712", luz: "#ffffff", remate: "escalon", objeto: "poste" }),
  deConcepto("DUCH Burger", { id: "burger", cartel: "Burger", pared: "#f2b134", zocalo: "#7a3d12", luz: "#ffe08a", remate: "curvo", objeto: "hamburguesa" }),
  deCaso("Microstudio", { id: "microstudio", cartel: "Microstudio", pared: "#f0e9e2", zocalo: "#3a2c27", luz: "#ffc9a3", remate: "recto", objeto: "ojo" }),
  deConcepto("DUCH Dental", { id: "dental", cartel: "Dental", pared: "#58b7dc", zocalo: "#1c5878", luz: "#c9f4ff", remate: "escalon", objeto: "diente" }),
  deCaso("Residencias 128", { id: "residencias", cartel: "Residencias 128", pared: "#cfd4dc", zocalo: "#555d6b", luz: "#ffffff", remate: "recto", objeto: "edificio" }),
  deConcepto("DUCH Propiedades", { id: "propiedades", cartel: "Propiedades", pared: "#c9694a", zocalo: "#5a2a1c", luz: "#ffd9a0", remate: "frontis", objeto: "casa" }),
  deConcepto("DUCH Salón Premium", { id: "salon", cartel: "Salón", pared: "#8c3f74", zocalo: "#3d1833", luz: "#ffe0b0", remate: "curvo", objeto: "tijera" }),
  deCaso("Magali Torres", { id: "magali", cartel: "Magartes", pared: "#f58a45", zocalo: "#20306b", luz: "#fff2a8", remate: "recto", objeto: "tele" }),
  {
    id: "tuyo", cartel: "Tu negocio", nombre: "Tu negocio", detalle: "Este local está libre", imagen: null, href: "#contacto",
    pared: "#2450e8", zocalo: "#0f2478", luz: "#ffffff", remate: "escalon", objeto: "mas",
  },
];

export const LOCAL_INICIAL = 3;

export const mensajeQuieroUna = (nombre: string) =>
  linkWhatsApp(`Hola DUCH, vi ${nombre} en su página y quiero una parecida para mi negocio.`);
