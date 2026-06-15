import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDb() {
  if (!env.mongodbUri) {
    console.warn('[db] MONGODB_URI not set — auth/sync routes will fail until configured.');
    return false;
  }

  await mongoose.connect(env.mongodbUri);
  console.log('[db] Connected to MongoDB');
  return true;
}
