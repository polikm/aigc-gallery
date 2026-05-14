import db from '../db.js';

export function toggleLike(workId: number, visitorId: string, type: 'like' | 'favorite') {
  const existing = db.prepare(
    'SELECT id FROM likes WHERE workId = ? AND visitorId = ? AND type = ?'
  ).get(workId, visitorId, type);

  if (existing) {
    db.prepare('DELETE FROM likes WHERE workId = ? AND visitorId = ? AND type = ?').run(workId, visitorId, type);
    return { liked: false };
  } else {
    db.prepare('INSERT INTO likes (workId, visitorId, type) VALUES (?, ?, ?)').run(workId, visitorId, type);
    return { liked: true };
  }
}

export function getLikeStats(workId: number) {
  const likeCount = db.prepare(
    "SELECT COUNT(*) as count FROM likes WHERE workId = ? AND type = 'like'"
  ).get(workId) as { count: number };

  const favoriteCount = db.prepare(
    "SELECT COUNT(*) as count FROM likes WHERE workId = ? AND type = 'favorite'"
  ).get(workId) as { count: number };

  return {
    likes: likeCount.count,
    favorites: favoriteCount.count,
  };
}

export function getUserLikes(workId: number, visitorId: string) {
  const rows = db.prepare(
    'SELECT type FROM likes WHERE workId = ? AND visitorId = ?'
  ).all(workId, visitorId) as Array<{ type: string }>;

  return {
    liked: rows.some((r) => r.type === 'like'),
    favorited: rows.some((r) => r.type === 'favorite'),
  };
}

export function getWorksLikeStats(workIds: number[]) {
  if (workIds.length === 0) return {};
  const placeholders = workIds.map(() => '?').join(',');
  const rows = db.prepare(
    `SELECT workId, type, COUNT(*) as count FROM likes WHERE workId IN (${placeholders}) GROUP BY workId, type`
  ).all(...workIds) as Array<{ workId: number; type: string; count: number }>;

  const result: Record<number, { likes: number; favorites: number }> = {};
  for (const id of workIds) {
    result[id] = { likes: 0, favorites: 0 };
  }
  for (const row of rows) {
    if (!result[row.workId]) result[row.workId] = { likes: 0, favorites: 0 };
    if (row.type === 'like') result[row.workId].likes = row.count;
    if (row.type === 'favorite') result[row.workId].favorites = row.count;
  }
  return result;
}
