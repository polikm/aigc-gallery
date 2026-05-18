import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  getAllGalleries,
  getGalleryById,
  createGallery,
  updateGallery,
  deleteGallery,
  setGalleryWorks,
} from '../services/galleryService.js';

const router = Router();

router.get('/', (req, res) => {
  const includeHidden = req.query.includeHidden === 'true';
  res.json({ galleries: getAllGalleries(includeHidden) });
});

router.get('/:id', (req, res) => {
  const gallery = getGalleryById(parseInt(req.params.id));
  if (!gallery) {
    res.status(404).json({ error: '展厅不存在' });
    return;
  }
  res.json(gallery);
});

router.post('/', authMiddleware, (req, res) => {
  try {
    const gallery = createGallery(req.body);
    res.status(201).json(gallery);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.put('/:id', authMiddleware, (req, res) => {
  try {
    const gallery = updateGallery(parseInt(req.params.id), req.body);
    res.json(gallery);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', authMiddleware, (req, res) => {
  try {
    deleteGallery(parseInt(req.params.id));
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.post('/:id/works', authMiddleware, (req, res) => {
  try {
    setGalleryWorks(parseInt(req.params.id), req.body.workIds || []);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

export default router;
