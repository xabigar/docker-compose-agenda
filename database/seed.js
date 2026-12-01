// Carga los datos desde tu ordenador, con el modelo de Mongoose del back-end.
// Necesita: npm install --prefix backend  y  MongoDB accesible en localhost:27017.
import fs from 'node:fs';
import { conectar, desconectar } from '../backend/db.js';
import Evento from '../backend/models/Evento.js';

const eventos = JSON.parse(fs.readFileSync(new URL('./init/eventos.json', import.meta.url), 'utf8'));

await conectar(process.env.MONGODB_URI ?? 'mongodb://localhost:27017/agenda');
for (const e of eventos) {
  await Evento.updateOne({ titulo: e.titulo, fecha: e.fecha }, e, { upsert: true });
}
console.log(`Seed: ${eventos.length} eventos (ejecutarlo dos veces no los duplica)`);
await desconectar();
