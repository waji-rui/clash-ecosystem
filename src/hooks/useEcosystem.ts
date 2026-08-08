import { useCallback, useEffect, useRef, useState } from 'react';
import { Ecosystem } from '../engine/Ecosystem';
import { Renderer } from '../render/Renderer';
import { drawCreature } from '../render/creatures';
import { Cell, EcosystemParams, EcosystemStats, Genome, Palette } from '../engine/types';
import { PALETTES, getPalette } from '../engine/palettes';
import { useLocalStore } from './useLocalStore';
import { downloadDataUrl } from '../lib/download';

export type Tool = 'drop' | 'feed' | 'poke' | 'catch';

export interface CollectionItem {
  id: number;
  genome: Genome;
  r: number;
  paletteId: string;
  dataUrl: string;
  caughtAt: number;
}

const DEFAULT_PARAMS: EcosystemParams = { temp: 1, cohesion: 0.3, breed: 0.5, feed: 0.5 };

function dailyString() {
  return new Date().toISOString().slice(0, 10);
}
function dailySeed() {
  let h = 2166136261 >>> 0;
  const s = dailyString();
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface TankSave {
  paletteId: string;
  cells: Cell[];
  savedAt: number;
}
function loadTank(): TankSave | null {
  try {
    const s = localStorage.getItem('clash_tank');
    return s ? (JSON.parse(s) as TankSave) : null;
  } catch {
    return null;
  }
}
function saveTank(eco: Ecosystem) {
  try {
    const data: TankSave = {
      paletteId: eco.palette.id,
      cells: eco.cells.map((c) => ({ ...c })),
      savedAt: Date.now(),
    };
    localStorage.setItem('clash_tank', JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

function makeThumb(cell: Cell, pal: Palette): CollectionItem {
  const S = 150;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const c = cv.getContext('2d')!;
  c.clearRect(0, 0, S, S);
  const fake: Cell = { ...cell, x: S / 2, y: S / 2, r: Math.min(cell.r, 48), vx: 0, vy: 0 };
  drawCreature(c, fake, pal, null, 0);
  return {
    id: Date.now() + Math.floor(Math.random() * 1000),
    genome: cell.genome,
    r: cell.r,
    paletteId: pal.id,
    dataUrl: cv.toDataURL('image/png'),
    caughtAt: Date.now(),
  };
}

export function useEcosystem() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ecoRef = useRef<Ecosystem | null>(null);
  const rendRef = useRef<Renderer | null>(null);
  const rafRef = useRef<number>(0);
  const paramsRef = useRef<EcosystemParams>(DEFAULT_PARAMS);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const toolRef = useRef<Tool>('drop');
  const draggingRef = useRef(false);
  const lastSpawnRef = useRef(0);
  const sizeRef = useRef({ w: 0, h: 0 });

  const [tool, setToolState] = useState<Tool>('drop');
  const [params, setParamsState] = useState<EcosystemParams>(DEFAULT_PARAMS);
  const [paletteId, setPaletteIdState] = useState<string>(PALETTES[0].id);
  const [paused, setPaused] = useState(false);
  const [daily, setDaily] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [stats, setStats] = useState<EcosystemStats>({ population: 0, maxGeneration: 1, avgEnergy: 0, dominant: -1, caught: 0 });
  const [collection, setCollection] = useLocalStore<CollectionItem[]>('clash_collection', []);

  // 初始化引擎 + 渲染循环
  useEffect(() => {
    const canvas = canvasRef.current!;
    const container = containerRef.current!;
    const ctx = canvas.getContext('2d')!;
    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width;
    const h = rect.height;
    sizeRef.current = { w, h };
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const pal = getPalette(paletteId);
    const saved = loadTank();
    let eco: Ecosystem;
    if (saved && saved.cells && saved.cells.length) {
      eco = new Ecosystem({ width: w, height: h, palette: getPalette(saved.paletteId) || pal, seed: 1, daily: false });
      eco.replaceCells(saved.cells);
      setPaletteIdState(saved.paletteId);
    } else {
      eco = new Ecosystem({ width: w, height: h, palette: pal, seed: daily ? dailySeed() : Math.floor(Math.random() * 1e9), daily });
    }
    ecoRef.current = eco;
    const rend = new Renderer(ctx, eco);
    rend.pointer = pointerRef.current;
    rendRef.current = rend;

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!paused) {
        eco.step(dt, paramsRef.current);
        rend.draw(dt);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    const onResize = () => {
      const r = container.getBoundingClientRect();
      const d = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w: r.width, h: r.height };
      canvas.width = r.width * d;
      canvas.height = r.height * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      eco.setSize(r.width, r.height);
    };
    window.addEventListener('resize', onResize);

    const statTimer = setInterval(() => {
      if (ecoRef.current) setStats(ecoRef.current.stats());
    }, 500);
    const saveTimer = setInterval(() => {
      if (ecoRef.current) saveTank(ecoRef.current);
    }, 3000);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
      clearInterval(statTimer);
      clearInterval(saveTimer);
    };
    // 仅挂载一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 主题
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toLocal = useCallback((e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }, []);

  const catchAt = useCallback(
    (x: number, y: number) => {
      const eco = ecoRef.current;
      if (!eco) return;
      let best: Cell | null = null;
      let bd = 1e9;
      for (const c of eco.cells) {
        const d = Math.hypot(c.x - x, c.y - y);
        if (d < bd) {
          bd = d;
          best = c;
        }
      }
      if (best && bd < best.r + 30) {
        const item = makeThumb(best, eco.palette);
        setCollection((prev) => [item, ...prev].slice(0, 80));
        eco.cells = eco.cells.filter((c) => c.id !== best!.id);
        eco.caught++;
      }
    },
    [setCollection],
  );

  const interact = useCallback(
    (type: 'down' | 'move' | 'up', x: number, y: number) => {
      const eco = ecoRef.current;
      if (!eco) return;
      pointerRef.current.x = x;
      pointerRef.current.y = y;
      pointerRef.current.active = type !== 'up';

      if (type === 'down') {
        if (toolRef.current === 'drop') {
          eco.spawnCell(x, y, undefined, 60);
          draggingRef.current = true;
          lastSpawnRef.current = performance.now();
        } else if (toolRef.current === 'feed') {
          eco.spawnFood(x, y);
        } else if (toolRef.current === 'poke') {
          eco.poke(x, y, 260);
        } else if (toolRef.current === 'catch') {
          catchAt(x, y);
        }
      } else if (type === 'move') {
        if (draggingRef.current && toolRef.current === 'drop') {
          const now = performance.now();
          if (now - lastSpawnRef.current > 50) {
            eco.spawnCell(x, y, undefined, 45);
            lastSpawnRef.current = now;
          }
        }
      } else {
        draggingRef.current = false;
        pointerRef.current.active = false;
      }
    },
    [catchAt],
  );

  const setTool = useCallback((t: Tool) => {
    toolRef.current = t;
    setToolState(t);
  }, []);
  const setParams = useCallback((p: Partial<EcosystemParams>) => {
    paramsRef.current = { ...paramsRef.current, ...p };
    setParamsState(paramsRef.current);
  }, []);
  const setPaletteId = useCallback((id: string) => {
    setPaletteIdState(id);
    ecoRef.current?.setPalette(getPalette(id));
  }, []);
  const togglePause = useCallback(() => setPaused((p) => !p), []);
  const reset = useCallback(() => {
    ecoRef.current?.reset(Math.floor(Math.random() * 1e9));
    setDaily(false);
  }, []);
  const randomize = useCallback(() => {
    const eco = ecoRef.current;
    if (!eco) return;
    const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    eco.setPalette(pal);
    setPaletteIdState(pal.id);
    eco.reset(Math.floor(Math.random() * 1e9));
    setDaily(false);
  }, []);
  const loadDaily = useCallback(() => {
    const eco = ecoRef.current;
    if (!eco) return;
    const pal = PALETTES[dailySeed() % PALETTES.length];
    eco.setPalette(pal);
    setPaletteIdState(pal.id);
    eco.reset(dailySeed());
    setDaily(true);
  }, []);
  const toggleDaily = useCallback(() => {
    if (daily) randomize();
    else loadDaily();
  }, [daily, randomize, loadDaily]);
  const toggleTheme = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), []);
  const shake = useCallback(() => ecoRef.current?.shake(), []);
  const snapshot = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    downloadDataUrl(c.toDataURL('image/png'), `clash-${Date.now()}.png`);
  }, []);
  const releaseCaught = useCallback(
    (item: CollectionItem) => {
      const eco = ecoRef.current;
      if (!eco) return;
      eco.spawnCell(sizeRef.current.w / 2 + (Math.random() * 40 - 20), sizeRef.current.h / 2, item.genome, 60);
      setCollection((prev) => prev.filter((i) => i.id !== item.id));
    },
    [setCollection],
  );
  const removeCaught = useCallback(
    (id: number) => {
      setCollection((prev) => prev.filter((i) => i.id !== id));
    },
    [setCollection],
  );

  return {
    canvasRef,
    containerRef,
    interact,
    toLocal,
    tool,
    setTool,
    params,
    setParams,
    paletteId,
    setPaletteId,
    paused,
    togglePause,
    reset,
    randomize,
    loadDaily,
    daily,
    toggleDaily,
    theme,
    toggleTheme,
    shake,
    snapshot,
    stats,
    collection,
    catchAt,
    releaseCaught,
    removeCaught,
  };
}
