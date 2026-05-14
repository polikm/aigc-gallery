import { db } from '../db.js';

export function getSetting(key: string): string | undefined {
  const row = db.prepare('SELECT value FROM site_settings WHERE key = ?').get(key) as { value: string } | undefined;
  return row?.value;
}

export function getAllSettings(): Record<string, string> {
  const rows = db.prepare('SELECT key, value FROM site_settings').all() as { key: string; value: string }[];
  const settings: Record<string, string> = {};
  for (const row of rows) {
    settings[row.key] = row.value ?? '';
  }
  return settings;
}

export function setSetting(key: string, value: string): void {
  const exists = db.prepare('SELECT 1 FROM site_settings WHERE key = ?').get(key);
  if (exists) {
    db.prepare('UPDATE site_settings SET value = ?, updatedAt = CURRENT_TIMESTAMP WHERE key = ?').run(value, key);
  } else {
    db.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?)').run(key, value);
  }
}

export function setSettings(settings: Record<string, string>): void {
  const insert = db.prepare('INSERT OR REPLACE INTO site_settings (key, value, updatedAt) VALUES (?, ?, CURRENT_TIMESTAMP)');
  const transaction = db.transaction((items: Record<string, string>) => {
    for (const [key, value] of Object.entries(items)) {
      insert.run(key, value);
    }
  });
  transaction(settings);
}
