document.getElementById('anio').textContent = new Date().getFullYear();

const form = document.getElementById('form-contacto');
const aviso = document.getElementById('aviso');
const boton = form.querySelector('button[type="submit"]');

function mostrar(tipo, texto) {
  aviso.className = 'alert alert-' + tipo + ' mt-3';
  aviso.textContent = texto;
  aviso.classList.remove('d-none');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  boton.disabled = true;
  boton.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Enviando';
  try {
    const datos = Object.fromEntries(new FormData(form));
    const r = await fetch('/api/contacto', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    const j = await r.json();
    mostrar(j.ok ? 'success' : 'danger', j.mensaje || 'Mensaje enviado.');
    if (j.ok) form.reset();
  } catch {
    mostrar('danger', 'No pudimos enviar el mensaje. Revisa tu conexión e inténtalo de nuevo.');
  } finally {
    boton.disabled = false;
    boton.innerHTML = '<i class="bi bi-send me-2"></i>Enviar mensaje';
  }
});
