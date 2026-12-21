import { useState, useRef, useEffect } from 'react';
import { LittleCat } from './little-cat';
import { stories } from './english-stories';
import './english.css';
import { Volume2, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';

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
  const [page, turn] = useState(0);
  const [back, reverse] = useState(false);
  const [step, go] = useState(0);
  const [answer, pick] = useState('');
  const [playing, play] = useState(false);
  const [audio, enable] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    enable(true);
    return () => speechSynthesis.cancel();
  }, [step, page]);
  useEffect(() => {
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [step, page]);
  const question = words[step - 1];
  const correct = answer === question?.[0];
  const pattern = new RegExp(
    '(' + words.map((w) => w[0]).join('|') + ')',
    'gi',
  );
  const reading = step === 0 && page < text.length;
  const picture = reading ? day % stories.length : step === 4 ? 8 : 7;
  const move = (direction: number) => {
    reverse(direction < 0);
    play(false);
    pick('');
    if (step === 0 && page + direction <= text.length) turn(page + direction);
    else go(step + direction);
  };
  return (
    <main className="english-day">
      <div className="book-frame">
        <header>
          <span>Daily English · 2–3 min</span>
          <div className="english-clock">{clock}</div>
          <button onClick={finish}>
            {step === 4 ? 'Close' : 'Skip for today'}
          </button>
        </header>
        <div className="spread">
          <div className="painting">
            <div
              role="img"
              aria-label={
                reading
                  ? title + ' with Nila and her kitten'
                  : step === 4
                    ? 'Nila hugs the kitten at sunset'
                    : 'Nila and the kitten read together'
              }
              style={{
                backgroundPosition:
                  [0.6, 50, 99.4][picture % 3] +
                  '% ' +
                  [0.6, 50, 99.4][Math.floor(picture / 3)] +
                  '%',
              }}
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Sparkles
                  key={i}
                  aria-hidden
                  style={{
                    left: [14, 78, 62, 26, 90, 47][i] + '%',
                    top: [17, 9, 78, 86, 63, 14][i] + '%',
                    animationDelay: -i * 0.57 + 's',
                  }}
                />
              ))}
            </div>
          </div>
          <section
            key={page + '-' + step}
            className={'leaf ' + (back ? 'reverse' : '')}
          >
            <div className="narrator">
              <LittleCat spot={spot} />
              <b>
                {reading
                  ? 'Story time with ' + name
                  : step === 4
                    ? 'Well done! · ' + name
                    : step
                      ? 'Word game · ' + step + '/3'
                      : 'Word corner'}
              </b>
            </div>
            <h1 tabIndex={-1} ref={heading}>
              {reading
                ? title
                : step === 0
                  ? 'Three everyday words'
                  : step === 4
                    ? 'One thing to remember'
                    : 'Fill in the blank'}
            </h1>
            {reading && (
              <>
                <p className="passage">
                  {text[page]
                    .split(pattern)
                    .map((part, i) =>
                      i % 2 ? <mark key={i}>{part}</mark> : part,
                    )}
                </p>
                {audio && (
                  <button
                    className="read"
                    onClick={() => {
                      if (playing) {
                        speechSynthesis.cancel();
                        play(false);
                        return;
                      }
                      const voice = new SpeechSynthesisUtterance(text[page]);
                      voice.lang = 'en-IN';
                      voice.rate = 0.83;
                      voice.onend = () => play(false);
                      voice.onerror = () => play(false);
                      play(true);
                      speechSynthesis.speak(voice);
                    }}
                  >
                    <Volume2 size={17} />{' '}
                    {playing ? 'Stop reading' : 'Read this page'}
                  </button>
                )}
              </>
            )}
            {!reading &&
              !step &&
              words.map(([word, meaning, example]) => (
                <div className="definition" key={word}>
                  <strong>{word}</strong> · {meaning}
                  <br />
                  <em>{example.replace('___', word)}</em>
                </div>
              ))}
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
            <footer>
              <button
                disabled={!page && !step}
                onClick={() => move(-1)}
                aria-label="Previous page"
              >
                <ArrowLeft size={20} />
              </button>
              <span>{reading ? page + 1 + ' / ' + text.length : ''}</span>
              <button
                className="next"
                disabled={!!question && !correct}
                onClick={() => (step === 4 ? finish() : move(1))}
              >
                {reading
                  ? page === text.length - 1
                    ? 'New words'
                    : 'Turn page'
                  : [
                      'Play word game',
                      'Next word',
                      'Next word',
                      'Takeaway',
                      'Dashboard',
                    ][step]}{' '}
                <ArrowRight size={17} />
              </button>
            </footer>
          </section>
        </div>
      </div>
    </main>
  );
}
