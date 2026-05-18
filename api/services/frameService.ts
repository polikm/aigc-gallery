import db from '../db.js';

export interface FrameConfig {
  id: number;
  enabled: number;
  style: string;
  width: number;
  matEnabled: number;
  matWidth: number;
  updatedAt: string;
}

const DEFAULT_CONFIG: Omit<FrameConfig, 'id' | 'updatedAt'> = {
  enabled: 1,
  style: 'wood-dark',
  width: 24,
  matEnabled: 1,
  matWidth: 20,
};

export function getFrameConfig(): FrameConfig {
  let config = db.prepare('SELECT * FROM frame_config ORDER BY id DESC LIMIT 1').get() as FrameConfig | undefined;

  if (!config) {
    const result = db.prepare(
      'INSERT INTO frame_config (enabled, style, width, matEnabled, matWidth) VALUES (?, ?, ?, ?, ?)'
    ).run(
      DEFAULT_CONFIG.enabled,
      DEFAULT_CONFIG.style,
      DEFAULT_CONFIG.width,
      DEFAULT_CONFIG.matEnabled,
      DEFAULT_CONFIG.matWidth
    );
    config = db.prepare('SELECT * FROM frame_config WHERE id = ?').get(result.lastInsertRowid) as FrameConfig;
  }

  return config;
}

export function updateFrameConfig(data: Partial<Omit<FrameConfig, 'id' | 'updatedAt'>>): FrameConfig {
  const existing = getFrameConfig();

  db.prepare(
    'UPDATE frame_config SET enabled = ?, style = ?, width = ?, matEnabled = ?, matWidth = ?, updatedAt = datetime("now", "localtime") WHERE id = ?'
  ).run(
    data.enabled !== undefined ? data.enabled : existing.enabled,
    data.style ?? existing.style,
    data.width !== undefined ? data.width : existing.width,
    data.matEnabled !== undefined ? data.matEnabled : existing.matEnabled,
    data.matWidth !== undefined ? data.matWidth : existing.matWidth,
    existing.id
  );

  return getFrameConfig();
}
