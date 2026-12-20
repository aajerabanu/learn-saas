import { LittleCat } from './little-cat';
import { useRef, useState } from 'react';
import Link from './workspace-link';
import {
  ArrowRight,
  Clock3,
  Plus,
  Target,
  X,
  CalendarCheck,
  Timer,
  BarChart3,
} from 'lucide-react';
import { day, type Session } from './model';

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
      <h2>Topic accuracy</h2>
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
                  {Math.round((100 * right) / total)}% · {right}/{total} correct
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
function duration(minutes: number) {
  return minutes >= 60
    ? Math.floor(minutes / 60) + 'h ' + (minutes % 60) + 'm'
    : minutes + 'm';
}

export function Week({
  sessions,
  target,
  log,
  busy,
}: {
  sessions: Session[];
  target: number;
  log?: (duration: number) => Promise<boolean>;
  busy: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [range, setRange] = useState(7);
  const [selected, select] = useState('');
  const totals = new Map<string, number>();
  for (const s of sessions) {
    if (!s.id?.startsWith('sample-'))
      totals.set(s.date, (totals.get(s.date) || 0) + s.minutes);
  }
  const minutesAt = (offset: number) => totals.get(day(offset)) || 0;
  const today = minutesAt(0);
  const activities = Array.from({ length: range }, (_, i) => {
    const offset = i - range + 1;
    const date = day(offset);
    const local = new Date(date + 'T12:00:00');
    return {
      date,
      priorDate: day(offset - range),
      minutes: minutesAt(offset),
      previous: minutesAt(offset - range),
      label: local.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      tick:
        range === 7
          ? local.toLocaleDateString('en', { weekday: 'short' })
          : local.getDate(),
    };
  });
  const active =
    activities.find((a) => a.date === selected) || activities[range - 1];
  const total = activities.reduce((sum, a) => sum + a.minutes, 0);
  const change = total - activities.reduce((sum, a) => sum + a.previous, 0);
  const days = activities.filter((a) => a.minutes > 0).length;
  const met = activities.filter((a) => a.minutes >= target).length;
  const peak =
    Math.ceil(
      Math.max(target, ...activities.flatMap((a) => [a.minutes, a.previous])) /
        30,
    ) * 30;
  const stats = [
    {
      icon: Clock3,
      label: 'Study time',
      value: duration(total),
      detail: change
        ? duration(Math.abs(change)) +
          (change > 0 ? ' more' : ' less') +
          ' than prior ' +
          range +
          ' days'
        : 'Same as prior ' + range + ' days',
    },
    {
      icon: Timer,
      label: 'Daily average',
      value: duration(Math.round(total / range)),
      detail: 'Across all courses',
    },
    {
      icon: CalendarCheck,
      label: 'Active days',
      value: days + ' / ' + range,
      detail: days
        ? Math.round((days / range) * 100) + '% of days studied'
        : 'No study time yet',
    },
    {
      icon: Target,
      label: 'Today',
      value: duration(today),
      detail:
        today >= target
          ? 'Daily goal reached'
          : duration(target - today) + ' left to reach goal',
    },
  ];
  return (
    <div className="reports">
      <div className="report-tools">
        <h2>
          <BarChart3 size={19} /> Learning overview
        </h2>
        <div>
          {log && (
            <button onClick={() => dialog.current?.showModal()}>
              <Plus size={15} />
              Log time
            </button>
          )}
          <select
            aria-label="Reporting period"
            value={range}
            onChange={(e) => {
              setRange(Number(e.target.value));
              select('');
            }}
          >
            {[7, 14, 28].map((n) => (
              <option key={n} value={n}>
                Last {n} days
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="report-stats">
        {stats.map(({ icon: Icon, label, value, detail }) => (
          <article key={label}>
            <span>
              <Icon size={17} />
              {label}
            </span>
            <strong>{value}</strong>
            <small>{detail}</small>
          </article>
        ))}
      </div>
      <div className="report-charts">
        <section className="study-compare">
          <header>
            <h2>Study time</h2>
            <Link href="/analytics">
              Details <ArrowRight size={14} />
            </Link>
          </header>
          <div className="compare-key">
            <span>Last {range} days</span>
            <span>Prior {range} days</span>
          </div>
          <div
            className="compare-bars"
            role="group"
            aria-label="Compare daily study minutes"
          >
            <div className="compare-axis">
              <span>{peak}m</span>
              <span>{peak / 2}m</span>
              <span>0</span>
            </div>
            {activities.map((a, i) => (
              <button
                key={a.date}
                onClick={() => select(a.date)}
                aria-pressed={active === a}
                aria-label={
                  a.label +
                  ', ' +
                  a.minutes +
                  ' minutes, previously ' +
                  a.previous +
                  ' minutes'
                }
              >
                <i style={{ height: (a.minutes / peak) * 100 + '%' }} />
                <i style={{ height: (a.previous / peak) * 100 + '%' }} />
                {i % (range / 7) === 0 && <span>{a.tick}</span>}
              </button>
            ))}
          </div>
          <div className="compare-result" aria-live="polite">
            <b>{active.label}</b> · {duration(active.minutes)} studied ·{' '}
            {duration(active.previous)} on{' '}
            {new Date(active.priorDate + 'T12:00:00').toLocaleDateString('en', {
              month: 'short',
              day: 'numeric',
            })}
          </div>
        </section>
        <section className="goal-chart">
          <header>
            <h2>Goal consistency</h2>
            <LittleCat spot="nap" />
          </header>
          <div
            className="goal-donut"
            style={{
              background:
                'conic-gradient(var(--blue) ' +
                (met / range) * 100 +
                '%,var(--mint) 0 ' +
                (days / range) * 100 +
                '%,var(--track) 0)',
            }}
          >
            <div>
              <strong>{Math.round((met / range) * 100)}%</strong>of days met
              goal
            </div>
          </div>
          {['Goal met', 'Below goal', 'No study'].map((text, i) => (
            <div className="goal-key" key={text}>
              {text}
              <b>{[met, days - met, range - days][i]}</b>
            </div>
          ))}
          <small>Based on your current {target} min daily goal</small>
        </section>
      </div>
      <div className="week-panel" style={{ display: 'contents' }}>
        {log && (
          <dialog ref={dialog} aria-label="Add offline study time">
            <header>
              <h2>Add offline study time</h2>
              <button
                aria-label="Close"
                onClick={() => dialog.current?.close()}
              >
                <X size={18} />
              </button>
            </header>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await log(
                    Number(new FormData(e.currentTarget).get('minutes')),
                  )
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
      </div>
    </div>
  );
}
