import { Ecosystem } from '../engine/Ecosystem';
import { drawCreature, Pointer } from './creatures';

/** Canvas 绘制循环：背景 + 食物 + 邻近同色粘连 + 生物 */
export class Renderer {
  ctx: CanvasRenderingContext2D;
  eco: Ecosystem;
  pointer: Pointer = { x: 0, y: 0, active: false };
  time = 0;

  constructor(ctx: CanvasRenderingContext2D, eco: Ecosystem) {
    this.ctx = ctx;
    this.eco = eco;
  }

  draw(dt: number) {
    this.time += dt;
    const { ctx, eco } = this;
    const W = eco.width;
    const H = eco.height;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = eco.palette.bg;
    ctx.fillRect(0, 0, W, H);

    // 食物
    for (const f of eco.foods) {
      const col = eco.palette.colors[Math.floor(f.pulse * 3) % eco.palette.colors.length];
      ctx.beginPath();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = col;
      ctx.arc(f.x, f.y, f.r + Math.sin(f.pulse * 4) * 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 邻近同色粘连（强化「融合」观感）
    const cells = eco.cells;
    if (cells.length < 120) {
      ctx.lineCap = 'round';
      for (let i = 0; i < cells.length; i++) {
        const a = cells[i];
        for (let j = i + 1; j < cells.length; j++) {
          const b = cells[j];
          if (a.species !== b.species) continue;
          const d = Math.hypot(b.x - a.x, b.y - a.y);
          const reach = (a.r + b.r) * 1.4;
          if (d < reach) {
            ctx.strokeStyle = eco.palette.colors[a.species];
            ctx.globalAlpha = 0.18 * (1 - d / reach);
            ctx.lineWidth = Math.min(a.r, b.r) * 0.9;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    for (const c of cells) drawCreature(ctx, c, eco.palette, this.pointer, this.time);
  }
}
