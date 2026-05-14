import db from '../db.js';

export interface Work {
  id: number;
  title: string;
  authorId: number | null;
  batchId: number | null;
  type: 'image' | 'video';
  date: string;
  description: string;
  tools: string;
  filePath: string;
  thumbnailPath: string;
  featured: number;
  createdAt: string;
  authorName?: string;
  batchName?: string;
}

export interface WorkFilters {
  batchId?: string;
  type?: string;
  search?: string;
  authorId?: string;
}

export interface Pagination {
  page: number;
  pageSize: number;
}

export interface WorksResult {
  works: Work[];
  total: number;
}

export function getAllWorks(filters?: WorkFilters, pagination?: Pagination): WorksResult {
  let sql = `
    SELECT w.*, a.name as authorName, b.name as batchName
    FROM works w
    LEFT JOIN authors a ON w.authorId = a.id
    LEFT JOIN batches b ON w.batchId = b.id
    WHERE 1=1
  `;
  const params: (string | number)[] = [];

  if (filters?.batchId) {
    sql += ' AND w.batchId = ?';
    params.push(parseInt(filters.batchId));
  }
  if (filters?.authorId) {
    sql += ' AND w.authorId = ?';
    params.push(parseInt(filters.authorId));
  }
  if (filters?.type) {
    sql += ' AND w.type = ?';
    params.push(filters.type);
  }
  if (filters?.search) {
    sql += ' AND (w.title LIKE ? OR a.name LIKE ?)';
    const keyword = `%${filters.search}%`;
    params.push(keyword, keyword);
  }

  // Count total
  const countSql = sql.replace('SELECT w.*, a.name as authorName, b.name as batchName', 'SELECT COUNT(*) as count');
  const countRow = db.prepare(countSql).get(...params) as { count: number };
  const total = countRow.count;

  sql += ' ORDER BY w.createdAt DESC';

  if (pagination) {
    sql += ' LIMIT ? OFFSET ?';
    params.push(pagination.pageSize, (pagination.page - 1) * pagination.pageSize);
  }

  const works = db.prepare(sql).all(...params) as Work[];

  return { works, total };
}

export function getWorkById(id: number): Work | undefined {
  return db.prepare(`
    SELECT w.*, a.name as authorName, b.name as batchName
    FROM works w
    LEFT JOIN authors a ON w.authorId = a.id
    LEFT JOIN batches b ON w.batchId = b.id
    WHERE w.id = ?
  `).get(id) as Work | undefined;
}

export function createWork(data: Omit<Work, 'id' | 'createdAt' | 'authorName' | 'batchName'>): Work {
  const result = db.prepare(
    `INSERT INTO works (title, authorId, batchId, type, date, description, tools, filePath, thumbnailPath, featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    data.title,
    data.authorId || null,
    data.batchId || null,
    data.type,
    data.date || null,
    data.description || null,
    data.tools || null,
    data.filePath || null,
    data.thumbnailPath || null,
    data.featured || 0
  );

  return getWorkById(result.lastInsertRowid as number)!;
}

export function updateWork(id: number, data: Partial<Omit<Work, 'id' | 'createdAt' | 'authorName' | 'batchName'>>): Work {
  const existing = getWorkById(id);
  if (!existing) throw new Error('作品不存在');

  db.prepare(
    `UPDATE works SET
      title = ?, authorId = ?, batchId = ?, type = ?, date = ?,
      description = ?, tools = ?, filePath = ?, thumbnailPath = ?, featured = ?
     WHERE id = ?`
  ).run(
    data.title ?? existing.title,
    data.authorId !== undefined ? data.authorId : existing.authorId,
    data.batchId !== undefined ? data.batchId : existing.batchId,
    data.type ?? existing.type,
    data.date !== undefined ? data.date : existing.date,
    data.description !== undefined ? data.description : existing.description,
    data.tools !== undefined ? data.tools : existing.tools,
    data.filePath !== undefined ? data.filePath : existing.filePath,
    data.thumbnailPath !== undefined ? data.thumbnailPath : existing.thumbnailPath,
    data.featured !== undefined ? data.featured : existing.featured,
    id
  );

  return getWorkById(id)!;
}

export function deleteWork(id: number): void {
  db.prepare('DELETE FROM works WHERE id = ?').run(id);
}
