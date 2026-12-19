'use client';
import { useEffect, useState } from 'react';
import Link from './workspace-link';
import {
  Award,
  Bell,
  BellOff,
  Crown,
  Flame,
  LockKeyhole,
  Medal,
  PawPrint,
  Rocket,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { CatMark } from './study-cat';
import { day, type Profile } from './model';
import type { Entry } from './catalog';
import { milestones, rewards } from './streaks';
import './catmate.css';

type Progress = ReturnType<typeof rewards>;
const icons = [PawPrint, Medal, Sparkles, Star, Rocket, Trophy, Award, Crown];

function Recall({
  entries,
  profile,
  seed,
}: {
  entries: Entry[];
  profile: Profile;
  seed: number;
}) {
  const [open, setOpen] = useState(false);
  const [revealed, show] = useState(false);
  const lessons = entries
    .filter(
      (e) =>
        e.kind === 'lessons' &&
        e.status === 'published' &&
        e.data.path === profile.path &&
        e.data.deck,
    )
    .sort((a, b) => Number(a.data.day) - Number(b.data.day));
  const studied = lessons.filter((e) =>
    profile.finishedSteps?.includes(
      entries.find(
        (r) =>
          r.kind === 'roadmaps' &&
          r.data.path === profile.path &&
          r.data.day === e.data.day,
      )?.id || '',
    ),
  );
  const cards = (studied.length ? studied : lessons.slice(0, 1))
    .flatMap((e) => e.data.deck.split('\n').map((line) => line.split('=')))
    .filter(([term, answer]) => term && answer);
  const prompts = [
    'What did you learn today? Explain it in your own words.',
    'Where could you use the last idea you studied?',
    'What would you teach a friend about your last lesson?',
    'What question would you like to answer next?',
  ];
  const card = cards[seed % cards.length];
  if (!open)
    return (
      <button className="secondary" onClick={() => setOpen(true)}>
        Ask me a question
      </button>
    );
  return (
    <div className="recall">
      <strong>
        {card
          ? 'What does “' + card[0] + '” mean?'
          : prompts[seed % prompts.length]}
      </strong>
      {card && !revealed && (
        <button className="secondary" onClick={() => show(true)}>
          Reveal answer
        </button>
      )}
      {card && revealed && <p>{card[1]}</p>}
      {!card && <Link href="/notes">Open notebook →</Link>}
      <button
        className="secondary"
        onClick={() => {
          setOpen(false);
          show(false);
        }}
      >
        Done
      </button>
    </div>
  );
}

export function encouragement(progress: Progress, seed: number) {
  if (progress.studied)
    return [
      'You made time to learn today. What idea stayed with you?',
      'Nice work today. Try explaining one concept without your notes.',
      'You showed up today. Take a break whenever you need one.',
    ][seed % 3];
  if (progress.current)
    return 'You studied yesterday. Ready for one small step today?';
  if (progress.best)
    return 'Welcome back! Your badges are safe. Pick up with one idea today.';
  return 'Start small. Read one section, then tell me what you remember.';
}

type Props = {
  profile: Profile;
  progress: Progress;
  entries: Entry[];
  seed: number;
  save: (p: Profile) => Promise<boolean>;
  busy: boolean;
};
export function Catmate({
  profile,
  progress,
  entries,
  seed,
  save,
  busy,
}: Props) {
  if (profile.catmateMuted || profile.catmateDismissed === day()) return null;
  return (
    <section className="companion" aria-label="Catmate">
      <CatMark />
      <div>
        <b>Catmate</b>
        <p>{encouragement(progress, seed)}</p>
      </div>
      <Recall key={seed} {...{ profile, entries, seed }} />
      <button
        className="icon-button"
        title="Hide until tomorrow"
        aria-label="Hide Catmate until tomorrow"
        disabled={busy}
        onClick={() => save({ ...profile, catmateDismissed: day() })}
      >
        <X size={16} />
      </button>
    </section>
  );
}

export function BadgeShelf({ profile, progress, save, busy }: Props) {
  const { current, best, earned, next } = progress;
  return (
    <section className="card stack badge-shelf" id="badges">
      <div className="actions">
        <h2>
          Study badges · {earned.size}/{milestones.length}
        </h2>
        <button
          className="secondary"
          disabled={busy}
          onClick={() =>
            save({
              ...profile,
              catmateMuted: !profile.catmateMuted,
              catmateDismissed: '',
            })
          }
        >
          {profile.catmateMuted ? <Bell size={16} /> : <BellOff size={16} />}
          {profile.catmateMuted ? 'Enable Catmate' : 'Mute Catmate'}
        </button>
        {!profile.catmateMuted && profile.catmateDismissed === day() && (
          <button
            className="secondary"
            disabled={busy}
            onClick={() => save({ ...profile, catmateDismissed: '' })}
          >
            Show Catmate today
          </button>
        )}
      </div>
      <div className="row">
        <Flame size={18} />
        <b>{current} days in a row</b> · Personal best {best}
      </div>
      {next ? (
        <div>
          <p>
            Next badge · {next[1]} ({current}/{next[0]} days)
          </p>
          <progress aria-label="Next badge" max={next[0]} value={current} />
        </div>
      ) : (
        <p>All eight badges earned!</p>
      )}
      <div className="badge-list">
        {milestones.map(([days, name], i) => {
          const Icon = icons[i],
            date = earned.get(days);
          return (
            <div key={days} className={date ? 'earned' : ''}>
              <span>
                <Icon size={27} />
              </span>
              <b>{name}</b>
              <small>{days} days</small>
              <small>
                {date ? (
                  'Earned ' + new Date(date + 'T12:00:00').toLocaleDateString()
                ) : (
                  <>
                    <LockKeyhole size={12} /> Locked
                  </>
                )}
              </small>
            </div>
          );
        })}
      </div>
      <p>
        Read a lesson in the active tab for a minute, complete a lesson or
        roadmap step, or log study time. Each local date counts once. A break
        resets the streak, and your badges stay yours.
      </p>
    </section>
  );
}

export function Celebration({
  message,
  close,
}: {
  message: string;
  close: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(close, 8000);
    return () => clearTimeout(timer);
  }, [close]);
  return (
    <aside className="cat-toast" role="status">
      <CatMark />
      <div>
        <b>Catmate</b>
        <p>{message}</p>
        <Link href="/notifications">View badges →</Link>
      </div>
      <button
        className="icon-button"
        aria-label="Dismiss celebration"
        onClick={close}
      >
        <X size={16} />
      </button>
    </aside>
  );
}
