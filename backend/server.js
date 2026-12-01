import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { conectar } from './db.js';
import Evento from './models/Evento.js';

const PORT = process.env.PORT ?? 3000;
const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:8080';
const IMAGENES = path.resolve('public/images');

const subida = multer({
  storage: multer.diskStorage({
    destination: IMAGENES,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('image/')),
});

await conectar();

const app = express();
app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());
app.use('/images', express.static(IMAGENES));

// Opción A: el back-end sirve también el front-end (FRONTEND_DIR lo define su Dockerfile).
if (process.env.FRONTEND_DIR) {
  app.use(express.static(process.env.FRONTEND_DIR));
}

app.get('/api/eventos', async (req, res) => {
  res.json(await Evento.find({}, { _id: 0 }).sort({ fecha: 1 }));
});

app.post('/api/eventos', subida.single('imagen'), async (req, res) => {
  try {
    const datos = { titulo: req.body.titulo, fecha: req.body.fecha };
    if (req.file) datos.imagen = `/images/${req.file.filename}`;
    const evento = await Evento.create(datos);
    res.status(201).json(evento);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));
