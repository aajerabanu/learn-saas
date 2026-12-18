import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Markdown from 'react-markdown';
import { ArrowRight, Check, GraduationCap } from 'lucide-react';
import { day, streak, type Profile, type StudyPlan } from './model';
import { type Store, type Item } from './catalog';
import { base, insights, lessonPath, percent } from './insights';
import type { RequestAction } from './player';
import { Tutor } from './tutor';
const SyllabusReader = dynamic(() => import('./syllabus-reader'), { ssr: false, loading: () => <p>Opening syllabus…</p> });
const examGuidePdf = '/syllabus/AWS-Certified-Cloud-Practitioner_Exam-Guide.pdf';
const tabs = [
  ['Overview', base],
  ['Official syllabus', base + '/syllabus'],
  ['Study roadmap', base + '/plan'],
  ['Resources', 'learning-hub'],
  ['Assessments', 'assessments'],
  ['Labs', 'labs'],
  ['Mock exams', 'mock-exams'],
  ['Readiness', base + '/readiness'],
];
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
  const [minutes, setMinutes] = useState(
    profile.starts[path] ? profile.minutes : 120,
  );
  const [fast, accelerate] = useState(false);
  const [message, notify] = useState('');
  const [filter, search] = useState('');
  const [busy, lock] = useState(false);
  const [answer, reveal] = useState(false);
  const [note, setNote] = useState('');
  const [amount, log] = useState(120);
  const [module, choose] = useState('');
  const [category, setCategory] = useState('');
  const [group, groupBy] = useState('');
  const [event, setEvent] = useState('');
  const enrolled = !!profile.starts[path];
  const selected = profile.path === path;
  const current = next?.data.day || '60';
  const dates = propose(minutes, fast);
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
    if (
      await update(
        {
          dates: enrolled ? plan.dates : propose(120),
          paused: false,
          selected: '1',
        },
        {
          path,
          minutes: enrolled ? profile.minutes : 120,
          starts: { ...profile.starts, [path]: profile.starts[path] || day() },
        },
      )
    )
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
      {(late || plan.paused || urgent) && (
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
              CloudPath’s suggested order. The foundational exam is optional.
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
              <div className="hero-progress">
                <div>{complete} lessons complete</div>
                <progress max="60" value={complete} />
              </div>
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
            <h2>Plan your certification</h2>
            <p>
              Valid for three years. Local taxes and exchange rates can affect
              the fee. CloudPath practice percentages use a different scale from
              AWS exam scores.
            </p>
            <div className="actions">
              <External
                url="https://aws.amazon.com/certification/certified-cloud-practitioner/"
                label="Official certification"
              />
              <External url={cert!.data.url} label="AWS exam guide" />
              <Link href="/career-path" className="secondary">
                Set exam date
              </Link>
            </div>
          </section>
        </>
      );
    if (page === base + '/syllabus')
      return (
        <>
          <SyllabusReader file={examGuidePdf} />
          <div className="actions">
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
          {domains.map((d) => (
            <section key={d.domain} className="card stack">
              <h2>
                {d.domain}. {d.title} · {d.weight}%
              </h2>
              <p>
                {d.version} · Scored exam weight · Verified {d.verified}
              </p>
              {objectives
                .filter((o) => o.data.objective.startsWith(d.domain + '.'))
                .map((o) => (
                  <details key={o.data.objective}>
                    <summary>
                      {o.data.objective} · {o.data.title} · {o.coverage}%
                      complete
                    </summary>
                    <div className="actions">
                      <strong>
                        Practice {o.score === null ? '—' : o.score + '%'}
                      </strong>
                      {o.linked.map((l) => (
                        <Link
                          className="secondary"
                          key={l.id}
                          href={lessonPath(l.data.day)}
                        >
                          Day {l.data.day}
                        </Link>
                      ))}
                      <External url={o.data.url} label="AWS objective" />
                    </div>
                  </details>
                ))}
            </section>
          ))}
        </>
      );
    if (page === base + '/plan' || page === 'roadmap') {
      return (
        <>
          <section className="card stack">
            <h2>CloudPath study plan · {complete}/60</h2>
            <Meter name="Coverage" value={coverage} />
            {!selected ? (
              <button className="primary" disabled={busy} onClick={enrollment}>
                Activate CLF-C02
              </button>
            ) : (
              <>
                <div className="actions">
                  {!plan.paused && resume}
                  <button
                    className="secondary"
                    onClick={() => update({ paused: !plan.paused })}
                  >
                    {plan.paused ? 'Resume learning' : 'Pause plan'}
                  </button>
                </div>
                {(late || urgent || !plan.dates[current]) && (
                  <p>
                    {late ? 'A study date has passed. ' : ''}
                    {urgent
                      ? 'Exam approaching. Prioritize high-weight gaps. '
                      : ''}
                    Preview the updated dates before applying.
                  </p>
                )}
                <details open={!!late || !!urgent || undefined}>
                  <summary>
                    Adjust schedule · {profile.minutes} minutes per day
                  </summary>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void update(
                        {
                          dates,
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
                      );
                    }}
                  >
                    <label>
                      Available minutes
                      <input
                        type="number"
                        min={5}
                        max={480}
                        value={minutes || ''}
                        onChange={(e) =>
                          setMinutes(
                            Math.min(480, Math.max(1, +e.target.value)),
                          )
                        }
                      />
                    </label>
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
                    <p>
                      Preview · {Object.keys(dates).length} remaining lessons
                    </p>
                    <div className="preview-days">
                      {Object.entries(dates).map(([n, d]) => (
                        <p key={n}>
                          Day {n} · {plan.dates[n] || 'Unscheduled'} → {d}
                        </p>
                      ))}
                    </div>
                    <button className="primary" disabled={busy}>
                      Apply schedule
                    </button>
                    {plan.history.map((v, i) => (
                      <small key={i}>{v}</small>
                    ))}
                  </form>
                </details>
              </>
            )}
            {reminders}
            {plan.paused && (
              <p>Paused. Resume and apply the new dates when you return.</p>
            )}
          </section>
          <div className="actions">
            <input
              type="search"
              placeholder="Find a topic"
              value={filter}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Module"
              value={module}
              onChange={(e) => choose(e.target.value)}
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
          </div>
          <section className="card">
            {lessons
              .filter(
                (l) =>
                  (!module || l.data.module === module) &&
                  l.data.title.toLowerCase().includes(filter.toLowerCase()),
              )
              .map(({ data: d, id }) => (
                <Link href={lessonPath(d.day)} className="list-item" key={id}>
                  <span className="mini-icon purple">
                    {done(d.day) ? <Check /> : d.day}
                  </span>
                  <b className="grow">{d.title.split(' · ').pop()}</b>
                  <small>{plan.dates[d.day]}</small>
                  <ArrowRight size={16} />
                </Link>
              ))}
          </section>
        </>
      );
    }
    if (page.startsWith('learning/') || page === 'daily') {
      const n = page === 'daily' ? current : page.split('/').at(-1)!;
      const lesson = lessons.find((l) => l.data.day === n);
      const step = steps.find((e) => e.data.day === n);
      if (!lesson || !step) return <p>Lesson unavailable.</p>;
      const d = lesson.data;
      const marked = plan.checklists[n] || [];
      const simulation = n === '57' || n === '59';
      const tasks = simulation
        ? [
            'Review exam instructions · 5 min',
            'Set time checkpoints · 5 min',
            'Timed mock · 90 min',
            'Review missed questions · 15 min',
            'Save a revision plan · 5 min',
          ]
        : [
            'Theory · 40 min',
            'Official reading · 25 min',
            'Practice · 30 min',
            'Knowledge check · 15 min',
            'Notes · 10 min',
          ];
      const quiz = checks.find((a) => a.exam.day === n);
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
      };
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
      return (
        <>
          <div className="actions">
            <Link href={'/' + base + '/plan'} className="secondary">
              All 60 days
            </Link>
            {+n > 1 && (
              <Link className="secondary" href={lessonPath(+n - 1)}>
                Previous
              </Link>
            )}
            {+n < 60 && (
              <Link className="secondary" href={lessonPath(+n + 1)}>
                Next day →
              </Link>
            )}
          </div>
          <div className="lesson-layout">
            <article className="card stack">
              <small>
                CLF-C02 ·{' '}
                {d.objective === '0'
                  ? 'Foundations'
                  : 'Objective ' + d.objective}{' '}
                · 120 min
              </small>
              <h2>{d.title}</h2>
              <Markdown>{d.body}</Markdown>
              {n === '1' && (
                <div className="notice">
                  Browser → Network → Server VM → Storage
                </div>
              )}
              {labs
                .filter((l) => l.data.day === n)
                .map((l) => (
                  <div className="notice" key={l.id}>
                    <strong>
                      {l.data.mode} · {l.data.title.split(' · ').pop()}
                    </strong>
                    <Link
                      className="secondary"
                      href={
                        '/labs?find=' + encodeURIComponent('Day ' + n + ' ·')
                      }
                    >
                      Open lab
                    </Link>
                  </div>
                ))}
              <div className="actions">
                <External url={d.url} label="Official reading" />
                {n === '1' && (
                  <External
                    url="https://aws.amazon.com/what-is/virtualization/"
                    label="Virtualization"
                  />
                )}
                <Link
                  className="secondary"
                  href={
                    '/assessments?find=' +
                    encodeURIComponent('Day ' + n + ' · Knowledge check')
                  }
                >
                  {simulation ? 'Optional knowledge check' : '10 questions'}
                </Link>
                {review[n] && (
                  <Link
                    className="primary"
                    href={
                      '/' +
                      (review[n].startsWith('Mock')
                        ? 'mock-exams'
                        : 'assessments') +
                      '?find=' +
                      encodeURIComponent(review[n])
                    }
                  >
                    {review[n]}
                  </Link>
                )}
              </div>
              <h3>Flashcards</h3>
              {deck
                .filter((c) => c.n === n)
                .map((c) => (
                  <details key={c.id}>
                    <summary>{c.front}</summary>
                    {c.back}
                  </details>
                ))}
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
            </article>
            <aside className="card stack">
              <h2>Today’s checklist</h2>
              <Meter
                name="Progress"
                value={done(n) ? 100 : percent(marked.length, 5)}
              />
              {tasks.map((t) => (
                <label key={t} className="checkbox">
                  <input
                    type="checkbox"
                    checked={marked.includes(t)}
                    disabled={busy}
                    onChange={(e) =>
                      update({
                        checklists: {
                          ...plan.checklists,
                          [n]: e.target.checked
                            ? [...marked, t]
                            : marked.filter((v) => v !== t),
                        },
                      })
                    }
                  />
                  {t}
                </label>
              ))}
              <p>Latest score · {quiz ? quiz.score + '%' : 'No attempt'}</p>
              <button
                className="primary"
                disabled={busy}
                onClick={completeLesson}
              >
                {done(n) ? 'Reopen lesson' : 'Complete lesson'}
              </button>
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
                  Minutes studied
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
            </aside>
          </div>
        </>
      );
    }
    if (page === 'community' || page === 'learning-hub') {
      const community = page === 'community';
      const entries = info.live(community ? 'community' : 'hub');
      return (
        <>
          <div className="actions">
            <input
              type="search"
              placeholder="Search resources"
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
                ['Study streak', streak(sessions)],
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
            <p>CloudPath study indicator. AWS uses a separate scaled score.</p>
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
      {page.startsWith(base) && (
        <nav className="actions admin-tabs">
          {tabs.map(([label, route]) => (
            <Link
              key={route}
              href={
                '/' +
                route +
                (['assessments', 'mock-exams', 'labs'].includes(route)
                  ? '?path=clf-c02'
                  : '')
              }
              className={page === route ? 'primary' : 'secondary'}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
      {message && (
        <div className="notice" role="status">
          {message}
        </div>
      )}
      {render()}
    </div>
  );
}
