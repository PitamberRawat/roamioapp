import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import authRoutes from './routes/auth.js';
import syncRoutes from './routes/sync.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin === '*' ? true : env.corsOrigin }));
app.use(express.json({ limit: '2mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'roamio-api' });
});

app.use('/auth', authRoutes);
app.use('/sync', syncRoutes);

app.use(errorHandler);

async function start() {
  try {
    await connectDb();
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('[db] Connection failed:', err.message);
  }

  app.listen(env.port, () => {
    console.log(`[server] Roamio API listening on http://localhost:${env.port}`);
  });
}

start();
