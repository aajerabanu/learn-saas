import type { Profile } from './model';

export const milestones = [
  [3, 'First paws'],
  [7, 'Weekly whiskers'],
  [14, 'Curious climber'],
  [30, 'Study star'],
  [60, 'Cloud explorer'],
  [100, 'Century cat'],
  [180, 'Trailblazer'],
  [365, 'Year of learning'],
] as const;

export function rewards(
  profile: Pick<Profile, 'sessions' | 'readingDays'>,
  today: string,
  path?: string,
) {
  const dates = new Set(
    profile.sessions
      .filter(
        (s) =>
          s.minutes > 0 &&
          !s.id?.startsWith('sample-') &&
          (!path || s.path === path),
      )
      .map((s) => s.date),
  );
  for (const [date, paths] of Object.entries(profile.readingDays || {})) {
    if (paths.length && (!path || paths.includes(path))) dates.add(date);
  }
  // Interpret local date labels as calendar ordinals, independent of daylight saving.
  const ordinal = (date: string) => Date.parse(date + 'T00:00:00Z') / 86400000;
  const earned = new Map<number, string>();
  let previous = -Infinity,
    run = 0,
    best = 0;
  for (const date of [...dates].sort()) {
    const n = ordinal(date);
    if (!Number.isFinite(n) || date > today) continue;
    run = previous + 1 === n ? run + 1 : 1;
    previous = n;
    if (run > best) {
      best = run;
      if (milestones.some(([days]) => days === run)) earned.set(run, date);
    }
  }
  const current = previous >= ordinal(today) - 1 ? run : 0;
  return {
    current,
    best,
    earned,
    studied: dates.has(today),
    next: milestones.find(([n]) => n > best),
  };
}
