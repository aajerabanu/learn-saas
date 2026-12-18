'use client';
import { LittleCat } from './little-cat';
import { useState, useEffect } from 'react';
import { PawPrint, RotateCcw } from 'lucide-react';
import { CatMark } from './study-cat';
import { useToday } from './daily';
import type { Entry } from './catalog';

function shuffle<T>(items: T[], seed: number) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function Round({ cards, day }: { cards: string[][]; day: number }) {
  const [selected, pick] = useState(-1);
  const [matched, match] = useState<number[]>([]);
  const [moves, count] = useState(0);
  const [feedback, say] = useState('');
  const quiz = day % 2 === 1;
  const deck = shuffle(cards, day).slice(0, 4);
  const choices = shuffle([0, 1, 2, 3], day + matched.length * 97);
  const finished = matched.length === 4;
  function choose(i: number) {
    const target = quiz ? matched.length : selected;
    if (target < 0) {
      say('Choose a term first.');
      return;
    }
    count(moves + 1);
    if (i === target) {
      match([...matched, i]);
      pick(-1);
      say('Correct! ' + deck[i][0] + ' · ' + deck[i][1]);
    } else say('Try another match for ' + deck[target][0] + '.');
  }
  return (
    <div className="stack">
      <div className="actions">
        <h2>{quiz ? 'Kitten Quiz' : 'Paw Pairs'}</h2>
        <strong>
          {matched.length}/4 · {moves} tries
        </strong>
        <button
          className="secondary"
          onClick={() => {
            pick(-1);
            match([]);
            count(0);
            say('');
          }}
        >
          <RotateCcw size={15} /> Replay
        </button>
      </div>
      {finished ? (
        <div className="row">
          <CatMark />
          <h3>
            {moves === 4 ? 'Perfect round!' : 'You did it!'} All four in {moves}{' '}
            tries.
          </h3>
        </div>
      ) : (
        <>
          <p>
            {quiz
              ? 'Choose the term that fits the clue.'
              : 'Select a term, then match it to its description.'}
          </p>
          {quiz && <h3>{deck[matched.length][1]}</h3>}
          <div className="pair-grid">
            {!quiz && (
              <div>
                {deck.map(([term], i) => (
                  <button
                    key={i}
                    disabled={matched.includes(i)}
                    aria-pressed={selected === i}
                    className={selected === i ? 'primary' : 'secondary'}
                    onClick={() => {
                      pick(i);
                      say('');
                    }}
                  >
                    {matched.includes(i) ? '✓ ' : ''}
                    {term}
                  </button>
                ))}
              </div>
            )}
            <div className={quiz ? 'quiz-options' : ''}>
              {choices.map((i) => (
                <button
                  className="secondary"
                  key={i}
                  disabled={!quiz && matched.includes(i)}
                  onClick={() => choose(i)}
                >
                  {!quiz && matched.includes(i) ? '✓ ' : ''}
                  {deck[i][quiz ? 0 : 1]}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      <div role="status">{feedback}</div>
    </div>
  );
}

export function DailyGame({ entries }: { entries: Entry[] }) {
  const today = useToday();
  const [preview, setPreview] = useState(false);
  const cards = entries
    .filter(
      (e) =>
        e.kind === 'lessons' &&
        e.status === 'published' &&
        e.data.path?.endsWith(':clf:path'),
    )
    .sort((a, b) => +a.data.day - Number(b.data.day))
    .flatMap((e) =>
      (e.data.deck || '')
        .split('\n')
        .map((line) => line.split('=').map((v) => v.trim()))
        .filter(([term, definition]) => term && definition),
    );
  useEffect(() => {
    if (today && location.hash === '#daily-game')
      document.getElementById('daily-game')?.scrollIntoView();
  }, [today]);
  if (!today || cards.length < 4) return null;
  const day = today + Number(preview);
  return (
    <section id="daily-game" className="card stack daily-game">
      <LittleCat spot="game" />
      <div className="actions">
        <PawPrint />
        <h2>Daily game</h2>
        {[false, true].map((option) => (
          <button
            key={String(option)}
            className={preview === option ? 'primary' : 'secondary'}
            aria-pressed={preview === option}
            onClick={() => setPreview(option)}
          >
            {option ? 'Tomorrow' : 'Today'}
          </button>
        ))}
      </div>
      <Round key={day} day={day} cards={cards} />
    </section>
  );
}
