import greeting from '../config/greeting';

/** Local midnight (00:00) at the start of the New Year, e.g. Jan 1 2027 00:00 in her timezone. */
export function getNewYearTarget(year = greeting.newYear) {
  return new Date(year, 0, 1, 0, 0, 0, 0);
}

/** Time-of-day greeting. */
export function getTimeGreeting(now = new Date()) {
  const hour = now.getHours();
  const g = greeting.timeGreetings;
  if (hour >= 5 && hour < 12) return g.morning;
  if (hour >= 12 && hour < 17) return g.afternoon;
  if (hour >= 17 && hour < 21) return g.evening;
  return g.night;
}

/** 3h 12m · 45m 10s · 9s */
export function formatCountdown(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}

/**
 * Where are we relative to New Year midnight (her local time)?
 *  - early:     more than 24h before  → "A little early, but…"
 *  - countdown: within the last 24h   → "2027 in 3h 12m"
 *  - after:     2027 has begun        → "Good morning!" / "Good evening!" / "Still awake?"
 */
export function getNewYearPhase(now = new Date()) {
  const target = getNewYearTarget();
  const remaining = target.getTime() - now.getTime();
  if (remaining <= 0) {
    return { phase: 'after', label: getTimeGreeting(now), remainingMs: 0 };
  }
  if (remaining <= 24 * 60 * 60 * 1000) {
    return {
      phase: 'countdown',
      label: `${greeting.newYear} in ${formatCountdown(remaining)}`,
      remainingMs: remaining,
    };
  }
  return { phase: 'early', label: greeting.timeGreetings.early, remainingMs: remaining };
}
