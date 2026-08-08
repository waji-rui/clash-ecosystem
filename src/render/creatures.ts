import { Cell, Genome, Palette } from '../engine/types';
import { lighten, withAlpha } from '../engine/palettes';

export interface Pointer {
  x: number;
  y: number;
  active: boolean;
}

/** 画一只生物：液滴身体 + 粗描边 + 表情 + 随机肢体/配饰 */
export function drawCreature(
  ctx: CanvasRenderingContext2D,
  c: Cell,
  pal: Palette,
  pointer: Pointer | null,
  time: number,
) {
  const g: Genome = c.genome;
  const bodyCol = lighten(pal.colors[g.bodyColor], g.hueJitter * 0.12);
  const eyeCol = pal.colors[g.eyeColor];
  const accCol = pal.colors[g.accentColor];
  const ink = pal.ink;
  const R = c.r;

  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.globalAlpha = Math.max(0, Math.min(1, c.fade));

  // 发光（液体感）
  ctx.shadowColor = withAlpha(bodyCol, 0.5);
  ctx.shadowBlur = 16;

  // 身体轮廓（噪声扰动 => 有机blob）
  const pts = 30;
  ctx.beginPath();
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wob = 1 + 0.12 * Math.sin(g.bumps * a + g.shapeSeed) + 0.06 * Math.sin(3 * a + g.shapeSeed * 1.7);
    const rr = R * wob;
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.2, 0, 0, R * 1.1);
  grad.addColorStop(0, lighten(bodyCol, 0.3));
  grad.addColorStop(1, bodyCol);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.lineWidth = Math.max(2.5, R * 0.12);
  ctx.strokeStyle = ink;
  ctx.lineJoin = 'round';
  ctx.stroke();

  const faceY = -R * 0.05;

  // 眼睛
  if (g.eyeCount > 0) {
    const ex = R * 0.34 * (0.6 + 0.4 * Math.abs(g.eyeSpacing));
    const ey = faceY - R * 0.12;
    const positions: [number, number][] =
      g.eyeCount === 1
        ? [[0, ey]]
        : g.eyeCount === 2
          ? [[-ex, ey], [ex, ey]]
          : [[-ex, ey], [0, ey - R * 0.05], [ex, ey]];
    for (const [px, py] of positions) {
      const er = R * g.eyeSize;
      ctx.beginPath();
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(1.5, R * 0.06);
      ctx.arc(px, py, er, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      let dx = 0;
      let dy = 0;
      if (pointer && pointer.active) {
        dx = pointer.x - c.x;
        dy = pointer.y - c.y;
        const d = Math.hypot(dx, dy) || 1;
        dx /= d;
        dy /= d;
      }
      const pr = er * 0.5;
      ctx.beginPath();
      ctx.fillStyle = ink;
      ctx.arc(px + dx * er * 0.4 * g.pupil, py + dy * er * 0.4 * g.pupil, pr, 0, Math.PI * 2);
      ctx.fill();
      // 高光
      ctx.beginPath();
      ctx.fillStyle = eyeCol;
      ctx.arc(px - dx * er * 0.15, py - dy * er * 0.15, pr * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 嘴
  const my = faceY + R * 0.22;
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1.5, R * 0.06);
  ctx.lineCap = 'round';
  if (g.mouth === 1) {
    ctx.beginPath();
    ctx.arc(0, my - R * 0.05, R * 0.18, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (g.mouth === 2) {
    ctx.beginPath();
    ctx.arc(0, my, R * 0.12, 0, Math.PI * 2);
    ctx.stroke();
  } else if (g.mouth === 3) {
    ctx.beginPath();
    ctx.arc(0, my - R * 0.04, R * 0.16, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = accCol;
    ctx.arc(0, my + R * 0.08, R * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (g.mouth === 4) {
    ctx.beginPath();
    ctx.moveTo(-R * 0.16, my);
    ctx.lineTo(R * 0.16, my);
    ctx.stroke();
  }

  // 小肢体
  if (g.limbs > 0) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(2, R * 0.1);
    ctx.lineCap = 'round';
    for (let i = 0; i < g.limbs; i++) {
      const a = Math.PI * 0.25 + (i * (Math.PI * 0.5)) / g.limbs;
      const bx = Math.cos(a) * R * 0.9;
      const by = Math.sin(a) * R * 0.9;
      const lx = bx * 1.4;
      const ly = by * 1.4 + R * 0.1;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(lx, ly);
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = bodyCol;
      ctx.arc(lx, ly, R * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  drawAccessory(ctx, g, R, accCol, ink, time);
  ctx.restore();
}

function drawAccessory(
  ctx: CanvasRenderingContext2D,
  g: Genome,
  R: number,
  accCol: string,
  ink: string,
  time: number,
) {
  ctx.save();
  ctx.fillStyle = accCol;
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1.5, R * 0.06);
  if (g.accessory === 1) {
    // 帽子
    ctx.beginPath();
    ctx.moveTo(-R * 0.5, -R * 0.7);
    ctx.lineTo(R * 0.5, -R * 0.7);
    ctx.lineTo(R * 0.32, -R * 1.15);
    ctx.lineTo(-R * 0.32, -R * 1.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (g.accessory === 2) {
    // 蝴蝶结
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.95);
    ctx.lineTo(-R * 0.45, -R * 1.2);
    ctx.lineTo(-R * 0.45, -R * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.95);
    ctx.lineTo(R * 0.45, -R * 1.2);
    ctx.lineTo(R * 0.45, -R * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (g.accessory === 3) {
    // 光环
    ctx.beginPath();
    ctx.ellipse(0, -R * 1.15, R * 0.45, R * 0.14, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (g.accessory === 4) {
    // 尖刺
    ctx.beginPath();
    ctx.moveTo(-R * 0.15, -R * 0.85);
    ctx.lineTo(0, -R * 1.3);
    ctx.lineTo(R * 0.15, -R * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (g.accessory === 5) {
    // 触角（轻微摆动）
    const sway = Math.sin(time * 2 + g.shapeSeed) * R * 0.06;
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.85);
    ctx.lineTo(sway, -R * 1.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = accCol;
    ctx.arc(sway, -R * 1.3, R * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
