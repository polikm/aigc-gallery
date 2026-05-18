import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getFrameConfig, updateFrameConfig } from '../services/frameService.js';

const router = Router();

router.get('/config', (req, res) => {
  res.json(getFrameConfig());
});

router.post('/config', authMiddleware, (req, res) => {
  try {
    const config = updateFrameConfig(req.body);
    res.json(config);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

export default router;
