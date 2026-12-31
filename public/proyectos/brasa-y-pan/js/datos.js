/* Todo lo que cambia con el negocio: número, horarios, carta y precios.
   Los precios, gramajes y horarios son de ejemplo. */
window.BURGER = {
  ruta: '/proyectos/brasa-y-pan/',
  whatsapp: '595982990708', // Número de DUCH para la demo. Cambiar por el del local.

  // Día 0 = domingo. Minutos desde las 00:00; más de 1440 es después de medianoche.
  horarios: { 0: [720, 1380], 4: [1140, 1470], 5: [1140, 1470], 6: [1140, 1470] },

  // alto = cuánto levanta la pila (según el ancho); prop = alto/ancho de la foto; extra = precio por porción agregada.
  // El orden de esta lista es el orden en que se apilan.
  ingredientes: {
    base:         { nombre: 'Pan de papa', alto: 0.17, prop: 0.35 },
    carne:        { nombre: 'Carne a la leña', alto: 0.215, prop: 0.4, extra: 12000, max: 4 },
    pollo:        { nombre: 'Pollo crocante', alto: 0.24, prop: 0.43, extra: 14000, max: 2 },
    verde:        { nombre: 'Medallón de hongos y lentejas', alto: 0.21, prop: 0.4, extra: 12000, max: 2 },
    cheddar:      { nombre: 'Cheddar', alto: 0.215, prop: 0.43, extra: 6000, max: 4 },
    suizo:        { nombre: 'Queso suizo', alto: 0.215, prop: 0.48, extra: 7000, max: 4 },
    panceta:      { nombre: 'Panceta', alto: 0.1, prop: 0.35, extra: 9000, max: 2 },
    caramelizada: { nombre: 'Cebolla caramelizada', alto: 0.1, prop: 0.35, extra: 4000, max: 2 },
    aros:         { nombre: 'Aros de cebolla', alto: 0.14, prop: 0.35, extra: 7000, max: 2 },
    pickles:      { nombre: 'Pickles', alto: 0.08, prop: 0.37, extra: 3000, max: 2 },
    cebolla:      { nombre: 'Cebolla morada', alto: 0.07, prop: 0.35, extra: 2000, max: 2 },
    tomate:       { nombre: 'Tomate', alto: 0.1, prop: 0.35, extra: 3000, max: 2 },
    palta:        { nombre: 'Palta', alto: 0.09, prop: 0.38, extra: 8000, max: 2 },
    repollo:      { nombre: 'Repollo', alto: 0.13, prop: 0.4, extra: 3000, max: 2 },
    lechuga:      { nombre: 'Lechuga', alto: 0.12, prop: 0.4, extra: 2000, max: 2 },
    pan:          { nombre: 'Pan de papa con sésamo', alto: 0.43, prop: 0.44 },
  },

  hamburguesas: [
    { id: 'clasica', nombre: 'Clásica', precio: 34000, detalle: 'Carne de 150 g, cheddar, lechuga, tomate y cebolla. La que empezó todo.',
      lleva: { carne: 1, cheddar: 1, cebolla: 1, tomate: 1, lechuga: 1 } },
    { id: 'pollo', nombre: 'Pollo Crocante', precio: 38000, detalle: 'Pollo marinado en suero de leche, repollo fino y pickles.', salsa: 'Salsa picante suave',
      lleva: { pollo: 1, pickles: 1, repollo: 1 } },
    { id: 'verde', nombre: 'Verde', precio: 40000, detalle: 'Medallón de hongos y lentejas, palta y lechuga. Sin carne.', salsa: 'Mayonesa de limón',
      lleva: { verde: 1, lechuga: 1, palta: 1 } },
    { id: 'pickle', nombre: 'Pickle & Mostaza', precio: 42000, detalle: 'Carne de 180 g, pepinillos caseros y queso suizo derretido.', salsa: 'Mostaza antigua',
      lleva: { carne: 1, suizo: 1, pickles: 2 } },
    { id: 'brasa', nombre: 'La Brasa', precio: 48000, detalle: 'Doble carne de 90 g, doble cheddar y cebolla caramelizada. La de la casa.', salsa: 'Salsa de la casa',
      lleva: { carne: 2, cheddar: 2, caramelizada: 1 } },
    { id: 'ahumada', nombre: 'La Ahumada', precio: 52000, detalle: 'Doble carne de 90 g, cheddar, panceta de leña y aros de cebolla.', salsa: 'Barbacoa ahumada',
      lleva: { carne: 2, cheddar: 2, panceta: 1, aros: 1 } },
    { id: 'sinalmorzar', nombre: 'La Sin Almorzar', precio: 78000, detalle: 'Cuatro carnes de 90 g, cuatro cheddar, panceta y pickles. Se come con las dos manos.', salsa: 'Salsa de la casa',
      lleva: { carne: 4, cheddar: 4, panceta: 1, pickles: 1 } },
    { id: 'tuya', nombre: 'Armá la tuya', precio: 28000, detalle: 'Arrancás con pan y una carne. El resto lo ponés vos.', armar: true,
      lleva: { carne: 1 } },
  ],

  // Medidas de cada foto en img/platos (ancho, alto y ancho del pan, para mostrarlas a la misma escala).
  fotos: { ahumada: [999, 952, 752], brasa: [891, 899, 826], clasica: [981, 879, 848], pickle: [962, 905, 906], pollo: [992, 875, 858], sinalmorzar: [979, 991, 765], tuya: [940, 882, 906], verde: [974, 884, 869] },

  // Cada nivel de hambre propone una hamburguesa.
  hambre: ['clasica', 'brasa', 'ahumada', 'sinalmorzar'],

  acompanar: [
    { id: 'papas', nombre: 'Papas rústicas', precio: 18000, detalle: 'Con cáscara, fritas dos veces, sal de romero.' },
    { id: 'aros', nombre: 'Aros de cebolla', precio: 20000, detalle: 'Rebozado de cerveza, con salsa ranch ahumada.' },
    { id: 'mandioca', nombre: 'Mandioca frita', precio: 18000, detalle: 'Dorada por fuera, tierna por dentro, con alioli.' },
    { id: 'ensalada', nombre: 'Ensalada de repollo', precio: 14000, detalle: 'Blanco y morado, zanahoria y aderezo de manzana.' },
  ],
  tomar: [
    { id: 'limonada', nombre: 'Limonada con menta', precio: 14000, detalle: 'Limón exprimido al momento y poco azúcar.' },
    { id: 'terere', nombre: 'Tereré de la casa', precio: 12000, detalle: 'Yerba fría, yuyos de estación y mucho hielo.' },
    { id: 'cerveza', nombre: 'Cerveza artesanal', precio: 22000, detalle: 'Rubia o roja, bien fría. Solo para mayores de edad.' },
    { id: 'batido', nombre: 'Batido de vainilla', precio: 24000, detalle: 'Helado de crema, leche entera y vainilla.' },
  ],
};
