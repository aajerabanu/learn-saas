import './syllabus.css';
import { LessonTraining, TrainingMap } from './aws-training';
import {
  ExamSource,
  LabExtension,
  ScenarioPractice,
  practiceDay,
} from './foundation-practice';
import { ActivityCoach } from './activity-coach';
import { assignments } from './assignments';
import './study-plan.css';
import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link, { navigateView } from './workspace-link';
import { LessonReader } from './lesson-reader';
import { enrollmentDates } from './enrollment';
import { PageCat } from './little-cat';
import {
  BookOpen,
  FlaskConical,
  PenLine,
  ClipboardCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  X,
  Layers,
  NotebookPen,
} from 'lucide-react';
import './lesson-reader.css';
import { ArrowRight, Check, GraduationCap } from 'lucide-react';

import { rewards } from './streaks';
import { day, type Profile, type StudyPlan } from './model';
import { type Store, type Item } from './catalog';
import { base, insights, lessonPath, percent } from './insights';
import './test-room.css';
import { lines } from './catalog';
import { Player, Result, type RequestAction } from './player';
import { Tutor } from './tutor';
const SyllabusReader = dynamic(() => import('./syllabus-reader'), {
  ssr: false,
  loading: () => <p>Opening syllabus…</p>,
});
const examGuidePdf =
  '/syllabus/AWS-Certified-Cloud-Practitioner_Exam-Guide.pdf';
