# Agenda con Docker Compose: front-end, back-end y MongoDB

Una aplicación mínima (una agenda de eventos con imagen) preparada para Docker de las dos formas posibles:

| | Opción A: lo sirve Express | Opción B: servicio propio |
| --- | --- | --- |
| Contenedores | `app` (back-end + front-end) y `database` | `frontend`, `backend` y `database` |
| Fichero | `docker-compose.opcion-a.yml` | `docker-compose.yml` |
| Abrir | <http://localhost:3000> | <http://localhost:8080> |

Solo necesitas Docker. No hace falta instalar Node ni MongoDB.

```
├── docker-compose.yml          opción B
├── docker-compose.opcion-a.yml opción A
├── .dockerignore               contexto de build de la opción A
├── frontend/                   HTML, CSS y JS sin frameworks + Dockerfile (serve)
├── backend/                    Express + Mongoose + multer
│   ├── server.js · db.js · models/Evento.js
│   ├── public/images/          imágenes por defecto (y las que se suben)
│   ├── Dockerfile              opción B (contexto: backend/)
│   └── Dockerfile.opcion-a     opción A (contexto: la raíz)
└── database/                   lo que prepara los datos, nunca la aplicación
    ├── init/                   scripts que MongoDB ejecuta la primera vez + eventos.json
    └── seed.js                 carga manual desde tu ordenador
```

## Arrancar

```bash
docker compose up --build                              # opción B
docker compose -f docker-compose.opcion-a.yml up --build   # opción A
```

Para cambiar de opción, para antes la otra con `docker compose down` (o `-f docker-compose.opcion-a.yml down`).

## Las cuatro piezas que hay que entender

### 1. El front-end en su propio contenedor (opción B)

`frontend/Dockerfile` parte de la misma imagen de Node que el back-end, instala
[`serve`](https://www.npmjs.com/package/serve) (un servidor de ficheros estáticos) y lo arranca en el puerto 8080:

```dockerfile
FROM node:22-alpine
RUN npm install -g serve@14.2.8
WORKDIR /app
COPY . .
CMD ["serve", "-l", "8080"]
```

No hace falta configurar nada más. En el compose, `8080:8080`: el mismo puerto dentro y fuera.
Sin Docker, lo mismo se lanza con `npx serve -l 8080` dentro de `frontend/`.

El JavaScript se ejecuta **en el navegador**, así que llama al back-end por su puerto publicado
(`http://localhost:3000`), no por el nombre del servicio. Como front-end y back-end están en orígenes
distintos, el back-end activa CORS para la dirección de `FRONTEND_URL` (ver `docker-compose.yml`).

### 2. El front-end dentro del back-end (opción A): el contexto de build

El Dockerfile de la opción A necesita copiar `backend/` **y** `frontend/`. Docker solo puede copiar lo que
está dentro del **contexto de build**, así que `COPY ../frontend` no funciona. La solución:

```yaml
app:
  build:
    context: .                           # la raíz del proyecto
    dockerfile: backend/Dockerfile.opcion-a
```

Dentro de ese Dockerfile las rutas son relativas a la raíz (`COPY backend/ ./`, `COPY frontend/ ./frontend/`),
y el `.dockerignore` que cuenta es el de la raíz. Express sirve el front-end con `express.static`, todo va
en un solo origen y CORS no hace falta.

### 3. Ficheros subidos: otro volumen

Las imágenes que se suben se guardan en `/app/public/images`, dentro del contenedor. Sin volumen se perderían
al recrearlo (por ejemplo, con cada `--build`). Por eso:

```yaml
volumes:
  - imagenes:/app/public/images
```

La primera vez, Docker rellena el volumen vacío con lo que ya trae la imagen en esa carpeta (las imágenes por
defecto). A partir de ahí, lo subido se conserva aunque borres el contenedor.

### 4. Cargar los datos iniciales: dos caminos

**Automático.** `database/init/` se monta en `/docker-entrypoint-initdb.d`: MongoDB ejecuta sus `.js` y `.sh`
la primera vez, cuando su volumen está vacío. `01-indices.js` crea el índice único y `02-datos.js` carga
`eventos.json`. Al arrancar verás `Cargados 3 eventos` en `docker compose logs database`.
Para que se repitan: `docker compose down -v` y volver a arrancar.

**Manual, desde tu ordenador.** `database/seed.js` reutiliza el modelo de Mongoose del back-end y se conecta
al puerto publicado `localhost:27017`. Se puede ejecutar las veces que quieras: no duplica.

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
docker compose down      # borra los contenedores; los volúmenes (datos e imágenes) se conservan
docker compose down -v   # borra también los volúmenes: vuelve todo al estado inicial
```

Si cambias el código, `docker compose up --build`: sin `--build` se reutilizan las imágenes anteriores.

## Sin Docker

Con MongoDB en `localhost:27017`: copia `backend/.env.example` como `backend/.env`, y luego
`npm install --prefix backend` y `npm run dev --prefix backend`.

## Si algo falla

| Mensaje | Qué pasa | Solución |
| --- | --- | --- |
| `port is already allocated` | Ya usas el 8080, el 3000 o el 27017 | Para lo que lo use, o cambia el número de la izquierda en `ports` |
| La web dice «No se puede conectar con el back-end» | El back-end no está en marcha | `docker compose logs backend` |
| Error de CORS en la consola del navegador | El front-end no está en `FRONTEND_URL` | Ábrelo en `http://localhost:8080` o cambia `FRONTEND_URL` |
| No aparecen los eventos iniciales | El volumen ya existía: el init no se repite | `docker compose down -v` o `node database/seed.js` |
| `COPY failed: … not found` en la opción A | Falta `context: .` en el compose | Revisa el bloque `build` |
