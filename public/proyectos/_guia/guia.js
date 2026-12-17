/* Guía de las demos DUCH. Cada página define window.DUCH_GUIA = {nombre, que, pasos:[{t, d, ir}], abajoMovil}
   ir = selector del elemento a mostrar. Abre sola la primera vez (por sesión) y queda un botón para volver a verla. */
(()=>{
const G=window.DUCH_GUIA; if(!G||!G.pasos) return;
const WA='595982990708', PORT='/#trabajos';
const quiero=`https://wa.me/${WA}?text=${encodeURIComponent(`Hola DUCH, vi la demo ${G.nombre} y quiero una página así para mi negocio.`)}`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mk=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;if(html!=null)e.innerHTML=html;document.body.appendChild(e);return e;};
const abajo=()=>matchMedia('(max-width:860px)').matches&&G.abajoMovil?G.abajoMovil:16;
const pill=mk('button','dg-pill','<i aria-hidden="true">▶</i>Cómo probar esta demo');
pill.type='button'; pill.setAttribute('aria-haspopup','dialog');
const fondo=mk('div','dg-fondo'); fondo.hidden=true;
const hoja=mk('div','dg-hoja',`
 <div class="dg-cab"><div><span class="dg-marca">Demo hecha por DUCH TECHNOLOGIES</span><h2 id="dg-t">Qué podés probar en ${esc(G.nombre)}</h2><p>${esc(G.que)}</p></div>
 <button class="dg-x" type="button" aria-label="Cerrar">×</button></div>
 <ol class="dg-pasos">${G.pasos.map((p,i)=>`<li><button type="button" class="dg-paso" data-i="${i}"><b>${i+1}</b><strong>${esc(p.t)}</strong><span>${esc(p.d)}</span><em aria-hidden="true">→</em></button></li>`).join('')}</ol>
 <div class="dg-pie"><button class="dg-empezar" type="button" data-i="0">Empezar el recorrido</button>
 <a class="dg-quiero" href="${quiero}" target="_blank" rel="noopener">Quiero una así</a><a class="dg-volver" href="${PORT}">Ver más demos</a></div>`);
hoja.setAttribute('role','dialog'); hoja.setAttribute('aria-modal','true'); hoja.setAttribute('aria-labelledby','dg-t'); hoja.hidden=true;
const toast=mk('div','dg-toast'); toast.setAttribute('role','status');
const ajustar=()=>{const v=abajo()+'px';[pill,toast].forEach(e=>e.style.setProperty('--dg-abajo',v));};
ajustar(); addEventListener('resize',ajustar);
let foco=null, ultimo=null;
function abrir(){ultimo=document.activeElement;fondo.hidden=hoja.hidden=false;requestAnimationFrame(()=>{fondo.classList.add('dg-on');hoja.classList.add('dg-on');});pill.classList.add('dg-oculta');cerrarToast();hoja.querySelector('.dg-x').focus({preventScroll:true});}
function cerrar(volver){fondo.classList.remove('dg-on');hoja.classList.remove('dg-on');pill.classList.remove('dg-oculta');setTimeout(()=>{fondo.hidden=hoja.hidden=true;},400);if(volver&&ultimo)ultimo.focus({preventScroll:true});}
function cerrarToast(){toast.classList.remove('dg-on');if(hoja.hidden)pill.classList.remove('dg-oculta');}
function paso(i){
  cerrar(false); const p=G.pasos[i], el=document.querySelector(p.ir);
  if(foco)foco.classList.remove('dg-foco');
  if(el){el.style.scrollMarginTop='96px';el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});foco=el;setTimeout(()=>el.classList.add('dg-foco'),450);setTimeout(()=>el.classList.remove('dg-foco'),5200);}
  const ult=i===G.pasos.length-1;
  toast.innerHTML=`<small>Paso ${i+1} de ${G.pasos.length}</small><strong>${esc(p.t)}</strong><span>${esc(p.d)}</span><div class="dg-acc">${ult?`<a href="${quiero}" target="_blank" rel="noopener">Quiero una así</a>`:`<button type="button" data-sig="${i+1}">Siguiente →</button>`}<button type="button" class="dg-cerrar" aria-label="Cerrar guía">×</button></div>`;
  toast.classList.add('dg-on'); pill.classList.add('dg-oculta');
}
pill.addEventListener('click',abrir);
fondo.addEventListener('click',()=>cerrar(true));
hoja.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)paso(+b.dataset.i);else if(e.target.closest('.dg-x'))cerrar(true);});
toast.addEventListener('click',e=>{const b=e.target.closest('[data-sig]');if(b)paso(+b.dataset.sig);else if(e.target.closest('.dg-cerrar'))cerrarToast();});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!hoja.hidden)cerrar(true);else cerrarToast();}});
let visto=false; try{visto=sessionStorage.getItem('dg-'+G.nombre)==='1';sessionStorage.setItem('dg-'+G.nombre,'1');}catch(e){}
if(!visto&&!/[?&]guia=no/.test(location.search)) setTimeout(abrir,1400);
})();
