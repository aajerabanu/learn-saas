import type { Session } from './model';

export const idleMs = 180000;
export const autoId = (date: string, path: string) =>
  'auto:' + date + ':' + path;

// A resumed tab may wake hours later. Never infer reading during a stalled timer.
export function activeDelta(previous: number, now: number, lastInput: number) {
  if (now - previous > 5000) return 0;
  return Math.max(0, Math.min(now, lastInput + idleMs) - previous);
}

// Cumulative minutes make retries idempotent and preserve manual entries.
export function mergeTime(sessions: Session[], incoming: Session[]) {
  const rows = new Map(
    incoming
      .filter((s) => s.id === autoId(s.date, s.path))
      .map((s) => [s.id, s]),
  );
  const merged = sessions.map((s) => {
    const next = rows.get(s.id);
    rows.delete(s.id);
    return next && next.minutes > s.minutes ? next : s;
  });
  return merged.concat([...rows.values()]);
}

// Default new workspace routes to tracked, even without an enrollment.
const publicRoutes = new Set([
  'welcome', 'login', 'register', 'forgot-password', 'reset-password',
]);

export function tracksStudy(page: string) {
  return !!page && !publicRoutes.has(page);
}
