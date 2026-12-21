import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { GlassWater, StretchHorizontal, X } from 'lucide-react';
import { StudyCat } from './study-cat';
import { midnight } from './festival';
import './story-cat.css';

type Visit = 'water' | 'stretch';

export function StoryCat({
  owner,
  page,
  minutes,
  running,
  blocked,
}: {
  owner: string;
  page: string;
  minutes: number;
  running: boolean;
  blocked: boolean;
}) {
  const [visit, show] = useState<Visit | null>(null);
  const [end, setEnd] = useState(0);
  const safe =
    !blocked && !['assessments', 'mock-exams', 'revision'].includes(page);
  useEffect(() => {
    if (!safe) return;
    const date = midnight();
    setEnd(date);
  }, [safe]);
  useEffect(() => {
    if (!safe) return;
    const key = 'aajera:water:' + owner;
    let timer: number;
    let seen = '';
    function checkClock() {
      window.clearTimeout(timer);
      const now = new Date();
      const minutes = now.getMinutes() % 30;
      const slot = String(Math.floor(now.getTime() / 60000));
      const delay = ((30 - minutes) * 60 - now.getSeconds()) * 1000 - now.getMilliseconds();
      timer = window.setTimeout(checkClock, delay);
      if (minutes || document.hidden || !document.hasFocus() || seen === slot) return;
      seen = slot;
      try {
        if (localStorage.getItem(key) === slot) return;
        localStorage.setItem(key, slot);
      } catch {
        // Still remind in this tab if browser storage is disabled.
      }
      show('water');
    }
    checkClock();
    window.addEventListener('focus', checkClock);
    document.addEventListener('visibilitychange', checkClock);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', checkClock);
      document.removeEventListener('visibilitychange', checkClock);
    };
  }, [owner, safe]);
  useEffect(() => {
    if (
      !safe ||
      !running ||
      visit ||
      !end ||
      minutes < 40 ||
      !document.hasFocus()
    )
      return;
    const round = Math.floor(minutes / 20);
    if (round % 2 || new Date().getMinutes() % 30 === 0) return;
    const key = 'aajera:care:' + owner;
    try {
      if (localStorage.getItem(key) === end + ':' + round) return;
      localStorage.setItem(key, end + ':' + round);
    } catch {
      return;
    }
    show('stretch');
  }, [owner, safe, running, minutes, visit, end]);
  if (!safe || !visit || !end) return null;
  const water = visit === 'water';
  const Icon = water ? GlassWater : StretchHorizontal;
  return createPortal(
    <aside
      className="story-visit"
      aria-label="Mochi’s corner"
      onKeyDown={(e) => {
        if (e.key === 'Escape') show(null);
      }}
    >
      <StudyCat />
      <div className="story-paper">
        <button
          type="button"
          aria-label="Dismiss Mochi"
          onClick={() => show(null)}
        >
          <X size={18} />
        </button>
        <div role="status">
          <strong>
            <Icon size={16} /> Mochi · {water ? 'Water break' : 'Study break'}
          </strong>
          <h2>{water ? 'Time to drink water!' : 'Take a little break'}</h2>
          <p>
            {water
              ? 'I’m heading to my water bowl. Grab your glass and have a sip with me!'
              : 'Paws off the keys! Let your shoulders relax and look at something far away for a moment.'}
          </p>
        </div>
        <button type="button" onClick={() => show(null)}>
          {'Got it, Mochi!'}
        </button>
      </div>
    </aside>,
    document.body,
  );
}
