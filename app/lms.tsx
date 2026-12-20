import { ExamSource, LabExtension, practiceDay } from './foundation-practice';
import {
  ChevronDown,
  ExternalLink,
  Upload,
  PenTool,
  NotebookPen,
  Bookmark,
} from 'lucide-react';
import { ActivityCoach } from './activity-coach';
import { useRouter, useSearchParams } from 'next/navigation';
import { insights, lessonPath } from './insights';
import { PageCat } from './little-cat';
import { StudyCat } from './study-cat';
import { useState, useRef } from 'react';
import Markdown from 'react-markdown';
import Link, { navigateView } from './workspace-link';
import { day, paths, type Profile } from './model';
import {
  content,
  exams,
  fields,
  lines,
  modes,
  title,
  type Store,
  type Item,
  type Entry,
} from './catalog';
import { Player, Result, type RequestAction } from './player';
type BoardFrame = HTMLIFrameElement & {
  cloudRequest?: RequestAction;
  flushBoard?: () => Promise<boolean>;
};
// Reviews follow the last daily check in their range. Domain practice follows
// the corresponding revision lesson on days 52–56.
function assessmentOrder({ id, data }: Entry) {
  if (Number(data.day) > 0) return Number(data.day);
  const review = id.match(/:clf:review(\d+)$/);
  if (review) return Number(review[1]) + 0.5;
  const revision = ['test0', 'test1', 'test2', 'scenarios', 'test3'].findIndex(
    (key) => id.endsWith(':clf:' + key),
  );
  return revision < 0 ? Number.MAX_SAFE_INTEGER : 52.5 + revision;
}

