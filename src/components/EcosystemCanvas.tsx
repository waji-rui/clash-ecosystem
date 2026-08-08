import { useEcosystem } from '../hooks/useEcosystem';

export function EcosystemCanvas({ api }: { api: ReturnType<typeof useEcosystem> }) {
  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    const { x, y } = api.toLocal(e);
    api.interact('down', x, y);
  };
  const onMove = (e: React.PointerEvent) => {
    const { x, y } = api.toLocal(e);
    api.interact('move', x, y);
  };
  const onUp = (e: React.PointerEvent) => {
    const { x, y } = api.toLocal(e);
    api.interact('up', x, y);
  };
  return (
    <div className="canvas-wrap" ref={api.containerRef}>
      <canvas
        ref={api.canvasRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        onPointerCancel={onUp}
      />
    </div>
  );
}
