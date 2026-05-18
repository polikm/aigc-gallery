import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { uploadMultiple } from '../middleware/upload.js';
import {
  getAllWorks,
  getWorkById,
  createWork,
  updateWork,
  deleteWork,
} from '../services/workService.js';
import {
  toggleLike,
  getLikeStats,
  getUserLikes,
  getWorksLikeStats,
} from '../services/likeService.js';
import {
  getWatermarkConfig,
  saveWatermarkConfig,
  applyWatermarkToWork,
} from '../services/watermarkService.js';
import { recordView, getWorkViews, getWorksViewStats } from '../services/viewService.js';
import { getAllSettings } from '../services/siteSettingsService.js';
import path from 'path';
import fs from 'fs';
import QRCode from 'qrcode';
import sharp from 'sharp';

const router = Router();

router.get('/', (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 20;

  const result = getAllWorks(
    {
      batchId: req.query.batchId as string,
      authorId: req.query.authorId as string,
      type: req.query.type as string,
      search: req.query.search as string,
    },
    { page, pageSize }
  );

  const workIds = result.works.map((w) => w.id);
  const likeStats = getWorksLikeStats(workIds);
  const viewStats = getWorksViewStats(workIds);

  const worksWithStats = result.works.map((w) => ({
    ...w,
    likes: likeStats[w.id]?.likes || 0,
    favorites: likeStats[w.id]?.favorites || 0,
    views: viewStats[w.id] || 0,
  }));

  res.json({ works: worksWithStats, total: result.total });
});

