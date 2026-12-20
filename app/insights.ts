import { enrollmentDates } from './enrollment';
import { day, type Profile, type StudyPlan } from './model';
import { lines, type Store } from './catalog';
export const base = 'certifications/clf-c02';
export const lessonPath = (n: string | number) => '/learning/clf-c02/day/' + n;
export const percent = (n: number, total: number) =>
  total ? Math.round((100 * n) / total) : 0;
export const mean = (values: number[]) =>
  values.length
    ? Math.round(values.reduce((a, b) => a + b, 0) / values.length)
    : 0;
export function insights(store: Store, p: Profile) {
  const saved: StudyPlan = p.plan || {
    dates: {},
    checklists: {},
    targets: {},
    achievements: {},
    records: {},
    reviews: {},
    history: [],
    paused: false,
  };
  const live = (kind: string) =>
    store.entries.filter((e) => e.kind === kind && e.status === 'published');
  const cert = live('certifications').find((e) => e.id.endsWith(':clf:path'));
  const path = cert?.id || '';
  const start = p.starts[path];
  const standard = start && !saved.history.length;
  const plan = standard ? { ...saved, dates: enrollmentDates(start) } : saved;
  const scoped = (k: string) =>
    live(k)
      .filter((e) => path && e.data.path === path)
      .sort((a, b) => Number(a.data.day) - Number(b.data.day));
  const lessons = scoped('lessons');
  const steps = scoped('roadmaps');
  // Unenrollment retains history, but preview pages have no active progress.
  const done = (n: string) =>
    !!start &&
    !!steps.find((e) => e.data.day === n && p.finishedSteps?.includes(e.id));
  const complete = lessons.filter((e) => done(e.data.day)).length;
  const remaining = lessons.filter((e) => !done(e.data.day));
  const attempts = store.attempts
    .filter(
      (a) =>
        a.owner === store.user &&
        a.exam.path === path &&
        a.finished &&
        a.score !== null,
    )
    .sort((a, b) => b.finished - a.finished);
  const mocks = attempts.filter(
    (a, index) =>
      a.kind === 'mock-exams' &&
      a.questions.length === 65 &&
      attempts.findIndex((other) => other.exam.id === a.exam.id) === index,
  );
  const checks = attempts.filter((a) => a.kind === 'assessments');
  const answers = attempts.flatMap((a) =>
    a.questions.flatMap((q, i) =>
      q.unscored
        ? []
        : [{ q, correct: a.grades[i], id: a.id + '-' + i, date: a.finished }],
    ),
  );
  const mastery = (key: string, v: string) => {
    const hits = answers.filter(({ q }) => q[key] === v);
    return hits.length
      ? percent(hits.filter((h) => h.correct).length, hits.length)
      : null;
  };
  const domains = scoped('domains')
    .map((e) => ({
      domain: e.data.domain,
      title: e.data.title,
      version: e.data.version,
      verified: e.data.verified,
      weight: e.data.weight,
      score: mastery('domain', e.data.domain),
    }))
    .sort((a, b) => Number(a.domain) - Number(b.domain));
  const objectives = scoped('objectives')
    .map((e) => {
      const linked = lessons.filter((l) =>
        l.data.objective?.split(',').includes(e.data.objective),
      );
      return {
        data: e.data,
        linked,
        score: mastery('objective', e.data.objective),
        coverage: percent(
          linked.filter((l) => done(l.data.day)).length,
          linked.length,
        ),
      };
    })
    .sort((a, b) => a.data.objective.localeCompare(b.data.objective));
  const coverage = mean(objectives.map((o) => o.coverage));
  const labs = scoped('labs');
  const finishedLabs = labs.filter((l) => {
    const progress = store.entries.find(
      (e) => e.kind === 'progress' && e.data.ref === l.id,
    );
    return (
      progress &&
      lines(l.data.steps).every((t) => progress.data['task:' + t] === 'Done')
    );
  }).length;
  const deck = lessons.flatMap((e) =>
    lines(e.data.deck).map((line, i) => {
      const [front, back] = line.split('=');
      return { front, back, id: e.id + '-' + i, n: e.data.day };
    }),
  );
  const mistakes = answers
    .filter(
      (a, index) =>
        !a.correct &&
        answers.findIndex((other) => other.q.title === a.q.title) === index,
    )
    .map((a) => ({
      front: a.q.title,
      back: a.q.answer + ' · ' + a.q.explanation,
      id: a.id,
      n: a.q.day,
    }));
  const queue = [...mistakes, ...deck.filter((c) => done(c.n))];
  const due = queue.filter(
    (c) =>
      !plan.reviews[c.id] ||
      (plan.reviews[c.id].level < 5 && plan.reviews[c.id].date <= day()),
  );
  const factors: [string, number, number][] = [
    ['Syllabus coverage', coverage, 25],
    ['Assessments', mean(checks.map((a) => Number(a.score))), 20],
    ['Recent mocks', mean(mocks.slice(0, 2).map((a) => Number(a.score))), 35],
    ['Labs', percent(finishedLabs, labs.length), 10],
    [
      'Revision',
      percent(
        queue.filter((c) => plan.reviews[c.id]?.level >= 5).length,
        queue.length,
      ),
      10,
    ],
  ];
  const readiness = Math.round(
    factors.reduce((sum, [, score, w]) => sum + score * w, 0) / 100,
  );
  const threshold = Number(cert?.data.threshold || 85);
  const weak = domains
    .filter((d) => d.score === null || d.score < Number(cert?.data.floor || 70))
    .sort(
      (a, b) =>
        +b.weight * (100 - (b.score || 0)) - +a.weight * (100 - (a.score || 0)),
    );
  const ready =
    objectives.length === 19 &&
    objectives.every((o) => o.coverage === 100) &&
    domains.length === 4 &&
    !weak.length &&
    mocks.length >= 2 &&
    mocks
      .slice(0, 2)
      .every(
        (a) =>
          Number(a.score) >= threshold &&
          Date.now() - a.finished < 30 * 86400000,
      );
  const target = plan.targets['1'];
  const urgent = target && target <= day(14);
  const priority = (n: string) =>
    urgent && n ? weak.findIndex((d) => d.domain === n[0]) + 1 : 0;
  const ordered = [...remaining].sort(
    (a, b) =>
      (priority(a.data.objective) || 99) - (priority(b.data.objective) || 99),
  );
  function propose(minutes: number, accelerate = false) {
    const dates: Record<string, string> = {};
    ordered.forEach((e, i) => {
      dates[e.data.day] = day(
        Math.floor((i * (accelerate ? 90 : 120)) / minutes),
      );
    });
    return dates;
  }
  const today = day();
  const scheduled =
    standard && remaining.find((e) => plan.dates[e.data.day] === today);
  const next =
    scheduled ||
    [...remaining].sort((a, b) =>
      (plan.dates[a.data.day] || '').localeCompare(
        plan.dates[b.data.day] || '',
      ),
    )[0];
  return {
    plan,
    live,
    cert,
    path,
    lessons,
    steps,
    complete,
    done,
    remaining,
    attempts,
    mocks,
    checks,
    domains,
    objectives,
    coverage,
    finishedLabs,
    labs,
    deck,
    mistakes,
    due,
    queue,
    factors,
    readiness,
    threshold,
    weak,
    ready,
    target,
    urgent,
    propose,
    next,
  };
}
