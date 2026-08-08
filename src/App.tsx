import { useState } from 'react';
import { useEcosystem } from './hooks/useEcosystem';
import { EcosystemCanvas } from './components/EcosystemCanvas';
import { StatsBar } from './components/StatsBar';
import { Toolbar } from './components/Toolbar';
import { ControlPanel } from './components/ControlPanel';
import { CollectionDrawer } from './components/CollectionDrawer';
import { DailyBanner } from './components/DailyBanner';

export default function App() {
  const api = useEcosystem();
  const [drawer, setDrawer] = useState(false);

  return (
    <div className="app">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div
          className="logo"
          style={{
            fontWeight: 900,
            fontSize: 24,
            letterSpacing: '-1px',
            border: '3px solid var(--ink)',
            background: 'var(--surface)',
            padding: '8px 16px',
            borderRadius: 14,
            boxShadow: '6px 6px 0 var(--ink)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 0 3px var(--ink)' }} />
          CLASH 生态瓶
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={api.toggleTheme}>
            {api.theme === 'light' ? '🌙' : '☀️'}
          </button>
          <button className="btn" onClick={() => setDrawer(true)}>
            🫴 收养册
          </button>
        </div>
      </header>

      <DailyBanner daily={api.daily} />

      <div className="stage">
        <div style={{ position: 'relative' }}>
          <EcosystemCanvas api={api} />
          <StatsBar stats={api.stats} paletteId={api.paletteId} />
          <Toolbar api={api} />
        </div>
        <ControlPanel api={api} />
      </div>

      <CollectionDrawer
        open={drawer}
        onClose={() => setDrawer(false)}
        collection={api.collection}
        onRelease={api.releaseCaught}
        onRemove={api.removeCaught}
      />
    </div>
  );
}
