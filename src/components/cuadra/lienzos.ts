import * as T from "three";
import type { Local } from "@/lib/cuadra";

/* Texturas dibujadas a mano en canvas: fachadas, carteles, interiores, veredas. Nada se descarga. */
export const ANCHO = 4.4;
export const ALTO = 4.6;
export const VANO = { x: 0.4, y: 0.12, w: 3.6, h: 2.25 };
const PPM = 150;

function lienzo(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(w);
  c.height = Math.round(h);
  return [c, c.getContext("2d")!] as const;
}

function textura(c: HTMLCanvasElement) {
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

/** Azar repetible, para que la cuadra sea siempre la misma. */
function azar(semilla: number) {
  let s = semilla;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export const altoRemate = { recto: 3.75, curvo: 4.35, escalon: 4.15, frontis: 4.45 } as const;

export function fachada(l: Local, i: number) {
  const [c, x] = lienzo(ANCHO * PPM, ALTO * PPM);
  const r = azar(i * 97 + 11);
  const Y = (m: number) => (ALTO - m) * PPM;
  const X = (m: number) => m * PPM;
  // Silueta
  x.beginPath();
  x.moveTo(0, Y(0));
  x.lineTo(0, Y(3.6));
  if (l.remate === "recto") {
    x.lineTo(0, Y(3.75));
    x.lineTo(X(ANCHO), Y(3.75));
  } else if (l.remate === "curvo") {
    x.lineTo(X(0.7), Y(3.6));
    x.bezierCurveTo(X(0.9), Y(4.6), X(ANCHO - 0.9), Y(4.6), X(ANCHO - 0.7), Y(3.6));
  } else if (l.remate === "escalon") {
    for (const [px, py] of [[0.55, 3.6], [0.55, 3.88], [1.1, 3.88], [1.1, 4.15], [3.3, 4.15], [3.3, 3.88], [3.85, 3.88], [3.85, 3.6]]) x.lineTo(X(px), Y(py));
  } else {
    x.lineTo(X(ANCHO / 2), Y(4.45));
  }
  x.lineTo(X(ANCHO), Y(3.6));
  x.lineTo(X(ANCHO), Y(0));
  x.closePath();
  x.save();
  x.clip();
  x.fillStyle = l.pared;
  x.fillRect(0, 0, c.width, c.height);
  // Revoque con manchas suaves
  for (let k = 0; k < 90; k++) {
    x.fillStyle = r() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.04)";
    x.beginPath();
    x.ellipse(r() * c.width, r() * c.height, 20 + r() * 90, 8 + r() * 40, r() * 3, 0, 7);
    x.fill();
  }
  // Humedad que baja desde el remate
  for (let k = 0; k < 14; k++) {
    const g = x.createLinearGradient(0, Y(3.7), 0, Y(3.7) + 60 + r() * 120);
    g.addColorStop(0, "rgba(30,20,20,.16)");
    g.addColorStop(1, "rgba(30,20,20,0)");
    x.fillStyle = g;
    x.fillRect(r() * c.width, Y(3.7), 4 + r() * 14, 200);
  }
  // Zócalo y moldura
  x.fillStyle = l.zocalo;
  x.fillRect(0, Y(0.62), c.width, 0.62 * PPM);
  x.fillStyle = "rgba(255,255,255,.28)";
  x.fillRect(0, Y(3.6), c.width, 9);
  x.fillStyle = "rgba(0,0,0,.25)";
  x.fillRect(0, Y(3.6) + 9, c.width, 7);
  x.restore();
  x.lineWidth = 12;
  x.strokeStyle = "rgba(255,255,255,.35)";
  x.save();
  x.clip();
  x.stroke();
  x.restore();
  // Marco y vano
  x.fillStyle = l.zocalo;
  x.fillRect(X(VANO.x) - 14, Y(VANO.y + VANO.h) - 20, X(VANO.w) + 28, X(VANO.h) + 40);
  x.clearRect(X(VANO.x), Y(VANO.y + VANO.h), X(VANO.w), X(VANO.h + VANO.y));
  // Umbral
  x.fillStyle = "#8a8f9c";
  x.fillRect(X(VANO.x), Y(VANO.y), X(VANO.w), X(VANO.y));
  return textura(c);
}

export function cartel(texto: string, l: Local, familia: string) {
  const [c, x] = lienzo(900, 210);
  x.fillStyle = l.zocalo;
  x.beginPath();
  x.roundRect(14, 14, 872, 182, 26);
  x.fill();
  x.strokeStyle = l.luz;
  x.lineWidth = 7;
  x.beginPath();
  x.roundRect(28, 28, 844, 154, 18);
  x.stroke();
  let t = 118;
  x.textAlign = "center";
  x.textBaseline = "middle";
  const fuente = () => (x.font = `700 ${t}px ${familia}`);
  fuente();
  while (x.measureText(texto).width > 770 && t > 40) {
    t -= 4;
    fuente();
  }
  x.shadowColor = l.luz;
  x.shadowBlur = 26;
  x.fillStyle = l.luz;
  x.fillText(texto, 450, 112);
  return textura(c);
}

export function interior(l: Local, i: number) {
  const [c, x] = lienzo(720, 450);
  const r = azar(i * 53 + 7);
  const g = x.createLinearGradient(0, 0, 0, 450);
  g.addColorStop(0, "#fff1d2");
  g.addColorStop(1, "#d9a869");
  x.fillStyle = g;
  x.fillRect(0, 0, 720, 450);
  x.fillStyle = l.pared;
  x.globalAlpha = 0.45;
  x.fillRect(0, 0, 720, 330);
  x.globalAlpha = 1;
  // Estantes con mercadería
  for (let f = 0; f < 3; f++) {
    const y = 105 + f * 78;
    let px = 48;
    while (px < 660) {
      const w = 14 + r() * 34, h = 22 + r() * 36;
      x.fillStyle = [l.zocalo, l.luz, "#ffffff", "#2450e8", "#ff7eb0", l.pared][Math.floor(r() * 6)];
      if (r() > 0.16) x.fillRect(px, y - h, w, h);
      px += w + 6;
    }
    x.fillStyle = "#6b4526";
    x.fillRect(38, y, 644, 9);
  }
  // Mostrador
  x.fillStyle = "#5a3820";
  x.fillRect(150, 338, 420, 112);
  x.fillStyle = "#e9ddc6";
  x.fillRect(138, 326, 444, 16);
  // Lámparas
  [180, 360, 540].forEach((lx) => {
    x.fillStyle = "#26180d";
    x.fillRect(lx - 1, 0, 3, 26);
    x.beginPath();
    x.moveTo(lx - 26, 46);
    x.lineTo(lx + 26, 46);
    x.lineTo(lx + 9, 24);
    x.lineTo(lx - 9, 24);
    x.fill();
    const h = x.createRadialGradient(lx, 48, 2, lx, 48, 90);
    h.addColorStop(0, "rgba(255,246,214,.95)");
    h.addColorStop(1, "rgba(255,246,214,0)");
    x.fillStyle = h;
    x.fillRect(lx - 90, 46, 180, 90);
  });
  return textura(c);
}

/** Página del local libre: invita a escribir el nombre del negocio. */
export function paginaLibre(familia: string) {
  const [c, x] = lienzo(1024, 640);
  x.fillStyle = "#2450e8";
  x.fillRect(0, 0, 1024, 640);
  x.fillStyle = "#ff7eb0";
  x.beginPath();
  x.arc(840, 560, 250, 0, 7);
  x.fill();
  x.fillStyle = "#fff";
  x.font = `600 104px ${familia}`;
  ["Acá va", "tu página", "web."].forEach((t, i) => x.fillText(t, 70, 190 + i * 112));
  x.font = `500 34px ${familia}`;
  x.fillText("Tocá para ponerle tu cartel", 74, 560);
  return textura(c);
}

export function vereda() {
  const [c, x] = lienzo(256, 256);
  x.fillStyle = "#cfc4ae";
  x.fillRect(0, 0, 256, 256);
  // Baldosa vainilla
  for (let a = 0; a < 2; a++)
    for (let b = 0; b < 2; b++) {
      x.save();
      x.translate(a * 128 + 64, b * 128 + 64);
      if ((a + b) % 2) x.rotate(Math.PI / 2);
      for (let k = 0; k < 5; k++) {
        x.fillStyle = k % 2 ? "#c2b69e" : "#dcd2bd";
        x.beginPath();
        x.roundRect(-60 + k * 24.4, -60, 21, 120, 9);
        x.fill();
      }
      x.restore();
    }
  const t = textura(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}

/** Asfalto mojado: donde hay charco es más transparente y se ve el reflejo. */
export function asfalto() {
  const [c, x] = lienzo(1024, 256);
  const r = azar(5);
  x.fillStyle = "rgba(18,24,48,.86)";
  x.fillRect(0, 0, 1024, 256);
  x.globalCompositeOperation = "destination-out";
  for (let k = 0; k < 26; k++) {
    const px = r() * 1024, py = r() * 256, w = 60 + r() * 170;
    for (const dx of [-1024, 0, 1024]) {
      x.save();
      x.translate(px + dx, py);
      x.scale(1, 0.24);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, w);
      g.addColorStop(0, "rgba(0,0,0,.6)");
      g.addColorStop(0.7, "rgba(0,0,0,.45)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = g;
      x.fillRect(-w, -w, w * 2, w * 2);
      x.restore();
    }
  }
  const t = textura(c);
  t.wrapS = T.RepeatWrapping;
  return t;
}

export function resplandor() {
  const [c, x] = lienzo(256, 256);
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(255,255,255,.5)");
  g.addColorStop(0.45, "rgba(255,255,255,.14)");
  g.addColorStop(0.75, "rgba(255,255,255,.03)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return textura(c);
}

/** Edificios lejanos con ventanas prendidas. */
export function horizonte() {
  const [c, x] = lienzo(2048, 320);
  const r = azar(21);
  let px = 0;
  while (px < 2048) {
    const w = 40 + r() * 90, h = 50 + r() ** 2 * 230;
    x.fillStyle = "#3a4c94";
    x.fillRect(px, 320 - h, w, h);
    for (let y = 320 - h + 12; y < 310; y += 15)
      for (let a = px + 8; a < px + w - 10; a += 13)
        if (r() > 0.62) {
          x.fillStyle = r() > 0.4 ? "#ffd98c" : "#b9d3ff";
          x.fillRect(a, y, 6, 8);
        }
    px += w + r() * 26;
  }
  const t = textura(c);
  t.wrapS = T.RepeatWrapping;
  return t;
}