const labels: Item = {
  questions: 'Question bank',
  work: 'My projects',
  cards: 'Flashcards',
  events: 'Schedule',
  body: 'Body (Markdown)',
  steps: 'Steps · one per line',
  expected: 'Expected result',
  milestones: 'Milestones · one per line',
  options: 'Options · one per line',
  answer: 'Correct options or model answer · one per line',
  pass: 'Passing score (%)',
  minutes: 'Minutes · 0 for untimed',
  random: 'Shuffle questions',
  day: 'Study day',
  path: 'Certification',
  url: 'Link',
  github: 'GitHub URL',
  event: 'Event type',
  back: 'Answer',
};
const choices: Record<string, string[]> = {
  type: modes,
  difficulty: ['Beginner', 'Intermediate', 'Advanced'],
  format: ['Documentation', 'Video', 'PDF', 'GitHub'],
  event: ['Study session', 'Exam', 'Deadline'],
};
const cardName = (s: string) => labels[s] || title(s);
export function LMS({
  page,
  store,
  request,
  refresh,
  profile,
  save,
}: {
  page: string;
  store: Store;
  request: RequestAction;
  refresh: () => Promise<void>;
  profile: Profile;
  save: (p: Profile) => Promise<boolean>;
}) {
  const { admin, entries, attempts, user } = store;
  const managing = page.startsWith('admin');
  const section = page.split('/')[1];
  const [tab, setTab] = useState('');
  const [edit, setEdit] = useState<Entry | null>(null);
  const [preview, show] = useState(false);
  const [filter, setFilter] = useState('');
  const params = useSearchParams();
  const router = useRouter();
  const [query, search] = useState(params.get('find') || '');
  const [bankQuery, setBankQuery] = useState('');
  const [offset, paginate] = useState(0);
  const [selected, select] = useState('');
  const [message, notify] = useState('');
  const [busy, wait] = useState(false);
  const [date, setDate] = useState(() => {
    const value = params.get('date');
    return value &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value
      ? value
      : day();
  });
  const [view, setView] = useState('Month');
  const tabs: Record<string, string[]> = {
    notes: ['whiteboard', 'notes', 'bookmarks'],
    revision: ['cards'],
    calendar: ['events'],
    projects: ['work', 'projects'],
  };
  const frame = useRef<BoardFrame | null>(null);
  const requestedTab = params.get('tab') || 'whiteboard';
  const kind =
    page === 'notes' && tabs.notes.includes(requestedTab)
      ? requestedTab
      : managing
        ? section || ''
        : tab || tabs[page]?.[0] || page;
  const published = (k: string) =>
    entries.filter((e) => e.kind === k && e.status === 'published');
  const find = (k: string, key: string) =>
    entries.find((e) => e.kind === k && e.data.ref === key);
  const mine = attempts.filter((a) => a.owner === user);
  const current = mine.find((a) => a.id === selected);
  async function run(payload: Record<string, unknown>, success = 'Saved') {
    if (busy) return;
    wait(true);
    notify('');
    try {
      const result = await request(payload);
      await refresh();
      setEdit(null);
      show(false);
      notify(success);
      if (result.id) select(result.id);
      return true;
    } catch (e) {
      notify((e as Error).message);
    } finally {
      wait(false);
    }
  }
  function saveItem(kind: string, data: Item, id = '', status = 'private') {
    return run({ op: 'save', kind, id, data, status });
  }
  function open(kind: string, data: Item = {}, entry?: Entry) {
    setEdit(
      entry || {
        kind,
        id: '',
        owner: user,
        status: managing ? 'draft' : 'private',
        data: {
          title: '',
          ...(kind === 'questions' ? { type: modes[0] } : {}),
          ...(exams.includes(kind) ? { minutes: '30', pass: '70' } : {}),
          ...(fields[kind]?.includes('date') ? { date: day() } : {}),
          ...data,
        },
      },
    );
    show(false);
    notify('');
  }
  function change(key: string, value: string) {
    if (edit) setEdit({ ...edit, data: { ...edit.data, [key]: value } });
  }
  function field(key: string) {
    if (!edit) return;
    const d = edit.data,
      value = d[key] || '';
    const set = (value: string) => change(key, value);
    const refs: Record<string, string> = {
      path: 'certifications',
      lesson: 'lessons',
      module: 'modules',
    };
    if (key === 'body')
      return (
        <div className="stack" key={key}>
          <div className="actions">
            {[
              ['Bold', '**'],
              ['Italic', '_'],
              ['Code', '`'],
              ['Code block', '```'],
            ].map(([label, mark]) => (
              <button
                className="secondary"
                key={label}
                type="button"
                onClick={() => {
                  const area = document.getElementById(
                    'body-editor',
                  ) as HTMLTextAreaElement;
                  const start = area.selectionStart,
                    end = area.selectionEnd;
                  const block = mark.length === 3;
                  const prefix = block ? '\n' + mark + '\n' : mark;
                  const suffix = block ? '\n' + mark + '\n' : mark;
                  const text = value.slice(start, end) || 'text';
                  set(
                    value.slice(0, start) +
                      prefix +
                      text +
                      suffix +
                      value.slice(end),
                  );
                  requestAnimationFrame(() => {
                    area.focus();
                    area.setSelectionRange(
                      start + prefix.length,
                      start + prefix.length + text.length,
                    );
                  });
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <label>
            {cardName(key)}
            <textarea
              id="body-editor"
              required
              value={value}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <Markdown>{value}</Markdown>
        </div>
      );
    const required =
      [
        'title',
        'url',
        'date',
        'day',
        'minutes',
        'pass',
        'steps',
        'body',
      ].includes(key) &&
      !(
        key === 'url' &&
        ['questions', 'certifications', 'lessons', 'labs'].includes(edit.kind)
      ) &&
      !(key === 'day' && edit.kind === 'lessons');
    if (key === 'questions')
      return (
        <fieldset key={key}>
          <legend>Published questions · {lines(value).length} selected</legend>
          <input
            type="search"
            placeholder="Search bank or prompt"
            value={bankQuery}
            onChange={(e) => setBankQuery(e.target.value)}
          />
          {published('questions').length === 0 && (
            <p>Publish a question in the question bank first.</p>
          )}
          {published('questions')
            .filter((q) =>
              (q.data.bank + ' ' + q.data.title)
                .toLowerCase()
                .includes(bankQuery.toLowerCase()),
            )
            .map((q) => (
              <label key={q.id} className="checkbox">
                <input
                  type="checkbox"
                  checked={lines(value).includes(q.id)}
                  onChange={(e) =>
                    set(
                      (e.target.checked
                        ? [...lines(value), q.id]
                        : lines(value).filter((id) => id !== q.id)
                      ).join('\n'),
                    )
                  }
                />
                {q.data.bank} · {q.data.title}
              </label>
            ))}
        </fieldset>
      );
    if (['random', 'pinned'].includes(key))
      return (
        <label key={key} className="checkbox">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => set(e.target.checked ? 'yes' : '')}
          />
          {cardName(key)}
        </label>
      );
    return (
      <label key={key}>
        {cardName(key)}
        {refs[key] || choices[key] ? (
          <select
            value={value}
            onChange={(e) => set(e.target.value)}
            required={
              (!!choices[key] &&
                !(key === 'difficulty' && edit.kind === 'questions')) ||
              (key === 'path' && edit.kind === 'roadmaps')
            }
          >
            <option value="">Select…</option>
            {choices[key]?.map((v) => <option key={v}>{v}</option>)}
            {key === 'path' &&
              paths.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
            {published(refs[key]).map((e) => (
              <option key={e.id} value={e.id}>
                {e.data.title}
              </option>
            ))}
          </select>
        ) : [
            'steps',
            'expected',
            'deck',
            'body',
            'options',
            'answer',
            'explanation',
            'instructions',
            'milestones',
            'documentation',
            'back',
            'json',
          ].includes(key) ? (
          <textarea
            required={required}
            value={value}
            onChange={(e) => set(e.target.value)}
            placeholder={
              key === 'body'
                ? 'Use **bold**, lists, links and fenced code blocks'
                : undefined
            }
          />
        ) : (
          <input
            required={required}
            type={
              ['day', 'minutes', 'pass'].includes(key)
                ? 'number'
                : ['date', 'time', 'url'].includes(key)
                  ? key
                  : 'text'
            }
            value={value}
            onChange={(e) => set(e.target.value)}
          />
        )}
      </label>
    );
  }
  const header = managing ? (
    <nav className="admin-picker" aria-label="Administration">
      <Link href="/admin">Admin overview</Link>
      <select
        aria-label="Manage section"
        value={section || ''}
        onChange={(e) => {
          const href = e.target.value ? '/admin/' + e.target.value : '/admin';
          if (!navigateView(href)) router.push(href);
        }}
      >
        <option value="">Choose a section</option>
        {Object.entries({
          Curriculum: [
            'career',
            'certifications',
            'domains',
            'objectives',
            'modules',
            'roadmaps',
            'lessons',
          ],
          Practice: [
            'labs',
            'projects',
            'questions',
            'assessments',
            'mock-exams',
            'grading',
          ],
          Library: ['hub', 'resources', 'community'],
          Operations: ['users', 'settings'],
        }).map(([group, items]) => (
          <optgroup key={group} label={group}>
            {items.map((k) => (
              <option key={k} value={k}>
                {cardName(k)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </nav>
  ) : tabs[page]?.length > 1 ? (
    <div className={page === 'notes' ? 'notebook-tabs' : 'actions'}>
      {tabs[page].map((k) => (
        <button
          className={kind === k ? 'primary' : 'secondary'}
          key={k}
          aria-pressed={kind === k}
          onClick={async () => {
            if (page === 'notes' && kind === k) return;
            if (
              frame.current?.flushBoard &&
              !(await frame.current.flushBoard())
            )
              return;
            if (page === 'notes')
              window.history.replaceState(
                null,
                '',
                k === 'whiteboard' ? '/notes' : '/notes?tab=' + k,
              );
            else setTab(k);
            paginate(0);
            search('');
            setFilter('');
            setEdit(null);
          }}
        >
          {page === 'notes' &&
            (k === 'whiteboard' ? (
              <PenTool size={16} />
            ) : k === 'notes' ? (
              <NotebookPen size={16} />
            ) : (
              <Bookmark size={16} />
            ))}
          {cardName(k)}
        </button>
      ))}
    </div>
  ) : null;
  const feedback = message && (
    <div className="notice" role="status">
      {message}
      <button className="secondary" onClick={() => notify('')}>
        Dismiss
      </button>
    </div>
  );
  if (page === 'notes' && kind === 'whiteboard')
    return (
      <div className="stack notebook-board">
        {header}
        <iframe
          key={user}
          ref={(el: BoardFrame | null) => {
            frame.current = el;
            if (el)
              el.cloudRequest = (payload) =>
                request({ ...payload, op: 'board' });
          }}
          data-owner={user}
          title="Notebook whiteboard"
          src="/whiteboard/index.html"
          allowFullScreen
        />
      </div>
    );
  if (managing && !admin) return <p>Administrator access required.</p>;
  if (edit)
    return (
      <div className="stack">
        {feedback}
        <section className="card">
          <h2>
            {edit.kind === 'import'
              ? 'Bulk import questions'
              : cardName(edit.kind)}
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (edit.kind === 'import') {
                try {
                  void run({
                    op: 'import',
                    kind: 'questions',
                    status: 'draft',
                    data: JSON.parse(edit.data.json),
                  });
                } catch {
                  notify('Enter a valid JSON array.');
                }
              } else void saveItem(edit.kind, edit.data, edit.id, edit.status);
            }}
          >
            {edit.kind === 'import' ? (
              <>
                <p>
                  Paste a JSON array with title, type, bank, topic, options,
                  answer and explanation strings. Separate options and correct
                  answers with newline characters. Imported questions start as
                  drafts.
                </p>
                <p>{modes.join(' · ')}</p>
                {field('json')}
              </>
            ) : preview ? (
              <>
                <h3>{edit.data.title}</h3>
                {fields[edit.kind].map(
                  (k) =>
                    edit.data[k] && (
                      <div key={k}>
                        <strong>{cardName(k)}</strong>
                        <Markdown>
                          {lines(edit.data[k])
                            .map(
                              (v) =>
                                entries.find((e) => e.id === v)?.data.title ||
                                v,
                            )
                            .join('  \n')}
                        </Markdown>
                      </div>
                    ),
                )}
              </>
            ) : (
              <>
                {['title', ...fields[edit.kind]].map(field)}
                {managing && (
                  <label>
                    Status
                    <select
                      value={edit.status}
                      onChange={(e) =>
                        setEdit({ ...edit, status: e.target.value })
                      }
                    >
                      {['draft', 'published', 'archived'].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                )}
              </>
            )}
            <div className="actions">
              {!preview && (
                <button className="primary" disabled={busy}>
                  {edit.kind === 'import' ? 'Import' : 'Save'}
                </button>
              )}
              {edit.kind !== 'import' && (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => show(!preview)}
                >
                  {preview ? 'Edit' : 'Preview'}
                </button>
              )}
              <button
                type="button"
                className="secondary"
                onClick={() => setEdit(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  if (managing && !kind)
    return (
      <div className="stack">
        {header}
        {published('certifications')
          .filter(
            (e) => e.id.endsWith(':clf:path') && e.data.version !== 'CLF-C02',
          )
          .map((c) => (
            <div key={c.id} className="notice">
              Exam version changed. Review{' '}
              {published('lessons').filter((l) => l.data.path === c.id).length}{' '}
              mapped lessons and their objectives before releasing this version.
            </div>
          ))}
        <div className="stats">
          {content.map((k) => (
            <Link className="card stat" key={k} href={'/admin/' + k}>
              {cardName(k)}
              <strong>{published(k).length}</strong>
              <small>
                Published of {entries.filter((e) => e.kind === k).length}
              </small>
            </Link>
          ))}
        </div>
        <section className="card">
          <h2>{store.users.length} users · Recent activity</h2>
          {store.audit.map((e) => (
            <p key={e.id}>
              {new Date(e.data.date).toLocaleString()} · {e.data.by} ·{' '}
              {e.data.title}
            </p>
          ))}
        </section>
      </div>
    );
  if (kind === 'grading') {
    const pending = attempts.filter((a) => a.finished && a.score === null);
    return (
      <div className="stack">
        {header}
        {feedback}
        {!pending.length && <p>No pending submissions.</p>}
        {pending.map((a) => (
          <Result
            key={a.id}
            a={a}
            grade={(index, correct) =>
              run({ op: 'grade', id: a.id, index, correct })
            }
          />
        ))}
      </div>
    );
  }
  if (current && !managing)
    return (
      <div className="stack">
        {!!current.finished && (
          <button className="secondary" onClick={() => select('')}>
            Back to attempts
          </button>
        )}
        {current.finished ? (
          <Result key={current.id} a={current} request={request} />
        ) : (
          <Player
            key={current.id}
            attempt={current}
            request={request}
            refresh={refresh}
            close={() => select('')}
          />
        )}
      </div>
    );
  const practice =
    !managing && ['labs', 'assessments', 'mock-exams'].includes(kind);
  const clf = published('certifications').find((e) =>
    e.id.endsWith(':clf:path'),
  );
  const hasCurrent = entries.some(
    (e) =>
      e.kind === kind &&
      e.status === 'published' &&
      e.data.path === profile.path,
  );
  const scope =
    practice &&
    clf &&
    (params.get('path') === 'clf-c02' || params.has('find') || !hasCurrent)
      ? clf.id
      : profile.path;
  const history = mine
    .filter(
      (a) =>
        a.kind === kind &&
        a.finished &&
        (!practice || !scope || !a.exam.path || a.exam.path === scope),
    )
    .sort((a, b) => b.finished - a.finished);
  const scores = history.filter((a) => a.score !== null);
  const rows = (
    kind === 'users'
      ? store.users
      : entries.filter(
          (e) =>
            e.kind === kind &&
            (managing || e.status === 'private' || e.status === 'published'),
        )
  ).filter(
    (e) =>
      managing ||
      (!practice && !!query) ||
      !e.data.path ||
      scope === e.data.path ||
      !scope,
  );
  const favorites = (e: Entry) => find('favorites', e.id);
  const filters = managing
    ? kind === 'users'
      ? ['admin', 'learner', 'disabled']
      : ['draft', 'published', 'archived']
    : kind === 'labs'
      ? [
          ...new Set(
            rows.map((e) => e.data.mode || e.data.difficulty).filter(Boolean),
          ),
        ]
      : kind === 'resources'
        ? [
            'Favorites',
            ...new Set(
              rows
                .flatMap((e) => [e.data.category, e.data.format])
                .filter(Boolean),
            ),
          ]
        : [
            ...new Set(
              rows
                .map((e) => e.data.folder || e.data.difficulty)
                .filter(Boolean),
            ),
          ];
  const filtered = rows
    .filter(
      (e) =>
        (!filter ||
          [
            e.status,
            e.data.folder,
            e.data.category,
            e.data.format,
            e.data.difficulty,
            e.data.mode,
          ].includes(filter) ||
          (filter === 'Favorites' && favorites(e))) &&
        Object.values(e.data)
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) => {
      if (page === 'assessments' && clf && scope === clf.id) {
        return assessmentOrder(a) - assessmentOrder(b);
      }
      return (
        Number(!!b.data.pinned) - Number(!!a.data.pinned) ||
        Number(a.data.day || 0) - Number(b.data.day || 0)
      );
    });
  const guidedDue =
    page === 'calendar' ? insights(store, profile).due.length : 0;
  const mistakes = mine
    .filter((a) => !a.exam.path?.endsWith(':clf:path'))
    .flatMap((a) =>
      a.questions.flatMap((q, i) =>
        a.grades[i] === false ? [{ ...q, ref: a.id + '-' + i } as Item] : [],
      ),
    );
  const revisions = mistakes.filter(
    (q) => !entries.some((e) => e.kind === 'cards' && e.data.ref === q.ref),
  );
  function practical(e: Entry) {
    const lab = kind === 'labs';
    const progress = lab ? find('progress', e.id) : e;
    const data = progress?.data || { title: e.data.title, ref: e.id };
    const practice =
      lab && e.data.path?.endsWith(':clf:path')
        ? practiceDay(e.data.day)
        : undefined;
    const tasks = lines(lab ? e.data.steps : e.data.milestones);
    const update = (patch: Item) =>
      saveItem(lab ? 'progress' : 'work', { ...data, ...patch }, progress?.id);
    const done = tasks.filter((t) => data['task:' + t] === 'Done').length;
    return (
      <div className={lab ? 'lab-layout' : 'stack'}>
        <div className={lab ? 'lab-main' : 'stack'}>
          {lab ? (
            <>
              {e.data.prerequisites && (
                <p className="lab-prep">
                  <b>Before you start</b> {e.data.prerequisites}
                </p>
              )}
            </>
          ) : (
            <strong>
              {tasks.length && done === tasks.length
                ? 'Completed'
                : progress
                  ? 'In progress'
                  : 'Ready'}{' '}
              · {done}/{tasks.length}
            </strong>
          )}
          {(lab ? ['Lab checklist'] : ['To do', 'In progress', 'Done']).map(
            (state) => (
              <div key={state}>
                <h3>{state}</h3>
                {tasks.map((t, i) => {
                  const key = 'task:' + t;
                  return lab ? (
                    <label className="checkbox" key={i}>
                      <input
                        type="checkbox"
                        disabled={busy}
                        checked={data[key] === 'Done'}
                        onChange={(ev) =>
                          update({ [key]: ev.target.checked ? 'Done' : '' })
                        }
                      />
                      <span>
                        <b>Step {i + 1}</b>
                        {t}
                      </span>
                    </label>
                  ) : (data[key] || 'To do') === state ? (
                    <label key={i}>
                      {t}
                      <select
                        value={state}
                        disabled={busy}
                        onChange={(ev) => update({ [key]: ev.target.value })}
                      >
                        {['To do', 'In progress', 'Done'].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                  ) : null;
                })}
              </div>
            ),
          )}
          {practice && <LabExtension day={e.data.day} />}
          {lab && (
            <>
              {e.data.challenge && (
                <div className="aws-case">
                  <strong>CLF-C02 challenge</strong>
                  <p>{e.data.challenge}</p>
                  <details>
                    <summary>Check your reasoning</summary>
                    <p>{e.data.solution}</p>
                  </details>
                </div>
              )}
              {e.data.expected && (
                <details className="lab-result">
                  <summary>Check your result</summary>
                  <p>{e.data.expected}</p>
                </details>
              )}
            </>
          )}
        </div>
        {lab && (
          <div className="lab-tools">
            <div className="buddy-row">
              <h3>Lab tools</h3>
              <PageCat
                page={page}
                start={5 + ((Number(e.data.day || 1) - 1) % 2)}
                count={1}
              />
            </div>
            <ActivityCoach
              key={e.id + done}
              request={request}
              activity="Lab"
              day={e.data.day}
              context={[
                e.data.title,
                e.data.prerequisites,
                e.data.steps,
                practice?.lab,
                'Next step: ' +
                  (tasks.find((t) => data['task:' + t] !== 'Done') ||
                    'Verify the result'),
              ].join('\n')}
              tip={
                tasks.find((t) => data['task:' + t] !== 'Done') ||
                e.data.expected
              }
            />
            {(e.data.url || e.data.github) && (
              <a
                className="secondary"
                href={e.data.url || e.data.github}
                target="_blank"
                rel="noreferrer"
              >
                Lab reference <ExternalLink size={15} />
              </a>
            )}
            {e.data.path?.endsWith(':clf:path') && e.data.day && (
              <Link className="secondary" href={lessonPath(e.data.day)}>
                Return to day {e.data.day}
              </Link>
            )}
            <label className="lab-evidence">
              <span>Evidence</span>
              <span className="evidence-row">
                <span className="secondary">
                  <Upload size={16} />
                  {data.filename ? 'Replace file' : 'Choose file'}
                </span>
                <span>{data.filename || 'PDF, JPEG or PNG · Up to 2 MB'}</span>
                <input
                  type="file"
                  disabled={busy}
                  accept="image/png,image/jpeg,application/pdf"
                  onChange={(ev) => {
                    const file = ev.target.files?.[0];
                    ev.target.value = '';
                    if (!file) return;
                    if (
                      file.size > 2000000 ||
                      !['application/pdf', 'image/png', 'image/jpeg'].includes(
                        file.type,
                      )
                    ) {
                      notify('Choose a PDF, JPEG or PNG under 2 MB.');
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = () =>
                      update({
                        file: String(reader.result),
                        filename: file.name,
                      });
                    reader.onerror = () =>
                      notify('Could not read this file. Please try again.');
                    reader.readAsDataURL(file);
                  }}
                />
              </span>
            </label>
            {data.file &&
              /^data:(application\/pdf|image\/(png|jpeg));base64,/.test(
                data.file,
              ) && (
                <a
                  className="secondary"
                  download={data.filename}
                  href={data.file}
                >
                  Download evidence
                </a>
              )}
            {practice && <ExamSource day={e.data.day} />}
          </div>
        )}
      </div>
    );
  }
  function calendar() {
    const anchor = new Date(date + 'T00:00:00Z');
    const start = new Date(anchor);
    if (view === 'Week')
      start.setUTCDate(start.getUTCDate() - start.getUTCDay());
    if (view === 'Month') start.setUTCDate(1);
    const count =
      view === 'Week'
        ? 7
        : view === 'Day'
          ? 1
          : new Date(
              Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
            ).getUTCDate();
    function move(n: number) {
      const next = new Date(start);
      if (view === 'Month') next.setUTCMonth(next.getUTCMonth() + n);
      else next.setUTCDate(next.getUTCDate() + count * n);
      setDate(next.toISOString().slice(0, 10));
    }
    const iso = date;
    const lessonDates = insights(store, profile).plan.dates;
    const booked = new Set([
      ...profile.goals.filter((g) => !g.done).map((g) => g.date),
      ...entries
        .filter(
          (e) =>
            ['cards', 'events', 'work'].includes(e.kind) && !e.data.mastered,
        )
        .map((e) => e.data.date),
      profile.plan?.targets['1'],
      ...(!profile.plan?.paused ? Object.values(lessonDates) : []),
      ...Object.values(profile.plan?.reviews || {})
        .filter((r) => r.level < 5 && r.date > day())
        .map((r) => r.date),
      ...(guidedDue || revisions.length ? [day()] : []),
    ]);
    const format = (d: Date, options: Intl.DateTimeFormatOptions) =>
      d.toLocaleDateString('en', { ...options, timeZone: 'UTC' });
    return (
      <section className="card stack">
        <div className="actions">
          <h2>{format(anchor, { month: 'long', year: 'numeric' })}</h2>
          {['Day', 'Week', 'Month'].map((v) => (
            <button
              key={v}
              aria-pressed={view === v}
              className={view === v ? 'primary' : 'secondary'}
              onClick={() => setView(v)}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="actions calendar-controls">
          <button
            className="secondary"
            aria-label={'Previous ' + view}
            onClick={() => move(-1)}
          >
            ‹
          </button>
          <input
            type="date"
            aria-label="Calendar date"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
          <button
            className="secondary"
            aria-label={'Next ' + view}
            onClick={() => move(1)}
          >
            ›
          </button>
          <button className="secondary" onClick={() => setDate(day())}>
            Today
          </button>
        </div>
        {view !== 'Day' && (
          <div className="date-grid">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label) => (
              <strong key={label}>{label}</strong>
            ))}
            {Array.from({ length: count }, (_, i) => {
              const d = new Date(+start + i * 86400000);
              const key = d.toISOString().slice(0, 10);
              return (
                <button
                  key={key}
                  style={
                    i === 0
                      ? { gridColumnStart: start.getUTCDay() + 1 }
                      : undefined
                  }
                  aria-label={
                    format(d, { dateStyle: 'full' }) +
                    (booked.has(key) ? ', scheduled items' : '')
                  }
                  aria-current={key === day() ? 'date' : undefined}
                  aria-pressed={key === iso}
                  onClick={() => setDate(key)}
                >
                  {d.getUTCDate()}
                  {booked.has(key) && <i />}
                </button>
              );
            })}
          </div>
        )}
        <div className="schedule">
          <div>
            <div className="actions">
              <h3>
                {format(anchor, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </h3>
              <button
                className="secondary"
                onClick={() => open('events', { date: iso })}
              >
                + Add event
              </button>
            </div>
            {!booked.has(iso) && <p>Nothing scheduled for this day.</p>}
            {profile.plan?.targets['1'] === iso && (
              <Link href="/career-path">CLF-C02 exam</Link>
            )}
            {profile.plan &&
              !profile.plan.paused &&
              Object.entries(lessonDates)
                .filter(([, date]) => date === iso)
                .map(([n]) => (
                  <Link key={n} href={'/learning/clf-c02/day/' + n}>
                    CLF · Day {n}
                  </Link>
                ))}
            {profile.plan &&
              iso > day() &&
              Object.values(profile.plan.reviews).some(
                (r) => r.date === iso && r.level < 5,
              ) && <Link href="/revision">Scheduled recall</Link>}
            {entries
              .filter(
                (e) =>
                  ['cards', 'work', 'events'].includes(e.kind) &&
                  e.data.date === iso &&
                  !e.data.mastered,
              )
              .map((e) => (
                <button
                  className="secondary"
                  key={e.id}
                  onClick={() => open(e.kind, {}, e)}
                >
                  {e.data.time} {e.data.event || cardName(e.kind)} ·{' '}
                  {e.data.title}
                </button>
              ))}
            {iso === day() && guidedDue > 0 && (
              <Link href="/revision">{guidedDue} CLF reviews due</Link>
            )}
            {iso === day() &&
              revisions.map((q) => (
                <Link key={q.ref} href="/revision">
                  Review · {q.title}
                </Link>
              ))}
            {profile.goals
              .filter((g) => g.date === iso && !g.done)
              .map((g) => (
                <label key={g.id}>
                  {g.title}
                  <input
                    type="date"
                    value={g.date}
                    onChange={(ev) => {
                      const value = ev.target.value;
                      if (value)
                        void save({
                          ...profile,
                          goals: profile.goals.map((goal) =>
                            goal.id === g.id ? { ...goal, date: value } : goal,
                          ),
                        });
                    }}
                  />
                </label>
              ))}
          </div>
        </div>
      </section>
    );
  }
  const exam = !managing && exams.includes(kind);
  return (
    <div className="stack">
      {header}
      {feedback}
      {practice && clf && profile.path !== clf.id && hasCurrent && (
        <div className="actions">
          <Link
            className={scope === clf.id ? 'primary' : 'secondary'}
            href={'/' + page + '?path=clf-c02'}
            onClick={() => {
              search('');
              setFilter('');
              paginate(0);
            }}
          >
            CLF-C02
          </Link>
          <Link
            className={scope === profile.path ? 'primary' : 'secondary'}
            href={'/' + page + '?path=current'}
            onClick={() => {
              search('');
              setFilter('');
              paginate(0);
            }}
          >
            Current path
          </Link>
        </div>
      )}
      {exam && (
        <div className="stats">
          {[
            ['Available', rows.length],
            ['Completed', history.length],
            [
              'Average score',
              scores.length
                ? Math.round(
                    scores.reduce((s, a) => s + Number(a.score), 0) /
                      scores.length,
                  ) + '%'
                : '—',
            ],
          ].map(([name, value]) => (
            <div className="card stat" key={name}>
              {name}
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      )}
      {page === 'revision' && mistakes.length > 0 && (
        <section className="card stack">
          <h2>Incorrect answers · {mistakes.length}</h2>
          {[...new Set(mistakes.map((q) => q.topic || 'General'))].map((t) => (
            <p key={t}>
              {t} ·{' '}
              {mistakes.filter((q) => (q.topic || 'General') === t).length}{' '}
              missed
            </p>
          ))}
          {revisions.map((q) => (
            <div key={q.ref}>
              <strong>{q.title}</strong>
              <p>
                {q.answer} {q.explanation}
              </p>
              <button
                className="secondary"
                onClick={() =>
                  open('cards', {
                    title: q.title,
                    topic: q.topic || '',
                    back: [q.answer, q.explanation].join('\n'),
                    ref: q.ref,
                  })
                }
              >
                Schedule review
              </button>
            </div>
          ))}
        </section>
      )}
      {page === 'calendar' && calendar()}
      {managing && kind === 'users' && store.manageLearners && (
        <section className="card stack">
          <h2>Add a learner</h2>
          <p>
            Each learner starts with a private notebook, an empty study history
            and no enrolled courses.
          </p>
          <form
            className="actions"
            onSubmit={(event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const fields = new FormData(form);
              const username = String(fields.get('username'))
                .trim()
                .toLowerCase();
              void run(
                {
                  op: 'createLearner',
                  username,
                  password: fields.get('password'),
                },
                'Account created for ' + username + '. They can now sign in.',
              ).then((ok) => {
                if (ok) {
                  form.reset();
                  search('');
                  setFilter('');
                  paginate(0);
                }
              });
            }}
          >
            <label>
              Username
              <input
                name="username"
                autoComplete="off"
                required
                minLength={3}
                maxLength={32}
                pattern="[A-Za-z0-9][A-Za-z0-9._\-]{2,31}"
                placeholder="e.g. priya_01"
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={12}
                maxLength={128}
                placeholder="At least 12 characters"
              />
            </label>
            <button type="submit" className="primary" disabled={busy}>
              {busy ? 'Saving…' : 'Create learner'}
            </button>
          </form>
        </section>
      )}
      <div className={page === 'notes' ? 'notebook-tools' : 'actions'}>
        {practice ? (
          <strong className="practice-scope">
            {clf && scope === clf.id ? 'CLF-C02 · ' : ''}
            {filtered.length} {cardName(kind).toLowerCase()}
          </strong>
        ) : (
          <h2>{cardName(kind)}</h2>
        )}
        <input
          type="search"
          aria-label={'Search ' + cardName(kind)}
          placeholder={'Search ' + cardName(kind).toLowerCase()}
          value={query}
          onChange={(e) => {
            search(e.target.value);
            paginate(0);
          }}
        />
        {filters.length > 0 && (
          <select
            aria-label="Filter"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              paginate(0);
            }}
          >
            <option value="">All</option>
            {filters.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        )}
        {((managing && kind !== 'users') ||
          (!managing && !content.includes(kind))) && (
          <button className="primary" onClick={() => open(kind)}>
            {page === 'notes'
              ? kind === 'notes'
                ? '+ New note'
                : '+ New bookmark'
              : '+ Create'}
          </button>
        )}
        {kind === 'questions' && (
          <button className="secondary" onClick={() => open('import')}>
            Bulk import
          </button>
        )}
      </div>
      {!filtered.length && (
        <div className="card cat-empty">
          <StudyCat />
          <h3>{filter || query ? 'No matches found' : 'No entries yet'}</h3>
          {!managing && !filter && !query && kind === 'resources' && (
            <Link className="secondary" href="/learning-hub">
              Browse AWS training
            </Link>
          )}
          {!managing && !filter && !query && kind === 'work' && (
            <p>
              Create a project to track milestones and link your repository.
            </p>
          )}
          {!managing && !filter && !query && kind === 'notes' && (
            <p>
              Create a note to keep lesson summaries and questions together.
            </p>
          )}
          {(filter || query) && (
            <button
              className="secondary"
              onClick={() => {
                search('');
                setFilter('');
                paginate(0);
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
      {filtered.slice(offset, offset + 8).map((e, index) => {
        const d = e.data;
        const active = mine.find((a) => a.exam.id === e.id && !a.finished);
        const fav = favorites(e);
        const isLab = !managing && kind === 'labs';
        const Container = isLab ? 'details' : 'section';
        const Heading = isLab ? 'summary' : 'div';
        const tasks = isLab ? lines(d.steps) : [];
        const progress = isLab ? find('progress', e.id)?.data : undefined;
        const completed = tasks.filter(
          (t) => progress?.['task:' + t] === 'Done',
        ).length;
        return (
          <Container
            className={isLab ? 'card lab-entry' : 'card stack'}
            key={e.id}
            open={isLab && filtered.length === 1 ? true : undefined}
          >
            <Heading className={isLab ? 'lab-heading' : 'actions'}>
              {isLab && d.day && (
                <span className="lab-day">
                  Day <b>{d.day}</b>
                </span>
              )}
              {isLab ? (
                <span className="lab-name">
                  <b>{d.title.replace(/^Day [0-9]+ · /, '')}</b>
                  <small>
                    {[d.mode, d.difficulty].filter(Boolean).join(' · ')}
                  </small>
                </span>
              ) : (
                <>
                  <h2>
                    {d.pinned ? '★ ' : ''}
                    {d.title}
                  </h2>
                  <small>
                    {managing
                      ? e.status
                      : [
                          d.mode,
                          d.difficulty,
                          d.format,
                          d.category,
                          d.folder,
                          d.tags,
                          d.date,
                          d.event,
                          d.time,
                          entries.find((r) => r.id === d.lesson)?.data.title,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                  </small>
                </>
              )}
              {isLab && (
                <>
                  <span className="lab-count">
                    {completed === tasks.length && tasks.length
                      ? 'Completed'
                      : completed + ' of ' + tasks.length + ' steps'}
                    <progress
                      aria-label="Lab steps completed"
                      max={tasks.length || 1}
                      value={completed}
                    />
                  </span>
                  <ChevronDown size={19} />
                </>
              )}
            </Heading>
            {kind === 'users' ? (
              !store.manageLearners &&
              e.id !== 'user:' + user && (
                <select
                  aria-label="Permission"
                  value={e.status}
                  onChange={(ev) =>
                    run({ op: 'role', id: e.id, status: ev.target.value })
                  }
                >
                  {filters.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              )
            ) : (
              <>
                {!managing && (
                  <>
                    <div className="stack">
                      {!isLab && d.prerequisites && (
                        <p>Prerequisites · {d.prerequisites}</p>
                      )}
                      {(d.body || d.documentation) && (
                        <Markdown>{d.body || d.documentation}</Markdown>
                      )}
                      {!isLab && (d.url || d.github) && (
                        <a
                          className="secondary"
                          href={d.url || d.github}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open link ↗
                        </a>
                      )}
                      {!exam && !isLab && index % 3 === 0 && (
                        <PageCat page={page} start={5 + index / 3} count={1} />
                      )}
                      {kind === 'resources' && (
                        <button
                          className="secondary"
                          onClick={() =>
                            fav
                              ? run({ op: 'remove', id: fav.id })
                              : saveItem('favorites', {
                                  title: d.title,
                                  ref: e.id,
                                })
                          }
                        >
                          {fav ? '★ Remove favorite' : '☆ Favorite'}
                        </button>
                      )}
                      {kind === 'projects' && (
                        <button
                          className="primary"
                          onClick={() =>
                            open('work', {
                              title: d.title,
                              milestones: d.milestones || '',
                              documentation: d.documentation || '',
                            })
                          }
                        >
                          Use template
                        </button>
                      )}
                      {['labs', 'work'].includes(kind) && practical(e)}
                      {kind === 'cards' && (
                        <>
                          <details>
                            <summary>Reveal answer</summary>
                            {d.back}
                          </details>
                          <button
                            className="secondary"
                            onClick={() =>
                              saveItem(
                                kind,
                                { ...d, mastered: d.mastered ? '' : 'yes' },
                                e.id,
                              )
                            }
                          >
                            {d.mastered ? 'Mastered · Reopen' : 'Mark mastered'}
                          </button>
                        </>
                      )}
                      {exam && (
                        <>
                          <p>{d.instructions}</p>
                          <div className="buddy-row">
                            <strong>
                              {lines(d.questions).length} questions ·{' '}
                              {+d.minutes ? d.minutes + ' min' : 'Untimed'} ·
                              Pass at {d.pass}%
                            </strong>
                            <PageCat
                              page={page}
                              start={3 + ((offset + index) % 6)}
                              count={1}
                            />
                          </div>
                          <button
                            className="primary"
                            disabled={busy}
                            onClick={() =>
                              active
                                ? select(active.id)
                                : run({ op: 'start', kind, id: e.id })
                            }
                          >
                            {active
                              ? 'Resume'
                              : history.some((a) => a.exam.id === e.id)
                                ? 'Retake'
                                : 'Start'}
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
                {(managing || e.status === 'private') && (
                  <div className="actions">
                    <button
                      className="secondary"
                      onClick={() => open(kind, {}, e)}
                    >
                      Edit
                    </button>
                    {managing ? (
                      <button
                        className="secondary"
                        onClick={() =>
                          saveItem(
                            kind,
                            d,
                            e.id,
                            e.status === 'archived' ? 'draft' : 'archived',
                          )
                        }
                      >
                        {e.status === 'archived' ? 'Restore draft' : 'Archive'}
                      </button>
                    ) : (
                      <button
                        className="secondary"
                        onClick={() => {
                          if (confirm('Delete this entry?'))
                            void run({ op: 'remove', id: e.id }, 'Deleted');
                        }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </Container>
        );
      })}
      <div className="actions">
        {filtered.length > 8 && (
          <span>
            {offset + 1}–{Math.min(offset + 8, filtered.length)} of{' '}
            {filtered.length}
          </span>
        )}
        {offset > 0 && (
          <button className="secondary" onClick={() => paginate(offset - 8)}>
            Previous
          </button>
        )}
        {filtered.length > offset + 8 && (
          <button className="secondary" onClick={() => paginate(offset + 8)}>
            Next
          </button>
        )}
      </div>
      {exam && (
        <section className="card stack">
          <h2>Attempt history</h2>
          {!history.length && <p>No completed attempts.</p>}
          {history.map((a) => (
            <button
              className="secondary"
              key={a.id}
              onClick={() => select(a.id)}
            >
              {a.exam.title} · {new Date(a.finished).toLocaleString()} ·{' '}
              {a.score === null ? 'Pending' : a.score + '%'} · Review
            </button>
          ))}
        </section>
      )}
    </div>
  );
}
