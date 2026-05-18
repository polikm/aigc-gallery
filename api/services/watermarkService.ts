import db from '../db.js';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface WatermarkConfig {
  enabled: boolean;
  text: string;
  fontSize: number;
  color: string;
  position: 'center' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' | 'tile';
  opacity: number;
  angle: number;
  gap: number;
}

function getConfig(): WatermarkConfig {
  const row = db.prepare('SELECT * FROM watermark_config LIMIT 1').get() as
    | Record<string, any>
    | undefined;
  if (!row) {
    db.prepare(
      `INSERT INTO watermark_config (enabled, text, fontSize, color, position, opacity, angle, gap)
       VALUES (1, '{title} · {author}', 24, 'rgba(255,255,255,0.5)', 'center', 0.5, -30, 100)`
    ).run();
    return getConfig();
  }
  return {
    enabled: !!row.enabled,
    text: row.text,
    fontSize: row.fontSize,
    color: row.color,
    position: row.position,
    opacity: row.opacity,
    angle: row.angle,
    gap: row.gap,
  };
}

export function getWatermarkConfig(): WatermarkConfig {
  return getConfig();
}

export function saveWatermarkConfig(config: Partial<WatermarkConfig>) {
  const existing = db.prepare('SELECT id FROM watermark_config LIMIT 1').get();
  if (existing) {
    const current = getConfig();
    db.prepare(
      `UPDATE watermark_config SET
        enabled = ?, text = ?, fontSize = ?, color = ?, position = ?,
        opacity = ?, angle = ?, gap = ?, updatedAt = datetime('now', 'localtime')
       WHERE id = 1`
    ).run(
      config.enabled !== undefined ? (config.enabled ? 1 : 0) : (current.enabled ? 1 : 0),
      config.text ?? current.text,
      config.fontSize ?? current.fontSize,
      config.color ?? current.color,
      config.position ?? current.position,
      config.opacity ?? current.opacity,
      config.angle ?? current.angle,
      config.gap ?? current.gap
    );
  } else {
    db.prepare(
      `INSERT INTO watermark_config (enabled, text, fontSize, color, position, opacity, angle, gap)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      config.enabled !== undefined ? (config.enabled ? 1 : 0) : 1,
      config.text ?? '{title} · {author}',
      config.fontSize ?? 24,
      config.color ?? 'rgba(255,255,255,0.5)',
      config.position ?? 'center',
      config.opacity ?? 0.5,
      config.angle ?? -30,
      config.gap ?? 100
    );
  }
  return getWatermarkConfig();
}

function resolveColor(color: string): { r: number; g: number; b: number; a: number } {
  const rgbaMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (rgbaMatch) {
    return {
      r: parseInt(rgbaMatch[1]),
      g: parseInt(rgbaMatch[2]),
      b: parseInt(rgbaMatch[3]),
      a: rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1,
    };
  }
  const hexMatch = color.match(/^#([0-9a-fA-F]{6})$/);
  if (hexMatch) {
    const hex = hexMatch[1];
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: 1,
    };
  }
  return { r: 255, g: 255, b: 255, a: 0.5 };
}

function createTiledWatermarkSVG(
  width: number,
  height: number,
  text: string,
  fontSize: number,
  color: string,
  angle: number,
  gap: number,
  opacity: number
): string {
  const { r, g, b } = resolveColor(color);
  const svgWidth = width + gap * 2;
  const svgHeight = height + gap * 2;

  let texts = '';
  const stepX = gap + fontSize * text.length;
  const stepY = gap + fontSize * 1.5;

  for (let y = -stepY; y < svgHeight + stepY; y += stepY) {
    for (let x = -stepX; x < svgWidth + stepX; x += stepX) {
      texts += `<text x="${x}" y="${y}" font-size="${fontSize}" fill="rgb(${r},${g},${b})" opacity="${opacity}" transform="rotate(${angle}, ${x}, ${y})">${escapeXml(text)}</text>`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}">${texts}</svg>`;
}

function createSingleWatermarkSVG(
  width: number,
  height: number,
  text: string,
  fontSize: number,
  color: string,
  position: string,
  opacity: number
): string {
  const { r, g, b } = resolveColor(color);
  const padding = 40;
  let x = width / 2;
  let y = height / 2;

  switch (position) {
    case 'topLeft':
      x = padding;
      y = padding + fontSize;
      break;
    case 'topRight':
      x = width - padding;
      y = padding + fontSize;
      break;
    case 'bottomLeft':
      x = padding;
      y = height - padding;
      break;
    case 'bottomRight':
      x = width - padding;
      y = height - padding;
      break;
    default:
      x = width / 2;
      y = height / 2;
  }

  const anchor = position === 'topLeft' || position === 'bottomLeft' ? 'start' :
    position === 'topRight' || position === 'bottomRight' ? 'end' : 'middle';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <text x="${x}" y="${y}" font-size="${fontSize}" fill="rgb(${r},${g},${b})" opacity="${opacity}" text-anchor="${anchor}">${escapeXml(text)}</text>
  </svg>`;
}

export async function applyWatermark(
  imagePath: string,
  text: string,
  config?: Partial<WatermarkConfig>
): Promise<string> {
  const conf = config || getConfig();
  if (!conf.enabled) return imagePath;

  const resolvedText = text || conf.text;
  const fullPath = path.join(process.cwd(), 'public', imagePath);
  if (!fs.existsSync(fullPath)) return imagePath;

  const metadata = await sharp(fullPath).metadata();
  const width = metadata.width || 800;
  const height = metadata.height || 600;

  let svg: string;
  if (conf.position === 'tile') {
    svg = createTiledWatermarkSVG(width, height, resolvedText, conf.fontSize, conf.color, conf.angle, conf.gap, conf.opacity);
  } else {
    svg = createSingleWatermarkSVG(width, height, resolvedText, conf.fontSize, conf.color, conf.position, conf.opacity);
  }

  const watermarkBuffer = Buffer.from(svg);
  const ext = path.extname(fullPath);

  // Always output to -wm suffix, overwrite if exists
  const watermarkedPath = fullPath.replace(ext, `-wm${ext}`);

  await sharp(fullPath)
    .composite([{ input: watermarkBuffer, gravity: 'center' }])
    .toFile(watermarkedPath);

  return imagePath.replace(ext, `-wm${ext}`);
}

export async function applyWatermarkToWork(workId: number): Promise<string | null> {
  const work = db.prepare('SELECT * FROM works WHERE id = ?').get(workId) as
    | { id: number; title: string; filePath: string; authorName?: string; batchId: number | null }
    | undefined;

  if (!work || !work.filePath) return null;

  // Always use the original file (strip -wm suffix if present)
  const ext = path.extname(work.filePath);
  const wmSuffix = `-wm${ext}`;
  const originalFilePath = work.filePath.endsWith(wmSuffix)
    ? work.filePath.slice(0, -wmSuffix.length) + ext
    : work.filePath;

  const author = db.prepare('SELECT name FROM authors WHERE id = (SELECT authorId FROM works WHERE id = ?)').get(workId) as
    | { name: string }
    | undefined;

  const batch = db.prepare('SELECT b.name FROM batches b WHERE b.id = ?').get(work.batchId) as
    | { name: string }
    | undefined;

  const conf = getConfig();
  let text = conf.text
    .replace('{title}', work.title)
    .replace('{author}', author?.name || '未知')
    .replace('{batch}', batch?.name || '')
    .replace('{date}', new Date().toISOString().split('T')[0]);

  const newPath = await applyWatermark(originalFilePath, text, conf);

  db.prepare('UPDATE works SET filePath = ? WHERE id = ?').run(newPath, workId);

  return newPath;
}
