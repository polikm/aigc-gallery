import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  getAllGalleries,
  getGalleryById,
  createGallery,
  updateGallery,
  deleteGallery,
  setGalleryWorks,
} from '../services/galleryService.js';
import path from 'path';
import fs from 'fs';
import QRCode from 'qrcode';
import sharp from 'sharp';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ galleries: getAllGalleries() });
});

router.get('/:id', (req, res) => {
  const gallery = getGalleryById(parseInt(req.params.id));
  if (!gallery) {
    res.status(404).json({ error: '展厅不存在' });
    return;
  }
  res.json(gallery);
});

router.post('/', authMiddleware, upload.fields([
  { name: 'cover', maxCount: 1 },
  { name: 'poster', maxCount: 1 },
]), (req, res) => {
  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const coverFile = files?.cover?.[0];
    const posterFile = files?.poster?.[0];

    const gallery = createGallery({
      name: req.body.name,
      description: req.body.description,
      coverImage: coverFile ? '/uploads/' + path.basename(coverFile.path) : undefined,
      posterImage: posterFile ? '/uploads/' + path.basename(posterFile.path) : undefined,
    });

    if (req.body.workIds) {
      const workIds = JSON.parse(req.body.workIds);
      setGalleryWorks(gallery.id, workIds);
    }

    res.status(201).json(gallery);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.put('/:id', authMiddleware, upload.fields([
  { name: 'cover', maxCount: 1 },
  { name: 'poster', maxCount: 1 },
]), (req, res) => {
  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const coverFile = files?.cover?.[0];
    const posterFile = files?.poster?.[0];

    const updateData: Parameters<typeof updateGallery>[1] = {
      name: req.body.name,
      description: req.body.description,
    };

    if (coverFile) updateData.coverImage = '/uploads/' + path.basename(coverFile.path);
    if (posterFile) updateData.posterImage = '/uploads/' + path.basename(posterFile.path);

    const gallery = updateGallery(parseInt(req.params.id), updateData);

    if (req.body.workIds) {
      const workIds = JSON.parse(req.body.workIds);
      setGalleryWorks(gallery.id, workIds);
    }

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
    const { workIds } = req.body;
    setGalleryWorks(parseInt(req.params.id), workIds || []);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

// Gallery Poster
router.get('/:id/poster', async (req, res) => {
  try {
    const gallery = getGalleryById(parseInt(req.params.id));
    if (!gallery) {
      res.status(404).json({ error: '展厅不存在' });
      return;
    }

    const canvasWidth = 600;
    const canvasHeight = 800;
    const qrSize = 120;

    const qrDataUrl = await QRCode.toDataURL(
      `${req.protocol}://${req.get('host')?.split(':')[0] || 'localhost'}:3456/gallery/${gallery.id}`,
      { width: qrSize, margin: 1 }
    );
    const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

    let imageBuffer: Buffer | null = null;
    if (gallery.coverImage) {
      const imgPath = path.join(process.cwd(), 'public', gallery.coverImage);
      if (fs.existsSync(imgPath)) {
        imageBuffer = await sharp(imgPath)
          .resize(520, 390, { fit: 'cover' })
          .toBuffer();
      }
    }

    const descText = gallery.description || '';
    const descLines = [];
    const maxDescWidth = 380;
    const charWidth = 7;
    const maxCharsPerLine = Math.floor(maxDescWidth / charWidth);
    for (let i = 0; i < descText.length; i += maxCharsPerLine) {
      descLines.push(descText.slice(i, i + maxCharsPerLine));
    }
    const descSvg = descLines.slice(0, 2).map((line, idx) =>
      `<text x="40" y="${558 + idx * 20}" font-size="13" fill="#6B6B6B" font-family="sans-serif">${line}</text>`
    ).join('');

    const svgPoster = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${canvasWidth}" height="${canvasHeight}">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F7F5F0"/>
            <stop offset="100%" stop-color="#EFEDE8"/>
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#bg)"/>
        <rect x="20" y="20" width="560" height="760" rx="12" fill="#FFFFFF" stroke="#E5E2DC" stroke-width="1"/>
        <text x="300" y="60" font-size="18" font-weight="bold" text-anchor="middle" fill="#1A1A1A" font-family="serif">主题展厅</text>
        <text x="300" y="82" font-size="11" text-anchor="middle" fill="#9A9A9A" font-family="sans-serif">国家超算广州中心教育合作基地</text>
        <rect x="40" y="100" width="520" height="390" rx="8" fill="#F0EEEA"/>
        ${imageBuffer ? '' : '<text x="300" y="295" font-size="48" text-anchor="middle">🏛️</text>'}
        <text x="40" y="530" font-size="20" font-weight="bold" fill="#1A1A1A" font-family="serif">${gallery.name}</text>
        ${descSvg}
        <text x="40" y="${558 + Math.min(descLines.length, 2) * 20 + 12}" font-size="11" fill="#9A9A9A" font-family="sans-serif">扫描二维码查看展厅</text>
        <rect x="440" y="650" width="120" height="120" rx="6" fill="#FFFFFF" stroke="#E5E2DC" stroke-width="1"/>
      </svg>
    `;

    const composites: sharp.OverlayOptions[] = [];
    if (imageBuffer) composites.push({ input: imageBuffer, top: 100, left: 40 });
    composites.push({ input: qrBuffer, top: 650, left: 440 });

    const posterBuffer = await sharp(Buffer.from(svgPoster))
      .png()
      .composite(composites)
      .toBuffer();

    res.set('Content-Type', 'image/png');
    res.send(posterBuffer);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
