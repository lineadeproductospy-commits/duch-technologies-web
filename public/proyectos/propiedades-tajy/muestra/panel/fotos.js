/* Achica cada foto en el teléfono antes de subirla. Al redibujarla también se van
   los datos ocultos del archivo, como la ubicación donde se sacó. */
const aBlob = (c, tipo, q) => new Promise(r => c.toBlob(r, tipo, q));

async function reducir(img, ancho, tope) {
  const e = Math.min(1, ancho / img.width);
  const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(img.width * e)), height: Math.max(1, Math.round(img.height * e)) });
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  for (const q of [.82, .7, .55]) {
    let b = await aBlob(c, 'image/webp', q);
    if (b?.type !== 'image/webp') b = await aBlob(c, 'image/jpeg', q); // Safari no guarda WebP
    if (b && b.size <= tope) return b;
  }
  throw new Error('La foto es demasiado pesada.');
}

export async function prepararFoto(archivo) {
  let img;
  try { img = await createImageBitmap(archivo, { imageOrientation: 'from-image' }); } catch { throw new Error(`No pudimos abrir «${archivo.name}». Usá una foto JPG, PNG o WebP.`); }
  try { return { g: await reducir(img, 1600, 1_400_000), m: await reducir(img, 800, 600_000) }; } finally { img.close(); }
}
