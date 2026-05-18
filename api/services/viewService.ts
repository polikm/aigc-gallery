import db from '../db.js';

export function recordView(workId: number, visitorId?: string): void {
  db.prepare('INSERT INTO work_views (workId, visitorId) VALUES (?, ?)').run(workId, visitorId || null);
}

export function getWorkViews(workId: number): number {
  const row = db.prepare('SELECT COUNT(*) as count FROM work_views WHERE workId = ?').get(workId) as { count: number };
  return row.count;
}

export function getWorksViewStats(workIds: number[]): Record<number, number> {
  if (workIds.length === 0) return {};
  const placeholders = workIds.map(() => '?').join(',');
  const rows = db.prepare(
    `SELECT workId, COUNT(*) as count FROM work_views WHERE workId IN (${placeholders}) GROUP BY workId`
  ).all(...workIds) as { workId: number; count: number }[];
  const result: Record<number, number> = {};
  for (const id of workIds) result[id] = 0;
  for (const row of rows) result[row.workId] = row.count;
  return result;
}

export function getTopViewedWorks(limit: number = 5): { workId: number; title: string; authorName: string; views: number; thumbnailPath?: string; filePath?: string }[] {
  return db.prepare(`
    SELECT w.id as workId, w.title, a.name as authorName, COUNT(v.id) as views,
           w.thumbnailPath, w.filePath
    FROM works w
    LEFT JOIN work_views v ON w.id = v.workId
    LEFT JOIN authors a ON w.authorId = a.id
    GROUP BY w.id
    ORDER BY views DESC
    LIMIT ?
  `).all(limit) as { workId: number; title: string; authorName: string; views: number; thumbnailPath?: string; filePath?: string }[];
}

export function getTotalViews(): number {
  const row = db.prepare('SELECT COUNT(*) as count FROM work_views').get() as { count: number };
  return row.count;
}

export function getViewsByDate(days: number = 7): { date: string; count: number }[] {
  const rows = db.prepare(`
    SELECT date(viewedAt) as date, COUNT(*) as count
    FROM work_views
    WHERE viewedAt >= date('now', '-' || ? || ' days')
    GROUP BY date(viewedAt)
  `).all(days - 1) as { date: string; count: number }[];

  const countMap = new Map(rows.map(r => [r.date, r.count]));

  const results: { date: string; count: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = db.prepare("SELECT date('now', '-' || ? || ' days') as d").get(i) as { d: string };
    results.push({ date: date.d, count: countMap.get(date.d) || 0 });
  }
  return results;
}
