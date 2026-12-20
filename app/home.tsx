import { CatCalendar } from './cat-calendar';
import { useEffect, type ReactNode } from 'react';
import Link from './workspace-link';
import {
  CalendarDays,
  ArrowRight,
  Flame,
  Award,
  ChevronRight,
} from 'lucide-react';
import { DailyWisdom } from './daily-wisdom';
import type { Profile } from './model';
import type { Store } from './catalog';
import { insights } from './insights';
import './home.css';

export function Home({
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
            Welcome back{profile.name ? ', ' + profile.name.split(' ')[0] : ''}
          </h1>
        </div>
        <Link href="/notifications" className="rewards-link">
          <Flame size={18} />
          {streak}-day streak <span />
          <Award size={18} />
          {badges} {badges === 1 ? 'badge' : 'badges'}
        </Link>
      </header>
      <DailyWisdom key={day} day={day} />
      <div className="home-grid study-columns">
        <section className="course-summary">
          <div className="course-line">
            <div>
              <small>
                {paused
                  ? 'Plan paused'
                  : course
                    ? 'Active course'
                    : 'Get started'}
              </small>
              <h2>{course || 'Choose a learning path'}</h2>
            </div>
            <div className="course-ring">
              <svg viewBox="0 0 80 80" aria-hidden>
                <circle cx="40" cy="40" r="35" />
                <circle
                  cx="40"
                  cy="40"
                  r="35"
                  pathLength="100"
                  strokeDasharray={percent + ' 100'}
                />
              </svg>
              <b>{percent}%</b>
            </div>
          </div>
          <p>{topic}</p>
          <div className="resume-line">
            <Link className="hero-button" href={resume}>
              {action}
              <ArrowRight size={16} />
            </Link>
            {total > 0 && (
              <Link href="/roadmap">
                {count} of {total} {guided ? 'days' : 'steps'}
                <ChevronRight size={15} />
              </Link>
            )}
          </div>
        </section>
        <CatCalendar
          today={day}
          user={profile.name}
          dates={guided && !info?.plan.paused ? info?.plan.dates : undefined}
        />
        {week}
        <section className="progress-panel">
          <header>
            <h2>Course insights</h2>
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
          {focus}
        </section>
      </div>
      {companion}
      {updates}

      {attempts.length > 0 && (
        <section className="card stack history">
          <h2>Practice history</h2>
          <p>
            {avg}% average across {attempts.length} completed{' '}
            {attempts.length === 1 ? 'test' : 'tests'}
          </p>
          {[...attempts]
            .sort((a, b) => b.finished - a.finished)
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
    </div>
  );
}
