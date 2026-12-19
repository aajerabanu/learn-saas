import { useState } from 'react';
import Link from './workspace-link';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { insights, lessonPath, base } from './insights';
import type { Profile } from './model';
import type { Store } from './catalog';
import './learning-dashboard.css';

type Data = ReturnType<typeof insights>;
function Library({ data }: { data: Data }) {
  const [query, setQuery] = useState('');
  const [module, setModule] = useState('');
  const [limit, setLimit] = useState(3);
  const modules = data.live('modules').filter((e) => e.data.path === data.path);
  const text = query.trim().toLowerCase();
  const cards = data.deck.filter((c) => c.front && c.back);
  const lessons = new Map(data.lessons.map((e) => [e.data.day, e.data]));
  const matches = cards
    .filter((c) => {
      const lesson = lessons.get(c.n);
      return (
        (!module || module === lesson?.module) &&
        [c.front, c.back, lesson?.title].join(' ').toLowerCase().includes(text)
      );
    })
    .sort(
      (a, b) =>
        Number(b.front.toLowerCase().startsWith(text)) -
        Number(a.front.toLowerCase().startsWith(text)),
    );
  return (
    <section className="library-view">
      <header>
        <h2>AWS knowledge base</h2>
        <Link href={'/' + base + '/syllabus'}>View syllabus →</Link>
      </header>
      <p>
        Cloud Practitioner · {cards.length} study cards from{' '}
        {data.lessons.length} lessons
      </p>
      <div className="find-term">
        <label>
          <Search size={18} />
          <input
            type="search"
            aria-label="Find a concept"
            placeholder="Search S3, IAM, EC2…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(3);
            }}
          />
        </label>
        <select
          aria-label="Filter by module"
          value={module}
          onChange={(e) => {
            setModule(e.target.value);
            setLimit(3);
          }}
        >
          <option value="">All modules</option>
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.data.title}
            </option>
          ))}
        </select>
      </div>
      <small role="status">{matches.length} results</small>
      <div className="term-grid">
        {matches.slice(0, limit).map((c) => (
          <article key={c.id}>
            <small>
              Day {c.n} · {data.done(c.n) ? 'Completed' : 'Study card'}
            </small>
            <h3>{c.front}</h3>
            <p>{c.back}</p>
            <footer>
              <Link href={lessonPath(c.n)}>
                Open lesson <ArrowRight size={14} />
              </Link>
              {data.labs.some((l) => l.data.day === c.n) && (
                <Link
                  href={'/labs?find=' + encodeURIComponent('Day ' + c.n + ' ·')}
                >
                  Lab ↗
                </Link>
              )}
            </footer>
          </article>
        ))}
      </div>
      {matches.length > limit && (
        <button className="secondary" onClick={() => setLimit(limit + 6)}>
          Show more
        </button>
      )}
      {!matches.length && (
        <p>
          Try a shorter term or{' '}
          <button
            className="secondary"
            onClick={() => {
              setQuery('');
              setModule('');
            }}
          >
            Clear filters
          </button>
        </p>
      )}
    </section>
  );
}

export function KnowledgeBase({
  store,
  profile,
}: {
  store: Store;
  profile: Profile;
}) {
  const data = insights(store, profile);
  if (!data.cert) return null;
  return (
    <div className="learning-overview">

      <div id="library">
        <Library data={data} />
      </div>
    </div>
  );
}
