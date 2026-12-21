import { useState } from 'react';
import Link from './workspace-link';
import { lessonPath, type insights } from './insights';
import type { RequestAction } from './player';
const modes = [
  'Explain topic',
  'Ask tutor',
  'Explain my mistake',
  'Generate practice',
  'Interview',
  'Revision notes',
  'Compare services',
  'Lab help',
  'Study planner',
];
export function Tutor({
  info,
  request,
}: {
  info: ReturnType<typeof insights>;
  request: RequestAction;
}) {
  const [mode, setMode] = useState(modes[0]);
  const [text, setText] = useState('');
  const [result, setResult] = useState<{
    body: string;
    days: string[];
    answer?: string;
    model?: boolean;
  }>();
  const [busy, wait] = useState(false);
  const next = info.next || info.lessons[0];
  async function ask() {
    wait(true);
    const tokens =
      text
        .toLowerCase()
        .match(/[a-z0-9]+/g)
        ?.filter(
          (t) =>
            ![
              'the',
              'what',
              'how',
              'with',
              'does',
              'is',
              'for',
              'and',
              'are',
              'aws',
              'in',
              'to',
              'a',
            ].includes(t),
        ) || [];
    const docs = info.lessons.map((l) => ({
      l,
      words:
        (l.data.title + ' ' + l.data.body).toLowerCase().match(/[a-z0-9]+/g) ||
        ([] as string[]),
    }));
    const weights = tokens.map(
      (t) =>
        Math.log(
          (1 + docs.length) /
            (1 + docs.filter((d) => d.words.includes(t)).length),
        ) + 1,
    );
    const ranked = docs
      .map(({ l, words }) => ({
        l,
        score: tokens.reduce(
          (sum, t, i) =>
            sum + weights[i] * Math.log1p(words.filter((w) => w === t).length),
          0,
        ),
      }))
      .filter((r) => r.score)
      .sort((a, b) => b.score - a.score);
    const sources = ranked.length ? ranked.slice(0, 2).map((r) => r.l) : [next];
    const cards = info.deck
      .filter((c) => sources.some((s) => s.data.day === c.n))
      .sort(
        (a, b) =>
          Number(tokens.includes(b.front.toLowerCase())) -
          Number(tokens.includes(a.front.toLowerCase())),
      );
    const first = cards[0],
      second = cards[1];
    const mistake = info.mistakes[0];
    const days = sources.map((s) => s.data.day);
    const cases = sources
      .map(
        (l) =>
          l.data.body.split('## In practice')[1]?.split('##')[0] || l.data.body,
      )
      .join('\n');
    const summary = cards.map((c) => c.front + ' — ' + c.back).join('\n');
    const local = [
      summary + '\n' + cases,
      cases + '\n' + summary,
      mistake
        ? mistake.front + '\n' + mistake.back
        : 'No missed questions yet.',
      'Which concept fits this requirement? ' + first?.back,
      'How would you distinguish ' +
        first?.front +
        ' from ' +
        second?.front +
        '?',
      summary,
      summary + '\n' + cases,
      sources
        .map(
          (s) => info.labs.find((l) => l.data.day === s.data.day)?.data.steps,
        )
        .join('\n') +
        '\n' +
        cases,
      'Continue with ' +
        next?.data.title +
        '. ' +
        info.due.length +
        ' reviews due. Focus on ' +
        (info.weak[0]?.title || 'timed practice') +
        '.',
    ];
    const index = modes.indexOf(mode);
    try {
      const response = await request({
        op: 'tutor',
        prompt: text,
        mode,
        days,
        progress: {
          completed: info.complete,
          current: next.data.day,
          coverage: info.coverage,
          weak: info.weak.map((d) => d.domain),
        },
      });
      setResult({
        days: index === 2 && mistake ? [mistake.n] : days,
        model: !!response.reply,
        body:
          response.reply ||
          (tokens.length && !ranked.length && ![2, 8].includes(index)
            ? 'No matching approved lesson. Try a service name or a syllabus topic.'
            : local[index]),
        answer: response.reply
          ? undefined
          : index === 3
            ? first.front
            : index === 4
              ? summary
              : undefined,
      });
    } catch (e) {
      setResult({ body: (e as Error).message, days: [] });
    } finally {
      wait(false);
    }
  }
  return (
    <section className="card stack">
      <h2>CLF-C02 study partner</h2>
      <p>
        {info.complete} days complete · {info.readiness}% readiness ·{' '}
        {info.due.length} reviews due
      </p>
      <div className="actions">
        {modes.map((m) => (
          <button
            className={m === mode ? 'primary' : 'secondary'}
            key={m}
            disabled={busy}
            onClick={() => {
              setMode(m);
              setResult(undefined);
            }}
          >
            {m}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask();
        }}
      >
        <label>
          Question or topic
          <textarea
            placeholder="How do S3 and EBS differ?"
            maxLength={1200}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <button className="primary" disabled={busy || !next}>
          {busy ? 'Searching…' : mode}
        </button>
      </form>
      {result && (
        <>
          <small>
            {result.model
              ? 'AI response · Check linked references'
              : 'Offline lesson search · Aajera Space’s practice'}
          </small>
          <p>{result.body}</p>
          {result.answer && (
            <details>
              <summary>Reveal answer</summary>
              {result.answer}
            </details>
          )}
          <div className="actions">
            {result.days.map((n) => (
              <a
                key={'source' + n}
                className="secondary"
                target="_blank"
                rel="noreferrer"
                href={info.lessons.find((l) => l.data.day === n)?.data.url}
              >
                AWS reference · {n} ↗
              </a>
            ))}
            {result.days.map((n) => (
              <Link key={n} className="secondary" href={lessonPath(n)}>
                Day {n}
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
