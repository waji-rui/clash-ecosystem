import { EcosystemStats } from '../engine/types';
import { getPalette } from '../engine/palettes';

export function StatsBar({ stats, paletteId }: { stats: EcosystemStats; paletteId: string }) {
  const pal = getPalette(paletteId);
  const dom = stats.dominant >= 0 ? pal.colors[stats.dominant] : null;
  return (
    <div className="overlay top">
      <div className="panel" style={{ padding: '8px 12px', display: 'flex', gap: 12, alignItems: 'center', fontSize: 13, fontWeight: 800 }}>
        <span>🫧 {stats.population}</span>
        <span>🧬 第{stats.maxGeneration}代</span>
        {dom && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            主色
            <i style={{ width: 14, height: 14, borderRadius: 4, background: dom, border: '2px solid var(--ink)', display: 'inline-block' }} />
          </span>
        )}
        <span>⚡ {Math.round(stats.avgEnergy)}</span>
      </div>
      <div className="panel" style={{ padding: '8px 12px', fontSize: 13, fontWeight: 800 }}>
        🫴 收养 {stats.caught}
      </div>
    </div>
  );
}
