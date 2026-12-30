/* Mismas funciones que el servidor, con las mismas validaciones, pero en el navegador. */
import { demo, guardarDemo, empezarDeNuevo } from '../js/demo.js';
import { propiedad, ajustes } from './validar.js';
const enSitio = 'sitio' in document.documentElement.dataset;
const copia = x => structuredClone(x);
const error = m => { throw new Error(m); };
const una = id => demo.propiedades.find(p => p.id === id) || error('No existe.');
const aTexto = b => new Promise((ok, mal) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = mal; l.readAsDataURL(b); });
export const api = {
  yo: async () => ({ correo: 'demo@ejemplo.com' }), entrar: async () => ({ correo: 'demo@ejemplo.com' }), salir: () => { if (!enSitio) return Promise.resolve({}); location.href = 'index.html'; return new Promise(() => {}); },
  listar: async () => copia(demo.propiedades),
  guardar: async (id, d) => {
    const { codigo, estado, datos } = propiedad(d);
    if (demo.propiedades.some(p => p.c === codigo && p.id !== id)) error(`Ya hay una propiedad con el código ${codigo}.`);
    if (id) { const p = una(id), { fotos } = p; Object.keys(p).forEach(k => delete p[k]); Object.assign(p, { id, c: codigo, estado, ...datos, fotos }); }
    else { id = Math.max(0, ...demo.propiedades.map(p => p.id)) + 1; demo.propiedades.unshift({ id, c: codigo, estado, ...datos, fotos: [] }); }
    guardarDemo(); return { id };
  },
  borrar: async id => { demo.propiedades.splice(demo.propiedades.indexOf(una(id)), 1); guardarDemo(); },
  subirFoto: async (id, { g, m }) => { const f = { id: crypto.randomUUID(), g: await aTexto(g), m: await aTexto(m) }; una(id).fotos.push(f); guardarDemo(); return f; },
  ordenarFotos: async (id, ids) => { const p = una(id); p.fotos = ids.map(i => p.fotos.find(f => f.id === i)); guardarDemo(); },
  borrarFoto: async id => { for (const p of demo.propiedades) p.fotos = p.fotos.filter(f => f.id !== id); guardarDemo(); },
  ajustes: async () => copia(demo.ajustes),
  guardarAjustes: async d => { demo.ajustes = ajustes(d); guardarDemo(); },
  cambiarClave: async () => error('En la vista previa no hay contraseña.'),
};

/* Vista previa suelta: la página se abre acá mismo. En duchweb.com es un enlace a panel-pagina.html. */
if (!enSitio) document.querySelector('#ver-pagina').addEventListener('click', e => {
  e.preventDefault();
  const d = document.createElement('dialog');
  d.className = 'ver-sitio'; d.setAttribute('aria-label', 'Así se ve la página');
  d.innerHTML = '<div class="barra"><span>Así se ve la página</span><button class="cerrar" type="button">Volver al panel</button></div><iframe src="pagina.html" title="Página de DUCH Propiedades"></iframe>';
  document.body.append(d); d.showModal();
  d.querySelector('button').onclick = () => d.close();
  d.addEventListener('close', () => d.remove());
});
document.querySelector('#de-nuevo')?.addEventListener('click', () => { if (confirm('¿Volver a las propiedades de ejemplo? Se borra lo que cargaste.')) { empezarDeNuevo(); location.hash = ''; location.reload(); } });
