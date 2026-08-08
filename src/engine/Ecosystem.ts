import { Cell, EcosystemParams, EcosystemStats, Food, Genome, Palette } from './types';
import { RNG, mulberry32, range, rint, chance } from './rng';
import { flowAngle } from './noise';

const BASE_R = 18;
const MIN_R = 11;
const MAX_R = 46;
const CAP = 150;

export class Ecosystem {
  width: number;
  height: number;
  cells: Cell[] = [];
  foods: Food[] = [];
  palette: Palette;
  rng: RNG;
  daily: boolean;
  generation = 1;
  caught = 0;
  private nextId = 1;
  private time = 0;

  constructor(opts: { width: number; height: number; palette: Palette; seed: number; daily: boolean }) {
    this.width = opts.width;
    this.height = opts.height;
    this.palette = opts.palette;
    this.rng = mulberry32(opts.seed);
    this.daily = opts.daily;
    this.seedPopulation();
  }

  setSize(w: number, h: number) {
    this.width = w;
    this.height = h;
  }

  private seedPopulation() {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const x = range(this.rng, 40, this.width - 40);
      const y = range(this.rng, 40, this.height - 40);
      this.spawnCell(x, y, this.randomGenome(), range(this.rng, 40, 70));
    }
  }

  /** 随机基因组：维度极多 => 组合空间巨大 */
  randomGenome(): Genome {
    const c = this.palette.colors.length;
    const body = rint(this.rng, 0, c - 1);
    let eye = rint(this.rng, 0, c - 1);
    while (eye === body) eye = rint(this.rng, 0, c - 1);
    let acc = rint(this.rng, 0, c - 1);
    while (acc === body || acc === eye) acc = rint(this.rng, 0, c - 1);
    return {
      shapeSeed: this.rng() * 1000,
      bumps: rint(this.rng, 3, 7),
      eyeCount: rint(this.rng, 0, 3),
      eyeSize: range(this.rng, 0.18, 0.34),
      eyeSpacing: range(this.rng, -0.6, 0.6),
      pupil: range(this.rng, 0.3, 1),
      mouth: rint(this.rng, 0, 4),
      limbs: rint(this.rng, 0, 4),
      accessory: rint(this.rng, 0, 5),
      bodyColor: body,
      eyeColor: eye,
      accentColor: acc,
      hueJitter: range(this.rng, -1, 1),
    };
  }

  /** 突变：后代在父母基础上小幅改变，演化出多样性 */
  mutate(g: Genome): Genome {
    const r = this.rng;
    const c = this.palette.colors.length;
    const shift = (i: number) => (i + (chance(r, 0.3) ? (chance(r, 0.5) ? 1 : -1) : 0) + c) % c;
    return {
      ...g,
      shapeSeed: r() * 1000,
      bumps: Math.max(3, Math.min(7, g.bumps + (chance(r, 0.3) ? (chance(r, 0.5) ? 1 : -1) : 0))),
      eyeCount: Math.max(0, Math.min(3, g.eyeCount + (chance(r, 0.2) ? (chance(r, 0.5) ? 1 : -1) : 0))),
      eyeSize: Math.max(0.16, Math.min(0.36, g.eyeSize + range(r, -0.04, 0.04))),
      eyeSpacing: Math.max(-0.7, Math.min(0.7, g.eyeSpacing + range(r, -0.15, 0.15))),
      pupil: Math.max(0.2, Math.min(1, g.pupil + range(r, -0.1, 0.1))),
      mouth: chance(r, 0.25) ? rint(r, 0, 4) : g.mouth,
      limbs: Math.max(0, Math.min(4, g.limbs + (chance(r, 0.2) ? (chance(r, 0.5) ? 1 : -1) : 0))),
      accessory: chance(r, 0.2) ? rint(r, 0, 5) : g.accessory,
      bodyColor: shift(g.bodyColor),
      eyeColor: shift(g.eyeColor),
      accentColor: shift(g.accentColor),
      hueJitter: Math.max(-1, Math.min(1, g.hueJitter + range(r, -0.3, 0.3))),
    };
  }

  spawnCell(x: number, y: number, genome?: Genome, energy?: number) {
    if (this.cells.length >= CAP) return;
    const g = genome ?? this.randomGenome();
    const r = range(this.rng, BASE_R * 0.8, BASE_R * 1.3);
    const maxE = 60 + r * 2;
    this.cells.push({
      id: this.nextId++,
      x,
      y,
      vx: range(this.rng, -10, 10),
      vy: range(this.rng, -10, 10),
      r,
      maxEnergy: maxE,
      energy: energy ?? maxE * 0.75,
      generation: 1,
      age: 0,
      genome: g,
      species: g.bodyColor,
      fade: 1,
      bornAt: this.time,
    });
  }

  spawnFood(x: number, y: number) {
    this.foods.push({ x, y, r: 5, pulse: 0, energy: 16 });
    if (this.foods.length > 200) this.foods.shift();
  }

  setPalette(p: Palette) {
    this.palette = p;
    const cN = p.colors.length;
    for (const c of this.cells) {
      c.genome.bodyColor %= cN;
      c.genome.eyeColor %= cN;
      c.genome.accentColor %= cN;
      c.species = c.genome.bodyColor;
    }
  }

  poke(x: number, y: number, strength = 220) {
    for (const c of this.cells) {
      const dx = c.x - x;
      const dy = c.y - y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 160) {
        const f = (strength * (1 - d / 160)) / d;
        c.vx += dx * f * 0.06;
        c.vy += dy * f * 0.06;
      }
    }
  }

  shake() {
    for (const c of this.cells) {
      c.vx += range(this.rng, -120, 120);
      c.vy += range(this.rng, -120, 120);
    }
  }

  reset(seed?: number) {
    this.cells = [];
    this.foods = [];
    this.generation = 1;
    this.rng = mulberry32(seed ?? Math.floor(Math.random() * 1e9));
    this.seedPopulation();
  }

  replaceCells(cells: Cell[]) {
    this.cells = cells.map((c) => ({ ...c, species: c.genome.bodyColor, fade: 1 }));
    let mx = 0;
    for (const c of this.cells) mx = Math.max(mx, c.id);
    this.nextId = mx + 1;
  }

  stats(): EcosystemStats {
    let maxGen = 1;
    let energySum = 0;
    const colorCount: Record<number, number> = {};
    for (const c of this.cells) {
      maxGen = Math.max(maxGen, c.generation);
      energySum += c.energy;
      colorCount[c.species] = (colorCount[c.species] || 0) + 1;
    }
    let dom = -1;
    let domN = 0;
    for (const k in colorCount) {
      if (colorCount[k] > domN) {
        domN = colorCount[k];
        dom = +k;
      }
    }
    return {
      population: this.cells.length,
      maxGeneration: maxGen,
      avgEnergy: this.cells.length ? energySum / this.cells.length : 0,
      dominant: dom,
      caught: this.caught,
    };
  }

  step(dt: number, p: EcosystemParams) {
    this.time += dt;
    const temp = p.temp;
    const cohesion = p.cohesion;

    // 同物种质心（用于聚散）
    const cent: Record<number, { x: number; y: number; n: number }> = {};
    for (const c of this.cells) {
      const s = c.species;
      const o = cent[s] || (cent[s] = { x: 0, y: 0, n: 0 });
      o.x += c.x;
      o.y += c.y;
      o.n++;
    }
    for (const k in cent) {
      cent[k].x /= cent[k].n;
      cent[k].y /= cent[k].n;
    }

    // 移动 + 能量衰减
    for (const c of this.cells) {
      const ang = flowAngle(c.x * 0.004, c.y * 0.004, this.time * 0.06);
      const sp = 16 * temp;
      let dvx = Math.cos(ang) * sp - c.vx;
      let dvy = Math.sin(ang) * sp - c.vy;
      if (cohesion > 0) {
        const ct = cent[c.species];
        if (ct) {
          const tx = ct.x - c.x;
          const ty = ct.y - c.y;
          const d = Math.hypot(tx, ty) || 1;
          dvx += (tx / d) * sp * cohesion * 0.4;
          dvy += (ty / d) * sp * cohesion * 0.4;
        }
      }
      c.vx += dvx * 0.04;
      c.vy += dvy * 0.04;
      c.vx *= 0.99;
      c.vy *= 0.99;
      c.x += c.vx * dt;
      c.y += c.vy * dt;

      const m = c.r;
      if (c.x < m) { c.x = m; c.vx = Math.abs(c.vx); }
      if (c.x > this.width - m) { c.x = this.width - m; c.vx = -Math.abs(c.vx); }
      if (c.y < m) { c.y = m; c.vy = Math.abs(c.vy); }
      if (c.y > this.height - m) { c.y = this.height - m; c.vy = -Math.abs(c.vy); }

      c.energy -= 1.1 * (c.r / BASE_R) * dt;
      c.age += dt;
      if (c.energy <= 0) c.fade -= dt * 1.5;
    }

    // 移除彻底淡出的
    this.cells = this.cells.filter((c) => c.fade > 0.02);

    // 两两互动：融合 / 捕食 / 分离
    const preds = new Map<number, number>();
    for (const [prey, pred] of this.palette.predation) preds.set(prey, pred);
    for (let i = 0; i < this.cells.length; i++) {
      const a = this.cells[i];
      if (a.fade < 1) continue;
      for (let j = i + 1; j < this.cells.length; j++) {
        const b = this.cells[j];
        if (b.fade < 1) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const rr = a.r + b.r;
        if (d >= rr) continue;

        if (a.species === b.species) {
          const comb = Math.sqrt(a.r * a.r + b.r * b.r);
          if (comb <= MAX_R * 1.12) {
            const bigger = a.r >= b.r ? a : b;
            const smaller = bigger === a ? b : a;
            const nr = Math.min(comb, MAX_R);
            const totalE = Math.min(bigger.maxEnergy + smaller.maxEnergy, a.energy + b.energy);
            bigger.x = (a.x * a.r + b.x * b.r) / (a.r + b.r);
            bigger.y = (a.y * a.r + b.y * b.r) / (a.r + b.r);
            bigger.r = nr;
            bigger.maxEnergy = 60 + nr * 2;
            bigger.energy = Math.min(bigger.maxEnergy, totalE);
            bigger.genome = bigger === a ? a.genome : b.genome;
            bigger.species = bigger.genome.bodyColor;
            this.cells.splice(this.cells.indexOf(smaller), 1);
            break;
          } else {
            this.separate(a, b, dx, dy, d, rr);
          }
        } else {
          const prey = preds.get(a.species) === b.species ? a : preds.get(b.species) === a.species ? b : null;
          if (prey) {
            const pred = prey === a ? b : a;
            pred.energy = Math.min(pred.maxEnergy, pred.energy + 22);
            pred.r = Math.min(MAX_R, pred.r + 0.4);
            prey.fade = Math.min(prey.fade, 0.6);
          } else {
            this.separate(a, b, dx, dy, d, rr);
          }
        }
      }
    }

    // 分裂（有丝分裂）
    const toAdd: Cell[] = [];
    for (const c of this.cells) {
      if (c.fade < 1) continue;
      if (
        c.energy > c.maxEnergy * 0.82 &&
        c.r > MIN_R * 1.5 &&
        this.cells.length + toAdd.length < CAP &&
        chance(this.rng, p.breed * dt * 2)
      ) {
        const childEnergy = c.energy * 0.5;
        c.energy = childEnergy;
        c.r = Math.max(MIN_R, c.r * 0.82);
        c.maxEnergy = 60 + c.r * 2;
        const ang = this.rng() * Math.PI * 2;
        const child: Cell = {
          id: this.nextId++,
          x: c.x + Math.cos(ang) * c.r,
          y: c.y + Math.sin(ang) * c.r,
          vx: c.vx + Math.cos(ang) * 30,
          vy: c.vy + Math.sin(ang) * 30,
          r: c.r,
          maxEnergy: c.maxEnergy,
          energy: childEnergy,
          generation: c.generation + 1,
          age: 0,
          genome: this.mutate(c.genome),
          species: 0,
          fade: 1,
          bornAt: this.time,
        };
        child.species = child.genome.bodyColor;
        this.generation = Math.max(this.generation, child.generation);
        toAdd.push(child);
      }
    }
    this.cells.push(...toAdd);

    // 进食
    for (const c of this.cells) {
      for (let k = this.foods.length - 1; k >= 0; k--) {
        const f = this.foods[k];
        if (Math.hypot(f.x - c.x, f.y - c.y) < c.r + f.r) {
          c.energy = Math.min(c.maxEnergy, c.energy + f.energy);
          c.r = Math.min(MAX_R, c.r + 0.15);
          this.foods.splice(k, 1);
        }
      }
    }

    // 自动投喂
    if (this.foods.length < 6 && chance(this.rng, p.feed * dt)) {
      this.spawnFood(range(this.rng, 20, this.width - 20), range(this.rng, 20, this.height - 20));
    }
    for (const f of this.foods) f.pulse += dt;
  }

  private separate(a: Cell, b: Cell, dx: number, dy: number, d: number, rr: number) {
    const push = ((rr - d) / rr) * 0.5;
    const nx = dx / (d || 1);
    const ny = dy / (d || 1);
    a.vx -= nx * push * 8;
    a.vy -= ny * push * 8;
    b.vx += nx * push * 8;
    b.vy += ny * push * 8;
  }
}
