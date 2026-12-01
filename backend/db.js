import mongoose from 'mongoose';

export async function conectar(uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/agenda') {
  await mongoose.connect(uri);
  console.log(`MongoDB: ${uri}`);
}

export const desconectar = () => mongoose.disconnect();
