import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase } from './db.js';

import authRoutes from './routes/auth.js';
import worksRoutes from './routes/works.js';
import batchesRoutes from './routes/batches.js';
import authorsRoutes from './routes/authors.js';
import statsRoutes from './routes/stats.js';
import watermarkRoutes from './routes/watermark.js';
import galleriesRoutes from './routes/galleries.js';
import siteSettingsRoutes from './routes/siteSettings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

initDatabase();

const app = express();
const PORT = process.env.PORT || 3457;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'public', 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/works', worksRoutes);
app.use('/api/batches', batchesRoutes);
app.use('/api/authors', authorsRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/watermark', watermarkRoutes);
app.use('/api/galleries', galleriesRoutes);
app.use('/api/settings', siteSettingsRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
