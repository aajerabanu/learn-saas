import { useRef } from 'react';
import { LittleCat } from './little-cat';
import { CatMark } from './study-cat';
import meanings from './kural-meanings.json';
import { BookOpen, Quote, X, ArrowRight } from 'lucide-react';
import sayings from './sayings.json';
// Tamil verses and Mu. Varadarajan commentary (mv), ordered by verse number.
// Transcription: https://github.com/tk120404/thirukkural
import kurals from './kurals.json';

export function DailyWisdom({ day }: { day: number }) {
  const reader = useRef<HTMLDialogElement>(null);
  if (!day) return null;
  // Start with the chapter on learning. Both strides are coprime to their collection sizes.
  const offset = day - Date.UTC(2026, 11, 18) / 86400000;
  const featured = day === Date.UTC(2026, 11, 21) / 86400000;
  const index = featured ? 395 :
    (((390 + offset * 37) % kurals.length) + kurals.length) % kurals.length;
  const saying = featured
    ? 'Every question you follow a little further makes the next lesson easier to understand.'
    : sayings[(day * 137) % sayings.length];
  return (
    <section className="wisdom" aria-label="Daily wisdom">
      <article className="card">
        <LittleCat spot="quote" />
        <h2>
          <Quote size={18} aria-hidden />
          Quote of the day
        </h2>
        <blockquote>“{saying}”</blockquote>
      </article>
      <article className="card" lang="ta">
        <h2>
          <BookOpen size={18} aria-hidden />
          இன்றைய திருக்குறள் · {index + 1}
        </h2>
        <blockquote>
          {kurals[index][0]}
          <br />
          {kurals[index][1]}
        </blockquote>
        <footer>
          <cite>— திருவள்ளுவர்</cite>
          <button
            className="read-kural"
            aria-haspopup="dialog"
            onClick={() => reader.current?.showModal()}
          >
            பொருள் அறிய <ArrowRight size={15} />
          </button>
        </footer>
        <dialog
          className="verse-reader"
          ref={reader}
          aria-labelledby="verse-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) reader.current?.close();
          }}
        >
          <div>
            <header>
              <h2 id="verse-title">
                <BookOpen size={18} /> திருக்குறள் · {index + 1}
              </h2>
              <button
                className="icon-button"
                aria-label="மூடு"
                onClick={() => reader.current?.close()}
              >
                <X size={20} />
              </button>
            </header>
            <blockquote>
              {kurals[index][0]}
              <br />
              {kurals[index][1]}
            </blockquote>
            <cite>— திருவள்ளுவர்</cite>
            <h3>
              <CatMark /> குறளின் பொருள்
            </h3>
            <p>{meanings[index]}</p>
            <cite>— மு. வரதராசனார் உரை</cite>
          </div>
        </dialog>
      </article>
    </section>
  );
}
