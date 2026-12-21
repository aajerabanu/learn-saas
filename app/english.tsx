import { useId, useLayoutEffect, useState, useRef, useEffect } from "react";
import { LittleCat } from "./little-cat";
import { storyForDay } from "./english-stories";
import "./english.css";
import { Volume2, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

const friends = [
  ["reader", "Maple"],
  ["snow", "Luna"],
  ["tuxedo", "Oreo"],
  ["calico", "Mochi"],
  ["cloud", "Bean"],
  ["nap", "Misty"],
  ["point", "Chai"],
  ["quote", "Cocoa"],
  ["game", "Peaches"],
] as const;

const everyday: Record<string, string> = {
  seat: "A place to sit",
  folded: "Bent over to make it smaller",
  apron: "Cloth you wear to keep your clothes clean",
  batter: "A wet mix used to make dosa",
  album: "A book of photos",
  golden: "Yellow like gold",
  crispy: "Makes a crunch when you bite it",
  balcony: "A small outdoor space above the ground",
  cushions: "Soft pillows for a seat",
  trunk: "An elephant’s long nose",
  basket: "A container for carrying things",
  practised: "Did something again to get better",
  curtain: "Cloth that hides the stage",
  purr: "A soft, happy sound a cat makes",
  hum: "Sing with your mouth closed",
  tune: "The music of a song",
  brave: "Doing something even when you feel scared",
  coins: "Small round pieces of money",
  bridge: "A way across a river or road",
  signs: "Boards that tell you a shop’s name",
  bakery: "A shop that makes and sells bread",
  closed: "Not open",
  envelope: "A paper cover for a letter",
  aloud: "So others can hear",
  ready: "All set to start",
  pedal: "The part of a bike you push with your foot",
  shoelace: "A string you tie on a shoe",
  knot: "A place where a string is tied",
  paw: "An animal’s foot",
  path: "A small way to walk along",
  helpers: "People or animals who help",
  tyre: "The rubber ring around a wheel",
};

function Word({ word, meaning }: { word: string; meaning: string }) {
  const [open, show] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const place = () => {
    const tip = ref.current;
    if (!tip) return;
    tip.style.marginLeft = "0px";
    const rect = tip.getBoundingClientRect();
    tip.style.marginLeft =
      Math.max(
        12 - rect.left,
        Math.min(0, window.innerWidth - 12 - rect.right),
      ) + "px";
  };
  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);
  return (
    <span
      className="word-help"
      onMouseEnter={() => show(true)}
      onMouseLeave={() => show(false)}
    >
      <button
        aria-describedby={id}
        onFocus={() => show(true)}
        onBlur={() => show(false)}
        onClick={(e) => {
          e.currentTarget.focus();
          show(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") show(false);
        }}
      >
        {word}
      </button>
      <span ref={ref} id={id} role="tooltip" hidden={!open}>
        {meaning}
      </span>
    </span>
  );
}

export function English({
  clock,
  dayEnd,
  finish,
}: {
  clock: React.ReactNode;
  dayEnd: number;
  finish: (completed: boolean) => void;
}) {
  const day = Math.floor(dayEnd / 86400000);
  const { title, pages, words, lesson, why, advice } = storyForDay(day);
  const [spot, name] = friends[day % friends.length];
  const [page, turn] = useState(0);
  const book = useRef<HTMLDivElement>(null);
  const [step, go] = useState(0);
  const [answer, pick] = useState("");
  const [playing, play] = useState(false);
  const [audio, enable] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    enable(true);
    return () => speechSynthesis.cancel();
  }, [step, page]);
  useEffect(() => {
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [step, page]);
  const question = words[step - 1];
  const correct = answer === question?.[0];
  const meanings: Record<string, string> = {
    ...everyday,
    ...Object.fromEntries(words.map(([word, meaning]) => [word, meaning])),
  };
  const pattern = new RegExp(
    "\\b(" + Object.keys(meanings).join("|") + ")\\b",
    "gi",
  );
  const passage = pages[page]?.text;
  const reading = step === 0 && page < pages.length;
  const moral = step === 0 && page === pages.length;
  useEffect(() => {
    const next = pages[page + 1];
    if (next) new Image().src = "/english/" + next.image + ".webp";
  }, [pages, page]);
  const position = page + step + 1;
  const total = pages.length + 6;
  const picture = reading ? pages[page].image : moral || step === 4 ? 44 : 43;
  const move = (direction: number) => {
    const spread = book.current;
    if (
      spread &&
      window.innerWidth <= 760 &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      spread.animate(
        [
          { opacity: 0.5, transform: "translateX(" + direction * 12 + "px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 230, easing: "ease-out" },
      );
    } else if (
      spread &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      spread.querySelector(".turn-sheet")?.remove();
      const forward = direction > 0;
      const original = spread.querySelector(
        forward ? ".leaf" : ".painting",
      ) as HTMLElement;
      const sheet = original.cloneNode(true) as HTMLElement;
      sheet.inert = true;
      sheet.setAttribute("aria-hidden", "true");
      sheet.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
      sheet.classList.add("turn-sheet");
      sheet.style.transformOrigin = forward ? "left center" : "right center";
      Object.assign(sheet.style, {
        left: original.offsetLeft + "px",
        top: original.offsetTop + "px",
        width: original.offsetWidth + "px",
        height: original.offsetHeight + "px",
      });
      spread.append(sheet);
      const animation = sheet.animate(
        [
          { transform: "rotateY(0deg)" },
          { transform: "rotateY(" + (forward ? -180 : 180) + "deg)" },
        ],
        { duration: 620, easing: "ease-in-out" },
      );
      animation.onfinish = () => sheet.remove();
    }
    play(false);
    pick("");
    if (step === 0 && page + direction <= pages.length + 1)
      turn(page + direction);
    else go(step + direction);
  };
  return (
    <main className="english-day">
      <div className="book-frame">
        <header>
          <span>Daily English · 2–3 min</span>
          <div className="english-clock">{clock}</div>
          <button onClick={() => finish(false)}>Skip for now</button>
        </header>
        <div ref={book} className="spread" data-reading={reading}>
          <div className="painting">
            <div
              role="img"
              aria-label={
                reading
                  ? title + ", scene " + (page + 1)
                  : moral || step === 4
                    ? "Nila hugs the kitten at sunset"
                    : "Nila and the kitten read together"
              }
              style={{ backgroundImage: "url(/english/" + picture + ".webp)" }}
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Sparkles
                  key={i}
                  aria-hidden
                  style={{
                    left: [14, 78, 62, 26, 90, 47][i] + "%",
                    top: [17, 9, 78, 86, 63, 14][i] + "%",
                    animationDelay: -i * 0.57 + "s",
                  }}
                />
              ))}
            </div>
          </div>
          <section key={page + "-" + step} className="leaf">
            <div className="narrator">
              <LittleCat spot={spot} />
              <b>
                {reading || moral
                  ? "Story time with " + name
                  : step === 4
                    ? "Well done! · " + name
                    : step
                      ? "Word game · " + step + "/3"
                      : "Word corner"}
              </b>
            </div>
            <h1 tabIndex={-1} ref={heading}>
              {moral
                ? "What can we learn?"
                : reading
                  ? title
                  : step === 0
                    ? "Three everyday words"
                    : step === 4
                      ? "One thing to remember"
                      : "Fill in the blank"}
            </h1>
            {(reading || moral) && (
              <>
                {reading && (
                  <p className="passage">
                    {passage
                      .split(pattern)
                      .map((part, i) =>
                        i % 2 ? (
                          <Word
                            key={i}
                            word={part}
                            meaning={meanings[part.toLowerCase()]}
                          />
                        ) : (
                          part
                        ),
                      )}
                  </p>
                )}
                {moral && (
                  <aside className="story-moral">
                    <b>A life lesson from {name}</b>
                    <strong>{lesson}</strong>
                    <p>{why}</p>
                    <p>
                      <b>Try it today</b> {advice}
                    </p>
                  </aside>
                )}
                {page === 0 && (
                  <small className="word-tip">
                    Tap or hover over a gold word to see its meaning.
                  </small>
                )}
                {audio && (
                  <button
                    className="read"
                    onClick={() => {
                      if (playing) {
                        speechSynthesis.cancel();
                        play(false);
                        return;
                      }
                      const voice = new SpeechSynthesisUtterance(
                        moral
                          ? [
                              "A life lesson from " + name + ".",
                              lesson,
                              why,
                              "Try it today.",
                              advice,
                            ].join(" ")
                          : passage,
                      );
                      voice.lang = "en-IN";
                      voice.rate = 0.83;
                      voice.onend = () => play(false);
                      voice.onerror = () => play(false);
                      play(true);
                      speechSynthesis.speak(voice);
                    }}
                  >
                    <Volume2 size={17} />{" "}
                    {playing ? "Stop reading" : "Read this page"}
                  </button>
                )}
              </>
            )}
            {!reading &&
              !moral &&
              !step &&
              words.map(([word, meaning, example]) => (
                <div className="definition" key={word}>
                  <strong>{word}</strong> · {meaning}
                  <br />
                  <em>{example.replace("___", word)}</em>
                </div>
              ))}
            {question && (
              <>
                <p className="sentence">
                  {question[2].replace("___", correct ? answer : "_____")}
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
                    ? "You got it! " + answer + " · " + question[1]
                    : answer
                      ? "Try again. Look for a word that means “" +
                        question[1].toLowerCase() +
                        "”."
                      : "Choose a word, then say the sentence aloud."}
                </p>
              </>
            )}
            {step === 4 && (
              <>
                <p className="sentence">{lesson}</p>
                <p className="passage">{advice}</p>
                <small className="word-tip">
                  Mark this story complete to finish for today. If you skip,
                  it will open again on your next visit.
                </small>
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
              <div className="book-progress">
                <span aria-live="polite">
                  {position} / {total}
                </span>
                <progress
                  aria-label="Daily English progress"
                  value={position}
                  max={total}
                />
              </div>
              <button
                className="next"
                disabled={!!question && !correct}
                onClick={() => (step === 4 ? finish(true) : move(1))}
              >
                {reading
                  ? page === pages.length - 1
                    ? "Life lesson"
                    : "Turn page"
                  : moral
                    ? "New words"
                    : [
                        "Play word game",
                        "Next word",
                        "Next word",
                        "Takeaway",
                        "Mark as complete",
                      ][step]}{" "}
                <ArrowRight size={17} />
              </button>
            </footer>
          </section>
        </div>
      </div>
    </main>
  );
}
