/* Todo lo que llega del panel se revisa acá. Devuelve un objeto nuevo, solo con lo conocido. */
export class Invalido extends Error {}
const falla = m => { throw new Invalido(m); };

const texto = (v, campo, min, max) => {
  if (typeof v !== 'string') falla(`Falta ${campo}.`);
  const t = v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim();
  if (t.length < min) falla(`Completá ${campo}.`);
  if (t.length > max) falla(`${campo[0].toUpperCase()}${campo.slice(1)}: hasta ${max} caracteres.`);
  return t;
};
const numero = (v, campo, min, max, entero = false) => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max || (entero && !Number.isInteger(v))) falla(`Revisá ${campo}: tiene que ser un número entre ${min.toLocaleString('es-PY')} y ${max.toLocaleString('es-PY')}.`);
  return v;
};
const uno = (v, campo, lista) => (lista.includes(v) ? v : falla(`Revisá ${campo}.`));
const lista = (v, campo, max) => (Array.isArray(v) && v.length <= max ? v : falla(`Revisá ${campo}: hasta ${max}.`));

export const ESTADOS = ['borrador', 'disponible', 'reservada', 'cerrada'];
export const TIPOS = ['Casa', 'Departamento', 'Dúplex', 'Terreno', 'Local comercial', 'Oficina'];

function plano(p) {
  const w = numero(p?.w, 'el ancho del plano', 1, 60), h = numero(p?.h, 'el alto del plano', 1, 60);
  const ambientes = lista(p.ambientes, 'los ambientes', 25).map(a => {
    lista(a, 'los ambientes', 5);
    const r = [texto(a[0], 'el nombre del ambiente', 1, 30), numero(a[1], 'el plano', 0, 60), numero(a[2], 'el plano', 0, 60), numero(a[3], 'el plano', .5, 60), numero(a[4], 'el plano', .5, 60)];
    if (r[1] + r[3] > w + .01 || r[2] + r[4] > h + .01) falla('Un ambiente queda fuera del plano.');
    return r;
  });
  if (!ambientes.length) falla('El plano no tiene ambientes.');
  return {
    nombre: texto(p.nombre, 'el nombre del piso', 1, 30), norte: numero(p.norte, 'el norte', 0, 360), w, h, ambientes,
    aberturas: lista(p.aberturas, 'las ventanas', 50).map(a => {
      lista(a, 'las ventanas', 6);
      const i = numero(a[0], 'las ventanas', 0, ambientes.length - 1, true), lado = uno(a[1], 'las ventanas', ['a', 'd', 'b', 'i']);
      const largo = 'ab'.includes(lado) ? ambientes[i][3] : ambientes[i][4];
      const r = [i, lado, numero(a[2], 'las ventanas', 0, 60), numero(a[3], 'las ventanas', .2, 60), uno(a[4], 'las ventanas', ['v', 'p']), numero(a[5], 'el alero', 0, 6)];
      if (r[2] + r[3] > largo + .01) falla('Una ventana es más larga que su pared.');
      return r;
    }),
    puertas: lista(p.puertas, 'las puertas', 40).map(a => {
      lista(a, 'las puertas', 4);
      return [numero(a[0], 'las puertas', 0, 60), numero(a[1], 'las puertas', 0, 60), uno(a[2], 'las puertas', ['h', 'v']), numero(a[3], 'las puertas', .4, 6)];
    }),
  };
}

export function propiedad(d) {
  if (!d || typeof d !== 'object') falla('Datos incompletos.');
  const codigo = texto(d.c, 'el código', 2, 12).toUpperCase();
  if (!/^[A-Z][A-Z0-9]*-?[A-Z0-9]+$/.test(codigo)) falla('El código lleva letras, números y un guion, por ejemplo DP-150.');
  const t = uno(d.t, 'el tipo', TIPOS), terreno = t === 'Terreno';
  const mon = uno(d.mon, 'la moneda', ['USD', 'Gs.']);
  const datos = {
    op: uno(d.op, 'la operación', ['Venta', 'Alquiler']), t, mon,
    z: texto(d.z, 'la zona', 2, 40), ti: texto(d.ti, 'el título', 8, 90), desc: texto(d.desc ?? '', 'la descripción', 0, 1500),
    precio: numero(d.precio, 'el precio', 1, mon === 'USD' ? 100_000_000 : 1_000_000_000_000, true),
    m: numero(d.m, 'la superficie', 1, 1_000_000),
    d: terreno ? 0 : numero(d.d, 'los dormitorios', 0, 30, true), b: terreno ? 0 : numero(d.b, 'los baños', 0, 30, true), g: terreno ? 0 : numero(d.g, 'las cocheras', 0, 50, true),
    planos: terreno ? [] : lista(d.planos ?? [], 'los pisos', 4).map(plano),
  };
  if (terreno && d.lote) datos.lote = { w: numero(d.lote.w, 'el frente', 1, 5000), h: numero(d.lote.h, 'el fondo', 1, 5000) };
  return { codigo, estado: uno(d.estado, 'el estado', ESTADOS), datos };
}

export const AJUSTES = { whatsapp: '595982990708', cotizacion: 7000, entrega: 30, plazo: 15, tasa: 9, garantia: 1, comision: 1 };
export function ajustes(d) {
  const whatsapp = texto(d?.whatsapp, 'el WhatsApp', 1, 25).replace(/\D/g, '');
  if (!/^[1-9]\d{9,14}$/.test(whatsapp)) falla('Escribí el WhatsApp con el código de país, por ejemplo 595 981 123 456.');
  return {
    whatsapp, cotizacion: numero(d.cotizacion, 'la cotización', 1000, 50_000),
    entrega: numero(d.entrega, 'la entrega', 10, 100), plazo: numero(d.plazo, 'el plazo', 5, 30, true), tasa: numero(d.tasa, 'el interés', 4, 16),
    garantia: uno(d.garantia, 'la garantía', [0, 1, 2]), comision: uno(d.comision, 'la comisión', [0, .5, 1]),
  };
}

export function claveNueva(v) {
  if (typeof v !== 'string' || v.length < 12) falla('La contraseña nueva tiene que tener al menos 12 caracteres.');
  if (v.length > 128) falla('La contraseña es demasiado larga.');
  if (new Set(v).size < 5) falla('Elegí una contraseña menos repetitiva.');
  return v;
}

/* Mira los primeros bytes: el nombre y el tipo que manda el navegador no son confiables. */
export function tipoDeImagen(b) {
  const es = (i, ...x) => x.every((v, k) => b[i + k] === v);
  if (es(0, 0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (es(0, 0x52, 0x49, 0x46, 0x46) && es(8, 0x57, 0x45, 0x42, 0x50)) return 'image/webp';
  return null;
}
