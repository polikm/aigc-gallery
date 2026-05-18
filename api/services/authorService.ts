import db from '../db.js';

export interface Author {
  id: number;
  name: string;
  batchId: number | null;
  createdAt: string;
  batchName?: string;
  workCount?: number;
}

export function getAllAuthors(batchId?: string, search?: string): Author[] {
  let sql = `
    SELECT a.*, b.name as batchName, COALESCE(wc.cnt, 0) as workCount
    FROM authors a
    LEFT JOIN batches b ON a.batchId = b.id
    LEFT JOIN (SELECT authorId, COUNT(*) as cnt FROM works GROUP BY authorId) wc ON a.id = wc.authorId
    WHERE 1=1
  `;
  const params: (string | number)[] = [];

  if (batchId) {
    sql += ' AND a.batchId = ?';
    params.push(parseInt(batchId));
  }

  if (search) {
    sql += ' AND a.name LIKE ?';
    params.push(`%${search}%`);
  }

  sql += ' ORDER BY a.createdAt DESC';

  return db.prepare(sql).all(...params) as Author[];
}

export function getAuthorById(id: number): Author | undefined {
  const author = db.prepare(`
    SELECT a.*, b.name as batchName
    FROM authors a
    LEFT JOIN batches b ON a.batchId = b.id
    WHERE a.id = ?
  `).get(id) as Author | undefined;

  if (author) {
    const count = db.prepare('SELECT COUNT(*) as count FROM works WHERE authorId = ?').get(id) as { count: number };
    author.workCount = count.count;
  }

  return author;
}

export function createAuthor(data: { name: string; batchId?: number | null }): Author {
  const result = db.prepare(
    'INSERT INTO authors (name, batchId) VALUES (?, ?)'
  ).run(data.name, data.batchId || null);

  return getAuthorById(result.lastInsertRowid as number)!;
}

export function updateAuthor(id: number, data: { name?: string; batchId?: number | null }): Author {
  const existing = getAuthorById(id);
  if (!existing) throw new Error('学员不存在');

  db.prepare(
    'UPDATE authors SET name = ?, batchId = ? WHERE id = ?'
  ).run(
    data.name ?? existing.name,
    data.batchId !== undefined ? data.batchId : existing.batchId,
    id
  );

  return getAuthorById(id)!;
}

export function deleteAuthor(id: number): void {
  db.prepare('DELETE FROM authors WHERE id = ?').run(id);
}
