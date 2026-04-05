const PALETTES = [
  ["#FF6B6B", "#FFF0F0"],
  ["#4ECDC4", "#F0FFFE"],
  ["#45B7D1", "#F0F9FF"],
  ["#96CEB4", "#F0FFF4"],
  ["#FFEAA7", "#FFFEF0"],
  ["#DDA0DD", "#FDF0FF"],
  ["#F0A500", "#FFFBF0"],
  ["#FF8B64", "#FFF5F0"],
  ["#74B9FF", "#F0F6FF"],
  ["#A29BFE", "#F5F3FF"],
];

const HAIR_COLORS = ["#2D1B69", "#1a1a1a", "#8B4513", "#CD853F", "#FFD700", "#FF6347", "#4A4A4A"];
const MOUTH_SHAPES = ["smile", "grin", "smirk", "happy"];
const EYE_STYLES = ["round", "happy", "star"];

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function pick<T>(arr: T[], seed: number, offset = 0): T {
  return arr[(seed + offset) % arr.length];
}

export function generateAvatarSvg(name: string, size = 40): string {
  const h = hash(name);
  const [bg, face] = pick(PALETTES, h);
  const hairColor = pick(HAIR_COLORS, h, 1);
  const mouthType = pick(MOUTH_SHAPES, h, 2);
  const eyeType = pick(EYE_STYLES, h, 3);
  const hasGlasses = h % 5 === 0;
  const hairStyle = h % 4;

  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2;

  const eyeY = cy - r * 0.08;
  const eyeOffsetX = r * 0.28;
  const eyeSize = r * 0.13;

  const eyeLeft = eyeType === "star"
    ? `<polygon points="${cx - eyeOffsetX},${eyeY - eyeSize} ${cx - eyeOffsetX + eyeSize * 0.4},${eyeY - eyeSize * 0.4} ${cx - eyeOffsetX + eyeSize},${eyeY} ${cx - eyeOffsetX + eyeSize * 0.4},${eyeY + eyeSize * 0.4} ${cx - eyeOffsetX},${eyeY + eyeSize} ${cx - eyeOffsetX - eyeSize * 0.4},${eyeY + eyeSize * 0.4} ${cx - eyeOffsetX - eyeSize},${eyeY} ${cx - eyeOffsetX - eyeSize * 0.4},${eyeY - eyeSize * 0.4}" fill="#2D1B69" />`
    : eyeType === "happy"
    ? `<path d="M${cx - eyeOffsetX - eyeSize},${eyeY} Q${cx - eyeOffsetX},${eyeY - eyeSize * 1.4} ${cx - eyeOffsetX + eyeSize},${eyeY}" fill="none" stroke="#2D1B69" stroke-width="${eyeSize * 0.6}" stroke-linecap="round" />`
    : `<circle cx="${cx - eyeOffsetX}" cy="${eyeY}" r="${eyeSize}" fill="#2D1B69" /><circle cx="${cx - eyeOffsetX + eyeSize * 0.3}" cy="${eyeY - eyeSize * 0.3}" r="${eyeSize * 0.3}" fill="white" />`;

  const eyeRight = eyeType === "star"
    ? `<polygon points="${cx + eyeOffsetX},${eyeY - eyeSize} ${cx + eyeOffsetX + eyeSize * 0.4},${eyeY - eyeSize * 0.4} ${cx + eyeOffsetX + eyeSize},${eyeY} ${cx + eyeOffsetX + eyeSize * 0.4},${eyeY + eyeSize * 0.4} ${cx + eyeOffsetX},${eyeY + eyeSize} ${cx + eyeOffsetX - eyeSize * 0.4},${eyeY + eyeSize * 0.4} ${cx + eyeOffsetX - eyeSize},${eyeY} ${cx + eyeOffsetX - eyeSize * 0.4},${eyeY - eyeSize * 0.4}" fill="#2D1B69" />`
    : eyeType === "happy"
    ? `<path d="M${cx + eyeOffsetX - eyeSize},${eyeY} Q${cx + eyeOffsetX},${eyeY - eyeSize * 1.4} ${cx + eyeOffsetX + eyeSize},${eyeY}" fill="none" stroke="#2D1B69" stroke-width="${eyeSize * 0.6}" stroke-linecap="round" />`
    : `<circle cx="${cx + eyeOffsetX}" cy="${eyeY}" r="${eyeSize}" fill="#2D1B69" /><circle cx="${cx + eyeOffsetX + eyeSize * 0.3}" cy="${eyeY - eyeSize * 0.3}" r="${eyeSize * 0.3}" fill="white" />`;

  const mouthY = cy + r * 0.3;
  const mouthW = r * 0.38;
  const mouth = mouthType === "grin"
    ? `<path d="M${cx - mouthW},${mouthY} Q${cx},${mouthY + r * 0.28} ${cx + mouthW},${mouthY}" fill="none" stroke="#2D1B69" stroke-width="${r * 0.1}" stroke-linecap="round" /><path d="M${cx - mouthW * 0.8},${mouthY} Q${cx},${mouthY + r * 0.28} ${cx + mouthW * 0.8},${mouthY}" fill="white" />`
    : mouthType === "smirk"
    ? `<path d="M${cx - mouthW * 0.5},${mouthY + r * 0.04} Q${cx + mouthW * 0.3},${mouthY + r * 0.18} ${cx + mouthW},${mouthY}" fill="none" stroke="#2D1B69" stroke-width="${r * 0.09}" stroke-linecap="round" />`
    : mouthType === "happy"
    ? `<path d="M${cx - mouthW},${mouthY} Q${cx - mouthW * 0.5},${mouthY + r * 0.32} ${cx},${mouthY + r * 0.3} Q${cx + mouthW * 0.5},${mouthY + r * 0.32} ${cx + mouthW},${mouthY}" fill="#FF6B6B" />`
    : `<path d="M${cx - mouthW},${mouthY} Q${cx},${mouthY + r * 0.22} ${cx + mouthW},${mouthY}" fill="none" stroke="#2D1B69" stroke-width="${r * 0.09}" stroke-linecap="round" />`;

  const cheekY = cy + r * 0.18;
  const cheekOffsetX = r * 0.45;
  const cheeks = `<ellipse cx="${cx - cheekOffsetX}" cy="${cheekY}" rx="${r * 0.2}" ry="${r * 0.12}" fill="#FF9999" opacity="0.5" /><ellipse cx="${cx + cheekOffsetX}" cy="${cheekY}" rx="${r * 0.2}" ry="${r * 0.12}" fill="#FF9999" opacity="0.5" />`;

  const glassesPath = hasGlasses
    ? `<circle cx="${cx - eyeOffsetX}" cy="${eyeY}" r="${eyeSize * 1.5}" fill="none" stroke="${hairColor}" stroke-width="${eyeSize * 0.3}" opacity="0.7" /><circle cx="${cx + eyeOffsetX}" cy="${eyeY}" r="${eyeSize * 1.5}" fill="none" stroke="${hairColor}" stroke-width="${eyeSize * 0.3}" opacity="0.7" /><line x1="${cx - eyeOffsetX + eyeSize * 1.5}" y1="${eyeY}" x2="${cx + eyeOffsetX - eyeSize * 1.5}" y2="${eyeY}" stroke="${hairColor}" stroke-width="${eyeSize * 0.3}" opacity="0.7" />`
    : "";

  const hairTop = cy - r + r * 0.15;
  const hairPaths = [
    `<path d="M${cx - r * 0.85},${hairTop + r * 0.25} Q${cx - r * 0.6},${hairTop - r * 0.15} ${cx},${hairTop} Q${cx + r * 0.6},${hairTop - r * 0.15} ${cx + r * 0.85},${hairTop + r * 0.25}" fill="${hairColor}" />`,
    `<path d="M${cx - r * 0.9},${hairTop + r * 0.3} Q${cx - r * 0.5},${hairTop - r * 0.25} ${cx + r * 0.2},${hairTop - r * 0.1} Q${cx + r * 0.5},${hairTop + r * 0.1} ${cx + r * 0.9},${hairTop + r * 0.3}" fill="${hairColor}" />`,
    `<path d="M${cx - r * 0.85},${hairTop + r * 0.2} L${cx - r * 0.85},${hairTop - r * 0.05} L${cx - r * 0.5},${hairTop + r * 0.15} L${cx - r * 0.3},${hairTop - r * 0.1} L${cx},${hairTop + r * 0.1} L${cx + r * 0.3},${hairTop - r * 0.1} L${cx + r * 0.5},${hairTop + r * 0.15} L${cx + r * 0.85},${hairTop - r * 0.05} L${cx + r * 0.85},${hairTop + r * 0.2}" fill="${hairColor}" />`,
    `<ellipse cx="${cx}" cy="${hairTop}" rx="${r * 0.82}" ry="${r * 0.28}" fill="${hairColor}" />`,
  ];
  const hair = hairPaths[hairStyle];

  const nosePath = `<ellipse cx="${cx}" cy="${cy + r * 0.1}" rx="${r * 0.07}" ry="${r * 0.05}" fill="${hairColor}" opacity="0.3" />`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}" />
  ${hair}
  <ellipse cx="${cx}" cy="${cy + r * 0.1}" rx="${r * 0.65}" ry="${r * 0.72}" fill="${face}" />
  ${cheeks}
  ${eyeLeft}
  ${eyeRight}
  ${nosePath}
  ${mouth}
  ${glassesPath}
</svg>`;
}

export function avatarDataUri(name: string, size = 40): string {
  const svg = generateAvatarSvg(name, size);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function AvatarImg({ name, size = 40, className = "" }: { name: string; size?: number; className?: string }) {
  return `<img src="${avatarDataUri(name, size)}" width="${size}" height="${size}" style="border-radius:50%;" class="${className}" alt="${name}" />`;
}
