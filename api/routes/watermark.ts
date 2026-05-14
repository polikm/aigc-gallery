import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getWatermarkConfig, saveWatermarkConfig } from '../services/watermarkService.js';

const router = Router();

router.get('/config', (_req, res) => {
  res.json(getWatermarkConfig());
});

router.post('/config', authMiddleware, (req, res) => {
  try {
    const config = saveWatermarkConfig(req.body);
    res.json(config);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

export default router;
