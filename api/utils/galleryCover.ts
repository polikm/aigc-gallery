function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const PALETTES = [
  ['#667eea', '#764ba2', '#6B8DD6'],
  ['#f093fb', '#f5576c', '#fa709a'],
  ['#4facfe', '#00f2fe', '#43e97b'],
  ['#fa709a', '#fee140', '#ffecd2'],
  ['#a8edea', '#fed6e3', '#d299c2'],
  ['#ff9a9e', '#fecfef', '#feada6'],
  ['#cfd9df', '#e2ebf0', '#a1c4fd'],
  ['#667eea', '#764ba2', '#f093fb'],
  ['#11998e', '#38ef7d', '#0ba360'],
  ['#fc5c7d', '#6a82fb', '#c471ed'],
  ['#f6d365', '#fda085', '#ffecd2'],
  ['#84fab0', '#8fd3f4', '#a8edea'],
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export function generateDefaultCover(batchName: string): string {
  const hash = hashString(batchName);
  const palette = PALETTES[hash % PALETTES.length];
  const [c1, c2, c3] = palette;

  const angle = (hash % 360);
  const cx1 = 20 + (hash % 30);
  const cy1 = 20 + ((hash >> 2) % 30);
  const r1 = 40 + (hash % 30);
  const cx2 = 60 + ((hash >> 4) % 30);
  const cy2 = 60 + ((hash >> 6) % 30);
  const r2 = 30 + (hash % 25);
  const cx3 = 80 + ((hash >> 8) % 15);
  const cy3 = 30 + ((hash >> 10) % 20);
  const r3 = 20 + (hash % 15);

  const shortName = batchName.slice(0, 4);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform="rotate(${angle} 400 250)">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="50%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c3}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#g)"/>
    <circle cx="${cx1}%" cy="${cy1}%" r="${r1}%" fill="rgba(255,255,255,0.08)"/>
    <circle cx="${cx2}%" cy="${cy2}%" r="${r2}%" fill="rgba(255,255,255,0.06)"/>
    <circle cx="${cx3}%" cy="${cy3}%" r="${r3}%" fill="rgba(255,255,255,0.05)"/>
    <text x="400" y="260" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="48" font-weight="700" fill="rgba(255,255,255,0.9)" letter-spacing="8">${escapeXml(shortName)}</text>
    <line x1="320" y1="290" x2="480" y2="290" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
  </svg>`;

  const base64 = Buffer.from(svg).toString('base64');
  return `data:image/svg+xml;base64,${base64}`;
}
