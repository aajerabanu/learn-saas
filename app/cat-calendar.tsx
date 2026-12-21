import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Palette } from 'lucide-react';
import Link from './workspace-link';
import { LittleCat } from './little-cat';


const themes = [
  ['Christmas', 'reader', 'nap'],
  ['Peach', 'reader', 'calico'],
  ['Lilac', 'cloud', 'snow'],
  ['Mint', 'tuxedo', 'nap'],
  ['Honey', 'point', 'reader'],
] as const;

function LocalTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return (
    <div className="kit-time">
      <time dateTime={now?.toISOString()}>
        {now?.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) ?? '––:––:––'}
      </time>
      <small>
        {now?.toLocaleDateString('en-US', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
        })}{' '}
        · Local time
      </small>
    </div>
  );
}

export function CatCalendar({
  today,
  user,
  dates,
}: {
  today: number;
  user: string;
  dates?: Record<string, string>;
}) {
  const [month, move] = useState<number | null>(null);
  const [choice, pick] = useState('Christmas');
  const key = 'holiday-calendar-' + user;
  useEffect(() => {
    try {
      pick(localStorage.getItem(key) || 'Christmas');
    } catch {}
  }, [key]);
  const [name, left, right] =
    themes.find((t) => t[0] === choice) ?? themes[1 + today % (themes.length - 1)];
  const current = new Date(today * 86400000);
  const base = month ?? current.getUTCFullYear() * 12 + current.getUTCMonth();
  const first = new Date(Math.floor(base / 12), base % 12, 1);
  const length = new Date(
    first.getFullYear(),
    first.getMonth() + 1,
    0,
  ).getDate();
  const prefix =
    first.getFullYear() +
    '-' +
    String(first.getMonth() + 1).padStart(2, '0') +
    '-';
  const scheduled = new Set(Object.values(dates || {}));
  return (
    <section
      className="kit-calendar"
      data-coat={name}
      aria-label="Clock and study calendar"
    >
      <div className="kit-sky">
        <LittleCat spot={left} />
        <LocalTime />
        <LittleCat spot={right} />
      </div>
      <div className="kit-month">
        <button aria-label="Previous month" onClick={() => move(base - 1)}>
          <ChevronLeft size={17} />
        </button>
        <strong aria-live="polite">
          {first.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
          })}
        </strong>
        <button aria-label="Next month" onClick={() => move(base + 1)}>
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="kit-days">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <small key={d}>{d}</small>
        ))}
        {Array.from({ length }, (_, i) => {
          const iso = prefix + String(i + 1).padStart(2, '0');
          const label =
            new Date(iso + 'T12:00:00').toDateString() +
            (iso.endsWith('-12-25') ? ' · Christmas Day' : '') +
            (scheduled.has(iso) ? ' · Lesson scheduled' : '');
          return (
            <Link
              key={iso}
              data-christmas={iso.endsWith('-12-25')}
              href={'/calendar?date=' + iso}
              aria-label={label}
              title={label}
              aria-current={iso === current.toISOString().slice(0, 10) ? 'date' : undefined}
              data-lesson={scheduled.has(iso)}
              style={
                i === 0 ? { gridColumnStart: first.getDay() + 1 } : undefined
              }
            >
              {i + 1}
            </Link>
          );
        })}
      </div>
      <div className="kit-options">
        <button onClick={() => move(null)}>Today</button>
        {scheduled.size > 0 && <small>● Lesson</small>}
        <label>
          <Palette size={15} />
          <select
            aria-label="Cat theme"
            value={choice}
            onChange={(e) => {
              pick(e.target.value);
              try {
                localStorage.setItem(key, e.target.value);
              } catch {}
            }}
          >
            <option value="Daily">Daily cats</option>
            {themes.map(([t]) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
