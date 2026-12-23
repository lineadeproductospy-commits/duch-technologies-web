// Única fuente de datos del sitio. Después de editar: node fuente/generar.mjs
// Horarios: día (1 = lunes … 6 = sábado) -> tramos [desde, hasta].
export const CENTRO = {
  whatsapp: '595984620223', whatsappTexto: '0984 620 223',
  telefono: '+595294221369', telefonoTexto: '0294 221 369',
  direccion: 'Dr. Gaspar Rodríguez de Francia 190', barrio: 'Barrio San Vicente', ciudad: 'Itauguá',
  mapa: 'https://maps.app.goo.gl/eMs9RCwMKBsbchNt9',
  redes: [
    { id: 'instagram', nombre: 'Instagram', url: 'https://www.instagram.com/centromedico.corazondejesus/' },
    { id: 'facebook', nombre: 'Facebook', url: 'https://www.facebook.com/share/1Hkrd2ek9g/' },
    { id: 'tiktok', nombre: 'TikTok', url: 'https://www.tiktok.com/@centromedcorazondejesus' },
  ],
  horario: { 1: ['07:00', '19:00'], 2: ['07:00', '19:00'], 3: ['07:00', '19:00'], 4: ['07:00', '19:00'], 5: ['07:00', '19:00'], 6: ['07:00', '15:00'] },
};

export const DIAS = { 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado' };

export const ESPECIALIDADES = [
  { id: 'general', nombre: 'Odontología general', texto: 'Control, limpieza, caries y todo lo que empieza con una primera consulta.' },
  { id: 'endodoncia', nombre: 'Endodoncia', texto: 'Tratamiento de conducto, para aliviar el dolor y conservar la pieza siempre que se pueda.' },
  { id: 'ortodoncia', nombre: 'Ortodoncia', texto: 'Alineación de los dientes y corrección de la mordida.' },
  { id: 'ortopedia', nombre: 'Ortopedia facial y maxilar', texto: 'Acompaña y guía el desarrollo de los maxilares y la mordida.' },
  { id: 'rehabilitacion', nombre: 'Rehabilitación estética', texto: 'Recupera la forma y la función de dientes gastados, rotos o perdidos.' },
  { id: 'estetica', nombre: 'Estética', texto: 'Color, forma y armonía de tu sonrisa, según lo que evalúe la profesional.' },
];

const corrido = (dias, ...tramos) => Object.fromEntries(dias.map((d) => [d, tramos]));

export const PROFESIONALES = [
  { id: 'milka', trato: 'Dra.', nombre: 'Milka', apellido: 'Obando', registro: '4154', cartel: 'Ortodoncia, Ortopedia Facial y Maxilar', esp: ['ortodoncia', 'ortopedia'], horario: { 3: [['08:00', '18:00']], 6: [['08:00', '12:00']] } },
  { id: 'arturo', trato: 'Dr.', nombre: 'Arturo', apellido: 'Martínez', registro: '4631', cartel: 'Odontología General, Endodoncia, Ortodoncia', esp: ['general', 'endodoncia', 'ortodoncia'], horario: { 1: [['08:00', '12:00']], 3: [['08:00', '18:00']] } },
  { id: 'sara', trato: 'Dra.', nombre: 'Sara', apellido: 'Zalazar', registro: '5537', cartel: 'Odontología General, Endodoncia, Rehabilitación estética', esp: ['general', 'endodoncia', 'rehabilitacion'], horario: corrido([2, 5], ['09:00', '18:00']) },
  { id: 'sonia', trato: 'Dra.', nombre: 'Sonia', apellido: 'Leiva', registro: '7827', cartel: 'Odontología General, Especialista en Endodoncia', esp: ['general', 'endodoncia'], horario: { 5: [['08:00', '18:00']] } },
  { id: 'natalia', trato: 'Dra.', nombre: 'Natalia', apellido: 'Negri', registro: '7143', cartel: 'Odontología General, Estética', esp: ['general', 'estetica'], horario: corrido([2, 4], ['08:00', '18:00']) },
  { id: 'yessica', trato: 'Dra.', nombre: 'Yessica', apellido: 'Martínez', cartel: 'Odontología General, Estética', esp: ['general', 'estetica'], horario: corrido([1, 3, 5], ['08:00', '18:00']) },
  { id: 'katherin', trato: 'Dra.', nombre: 'Katherin', apellido: 'Salinas', cartel: 'Odontología General', esp: ['general'], horario: { ...corrido([1, 2, 4, 5], ['08:00', '18:00']), 6: [['08:00', '15:00']] } },
  { id: 'jazmin', trato: 'Dra.', nombre: 'Jazmín', apellido: 'Espinola', registro: '9612', cartel: 'Odontología General', esp: ['general'], horario: { 1: [['13:00', '18:00']], 6: [['08:00', '15:00']] } },
  // Sin especialidad en el material recibido: no se inventa, falta que el centro la confirme.
  { id: 'victor', trato: 'Dr.', nombre: 'Victor H.', apellido: 'Salinas', esp: [], horario: { ...corrido([1, 2, 4, 5], ['08:00', '12:00'], ['15:00', '18:00']), 6: [['08:00', '12:00']] } },
  { id: 'delma', trato: 'Dra.', nombre: 'Delma', apellido: 'Zaldivar', esp: [], horario: { 1: [['14:00', '18:00']], 4: [['08:30', '18:00']] } },
  { id: 'jhoan', trato: 'Dra.', nombre: 'Jhoan', apellido: 'Vázquez', esp: [], horario: corrido([2, 4], ['08:00', '12:00'], ['14:00', '18:00']) },
  { id: 'marlene', trato: 'Dra.', nombre: 'Marlene', apellido: 'Pereira', esp: [], horario: { 3: [['08:30', '12:00'], ['14:00', '18:00']], 6: [['08:30', '12:00'], ['13:00', '15:00']] } },
  { id: 'dolly', trato: 'Dra.', nombre: 'Dolly', apellido: 'Esquivel', esp: [], horario: { 6: [['08:30', '12:00'], ['13:00', '15:00']] } },
];

export const nombreCompleto = (p) => `${p.trato} ${p.nombre} ${p.apellido}`;
export const minutos = (hora) => { const [h, m] = hora.split(':').map(Number); return h * 60 + m; };
export const tramosTexto = (tramos) => tramos.map(([a, b]) => `${a} a ${b}`).join(' y ');
export const atienden = (dia) => PROFESIONALES.filter((p) => p.horario[dia])
  .sort((a, b) => minutos(a.horario[dia][0][0]) - minutos(b.horario[dia][0][0]));
export const enlaceWhatsapp = (texto) => `https://wa.me/${CENTRO.whatsapp}?text=${encodeURIComponent(texto)}`;
