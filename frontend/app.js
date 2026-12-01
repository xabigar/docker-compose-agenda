// El navegador corre en tu ordenador: llega al back-end por el puerto publicado, no por el nombre del servicio.
const API = 'http://localhost:3000/api/eventos';

const lista = document.querySelector('#lista');
const estado = document.querySelector('#estado');
const form = document.querySelector('#nuevo');

async function cargar() {
  try {
    const res = await fetch(API);
    const eventos = await res.json();
    lista.replaceChildren(...eventos.map((e) => {
      const li = document.createElement('li');
      li.textContent = `${e.fecha} · ${e.titulo}`;
      return li;
    }));
    estado.textContent = eventos.length ? '' : 'Todavía no hay eventos.';
  } catch {
    estado.textContent = 'No se puede conectar con el back-end en localhost:3000.';
  }
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const datos = Object.fromEntries(new FormData(form));
  await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  form.reset();
  cargar();
});

cargar();
