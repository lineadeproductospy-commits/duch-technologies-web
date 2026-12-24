/* Fechas en hora de Paraguay (UTC-3 todo el año), sin depender del reloj del visitante. */
window.Calendario = (() => {
  const { horario, feriados } = window.BARBERIA;
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIA_MS = 864e5;

  const ahora = () => new Date(Date.now() - 3 * 36e5);
  const sumar = (f, n) => new Date(f.getTime() + n * DIA_MS);
  const clave = f => f.toISOString().slice(0, 10);
  const minutos = f => f.getUTCHours() * 60 + f.getUTCMinutes();
  const hora = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  function pascua(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100;
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7;
    const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
    return Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1);
  }
  function esFeriado(f) {
    const dia = Date.UTC(f.getUTCFullYear(), f.getUTCMonth(), f.getUTCDate());
    const faltan = (pascua(f.getUTCFullYear()) - dia) / DIA_MS;
    return faltan === 2 || faltan === 3 || feriados.includes(`${f.getUTCMonth() + 1}-${f.getUTCDate()}`);
  }
  const abre = f => esFeriado(f) ? null : horario[f.getUTCDay()];

  function estado() {
    const f = ahora(), m = minutos(f), hoy = abre(f);
    if (hoy && m >= hoy[0] * 60 && m < hoy[1] * 60) return { abierto: true, texto: `Abierto hasta las ${hora(hoy[1] * 60)}` };
    if (hoy && m < hoy[0] * 60) return { abierto: false, texto: `Abrimos hoy a las ${hora(hoy[0] * 60)}` };
    let n = 1;
    while (!abre(sumar(f, n))) n++;
    const p = sumar(f, n);
    return { abierto: false, texto: `Abrimos ${n === 1 ? 'mañana' : 'el ' + DIAS[p.getUTCDay()]} a las ${hora(abre(p)[0] * 60)}` };
  }
  return { DIAS, MESES, ahora, sumar, clave, minutos, hora, esFeriado, abre, estado };
})();
