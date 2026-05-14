import db from '../db.js';
import { Work } from './workService.js';

export interface Stats {
  totalWorks: number;
  totalAuthors: number;
  totalBatches: number;
  recentWorks: Work[];
}

export function getStats(): Stats {
  const totalWorks = db.prepare('SELECT COUNT(*) as count FROM works').get() as { count: number };
  const totalAuthors = db.prepare('SELECT COUNT(*) as count FROM authors').get() as { count: number };
  const totalBatches = db.prepare('SELECT COUNT(*) as count FROM batches').get() as { count: number };

  const recentWorks = db.prepare(`
    SELECT w.*, a.name as authorName, b.name as batchName
    FROM works w
    LEFT JOIN authors a ON w.authorId = a.id
    LEFT JOIN batches b ON w.batchId = b.id
    ORDER BY w.createdAt DESC
    LIMIT 5
  `).all() as Work[];

  return {
    totalWorks: totalWorks.count,
    totalAuthors: totalAuthors.count,
    totalBatches: totalBatches.count,
    recentWorks,
  };
}
