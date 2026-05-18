import db from '../db.js';
import { Work } from './workService.js';

export interface Gallery {
  id: number;
  name: string;
  description: string;
  coverImage: string;
  posterImage: string;
  batchId?: number;
  createdAt: string;
  workCount?: number;
}

export function getAllGalleries(includeHidden = false): Gallery[] {
  let sql = `
    SELECT g.*, COUNT(gw.workId) as workCount
    FROM galleries g
    LEFT JOIN gallery_works gw ON g.id = gw.galleryId
  `;

  if (!includeHidden) {
    sql += `
      WHERE g.batchId IS NULL
         OR EXISTS (SELECT 1 FROM batches b WHERE b.id = g.batchId AND b.isVisible = 1)
    `;
  }

  sql += ` GROUP BY g.id ORDER BY g.createdAt DESC`;

  const galleries = db.prepare(sql).all() as Gallery[];
  return galleries;
}

export function getGalleryById(id: number): (Gallery & { works: Work[] }) | undefined {
  const gallery = db.prepare('SELECT * FROM galleries WHERE id = ?').get(id) as Gallery | undefined;
  if (!gallery) return undefined;

  const works = db.prepare(`
    SELECT w.*, a.name as authorName, b.name as batchName
    FROM works w
    INNER JOIN gallery_works gw ON w.id = gw.workId
    LEFT JOIN authors a ON w.authorId = a.id
    LEFT JOIN batches b ON w.batchId = b.id
    WHERE gw.galleryId = ?
    ORDER BY w.createdAt DESC
  `).all(id) as Work[];

  return { ...gallery, works };
}

export function createGallery(data: { name: string; description?: string; coverImage?: string; posterImage?: string; batchId?: number }): Gallery {
  const result = db.prepare(
    'INSERT INTO galleries (name, description, coverImage, posterImage, batchId) VALUES (?, ?, ?, ?, ?)'
  ).run(data.name, data.description || null, data.coverImage || null, data.posterImage || null, data.batchId || null);

  return db.prepare('SELECT * FROM galleries WHERE id = ?').get(result.lastInsertRowid) as Gallery;
}

export function updateGallery(id: number, data: Partial<Gallery>): Gallery {
  const existing = db.prepare('SELECT * FROM galleries WHERE id = ?').get(id) as Gallery | undefined;
  if (!existing) throw new Error('展厅不存在');

  db.prepare(
    'UPDATE galleries SET name = ?, description = ?, coverImage = ?, posterImage = ?, batchId = ? WHERE id = ?'
  ).run(
    data.name ?? existing.name,
    data.description !== undefined ? data.description : existing.description,
    data.coverImage !== undefined ? data.coverImage : existing.coverImage,
    data.posterImage !== undefined ? data.posterImage : existing.posterImage,
    data.batchId !== undefined ? data.batchId : existing.batchId,
    id
  );

  return db.prepare('SELECT * FROM galleries WHERE id = ?').get(id) as Gallery;
}

export function deleteGallery(id: number): void {
  db.prepare('DELETE FROM galleries WHERE id = ?').run(id);
}

export function setGalleryWorks(galleryId: number, workIds: number[]): void {
  db.prepare('DELETE FROM gallery_works WHERE galleryId = ?').run(galleryId);
  const stmt = db.prepare('INSERT INTO gallery_works (galleryId, workId) VALUES (?, ?)');
  for (const workId of workIds) {
    stmt.run(galleryId, workId);
  }
}
