# Agenda con Docker Compose: front-end, back-end y MongoDB (opción B)

Una aplicación mínima (una agenda de eventos con imagen) en **tres contenedores**, cada uno con su puerto:

| Servicio | Qué es | Puerto en tu ordenador |
| --- | --- | --- |
| `frontend` | HTML, CSS y JS sin frameworks, servidos con `serve` | `8080` |
| `backend` | API con Express, Mongoose y subida de imágenes | `3000` |
| `database` | MongoDB, con los datos en el volumen `mongo-data` | `27017` |

Si preferís que Express sirva también el front-end, en dos contenedores y un solo puerto (opción A),
usad la plantilla [docker-agenda-un-servidor](https://github.com/xabigar/docker-agenda-un-servidor).

Solo necesitas Docker. No hace falta instalar Node ni MongoDB.

```
├── docker-compose.yml
├── frontend/            HTML, CSS y JS + Dockerfile (serve)
├── backend/             Express + Mongoose + multer + Dockerfile
│   ├── server.js · db.js · models/Evento.js
│   └── public/images/   imágenes por defecto (y las que se suben)
└── database/            lo que prepara los datos, nunca la aplicación
    ├── init/            scripts que MongoDB ejecuta la primera vez + eventos.json
    └── seed.js          carga manual desde tu ordenador
```

## Arrancar

```bash
docker compose up --build
```

Abre <http://localhost:8080>, añade eventos (con imagen, si quieres) y recarga la página.

## Las piezas que hay que entender

### 1. El front-end en su propio contenedor

`frontend/Dockerfile` parte de la misma imagen de Node que el back-end, instala
[`serve`](https://www.npmjs.com/package/serve) (un servidor de ficheros estáticos) y lo arranca en el puerto 8080:

```dockerfile
FROM node:22-alpine
RUN npm install -g serve@14.2.8
WORKDIR /app
COPY . .
CMD ["serve", "-l", "8080"]
```

No hace falta configurar nada más. Sin Docker, lo mismo se lanza con `npx serve -l 8080` dentro de `frontend/`.

### 2. Quién habla con quién

| Desde | Hacia | Dirección | Por qué |
| --- | --- | --- | --- |
| Tu navegador | front-end | `localhost:8080` | El puerto publicado del contenedor `frontend` |
| Tu navegador (`app.js`) | back-end | `localhost:3000` | El JavaScript se ejecuta en tu ordenador, no en el contenedor |
| back-end | MongoDB | `database:27017` | Dentro de la red de Compose, cada servicio se llama por su nombre |

Como front-end y back-end están en orígenes distintos (`:8080` y `:3000`), el back-end activa CORS para la
dirección de `FRONTEND_URL`, definida en `docker-compose.yml`.

### 3. Ficheros subidos: otro volumen

Las imágenes que se suben se guardan en `/app/public/images`. El volumen `imagenes` hace que no se pierdan al
recrear el contenedor (por ejemplo, con cada `--build`). La primera vez, Docker lo rellena con las imágenes que
ya trae la imagen.

### 4. Cargar los datos iniciales: dos caminos

**Automático.** `database/init/` se monta en `/docker-entrypoint-initdb.d`: MongoDB ejecuta sus scripts la primera
vez, cuando su volumen está vacío, y carga `eventos.json`. Verás `Cargados 3 eventos` en `docker compose logs database`.

**Manual, desde tu ordenador**, con el modelo de Mongoose del back-end y el puerto publicado `27017`.
Se puede ejecutar las veces que quieras: no duplica.

```bash
npm install --prefix backend
node database/seed.js
```

## Mirar por dentro

```bash
docker compose ps
docker compose logs -f backend
docker compose exec database mongosh agenda --eval "db.eventos.find()"
docker volume ls
```

## Parar

```bash
docker compose down      # borra los contenedores; datos e imágenes se conservan
docker compose down -v   # borra también los volúmenes: vuelve todo al estado inicial
```

Si cambias el código, `docker compose up --build`.

## Sin Docker

Con MongoDB en `localhost:27017`: copia `backend/.env.example` como `backend/.env`; luego
`npm install --prefix backend`, `npm run dev --prefix backend` y, en otra terminal, `npx serve -l 8080 frontend`.

## Si algo falla

| Mensaje | Qué pasa | Solución |
| --- | --- | --- |
| `port is already allocated` | Ya usas el 8080, el 3000 o el 27017 | Para lo que lo use, o cambia el número de la izquierda en `ports` |
| La web dice «No se puede conectar con el back-end» | El back-end no está en marcha | `docker compose logs backend` |
| Error de CORS en la consola del navegador | El front-end no está en `FRONTEND_URL` | Ábrelo en `http://localhost:8080` o cambia `FRONTEND_URL` |
| No aparecen los eventos iniciales | El volumen ya existía: el init no se repite | `docker compose down -v` o `node database/seed.js` |
