db = db.getSiblingDB('agenda');
db.eventos.createIndex({ titulo: 1, fecha: 1 }, { unique: true });
