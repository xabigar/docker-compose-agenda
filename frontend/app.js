// El JavaScript se ejecuta en el navegador: llega al back-end por su puerto publicado,
// no por el nombre del servicio. En la opción A la página la sirve el propio back-end
// desde este mismo origen, así que la misma URL también funciona.
const BACKEND = 'http://localhost:3000';
const API = `${BACKEND}/api/eventos`;

const lista = document.querySelector('#lista');
const estado = document.querySelector('#estado');
const form = document.querySelector('#nuevo');

function pintar(evento) {
  const li = document.createElement('li');
  const img = document.createElement('img');
  img.src = BACKEND + evento.imagen;
  img.alt = '';
  const texto = document.createElement('span');
  texto.textContent = `${evento.fecha} · ${evento.titulo}`;
  li.append(img, texto);
  return li;
}

async function cargar() {
  try {
    const res = await fetch(API);
    const eventos = await res.json();
    lista.replaceChildren(...eventos.map(pintar));
    estado.textContent = eventos.length ? '' : 'Todavía no hay eventos.';
  } catch {
    estado.textContent = `No se puede conectar con el back-end en ${BACKEND}.`;
  }
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const res = await fetch(API, { method: 'POST', body: new FormData(form) });
  if (!res.ok) {
    estado.textContent = (await res.json()).error;
    return;
  }
  form.reset();
  cargar();
});

cargar();
