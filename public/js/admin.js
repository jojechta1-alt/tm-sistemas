const login = document.getElementById('login');
const lista = document.getElementById('lista');
const tarjetas = document.getElementById('tarjetas');
const resumen = document.getElementById('resumen');
const error = document.getElementById('error');
const salir = document.getElementById('salir');
let clave = sessionStorage.getItem('tm_clave') || '';

async function api(url, opciones = {}) {
  const r = await fetch(url, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', 'x-admin-token': clave }
  });
  if (r.status === 401) throw new Error('Clave incorrecta.');
  return r.json();
}

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto; // textContent evita inyección de HTML
  return e;
}

function tarjeta(c) {
  const t = el('div', 'bg-white border rounded-4 p-3' + (c.leido ? '' : ' border-primary border-2'));
  const cab = el('div', 'd-flex flex-wrap justify-content-between gap-2');
  cab.append(el('strong', '', c.nombre), el('span', 'text-secondary small', new Date(c.fecha).toLocaleString('es-PE')));
  const datos = el('div', 'small text-secondary mb-2');
  datos.textContent = [c.email, c.telefono, c.servicio].filter(Boolean).join('  |  ');
  const msg = el('p', 'mb-3', c.mensaje);
  msg.style.whiteSpace = 'pre-wrap';

  const acciones = el('div', 'd-flex flex-wrap gap-2');
  const responder = el('a', 'btn btn-sm btn-primary');
  responder.href = 'mailto:' + encodeURIComponent(c.email).replace('%40', '@');
  responder.innerHTML = '<i class="bi bi-reply me-1"></i>Responder';
  const marcar = el('button', 'btn btn-sm btn-outline-secondary');
  marcar.innerHTML = c.leido ? '<i class="bi bi-envelope me-1"></i>Marcar como nuevo' : '<i class="bi bi-check2 me-1"></i>Marcar como leído';
  marcar.onclick = async () => { await api(`/api/admin/contactos/${c.id}`, { method: 'PATCH', body: JSON.stringify({ leido: !c.leido }) }); cargar(); };
  const borrar = el('button', 'btn btn-sm btn-outline-danger');
  borrar.innerHTML = '<i class="bi bi-trash me-1"></i>Eliminar';
  borrar.onclick = async () => { if (confirm('¿Eliminar este mensaje? No se puede deshacer.')) { await api(`/api/admin/contactos/${c.id}`, { method: 'DELETE' }); cargar(); } };
  acciones.append(responder, marcar, borrar);

  t.append(cab, datos, msg, acciones);
  return t;
}

async function cargar() {
  try {
    const datos = await api('/api/admin/contactos');
    sessionStorage.setItem('tm_clave', clave);
    login.classList.add('d-none');
    lista.classList.remove('d-none');
    salir.classList.remove('d-none');
    const nuevos = datos.filter(c => !c.leido).length;
    resumen.textContent = datos.length ? `${datos.length} mensajes, ${nuevos} sin leer.` : 'Aún no hay mensajes. Cuando alguien use el formulario, aparecerá aquí.';
    tarjetas.replaceChildren(...datos.map(tarjeta));
  } catch (e) {
    sessionStorage.removeItem('tm_clave');
    error.textContent = e.message;
    error.classList.remove('d-none');
  }
}

login.addEventListener('submit', (e) => { e.preventDefault(); clave = document.getElementById('clave').value; cargar(); });
salir.addEventListener('click', () => { sessionStorage.removeItem('tm_clave'); location.reload(); });
if (clave) cargar();
