export function BatteryBar({ battery }: { battery: number | null }) {
  if (battery === null || battery === undefined) {
    return (
      <div className="battery-wrap">
        <span className="battery-text mono" style={{ color: 'var(--ink-muted)' }}>
          No battery
        </span>
      </div>
    );
  }

  const color =
    battery >= 85
      ? 'var(--sea-green)'
      : battery >= 70
        ? 'var(--marigold)'
        : 'var(--raspberry)';

  return (
    <div className="battery-wrap" aria-label={`Battery ${battery}%`}>
      <div className="battery-track">
        <div
          className="battery-fill"
          style={{ width: `${Math.max(0, Math.min(100, battery))}%`, backgroundColor: color }}
        />
      </div>
      <span className="battery-text mono">{battery}%</span>
    </div>
  );
}
