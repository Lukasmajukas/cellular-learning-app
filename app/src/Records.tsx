import { c, mono, RADIUS } from './theme';
import { Icon } from './Icon';
import { Card } from './ui';
import type { Badge } from './badges';

// "Badges and bests" (T54): your longest streak, your best day of XP, and one badge for every finished unit and for the
// final exam. Kept small and quiet on purpose (no animation, no sound): it is a place to look, not a prize screen.
// A badge says its state in words ("Earned" / "Not yet") and in its icon, so colour is never the only clue.
export function Records({ bestStreak, bestDayXp, badges }: { bestStreak: number; bestDayXp: number; badges: Badge[] }) {
  const earned = badges.filter(b => b.earned).length;
  return (
    <Card title="Badges and bests" data-testid="records" style={{ marginTop: 24 }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
        <Best n={bestStreak} unit={bestStreak === 1 ? 'day' : 'days'} label="Longest streak" testId="best-streak" />
        <Best n={bestDayXp} unit="XP" label="Best day" testId="best-xp" />
      </div>
      {badges.length > 0 && <>
        <div data-testid="badge-count" style={{ fontSize: 14, color: c.textMuted, marginBottom: 8 }}><span style={mono}>{earned}</span> of <span style={mono}>{badges.length}</span> badges earned</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
          {badges.map(b => <BadgeTile key={b.id} badge={b} />)}
        </div>
      </>}
    </Card>
  );
}

function Best({ n, unit, label, testId }: { n: number; unit: string; label: string; testId: string }) {
  return (
    <div data-testid={testId} style={{ flex: 1, minWidth: 0 }}>
      <div style={{ ...mono, fontSize: 23, fontWeight: 700, color: n ? c.text : c.textMuted }}>{n} <span style={{ fontSize: 14, fontWeight: 500, color: c.textMuted }}>{unit}</span></div>
      <div style={{ fontSize: 14, color: c.textMuted }}>{label}</div>
    </div>
  );
}

function BadgeTile({ badge: b }: { badge: Badge }) {
  const exam = b.kind === 'exam', tone = exam ? 'streak' : 'onAir';
  return (
    <div data-testid={b.id} data-earned={b.earned} aria-label={`${b.label}: ${b.earned ? 'earned' : 'not yet'}. ${b.name}`}
      style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, ...(exam ? { gridColumn: '1 / -1' } : {}), padding: '10px 12px', boxSizing: 'border-box', borderRadius: RADIUS.tile,
        background: b.earned ? c[exam ? 'streakBg' : 'onAirBg'] : 'transparent', border: `1.5px ${b.earned ? 'solid' : 'dashed'} ${b.earned ? c[tone] : c.locked}` }}>
      <Icon name={b.earned ? (exam ? 'star' : 'check') : 'lock'} size={22} solid={b.earned && exam} style={{ color: b.earned ? c[tone] : c.lockedIcon }} />
      <span style={{ minWidth: 0, lineHeight: 1.25 }}>
        <span style={{ display: 'block', fontSize: 15, fontWeight: 700, color: b.earned ? c.text : c.textMuted }}>{b.label}</span>
        <span style={{ display: 'block', fontSize: 13, color: b.earned ? c[tone] : c.textMuted }}>{b.earned ? 'Earned' : 'Not yet'}</span>
      </span>
    </div>
  );
}
