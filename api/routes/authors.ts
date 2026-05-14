import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import * as xlsx from 'xlsx';
import db from '../db.js';
import {
  getAllAuthors,
  createAuthor,
  updateAuthor,
  deleteAuthor,
} from '../services/authorService.js';

const router = Router();

const importUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      const tmpDir = path.join(process.cwd(), 'tmp');
      if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
      cb(null, tmpDir);
    },
    filename: (_req, file, cb) => {
      cb(null, 'import-' + Date.now() + path.extname(file.originalname));
    },
  }),
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.xlsx' || ext === '.xls') {
      cb(null, true);
    } else {
      cb(new Error('仅支持 .xlsx 或 .xls 文件'));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.get('/', (req, res) => {
  const batchId = req.query.batchId as string | undefined;
  const search = req.query.search as string | undefined;
  res.json({ authors: getAllAuthors(batchId, search) });
});

router.post('/', authMiddleware, (req, res) => {
  try {
    const author = createAuthor(req.body);
    res.status(201).json(author);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.post('/import', authMiddleware, importUpload.single('file'), (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: '未上传文件' });
      return;
    }

    const workbook = xlsx.readFile(file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];

    // Skip header row if it looks like headers
    const startRow = rows.length > 0 && (rows[0][0] === '姓名' || rows[0][0] === 'name' || rows[0][0] === 'Name') ? 1 : 0;

    const batches = db.prepare('SELECT id, name FROM batches').all() as { id: number; name: string }[];
    const batchMap = new Map(batches.map((b) => [b.name, b.id]));

    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    for (let i = startRow; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length === 0) continue;

      const name = String(row[0] || '').trim();
      if (!name) continue;

      const batchName = row[1] ? String(row[1]).trim() : '';
      const batchId = batchName ? (batchMap.get(batchName) || null) : null;

      try {
        createAuthor({ name, batchId });
        success++;
      } catch (e) {
        failed++;
        errors.push(`第${i + 1}行 "${name}": ${(e as Error).message}`);
      }
    }

    // Clean up temp file
    try { fs.unlinkSync(file.path); } catch { /* ignore */ }

    res.json({ success, failed, errors: errors.slice(0, 10) });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.put('/:id', authMiddleware, (req, res) => {
  try {
    const author = updateAuthor(parseInt(req.params.id), req.body);
    res.json(author);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', authMiddleware, (req, res) => {
  try {
    deleteAuthor(parseInt(req.params.id));
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

export default router;
