import * as T from "three";

function lienzo(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  if (!x) throw new Error("Sin canvas 2D");
  return [c, x] as const;
}

function textura(c: HTMLCanvasElement) {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  return t;
}

/** La captura de una página con la barra del navegador arriba. */
export function hojaWeb(img: HTMLImageElement, nombre: string, familia: string) {
  const w = img.naturalWidth;
  const h = Math.round(w / 1.6);
  const barra = Math.round(w * 0.034);
  const [c, x] = lienzo(w, h);
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, w, h);
  // Se ajusta al ancho; lo que sobra abajo queda fuera, como en un navegador.
  x.drawImage(img, 0, barra, w, (w * img.naturalHeight) / img.naturalWidth);
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, w, barra);
  ["#0b1330", "#1c43d6", "#5cd6ff"].forEach((color, i) => {
    x.fillStyle = color;
    x.beginPath();
    x.arc(barra * (0.7 + i * 0.62), barra / 2, barra * 0.17, 0, 7);
    x.fill();
  });
  x.fillStyle = "#0b1330";
  x.font = `600 ${Math.round(barra * 0.46)}px ${familia}`;
  x.textBaseline = "middle";
  x.fillText(nombre, barra * 2.9, barra * 0.53);
  return textura(c);
}

/** La hoja que falta escribir: la del próximo cliente. */
export function hojaEnBlanco(familia: string) {
  const [c, x] = lienzo(1200, 750);
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, 1200, 750);
  x.strokeStyle = "#5cd6ff";
  x.lineWidth = 6;
  x.setLineDash([22, 18]);
  x.strokeRect(36, 36, 1128, 678);
  x.fillStyle = "#1c43d6";
  x.font = `700 124px ${familia}`;
  ["Esta hoja", "es para", "tu negocio."].forEach((s, i) => x.fillText(s, 100, 220 + i * 132));
  x.fillStyle = "#0b1330";
  x.font = `500 40px ${familia}`;
  x.fillText("Tocala y contanos qué vendés", 104, 632);
  return textura(c);
}
