import express from 'express';
import cors from 'cors';
import { MongoClient } from 'mongodb';

const PORT = 3000;
const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017';

const client = new MongoClient(MONGODB_URI);
await client.connect();
const eventos = client.db('agenda').collection('eventos');

const app = express();
app.use(cors({ origin: 'http://localhost:8080' }));
app.use(express.json());

app.get('/api/eventos', async (req, res) => {
  const lista = await eventos.find({}, { projection: { _id: 0 } }).sort({ fecha: 1 }).toArray();
  res.json(lista);
});

app.post('/api/eventos', async (req, res) => {
  const { titulo, fecha } = req.body;
  if (!titulo || !fecha) {
    return res.status(400).json({ error: 'titulo y fecha son obligatorios' });
  }
  await eventos.insertOne({ titulo, fecha });
  res.status(201).json({ titulo, fecha });
});

app.listen(PORT, () => console.log(`API en http://localhost:${PORT} · MongoDB en ${MONGODB_URI}`));
