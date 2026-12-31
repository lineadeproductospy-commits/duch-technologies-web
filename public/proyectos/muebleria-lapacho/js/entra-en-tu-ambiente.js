/* "¿Entra en tu ambiente?": plano visto desde arriba, en centímetros reales.
   Es independiente del catálogo y del pedido de la página. Medidas en cm (a: ancho, p: profundidad). */
(() => {
  const WHATSAPP = '595982990708'; // Número de DUCH para la demo. Cambiar por el del local.
  const PIEZAS = [
    { id: 'sofa', corto: 'Sofá Arapy', a: 210, p: 90 },
    { id: 'ratona', corto: 'Mesa ratona', a: 110, p: 60 },
    { id: 'rack', corto: 'Rack para TV', a: 180, p: 40 },
    { id: 'mesa', corto: 'Mesa de comedor', a: 180, p: 90 },
    { id: 'silla', corto: 'Silla Yvoty', a: 48, p: 58, porJuego: 2 },
    { id: 'cama', corto: 'Cama', a: 150, p: 205 },
    { id: 'mesita', corto: 'Mesita de luz', a: 45, p: 35 },
    { id: 'jardin', corto: 'Juego de jardín', a: 270, p: 190 },
  ];
  const AMBIENTES = {
    living: { nombre: 'Living', ancho: 400, largo: 350 },
    comedor: { nombre: 'Comedor', ancho: 400, largo: 350 },
    dormitorio: { nombre: 'Dormitorio', ancho: 350, largo: 350 },
  };
  const raiz = document.getElementById('medidas');
  const $ = (s) => raiz.querySelector(s);
  const $$ = (s) => [...raiz.querySelectorAll(s)];
  const pieza = (id) => PIEZAS.find((p) => p.id === id);
  const metros = (cm) => (cm / 100).toFixed(2).replace(/0$/, '').replace('.', ',');
  const wa = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
  const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const svg = $('#plano');
  // Distancias mínimas cómodas (cm), según guías de interiorismo publicadas.
  const PASO = { sofaRatona: 40, mesa: 80, cama: 60, frente: 80 };
  const MIN = 200; const MAX = 800; const BORDE = 46;
  const REPISA = ['sofa', 'ratona', 'rack', 'mesa', 'silla', 'cama', 'mesita', 'jardin'];

  let cuarto = { tipo: 'living', ancho: 400, largo: 350 };
  let cosas = []; // {k, id, x, y, r}: x,y es el centro; r son cuartos de giro
  let sel = null; let tocado = false; let serie = 1;

  const dim = (c) => { const p = pieza(c.id); return c.r % 2 ? { w: p.p, h: p.a } : { w: p.a, h: p.p }; };
  const caja = (c) => { const d = dim(c); return { x0: c.x - d.w / 2, x1: c.x + d.w / 2, y0: c.y - d.h / 2, y1: c.y + d.h / 2 }; };
  const nueva = (id, x, y, r = 0) => ({ k: serie++, id, x, y, r });
  const nombre = (c) => pieza(c.id).corto.toLowerCase();
  const art = (c) => (['sofa', 'rack', 'jardin'].includes(c.id) ? 'el ' : 'la ') + (c.id === 'rack' ? 'rack para TV' : c.id === 'sofa' ? 'sofá' : c.id === 'silla' ? 'silla' : nombre(c));

  /* ---------- Dibujo de cada mueble, visto desde arriba y centrado en 0,0 ---------- */
  const veta = (w, h, n = 5) => Array.from({ length: n }, (_, i) => {
    const y = -h / 2 + ((i + 0.7) * h) / n;
    return `<path d="M${-w / 2 + 3} ${y}c${w * 0.25} ${i % 2 ? 4 : -3} ${w * 0.55} ${i % 2 ? -4 : 4} ${w - 6} ${i % 2 ? 1 : -1}" fill="none" stroke="#8a4a1c" stroke-width="1" opacity=".5"/>`;
  }).join('');
  const caj = (x, y, w, h, r, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
  const tabla = (w, h, r = 2, n = 5) => caj(-w / 2, -h / 2, w, h, r, 'url(#madera)', 'stroke="#7c4015" stroke-width="1.5"') + veta(w, h, n);
  const TELA = '#d9c7b2'; const TELA2 = '#e8dac8'; const HILO = 'stroke="#b39c83" stroke-width="1.5"';
  const planta = (x, y, r) => `<g transform="translate(${x} ${y})">${[0, 45, 90, 135, 180, 225, 270, 315].map((g) => `<ellipse rx="${r * 0.24}" ry="${r * 0.55}" cy="${-r * 0.5}" transform="rotate(${g})" fill="${g % 90 ? '#4f7a45' : '#6a9459'}"/>`).join('')}</g>`;
  const asiento = (x, y, g) => `<g transform="translate(${x} ${y}) rotate(${g})">${caj(-35, -35, 70, 70, 8, 'url(#madera)', 'stroke="#7c4015" stroke-width="1.5"')}${caj(-27, -22, 54, 54, 7, TELA2, HILO)}${caj(-27, -33, 54, 15, 6, TELA, HILO)}</g>`;
  const DIBUJO = {
    sofa: () => caj(-105, -45, 210, 90, 12, TELA, HILO) + [-83, -27.5, 28].map((x) => caj(x, -24, 55, 66, 8, TELA2, HILO) + caj(x + 1, -41, 53, 21, 8, TELA2, HILO)).join('') + `<rect x="-78" y="-30" width="36" height="16" rx="7" fill="#a9673a" transform="rotate(-8 -60 -22)"/><rect x="42" y="-30" width="36" height="16" rx="7" fill="#a9673a" transform="rotate(8 60 -22)"/>`,
    ratona: () => tabla(110, 60, 2, 4) + planta(-24, 2, 17) + caj(16, -12, 26, 20, 1, '#f3f0ea', HILO),
    rack: () => tabla(180, 40, 2, 3) + caj(-60, -14, 120, 7, 2, '#26211e') + planta(-76, 2, 12),
    mesa: () => tabla(180, 90, 3, 7) + planta(0, 0, 20),
    silla: () => caj(-23, -20, 46, 46, 8, TELA2, HILO) + caj(-24, -29, 48, 13, 6, TELA, HILO),
    cama: () => caj(-75, -102.5, 150, 205, 3, 'url(#madera)', 'stroke="#7c4015" stroke-width="1.5"') + caj(-70, -92, 140, 190, 8, '#faf7f2', HILO) + caj(-60, -84, 54, 34, 10, '#fff', HILO) + caj(6, -84, 54, 34, 10, '#fff', HILO) + `<path d="M-70 -30h140v28h-140z" fill="#efe6da"/>` + caj(-70, 38, 140, 42, 0, '#bfa48a'),
    mesita: () => tabla(45, 35, 2, 3) + '<circle r="11" fill="#fff3cf" stroke="#d8c08c" stroke-width="1.5"/>',
    jardin: () => caj(-65, -95, 130, 70, 8, 'url(#madera)', 'stroke="#7c4015" stroke-width="1.5"') + [-58, 1].map((x) => caj(x, -80, 57, 52, 7, TELA2, HILO) + caj(x, -92, 57, 15, 6, TELA, HILO)).join('') + `<g transform="translate(0 25)">${tabla(90, 50, 2, 4)}</g>` + asiento(-99, 45, -90) + asiento(99, 45, 90),
  };

  /* ---------- Controles ---------- */
  const usos = { mesita: ['cama'], silla: ['mesa', 'silla'], ratona: ['sofa'] };
  const compatibles = (a, b) => (usos[a.id] || []).includes(b.id) || (usos[b.id] || []).includes(a.id);
  const pisan = (a, b) => { const p = caja(a), q = caja(b); return Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0) > 1 && Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0) > 1; };
  const chocan = (a, b) => {
    if (!pisan(a, b)) return false;
    // La silla puede ir metida debajo de la mesa, pero no entera.
    if ((a.id === 'silla' && b.id === 'mesa') || (a.id === 'mesa' && b.id === 'silla')) {
      const s = a.id === 'silla' ? a : b; const m = caja(a.id === 'mesa' ? a : b);
      return s.x > m.x0 && s.x < m.x1 && s.y > m.y0 && s.y < m.y1;
    }
    return true;
  };
  const cabe = (c) => { const d = dim(c); return d.w <= cuarto.ancho && d.h <= cuarto.largo; };
  function encajar(c) {
    const d = dim(c);
    c.x = d.w > cuarto.ancho ? cuarto.ancho / 2 : Math.min(cuarto.ancho - d.w / 2, Math.max(d.w / 2, c.x));
    c.y = d.h > cuarto.largo ? cuarto.largo / 2 : Math.min(cuarto.largo - d.h / 2, Math.max(d.h / 2, c.y));
  }

  /* Espacio libre desde un lado de un mueble hasta lo primero que aparece. */
  function libre(c, lado, ignorar = []) {
    const b = caja(c);
    let dist = { n: b.y0, s: cuarto.largo - b.y1, o: b.x0, e: cuarto.ancho - b.x1 }[lado]; let con = null;
    for (const o of cosas) {
      if (o === c || ignorar.includes(o.id)) continue;
      const q = caja(o); const vertical = lado === 'n' || lado === 's';
      const cruza = vertical ? Math.min(b.x1, q.x1) - Math.max(b.x0, q.x0) > 2 : Math.min(b.y1, q.y1) - Math.max(b.y0, q.y0) > 2;
      if (!cruza) continue;
      const d = { n: b.y0 - q.y1, s: q.y0 - b.y1, o: b.x0 - q.x1, e: q.x0 - b.x1 }[lado];
      if (d >= -1 && d < dist) { dist = Math.max(0, d); con = o; }
    }
    return { d: Math.round(dist), con };
  }
  const frente = (c) => ['s', 'o', 'n', 'e'][c.r]; // el frente mira al sur sin girar
  const lados = (c) => (c.r % 2 ? ['n', 's'] : ['o', 'e']);

  function revisar() {
    const r = []; const malas = new Set();
    for (const c of cosas) if (!cabe(c)) { malas.add(c.k); r.push(['mal', `${mayus(art(c))} no entra: mide ${dim(c).w} x ${dim(c).h} cm en esa posición.`]); }
    for (let i = 0; i < cosas.length; i += 1) for (let j = i + 1; j < cosas.length; j += 1) {
      if (chocan(cosas[i], cosas[j])) {
        malas.add(cosas[i].k); malas.add(cosas[j].k);
        const t = cosas[i].id === cosas[j].id ? `Hay dos muebles iguales encimados: ${nombre(cosas[i])}.` : `${mayus(art(cosas[i]))} y ${art(cosas[j])} se pisan.`;
        if (!r.some((x) => x[1] === t)) r.push(['mal', t]);
      }
    }
    for (const c of cosas) {
      if (malas.has(c.k)) continue;
      if (c.id === 'sofa') {
        const f = libre(c, frente(c));
        if (f.con && f.con.id === 'ratona') r.push(f.d >= PASO.sofaRatona ? ['bien', `${f.d} cm entre el sofá y la mesa ratona: pasás cómodo.`] : ['justo', `Solo ${f.d} cm entre el sofá y la mesa ratona. Buscá ${PASO.sofaRatona} o más.`]);
        else r.push(f.d >= PASO.frente ? ['bien', `${f.d} cm libres delante del sofá.`] : ['justo', `Solo ${f.d} cm delante del sofá. Lo cómodo para pasar son ${PASO.frente}.`]);
      }
      if (c.id === 'rack') {
        const f = libre(c, frente(c));
        r.push(f.d >= PASO.frente ? ['bien', `${f.d} cm delante del rack: hay paso y se abren los cajones.`] : ['justo', `Solo ${f.d} cm delante del rack. Lo cómodo para pasar son ${PASO.frente}.`]);
      }
      if (c.id === 'mesa') {
        const m = Math.min(...['n', 's', 'e', 'o'].map((l) => libre(c, l, ['silla']).d));
        r.push(m >= PASO.mesa ? ['bien', `${m} cm o más alrededor de la mesa: las sillas salen sin chocar.`] : ['justo', `La mesa queda a ${m} cm de la pared o de otro mueble. Para mover las sillas buscá ${PASO.mesa}.`]);
      }
      if (c.id === 'cama') {
        const m = lados(c).map((l) => libre(c, l, ['mesita']).d); const buenos = m.filter((x) => x >= PASO.cama).length;
        r.push(buenos === 2 ? ['bien', `${Math.min(...m)} cm a cada lado de la cama: se sube por los dos.`] : buenos ? ['justo', 'La cama tiene paso de un solo lado.'] : ['justo', `La cama no tiene ${PASO.cama} cm libres en ningún costado.`]);
      }
    }
    if (cosas.length && !r.length) r.push(['bien', 'Entra en el ambiente sin pisar otros muebles.']);
    return { r: r.sort((a, b) => 'mal,justo,bien'.indexOf(a[0]) - 'mal,justo,bien'.indexOf(b[0])), malas };
  }
  const mayus = (t) => t[0].toUpperCase() + t.slice(1);

  /* ---------- Pintar ---------- */
  function cintaPared(largo, vertical) {
    let m = '';
    for (let c = 10; c < largo; c += 10) {
      m += vertical ? `<path d="M0 ${c}h${c % 50 ? 6 : 11}"/>` : `<path d="M${c} 0v${c % 50 ? 6 : 11}"/>`;
    }
    const t = `${metros(largo)} m`;
    const fondo = vertical ? `<rect width="26" height="${largo}" fill="#e6b95f"/>` : `<rect width="${largo}" height="26" fill="#e6b95f"/>`;
    const texto = vertical ? `<text transform="translate(21 ${largo / 2}) rotate(-90)" text-anchor="middle">${t}</text>` : `<text x="${largo / 2}" y="22" text-anchor="middle">${t}</text>`;
    const tapa = vertical ? `<rect x="7" y="${largo / 2 - 34}" width="19" height="68" fill="#e6b95f"/>` : `<rect x="${largo / 2 - 34}" y="7" width="68" height="19" fill="#e6b95f"/>`;
    return `${fondo}<g stroke="#1e1c19" stroke-width="1.4">${m}</g>${tapa}<g fill="#1e1c19" font-size="17" font-weight="700">${texto}</g>`;
  }

  function cotas(c) {
    const b = caja(c); let s = '';
    for (const l of ['n', 's', 'o', 'e']) {
      const { d } = libre(c, l);
      if (d < 12) continue;
      const v = l === 'n' || l === 's';
      const x1 = v ? c.x : l === 'o' ? b.x0 : b.x1; const y1 = v ? (l === 'n' ? b.y0 : b.y1) : c.y;
      const sg = l === 'n' || l === 'o' ? -1 : 1; const x2 = v ? c.x : x1 + sg * d; const y2 = v ? y1 + sg * d : c.y;
      const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2; const w = String(d).length * 9 + 14;
      s += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#1e1c19" stroke-width="2"/><rect x="${mx - w / 2}" y="${my - 11}" width="${w}" height="22" rx="5" fill="#e6b95f"/><text x="${mx}" y="${my + 6}" text-anchor="middle" font-size="16" font-weight="700" fill="#1e1c19">${d}</text>`;
    }
    return `<g pointer-events="none">${s}</g>`;
  }

  function pintar(soloDibujo) {
    const { ancho: W, largo: H } = cuarto; const { r, malas } = revisar();
    svg.setAttribute('viewBox', `${-BORDE} ${-BORDE} ${W + BORDE + 14} ${H + BORDE + 14}`);
    const foco = document.activeElement && document.activeElement.dataset && document.activeElement.closest('#plano') ? document.activeElement.dataset.k : null;
    const orden = [...cosas].sort((a, b) => (a.id === 'silla' ? 0 : 1) - (b.id === 'silla' ? 0 : 1));
    const actual = cosas.find((c) => c.k === sel);
    svg.innerHTML = `<defs><linearGradient id="madera" x1="0" x2="1" y2=".25"><stop stop-color="#c77f3d"/><stop offset=".45" stop-color="#b56a2b"/><stop offset=".7" stop-color="#cb8642"/><stop offset="1" stop-color="#b0632a"/></linearGradient>
      <pattern id="piso" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#efece6"/><path d="M60 0H0V60" fill="none" stroke="#ddd8cf" stroke-width="1.5"/></pattern></defs>
      <g transform="translate(0 ${-BORDE + 4})">${cintaPared(W)}</g><g transform="translate(${-BORDE + 4} 0)">${cintaPared(H, true)}</g>
      <rect x="-5" y="-5" width="${W + 10}" height="${H + 10}" fill="none" stroke="#1e1c19" stroke-width="10"/><rect width="${W}" height="${H}" fill="url(#piso)"/>
      ${orden.map((c) => { const p = pieza(c.id); const d = dim(c); return `<g class="m ${c.k === sel ? 'sel' : ''} ${malas.has(c.k) ? 'choca' : ''}" data-k="${c.k}" tabindex="0" role="button" aria-label="${p.corto}, ${d.w} por ${d.h} centímetros. Flechas para mover, R para girar, Suprimir para sacar." transform="translate(${c.x} ${c.y})">
        <rect x="${-d.w / 2 + 4}" y="${-d.h / 2 + 6}" width="${d.w}" height="${d.h}" rx="8" fill="#1e1c19" opacity="${c.id === 'jardin' ? 0 : 0.16}"/>
        <rect x="${-d.w / 2}" y="${-d.h / 2}" width="${d.w}" height="${d.h}" fill="transparent"/>
        <g transform="rotate(${c.r * 90})">${DIBUJO[c.id]()}</g>
        <rect class="halo" x="${-d.w / 2 - 3}" y="${-d.h / 2 - 3}" width="${d.w + 6}" height="${d.h + 6}" rx="8"/></g>`; }).join('')}
      ${actual ? cotas(actual) : ''}`;
    if (foco) { const f = svg.querySelector(`[data-k="${foco}"]`); if (f) f.focus({ preventScroll: true }); }
    $('#elegido').textContent = actual ? `${pieza(actual.id).corto}: ${dim(actual).w} x ${dim(actual).h} cm` : cosas.length ? 'Tocá un mueble para moverlo.' : 'Sumá un mueble de la lista.';
    $('#girar').disabled = $('#quitar').disabled = !actual;
    if (soloDibujo) return;

    const peor = r.length ? r[0][0] : null;
    const v = !cosas.length ? 'El ambiente está vacío' : { mal: 'Así no entra', justo: 'Entra, pero justo', bien: 'Entra bien' }[peor];
    if ($('#veredicto').textContent !== v) $('#veredicto').textContent = v;
    const ICONO = { bien: '<circle cx="11" cy="11" r="11" fill="#3c4530"/><path d="M6 11.5l3.5 3.5 6.5-7.5" fill="none" stroke="#fff" stroke-width="2.2"/>', justo: '<circle cx="11" cy="11" r="11" fill="#e6b95f"/><path d="M11 5v7.5M11 15v2.2" stroke="#1e1c19" stroke-width="2.4"/>', mal: '<circle cx="11" cy="11" r="11" fill="#b3261e"/><path d="M7 7l8 8M15 7l-8 8" stroke="#fff" stroke-width="2.2"/>' };
    $('#chequeos').innerHTML = r.map(([t, x]) => `<li><svg viewBox="0 0 22 22" aria-hidden="true">${ICONO[t]}</svg><span>${x}</span></li>`).join('');
    const n = {}; cosas.forEach((c) => { n[c.id] = (n[c.id] || 0) + 1; });
    const lista = Object.entries(n).map(([id, q]) => `- ${q} x ${pieza(id).corto}`).join('\n');
    $('#consultarPlano').hidden = !cosas.length;
    $('#consultarPlano').href = wa(`Hola, mi ambiente mide ${metros(W)} x ${metros(H)} m y quiero consultar por:\n${lista}\nEn el plano de la página me dio: ${v.toLowerCase()}.`);
    $('#otraMedida').href = wa(`Hola, mi ambiente mide ${metros(W)} x ${metros(H)} m. ¿Pueden hacer en otra medida ${actual ? art(actual) : 'un mueble'}?`);
    $$('#tipoAmbiente button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tipo === cuarto.tipo));
    for (const [id, k] of [['#mAncho', 'ancho'], ['#mLargo', 'largo']]) if (document.activeElement !== $(id)) $(id).value = metros(cuarto[k]);
    if (tocado) guardar('duch-muebles-plano', { cuarto, cosas: cosas.map(({ id, x, y, r: g }) => ({ id, x, y, r: g })) });
  }

  /* ---------- Armados de arranque ---------- */
  function armar(tipo) {
    const { ancho: W, largo: H } = cuarto;
    cosas = {
      living: () => [nueva('sofa', W / 2, 45), nueva('ratona', W / 2, 90 + 45 + 30), nueva('rack', W / 2, H - 20, 2)],
      comedor: () => [nueva('mesa', W / 2, H / 2), ...[-58, 0, 58].flatMap((x) => [nueva('silla', W / 2 + x, H / 2 - 62), nueva('silla', W / 2 + x, H / 2 + 62, 2)])],
      dormitorio: () => [nueva('cama', W / 2, 102.5), nueva('mesita', W / 2 - 100, 17.5), nueva('mesita', W / 2 + 100, 17.5)],
    }[tipo]();
    cosas.forEach(encajar);
    sel = cosas[0].k;
  }

  /* Busca un lugar libre: primero contra las paredes, después en el medio. */
  function ubicar(id) {
    const p = pieza(id); let mejor = null;
    const { ancho: W, largo: H } = cuarto;
    const pruebas = [];
    const barrer = (r, w, h, pared) => {
      for (let t = 0; t <= 20; t += 1) {
        const f = (t % 2 ? 1 : -1) * Math.ceil(t / 2) / 20 + 0.5;
        if (pared === 'n') pruebas.push([w / 2 + f * (W - w), h / 2, r]);
        if (pared === 's') pruebas.push([w / 2 + f * (W - w), H - h / 2, r]);
        if (pared === 'o') pruebas.push([w / 2, h / 2 + f * (H - h), r]);
        if (pared === 'e') pruebas.push([W - w / 2, h / 2 + f * (H - h), r]);
        if (pared === 'm') for (let u = 0; u <= 10; u += 1) pruebas.push([w / 2 + f * (W - w), h / 2 + (u / 10) * (H - h), r]);
      }
    };
    barrer(0, p.a, p.p, 'n'); barrer(2, p.a, p.p, 's'); barrer(1, p.p, p.a, 'e'); barrer(3, p.p, p.a, 'o'); barrer(0, p.a, p.p, 'm');
    if (['mesa', 'ratona', 'jardin'].includes(id)) pruebas.unshift([W / 2, H / 2, 0]);
    for (const [x, y, r] of pruebas) {
      const c = nueva(id, x, y, r);
      if (!cabe(c) || cosas.some((o) => pisan(c, o))) continue;
      mejor = c; break;
    }
    return mejor || nueva(id, W / 2, H / 2, 0);
  }

  function agregar(id) {
    if (cosas.length >= 24) { $('#ayudaMedida').textContent = 'El plano ya tiene muchos muebles. Sacá alguno para sumar otro.'; return; }
    const veces = pieza(id).porJuego || 1;
    for (let i = 0; i < veces; i += 1) { const c = ubicar(id); encajar(c); cosas.push(c); sel = c.k; }
    tocado = true;
    pintar();
  }

  function medidaNueva(k, cm) {
    const v = Math.round(cm);
    const ok = v >= MIN && v <= MAX;
    $('#ayudaMedida').classList.toggle('mal', !ok);
    $('#ayudaMedida').textContent = ok ? 'En metros, de 2 a 8. Por ejemplo: 3,5' : 'Poné una medida entre 2 y 8 metros.';
    if (!ok) return;
    cuarto[k] = v;
    if (!tocado) armar(cuarto.tipo); else cosas.forEach(encajar);
    pintar();
  }

  /* ---------- Entradas ---------- */
  const punto = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return p; };
  let arrastre = null;
  svg.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('.m');
    if (!g) { sel = null; pintar(); return; }
    const c = cosas.find((o) => o.k === Number(g.dataset.k)); const p = punto(e);
    arrastre = { c, dx: c.x - p.x, dy: c.y - p.y };
    sel = c.k;
    svg.setPointerCapture(e.pointerId);
    pintar();
    svg.querySelector(`[data-k="${c.k}"]`).focus({ preventScroll: true });
    e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!arrastre) return;
    const p = punto(e); const c = arrastre.c; const d = dim(c);
    c.x = p.x + arrastre.dx; c.y = p.y + arrastre.dy;
    // Se pega a la pared cuando está cerca.
    if (c.x - d.w / 2 < 8) c.x = d.w / 2; else if (cuarto.ancho - c.x - d.w / 2 < 8) c.x = cuarto.ancho - d.w / 2; else c.x = Math.round(c.x - d.w / 2) + d.w / 2;
    if (c.y - d.h / 2 < 8) c.y = d.h / 2; else if (cuarto.largo - c.y - d.h / 2 < 8) c.y = cuarto.largo - d.h / 2; else c.y = Math.round(c.y - d.h / 2) + d.h / 2;
    encajar(c);
    tocado = true;
    pintar(true);
  });
  const soltar = () => { if (arrastre) { arrastre = null; pintar(); } };
  svg.addEventListener('pointerup', soltar);
  svg.addEventListener('pointercancel', soltar);
  svg.addEventListener('focusin', (e) => { const g = e.target.closest('.m'); if (g && !arrastre && sel !== Number(g.dataset.k)) { sel = Number(g.dataset.k); pintar(); } });

  function girar() { const c = cosas.find((o) => o.k === sel); if (!c) return; c.r = (c.r + 1) % 4; encajar(c); tocado = true; pintar(); }
  function quitar() { cosas = cosas.filter((o) => o.k !== sel); sel = null; tocado = true; pintar(); }
  svg.addEventListener('keydown', (e) => {
    const c = cosas.find((o) => o.k === sel); if (!c) return;
    const n = e.shiftKey ? 25 : 5; const mov = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }[e.key];
    if (mov) { e.preventDefault(); c.x += mov[0]; c.y += mov[1]; encajar(c); tocado = true; pintar(); }
    if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); girar(); }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); quitar(); $('#sumar button').focus(); }
  });
  $('#girar').addEventListener('click', girar);
  $('#quitar').addEventListener('click', quitar);

  $('#tipoAmbiente').innerHTML = Object.entries(AMBIENTES).map(([k, v]) => `<button type="button" data-tipo="${k}">${v.nombre}</button>`).join('');
  $('#tipoAmbiente').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const a = AMBIENTES[b.dataset.tipo];
    cuarto = { tipo: b.dataset.tipo, ancho: a.ancho, largo: a.largo }; tocado = false;
    armar(cuarto.tipo); pintar();
  });
  $('#sumar').innerHTML = REPISA.map((id) => { const p = pieza(id); return `<button type="button" data-id="${id}">${p.porJuego ? '2 sillas Yvoty' : p.corto}<span>${p.a} x ${p.p}<i class="oculto"> cm</i></span></button>`; }).join('');
  $('#sumar').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) agregar(b.dataset.id); });
  $$('[data-paso]').forEach((b) => b.addEventListener('click', () => { const [k, n] = b.dataset.paso.split(','); medidaNueva(k, Math.max(MIN, Math.min(MAX, cuarto[k] + Number(n)))); }));
  for (const [id, k] of [['#mAncho', 'ancho'], ['#mLargo', 'largo']]) {
    $(id).setAttribute('aria-describedby', 'ayudaMedida');
    $(id).addEventListener('change', () => { let v = parseFloat($(id).value.replace(',', '.')); if (v > 20) v /= 100; medidaNueva(k, Number.isFinite(v) ? v * 100 : 0); });
    $(id).addEventListener('blur', () => { $(id).value = metros(cuarto[k]); });
  }
  /* ---------- Arranque: recupera el plano guardado si es válido ---------- */
  const v = leer('duch-muebles-plano');
  const num = (x) => typeof x === 'number' && Number.isFinite(x);
  if (v && v.cuarto && AMBIENTES[v.cuarto.tipo] && [v.cuarto.ancho, v.cuarto.largo].every((x) => num(x) && x >= MIN && x <= MAX) && Array.isArray(v.cosas)) {
    cuarto = { tipo: v.cuarto.tipo, ancho: v.cuarto.ancho, largo: v.cuarto.largo };
    cosas = v.cosas.filter((c) => c && DIBUJO[c.id] && num(c.x) && num(c.y) && [0, 1, 2, 3].includes(c.r)).slice(0, 24).map((c) => nueva(c.id, c.x, c.y, c.r));
    cosas.forEach(encajar);
    tocado = true;
  } else armar('living');
  pintar();
})();
