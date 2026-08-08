import { EcosystemParams } from '../engine/types';
import { PALETTES } from '../engine/palettes';
import { useEcosystem } from '../hooks/useEcosystem';

export function ControlPanel({ api }: { api: ReturnType<typeof useEcosystem> }) {
  const sliders: [keyof EcosystemParams, string, number, number, number][] = [
    ['temp', '🌡 温度', 0.2, 2, 0.1],
    ['cohesion', '🧲 聚散', 0, 1, 0.05],
    ['breed', '✂ 繁衍', 0, 1, 0.05],
    ['feed', '🍬 投喂', 0, 1, 0.05],
  ];
  return (
    <div className="panel" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <div style={{ fontWeight: 900, marginBottom: 8 }}>撞色主题</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          {PALETTES.map((p) => (
            <button
              key={p.id}
              className={`swatch ${api.paletteId === p.id ? 'active' : ''}`}
              title={p.name}
              style={{ background: `linear-gradient(135deg, ${p.colors.slice(0, 4).join(',')})` }}
              onClick={() => api.setPaletteId(p.id)}
            />
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sliders.map(([k, label, min, max, step]) => (
          <label key={k} style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 800 }}>
            <span>{label}</span>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={api.params[k]}
              onChange={(e) => api.setParams({ [k]: parseFloat(e.target.value) } as Partial<EcosystemParams>)}
            />
          </label>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn" onClick={api.randomize}>
          🎲 随机
        </button>
        <button className={`btn ${api.daily ? 'active' : ''}`} onClick={api.toggleDaily}>
          {api.daily ? '🌞 今日' : '⚡ 随机'}
        </button>
      </div>
    </div>
  );
}
