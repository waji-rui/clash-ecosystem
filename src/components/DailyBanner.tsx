export function DailyBanner({ daily }: { daily: boolean }) {
  return (
    <div className="panel" style={{ padding: '8px 14px', fontSize: 13, fontWeight: 800, display: 'flex', gap: 8, alignItems: 'center' }}>
      {daily ? '🌞 今日生态：每天不同，全球同款开局' : '⚡ 随机模式：每次都是新世界'}
    </div>
  );
}
