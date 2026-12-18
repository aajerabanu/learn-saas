'use client';

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { DailyGame } from './game';
import { DailyCode, useToday } from './daily';
import { Guide } from './guide';
import { base } from './insights';
import { LMS } from './lms';
import type { Store } from './catalog';
import Markdown from 'react-markdown';
import Login, { Kitten } from './login';
import { CatMark, StudyCat } from './study-cat';
import Link from 'next/link';
import { createClient, type User } from '@supabase/supabase-js';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Cloud,
  Flame,
  PawPrint,
  Menu,
  Moon,
  Plus,
  Route,
  Search,
  Settings,
  Sun,
  Target,
  X,
} from 'lucide-react';
import {
  adminPages,
  blank,
  day,
  demoProfile,
  demoName,
  navigation,
  paths as initialPaths,
  publicPages,
  roadmapDates,
  streak,
  type Profile,
} from './model';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase = url && key ? createClient(url, key) : null;
const href = (page: string) => (page === 'dashboard' ? '/' : '/' + page);
const displayDate = (date: string) =>
  new Date(date + 'T12:00:00').toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
  });

function Brand() {
  return (
    <Link href="/" className="brand">
      <span>
        <CatMark />
      </span>
      CloudPath
    </Link>
  );
}

function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={'card ' + className}>{children}</section>;
}

