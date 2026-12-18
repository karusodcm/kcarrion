document.documentElement.classList.add('js');

const boton = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
boton?.addEventListener('click', () => {
  const abierto = menu.classList.toggle('abierto');
  boton.setAttribute('aria-expanded', abierto);
});

document.querySelector('.ver-clave')?.addEventListener('change', (ev) => {
  document.querySelectorAll('input[name^="clave"]').forEach((i) => {
    i.type = ev.target.checked ? 'text' : 'password';
  });
});

document.querySelectorAll('.sub-btn').forEach((b) => {
  b.addEventListener('click', () => {
    const item = b.closest('.menu-item');
    b.setAttribute('aria-expanded', item.classList.toggle('abierto'));
  });
});

const raiz = document.documentElement;
const btnTema = document.querySelector('.tema-btn');
function etiquetaTema() {
  btnTema?.setAttribute('aria-label', raiz.dataset.theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo noche');
}
etiquetaTema();
btnTema?.addEventListener('click', () => {
  raiz.dataset.theme = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('tema', raiz.dataset.theme); } catch (e) {}
  etiquetaTema();
});
// Si no hay elección guardada, sigue el cambio del navegador/sistema.
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (ev) => {
  let guardado = null;
  try { guardado = localStorage.getItem('tema'); } catch (e) {}
  if (guardado !== 'dark' && guardado !== 'light') {
    raiz.dataset.theme = ev.matches ? 'dark' : 'light';
    etiquetaTema();
  }
});

// Buscador con autocompletar
(() => {
  const form = document.querySelector('.buscador');
  if (!form) return;
  const indice = JSON.parse(form.dataset.indice);
  const input = form.querySelector('input');
  const lista = form.querySelector('ul');
  const msg = document.getElementById('buscar-msg');
  const norm = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let items = [], activo = -1;

  function buscar(q) {
    const palabras = norm(q).split(/\s+/).filter(Boolean);
    if (!palabras.length) return [];
    return indice
      .filter((i) => { const base = norm(i.t + ' ' + i.k); return palabras.every((p) => base.includes(p)); })
      .slice(0, 8);
  }
  function resaltar(texto, q) {
    const n = norm(texto), p = norm(q).trim().split(/\s+/)[0];
    const pos = p ? n.indexOf(p) : -1;
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    if (pos < 0) return esc(texto);
    return esc(texto.slice(0, pos)) + '<mark>' + esc(texto.slice(pos, pos + p.length)) + '</mark>' + esc(texto.slice(pos + p.length));
  }
  function marcar(n) {
    activo = n;
    [...lista.children].forEach((li, i) => li.setAttribute('aria-selected', i === n));
  }
  function cerrar() { lista.hidden = true; input.setAttribute('aria-expanded', 'false'); activo = -1; }
  function pintar() {
    msg.hidden = true;
    items = buscar(input.value);
    lista.innerHTML = items.map((i, n) => '<li role="option" id="op' + n + '" data-n="' + n + '">' + resaltar(i.t, input.value) + '</li>').join('');
    lista.hidden = !items.length;
    input.setAttribute('aria-expanded', String(items.length > 0));
    activo = -1;
  }
  input.addEventListener('input', pintar);
  input.addEventListener('focus', () => input.value && pintar());
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' && items.length) { ev.preventDefault(); marcar((activo + 1) % items.length); }
    else if (ev.key === 'ArrowUp' && items.length) { ev.preventDefault(); marcar((activo - 1 + items.length) % items.length); }
    else if (ev.key === 'Escape') cerrar();
  });
  lista.addEventListener('mousedown', (ev) => {
    const li = ev.target.closest('li');
    if (li) { ev.preventDefault(); location.href = items[li.dataset.n].u; }
  });
  document.addEventListener('click', (ev) => { if (!form.contains(ev.target)) cerrar(); });
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const r = activo >= 0 ? items[activo] : buscar(input.value)[0];
    if (r) location.href = r.u; else { cerrar(); msg.hidden = false; }
  });
})();
