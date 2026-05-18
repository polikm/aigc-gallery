import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'gallery.db');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

export { db };

import { generateDefaultCover } from './utils/galleryCover.js';

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      startDate TEXT,
      endDate TEXT,
      description TEXT,
      createdAt TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS authors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      batchId INTEGER,
      createdAt TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (batchId) REFERENCES batches(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS works (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      authorId INTEGER,
      batchId INTEGER,
      type TEXT NOT NULL CHECK(type IN ('image', 'video')),
      date TEXT,
      description TEXT,
      tools TEXT,
      filePath TEXT,
      thumbnailPath TEXT,
      featured INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (authorId) REFERENCES authors(id) ON DELETE SET NULL,
      FOREIGN KEY (batchId) REFERENCES batches(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL,
      createdAt TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE INDEX IF NOT EXISTS idx_works_batch ON works(batchId);
    CREATE INDEX IF NOT EXISTS idx_works_author ON works(authorId);
    CREATE INDEX IF NOT EXISTS idx_works_type ON works(type);
    CREATE INDEX IF NOT EXISTS idx_authors_batch ON authors(batchId);

    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT NOT NULL UNIQUE,
      value TEXT,
      updatedAt TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workId INTEGER NOT NULL,
      visitorId TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('like', 'favorite')),
      createdAt TEXT DEFAULT (datetime('now', 'localtime')),
      UNIQUE(workId, visitorId, type)
    );
    CREATE INDEX IF NOT EXISTS idx_likes_work ON likes(workId);
    CREATE INDEX IF NOT EXISTS idx_likes_visitor ON likes(visitorId);

    CREATE TABLE IF NOT EXISTS watermark_config (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      enabled INTEGER DEFAULT 1,
      text TEXT DEFAULT '{title} · {author}',
      fontSize INTEGER DEFAULT 24,
      color TEXT DEFAULT 'rgba(255,255,255,0.5)',
      position TEXT DEFAULT 'center',
      opacity REAL DEFAULT 0.5,
      angle INTEGER DEFAULT -30,
      gap INTEGER DEFAULT 100,
      updatedAt TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS work_views (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workId INTEGER NOT NULL,
      visitorId TEXT,
      viewedAt TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (workId) REFERENCES works(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_work_views_workId ON work_views(workId);

    CREATE TABLE IF NOT EXISTS galleries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      coverImage TEXT,
      posterImage TEXT,
      batchId INTEGER DEFAULT NULL,
      createdAt TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS gallery_works (
      galleryId INTEGER NOT NULL,
      workId INTEGER NOT NULL,
      PRIMARY KEY (galleryId, workId),
      FOREIGN KEY (galleryId) REFERENCES galleries(id) ON DELETE CASCADE,
      FOREIGN KEY (workId) REFERENCES works(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS login_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT,
      ip TEXT,
      success INTEGER DEFAULT 1,
      loginAt TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS frame_config (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      enabled INTEGER DEFAULT 1,
      style TEXT DEFAULT 'wood-dark',
      width INTEGER DEFAULT 24,
      matEnabled INTEGER DEFAULT 1,
      matWidth INTEGER DEFAULT 20,
      updatedAt TEXT DEFAULT (datetime('now', 'localtime'))
    );
  `);

  const adminExists = db.prepare('SELECT 1 FROM admins WHERE username = ?').get('admin');
  if (!adminExists) {
    const hash = bcrypt.hashSync('123456', 10);
    db.prepare('INSERT INTO admins (username, passwordHash) VALUES (?, ?)').run('admin', hash);
  }

  const batchCount = db.prepare('SELECT COUNT(*) as count FROM batches').get() as { count: number };
  if (batchCount.count === 0) {
    const batchStmt = db.prepare('INSERT INTO batches (name, startDate, endDate) VALUES (?, ?, ?)');
    const batches = [
      ['2026寒假AI绘画营', '2026-01-15', '2026-01-22'],
      ['2026春季AIGC进阶班', '2026-03-01', '2026-04-15'],
      ['2026暑期培优营·AI启蒙', '2026-07-10', '2026-07-20'],
      ['2026暑期培优营·Python创作', '2026-07-10', '2026-08-15'],
    ];
    for (const b of batches) {
      batchStmt.run(b[0], b[1], b[2]);
    }
  }

  const authorCount = db.prepare('SELECT COUNT(*) as count FROM authors').get() as { count: number };
  if (authorCount.count === 0) {
    const authorStmt = db.prepare('INSERT INTO authors (name, batchId) VALUES (?, ?)');
    const authors = [
      ['陈雨桐', 1], ['林子轩', 1], ['王梓涵', 2], ['李思远', 2],
      ['张沐晴', 3], ['刘宇航', 3], ['赵子墨', 4], ['孙艺萌', 4],
      ['周浩然', 1], ['吴诗涵', 2], ['郑可欣', 3], ['黄嘉树', 4],
    ];
    for (const a of authors) {
      authorStmt.run(a[0], a[1]);
    }
  }

  // Migration: add isVisible to batches if not exists
  try {
    db.prepare("SELECT isVisible FROM batches LIMIT 1").get();
  } catch {
    db.prepare("ALTER TABLE batches ADD COLUMN isVisible INTEGER DEFAULT 1").run();
  }

  // Migration: add batchId to galleries if not exists
  try {
    db.prepare("SELECT batchId FROM galleries LIMIT 1").get();
  } catch {
    db.prepare("ALTER TABLE galleries ADD COLUMN batchId INTEGER DEFAULT NULL").run();
  }

  // Auto-create galleries for existing batches that don't have one
  const batchesWithoutGallery = db.prepare(`
    SELECT b.id, b.name FROM batches b
    WHERE NOT EXISTS (SELECT 1 FROM galleries g WHERE g.batchId = b.id)
  `).all() as Array<{ id: number; name: string }>;

  for (const batch of batchesWithoutGallery) {
    const coverImage = generateDefaultCover(batch.name);
    db.prepare(
      'INSERT INTO galleries (name, description, coverImage, batchId) VALUES (?, ?, ?, ?)'
    ).run(batch.name, `${batch.name} 作品展示`, coverImage, batch.id);
  }
}

export default db;
