/* Coloca cada foto en su lugar. Si todavía no existe, deja marcado qué foto va ahí. */
window.Fotos = (() => {
  const lista = window.BARBERIA.fotos;
  const html = id => {
    const f = lista[id];
    return f.archivo
      ? `<img src="/proyectos/duch-barberia/img/fotos/${f.archivo}" alt="${f.alt}"${id === 'portada' ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`
      : `<span class="espera"><svg aria-hidden="true"><use href="#logo"/></svg><span>Foto ${f.n}: ${f.titulo}</span></span>`;
  };
  document.querySelectorAll('[data-foto]').forEach(x => { x.innerHTML = html(x.dataset.foto); });
  return { html };
})();
