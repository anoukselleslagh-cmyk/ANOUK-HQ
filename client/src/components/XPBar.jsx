export default function XPBar({ user }) {
  if (!user) return null;

  const xpInLevel = user.xp % 100;
  const pct = xpInLevel;

  return (
    <div className="xp-bar-wrapper">
      <div className="xp-level-badge">Lvl {user.level}</div>
      <div className="xp-bar-track">
        <div className="xp-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="xp-label">{user.xp} XP total &bull; {xpInLevel}/100</div>
      <div className="streak-badge">
        🔥 {user.streak} day{user.streak !== 1 ? 's' : ''}
      </div>
    </div>
  );
}
