import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { initDatabase } from './db.js';

import authRoutes from './routes/auth.js';
import worksRoutes from './routes/works.js';
import batchesRoutes from './routes/batches.js';
import authorsRoutes from './routes/authors.js';
import statsRoutes from './routes/stats.js';
import watermarkRoutes from './routes/watermark.js';
import galleriesRoutes from './routes/galleries.js';
import siteSettingsRoutes from './routes/siteSettings.js';
import frameRoutes from './routes/frame.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

initDatabase();

const app = express();
const PORT = process.env.PORT || 3457;

const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'public', 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/works', worksRoutes);
app.use('/api/batches', batchesRoutes);
app.use('/api/authors', authorsRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/watermark', watermarkRoutes);
app.use('/api/galleries', galleriesRoutes);
app.use('/api/settings', siteSettingsRoutes);
app.use('/api/frame', frameRoutes);

app.use('/api/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'ok' });
});

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ success: false, error: 'Server internal error' });
});

app.use((_req: express.Request, res: express.Response) => {
  res.status(404).json({ success: false, error: 'API not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
