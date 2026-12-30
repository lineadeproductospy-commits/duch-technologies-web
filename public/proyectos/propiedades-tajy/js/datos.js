/* Todo lo que cambia con el negocio: contacto, propiedades y valores de la calculadora.
   Las propiedades, los planos y las orientaciones son de ejemplo. */
export const NEGOCIO = {
  whatsapp: '595982990708', // Número de DUCH para la demo. Cambiar por el de la inmobiliaria.
};

export const COSTOS = {
  iva: 0.10,
  // Valores iniciales de ejemplo: el visitante los puede cambiar.
  entrega: 30, plazo: 15, tasa: 9, garantia: 1, comision: 1,
};

/* usd: valor aproximado en dólares, solo para filtrar una venta publicada en guaraníes.
   Planos en metros. x crece a la derecha, y hacia abajo.
   norte: rumbo (0 a 360) hacia el que mira el borde de arriba del plano.
   ambientes: [nombre, x, y, ancho, alto]
   aberturas: [ambiente, lado (a, d, b, i), desde, largo, tipo (v ventana, p puerta vidriada), alero en metros]
   puertas: [x, y, sentido (h, v), largo] */
export const PROPIEDADES = [
  {
    c: 'DP-104', op: 'Venta', t: 'Casa', z: 'Villa Morra', ti: 'Casa de dos plantas con quincho y piscina',
    precio: 285000, mon: 'USD', d: 4, b: 3, m: 320, g: 2, foto: '104', foco: 50,
    alt: 'Casa moderna de dos plantas con piscina al atardecer',
    planos: [
      { nombre: 'Planta baja', norte: 20, w: 16, h: 10,
        ambientes: [['Living comedor', 0, 0, 8, 6], ['Cocina', 8, 0, 4, 6], ['Quincho', 12, 0, 4, 6], ['Entrada', 0, 6, 5, 4], ['Escritorio', 5, 6, 4, 4], ['Baño', 9, 6, 3, 4], ['Lavadero', 12, 6, 4, 4]],
        aberturas: [[0, 'a', 1, 6, 'p', 1.5], [0, 'i', 1.5, 2.5, 'v', .4], [1, 'a', 1, 2, 'v', 1.5], [2, 'a', .5, 3, 'p', 0], [2, 'd', 1, 3.5, 'p', .4], [4, 'b', 1, 2, 'v', .4], [6, 'd', 1.2, 1.4, 'v', .4]],
        puertas: [[1.5, 6, 'h', 1.6], [8, 3, 'v', 1.2], [12, 3, 'v', 1.2], [5, 7, 'v', .9], [9, 8, 'v', .8], [13, 6, 'h', .9], [2, 10, 'h', 1.2]] },
      { nombre: 'Planta alta', norte: 20, w: 16, h: 10,
        ambientes: [['Dormitorio 2', 0, 0, 5, 6], ['Dormitorio 3', 5, 0, 5, 6], ['Dormitorio principal', 10, 0, 6, 6], ['Dormitorio 4', 0, 6, 5, 4], ['Estar', 5, 6, 5, 4], ['Baño', 10, 6, 3, 4], ['Baño en suite', 13, 6, 3, 4]],
        aberturas: [[0, 'a', 1, 3, 'p', 1.2], [1, 'a', 1, 3, 'p', 1.2], [2, 'a', 1, 4, 'p', 1.2], [3, 'i', 1.2, 1.8, 'v', .3], [4, 'b', 1.5, 2, 'v', .3], [6, 'd', 1.4, 1, 'v', .3]],
        puertas: [[4, 6, 'h', .9], [7, 6, 'h', .9], [5, 8, 'v', .9], [10, 8, 'v', .8], [14, 6, 'h', .8], [9.1, 6, 'h', .9]] },
    ],
  },
  {
    c: 'DP-118', op: 'Alquiler', t: 'Departamento', z: 'Carmelitas', ti: 'Departamento amoblado con balcón y amenities',
    precio: 6500000, mon: 'Gs.', d: 2, b: 2, m: 88, g: 1, foto: '118', foco: 45,
    alt: 'Living amoblado con balcón y muebles de madera',
    planos: [{ nombre: 'Planta', norte: 95, w: 11, h: 8, balcon: [0, -1.4, 5.5, 1.4],
      ambientes: [['Living comedor', 0, 0, 5.5, 5], ['Cocina', 0, 5, 3, 3], ['Entrada', 3, 5, 2.5, 3], ['Dormitorio principal', 5.5, 0, 5.5, 4], ['Baño', 5.5, 4, 2, 2], ['Baño 2', 5.5, 6, 2, 2], ['Dormitorio 2', 7.5, 4, 3.5, 4]],
      aberturas: [[0, 'a', .8, 3.8, 'p', 1.4], [3, 'a', 1.5, 2.5, 'v', .3], [6, 'd', 1, 1.8, 'v', .3], [1, 'i', 1, 1.2, 'v', .3]],
      puertas: [[1, 5, 'h', 1.2], [3.6, 5, 'h', 1.2], [5.5, 2.8, 'v', .9], [6, 4, 'h', .8], [5.5, 6.6, 'v', .8], [8, 4, 'h', .9], [3.8, 8, 'h', .9]] }],
  },
  {
    c: 'DP-121', op: 'Venta', t: 'Terreno', z: 'Luque', ti: 'Terreno de 12 × 30 m, a dos cuadras del asfalto',
    precio: 180000000, mon: 'Gs.', d: 0, b: 0, m: 360, g: 0, foto: '121', foco: 30,
    alt: 'Terreno con pasto, árboles y muralla', usd: 25000, lote: { w: 12, h: 30 }, planos: [],
  },
  {
    c: 'DP-125', op: 'Venta', t: 'Casa', z: 'San Lorenzo', ti: 'Casa a estrenar en barrio cerrado',
    precio: 98000, mon: 'USD', d: 3, b: 2, m: 150, g: 1, foto: '125', foco: 55,
    alt: 'Casa de una planta con fachada de piedra y jardín',
    planos: [{ nombre: 'Planta', norte: 130, w: 15, h: 10,
      ambientes: [['Living comedor', 0, 0, 7, 6], ['Cocina', 7, 0, 4, 4], ['Pasillo', 7, 4, 4, 2], ['Dormitorio principal', 11, 0, 4, 5], ['Dormitorio 2', 0, 6, 4, 4], ['Lavadero', 4, 6, 3, 4], ['Baño', 7, 6, 2, 4], ['Baño 2', 9, 6, 2, 4], ['Dormitorio 3', 11, 5, 4, 5]],
      aberturas: [[0, 'a', 1.5, 4, 'p', 1.2], [0, 'i', 2, 2, 'v', .6], [1, 'a', 1, 2, 'v', .6], [3, 'a', 1, 2, 'v', .6], [4, 'i', 1, 2, 'v', .6], [8, 'd', 1.5, 2, 'v', .6]],
      puertas: [[7, 1.5, 'v', 1.2], [7, 4.6, 'v', 1.1], [11, 4.05, 'v', .85], [11, 5.1, 'v', .85], [7.5, 6, 'h', .8], [9.5, 6, 'h', .8], [2, 6, 'h', .9], [5, 6, 'h', .9], [0, .4, 'v', 1.1]] }],
  },
  {
    c: 'DP-130', op: 'Alquiler', t: 'Local comercial', z: 'Fernando de la Mora', ti: 'Salón sobre avenida con dos vidrieras',
    precio: 9000000, mon: 'Gs.', d: 0, b: 1, m: 140, g: 3, foto: '130', foco: 45,
    alt: 'Edificio comercial con vidrieras en una esquina',
    planos: [{ nombre: 'Planta', norte: 200, w: 14, h: 10,
      ambientes: [['Salón', 0, 0, 14, 7.5], ['Depósito', 0, 7.5, 9, 2.5], ['Baño', 9, 7.5, 2.5, 2.5], ['Oficina', 11.5, 7.5, 2.5, 2.5]],
      aberturas: [[0, 'a', 1, 4.5, 'p', .8], [0, 'a', 8.5, 4.5, 'p', .8], [3, 'd', .7, 1.2, 'v', .3]],
      puertas: [[6.2, 0, 'h', 1.6], [4, 7.5, 'h', 1], [9.8, 7.5, 'h', .8], [12.2, 7.5, 'h', .9]] }],
  },
  {
    c: 'DP-133', op: 'Venta', t: 'Departamento', z: 'Villa Morra', ti: 'Departamento en piso 12 con vista al río',
    precio: 165000, mon: 'USD', d: 3, b: 2, m: 115, g: 2, foto: '133', foco: 70,
    alt: 'Balcón alto con vista al río al atardecer',
    planos: [{ nombre: 'Planta', norte: 280, w: 11.5, h: 10, balcon: [0, -1.8, 6.5, 1.8],
      ambientes: [['Living comedor', 0, 0, 6.5, 5.5], ['Cocina', 0, 5.5, 3.5, 4.5], ['Entrada', 3.5, 5.5, 3, 1.5], ['Baño', 3.5, 7, 3, 3], ['Dormitorio principal', 6.5, 0, 5, 4], ['Baño en suite', 6.5, 4, 2.5, 2], ['Vestidor', 9, 4, 2.5, 2], ['Dormitorio 2', 6.5, 6, 2.5, 4], ['Dormitorio 3', 9, 6, 2.5, 4]],
      aberturas: [[0, 'a', .8, 4.8, 'p', 1.8], [1, 'i', 1.5, 1.6, 'v', .3], [4, 'a', 1.2, 2.6, 'v', .3], [7, 'b', .5, 1.5, 'v', .3], [8, 'b', .5, 1.5, 'v', .3]],
      puertas: [[1.2, 5.5, 'h', 1.1], [4.4, 5.5, 'h', 1.2], [6.5, 2.8, 'v', .9], [7.2, 4, 'h', .8], [9.8, 4, 'h', .8], [4.5, 7, 'h', .8], [6.5, 6.05, 'v', .85], [9, 6.1, 'v', .85], [3.5, 5.7, 'v', 1]] }],
  },
  {
    c: 'DP-137', op: 'Alquiler', t: 'Casa', z: 'Lambaré', ti: 'Casa con patio grande y cochera techada',
    precio: 4200000, mon: 'Gs.', d: 3, b: 2, m: 180, g: 2, foto: '137', foco: 45,
    alt: 'Casa con techo de tejas, galería y patio arbolado',
    planos: [{ nombre: 'Planta', norte: 350, w: 18, h: 10, balcon: [0, -2.6, 11.5, 2.6, 'Galería'],
      ambientes: [['Living comedor', 0, 0, 7, 6], ['Cocina', 7, 0, 4.5, 6], ['Dormitorio principal', 11.5, 0, 6.5, 5], ['Lavadero', 0, 6, 3, 4], ['Dormitorio 3', 3, 6, 4.5, 4], ['Baño', 7.5, 6, 2, 4], ['Baño 2', 9.5, 6, 2, 4], ['Dormitorio 2', 11.5, 5, 6.5, 5]],
      aberturas: [[0, 'a', 1.2, 4.4, 'p', 2.6], [0, 'i', 2, 2, 'v', .6], [1, 'a', 1, 2.2, 'p', 2.6], [2, 'a', 2, 2.4, 'v', .6], [2, 'd', 1.4, 2, 'v', .6], [7, 'd', 1.4, 2, 'v', .6], [4, 'b', 1.2, 2, 'v', .6]],
      puertas: [[7, 3, 'v', 1.2], [11.5, 3.6, 'v', .9], [11.5, 5.1, 'v', .85], [1, 6, 'h', .9], [5, 6, 'h', .9], [8, 6, 'h', .8], [10, 6, 'h', .8]] }],
  },
  {
    c: 'DP-140', op: 'Venta', t: 'Departamento', z: 'Carmelitas', ti: 'Monoambiente equipado, pensado para renta',
    precio: 72000, mon: 'USD', d: 1, b: 1, m: 42, g: 1, foto: '140', foco: 45,
    alt: 'Monoambiente luminoso con cama, mesa y cocina',
    planos: [{ nombre: 'Planta', norte: 60, w: 7, h: 6,
      ambientes: [['Ambiente único', 0, 0, 7, 3.8], ['Cocina', 0, 3.8, 4.5, 2.2], ['Baño', 4.5, 3.8, 2.5, 2.2]],
      aberturas: [[0, 'a', 1, 3.2, 'p', .4], [0, 'd', 1, 1.4, 'v', .3]],
      puertas: [[1, 3.8, 'h', 2.2], [5.2, 3.8, 'h', .8], [0, 4.5, 'v', .9]] }],
  },
  {
    c: 'DP-144', op: 'Alquiler', t: 'Departamento', z: 'Luque', ti: 'Departamento a estrenar cerca del aeropuerto',
    precio: 3100000, mon: 'Gs.', d: 2, b: 1, m: 65, g: 1, foto: '144', foco: 48,
    alt: 'Edificio de cuatro pisos con balcones y árboles',
    planos: [{ nombre: 'Planta', norte: 320, w: 10, h: 6.5, balcon: [0, -1.2, 5, 1.2],
      ambientes: [['Living comedor', 0, 0, 5, 4], ['Cocina', 0, 4, 3, 2.5], ['Baño', 3, 4, 2, 2.5], ['Dormitorio principal', 5, 0, 5, 3.5], ['Dormitorio 2', 5, 3.5, 5, 3]],
      aberturas: [[0, 'a', 1, 3, 'p', 1.2], [3, 'a', 1.4, 2, 'v', .3], [4, 'd', .8, 1.6, 'v', .3], [1, 'i', .8, 1, 'v', .3]],
      puertas: [[1, 4, 'h', 1.1], [3.6, 4, 'h', .8], [5, 2.4, 'v', .85], [5, 3.6, 'v', .4], [0, 2.8, 'v', .9]] }],
  },
];

export const precio = (p, conMes = true) =>
  `${p.mon} ${p.precio.toLocaleString('es-PY')}${conMes && p.op === 'Alquiler' ? ' por mes' : ''}`;

export const enlaceWhatsApp = texto => `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(texto)}`;
