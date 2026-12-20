import { CatCalendar } from './cat-calendar';
import { useEffect, type ReactNode } from 'react';
import Link from './workspace-link';
import {
  CalendarDays,
  BookOpen,
  ChartNoAxesCombined,
  ArrowRight,
  Flame,
  Award,
} from 'lucide-react';
import { DailyWisdom } from './daily-wisdom';
import type { Profile } from './model';
import type { Store } from './catalog';
import { insights } from './insights';
import './home.css';

export function Home({
  pending,
  profile,
  store,
  date,
  day,
  streak,
  badges,
  course,
  topic,
  count,
  total,
  percent,
  paused,
  resume,
  action,
  week,
  focus,
  companion,
  games,
  updates,
}: {
  pending: boolean;
  profile: Profile;
  store: Store | null;
  date: string;
  day: number;
  streak: number;
  badges: number;
  course: string;
  topic: string;
  count: number;
  total: number;
  percent: number;
  paused: boolean;
  resume: string;
  action: string;
  week: ReactNode;
  focus: ReactNode;
  companion: ReactNode;
  games: ReactNode;
  updates: ReactNode;
}) {
  useEffect(() => {
    if (store && location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [!!store]);
  const info = store ? insights(store, profile) : null;
  const guided = info?.cert && info.path === profile.path;
  const attempts =
    store?.attempts.filter(
      (a) =>
        a.owner === store.user &&
        a.finished &&
        a.score !== null &&
        a.exam.path === profile.path,
    ) || [];
  const recent = [...attempts]
    .sort((a, b) => b.finished - a.finished)
    .slice(0, 6)
    .reverse();
  const avg = attempts.length
    ? Math.round(
        attempts.reduce((sum, a) => sum + Number(a.score), 0) / attempts.length,
      )
    : null;
  const metrics = guided
    ? [
        [
          'Labs completed',
          info.finishedLabs + ' / ' + info.labs.length,
          '/labs',
        ],
        ['Reviews due', info.due.length, '/revision'],
        ['Average score', avg === null ? '—' : avg + '%', '/analytics'],
      ]
    : [
        ['Steps completed', count + ' / ' + total, '/roadmap'],
        ['Open goals', profile.goals.filter((g) => !g.done).length, '/goals'],
        ['Tests taken', attempts.length, '/analytics'],
      ];
  return (
    <div className="studio" id="today">
      <header className="home-title">
        <div>
          <Link href="/calendar">
            <CalendarDays size={15} />
            {date}
          </Link>
          <h1>
            Merry Christmas{profile.name ? ', ' + profile.name.split(' ')[0] : ''}
          </h1>
        </div>
        {!pending && <Link href="/notifications" className="rewards-link">
          <Flame size={18} />
          {streak}-day streak <span />
          <Award size={18} />
          {badges} {badges === 1 ? 'badge' : 'badges'}
        </Link>}
      </header>
      <div className="home-grid study-columns">
        <div className="daily-column">
          <DailyWisdom key={day} day={day} />
        </div>
        <CatCalendar
          today={day}
          user={profile.name}
          dates={guided && !info?.plan.paused ? info?.plan.dates : undefined}
        />
      </div>
      {pending ? (
        <div className="workspace-sync" role="status">
          <ChartNoAxesCombined size={18} /> Updating your study progress…
        </div>
      ) : <>
      {week}
      <section className="study-brief">
        <BookOpen size={23} aria-hidden />
        <div>
          <h2>{course || 'Ready for your first course?'}</h2>
          <p>
            {paused
              ? 'Plan paused'
              : course
                ? topic
                : 'Choose a certification to start your learning journey.'}
          </p>
        </div>
        {course && total > 0 && (
          <Link href="/roadmap" className="brief-progress">
            {count} of {total} {guided ? 'days' : 'steps'} · {percent}%
            <progress aria-label="Course progress" value={percent} max={100} />
          </Link>
        )}
        <Link className="brief-action" href={resume}>
          {action} <ArrowRight size={16} />
        </Link>
      </section>
      {course && (
        <div className="home-grid study-columns">
          <section className="progress-panel">
            <header>
              <h2>
                <ChartNoAxesCombined size={19} /> Course insights
              </h2>
              <Link href="/analytics">
                Details <ArrowRight size={14} />
              </Link>
            </header>
            <div className="insight-values">
              {metrics.map(([label, value, url]) => (
                <Link href={String(url)} key={label}>
                  <b>{value}</b>
                  <span>{label}</span>
                </Link>
              ))}
            </div>
            {recent.length > 0 && (
              <>
                <h3 className="score-title">
                  Recent scores · oldest to newest
                </h3>
                <div className="score-plot">
                  {recent.length > 1 && (
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <polyline
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        vectorEffect="non-scaling-stroke"
                        points={recent
                          .map(
                            (a, i) =>
                              ((i + 0.5) * 100) / recent.length +
                              ',' +
                              (100 - Number(a.score)),
                          )
                          .join(' ')}
                      />
                    </svg>
                  )}
                  {recent.map((a) => (
                    <Link
                      href={'/' + a.kind}
                      key={a.id}
                      title={a.exam.title}
                      aria-label={a.exam.title + ' · ' + a.score + '%'}
                    >
                      <b style={{ bottom: a.score + '%' }}>{a.score}%</b>
                      <small>
                        {new Date(a.finished).toLocaleDateString('en', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </small>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </section>
          {focus}
        </div>
      )}
      {companion}
      {updates}

      {attempts.length > 0 && (
        <section className="card stack history">
          <h2>Practice history</h2>
          <p>
            {avg}% average across {attempts.length} completed{' '}
            {attempts.length === 1 ? 'test' : 'tests'}
          </p>
          {[...recent]
            .reverse()
            .slice(0, 4)
            .map((a) => (
              <Link className="history-row" href={'/' + a.kind} key={a.id}>
                <span>
                  {a.exam.title}
                  <small>{new Date(a.finished).toLocaleDateString()}</small>
                </span>
                <b>{a.score}%</b>
              </Link>
            ))}
        </section>
      )}
      <div id="games">{games}</div>
      </>}
    </div>
  );
}
