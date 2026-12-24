/* Todo lo que cambia con el negocio está acá: precios, horarios y contacto. */
window.BARBERIA = {
  whatsapp: '595982990708', // Número de DUCH para la demo. Cambiar por el de la barbería.

  // archivo: null hasta tener la foto; después, por ejemplo, 'portada.webp' (va en img/fotos/)
  fotos: {
    portada: { archivo: 'portada.webp', n: 1, titulo: 'Portada', alt: 'Sillón de barbero de cuero rojo frente a un espejo redondo' },
    clasico: { archivo: 'clasico.webp', n: 2, titulo: 'Corte clásico', alt: 'Corte clásico a tijera visto de atrás' },
    degradado: { archivo: 'degradado.webp', n: 3, titulo: 'Degradado', alt: 'Degradado medio con textura arriba' },
    rapado: { archivo: 'rapado.webp', n: 4, titulo: 'Rapado', alt: 'Barbero pasando la máquina en un rapado parejo' },
    barba: { archivo: 'barba.webp', n: 5, titulo: 'Barba', alt: 'Barbero perfilando una barba con navaja' },
    herramientas: { archivo: 'herramientas.webp', n: 6, titulo: 'Herramientas', alt: 'Tijeras, navaja, máquina y peines sobre una repisa' },
    local: { archivo: 'local.webp', n: 7, titulo: 'El local', alt: 'Interior de la barbería con tres sillones rojos' }
  },

  // precio en guaraníes, min = duración en minutos
  cortes: [
    { id: 'clasico', nombre: 'Clásico a tijera', detalle: 'Tijera y peine, con raya o hacia atrás.', precio: 55000, min: 40 },
    { id: 'degradado', nombre: 'Degradado', detalle: 'Máquina a los costados y textura arriba.', precio: 65000, min: 50 },
    { id: 'rapado', nombre: 'Rapado parejo', detalle: 'Un solo número en toda la cabeza.', precio: 40000, min: 20 },
    { id: 'nino', nombre: 'Corte de niño', detalle: 'Hasta 12 años, con paciencia.', precio: 45000, min: 30 },
    { id: 'sin', nombre: 'Sin corte', detalle: 'Vengo solo por la barba o un extra.', precio: 0, min: 0 }
  ],
  barbas: [
    { id: 'no', nombre: 'Sin barba', detalle: 'Hoy no toco la barba.', precio: 0, min: 0 },
    { id: 'perfilada', nombre: 'Barba perfilada', detalle: 'Máquina y contorno a navaja.', precio: 35000, min: 20 },
    { id: 'completa', nombre: 'Barba larga con toalla caliente', detalle: 'Forma a tijera, navaja y aceite.', precio: 50000, min: 30 }
  ],
  extras: [
    { id: 'cejas', nombre: 'Cejas', detalle: 'Limpieza a navaja.', precio: 15000, min: 10 },
    { id: 'lavado', nombre: 'Lavado', detalle: 'Con masaje capilar.', precio: 20000, min: 10 },
    { id: 'canas', nombre: 'Cobertura de canas', detalle: 'Tono natural, sin efecto casco.', precio: 40000, min: 20 },
    { id: 'facial', nombre: 'Limpieza facial', detalle: 'Vapor, exfoliación e hidratación.', precio: 60000, min: 30 }
  ],
  // Cambiar por los nombres reales. horario: 0 = domingo, igual que el del local.
  // noHace: ids de cortes, barbas o extras que ese barbero no realiza.
  barberos: [
    { id: 'b1', nombre: 'Barbero 1', detalle: 'Cortes clásicos y barba a navaja.', horario: [null, [9, 17], [9, 17], [9, 17], [9, 17], [9, 17], null], noHace: ['canas'] },
    { id: 'b2', nombre: 'Barbero 2', detalle: 'Degradados y cortes con textura.', horario: [null, null, [12, 20], [12, 20], [12, 20], [12, 21], [8, 20]], noHace: ['facial'] },
    { id: 'b3', nombre: 'Barbero 3', detalle: 'Niños, color y limpieza facial.', horario: [null, [11, 20], null, [11, 20], null, [11, 21], [8, 16]], noHace: ['completa'] }
  ],

  descuentoCombo: 10000, // corte + barba en el mismo turno

  // 0 = domingo. [abre, cierra] en horas; null = cerrado
  horario: [null, [9, 20], [9, 20], [9, 20], [9, 20], [9, 21], [8, 20]],
  // Feriados de fecha fija (mes-día). Si un decreto traslada alguno, se corrige acá.
  feriados: ['1-1', '3-1', '5-1', '5-14', '5-15', '6-12', '8-15', '9-29', '12-8', '12-25'],
  diasVisibles: 14,
  pasoMinutos: 30,
  anticipacionMinutos: 60
};
