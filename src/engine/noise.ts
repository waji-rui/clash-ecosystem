// 轻量值噪声，用来生成「流场」让生物像在水里漂
function hash(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = h ^ (h >>> 13);
  h = Math.imul(h, 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

export function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const v00 = hash(xi, yi);
  const v10 = hash(xi + 1, yi);
  const v01 = hash(xi, yi + 1);
  const v11 = hash(xi + 1, yi + 1);
  const u = smooth(xf);
  const v = smooth(yf);
  return (v00 * (1 - u) + v10 * u) * (1 - v) + (v01 * (1 - u) + v11 * u) * v;
}

/** 流场角度：随位置和时间缓慢变化，制造有机漂移 */
export function flowAngle(x: number, y: number, t: number): number {
  return valueNoise(x + t * 0.1, y) * Math.PI * 4;
}
