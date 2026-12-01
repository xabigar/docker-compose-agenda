// MongoDB ejecuta este script solo la primera vez, cuando el volumen de datos está vacío.
const fs = require('fs');
const eventos = JSON.parse(fs.readFileSync('/docker-entrypoint-initdb.d/eventos.json', 'utf8'));

db = db.getSiblingDB('agenda');
db.eventos.insertMany(eventos);
print(`Cargados ${eventos.length} eventos`);
