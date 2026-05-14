import db from '../db.js';
import bcrypt from 'bcryptjs';

export function login(username: string, password: string) {
  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username) as
    | { id: number; username: string; passwordHash: string }
    | undefined;

  if (!admin) {
    db.prepare('INSERT INTO login_logs (username, success) VALUES (?, 0)').run(username);
    return null;
  }

  const valid = bcrypt.compareSync(password, admin.passwordHash);
  if (!valid) {
    db.prepare('INSERT INTO login_logs (username, success) VALUES (?, 0)').run(username);
    return null;
  }

  db.prepare('INSERT INTO login_logs (username, success) VALUES (?, 1)').run(username);
  return { id: admin.id, username: admin.username };
}

export function changePassword(username: string, oldPassword: string, newPassword: string): boolean {
  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username) as
    | { id: number; passwordHash: string }
    | undefined;

  if (!admin) return false;

  const valid = bcrypt.compareSync(oldPassword, admin.passwordHash);
  if (!valid) return false;

  const newHash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE admins SET passwordHash = ? WHERE username = ?').run(newHash, username);
  return true;
}

export function getLoginLogs(limit: number = 20) {
  return db.prepare(
    'SELECT * FROM login_logs ORDER BY loginAt DESC LIMIT ?'
  ).all(limit) as Array<{
    id: number;
    username: string;
    ip: string;
    success: number;
    loginAt: string;
  }>;
}