router.post('/', authMiddleware, (req, res) => {
  try {
    const work = createWork(req.body);
    res.status(201).json(work);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.put('/:id', authMiddleware, (req, res) => {
  try {
    const work = updateWork(parseInt(req.params.id), req.body);
    res.json(work);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const work = getWorkById(parseInt(req.params.id));
    if (work) {
      if (work.filePath) {
        const filePath = path.join(process.cwd(), 'public', work.filePath);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }
      if (work.thumbnailPath) {
        const thumbPath = path.join(process.cwd(), 'public', work.thumbnailPath);
        if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath);
      }
    }
    deleteWork(parseInt(req.params.id));
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.post('/upload', authMiddleware, uploadMultiple, (req, res) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      res.status(400).json({ error: '未上传文件' });
      return;
    }

    const results = files.map((file) => {
      const isVideo = file.mimetype.startsWith('video');
      const relativePath = '/uploads/' + path.basename(file.path);
      const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');

      return createWork({
        title: path.basename(originalName, path.extname(originalName)),
        authorId: null,
        batchId: null,
        type: isVideo ? 'video' : 'image',
        date: new Date().toISOString().split('T')[0],
        description: '',
        tools: '',
        filePath: relativePath,
        thumbnailPath: isVideo ? '' : relativePath,
        featured: 0,
      });
    });

    res.status(201).json({ works: results, count: results.length });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

// Like / Favorite
router.post('/:id/like', (req, res) => {
  const workId = parseInt(req.params.id);
  const { visitorId } = req.body;
  if (!visitorId) {
    res.status(400).json({ error: '缺少访客ID' });
    return;
  }
  const result = toggleLike(workId, visitorId, 'like');
  const stats = getLikeStats(workId);
  res.json({ ...result, ...stats });
});

router.post('/:id/favorite', (req, res) => {
  const workId = parseInt(req.params.id);
  const { visitorId } = req.body;
  if (!visitorId) {
    res.status(400).json({ error: '缺少访客ID' });
    return;
  }
  const result = toggleLike(workId, visitorId, 'favorite');
  const stats = getLikeStats(workId);
  res.json({ ...result, ...stats });
});

router.get('/:id/likes', (req, res) => {
  const workId = parseInt(req.params.id);
  const visitorId = req.query.visitorId as string;
  const stats = getLikeStats(workId);
  const userLikes = visitorId ? getUserLikes(workId, visitorId) : { liked: false, favorited: false };
  const views = getWorkViews(workId);
  res.json({ ...stats, ...userLikes, views });
});

router.post('/:id/view', (req, res) => {
  const workId = parseInt(req.params.id);
  const { visitorId } = req.body;
  recordView(workId, visitorId);
  res.json({ success: true, views: getWorkViews(workId) });
});

// Share Poster
router.get('/:id/poster', async (req, res) => {
  try {
    const work = getWorkById(parseInt(req.params.id));
    if (!work) {
      res.status(404).json({ error: '作品不存在' });
      return;
    }

    const settings = getAllSettings();
    const mainTitle = settings.poster_main_title || '学员AIGC作品档案馆';
    const subTitle = settings.poster_sub_title || '国家超算广州中心教育合作基地';
    const showDate = settings.poster_show_date !== '0';
    const showDesc = settings.poster_show_desc === '1';
    const showTools = settings.poster_show_tools === '1';

    const canvasWidth = 900;
    const canvasHeight = 1200;
    const qrSize = 180;
    const imgW = 780;
    const imgH = 520;
    const pad = 30;
    const cardPad = 60;

    const frontendUrl = process.env.FRONTEND_URL || `${req.protocol}://${req.get('host')?.split(':')[0] || 'localhost'}:3456`;
    const qrDataUrl = await QRCode.toDataURL(
      `${frontendUrl}/?work=${work.id}`,
      { width: qrSize, margin: 1 }
    );

    const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

    // Title area
    const titleY = pad + 56;
    const subTitleY = pad + 94;
    const imgTop = pad + 120;
    const imgBottom = imgTop + imgH;
    const imgCenterX = cardPad + imgW / 2;
    const imgCenterY = imgTop + imgH / 2;
    const titleTextY = imgBottom + 44;

    let imageBuffer: Buffer | null = null;
    let actualImgW = imgW;
    let actualImgH = imgH;
    if (work.filePath) {
      const imgPath = path.join(process.cwd(), 'public', work.filePath);
      if (fs.existsSync(imgPath)) {
        const meta = await sharp(imgPath).metadata();
        const origW = meta.width || imgW;
        const origH = meta.height || imgH;
        const ratio = Math.min(imgW / origW, imgH / origH);
        actualImgW = Math.round(origW * ratio);
        actualImgH = Math.round(origH * ratio);
        imageBuffer = await sharp(imgPath)
          .resize(actualImgW, actualImgH, { fit: 'fill' })
          .toBuffer();
      }
    }

    const imgOffsetX = Math.round(cardPad + (imgW - actualImgW) / 2);
    const imgOffsetY = Math.round(imgTop + (imgH - actualImgH) / 2);

    // Build info lines dynamically based on settings
    const infoParts: string[] = [];
    if (work.authorName) infoParts.push(work.authorName);
    if (work.batchName) infoParts.push(work.batchName);
    if (showDate && work.date) infoParts.push(work.date);
    const authorInfo = infoParts.join(' · ');

    // Title wrapping
    const titleMaxChars = 26;
    const titleLines: string[] = [];
    for (let i = 0; i < work.title.length; i += titleMaxChars) {
      titleLines.push(work.title.slice(i, i + titleMaxChars));
    }
    const titleSvg = titleLines.slice(0, 2).map((line, idx) =>
      `<text x="${cardPad}" y="${titleTextY + idx * 48}" font-size="34" font-weight="bold" fill="#1A1A1A" font-family="serif">${line}</text>`
    ).join('');
    const titleLineCount = Math.min(titleLines.length, 2);

    const descLines: string[] = [];
    const maxCharsPerLine = 50;
    for (let i = 0; i < authorInfo.length; i += maxCharsPerLine) {
      descLines.push(authorInfo.slice(i, i + maxCharsPerLine));
    }

    const infoTextY = titleTextY + titleLineCount * 48 + 20;

    let descSvg = descLines.slice(0, 2).map((line, idx) =>
      `<text x="${cardPad}" y="${infoTextY + idx * 38}" font-size="24" fill="#6B6B6B" font-family="sans-serif">${line}</text>`
    ).join('');

    let extraSvg = '';
    let extraY = infoTextY + Math.min(descLines.length, 2) * 38 + 28;

    if (showDesc && work.description) {
      const descTextLines: string[] = [];
      for (let i = 0; i < work.description.length; i += maxCharsPerLine) {
        descTextLines.push(work.description.slice(i, i + maxCharsPerLine));
      }
      extraSvg += descTextLines.slice(0, 3).map((line, idx) =>
        `<text x="${cardPad}" y="${extraY + idx * 36}" font-size="22" fill="#888888" font-family="sans-serif">${line}</text>`
      ).join('');
      extraY += descTextLines.slice(0, 3).length * 36 + 18;
    }

    if (showTools && work.tools) {
      extraSvg += `<text x="${cardPad}" y="${extraY}" font-size="20" fill="#AAAAAA" font-family="sans-serif">创作工具：${work.tools}</text>`;
      extraY += 34;
    }

    const qrY = canvasHeight - pad - qrSize - 70;
    const qrX = (canvasWidth - qrSize) / 2;
    const hintY = qrY + qrSize + 32;

    const svgPoster = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${canvasWidth}" height="${canvasHeight}">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F7F5F0"/>
            <stop offset="100%" stop-color="#EFEDE8"/>
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#bg)"/>
        <rect x="${pad}" y="${pad}" width="${canvasWidth - pad * 2}" height="${canvasHeight - pad * 2}" rx="16" fill="#FFFFFF" stroke="#E5E2DC" stroke-width="1"/>
        <text x="${canvasWidth / 2}" y="${titleY}" font-size="36" font-weight="bold" text-anchor="middle" fill="#1A1A1A" font-family="serif">${mainTitle}</text>
        <text x="${canvasWidth / 2}" y="${subTitleY}" font-size="22" text-anchor="middle" fill="#9A9A9A" font-family="sans-serif">${subTitle}</text>
        <rect x="${cardPad}" y="${imgTop}" width="${imgW}" height="${imgH}" rx="10" fill="#F0EEEA"/>
        ${imageBuffer ? '' : `<text x="${imgCenterX}" y="${imgCenterY + 18}" font-size="80" text-anchor="middle">🎨</text>`}
        ${titleSvg}
        ${descSvg}
        ${extraSvg}
        <text x="${canvasWidth / 2}" y="${hintY}" font-size="20" text-anchor="middle" fill="#9A9A9A" font-family="sans-serif">扫描二维码查看完整作品</text>
        <rect x="${qrX}" y="${qrY}" width="${qrSize}" height="${qrSize}" rx="8" fill="#FFFFFF" stroke="#E5E2DC" stroke-width="1"/>
      </svg>
    `;

    const composites: sharp.OverlayOptions[] = [];
    if (imageBuffer) {
      composites.push({ input: imageBuffer, top: imgOffsetY, left: imgOffsetX });
    }
    composites.push({ input: qrBuffer, top: qrY, left: qrX });

    const posterBuffer = await sharp(Buffer.from(svgPoster))
      .png({ quality: 100, compressionLevel: 3 })
      .composite(composites)
      .toBuffer();

    res.set('Content-Type', 'image/png');
    res.send(posterBuffer);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// Watermark
router.post('/:id/watermark', authMiddleware, async (req, res) => {
  try {
    const newPath = await applyWatermarkToWork(parseInt(req.params.id));
    if (!newPath) {
      res.status(400).json({ error: '加水印失败' });
      return;
    }
    res.json({ success: true, filePath: newPath });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.post('/watermark-batch', authMiddleware, async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids)) {
      res.status(400).json({ error: '缺少作品ID列表' });
      return;
    }
    const results = [];
    for (const id of ids) {
      const newPath = await applyWatermarkToWork(id);
      results.push({ id, success: !!newPath, filePath: newPath });
    }
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
