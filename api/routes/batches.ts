import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  getAllBatches,
  createBatch,
  updateBatch,
  deleteBatch,
} from '../services/batchService.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ batches: getAllBatches() });
});

router.post('/', authMiddleware, (req, res) => {
  try {
    const batch = createBatch(req.body);
    res.status(201).json(batch);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.put('/:id', authMiddleware, (req, res) => {
  try {
    const batch = updateBatch(parseInt(req.params.id), req.body);
    res.json(batch);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', authMiddleware, (req, res) => {
  try {
    deleteBatch(parseInt(req.params.id));
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

export default router;
