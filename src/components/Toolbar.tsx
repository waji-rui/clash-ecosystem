import { Tool, useEcosystem } from '../hooks/useEcosystem';

export function Toolbar({ api }: { api: ReturnType<typeof useEcosystem> }) {
  const tools: [Tool, string, string][] = [
    ['drop', '滴一滴', '💧'],
    ['feed', '喂食', '🍬'],
    ['poke', '戳', '👉'],
    ['catch', '收养', '🫴'],
  ];
  return (
    <div className="overlay bottom">
      <div className="panel" style={{ padding: 8, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {tools.map(([t, label, icon]) => (
          <button key={t} className={`btn ${api.tool === t ? 'active' : ''}`} onClick={() => api.setTool(t)}>
            {icon} {label}
          </button>
        ))}
        <button className="btn" onClick={api.shake} title="摇一摇">
          🌪 摇
        </button>
        <button className="btn" onClick={api.togglePause}>
          {api.paused ? '▶ 继续' : '⏸ 暂停'}
        </button>
        <button className="btn" onClick={api.reset}>
          🔄 重置
        </button>
        <button className="btn primary" onClick={api.snapshot}>
          📸 存图
        </button>
      </div>
    </div>
  );
}
