import { CollectionItem, useEcosystem } from '../hooks/useEcosystem';

export function CollectionDrawer({
  open,
  onClose,
  collection,
  onRelease,
  onRemove,
}: {
  open: boolean;
  onClose: () => void;
  collection: CollectionItem[];
  onRelease: (i: CollectionItem) => void;
  onRemove: (id: number) => void;
}) {
  if (!open) return null;
  return (
    <div className="drawer">
      <div className="scrim" onClick={onClose} />
      <div className="sheet">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontWeight: 900 }}>🫴 收养册 ({collection.length})</h2>
          <button className="btn" onClick={onClose}>
            ✕
          </button>
        </div>
        {collection.length === 0 && (
          <p style={{ opacity: 0.7 }}>选「收养」工具，点击画布里喜欢的小生命，就能把它抓进册子永久收藏。</p>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {collection.map((it) => (
            <div key={it.id} className="panel" style={{ padding: 6 }}>
              <img src={it.dataUrl} alt="" style={{ width: '100%', display: 'block', borderRadius: 10 }} />
              <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                <button className="btn" style={{ flex: 1, padding: '6px', fontSize: 12 }} onClick={() => onRelease(it)}>
                  放生
                </button>
                <button className="btn" style={{ padding: '6px', fontSize: 12 }} onClick={() => onRemove(it.id)}>
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