export default function Workspace({
  page,
  mongo,
}: {
  page: string;
  mongo: boolean;
}) {
  const profileRevision = useRef(0);
  const [profile, setProfile] = useState<Profile>(blank);
  const [user, setUser] = useState<User | null>(null);
  const [store, setStore] = useState<Store | null>(null);
  const [dbError, setDbError] = useState('');
  async function request(payload: Record<string, unknown>) {
    const token = (await supabase?.auth.getSession())?.data.session
      ?.access_token;
    const response = await fetch('/api/lms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error);
    return data;
  }
  async function refresh() {
    setStore(
      await request({
        op: 'read',
        bank: [
          'admin',
          'admin/questions',
          'admin/assessments',
          'admin/mock-exams',
        ].includes(page),
      }),
    );
    setDbError('');
  }
  const currentDay = useToday();
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState('');
  const [panel, setPanel] = useState('');
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [period, setPeriod] = useState(7);
  const [busy, setBusy] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const publicPage = publicPages.includes(page) && page !== 'onboarding';

  useEffect(() => {
    let active = true;
    async function loadMongo(initial?: Profile) {
      const result = await request({ op: 'profile', profile: initial });
      if (active) profileRevision.current = result.revision;
      return result.profile as Profile | null;
    }
    if (!supabase) {
      if (publicPage) {
        setReady(true);
        return;
      }
      let initial = demoProfile();
      try {
        const stored = localStorage.getItem('cloudpath-demo');
        if (stored) initial = { ...blank, ...JSON.parse(stored) };
      } catch {}
      initial.name = demoName(initial.name);
      const result = mongo ? loadMongo(initial) : Promise.resolve(initial);
      void result
        .then((value) => {
          if (active) {
            setProfile({ ...blank, ...value, name: demoName(value?.name) });
            setReady(true);
          }
        })
        .catch(() => {
          if (active) setLoadError('Unable to load the learning profile.');
        });
      return () => {
        active = false;
      };
    }
    const client = supabase;
    async function load() {
      const { data, error } = await client.auth.getUser();
      if (!active) return;
      if (!data.user) {
        if (!publicPage) window.location.replace('/login');
        else setReady(true);
        return;
      }
      setUser(data.user);
      if (publicPage) {
        setReady(true);
        return;
      }
      if (mongo) {
        const existing = await loadMongo();
        if (!active) return;
        if (existing) {
          setProfile({ ...blank, ...existing });
          setReady(true);
          return;
        }
      }
      const result = await client
        .from('learning_profiles')
        .select('profile')
        .eq('user_id', data.user.id)
        .maybeSingle();
      if (!active) return;
      if (result.error) {
        setLoadError(
          'Your learning profile could not be loaded. Try again in a moment.',
        );
        return;
      }
      const loaded = {
        ...blank,
        name: data.user.user_metadata.name || '',
        ...result.data?.profile,
      };
      const migrated = mongo && result.data ? await loadMongo(loaded) : loaded;
      if (!active) return;
      setProfile(migrated || loaded);
      if (page !== 'onboarding' && !result.data)
        window.location.replace('/onboarding');
      else setReady(true);
      if (error) setMessage(error.message);
    }
    void load().catch(() => {
      if (active) setLoadError('Unable to load the learning profile.');
    });
    return () => {
      active = false;
    };
  }, [page, publicPage]);

  useEffect(() => {
    document.documentElement.dataset.theme = profile.theme;
  }, [profile.theme]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPanel('search');
      }
      if (event.key === 'Escape') setPanel('');
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (panel === 'search') search.current?.focus();
  }, [panel]);

  async function save(next: Profile) {
    if (busy || !ready) return false;
    setBusy(true);
    setMessage('');
    try {
      if (mongo) {
        const saved = await request({
          op: 'saveProfile',
          profile: next,
          revision: profileRevision.current,
        });
        profileRevision.current = saved.revision;
      } else if (supabase) {
        if (!user) return false;
        const { error } = await supabase
          .from('learning_profiles')
          .upsert({ user_id: user.id, profile: next });
        if (error) throw error;
      } else localStorage.setItem('cloudpath-demo', JSON.stringify(next));
      setProfile(next);
      return true;
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not save your changes.',
      );
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') || '');
    const password = String(data.get('password') || '');
    const name = String(data.get('name') || '').trim();
    setBusy(true);
    setMessage('');
    try {
      if (page === 'register') {
        const { data: result, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name },
            emailRedirectTo: location.origin + '/onboarding',
          },
        });
        if (error) throw error;
        if (result.session) location.assign('/onboarding');
        else setMessage('Check your email to confirm your account.');
      } else if (page === 'forgot-password') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: location.origin + '/reset-password',
        });
        if (error) throw error;
        setMessage(
          'If an account exists for that address, you’ll receive a reset link.',
        );
      } else if (page === 'reset-password') {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        location.assign('/');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        location.assign('/');
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Authentication failed. Try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  const titles: Record<string, string> = {
    login: 'Welcome back',
    register: 'Create an account',
    'forgot-password': 'Reset your password',
    'reset-password': 'Choose a new password',
  };
  useEffect(() => {
    if (ready && !publicPage)
      void refresh().catch((e) => setDbError(e.message));
  }, [ready, publicPage]);
  if (page === 'login')
    return (
      <Login
        hosted={!!supabase}
        authenticate={authenticate}
        busy={busy}
        message={message}
      />
    );
  if (publicPage) {
    return (
      <div className="public">
        <Brand />
        <Card className="auth">
          <Kitten hide={false} look={0} />
          {page === 'welcome' ? (
            <>
              <div className="mini-icon purple">
                <Cloud size={22} />
              </div>
              <h1>Find your path in cloud.</h1>
              <p>
                Choose a certification, set a realistic study goal, and track
                your progress from a single workspace.
              </p>
              <div className="row">
                <Link className="primary" href={supabase ? '/register' : '/'}>
                  {supabase ? 'Get started' : 'Explore the demo'}{' '}
                  <ArrowRight size={17} />
                </Link>
                <Link className="secondary" href="/login">
                  Log in
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1>{titles[page]}</h1>
              {supabase ? (
                <form onSubmit={authenticate}>
                  {page === 'register' && (
                    <label>
                      Name
                      <input
                        name="name"
                        autoComplete="name"
                        required
                        maxLength={60}
                      />
                    </label>
                  )}
                  {page !== 'reset-password' && (
                    <label>
                      Email
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                      />
                    </label>
                  )}
                  {page !== 'forgot-password' && (
                    <label>
                      Password
                      <input
                        name="password"
                        type="password"
                        minLength={page === 'login' ? 1 : 8}
                        autoComplete={
                          page === 'login' ? 'current-password' : 'new-password'
                        }
                        required
                      />
                    </label>
                  )}
                  <button className="primary" disabled={busy || !ready}>
                    {busy
                      ? 'Please wait…'
                      : page === 'register'
                        ? 'Register'
                        : page === 'login'
                          ? 'Log in'
                          : 'Continue'}
                  </button>
                </form>
              ) : (
                <>
                  <p>
                    Account access requires a Supabase connection. You can
                    explore the workspace in demo mode.
                  </p>
                  <Link className="primary" href="/">
                    Open demo <ArrowRight size={16} />
                  </Link>
                </>
              )}
              {message && <p role="status">{message}</p>}
              <div className="row auth-links">
                {page !== 'login' && <Link href="/login">Log in</Link>}
                {page === 'login' && (
                  <>
                    <Link href="/register">Create an account</Link>
                    <Link href="/forgot-password">Forgot password?</Link>
                  </>
                )}
              </div>
            </>
          )}
        </Card>
      </div>
    );
  }

  if (loadError)
    return (
      <div className="public">
        <Brand />
        <Card className="auth">
          <Kitten hide={false} look={0} />
          <h1>Workspace unavailable</h1>
          <p role="alert">{loadError}</p>
          <button className="primary" onClick={() => location.reload()}>
            Try again
          </button>
        </Card>
      </div>
    );
  if (!ready)
    return (
      <div className="public">
        <Brand />
        <p role="status">Loading your workspace…</p>
      </div>
    );

  const live = store?.entries.filter((e) => e.status === 'published') || [];
  const roadmap = (id: string) =>
    live
      .filter((e) => e.kind === 'roadmaps' && e.data.path === id)
      .sort((a, b) => +a.data.day - Number(b.data.day));
  const paths = [
    ...initialPaths,
    ...live
      .filter((e) => e.kind === 'certifications')
      .map((e) => ({
        id: e.id,
        name: e.data.title,
        provider: e.data.provider || 'CloudPath',
        level: e.data.level || '',
        stages: [] as string[],
      })),
  ].map((p) => ({
    ...p,
    stages: roadmap(p.id).length
      ? roadmap(p.id).map((e) => e.data.title)
      : p.stages,
  }));
  const schedule = roadmap(profile.path);
  const lessons = live.filter(
    (e) =>
      e.kind === 'lessons' && (!e.data.path || e.data.path === profile.path),
  );
  const results =
    store?.attempts
      .filter((a) => a.owner === store.user && a.score !== null)
      .sort((a, b) => b.finished - a.finished) || [];
  const path = paths.find((item) => item.id === profile.path);
  const completed = schedule.length
    ? schedule.flatMap((e, index) =>
        profile.finishedSteps?.includes(e.id) ? [index] : [],
      )
    : profile.completed[profile.path] || [];
  const nextStage = path?.id.endsWith(':clf:path')
    ? (schedule
        .map((e, i) => ({ i, date: profile.plan?.dates[e.data.day] || '' }))
        .filter((e) => !completed.includes(e.i))
        .sort((a, b) => a.date.localeCompare(b.date))[0]?.i ?? -1)
    : (path?.stages.findIndex((_, index) => !completed.includes(index)) ?? -1);
  const percent = path?.stages.length
    ? Math.round((completed.length / path.stages.length) * 100)
    : 0;
  const minutes = profile.sessions.reduce(
    (sum, session) => sum + session.minutes,
    0,
  );
  const currentStreak = streak(profile.sessions);
  const activeGoals = profile.goals.filter((goal) => !goal.done);
  const pathDeadline = activeGoals
    .filter((goal) => goal.path === profile.path && goal.date >= day())
    .map((goal) => goal.date)
    .sort()[0];
  const studyDates = schedule.length
    ? schedule.map((e) =>
        new Date(
          Date.parse(profile.starts[profile.path] || day()) +
            (Number(e.data.day) - 1) * 86400000,
        )
          .toISOString()
          .slice(0, 10),
      )
    : path
      ? roadmapDates(
          profile.starts[path.id] || day(),
          pathDeadline,
          path.stages.length,
        )
      : [];
  const nav =
    navigation.find((item) => item.id === page) ||
    (page === base
      ? { label: 'AWS Cloud Practitioner', icon: Award }
      : page === base + '/plan'
        ? { label: '60-day study plan', icon: Route }
        : page.startsWith('learning/')
          ? { label: 'Daily Learning', icon: BookOpen }
          : undefined);
  const activities = Array.from({ length: period }, (_, index) => {
    const date = day(index - period + 1);
    return {
      date,
      minutes: profile.sessions
        .filter((session) => session.date === date)
        .reduce((sum, session) => sum + session.minutes, 0),
    };
  });
  const ceiling = Math.max(
    60,
    Math.ceil(Math.max(...activities.map((item) => item.minutes)) / 60) * 60,
  );
  const dashboardDate = new Date().toLocaleDateString('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  function activity() {
    return (
      <Card className="activity">
        <div className="card-heading">
          <div>
            <h2>Study activity · All paths</h2>
            <p>Time spent learning each day</p>
          </div>
          <select
            aria-label="Study activity period"
            value={period}
            onChange={(event) => setPeriod(Number(event.target.value))}
          >
            <option value={7}>Last 7 days</option>
            <option value={14}>Last 14 days</option>
          </select>
        </div>
        <div className="chart" aria-label="Daily study time">
          <div className="axis">
            {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
              <span key={ratio}>{ceiling * ratio}m</span>
            ))}
          </div>
          <div className="plot">
            <div className="gridlines" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((line) => (
                <i key={line} />
              ))}
            </div>
            {activities.map((item) => (
              <div className="column" key={item.date}>
                <div className="bar-space">
                  <div
                    title={
                      displayDate(item.date) + ' · ' + item.minutes + ' min'
                    }
                    className={'bar ' + (item.date === day() ? 'today' : '')}
                    style={{
                      height: item.minutes
                        ? (item.minutes / ceiling) * 100 + '%'
                        : 0,
                    }}
                  />
                </div>
                <span>
                  {period === 7
                    ? new Date(item.date + 'T12:00:00').toLocaleDateString(
                        'en',
                        { weekday: 'short' },
                      )
                    : Number(item.date.slice(-2))}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  function nextUp() {
    return (
      <Card className="next-up">
        <div className="card-heading">
          <div>
            <h2>Up next</h2>
            <p>Pick up where you left off</p>
          </div>
          <span className="mini-icon purple">
            <ArrowUpRight size={18} />
          </span>
        </div>
        <div className="next-module">
          <span className="mini-icon purple">
            <BookOpen size={19} />
          </span>
          <div>
            <small>
              {path && nextStage >= 0
                ? 'ROADMAP STEP ' + (nextStage + 1)
                : 'LEARNING PATH'}
            </small>
            <h3>
              {path
                ? path.stages[nextStage] ||
                  (path.stages.length ? 'Roadmap complete' : 'Awaiting roadmap')
                : 'Choose a certification'}
            </h3>
            <p>
              <Clock3 size={14} /> {profile.minutes} min study target
            </p>
          </div>
        </div>
        <Link
          className="primary full"
          href={path ? '/daily' : '/certifications'}
        >
          {path ? 'Continue learning' : 'Explore certifications'}{' '}
          <ArrowRight size={17} />
        </Link>
      </Card>
    );
  }

  async function updatePreferences(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name')).trim();
    if (!name) {
      setMessage('Enter your name.');
      return;
    }
    const next = {
      ...profile,
      name,
      level: String(data.get('level')),
      interest: String(data.get('interest')),
      minutes: Number(data.get('minutes')),
    };
    if (await save(next)) {
      if (page === 'onboarding') location.assign('/certifications');
      else if (guided && next.minutes !== profile.minutes)
        location.assign('/' + base + '/plan');
      else setMessage('Preferences saved.');
    }
  }

  const guided = path?.id.endsWith(':clf:path');
  const visiblePages = navigation.filter(
    (item) => item.id !== 'admin' || store?.admin,
  );
  const activeNav = page.startsWith('admin/')
    ? 'admin'
    : page.startsWith('learning/')
      ? 'daily'
      : page === base + '/plan'
        ? 'roadmap'
        : page === base
          ? 'certifications'
          : page;
  const guide = store ? (
    <Guide {...{ page, profile, store, request, save, refresh }} />
  ) : dbError ? null : (
    <p>Loading study plan…</p>
  );
  function renderPage() {
    if (
      page.startsWith(base) ||
      page.startsWith('learning/') ||
      [
        'career-path',
        'community',
        'learning-hub',
        'notifications',
        'ai-assistant',
      ].includes(page) ||
      (['daily', 'roadmap'].includes(page) && guided)
    )
      return guide;
    if (page === 'analytics')
      return (
        <div className="stack">
          {guide}
          {activity()}
        </div>
      );

    if (
      adminPages.includes(page) ||
      [
        'calendar',
        'assessments',
        'mock-exams',
        'projects',
        'labs',
        'notes',
        'resources',
        'revision',
      ].includes(page)
    )
      return store ? (
        <>
          {page === 'revision' && guide}
          <LMS {...{ page, store, request, refresh, profile, save }} />
        </>
      ) : dbError ? null : (
        <p>Loading learning data…</p>
      );

    if (page === 'dashboard')
      return (
        <>
          <div className="page-heading dashboard-heading">
            <div>
              <h1>
                Welcome back
                {profile.name ? ', ' + profile.name.split(' ')[0] : ''}{' '}
                <PawPrint className="wave" fill="currentColor" />
              </h1>
            </div>
            <div className="date">
              <CalendarDays size={16} /> {dashboardDate}
            </div>
          </div>
          <section className="hero">
            <div className="hero-content">
              <div className="hero-label">
                <span /> {path ? 'ACTIVE LEARNING PATH' : 'YOUR NEXT STEP'}
              </div>
              <h2>{path?.name || 'Start your cloud journey'}</h2>
              <p>
                {path
                  ? path.provider + '  ·  ' + path.level
                  : 'Choose a certification and build your study roadmap.'}
              </p>
              {path && (
                <div className="hero-progress">
                  <div>
                    <span>Roadmap progress</span>
                    <b>{percent}%</b>
                  </div>
                  <progress max={100} value={percent} />
                </div>
              )}
              <Link
                className="hero-button"
                href={path ? '/roadmap' : '/certifications'}
              >
                {path ? 'View roadmap' : 'Browse certifications'}{' '}
                <ArrowRight size={16} />
              </Link>
            </div>
            <StudyCat />
          </section>
          <div className="stats">
            {[
              {
                icon: Flame,
                style: 'orange',
                label: 'Study streak',
                value: currentStreak + (currentStreak === 1 ? ' day' : ' days'),
                detail: 'Consecutive study days',
              },
              {
                icon: Clock3,
                style: 'purple',
                label: 'Study time',
                value:
                  minutes >= 60
                    ? Math.floor(minutes / 60) + 'h ' + (minutes % 60) + 'm'
                    : minutes + 'm',
                detail: 'Total time logged',
              },
              {
                icon: Target,
                style: 'green',
                label: 'Active goals',
                value: activeGoals.length,
                detail: 'Goals in progress',
              },
              {
                icon: Award,
                style: 'blue',
                label: 'Roadmap steps',
                value: completed.length + ' / ' + (path?.stages.length || 0),
                detail: 'Steps completed',
              },
            ].map(({ icon: Icon, style, label, value, detail }) => (
              <Card className="stat" key={label}>
                <div className="row">
                  <span className={'mini-icon ' + style}>
                    <Icon size={19} />
                  </span>
                  <span>{label}</span>
                </div>
                <strong>{value}</strong>
                <small>{detail}</small>
              </Card>
            ))}
          </div>
          {live
            .filter((e) => e.kind === 'settings')
            .map((e) => (
              <div className="notice" key={e.id}>
                {e.data.announcement || e.data.title}
              </div>
            ))}
          {results.length > 0 && (
            <Link className="notice" href={'/' + results[0].kind}>
              Latest score · {results[0].exam.title} · {results[0].score}% ·
              Review attempts →
            </Link>
          )}
          {guide}
          <div className="dashboard-grid">
            {activity()}
            {nextUp()}
          </div>
          {store && <DailyGame entries={store.entries} />}
          <DailyCode day={currentDay} />
        </>
      );

    if (page === 'goals')
      return (
        <Card>
          <h2>Create a goal</h2>
          <p>Set an outcome and a target date.</p>
          <form
            className="inline-form"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const data = new FormData(form);
              const title = String(data.get('title')).trim();
              if (
                title &&
                (await save({
                  ...profile,
                  goals: [
                    ...profile.goals,
                    {
                      id: crypto.randomUUID(),
                      title,
                      date: String(data.get('date')),
                      done: false,
                      ...(profile.path ? { path: profile.path } : {}),
                    },
                  ],
                }))
              )
                form.reset();
            }}
          >
            <label>
              Goal
              <input
                name="title"
                placeholder="e.g. Prepare for the associate exam"
                required
                maxLength={120}
              />
            </label>
            <label>
              Target date
              <input name="date" type="date" min={day()} required />
            </label>
            <button className="primary" disabled={busy}>
              <Plus size={17} /> Add goal
            </button>
          </form>
          <div className="list">
            {profile.goals.length === 0 && <p>Your goals will appear here.</p>}
            {profile.goals.map((goal) => (
              <div className="list-item" key={goal.id}>
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={goal.done}
                    disabled={busy}
                    onChange={() =>
                      void save({
                        ...profile,
                        goals: profile.goals.map((item) =>
                          item.id === goal.id
                            ? { ...item, done: !item.done }
                            : item,
                        ),
                      })
                    }
                  />
                  <span>{goal.title}</span>
                </label>
                <span className="muted">{displayDate(goal.date)}</span>
                <button
                  className="icon-button"
                  aria-label={'Remove ' + goal.title}
                  disabled={busy}
                  onClick={() =>
                    void save({
                      ...profile,
                      goals: profile.goals.filter(
                        (item) => item.id !== goal.id,
                      ),
                    })
                  }
                >
                  <X size={17} />
                </button>
              </div>
            ))}
          </div>
        </Card>
      );

    if (page === 'certifications')
      return (
        <div className="two-col">
          {paths
            .slice()
            .sort(
              (a, b) =>
                Number(b.id.endsWith(':clf:path')) -
                Number(a.id.endsWith(':clf:path')),
            )
            .map((item) => (
              <Card
                key={item.id}
                className={
                  item.id.endsWith(':clf:path') &&
                  !profile.plan?.achievements['1']
                    ? 'recommended-step'
                    : ''
                }
              >
                {item.id.endsWith(':clf:path') ? (
                  <div className="row first-cert">
                    <b className="step-number">01</b>
                    <div>
                      <strong className="step-label">
                        {profile.plan?.achievements['1']
                          ? 'Completed'
                          : 'Start here'}
                      </strong>
                      CLF-C02
                    </div>
                  </div>
                ) : (
                  <div className="mini-icon purple">
                    <Award size={21} />
                  </div>
                )}
                <h2>{item.name}</h2>
                <p>
                  {item.provider} · {item.level}
                </p>
                {item.id.endsWith(':clf:path') ? (
                  <Link href={'/' + base} className="primary">
                    Explore 60-day plan
                  </Link>
                ) : profile.path === item.id ? (
                  <Link href="/roadmap" className="secondary">
                    View current roadmap <ArrowRight size={16} />
                  </Link>
                ) : (
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={async () => {
                      if (
                        await save({
                          ...profile,
                          path: item.id,
                          starts: {
                            ...profile.starts,
                            [item.id]: profile.starts[item.id] || day(),
                          },
                        })
                      )
                        location.assign('/goals');
                    }}
                  >
                    Select path <ArrowRight size={16} />
                  </button>
                )}
              </Card>
            ))}
        </div>
      );

    if (page === 'roadmap')
      return path ? (
        <Card>
          <div className="card-heading">
            <div>
              <h2>{path.name}</h2>
              <p>
                {completed.length} of {path.stages.length} steps completed ·{' '}
                {profile.minutes} minutes per study day
              </p>
            </div>
            <Link className="secondary" href="/daily">
              Open Daily Learning <ArrowRight size={16} />
            </Link>
          </div>
          <div className="list">
            {!path.stages.length && <p>No published roadmap steps yet.</p>}
            {path.stages.map((stage, index) => (
              <div key={schedule[index]?.id || stage} className="list-item">
                <span className="mini-icon purple">
                  {completed.includes(index) ? <Check size={18} /> : index + 1}
                </span>
                <div className="grow">
                  <h3>{stage}</h3>
                  {live
                    .filter((m) => m.id === schedule[index]?.data.module)
                    .map((m) => (
                      <p key={m.id}>
                        {m.data.title} {m.data.prerequisites}
                      </p>
                    ))}
                  <p>
                    Planned for{' '}
                    <time dateTime={studyDates[index]}>
                      {displayDate(studyDates[index])}
                    </time>
                  </p>
                </div>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() =>
                    void save({
                      ...profile,
                      ...(schedule.length
                        ? {
                            finishedSteps: completed.includes(index)
                              ? profile.finishedSteps?.filter(
                                  (id) => id !== schedule[index].id,
                                )
                              : [
                                  ...(profile.finishedSteps || []),
                                  schedule[index].id,
                                ],
                          }
                        : {
                            completed: {
                              ...profile.completed,
                              [path.id]: completed.includes(index)
                                ? completed.filter((step) => step !== index)
                                : [...completed, index],
                            },
                          }),
                    })
                  }
                >
                  {completed.includes(index) ? 'Reopen' : 'Mark complete'}
                </button>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card>
          <h2>Choose a learning path</h2>
          <p>Your roadmap will appear once you select a certification.</p>
          <Link className="primary" href="/certifications">
            Browse certifications <ArrowRight size={16} />
          </Link>
        </Card>
      );

    if (page === 'daily')
      return path ? (
        <div className="two-col">
          {lessons.map((e) => (
            <section className="card stack" key={e.id}>
              <h2>{e.data.title}</h2>
              <p>{live.find((m) => m.id === e.data.module)?.data.title}</p>
              <Markdown>{e.data.body}</Markdown>
              <Link className="secondary" href="/notes">
                Notes & Bookmarks
              </Link>
            </section>
          ))}
          {nextStage >= 0 ? (
            <Card>
              <div className="mini-icon purple">
                <BookOpen size={21} />
              </div>
              <h2>{path.stages[nextStage]}</h2>
              <p>Study target · {profile.minutes} minutes</p>
              {!lessons.length && (
                <p>Lessons will appear here when published.</p>
              )}
              <Link className="secondary" href="/roadmap">
                View roadmap <ArrowRight size={16} />
              </Link>
            </Card>
          ) : (
            <Card>
              <h2>
                {path.stages.length ? 'Roadmap complete' : 'Awaiting roadmap'}
              </h2>
              <Link className="secondary" href="/roadmap">
                Review roadmap <ArrowRight size={16} />
              </Link>
            </Card>
          )}
          <Card>
            <h2>Log a study session</h2>
            <form
              onSubmit={async (event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const duration = Number(new FormData(form).get('minutes'));
                if (
                  await save({
                    ...profile,
                    sessions: [
                      ...profile.sessions,
                      {
                        id: crypto.randomUUID(),
                        date: day(),
                        minutes: duration,
                        path: path.id,
                      },
                    ],
                  })
                )
                  setMessage('Study session logged.');
              }}
            >
              <label>
                Minutes studied
                <input
                  name="minutes"
                  type="number"
                  min="1"
                  max="1440"
                  required
                  defaultValue={profile.minutes}
                />
              </label>
              <button className="primary" disabled={busy}>
                Log time
              </button>
            </form>
          </Card>
        </div>
      ) : (
        <Card>
          <h2>Select a certification to get started</h2>
          <Link className="primary" href="/certifications">
            Browse certifications <ArrowRight size={16} />
          </Link>
        </Card>
      );

    if (page === 'settings' || page === 'onboarding')
      return (
        <Card className="settings-form">
          <h2>
            {page === 'settings'
              ? 'Learning preferences'
              : 'Tell us about yourself'}
          </h2>
          <form onSubmit={updatePreferences}>
            <label>
              Name
              <input
                name="name"
                defaultValue={profile.name}
                pattern={supabase ? undefined : 'aajera(banu)?'}
                title={supabase ? undefined : 'Use aajera or aajerabanu'}
                maxLength={60}
                required
              />
            </label>
            <label>
              Skill level
              <select name="level" defaultValue={profile.level}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
            <label>
              Interest
              <select name="interest" defaultValue={profile.interest}>
                <option>Cloud architecture</option>
                <option>DevOps</option>
                <option>Data engineering</option>
                <option>Cybersecurity</option>
              </select>
            </label>
            <label>
              Daily study time (minutes)
              <input
                type="number"
                name="minutes"
                min={5}
                max={480}
                defaultValue={profile.minutes}
                required
              />
            </label>
            <button className="primary" disabled={busy}>
              {page === 'settings'
                ? 'Save preferences'
                : 'Choose a certification'}{' '}
              <ArrowRight size={16} />
            </button>
          </form>
          {page === 'settings' && user && <p>Signed in as {user.email}</p>}
        </Card>
      );

    const EmptyIcon = nav?.icon || BookOpen;
    return (
      <Card className="empty">
        <span className="mini-icon purple">
          <EmptyIcon size={22} />
        </span>
        <h2>
          {page === 'assessments' ? 'No assessments available' : nav?.label}
        </h2>
        <p>
          {page === 'assessments'
            ? 'Assessments will appear here when published.'
            : 'This feature is planned for a later release.'}
        </p>
        <Link className="secondary" href="/">
          Back to overview <ArrowRight size={16} />
        </Link>
      </Card>
    );
  }

  return (
    <div className={'shell ' + (collapsed ? 'collapsed' : '')}>
      <aside className={'sidebar ' + (panel === 'mobile' ? 'mobile-open' : '')}>
        <div className="sidebar-brand">
          <Brand />
          <button
            className="icon-button collapse-button"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
          <button
            className="icon-button mobile-dismiss"
            aria-label="Close menu"
            onClick={() => setPanel('')}
          >
            <X size={19} />
          </button>
        </div>
        <nav aria-label="Workspace navigation">
          {[
            'WORKSPACE',
            'PRACTICE',
            'RESOURCES',
            'INTELLIGENCE',
            'PRODUCTIVITY',
            'SYSTEM',
          ].map((group) => (
            <div className="nav-group" key={group}>
              <p>{group}</p>
              {navigation
                .filter(
                  (item) =>
                    item.group === group &&
                    (item.id !== 'admin' || store?.admin) &&
                    item.id !== 'notifications',
                )
                .map(({ id, icon: Icon, label }) => (
                  <Link
                    href={href(id)}
                    key={id}
                    title={label}
                    aria-current={activeNav === id ? 'page' : undefined}
                  >
                    <Icon size={17} />
                    <span>{label}</span>
                    {activeNav === id && (
                      <PawPrint
                        className="active-paw"
                        size={15}
                        fill="currentColor"
                      />
                    )}
                  </Link>
                ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link
            href="/settings"
            title="Profile & Settings"
            aria-current={page === 'settings' ? 'page' : undefined}
          >
            <Settings size={17} />
            <span>Settings</span>
          </Link>
          <Link className="profile-link" href="/settings" title="Your profile">
            <span className="avatar">
              {profile.name
                .split(' ')
                .slice(0, 2)
                .map((word) => word[0])
                .join('') || 'CP'}
            </span>
            <div>
              <strong>{profile.name || 'Learner'}</strong>
              <small>Personal workspace</small>
            </div>
            <ChevronDown size={15} />
          </Link>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-toggle"
              aria-label="Open menu"
              onClick={() => {
                setCollapsed(false);
                setPanel('mobile');
              }}
            >
              <Menu size={22} />
            </button>
            <Link href="/">Workspace</Link>
            <ChevronRight size={14} />
            <span>
              {nav?.label ||
                (page === 'onboarding' ? 'Onboarding' : 'Administration')}
            </span>
          </div>
          <div className="header-actions">
            <button
              className="search-button"
              onClick={() => setPanel('search')}
            >
              <Search size={16} />
              <span>Search anything...</span>
              <kbd>⌘ K</kbd>
            </button>
            <button
              className="icon-button theme-button"
              aria-label="Toggle color theme"
              disabled={busy}
              onClick={() =>
                void save({
                  ...profile,
                  theme: profile.theme === 'light' ? 'dark' : 'light',
                })
              }
            >
              {profile.theme === 'light' ? (
                <Moon size={18} />
              ) : (
                <Sun size={18} />
              )}
            </button>
            <button
              className="icon-button bell"
              aria-label="Notifications"
              aria-expanded={panel === 'notifications'}
              onClick={() =>
                setPanel(panel === 'notifications' ? '' : 'notifications')
              }
            >
              <Bell size={19} />
              {activeGoals.some((goal) => goal.date <= day(7)) && <i />}
            </button>
            <div className="header-divider" />
            <button
              aria-label="Account menu"
              aria-expanded={panel === 'account'}
              className="avatar account-button"
              onClick={() => setPanel(panel === 'account' ? '' : 'account')}
            >
              {profile.name
                .split(' ')
                .slice(0, 2)
                .map((word) => word[0])
                .join('') || 'CP'}
            </button>
          </div>
        </header>
        <main className="content">
          {page !== 'dashboard' && (
            <div className="page-heading">
              <Kitten hide={false} look={0} />
              <h1>
                {nav?.label ||
                  (page === 'onboarding'
                    ? 'Set up your workspace'
                    : 'Administration')}
              </h1>
            </div>
          )}
          {message && (
            <div className="notice" role="status">
              {message}
              <button
                className="icon-button"
                aria-label="Dismiss message"
                onClick={() => setMessage('')}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {dbError && (
            <div className="notice">
              {dbError}
              <button
                className="secondary"
                onClick={() => refresh().catch((e) => setDbError(e.message))}
              >
                Retry
              </button>
            </div>
          )}
          {renderPage()}
        </main>
      </div>
      {panel === 'search' && (
        <div className="overlay" onClick={() => setPanel('')}>
          <section
            className="search-dialog card"
            role="dialog"
            aria-modal="true"
            aria-label="Search workspace"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="row">
              <Search size={19} />
              <input
                ref={search}
                aria-label="Search pages"
                placeholder="Search workspace pages…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button
                className="icon-button"
                aria-label="Close search"
                onClick={() => setPanel('')}
              >
                <X size={19} />
              </button>
            </div>
            <div className="search-results">
              {visiblePages
                .filter((item) =>
                  item.label.toLowerCase().includes(query.trim().toLowerCase()),
                )
                .map(({ id, label, icon: Icon }) => (
                  <Link
                    key={id}
                    href={href(id)}
                    onClick={() => {
                      setPanel('');
                      setQuery('');
                    }}
                  >
                    <Icon size={17} />
                    {label}
                    <ArrowDownRight size={15} />
                  </Link>
                ))}
              {!visiblePages.some((item) =>
                item.label.toLowerCase().includes(query.trim().toLowerCase()),
              ) && <p>No pages found.</p>}
            </div>
          </section>
        </div>
      )}
      {panel === 'notifications' && (
        <Card className="popover">
          <h2>Notifications</h2>
          <Link className="secondary" href="/notifications">
            Study reminders →
          </Link>
          {activeGoals.filter((goal) => goal.date <= day(7)).length ? (
            activeGoals
              .filter((goal) => goal.date <= day(7))
              .map((goal) => (
                <p key={goal.id}>
                  {goal.title} · {displayDate(goal.date)}
                </p>
              ))
          ) : (
            <p>No goals due in the next seven days.</p>
          )}
        </Card>
      )}
      {panel === 'account' && (
        <Card className="popover account-menu">
          <h2>{profile.name || 'Learner'}</h2>
          <Link href="/settings">Profile & Settings</Link>
          <Link href="/career-path">Career path</Link>
          <Link href="/welcome">CloudPath home</Link>
          {(user || !supabase) && (
            <button
              className="secondary"
              onClick={async () => {
                if (!supabase)
                  await fetch('/api/session', { method: 'DELETE' });
                const result = await supabase?.auth.signOut();
                if (result?.error) {
                  setMessage(result.error.message);
                  setPanel('');
                } else location.assign('/login');
              }}
            >
              Sign out
            </button>
          )}
        </Card>
      )}
    </div>
  );
}
