/* La carta: arma el mensaje de WhatsApp y dibuja un ñandutí distinto para cada viaje. */
(() => {
  const { whatsapp, meses, viajes } = window.DUCH_TOUR;
  const formulario = document.getElementById('formulario');
  const campos = formulario.elements;
  const sello = document.querySelector('.sello svg');
  const estado = formulario.querySelector('.estado');
  const error = document.getElementById('error-nombre');

  const opcion = (select, valor, texto) => select.add(new Option(texto, valor));
  viajes.forEach((v) => opcion(campos.destino, v.id, v.nombre));
  opcion(campos.destino, 'otro', 'un lugar que les cuento abajo');
  opcion(campos.destino, 'sorpresa', 'donde ustedes me sorprendan');
  const personas = ['una persona', 'dos personas', 'tres personas', 'cuatro personas', 'cinco personas', 'seis personas', 'siete personas o más'];
  personas.forEach((texto, i) => opcion(campos.personas, i + 1, texto));
  campos.personas.value = 2;

  // Los doce meses que siguen, con su año.
  const hoy = new Date();
  for (let i = 1; i <= 12; i += 1) {
    const f = new Date(hoy.getFullYear(), hoy.getMonth() + i, 1);
    opcion(campos.mes, f.getMonth() + 1, `${meses[f.getMonth()]} de ${f.getFullYear()}`);
  }
  opcion(campos.mes, 0, 'una fecha por definir');

  const texto = (nombre) => campos[nombre].selectedOptions[0].text;

  // Cada respuesta cambia una parte: pétalos (destino), radios (mes), corona (personas), anillos (días).
  const n = (v) => Math.round(v * 10) / 10;
  const punto = (r, g) => `${n(r * Math.sin((g * Math.PI) / 180))} ${n(-r * Math.cos((g * Math.PI) / 180))}`;
  const vuelta = (total, dibujo) => Array.from({ length: total }, (_, i) => dibujo((360 / total) * i, 360 / total)).join('');
  const petalo = (base, punta, ancho) => (g, p) =>
    `M${punto(base, g)}Q${punto((base + punta) / 2, g - p * ancho)} ${punto(punta, g)}Q${punto((base + punta) / 2, g + p * ancho)} ${punto(base, g)}`;
  const arco = (base, punta) => (g, p) =>
    `M${punto(base, g)}Q${punto(punta, g + p * 0.1)} ${punto(punta, g + p / 2)}Q${punto(punta, g + p * 0.9)} ${punto(base, g + p)}`;
  const circulo = (r) => `<circle r="${n(r)}"/>`;

  const dibujar = () => {
    const petalos = 6 + campos.destino.selectedIndex;
    const mes = Number(campos.mes.value);
    const radios = petalos * (3 + (mes % 4));
    const corona = petalos * (2 + (mes % 3));
    const anillos = { 7: 2, 10: 3, 14: 4, 21: 5 }[campos.dias.value];
    const gente = Number(campos.personas.value);
    const motivo = campos.motivo.selectedIndex;
    const giro = 180 / petalos;
    sello.innerHTML = `
      <g class="fino"><path d="${vuelta(radios, (g) => `M${punto(14, g)}L${punto(168, g)}`)}"/></g>
      <g>${Array.from({ length: anillos }, (_, i) => circulo(112 + (i * 56) / anillos)).join('')}${circulo(14)}${circulo(168)}
        <path d="${vuelta(corona, arco(168, 196))}${vuelta(corona, arco(168, 182))}"/>
        <path d="${vuelta(petalos * 2, arco(104, 116 + motivo * 6))}"/></g>
      <g class="rosa"><path d="${vuelta(petalos, petalo(16, 102, 0.42))}${vuelta(petalos, petalo(30, 88, 0.2))}"/>
        <g transform="rotate(${n(giro)})"><path d="${vuelta(petalos, petalo(52, 104, 0.16))}"/></g></g>
      <g class="nudos">${Array.from({ length: gente }, (_, i) => `<circle cx="${n(7.5 * Math.sin((i / gente) * 2 * Math.PI) * (gente > 1))}" cy="${n(-7.5 * Math.cos((i / gente) * 2 * Math.PI) * (gente > 1))}" r="2.4"/>`).join('')}</g>`;
  };

  document.addEventListener('mes-elegido', (e) => { campos.mes.value = e.detail; dibujar(); });
  document.querySelectorAll('[data-elegir]').forEach((enlace) => enlace.addEventListener('click', () => {
    campos.destino.value = enlace.dataset.elegir;
    const viaje = viajes.find((v) => v.id === enlace.dataset.elegir);
    // Si el mes marcado no le conviene a ese viaje, propone el próximo que sí.
    if (viaje && !viaje.meses.includes(Number(campos.mes.value))) {
      const proximo = [...campos.mes.options].find((o) => viaje.meses.includes(Number(o.value)));
      if (proximo) campos.mes.value = proximo.value;
    }
    dibujar();
  }));
  formulario.addEventListener('change', () => {
    dibujar();
    [...sello.children].forEach((capa) => capa.classList.add('cambia'));
  });

  const marcarNombre = (falta) => {
    error.hidden = !falta;
    campos.nombre.setAttribute('aria-invalid', String(falta));
  };
  campos.nombre.addEventListener('input', () => marcarNombre(false));

  formulario.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = campos.nombre.value.trim();
    if (!nombre) {
      marcarNombre(true);
      campos.nombre.focus();
      return;
    }
    const detalle = campos.detalle.value.trim();
    const mensaje = [
      `Hola, soy ${nombre}.`,
      `Quiero ir a ${texto('destino')} en ${texto('mes')}. Viajamos ${texto('personas')}, ${texto('motivo')}.`,
      `Tenemos ${texto('dias')}. Presupuesto: ${texto('presupuesto')}.`,
      detalle && `Para tener en cuenta: ${detalle}`,
    ].filter(Boolean).join('\n');
    const url = `https://wa.me/${whatsapp}?text=${encodeURIComponent(mensaje)}`;
    estado.innerHTML = '';
    const enlace = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener', textContent: 'abrilo desde acá' });
    estado.append('Tu mensaje está listo. Si WhatsApp no se abrió, ', enlace, '.');
    enlace.click(); // si el navegador lo bloquea, el enlace queda a la vista
  });

  document.querySelector('.wa-directo').href = `https://wa.me/${whatsapp}`;
  dibujar();
})();
