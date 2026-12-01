import mongoose from 'mongoose';

const eventoSchema = new mongoose.Schema({
  titulo: { type: String, required: true, trim: true, maxlength: 80 },
  fecha: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  imagen: { type: String, default: '/images/docker.png' },
}, { versionKey: false });

eventoSchema.index({ titulo: 1, fecha: 1 }, { unique: true });

export default mongoose.model('Evento', eventoSchema, 'eventos');
