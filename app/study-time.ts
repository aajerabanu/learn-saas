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

const studyPages = new Set([
  'dashboard',
  'daily',
  'labs',
  'projects',
  'assessments',
  'mock-exams',
  'revision',
  'notes',
  'ai-assistant',
  'knowledge-base',
  'learning-hub',
  'resources',
  'certifications/clf-c02/syllabus',
]);
export function tracksStudy(page: string) {
  return studyPages.has(page) || page.startsWith('learning/');
}
