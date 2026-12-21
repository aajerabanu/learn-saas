import { useState, useRef, useEffect } from 'react';
import { LittleCat } from './little-cat';
import { stories } from './english-stories';
import './english.css';

const friends = [
  ['reader', 'Maple'],
  ['snow', 'Luna'],
  ['tuxedo', 'Oreo'],
  ['calico', 'Mochi'],
  ['cloud', 'Bean'],
  ['nap', 'Misty'],
  ['point', 'Chai'],
  ['quote', 'Cocoa'],
  ['game', 'Peaches'],
] as const;

export function English({
  clock,
  dayEnd,
  finish,
}: {
  clock: React.ReactNode;
  dayEnd: number;
  finish: () => void;
}) {
  const day = Math.floor(dayEnd / 86400000);
  const { title, text, words, lesson } = stories[day % stories.length];
  const [spot, name] = friends[day % friends.length];
  const [step, go] = useState(0);
  const [answer, pick] = useState('');
  const [playing, play] = useState(false);
  const [audio, enable] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    enable(true);
    return () => speechSynthesis.cancel();
  }, [step]);
  useEffect(() => {
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [step]);
  const question = words[step - 1];
  const correct = answer === question?.[0];
  const pattern = new RegExp(
    '(' + words.map((w) => w[0]).join('|') + ')',
    'gi',
  );
  return (
    <main className="english-day">
      <article>
        <div className="english-clock">{clock}</div>
        <header>
          <span>Daily English · 2–3 min</span>
          <button onClick={finish}>
            {step === 4 ? 'Close' : 'Skip for today'}
          </button>
        </header>
        <progress value={step + 1} max={5} aria-label="Lesson progress" />
        <LittleCat spot={spot} />
        <b>
          {step === 0
            ? 'Hi, I’m ' + name + '! Let me tell you a story.'
            : step === 4
              ? 'Well done! · ' + name
              : 'Help ' + name + ' find the word · ' + step + '/3'}
        </b>
        <h1 ref={heading} tabIndex={-1}>
          {step === 0
            ? title
            : step === 4
              ? 'One thing to remember'
              : 'Fill in the blank'}
        </h1>
        {step === 0 && (
          <>
            {audio && (
              <button
                className="read"
                onClick={() => {
                  if (playing) {
                    speechSynthesis.cancel();
                    play(false);
                    return;
                  }
                  const voice = new SpeechSynthesisUtterance(text.join(' '));
                  voice.lang = 'en-IN';
                  voice.rate = 0.83;
                  voice.onend = () => play(false);
                  voice.onerror = () => {
                    play(false);
                    enable(false);
                  };
                  play(true);
                  speechSynthesis.speak(voice);
                }}
              >
                {playing ? 'Stop reading' : 'Listen to the story'}
              </button>
            )}
            <div className="passage">
              {text.map((p) => (
                <p key={p}>
                  {p
                    .split(pattern)
                    .map((part, i) =>
                      i % 2 ? <mark key={i}>{part}</mark> : part,
                    )}
                </p>
              ))}
            </div>
            <h2>Three everyday words</h2>
            {words.map(([word, meaning, example]) => (
              <div className="definition" key={word}>
                <strong>{word}</strong> · {meaning}
                <br />
                <em>{example.replace('___', word)}</em>
              </div>
            ))}
          </>
        )}
        {question && (
          <>
            <p className="sentence">
              {question[2].replace('___', correct ? answer : '_____')}
            </p>
            <div className="choices">
              {[0, 1, 2].map((i) => {
                const word = words[(day + i) % 3][0];
                return (
                  <button
                    key={word}
                    aria-pressed={answer === word}
                    disabled={correct}
                    onClick={() => pick(word)}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
            <p role="status">
              {correct
                ? 'You got it! ' + answer + ' · ' + question[1]
                : answer
                  ? 'Try again. Look for a word that means “' +
                    question[1].toLowerCase() +
                    '”.'
                  : 'Choose a word, then say the sentence aloud.'}
            </p>
          </>
        )}
        {step === 4 && (
          <>
            <p className="sentence">{lesson}</p>
            <p>
              Before you go, try saying a sentence of your own with{' '}
              <strong>{words[0][0]}</strong>.
            </p>
          </>
        )}
        <button
          className="next"
          disabled={!!question && !correct}
          onClick={() => {
            if (step === 4) return finish();
            play(false);
            pick('');
            go(step + 1);
          }}
        >
          {
            [
              'Play the word game',
              'Next word',
              'Next word',
              'See the takeaway',
              'Continue to dashboard',
            ][step]
          }{' '}
          →
        </button>
      </article>
    </main>
  );
}
