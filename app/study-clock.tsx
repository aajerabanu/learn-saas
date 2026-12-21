import { StoryCat } from './story-cat';
import { useEffect, useRef, useState } from 'react';
import { Timer, Pause, Play } from 'lucide-react';
import { day, type Session } from './model';
import { activeDelta, autoId, idleMs, tracksStudy } from './study-time';
import './study-clock.css';

type Bucket = { path: string; date: string; ms: number };
type Ledger = Record<string, Bucket>;
type Props = {
  owner: string;
  page: string;
  path: string;
  sessions: Session[];
  blocked: boolean;
  sync: (row: Session) => Promise<boolean>;
};

export function StudyClock(props: Props) {
  const { owner, page, path, blocked } = props;
  const eligible = !!path && tracksStudy(page);
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });
  const [minutes, activeMinutes] = useState(0);
  const [replay, readStory] = useState(0);
  const [seconds, display] = useState(0);
  const [state, status] = useState('Ready');
  const [paused, pause] = useState(false);
  const [offline, warn] = useState(false);
  const [open, toggle] = useState(false);
  const key = 'cloudpath:time:' + owner;
  useEffect(() => {
    let ledger: Ledger = {};
    let last = performance.now(),
      input = last;
    let localDate = day();
    let tracking = false,
      stopped = false,
      sending = false,
      retryAt = 0;
    function read() {
      try {
        ledger = JSON.parse(localStorage.getItem(key) || '{}') || {};
      } catch {
        warn(true);
      }
    }
    function write() {
      try {
        localStorage.setItem(key, JSON.stringify(ledger));
      } catch {
        warn(true);
      }
    }
    function snapshot() {
      const today = day();
      const rows = latest.current.sessions;
      let ms = 0;
      let manual = 0;
      const saved = new Map<string, number>();
      for (const row of rows) {
        if (row.id?.startsWith('sample-')) continue;
        if (row.date === today) {
          ms += row.minutes * 60000;
          if (!row.id?.startsWith('auto:')) manual += row.minutes;
        }
        if (row.id?.startsWith('auto:')) saved.set(row.id, row.minutes);
      }
      let pending: Session | undefined;
      for (const [id, b] of Object.entries(ledger)) {
        const minutes = Math.floor(b.ms / 60000);
        const stored = saved.get(id) || 0;
        if (b.date === today) ms += Math.max(0, b.ms - stored * 60000);
        if (minutes > stored && !pending)
          pending = { id, date: b.date, path: b.path, minutes };
        else if (b.date < today && stored >= minutes) delete ledger[id];
      }
      activeMinutes(Math.floor(ms / 60000) - manual);
      display(Math.floor(ms / 1000));
      if (
        pending &&
        document.hasFocus() &&
        !document.hidden &&
        !sending &&
        Date.now() >= retryAt
      ) {
        sending = true;
        latest.current
          .sync(pending)
          .then((ok) => {
            if (stopped) return;
            warn(!ok);
            retryAt = Date.now() + (ok ? 1500 : 15000);
          })
          .catch(() => {
            if (!stopped) {
              warn(true);
              retryAt = Date.now() + 15000;
            }
          })
          .finally(() => {
            sending = false;
          });
      }
    }
    function tick() {
      const now = performance.now();
      const visible =
        document.visibilityState === 'visible' && document.hasFocus();
      const delta = tracking ? activeDelta(last, now, input) : 0;
      last = now;
      const today = day();
      function credit(date: string, elapsed: number) {
        if (elapsed <= 0) return;
        const id = autoId(date, path);
        const baseline =
          latest.current.sessions.find((s) => s.id === id)?.minutes || 0;
        ledger[id] = {
          date,
          path,
          ms: Math.max(baseline * 60000, ledger[id]?.ms || 0) + elapsed,
        };
      }
      if (delta > 0) {
        const beforeMidnight =
          localDate === today
            ? 0
            : Math.max(
                0,
                delta - (Date.now() - new Date(today + 'T00:00:00').getTime()),
              );
        credit(localDate, beforeMidnight);
        credit(today, delta - beforeMidnight);
        write();
      }
      localDate = today;
      const idle = now - input >= idleMs;
      tracking =
        eligible &&
        visible &&
        !idle &&
        !blocked &&
        !paused &&
        !document.querySelector('dialog[open], [aria-modal="true"]');
      status(
        paused
          ? 'Paused'
          : !eligible
            ? 'Today'
            : idle
              ? 'Idle'
              : tracking
                ? 'Studying'
                : 'Paused',
      );
      snapshot();
    }
    function interaction() {
      if (!document.hasFocus() || document.hidden) return;
      const now = performance.now();
      if (now - input >= idleMs) {
        if (tracking) tick();
        tracking = false;
        last = now;
      }
      input = now;
      if (!tracking) tick();
    }
    function leave() {
      tick();
      tracking = false;
    }
    function enter() {
      read();
      tracking = false;
      interaction();
      tick();
    }
    function visibility() {
      if (document.hidden) leave();
      else enter();
    }
    function changed(e: StorageEvent) {
      if (e.key === key) {
        read();
        snapshot();
      }
      if (e.key === key + ':paused') pause(e.newValue === 'yes');
    }
    try {
      if (localStorage.getItem(key + ':paused') === 'yes') pause(true);
    } catch {}
    read();
    tick();
    const timer = window.setInterval(tick, 1000);
    const events = [
      'pointerdown',
      'keydown',
      'wheel',
      'touchstart',
      'scroll',
      'whiteboard-activity',
    ];
    if (eligible)
      for (const event of events)
        window.addEventListener(event, interaction, {
          passive: true,
          capture: true,
        });
    window.addEventListener('blur', leave);
    window.addEventListener('focus', enter);
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', enter);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('storage', changed);
    return () => {
      stopped = true;
      clearInterval(timer);
      if (tracking) {
        sending = true;
        tick();
      }
      for (const event of events)
        window.removeEventListener(event, interaction, true);
      window.removeEventListener('blur', leave);
      window.removeEventListener('focus', enter);
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', enter);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('storage', changed);
    };
  }, [key, eligible, path, blocked, paused]);
  const clock = [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((v) => String(v).padStart(2, '0'))
    .join(':');
  return (
    <>
    <StoryCat key={owner} owner={owner} page={page} minutes={minutes} running={state === 'Studying'} blocked={blocked || open} replay={replay}/>
    <div
      className="study-clock"
      onKeyDown={(e) => {
        if (e.key === 'Escape') toggle(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={'Study time today ' + clock + ', ' + state}
        data-running={state === 'Studying'}
        onClick={() => toggle(!open)}
      >
        <Timer size={16} />
        <span>{clock}</span>
        <small>{offline ? 'Sync pending' : state}</small>
      </button>
      {open && (
        <div className="card stack">
          {page === 'dashboard' && <button type="button" className="secondary" onClick={() => {
            toggle(false);
            readStory(n => n + 1);
          }}>Read today’s story</button>}
          <strong>
            {clock} studied today · {state}
          </strong>
          <p>
            The dashboard, lessons, labs and practice count while this tab is in focus. After 3
            quiet minutes, scroll, tap or type to resume.
          </p>
          <p>
            {offline
              ? 'Sync pending. Keep this page open while we retry.'
              : 'Charts and streaks update each full minute. Add only offline study manually.'}
          </p>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              try {
                localStorage.setItem(key + ':paused', paused ? 'no' : 'yes');
              } catch {}
              pause(!paused);
            }}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
            {paused ? 'Resume tracking' : 'Pause tracking'}
          </button>
        </div>
      )}
    </div>
    </>
  );
}
