import { useEffect, useRef, useState } from 'react';
import { lines, manual, modes, options, type Attempt } from './catalog';
export type RequestAction = (payload: Record<string, unknown>) => Promise<any>;
export function Player({
  attempt: a,
  request,
  refresh,
  close,
}: {
  attempt: Attempt;
  request: RequestAction;
  refresh: () => Promise<void>;
  close: () => void;
}) {
  const [index, select] = useState(0);
  const [answers, setAnswers] = useState(a.answers);
  const [flags, setFlags] = useState(a.flags);
  const [now, tick] = useState(Date.now());
  const [status, setStatus] = useState('Saved');
  const queue = useRef(Promise.resolve());
  const version = useRef(a.revision);
  const locked = useRef(false);
  const latest = useRef({ answers, flags });
  function sync(next = latest.current, finish = false) {
    if (locked.current) return;
    latest.current = next;
    locked.current = finish;
    setStatus(finish ? 'Submitting…' : 'Saving…');
    queue.current = queue.current
      .then(async () => {
        const result = await request({
          id: a.id,
          op: finish ? 'finish' : 'answer',
          revision: version.current,
          ...next,
        });
        version.current = result.revision;
        if (result.finished) await refresh();
        else if (next === latest.current) setStatus('Saved');
      })
      .catch((e) => {
        locked.current = false;
        setStatus(e.message);
      });
  }
  useEffect(() => {
    const timer = setInterval(() => {
      tick(Date.now());
      if (a.end && Date.now() >= a.end && !locked.current)
        sync(latest.current, true);
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  const q = a.questions[index],
    key = String(index),
    value = answers[key] || '';
  const remaining = Math.max(0, Math.ceil((a.end - now) / 1000));
  function answer(text: string) {
    const updated = { ...answers, [key]: text };
    setAnswers(updated);
    sync({ answers: updated, flags });
  }
  return (
    <section className="card stack">
      <div className="actions">
        <h2>{a.exam.title}</h2>
        <strong>
          {a.end
            ? Math.floor(remaining / 60) +
              'm ' +
              (remaining % 60) +
              's remaining'
            : 'Untimed'}
        </strong>
        <small role="status">{status}</small>
      </div>
      <div className="actions">
        {a.questions.map((_, i) => (
          <button
            key={i}
            className={i === index ? 'primary' : 'secondary'}
            onClick={() => select(i)}
          >
            {i + 1}
            {answers[i] ? ' ✓' : ''}
            {flags.includes(String(i)) ? ' ⚑' : ''}
          </button>
        ))}
      </div>
      <h3>{q.title}</h3>
      <p>{q.type}</p>
      {manual(q) ? (
        <textarea
          aria-label="Response"
          value={value}
          onChange={(e) => answer(e.target.value)}
        />
      ) : (
        options(q).map((choice) => (
          <label className="checkbox" key={choice}>
            <input
              type={q.type === modes[1] ? 'checkbox' : 'radio'}
              name="choice"
              checked={lines(value).includes(choice)}
              onChange={(e) =>
                answer(
                  q.type !== modes[1]
                    ? choice
                    : e.target.checked
                      ? [...lines(value), choice].join('\n')
                      : lines(value)
                          .filter((v) => v !== choice)
                          .join('\n'),
                )
              }
            />
            {choice}
          </label>
        ))
      )}
      <div className="actions">
        <button
          className="secondary"
          onClick={() => {
            const updated = flags.includes(key)
              ? flags.filter((f) => f !== key)
              : [...flags, key];
            setFlags(updated);
            sync({ answers, flags: updated });
          }}
        >
          {flags.includes(key) ? 'Remove flag' : 'Flag for review'}
        </button>
        {index + 1 < a.questions.length && (
          <button className="primary" onClick={() => select(index + 1)}>
            Next question
          </button>
        )}
        <button
          className="secondary"
          disabled={status !== 'Saved'}
          onClick={async () => {
            await refresh();
            close();
          }}
        >
          Exit
        </button>
        <button
          className="primary"
          onClick={() => {
            if (confirm('Submit this attempt for grading?'))
              sync(latest.current, true);
          }}
        >
          Submit attempt
        </button>
      </div>
    </section>
  );
}
export function Result({
  a,
  grade,
}: {
  a: Attempt;
  grade?: (i: number, correct: boolean) => void;
}) {
  return (
    <section className="card stack">
      <h2>
        {a.exam.title} ·{' '}
        {a.score === null
          ? 'Awaiting grading'
          : a.score + '% · ' + (a.score >= +a.exam.pass ? 'Passed' : 'Failed')}
      </h2>
      <p>
        {a.questions.filter((q, i) => !q.unscored && a.grades[i]).length} of{' '}
        {a.questions.filter((q) => !q.unscored).length} scored items correct ·{' '}
        {Math.ceil((a.finished - a.start) / 1000)} seconds ·{' '}
        {new Date(a.finished).toLocaleString()}
      </p>
      {a.questions.map((q, i) => (
        <div className="review" key={i}>
          <h3>
            {i + 1}. {q.title}
          </h3>
          <p>
            {a.grades[i] === undefined
              ? 'Pending'
              : a.grades[i]
                ? 'Correct'
                : 'Incorrect'}{' '}
            · Response: {a.answers[i] || 'Unanswered'}
          </p>
          <p>Expected: {q.answer || 'Instructor review'}</p>
          <p>{q.explanation}</p>
          {q.unscored && <p>Unscored practice item</p>}
          {q.url && (
            <a
              className="secondary"
              href={q.url}
              target="_blank"
              rel="noreferrer"
            >
              Reference ↗
            </a>
          )}
          {grade && manual(q) && (
            <div className="actions">
              {[true, false].map((v) => (
                <button
                  className="secondary"
                  key={String(v)}
                  onClick={() => grade(i, v)}
                >
                  {v ? 'Accept' : 'Reject'}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
