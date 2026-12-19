import { LittleCat } from './little-cat';
import { useRef } from 'react';
import Link from './workspace-link';
import { ArrowRight, Clock3, Plus, Target, X } from 'lucide-react';
import { day } from './model';

import type { Attempt } from './catalog';

export function TopicFocus({
  results,
  path,
}: {
  results: Attempt[];
  path: string;
}) {
  const topics = new Map<string, { right: number; total: number }>();
  for (const attempt of results) {
    if (!attempt.finished || attempt.exam.path !== path) continue;
    attempt.questions.forEach((q, i) => {
      if (
        q.unscored ||
        !attempt.answers[i]?.trim() ||
        typeof attempt.grades[i] !== 'boolean' ||
        !q.topic?.trim()
      )
        return;
      const name = q.topic.trim();
      const row = topics.get(name) || { right: 0, total: 0 };
      row.total++;
      if (attempt.grades[i]) row.right++;
      topics.set(name, row);
    });
  }
  const ranked = [...topics]
    .sort(
      ([, a], [, b]) =>
        a.right / a.total - b.right / b.total || b.total - a.total,
    )
    .slice(0, 3);
  const first = ranked[0];
  const review = first && first[1].right < first[1].total;
  return (
    <section className="topic-focus card stack">
      <h2>Where to focus</h2>
      {first ? (
        <>
          <p>
            {review ? 'Review ' : 'Strong work on '}
            <strong>{first[0]}</strong>.{' '}
            {review
              ? 'Start with the questions you missed.'
              : 'Every graded answer was correct.'}
          </p>
          {ranked.map(([name, { right, total }]) => (
            <div key={name}>
              <header>
                <b>{name}</b>
                <small>
                  {right}/{total} correct
                </small>
              </header>
              <progress aria-label={name} max={total} value={right} />
            </div>
          ))}
          <small>
            Lowest accuracy first · Answered, scored questions from this course
          </small>
        </>
      ) : (
        <p>
          Answer a scored question and finish a practice test to see which
          topics need more attention. Skipped questions don’t count.
        </p>
      )}
      <Link
        className="secondary"
        href={!path ? '/certifications' : review ? '/revision' : '/assessments'}
      >
        {!path
          ? 'Choose a course'
          : review
            ? 'Review mistakes'
            : 'Practice now'}{' '}
        <ArrowRight size={15} />
      </Link>
    </section>
  );
}
export function Week({
  activities,
  previous,
  target,
  log,
  busy,
}: {
  previous: number;
  activities: { date: string; minutes: number }[];
  target: number;
  log?: (duration: number) => Promise<boolean>;
  busy: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const today = activities.at(-1)?.minutes || 0;
  const total = activities.reduce((sum, a) => sum + a.minutes, 0);
  const peak = Math.max(target, ...activities.map((a) => a.minutes));
  return (
    <section className="week-panel">
      <header>
        <h2>Study time · Last 7 days</h2>
        {log && (
          <button onClick={() => dialog.current?.showModal()}>
            <Plus size={15} /> Add offline time
          </button>
        )}
      </header>
      <div className="minutes-today">
        <span>
          <strong>
            {Math.floor(total / 60)}h {total % 60}m
          </strong>{' '}
          · All courses
        </span>
        <LittleCat spot="nap" />
      </div>
      <div className="week-bars">
        {activities.map(({ date, minutes }) => {
          const d = new Date(date + 'T12:00:00');
          return (
            <div
              key={date}
              aria-current={date === day() ? 'date' : undefined}
              title={d.toDateString() + ' · ' + minutes + ' minutes'}
            >
              <small>{minutes ? minutes + 'm' : '–'}</small>
              <div>
                <i style={{ height: (100 * minutes) / peak + '%' }} />
              </div>
              {d.toLocaleDateString('en', { weekday: 'short' })}
            </div>
          );
        })}
      </div>
      <p className="week-change">
        {activities.filter((a) => a.minutes > 0).length} of 7 days active ·{' '}
        {total === previous
          ? 'No change'
          : Math.abs(total - previous) +
            ' min ' +
            (total > previous ? 'more' : 'less')}{' '}
        vs. previous 7 days
      </p>
      <footer>
        <Clock3 size={15} />
        {today} / {target} min today
        <Link href="/analytics">
          Analytics <ArrowRight size={14} />
        </Link>
      </footer>
      {log && (
        <dialog ref={dialog} aria-label="Add offline study time">
          <header>
            <h2>Add offline study time</h2>
            <button aria-label="Close" onClick={() => dialog.current?.close()}>
              <X size={18} />
            </button>
          </header>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await log(Number(new FormData(e.currentTarget).get('minutes')))
              )
                dialog.current?.close();
            }}
          >
            <label>
              Offline minutes today (exclude tracked time)
              <input
                required
                name="minutes"
                type="number"
                min={1}
                max={1440}
                key={today}
                placeholder="Enter minutes"
              />
            </label>
            <button className="primary" disabled={busy}>
              Save session
            </button>
          </form>
        </dialog>
      )}
    </section>
  );
}
