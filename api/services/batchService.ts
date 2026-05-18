import db from '../db.js';
import { createGallery } from './galleryService.js';
import { generateDefaultCover } from '../utils/galleryCover.js';

export interface Batch {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  description: string;
  isVisible: number;
  createdAt: string;
}

export function getAllBatches(): Batch[] {
  return db.prepare('SELECT * FROM batches ORDER BY createdAt DESC').all() as Batch[];
}

export function getBatchById(id: number): Batch | undefined {
  return db.prepare('SELECT * FROM batches WHERE id = ?').get(id) as Batch | undefined;
}

export function createBatch(data: Omit<Batch, 'id' | 'createdAt'>): Batch {
  const result = db.prepare(
    'INSERT INTO batches (name, startDate, endDate, description, isVisible) VALUES (?, ?, ?, ?, ?)'
  ).run(data.name, data.startDate || null, data.endDate || null, data.description || null, data.isVisible ?? 1);

  const batch = getBatchById(result.lastInsertRowid as number)!;

  // Auto-create a gallery for this batch
  const coverImage = generateDefaultCover(batch.name);
  createGallery({
    name: batch.name,
    description: `${batch.name} 作品展示`,
    coverImage,
    batchId: batch.id,
  });

  return batch;
}

export function updateBatch(id: number, data: Partial<Omit<Batch, 'id' | 'createdAt'>>): Batch {
  const existing = getBatchById(id);
  if (!existing) throw new Error('班期不存在');

  db.prepare(
    'UPDATE batches SET name = ?, startDate = ?, endDate = ?, description = ?, isVisible = ? WHERE id = ?'
  ).run(
    data.name ?? existing.name,
    data.startDate ?? existing.startDate,
    data.endDate ?? existing.endDate,
    data.description ?? existing.description,
    data.isVisible ?? existing.isVisible,
    id
  );

  return getBatchById(id)!;
}

export function deleteBatch(id: number): void {
  db.prepare('DELETE FROM batches WHERE id = ?').run(id);
}
