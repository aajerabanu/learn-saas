'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import '@fontsource-variable/dm-sans/index.css';
import './dashboard.css';
import { BadgeShelf, Catmate, Celebration, encouragement } from './catmate';
import { milestones, rewards } from './streaks';
import { PageCat } from './little-cat';
import { DailyGame } from './game';
import { StudyClock } from './study-clock';
import { mergeTime } from './study-time';
import { Home } from './home';

import { AwsChallenge } from './aws-challenge';
import { useToday } from './daily';
import { Guide } from './guide';
import { base } from './insights';
import { LMS } from './lms';
import { title, type Store } from './catalog';
import Markdown from 'react-markdown';
import { English } from './english';
import Login, { Kitten } from './login';
import { KnowledgeBase } from './learning-dashboard';
import { TopicFocus, Week } from './study-view';
import { CatMark } from './study-cat';
import { usePathname } from 'next/navigation';
import Link, { navigateView } from './workspace-link';
import { createClient, type User } from '@supabase/supabase-js';
import {
  ArrowDownRight,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cloud,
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
  sections,
  paths as initialPaths,
  publicPages,
  roadmapDates,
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
      Aajera Space’s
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
  page: initialPage,
  initialDay,
  startStory,
  dayEnd,
  accountId,
  mongo,
}: {
  page: string;
  initialDay: number;
  startStory: boolean;
  dayEnd: number;
  mongo: boolean;
  accountId: string;
}) {
  useEffect(() => {
    if (!accountId && initialPage !== 'login') return;
    // Revalidate overnight tabs on the server, including after laptop sleep.
    const deadline = dayEnd;
    // A device clock ahead of the server must not cause a login reload loop.
    if (initialPage === 'login' && deadline <= Date.now()) return;

    function checkDay() {
      if (!document.hidden && Date.now() >= deadline) location.reload();
    }
    const timer = window.setTimeout(checkDay, Math.max(0, deadline - Date.now() + 50));
    window.addEventListener('focus', checkDay);
    document.addEventListener('visibilitychange', checkDay);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', checkDay);
      document.removeEventListener('visibilitychange', checkDay);
    };
  }, [accountId, initialPage, dayEnd]);
  const [story, setStory] = useState(false);
  const storyKey = 'english_' + accountId;
  const pathname = usePathname();
  const page =
    pathname && !publicPages.includes(initialPage)
      ? pathname.slice(1) || 'dashboard'
      : initialPage;
  // Check once per workspace mount. A skip belongs to this tab and learner only.
  const skipKey = 'aajera:story-skip:' + accountId;
  useLayoutEffect(() => {
    if (!startStory) return;
    try {
      if (sessionStorage.getItem(skipKey) === String(dayEnd)) return;
    } catch { /* In-memory dismissal still works during navigation. */ }
    setStory(true);
  }, [startStory, skipKey, dayEnd]);
  useEffect(() => {
    if (!accountId) return;
    function syncSession(event: StorageEvent) {
      if (event.key === 'cloudpath-account-change') location.reload();
    }
    function restored(event: PageTransitionEvent) {
      if (event.persisted) location.reload();
    }
    window.addEventListener('storage', syncSession);
    window.addEventListener('pageshow', restored);
    return () => {
      window.removeEventListener('storage', syncSession);
      window.removeEventListener('pageshow', restored);
    };
  }, [accountId]);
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
        'X-Workspace-User': accountId,
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: JSON.stringify(payload),
    });
    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw Error(
        'The Aajera Space’s server did not respond as expected. Please retry.',
      );
    }
    const data = await response.json();
    if (!response.ok) {
      if (data.error === 'Account changed. Reload this page.')
        location.reload();
      if (!supabase && data.error === 'Sign in again to continue.')
        location.replace('/login');
      throw Error(data.error || 'Could not load Aajera Space’s data.');
    }
    return data;
  }
  const managing = adminPages.includes(page);
  const [adminData, setAdminData] = useState<Pick<
    Store,
    'users' | 'entries'
  > | null>(null);
  const readVersion = useRef(0);
  async function refresh() {
    const version = ++readVersion.current;
    const result: Store = await request({
      op: 'read',
      directory: managing,
      bank: managing,
    });
    if (version !== readVersion.current) return;
    // Keep the question bank separate from the learner views.
    if (managing && result.admin) {
      setAdminData({
        users: result.users,
        entries: result.entries.filter((e) => e.kind === 'questions'),
      });
      setStore({
        ...result,
        users: [],
        entries: result.entries.filter((e) => e.kind !== 'questions'),
      });
    } else {
      setAdminData(null);
      setStore(result);
    }
    setDbError('');
  }
  const currentDay = useToday();
  const [celebration, celebrate] = useState('');
  const progress = rewards(profile, day());
  const muted = profile.catmateMuted || profile.catmateDismissed === day();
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
      let initial = mongo ? blank : demoProfile();
      try {
        const stored = !mongo && localStorage.getItem('cloudpath-demo');
        if (stored) initial = { ...blank, ...JSON.parse(stored) };
      } catch {}
      if (!mongo) initial.name = demoName(initial.name);
      const result = mongo ? loadMongo() : Promise.resolve(initial);
      void result
        .then((value) => {
          if (active) {
            setProfile({
              ...blank,
              ...value,
              name: mongo ? value?.name || '' : demoName(value?.name),
            });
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
      if (initialPage !== 'onboarding' && !result.data)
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
  }, [initialPage, publicPage, mongo]);

  useEffect(() => {
    setPanel('');
    setQuery('');
    setMessage('');
  }, [page]);

  useEffect(() => {
    document.documentElement.dataset.theme = profile.theme;
  }, [profile.theme]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (document.querySelector('dialog[open]')) return;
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

  function celebrateStudy(next: Profile) {
    const after = rewards(next, day());
    if (!progress.studied && after.studied && !muted) {
      const badge = milestones.find(
        ([n]) => after.earned.has(n) && !progress.earned.has(n),
      );
      celebrate(
        badge
          ? badge[1] + ' unlocked! You studied ' + badge[0] + ' days in a row.'
          : encouragement(after, currentDay),
      );
    }
  }

  async function save(next: Profile) {
    if (busy || !ready) return false;
    const completedStep =
      (next.finishedSteps || []).some(
        (id) => !profile.finishedSteps?.includes(id),
      ) ||
      (next.completed[next.path] || []).some(
        (i) => !profile.completed[next.path]?.includes(i),
      );
    if (completedStep) {
      const date = day();
      const course =
        store?.entries.find(
          (e) =>
            e.kind === 'roadmaps' &&
            next.finishedSteps?.includes(e.id) &&
            !profile.finishedSteps?.includes(e.id),
        )?.data.path || next.path;
      next = {
        ...next,
        readingDays: {
          ...next.readingDays,
          [date]: [...new Set([...(next.readingDays?.[date] || []), course])],
        },
      };
    }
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
      setProfile((prev) => ({
        ...next,
        sessions: mergeTime(next.sessions, prev.sessions),
      }));
      celebrateStudy(next);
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
  // Cookie authentication is already checked by the server page. Fetch the
  // catalog alongside the profile instead of waiting for a second round trip.
  const canRead = !publicPage && (!supabase || ready);
  const needsRead = !store || (managing && store.admin && !adminData);
  useEffect(() => {
    if (!canRead || !needsRead) return;
    let active = true;
    const timer = setTimeout(() => {
      void refresh().catch((e) => {
        if (active) setDbError(e.message);
      });
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
      readVersion.current++;
    };
  }, [canRead, needsRead, managing]);
  if (page === 'login')
    return (
      <Login
        dayEnd={dayEnd}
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
          <PageCat page={page} />
          {page === 'welcome' ? (
            <>
              <div className="mini-icon purple">
                <Cloud size={22} />
              </div>
              <h1>Find your path in cloud.</h1>
              <p>
                Study AWS Cloud Practitioner with a 60-day plan, guided labs and
                timed practice exams.
              </p>
              <div className="row">
                <Link className="primary" href={supabase ? '/register' : '/'}>
                  {supabase ? 'Get started' : 'Open Aajera Space’s'}{' '}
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
                    explore Aajera Space’s in demo mode.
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
          <PageCat page={page} />
          <h1>Aajera Space’s unavailable</h1>
          <p role="alert">{loadError}</p>
          <button className="primary" onClick={() => location.reload()}>
            Try again
          </button>
        </Card>
      </div>
    );
  const pending = !ready || (!store && !dbError);
  const live = store?.entries.filter((e) => e.status === 'published') || [];
  const readingStory = story;
  const clock = ready && store && (
    <StudyClock
      progressResetAt={profile.progressResetAt}
      owner={store.user}
      page={readingStory ? 'english' : page}
      path={readingStory ? 'general' :
        page.startsWith('learning/') ||
        page.startsWith('certifications/clf-c02/') ||
        page === 'knowledge-base'
          ? live.find(
              (e) =>
                e.kind === 'certifications' &&
                e.id.endsWith(':clf:path'),
            )?.id || profile.path
          : profile.path
      }
      sessions={profile.sessions}
      blocked={!!panel}
      sync={async (row) => {
        if (!mongo)
          return save({
            ...profile,
            sessions: mergeTime(profile.sessions, [row]),
          });
        const result = await request({ op: 'studyTime', progressResetAt: profile.progressResetAt, ...row });
        if (!result.session) return false;
        setProfile((prev) => ({
          ...prev,
          sessions: mergeTime(prev.sessions, [result.session]),
        }));
        celebrateStudy({
          ...profile,
          sessions: mergeTime(profile.sessions, [result.session]),
        });
        return true;
      }}
    />
  );
  if (readingStory) {
    return (
      <English
        clock={clock}
        dayEnd={dayEnd}
        finish={(completed) => {
          if (!completed) {
            try { sessionStorage.setItem(skipKey, String(dayEnd)); } catch {}
          }
          if (completed) {
            document.cookie = storyKey + '=' + dayEnd +
              '; Path=/; SameSite=Lax; Expires=' + new Date(dayEnd).toUTCString();
            if (page !== 'dashboard') navigateView('/');
          }
          setStory(false);
          window.scrollTo(0, 0);
        }}
      />
    );
  }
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
        provider: e.data.provider || 'Aajera Space’s',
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
  const currentStreak = progress.current;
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
  const destination = page.startsWith('admin/')
    ? 'admin'
    : page.startsWith('learning/')
      ? 'daily'
      : page === base + '/plan'
        ? 'roadmap'
        : page;
  const nav = navigation.find((item) => item.id === destination);
  const section = sections.find((item) => item.pages.includes(destination));
  const pageTitle = page.startsWith('admin/')
    ? title(page.slice(6))
    : page === base + '/plan'
      ? 'Cloud Practitioner study plan'
      : page.startsWith('learning/')
        ? 'Study day ' + page.split('/').at(-1)
        : nav?.label || 'Set up Aajera Space’s';
  const activities = Array.from({ length: period }, (_, index) => {
    const date = day(index - period + 1);
    return {
      date,
      minutes: profile.sessions
        .filter(
          (session) =>
            session.date === date && !session.id?.startsWith('sample-'),
        )
        .reduce((sum, session) => sum + session.minutes, 0),
    };
  });
  const ceiling = Math.max(
    60,
    Math.ceil(Math.max(...activities.map((item) => item.minutes)) / 60) * 60,
  );
  const dashboardDay = currentDay || initialDay;
  const dashboardDate = new Date(dashboardDay * 86400000).toLocaleDateString('en', {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  function activity() {
    return (
      <Card className="activity">
        <div className="card-heading">
          <div>
            <h2>Study activity</h2>
            <p>
              {activities.reduce((total, item) => total + item.minutes, 0)} min
              across all paths
            </p>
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
        navigateView('/' + base + '/plan') ||
          location.assign('/' + base + '/plan');
      else setMessage('Preferences saved.');
    }
  }

  const guided = path?.id.endsWith(':clf:path');
  const visiblePages = navigation.filter(
    (item) => item.id !== 'admin' || store?.admin,
  );
  const menu = sections.filter(
    (item) => item.group !== 'Manage' || store?.admin,
  );
  const matches = (item: (typeof navigation)[number]) =>
    [
      item.label,
      item.id,
      sections.find((s) => s.pages.includes(item.id))?.label || '',
    ]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase());
  const guide = store ? (
    <Guide {...{ page, profile, store, request, save, refresh }} />
  ) : dbError ? null : (
    <p>Loading study plan…</p>
  );
  async function logSession(duration: number) {
    if (!path) return false;
    const ok = await save({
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
    });
    if (ok) setMessage('Study session logged.');
    return ok;
  }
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
    if (page === 'knowledge-base')
      return store && <KnowledgeBase store={store} profile={profile} />;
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
          {managing && store.admin && !adminData ? (
            !dbError && <p role="status">Loading administration tools…</p>
          ) : (
            <LMS
              {...{ page, request, refresh, profile, save }}
              store={
                managing && adminData
                  ? {
                      ...store,
                      users: adminData.users,
                      entries: [...store.entries, ...adminData.entries],
                    }
                  : store
              }
            />
          )}
        </>
      ) : dbError ? null : (
        <p>Loading learning data…</p>
      );

    if (page === 'dashboard') {
      const lessonDay = schedule[nextStage]?.data.day || String(nextStage + 1);
      const paused = !!guided && !!profile.plan?.paused;
      const topic = !path
        ? 'Choose a course and build a study plan.'
        : nextStage >= 0
          ? (guided ? 'Day ' + lessonDay : 'Step ' + (nextStage + 1)) +
            ' · ' +
            path.stages[nextStage].replace(/^Day \d+ · /, '')
          : path.stages.length
            ? 'Roadmap complete'
            : 'Awaiting course material';
      return (
        <Home
          profile={profile}
          store={store}
          date={dashboardDate}
          day={dashboardDay}
          pending={pending}
          badges={progress.earned.size}
          streak={currentStreak}
          course={path?.name || ''}
          topic={topic}
          total={path?.stages.length || 0}
          count={completed.length}
          percent={percent}
          paused={paused}
          resume={
            !path
              ? '/certifications'
              : paused
                ? '/roadmap'
                : nextStage < 0
                  ? '/analytics'
                  : '/daily'
          }
          action={
            !path
              ? 'Choose a certification'
              : paused
                ? 'Resume plan'
                : nextStage < 0
                  ? 'View progress'
                  : guided
                    ? 'Continue lesson'
                    : 'Continue learning'
          }
          week={
            <Week
              sessions={profile.sessions}
              target={Math.max(1, profile.minutes)}
              busy={busy}
              log={path ? logSession : undefined}
            />
          }
          focus={<TopicFocus results={results} path={profile.path} />}
          companion={
            <>
              {store && !muted ? (
                <Catmate
                  {...{ profile, progress, save, busy }}
                  seed={currentDay}
                  entries={store.entries}
                />
              ) : (
                <Link href="/notifications">
                  View rewards & reminders <ArrowRight size={15} />
                </Link>
              )}
            </>
          }
          updates={
            <>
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
            </>
          }
          games={
            <div className="daily-extras">
              {store && <DailyGame entries={store.entries} />}
              {currentDay > 0 && (
                <AwsChallenge key={currentDay} day={currentDay} />
              )}
            </div>
          }
        />
      );
    }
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
                  {item.id.endsWith(':clf:path')
                    ? 'Guided course · 60 lessons with labs and practice exams'
                    : initialPaths.some((p) => p.id === item.id)
                      ? 'Self-directed outline · 4 milestones'
                      : item.stages.length + ' milestones'}
                </p>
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
                        navigateView('/goals') || location.assign('/goals');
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
              <Link className="secondary" href="/notes?tab=notes">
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
                <p>
                  Use the roadmap to track this self-directed path. No guided
                  lessons are available yet.
                </p>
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
            <h2>Add offline study</h2>
            <form
              onSubmit={async (event) => {
                event.preventDefault();
                void logSession(
                  Number(new FormData(event.currentTarget).get('minutes')),
                );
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
                  placeholder="Offline minutes"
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
          <PageCat page={page} start={5} count={1} />
          <form onSubmit={updatePreferences}>
            <label>
              Name
              <input
                name="name"
                defaultValue={profile.name}
                readOnly={mongo && !store?.manageLearners}
                pattern={
                  !supabase && (!mongo || store?.manageLearners)
                    ? 'aajera(banu)?'
                    : undefined
                }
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
      {panel === 'mobile' && (
        <button
          className="drawer-backdrop"
          aria-label="Dismiss navigation"
          onClick={() => setPanel('')}
        />
      )}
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
        <nav aria-label="Aajera Space’s navigation">
          {[...new Set(menu.map((item) => item.group))].map((group) => (
            <div className="nav-group" key={group}>
              <p>{group}</p>
              {menu
                .filter((item) => item.group === group)
                .map((item) => {
                  const id = item.pages[0];
                  const Icon = navigation.find((link) => link.id === id)!.icon;
                  return (
                    <Link
                      key={id}
                      href={href(id)}
                      title={item.label}
                      aria-label={item.label}
                      aria-current={section === item ? 'location' : undefined}
                      onClick={() => setPanel('')}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                      {section === item && (
                        <PawPrint
                          className="active-paw"
                          size={14}
                          fill="currentColor"
                        />
                      )}
                    </Link>
                  );
                })}
            </div>
          ))}
          <div className="nav-kittens">
            <PageCat page={page} start={3} count={2} />
          </div>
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
              <small>Aajera Space’s</small>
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
            <Link
              href={
                section && section.pages.length > 1
                  ? href(section.pages[0])
                  : '/'
              }
            >
              {section && section.pages.length > 1
                ? section.label
                : 'Aajera Space’s'}
            </Link>
            <ChevronRight size={14} />
            <span>{pageTitle}</span>
          </div>
          <div className="header-actions">
            {clock}
            <button
              className="search-button"
              onClick={() => setPanel('search')}
            >
              <Search size={16} />
              <span>Find a page</span>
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
        <main
          tabIndex={-1}
          key={page}
          className={page === 'dashboard' ? 'content study-home' : 'content'}
        >
          {page !== 'dashboard' &&
            !page.startsWith('learning/') &&
            !(page === 'daily' && guided) && (
              <div className="page-heading">
                <PageCat page={page} />
                <h1>{pageTitle}</h1>
              </div>
            )}
          {section && section.pages.length > 1 && (
            <nav className="section-links" aria-label={section.label}>
              {section.pages.map((id) => {
                const item = navigation.find((link) => link.id === id)!;
                return (
                  <Link
                    key={id}
                    href={href(id)}
                    aria-current={destination === id ? 'page' : undefined}
                  >
                    <item.icon size={16} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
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
          {!pending && page === 'notifications' && (
            <BadgeShelf
              {...{ profile, progress, save, busy }}
              seed={currentDay}
              entries={store?.entries || []}
            />
          )}
          {page === 'dashboard' && (
            <div style={{display:'flex', flexWrap:'wrap', gap:12, marginBottom:16}}>
              <button className="secondary" onClick={()=>setStory(true)}>Read today’s English story</button>
              <button className="secondary" onClick={()=>{
                try { sessionStorage.removeItem(skipKey); } catch {}
                document.cookie = storyKey + '=; Path=/; SameSite=Lax; Max-Age=0';
                window.location.reload();
              }}>Mark story unread</button>
            </div>
          )}
          {pending && page !== 'dashboard' ? (
            <div className="workspace-sync" role="status">
              <PawPrint size={18} /> Opening {pageTitle}…
            </div>
          ) : (
            renderPage()
          )}
          {!pending && page !== 'dashboard' && (
            <footer className="cat-break">
              <PageCat page={page} start={7} count={1} />
              <button
                type="button"
                onClick={(e) => {
                  const main = e.currentTarget.closest('main');
                  main?.scrollIntoView({ block: 'start' });
                  main?.focus({ preventScroll: true });
                }}
              >
                Back to top ↑
              </button>
              <PageCat page={page} start={8} count={1} />
            </footer>
          )}
        </main>
      </div>
      {celebration && !muted && !panel && (
        <Celebration message={celebration} close={() => celebrate('')} />
      )}
      <nav className="mobile-dock" aria-label="Quick navigation">
        {['dashboard', 'daily', 'assessments', 'notes'].map((id, i) => {
          const item = navigation.find((link) => link.id === id)!;
          return (
            <Link
              key={id}
              href={href(id)}
              aria-current={section?.pages[0] === id ? 'location' : undefined}
            >
              <item.icon size={19} />
              {['Home', 'Study', 'Practice', 'Notes'][i]}
            </Link>
          );
        })}
        <button
          onClick={() => {
            setCollapsed(false);
            setPanel('mobile');
          }}
        >
          <Menu size={19} />
          More
        </button>
      </nav>
      {panel === 'search' && (
        <div className="overlay" onClick={() => setPanel('')}>
          <section
            className="search-dialog card"
            role="dialog"
            aria-modal="true"
            aria-label="Search Aajera Space’s"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="row">
              <Search size={19} />
              <input
                ref={search}
                aria-label="Search pages"
                placeholder="Search Aajera Space’s pages…"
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
              {visiblePages.filter(matches).map(({ id, label, icon: Icon }) => (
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
              {!visiblePages.some(matches) && <p>No pages found.</p>}
            </div>
          </section>
        </div>
      )}
      {panel === 'notifications' && (
        <Card className="popover">
          <h2>Notifications</h2>
          {!muted && (
            <p>
              <CatMark /> {encouragement(progress, currentDay)}
            </p>
          )}
          <p>
            {progress.earned.size} badges earned
            {progress.next
              ? ' · ' +
                (progress.next[0] - progress.current) +
                ' more days to ' +
                progress.next[1]
              : ''}
          </p>
          <Link className="secondary" href="/notifications">
            Badges & reminders →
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
          <Link href="/welcome">Aajera Space’s home</Link>
          {(user || !supabase) && (
            <button
              className="secondary"
              onClick={async () => {
                if (!supabase) {
                  const response = await fetch('/api/session', {
                    method: 'DELETE',
                    headers: { 'X-Workspace-User': accountId },
                  });
                  if (!response.ok) return location.reload();
                  try {
                    localStorage.setItem(
                      'cloudpath-account-change',
                      String(Date.now()),
                    );
                  } catch {}
                }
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
