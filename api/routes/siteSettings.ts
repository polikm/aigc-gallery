import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { getAllSettings, setSettings } from '../services/siteSettingsService.js';
import path from 'path';

const router = Router();

router.get('/', (_req, res) => {
  const settings = getAllSettings();
  res.json({ settings });
});

router.post('/', authMiddleware, upload.single('logo'), (req, res) => {
  try {
    const bodySettings: Record<string, string> = {};
    for (const [key, value] of Object.entries(req.body)) {
      if (typeof value === 'string') {
        bodySettings[key] = value;
      }
    }

    if (req.file) {
      const fileName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
      bodySettings['site_logo'] = `/uploads/${req.file.filename}`;
    }

    setSettings(bodySettings);
    res.json({ success: true, settings: getAllSettings() });
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

export default router;
