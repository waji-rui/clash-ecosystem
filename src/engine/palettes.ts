import { Palette } from './types';

// 10 套撞色主题（亮/暗背景都有，丰富对比）
export const PALETTES: Palette[] = [
  { id: 'heatwave', name: '热浪',   colors: ['#FF4D00', '#0047FF', '#FFE600', '#00E5FF'], bg: '#FFF1E6', ink: '#141414', predation: [[2, 0]] },
  { id: 'neon',     name: '霓虹',   colors: ['#FF2E93', '#00E5FF', '#15151E', '#FEE440'], bg: '#0E0E14', ink: '#F4F1EA', predation: [[3, 0]] },
  { id: 'toxic',    name: '毒液',   colors: ['#7CFF00', '#FF00A0', '#1B1B3A', '#FFE600'], bg: '#0B0B16', ink: '#F4F1EA', predation: [[3, 1]] },
  { id: 'sundown',  name: '日落',   colors: ['#FF6B00', '#8B5CF6', '#00FFC2', '#FFD166'], bg: '#FFF4E8', ink: '#141414', predation: [[3, 1]] },
  { id: 'pop',      name: '泡泡',   colors: ['#FEE440', '#00BBF9', '#F15BB5', '#06FFA5'], bg: '#FFFFFF', ink: '#141414', predation: [[0, 2]] },
  { id: 'voltage',  name: '电量',   colors: ['#06FFA5', '#FF3864', '#2D00F7', '#FFC400'], bg: '#0C0C12', ink: '#F4F1EA', predation: [[3, 1]] },
  { id: 'tomato',   name: '番茄',   colors: ['#FF5630', '#00B8D9', '#FFC400', '#7C3AED'], bg: '#FFF3F0', ink: '#141414', predation: [[2, 0]] },
  { id: 'grape',    name: '葡萄',   colors: ['#9B5DE5', '#F15BB5', '#00BBF9', '#FEE440'], bg: '#F7F0FF', ink: '#141414', predation: [[3, 1]] },
  { id: 'candy',    name: '糖果',   colors: ['#FF5D8F', '#3BCEAC', '#FFD23F', '#5D9CEC'], bg: '#FFF0F6', ink: '#141414', predation: [[2, 0]] },
  { id: 'ember',    name: '余烬',   colors: ['#FF6B35', '#1B9AAA', '#E8C547', '#9B5DE5'], bg: '#FFF6EC', ink: '#141414', predation: [[2, 0]] },
];

const MAP = new Map(PALETTES.map((p) => [p.id, p]));
export function getPalette(id: string): Palette {
  return MAP.get(id) ?? PALETTES[0];
}

// ---- 颜色工具 ----
export function hexToRgb(hex: string) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}

/** 朝白色提亮（amt 0..1） */
export function lighten(hex: string, amt: number): string {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
}

export function blend(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A.r + (B.r - A.r) * t, A.g + (B.g - A.g) * t, A.b + (B.b - A.b) * t);
}

export function withAlpha(hex: string, a: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
