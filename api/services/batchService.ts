import db from '../db.js';

export interface Batch {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  description: string;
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
    'INSERT INTO batches (name, startDate, endDate, description) VALUES (?, ?, ?, ?)'
  ).run(data.name, data.startDate || null, data.endDate || null, data.description || null);

  return getBatchById(result.lastInsertRowid as number)!;
}

export function updateBatch(id: number, data: Partial<Omit<Batch, 'id' | 'createdAt'>>): Batch {
  const existing = getBatchById(id);
  if (!existing) throw new Error('班期不存在');

  db.prepare(
    'UPDATE batches SET name = ?, startDate = ?, endDate = ?, description = ? WHERE id = ?'
  ).run(
    data.name ?? existing.name,
    data.startDate ?? existing.startDate,
    data.endDate ?? existing.endDate,
    data.description ?? existing.description,
    id
  );

  return getBatchById(id)!;
}

export function deleteBatch(id: number): void {
  db.prepare('DELETE FROM batches WHERE id = ?').run(id);
}
