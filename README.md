# Demo: front-end + back-end + MongoDB con Docker Compose

Una agenda mínima en tres contenedores. Es la opción B de la diapositiva «Dos contenedores o tres»:
el front-end tiene su propio servidor y el back-end, el suyo.

| Servicio | Qué es | Imagen | Puerto en tu ordenador |
| --- | --- | --- | --- |
| `frontend` | HTML, CSS y JavaScript sin frameworks | se construye desde `frontend/` (nginx) | `8080` |
| `backend` | API con Express: `GET` y `POST /api/eventos` | se construye desde `backend/` (Node 22) | `3000` |
| `database` | MongoDB, con los datos en el volumen `mongo-data` | `mongo:8` | ninguno |

```
demo_compose/
├── docker-compose.yml
├── frontend/   index.html · app.js · styles.css · Dockerfile
└── backend/    server.js · package.json · package-lock.json · Dockerfile · .dockerignore
```

Solo necesitas Docker. No hace falta instalar Node ni MongoDB.

## 1. Arrancar todo

```bash
docker compose up --build
```

La primera vez descarga las imágenes y construye las dos propias. Cuando el back-end escribe
`API en http://localhost:3000 · MongoDB en mongodb://database:27017`, todo está listo.

Abre <http://localhost:8080>, añade un par de eventos y recarga la página: siguen ahí.

## 2. Quién habla con quién

| Desde | Hacia | Dirección | Por qué |
| --- | --- | --- | --- |
| Tu navegador | front-end | `localhost:8080` | El puerto publicado del contenedor `frontend` |
| Tu navegador (`app.js`) | back-end | `localhost:3000` | El JavaScript se ejecuta en tu ordenador, no en el contenedor |
| back-end | MongoDB | `database:27017` | Dentro de la red de Compose, cada servicio se llama por su nombre |

Por eso `app.js` usa `http://localhost:3000` y el back-end usa `mongodb://database:27017`
(variable `MONGODB_URI` en `docker-compose.yml`). Como front-end y back-end están en orígenes distintos
(`:8080` y `:3000`), el back-end activa CORS para `http://localhost:8080`.

La base de datos no publica ningún puerto: solo la necesita el back-end, y lo alcanza por la red interna.

## 3. Mirar por dentro

En otra terminal, desde esta carpeta:

```bash
docker compose ps
docker compose logs -f backend
docker compose exec database mongosh agenda --eval "db.eventos.find()"
```

La última orden muestra en MongoDB los mismos eventos que ves en la web.

## 4. Parar, y dónde quedan los datos

```bash
docker compose down        # borra los contenedores; el volumen mongo-data se conserva
docker compose up -d       # al volver, los eventos siguen ahí
docker compose down -v     # borra también el volumen: la agenda empieza vacía
```

## Si cambias el código

```bash
docker compose up --build
```

Sin `--build`, Compose reutiliza las imágenes anteriores y no verás los cambios.

## Si algo falla

| Mensaje | Qué pasa | Solución |
| --- | --- | --- |
| `port is already allocated` | Ya usas el 8080 o el 3000 | Cambia el número de la izquierda en `ports` (y la URL de `app.js` si es el 3000) |
| La web dice «No se puede conectar con el back-end» | El back-end no está en marcha | `docker compose logs backend` |
| El back-end se reinicia al arrancar | MongoDB aún no aceptaba conexiones | Es normal: `restart: on-failure` lo vuelve a intentar |
| Error de CORS en la consola del navegador | Abriste el front-end desde otro puerto u origen | Usa `http://localhost:8080` o cambia `origin` en `server.js` |

## Para practicar

- Añade `DELETE /api/eventos/:titulo` en el back-end y un botón para borrar en el front-end.
- Pásalo a la opción A: que Express sirva también el front-end y quede en dos contenedores.