function External({ url, label }: { url: string; label: string }) {
  return (
    <a className="secondary" href={url} target="_blank" rel="noreferrer">
      {label} ↗
    </a>
  );
}
function Meter({ name, value }: { name: string; value: number | null }) {
  return (
    <div className="meter">
      <span>{name}</span>
      <progress value={value || 0} max={100} />
      <b>{value === null ? '—' : value + '%'}</b>
    </div>
  );
}
type Props = {
  page: string;
  store: Store;
  profile: Profile;
  save: (p: Profile) => Promise<boolean>;
  request: RequestAction;
  refresh: () => Promise<void>;
};
export function Guide({ page, store, profile, save, request, refresh }: Props) {
  const info = insights(store, profile);
  const {
    plan,
    cert,
    path,
    lessons,
    steps,
    complete,
    done,
    attempts,
    checks,
    domains,
    objectives,
    coverage,
    finishedLabs,
    labs,
    deck,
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
  } = info;
  const [showGuide, setShowGuide] = useState(false);
  const [minutes, setMinutes] = useState(
    profile.starts[path] ? profile.minutes : 120,
  );
  const [fast, accelerate] = useState(false);
  const [message, notify] = useState('');
  const [filter, search] = useState('');
  const [busy, lock] = useState(false);
  const [answer, reveal] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [attemptId, openAttempt] = useState('');
  const [testError, testWarning] = useState('');
  const [selection, setSelection] = useState({ day: '', index: 0 });
  const [note, setNote] = useState('');
  const [amount, log] = useState(1);
  const [module, choose] = useState('');
  const [category, setCategory] = useState('');
  const [group, groupBy] = useState('');
  const [event, setEvent] = useState('');
  const enrolled = !!profile.starts[path];
  const selected = enrolled && profile.path === path;
  const current = next?.data.day || '60';
  const schedule = useRef<HTMLDialogElement>(null);
  const [batch, setBatch] = useState<number | null>(null);
  const dates = propose(minutes >= 5 && minutes <= 480 ? minutes : 120, fast);
  const late = next && plan.dates[current] < day();
  const update = async (
    patch: Partial<StudyPlan>,
    changes: Partial<Profile> = {},
    text = 'Saved',
  ) => {
    lock(true);
    const success = await save({
      ...profile,
      ...changes,
      plan: { ...plan, ...patch },
    });
    lock(false);
    notify(success ? text : 'Could not save. Please retry.');
    return success;
  };
  const trainingTracker = {
    busy,
    records: plan.records,
    saveStatus: (key: string, value: string) => {
      void update(
        { records: { ...plan.records, [key]: value } },
        {},
        'Training progress saved',
      );
    },
  };
  async function record(kind: string, data: Item, id?: string) {
    lock(true);
    try {
      await request({ op: 'save', kind, data, id });
      await refresh();
      notify('Saved to ' + kind);
      setNote('');
    } catch (e) {
      notify((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const enrollment = async () => {
    const start = profile.starts[path] || day();
    if (
      await update(
        {
          dates: enrolled ? plan.dates : enrollmentDates(start),
          history: enrolled ? plan.history : [],
          paused: false,
          selected: '1',
        },
        {
          path,
          minutes: enrolled ? profile.minutes : 120,
          starts: { ...profile.starts, [path]: start },
        },
      )
    )
      navigateView('/' + base + '/plan') ||
        location.assign('/' + base + '/plan');
  };
  const overview = (
    <Link className="primary" href={'/' + base}>
      Explore CLF-C02 <ArrowRight size={16} />
    </Link>
  );
  const resume = (
    <Link
      className="primary"
      href={plan.paused ? '/' + base + '/plan' : lessonPath(current)}
    >
      {plan.paused
        ? 'Resume plan'
        : next
          ? 'Study day ' + current
          : 'Review final lesson'}{' '}
      <ArrowRight size={16} />
    </Link>
  );
  const reminders = (
    <div className="actions">
      {checks[0] && Number(checks[0].score) < 70 && (
        <Link className="secondary" href="/revision">
          Revisit{' '}
          {checks[0].questions.find((q, i) => checks[0].grades[i] === false)
            ?.topic || 'missed topics'}
        </Link>
      )}
      {due.length > 0 && (
        <Link className="secondary" href="/revision">
          {due.length} reviews due
        </Link>
      )}
      {target && (
        <Link href="/career-path" className="secondary">
          Exam · {target}
        </Link>
      )}
      {page !== 'roadmap' &&
        page !== base + '/plan' &&
        (late || plan.paused || urgent) && (
          <Link className="secondary" href={'/' + base + '/plan'}>
            Review schedule
          </Link>
        )}
    </div>
  );
  const sessions = profile.sessions.filter((s) => s.path === path);
  const time = (from: string) =>
    Math.round(
      sessions
        .filter((s) => s.date >= from && s.date <= day())
        .reduce((n, s) => n + s.minutes, 0) / 6,
    ) / 10;
  const sequence = info
    .live('career')
    .sort((a, b) => +a.data.order - Number(b.data.order));
  const recommended = sequence.find(
    (e) =>
      !plan.achievements[e.data.order] && !e.data.level.includes('Optional'),
  );
  const dashboard = page === 'dashboard';
  function render() {
    if (!cert && page !== 'community' && page !== 'learning-hub')
      return dashboard ? null : <p>CLF-C02 is currently unavailable.</p>;
    if (dashboard && plan.achievements['1'])
      return (
        <Link className="card actions" href="/career-path">
          {recommended && (
            <b className="step-number">
              {recommended.data.order.padStart(2, '0')}
            </b>
          )}
          <h2>
            {recommended
              ? 'Up next · ' + recommended.data.title
              : 'Career path complete'}
          </h2>
          <ArrowRight size={18} />
        </Link>
      );
    if (dashboard)
      return (
        <section className="card actions recommended-step">
          <b className="step-number">01</b>
          <h2>
            {selected
              ? 'CLF-C02 · ' +
                complete +
                '/60 days · ' +
                readiness +
                '% readiness'
              : 'Start with AWS Cloud Practitioner'}
          </h2>
          {selected ? reminders : overview}
          {selected && (
            <Link className="secondary" href={'/' + base + '/readiness'}>
              Readiness
            </Link>
          )}
        </section>
      );
    if (page === 'notifications')
      return (
        <section className="card stack">
          <h2>Study reminders</h2>
          {reminders}
          {selected ? resume : overview}
          {weak.length > 0 && attempts.length > 0 && (
            <p>Recommended focus · {weak[0].title}</p>
          )}
          {profile.goals
            .filter((g) => !g.done)
            .map((g) => (
              <p key={g.id}>
                {g.date} · {g.title}
              </p>
            ))}
          {Object.entries(plan.records)
            .filter(([k]) => k.startsWith('event:'))
            .map(([k, v]) => (
              <p key={k}>
                {v} · {k.slice(6)}
              </p>
            ))}
        </section>
      );
    if (page === 'career-path') {
      return (
        <>
          <section className="card stack">
            <h2>AWS DevOps Engineer</h2>
            <p>
              Aajera Space’s suggested order. The foundational exam is optional.
              Build hands-on experience before professional certification.
            </p>
            <strong>
              Next recommendation · {recommended?.data.title || 'Path complete'}
            </strong>
          </section>
          {sequence.map(({ data: d, id }) => (
            <section
              className={
                'card stack ' +
                (recommended?.id === id ? 'recommended-step' : '')
              }
              key={id}
            >
              <div className="row">
                <b className="step-number">{d.order.padStart(2, '0')}</b>
                <div>
                  {recommended?.id === id && (
                    <strong className="step-label">
                      {d.order === '1' ? 'Start here' : 'Up next'}
                    </strong>
                  )}
                  {plan.achievements[d.order] && (
                    <strong className="step-label">Completed</strong>
                  )}
                  <small>
                    {d.level} · {d.duration}
                  </small>
                </div>
              </div>
              <h2>{d.title}</h2>
              <p>{d.skills}</p>
              <p>Before starting · {d.prerequisites}</p>
              <Meter
                name="Progress"
                value={
                  plan.achievements[d.order]
                    ? 100
                    : d.order === '1'
                      ? percent(complete, 60)
                      : 0
                }
              />
              <form
                className="actions"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget);
                  void update({
                    selected: d.order,
                    targets: {
                      ...plan.targets,
                      [d.order]: String(form.get('target')),
                    },
                    achievements: {
                      ...plan.achievements,
                      [d.order]: String(form.get('passed')),
                    },
                  });
                }}
              >
                <label>
                  Target date
                  <input
                    name="target"
                    type="date"
                    defaultValue={plan.targets[d.order]}
                  />
                </label>
                <label>
                  Earned on
                  <input
                    name="passed"
                    type="date"
                    max={day()}
                    defaultValue={plan.achievements[d.order]}
                  />
                </label>
                <button className="secondary" disabled={busy}>
                  {plan.selected === d.order ? 'Save dates' : 'Select & save'}
                </button>
                {d.order === '1' && overview}
              </form>
            </section>
          ))}
        </>
      );
    }
    if (page === base)
      return (
        <>
          <section className="hero">
            <div className="hero-content">
              <div className="hero-label">
                {cert?.data.version} · Foundational
              </div>
              <h2>{cert?.data.title}</h2>
              <p>60 days · 2 hours a day · Beginner</p>
              {enrolled ? (
                <div className="hero-progress">
                  <div>{complete} of 60 lessons complete</div>
                  <progress
                    aria-label="Lessons completed"
                    max="60"
                    value={complete}
                  />
                </div>
              ) : (
                <p>Not enrolled</p>
              )}
              {selected ? (
                resume
              ) : (
                <button
                  disabled={busy}
                  className="primary"
                  onClick={enrollment}
                >
                  {enrolled
                    ? 'Switch to this path'
                    : 'Enroll in the 60-day plan'}
                </button>
              )}
            </div>
            <GraduationCap className="study-cat" strokeWidth={1} />
          </section>
          <div className="stats">
            {[
              ['Exam duration', '90 min'],
              ['Questions', '65'],
              ['Standard fee', '$100 USD'],
              ['Passing score', '700 / 1000'],
            ].map(([label, value]) => (
              <div key={label} className="card stat">
                {label}
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <section className="card stack">
            <div className="buddy-row">
              <h2>Plan your certification</h2>
              <PageCat page="certifications" start={5} count={1} />
            </div>
            <p>
              Valid for three years. Local taxes and exchange rates can affect
              the fee. Aajera Space’s practice percentages use a different scale from
              AWS exam scores.
            </p>
            <div className="actions">
              <External
                url="https://aws.amazon.com/certification/certified-cloud-practitioner/"
                label="Official certification"
              />
              <Link className="secondary" href={'/' + base + '/syllabus'}>
                View syllabus
              </Link>
              <Link className="secondary" href={'/' + base + '/plan'}>
                Study plan
              </Link>
              <Link className="secondary" href="/labs?path=clf-c02">
                Practice labs
              </Link>
              <Link className="secondary" href="/mock-exams?path=clf-c02">
                Mock exams
              </Link>
              <Link className="secondary" href={'/' + base + '/readiness'}>
                Check readiness
              </Link>
              <Link href="/career-path" className="secondary">
                Set exam date
              </Link>
            </div>
          </section>
        </>
      );
    if (page === base + '/syllabus') {
      function dayLinks(items: typeof lessons) {
        return (
          <div className="outline-days">
            {items.map(({ data: l }) => {
              const label =
                l.title +
                (done(l.day)
                  ? ' · Completed'
                  : next?.data.day === l.day
                    ? ' · Up next'
                    : '');
              return (
                <Link
                  href={lessonPath(l.day)}
                  key={l.day}
                  aria-label={label}
                  title={label}
                  aria-current={next?.data.day === l.day ? 'step' : undefined}
                >
                  {done(l.day) && <Check size={12} />}
                  {l.day}
                </Link>
              );
            })}
          </div>
        );
      }
      return (
        <>
          <div className="actions outline-actions">
            <button
              className={showGuide ? 'secondary' : 'primary'}
              aria-pressed={!showGuide}
              onClick={() => setShowGuide(false)}
            >
              One-page syllabus
            </button>
            <button
              className={showGuide ? 'primary' : 'secondary'}
              aria-pressed={showGuide}
              onClick={() => setShowGuide(true)}
            >
              Official AWS PDF
            </button>
            {!showGuide && (
              <button className="secondary" onClick={() => window.print()}>
                Print / Save PDF
              </button>
            )}
          </div>
          {showGuide ? (
            <SyllabusReader file={examGuidePdf} />
          ) : (
            <article className="course-outline">
              <header>
                <div>
                  <strong>CLF-C02 · Foundational</strong>
                  <h2>AWS Certified Cloud Practitioner</h2>
                </div>
                <b>
                  {complete} / {lessons.length} days complete
                </b>
              </header>
              <p>
                Aajera Space’s study outline based on the AWS exam guide. Percentages
                show exam weight. Select a day to open its lesson. A check marks
                a completed day.
              </p>
              <div className="outline-intro">
                <div>
                  <b>Foundation week</b>
                  <br />
                  Computers, networking, Linux and troubleshooting
                </div>
                {dayLinks(lessons.filter((l) => +l.data.day <= 7))}
              </div>
              {domains.map((d) => (
                <section key={d.domain}>
                  <h3>
                    {d.domain}. {d.title}
                    <span>{d.weight}%</span>
                  </h3>
                  {objectives
                    .filter((o) => o.data.objective.startsWith(d.domain + '.'))
                    .map((o) => (
                      <div className="outline-row" key={o.data.objective}>
                        <b>{o.data.objective}</b>
                        <a
                          href={o.data.url}
                          target="_blank"
                          rel="noreferrer"
                          title={
                            'AWS guide · ' +
                            o.coverage +
                            '% complete' +
                            (o.score === null
                              ? ''
                              : ' · Practice ' + o.score + '%')
                          }
                        >
                          {o.data.title}
                        </a>
                        {dayLinks(o.linked)}
                      </div>
                    ))}
                </section>
              ))}
              <small>
                Source · AWS Certified Cloud Practitioner Exam Guide (CLF-C02).
                Lesson order and day numbers are specific to Aajera Space’s.
              </small>
            </article>
          )}
          <div className="actions outline-actions">
            <External label="Online exam guide" url={cert!.data.url} />
            <External
              label="In-scope services"
              url="https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html"
            />
            <External
              label="Concepts"
              url="https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-technologies-concepts.html"
            />
          </div>
        </>
      );
    }
    if (page === base + '/plan' || page === 'roadmap') {
      const format = (date?: string) =>
        date
          ? new Date(date + 'T12:00:00').toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          : 'Unscheduled';
      const remaining = Object.keys(dates);
      const finish = remaining
        .map((n) => plan.dates[n])
        .filter(Boolean)
        .sort()
        .at(-1);
      const changed = remaining.filter((n) => dates[n] !== plan.dates[n]);
      const visible = lessons.filter(
        ({ data: d }) =>
          (!module || d.module === module) &&
          d.title.toLowerCase().includes(filter.trim().toLowerCase()),
      );
      const pages = Math.ceil(visible.length / 10);
      const index = Math.min(
        batch ??
          Math.max(
            0,
            Math.floor(visible.findIndex((l) => l.data.day === current) / 10),
          ),
        Math.max(0, pages - 1),
      );
      const rate = Math.round((100 * complete) / Math.max(1, lessons.length));
      const valid = minutes >= 5 && minutes <= 480 && Number.isInteger(minutes);
      const title = (s: string) => s.replace(/^Day \d+\s*·\s*/i, '');
      return (
        <div className="plan-view">
          <section className="plan-summary">
            <div className="plan-next">
              <span className="plan-tag">
                <BookOpen size={16} /> CLF-C02 ·{' '}
                {plan.paused
                  ? 'Paused'
                  : next
                    ? 'Day ' + current + ' of ' + lessons.length
                    : 'Plan complete'}
              </span>
              <h2>
                {next
                  ? title(
                      lessons.find((l) => l.data.day === current)?.data.title ||
                        next.data.title,
                    )
                  : 'All lessons complete'}
              </h2>
              <div className="actions">
                {!selected ? (
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={enrollment}
                  >
                    Activate CLF-C02
                  </button>
                ) : (
                  <>
                    {!plan.paused && resume}
                    {next && (
                      <button
                        className={plan.paused ? 'primary' : 'secondary'}
                        disabled={busy}
                        onClick={() => update({ paused: !plan.paused })}
                      >
                        {plan.paused ? 'Resume learning' : 'Pause plan'}
                      </button>
                    )}
                  </>
                )}
                <PageCat page="roadmap" start={5} count={1} />
              </div>
            </div>
            <div className="plan-stats">
              <div className="plan-progress">
                <strong
                  style={{
                    background:
                      'conic-gradient(var(--accent) ' +
                      rate +
                      '%, var(--soft) 0)',
                  }}
                >
                  <span>{rate}%</span>
                </strong>
                <div>
                  <b>
                    {complete} of {lessons.length} lessons
                  </b>
                  <small>{coverage}% syllabus coverage</small>
                </div>
              </div>
              <div className="plan-stat">
                <Clock3 size={16} />
                Daily goal <b>{profile.minutes} min</b>
              </div>
              <div className="plan-stat">
                <CalendarDays size={16} />
                Last lesson <b>{next ? format(finish) : 'Complete'}</b>
              </div>
              {selected && (
                <button
                  className="secondary"
                  onClick={() => {
                    setMinutes(profile.minutes);
                    accelerate(
                      plan.history[0]?.endsWith('accelerated') || false,
                    );
                    schedule.current?.showModal();
                  }}
                >
                  {next ? 'Adjust schedule' : 'Schedule history'}
                </button>
              )}
            </div>
          </section>
          {(late || urgent) && next && (
            <p className="notice">
              {late
                ? 'Your next lesson is overdue. Adjust the schedule to start again today. '
                : ''}
              {urgent
                ? 'Your exam is close. The preview prioritizes weaker domains.'
                : ''}
            </p>
          )}
          {reminders}
          <dialog
            ref={schedule}
            className="plan-dialog"
            aria-labelledby="schedule-heading"
          >
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!valid || busy) return;
                if (
                  await update(
                    {
                      dates: { ...plan.dates, ...dates },
                      paused: false,
                      history: [
                        day() +
                          ' · ' +
                          minutes +
                          ' min/day · ' +
                          (fast ? 'accelerated' : 'standard'),
                        ...plan.history,
                      ],
                    },
                    { minutes },
                    'Schedule updated',
                  )
                )
                  schedule.current?.close();
              }}
            >
              <header>
                <h2 id="schedule-heading">
                  {next ? 'Adjust schedule' : 'Schedule history'}
                </h2>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Close schedule"
                  onClick={() => schedule.current?.close()}
                >
                  <X size={20} />
                </button>
              </header>
              <div className="plan-body">
                {next && (
                  <>
                    <label>
                      Minutes per day
                      <input
                        type="number"
                        required
                        min={5}
                        max={480}
                        value={minutes || ''}
                        onChange={(e) => setMinutes(Number(e.target.value))}
                      />
                    </label>
                    <div className="plan-presets">
                      {[30, 60, 90, 120].map((n) => (
                        <button
                          type="button"
                          key={n}
                          className={minutes === n ? 'primary' : 'secondary'}
                          aria-pressed={minutes === n}
                          onClick={() => setMinutes(n)}
                        >
                          {n} min
                        </button>
                      ))}
                    </div>
                    {Number(checks[0]?.score) >= 90 && (
                      <label className="checkbox">
                        <input
                          type="checkbox"
                          checked={fast}
                          onChange={(e) => accelerate(e.target.checked)}
                        />
                        Accelerate to 90 minutes per lesson
                      </label>
                    )}
                    {valid ? (
                      <div className="plan-preview" aria-live="polite">
                        <small>
                          {remaining.length} lessons left · Starting today
                        </small>
                        <b>
                          Last lesson ·{' '}
                          {format(Object.values(dates).sort().at(-1))}
                        </b>
                        <span>
                          {changed.length
                            ? changed.length + ' lesson dates will change'
                            : 'No lesson dates will change'}
                        </span>
                      </div>
                    ) : (
                      <p>Enter 5 to 480 whole minutes.</p>
                    )}
                    {valid && changed.length > 0 && (
                      <details>
                        <summary>Compare changed dates</summary>
                        {changed.map((n) => (
                          <div className="plan-compare" key={n}>
                            <b>Day {n}</b>
                            <span>{format(plan.dates[n])}</span>
                            <ArrowRight size={14} />
                            <span>{format(dates[n])}</span>
                          </div>
                        ))}
                      </details>
                    )}
                  </>
                )}
                {!!plan.history.length && (
                  <details open={!next}>
                    <summary>Previous schedules</summary>
                    {plan.history.map((s, i) => (
                      <p key={i}>{s}</p>
                    ))}
                  </details>
                )}
              </div>
              {next && (
                <footer>
                  <button
                    className="secondary"
                    type="button"
                    onClick={() => schedule.current?.close()}
                  >
                    Cancel
                  </button>
                  <button className="primary" disabled={busy || !valid}>
                    {busy
                      ? 'Saving…'
                      : plan.paused
                        ? 'Apply and resume'
                        : 'Apply schedule'}
                  </button>
                </footer>
              )}
            </form>
          </dialog>
          <section className="plan-list">
            <header>
              <h2>
                Lessons <small>{visible.length}</small>
              </h2>
              <input
                type="search"
                aria-label="Find a topic"
                placeholder="Find a topic"
                value={filter}
                onChange={(e) => {
                  search(e.target.value);
                  setBatch(0);
                }}
              />
              <select
                aria-label="Module"
                value={module}
                onChange={(e) => {
                  choose(e.target.value);
                  setBatch(0);
                }}
              >
                <option value="">All modules</option>
                {info
                  .live('modules')
                  .filter((e) => e.data.path === path)
                  .map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.data.title}
                    </option>
                  ))}
              </select>
            </header>
            {pages > 1 && (
              <div className="plan-ranges">
                {Array.from({ length: pages }, (_, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={i === index}
                    onClick={() => setBatch(i)}
                  >
                    {filter || module ? '' : 'Days '}
                    {i * 10 + 1}–{Math.min(visible.length, i * 10 + 10)}
                  </button>
                ))}
              </div>
            )}
            {!visible.length && (
              <p>
                No matching lessons.{' '}
                <button
                  className="secondary"
                  onClick={() => {
                    choose('');
                    search('');
                    setBatch(null);
                  }}
                >
                  Clear filters
                </button>
              </p>
            )}
            {visible
              .slice(index * 10, index * 10 + 10)
              .map(({ data: d, id }) => (
                <Link
                  className="plan-row"
                  key={id}
                  href={lessonPath(d.day)}
                  aria-current={next && d.day === current ? 'step' : undefined}
                >
                  <span className="plan-number">
                    {done(d.day) ? (
                      <Check size={17} aria-label="Completed" />
                    ) : (
                      d.day.padStart(2, '0')
                    )}
                  </span>
                  <b>{title(d.title)}</b>
                  <small>
                    {done(d.day)
                      ? 'Completed'
                      : d.day === current
                        ? plan.dates[d.day] === day()
                          ? 'Today · '
                          : 'Up next · '
                        : ''}
                    {!done(d.day) && format(plan.dates[d.day])}
                  </small>
                  <ChevronRight size={17} />
                </Link>
              ))}
          </section>
        </div>
      );
    }
    if (page.startsWith('learning/') || page === 'daily') {
      const n = page === 'daily' ? current : page.split('/').at(-1)!;
      const lesson = lessons.find((l) => l.data.day === n);
      const step = steps.find((e) => e.data.day === n);
      if (!lesson || !step) return <p>Lesson unavailable.</p>;
      const d = lesson.data;
      const simulation = n === '57' || n === '59' || n === '60';
      const labels = ['Theory', 'Lab', 'Assignment', 'Assessment'];
      const durations = simulation ? [10, 10, 10, 90] : [55, 30, 20, 15];
      const saved = plan.assignments?.[n] || '';
      const response = drafts[n] ?? saved;
      const previous = plan.checklists[n] || [];
      const legacy = simulation
        ? [
            'Review exam instructions · 5 min',
            'Set time checkpoints · 5 min',
            '',
            'Timed mock · 90 min',
          ]
        : [
            'Theory · 40 min',
            'Practice · 30 min',
            '',
            'Knowledge check · 15 min',
          ];
      const marked = labels.filter(
        (label, i) => previous.includes(label) || previous.includes(legacy[i]),
      );
      const extra = practiceDay(n);
      const lab = labs.find((l) => l.data.day === n)?.data;
      const review: Item = {
        '7': 'Module review · Days 1–7',
        '14': 'Module review · Days 8–14',
        '24': 'Module review · Days 15–24',
        '45': 'Module review · Days 25–45',
        '51': 'Module review · Days 46–51',
        '52': 'Domain 1',
        '53': 'Domain 2',
        '54': 'Domain 3',
        '55': 'Applied scenarios',
        '56': 'Domain 4',
        '57': 'Mock 1',
        '59': 'Mock 2',
        '60': 'Mock 6',
      };
      const exam = info
        .live(simulation ? 'mock-exams' : 'assessments')
        .find(
          (e) =>
            e.data.path === path &&
            (simulation
              ? e.data.title.endsWith(review[n])
              : e.data.day === n && e.data.title.endsWith('Knowledge check')),
        );
      const history = store.attempts.filter(
        (a) => a.owner === store.user && a.exam.id === exam?.id,
      );
      const pending = history.find((a) => !a.finished);
      const latest = history
        .filter((a) => a.finished)
        .sort((a, b) => b.finished - a.finished)[0];
      const playing = history.find((a) => a.id === attemptId);
      const count = lines(exam?.data.questions).length;
      function showAttempt(id: string) {
        openAttempt(id);
        requestAnimationFrame(() =>
          document
            .getElementById(id ? 'test-room' : 'activity-picker')
            ?.scrollIntoView({ block: 'start' }),
        );
      }
      async function launch() {
        if (!exam || busy) return;
        if (pending) return showAttempt(pending.id);
        lock(true);
        testWarning('');
        try {
          const result = await request({
            op: 'start',
            kind: exam.kind,
            id: exam.id,
          });
          await refresh();
          showAttempt(result.id);
        } catch (error) {
          await refresh().catch(() => {});
          testWarning(
            error instanceof Error
              ? error.message
              : 'Unable to load the test. Try again.',
          );
        } finally {
          lock(false);
        }
      }
      if (playing)
        return (
          <div id="test-room">
            {playing.finished ? (
              <>
                <button className="secondary" onClick={() => showAttempt('')}>
                  <ChevronLeft size={16} /> Back to day {n}
                </button>
                <Result a={playing} request={request} />
              </>
            ) : (
              <Player
                key={playing.id}
                attempt={playing}
                request={request}
                refresh={refresh}
                close={() => showAttempt('')}
              />
            )}
          </div>
        );
      const completeLesson = () => {
        const ids = profile.finishedSteps || [];
        const reviews = { ...plan.reviews };
        if (!done(n))
          for (const c of deck.filter((c) => c.n === n))
            reviews[c.id] ??= { date: day(1), level: 0 };
        void update(
          { reviews },
          {
            finishedSteps: done(n)
              ? ids.filter((id) => id !== step.id)
              : [...ids, step.id],
          },
        );
      };

      const active = selection.day === n ? selection.index : 0;
      const icons = [BookOpen, FlaskConical, PenLine, ClipboardCheck];
      const title = d.title.replace(/^Day \d+ · /, '');
      const changeActivity = (index: number) => {
        setSelection({ day: n, index });
        document
          .getElementById('activity-picker')
          ?.scrollIntoView({ block: 'nearest' });
      };
      return (
        <div className="lesson-room" key={n}>
          <header className="lesson-banner">
            <div className="lesson-navigation">
              <Link href={'/' + base + '/plan'}>
                <CalendarDays size={16} />
                Day {n} of 60
              </Link>
              <span>
                CLF-C02 ·{' '}
                {d.objective === '0'
                  ? 'Foundations'
                  : 'Objective ' + d.objective}
              </span>
              <div>
                {+n > 1 && (
                  <Link href={lessonPath(+n - 1)} aria-label="Previous day">
                    <ChevronLeft size={17} />
                  </Link>
                )}
                {+n < 60 && (
                  <Link href={lessonPath(+n + 1)}>
                    Next day <ChevronRight size={16} />
                  </Link>
                )}
              </div>
            </div>
            <div className="lesson-cat-title">
              <h1>{n === '1' ? 'How computers and servers work' : title}</h1>
              <PageCat page={'lesson' + n} count={2} />
            </div>
            <div className="lesson-meta">
              <Clock3 size={15} />2 hours{' '}
              <progress
                max={4}
                value={marked.length}
                aria-label="Activities completed"
              />
              {marked.length} of 4 complete
            </div>
          </header>
          <nav id="activity-picker" aria-label="Daily activities">
            {labels.map((label, i) => {
              const Icon = marked.includes(label) ? Check : icons[i];
              return (
                <button
                  key={label}
                  aria-pressed={active === i}
                  onClick={() => changeActivity(i)}
                >
                  <Icon size={19} />
                  <strong>{label}</strong>
                  <small>{durations[i]} min</small>
                </button>
              );
            })}
          </nav>
          <div className="lesson-columns">
            <article className="card reading-panel">
              <div className="buddy-row">
                <div className="reading-kicker">
                  0{active + 1} / 04 · {labels[active]}
                </div>
                <PageCat page={'lesson' + n} start={3 + active} count={1} />
              </div>
              {active !== 3 && (
                <LessonTraining day={n} tracking={trainingTracker} />
              )}
              {active === 0 && (
                <>
                  <LessonReader body={d.body} first={n === '1'} />
                  <div className="actions">
                    <External url={d.url} label="Official reading" />
                  </div>
                </>
              )}
              {active === 1 && (
                <>
                  <h2>{lab?.title.split(' · ').pop() || 'Lab'}</h2>
                  <ExamSource day={n} />
                  {lab ? (
                    <>
                      <p>{lab.prerequisites}</p>
                      <ol>
                        {lab.steps
                          .split('\n')
                          .filter(Boolean)
                          .map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                      </ol>
                      {lab.challenge && (
                        <div className="aws-case">
                          <strong>CLF-C02 challenge</strong>
                          <p>{lab.challenge}</p>
                          <details>
                            <summary>Check your reasoning</summary>
                            <p>{lab.solution}</p>
                          </details>
                        </div>
                      )}
                      <LabExtension day={n} />
                      <div className="actions">
                        <Link
                          className="secondary"
                          href={
                            '/labs?find=' +
                            encodeURIComponent('Day ' + n + ' ·')
                          }
                        >
                          Open lab &amp; add evidence
                        </Link>
                      </div>
                    </>
                  ) : (
                    <p>Lab unavailable for this day.</p>
                  )}
                </>
              )}
              {active === 2 && (
                <>
                  <h2>Write your response</h2>
                  <ExamSource day={n} />
                  <p>{d.starterTask || assignments[n]}</p>
                  {d.rubric && (
                    <div className="aws-case">
                      <strong>Before you submit</strong>
                      <p>{d.rubric}</p>
                    </div>
                  )}
                  {d.starterTask && (
                    <details>
                      <summary>Original foundation exercise</summary>
                      <p>{assignments[n]}</p>
                    </details>
                  )}
                  {extra && !d.starterTask && (
                    <div className="aws-case">
                      <strong>{extra.topic}</strong>
                      <p>{extra.task}</p>
                    </div>
                  )}
                  <label>
                    Your answer
                    <textarea
                      rows={5}
                      maxLength={2000}
                      value={response}
                      onChange={(e) =>
                        setDrafts({ ...drafts, [n]: e.target.value })
                      }
                    />
                  </label>
                  <div className="actions">
                    <button
                      className="secondary"
                      disabled={busy || !response.trim() || response === saved}
                      onClick={() =>
                        update(
                          {
                            assignments: { ...plan.assignments, [n]: response },
                            checklists: {
                              ...plan.checklists,
                              [n]: Array.from(
                                new Set([...marked, 'Assignment']),
                              ),
                            },
                          },
                          {},
                          'Assignment saved',
                        )
                      }
                    >
                      Save assignment
                    </button>
                    <small role="status">
                      {response !== saved
                        ? 'Unsaved changes'
                        : saved
                          ? 'Answer saved'
                          : 'Up to 2,000 characters'}
                    </small>
                  </div>
                </>
              )}
              {active === 3 && (
                <>
                  <section className="test-launch">
                    {d.examFocus && (
                      <small>
                        CLF-C02 practice · {d.examFocus} · Original questions
                      </small>
                    )}
                    <h2>
                      {simulation ? review[n] : 'Day ' + n + ' knowledge check'}
                    </h2>
                    {exam ? (
                      <>
                        <div className="test-facts">
                          <div>
                            <ClipboardCheck size={18} />
                            <b>{count}</b>Questions
                          </div>
                          <div>
                            <Clock3 size={18} />
                            <b>
                              {+exam.data.minutes
                                ? exam.data.minutes + ' min'
                                : 'Untimed'}
                            </b>
                            Time limit
                          </div>
                          <div>
                            <GraduationCap size={18} />
                            <b>{exam.data.pass}%</b>Pass mark
                          </div>
                        </div>
                        <p>
                          {pending
                            ? Object.values(pending.answers).filter(Boolean)
                                .length +
                              ' of ' +
                              count +
                              ' answered. Continue your saved attempt.'
                            : simulation
                              ? 'The timer starts immediately and keeps running if you leave.'
                              : 'Your answers save as you go. Submit to see your score and review mistakes.'}
                        </p>
                        <div className="actions">
                          <button
                            className="primary"
                            onClick={launch}
                            disabled={busy || !count}
                          >
                            {busy
                              ? 'Please wait…'
                              : pending
                                ? 'Resume test'
                                : latest
                                  ? 'Retake test'
                                  : 'Start test'}{' '}
                            <ArrowRight size={17} />
                          </button>
                          {latest && (
                            <button
                              className="secondary"
                              disabled={busy}
                              onClick={() => showAttempt(latest.id)}
                            >
                              Review last attempt ·{' '}
                              {latest.score === null
                                ? 'Pending'
                                : latest.score + '%'}
                            </button>
                          )}
                        </div>
                        {testError && <p role="alert">{testError}</p>}
                      </>
                    ) : (
                      <Link
                        className="secondary"
                        href={simulation ? '/mock-exams' : '/assessments'}
                      >
                        Browse available tests
                      </Link>
                    )}
                  </section>
                  {extra && (
                    <details className="test-extra">
                      <summary>
                        <Layers size={17} />
                        Optional warm-up · {extra.questions.length} ungraded
                        questions
                      </summary>
                      <ScenarioPractice key={n} day={n} />
                    </details>
                  )}
                  {review[n] && (
                    <Link
                      className="secondary"
                      href={
                        '/assessments?find=' +
                        encodeURIComponent(
                          simulation
                            ? 'Day ' + n + ' · Knowledge check'
                            : review[n],
                        )
                      }
                    >
                      {simulation
                        ? 'Optional knowledge check'
                        : 'Extra practice · ' + review[n]}
                    </Link>
                  )}
                  <details className="test-extra">
                    <summary>
                      <BookOpen size={17} />
                      Review AWS training
                    </summary>
                    <LessonTraining day={n} tracking={trainingTracker} />
                  </details>
                </>
              )}
              <footer>
                <label className="checkbox">
                  <input
                    type="checkbox"
                    disabled={busy}
                    checked={marked.includes(labels[active])}
                    onChange={(e) =>
                      update({
                        checklists: {
                          ...plan.checklists,
                          [n]: e.target.checked
                            ? [...marked, labels[active]]
                            : marked.filter((t) => t !== labels[active]),
                        },
                      })
                    }
                  />
                  {labels[active]} complete
                </label>
                {active < 3 ? (
                  <button
                    className="primary"
                    onClick={() => {
                      changeActivity(active + 1);
                      document
                        .getElementById('activity-picker')
                        ?.scrollIntoView({ block: 'start' });
                    }}
                  >
                    Next · {labels[active + 1]} <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    className="secondary"
                    disabled={busy}
                    onClick={enrolled ? completeLesson : enrollment}
                  >
                    {!enrolled
                      ? 'Enroll to track progress'
                      : done(n)
                        ? 'Reopen lesson'
                        : 'Complete lesson'}
                  </button>
                )}
              </footer>
            </article>
            <aside className="lesson-aids">
              <div className="card">
                <div className="tool-heading">
                  <h2>Study tools</h2>
                  <PageCat page={'lesson' + n} start={2} count={1} />
                </div>
                {active === 0 && (
                  <ActivityCoach
                    key={'theory' + n}
                    activity="Theory"
                    day={n}
                    request={request}
                    context={d.title}
                    tip={d.body
                      .split('## Key concepts')[0]
                      .replace(/#/g, '')
                      .trim()}
                  />
                )}
                {active === 1 && lab && (
                  <ActivityCoach
                    key={'lab' + n}
                    activity="Lab"
                    day={n}
                    request={request}
                    context={[
                      lab.title,
                      lab.prerequisites,
                      lab.steps,
                      extra?.lab,
                    ].join('\n')}
                    tip={lab.steps.split('\n')[0]}
                  />
                )}
                {active === 2 && (
                  <ActivityCoach
                    key={'assignment' + n}
                    activity="Assignment"
                    day={n}
                    request={request}
                    context={[
                      d.starterTask || assignments[n],
                      extra?.task,
                    ].join(' ')}
                    draft={response}
                    tip="Identify the decision, give a reason and describe how you would check it."
                  />
                )}
                {active === 3 && (
                  <ActivityCoach
                    key={'assessment' + n}
                    activity="Assessment"
                    day={n}
                    request={request}
                    context={d.title}
                    tip="Close your notes and explain the main concept aloud. Then try the flashcards in Study tools."
                  />
                )}
                <details>
                  <summary>
                    <Layers size={17} />
                    Flashcards
                  </summary>
                  {deck
                    .filter((c) => c.n === n)
                    .map((c) => (
                      <details key={c.id}>
                        <summary>{c.front}</summary>
                        {c.back}
                      </details>
                    ))}
                </details>
                <details>
                  <summary>
                    <NotebookPen size={17} />
                    Notes &amp; bookmark
                  </summary>
                  <div className="stack">
                    <label>
                      Revision notes
                      <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </label>
                    <div className="actions">
                      <button
                        className="secondary"
                        disabled={busy || !note.trim()}
                        onClick={() =>
                          record('notes', {
                            title: d.title,
                            lesson: lesson.id,
                            body: note,
                          })
                        }
                      >
                        Save note
                      </button>
                      <button
                        className="secondary"
                        disabled={busy}
                        onClick={() =>
                          record('bookmarks', {
                            title: d.title,
                            url: location.origin + lessonPath(n),
                          })
                        }
                      >
                        Bookmark
                      </button>
                    </div>
                  </div>
                </details>
                <details>
                  <summary>
                    <Clock3 size={17} />
                    Add offline time
                  </summary>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void update(
                        {},
                        {
                          sessions: [
                            ...profile.sessions,
                            {
                              path,
                              date: day(),
                              minutes: amount,
                              id: crypto.randomUUID(),
                            },
                          ],
                        },
                        'Study time logged',
                      );
                    }}
                  >
                    <label>
                      Offline minutes
                      <input
                        type="number"
                        required
                        min="1"
                        max="1440"
                        value={amount}
                        onChange={(e) => log(+e.target.value)}
                      />
                    </label>
                    <button className="secondary" disabled={busy}>
                      Log time
                    </button>
                  </form>
                </details>
              </div>
              <small className="credit">
                <Clock3 size={14} />
                Study time is tracked automatically. Check the timer above for
                today’s total.
              </small>
            </aside>
          </div>
        </div>
      );
    }
    if (page === 'community' || page === 'learning-hub') {
      const community = page === 'community';
      const entries = info.live(community ? 'community' : 'hub');
      return (
        <>
          {!community && (
            <>
              <TrainingMap
                lessons={lessons}
                current={current}
                tracking={trainingTracker}
              />
              <h2>AWS resource directory</h2>
            </>
          )}
          <div className="actions">
            <input
              type="search"
              aria-label={
                community ? 'Search community' : 'Search AWS training'
              }
              placeholder={
                community ? 'Search community' : 'Search AWS training'
              }
              value={filter}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Category filter"
              value={group}
              onChange={(e) => groupBy(e.target.value)}
            >
              <option value="">All categories</option>
              {[
                ...new Set(
                  entries
                    .map((e) => plan.records['category:' + e.id])
                    .filter(Boolean),
                ),
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              value={category}
              aria-label="Resource filter"
              onChange={(e) => setCategory(e.target.value)}
            >
              {[
                '',
                'Bookmarked',
                ...(community
                  ? ['Member', 'Attended']
                  : ['Studying', 'Completed']),
              ].map((k) => (
                <option value={k} key={k}>
                  {k || 'All resources'}
                </option>
              ))}
            </select>
          </div>
          <div className="two-col">
            {entries
              .filter(
                (e) =>
                  (!group || plan.records['category:' + e.id] === group) &&
                  e.data.title.toLowerCase().includes(filter.toLowerCase()) &&
                  (!category ||
                    (category === 'Bookmarked'
                      ? store.entries.some(
                          (r) =>
                            r.kind === 'bookmarks' && r.data.url === e.data.url,
                        )
                      : plan.records[e.id] === category)),
              )
              .map(({ id, data: d }) => {
                const saved = store.entries.some(
                  (r) => r.kind === 'bookmarks' && r.data.url === d.url,
                );
                return (
                  <section key={id} className="card stack">
                    <h2>{d.title}</h2>
                    <p>{d.description}</p>
                    <div className="actions">
                      <External
                        label={
                          community ? 'Explore & register' : 'Open resource'
                        }
                        url={d.url}
                      />
                      <button
                        className="secondary"
                        disabled={busy || saved}
                        onClick={() =>
                          record('bookmarks', {
                            title: d.title,
                            url: d.url,
                            folder: community ? 'Community' : 'AWS',
                          })
                        }
                      >
                        {saved ? 'Bookmarked' : 'Bookmark'}
                      </button>
                    </div>
                    <label>
                      Category
                      <input
                        placeholder="e.g. Weekend study"
                        defaultValue={plan.records['category:' + id] || ''}
                        onBlur={(e) => {
                          if (
                            e.target.value !==
                            (plan.records['category:' + id] || '')
                          )
                            void update({
                              records: {
                                ...plan.records,
                                ['category:' + id]: e.target.value,
                              },
                            });
                        }}
                      />
                    </label>
                    <select
                      aria-label={d.title + ' status'}
                      value={plan.records[id] || ''}
                      onChange={(e) =>
                        update({
                          records: { ...plan.records, [id]: e.target.value },
                        })
                      }
                    >
                      {[
                        '',
                        ...(community
                          ? ['Member', 'Attended']
                          : ['Studying', 'Completed']),
                      ].map((k) => (
                        <option key={k} value={k}>
                          {k || 'Track progress'}
                        </option>
                      ))}
                    </select>
                  </section>
                );
              })}
          </div>
          {community && (
            <section className="card">
              <h2>Participation history</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void update({
                    records: {
                      ...plan.records,
                      ['event:' + event]: String(
                        new FormData(e.currentTarget).get('date'),
                      ),
                    },
                  });
                  setEvent('');
                }}
              >
                <label>
                  Event
                  <input
                    required
                    value={event}
                    onChange={(e) => setEvent(e.target.value)}
                  />
                </label>
                <input
                  aria-label="Event date"
                  type="date"
                  name="date"
                  required
                  defaultValue={day()}
                />
                <button className="primary">Record event</button>
              </form>
              {Object.entries(plan.records)
                .filter(([k]) => k.startsWith('event:'))
                .map(([k, v]) => (
                  <p key={k}>
                    {v} · {k.slice(6)}
                  </p>
                ))}
            </section>
          )}
        </>
      );
    }
    if (page === 'revision') {
      const card = due[0];
      return (
        <section className="card stack">
          <h2>Spaced recall · {due.length} due</h2>
          <p>
            {queue.length} cards from completed lessons and missed answers · 1,
            3, 7, 14 and 30 day intervals
          </p>
          {card && (
            <>
              <h3>{card.front}</h3>
              {answer ? (
                <>
                  <p>{card.back}</p>
                  <div className="actions">
                    {['Again', 'Remembered'].map((label, i) => (
                      <button
                        key={label}
                        className="secondary"
                        disabled={busy}
                        onClick={async () => {
                          const level = i
                            ? Math.min(
                                5,
                                (plan.reviews[card.id]?.level || 0) + 1,
                              )
                            : 0;
                          if (
                            await update({
                              reviews: {
                                ...plan.reviews,
                                [card.id]: {
                                  level,
                                  date: day([1, 3, 7, 14, 30, 60][level]),
                                },
                              },
                            })
                          )
                            reveal(false);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <button className="primary" onClick={() => reveal(true)}>
                  Show answer
                </button>
              )}
            </>
          )}
        </section>
      );
    }
    if (page === 'ai-assistant') return <Tutor info={info} request={request} />;
    return (
      <>
        {page === 'analytics' && (
          <>
            <div className="stats">
              {[
                ['Hours / 120', time('')],
                ['Days / 60', complete],
                ['Study streak', rewards(profile, day(), path).current],
                ['Labs', finishedLabs + '/' + labs.length],
              ].map(([k, v]) => (
                <div key={k} className="card stat">
                  {k}
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
            <section className="card stack">
              <h2>CLF-C02 study time</h2>
              <p>
                Today {time(day())}h · Last week {time(day(-6))}h · Last 30 days{' '}
                {time(day(-29))}h
              </p>
              <h3>Recent attempts</h3>
              {!attempts.length && (
                <p>Finish a knowledge check to view trends.</p>
              )}
              {attempts.slice(0, 8).map((a) => (
                <Meter
                  key={a.id}
                  name={
                    new Date(a.finished).toLocaleDateString() +
                    ' · ' +
                    a.exam.title
                  }
                  value={a.score}
                />
              ))}
            </section>
          </>
        )}
        {page === 'analytics' ? (
          <Link className="card actions" href={'/' + base + '/readiness'}>
            <h2>{readiness}% · Exam readiness</h2>See criteria{' '}
            <ArrowRight size={16} />
          </Link>
        ) : (
          <section className="card stack">
            <h2>{readiness}% · Exam readiness</h2>
            <p>Aajera Space’s study indicator. AWS uses a separate scaled score.</p>
            {factors.map(([label, value, w]) => (
              <Meter
                key={label}
                name={label + ' · ' + w + '% weight'}
                value={value}
              />
            ))}
            <strong>
              {ready ? 'Consider booking your exam' : 'Continue preparation'}
            </strong>
            <p>
              Booking criteria · Complete all objectives, reach{' '}
              {cert?.data.floor || 70}% in every domain and score at least{' '}
              {threshold}% on the latest attempts on two distinct full mocks
              within 30 days.
            </p>
          </section>
        )}
        <section className="card stack">
          <h2>Domain mastery</h2>
          {domains.map((d) => (
            <Meter key={d.domain} name={d.title} value={d.score} />
          ))}
          <p>— indicates no scored answers yet.</p>
          {weak.length > 0 && (
            <p>Focus next · {weak.map((d) => d.title).join(' → ')}</p>
          )}
          <div className="actions">
            {resume}
            <Link href="/revision" className="secondary">
              Review mistakes
            </Link>
          </div>
        </section>
      </>
    );
  }
  return (
    <div className="stack guide">
      {message && (
        <div className="notice" role="status">
          {message}
        </div>
      )}
      {render()}
    </div>
  );
}
