'use client';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { CodeXml, Copy, Check } from 'lucide-react';

// Local calendar days expressed in UTC avoid 23- and 25-hour DST intervals.
function today() {
  const date = new Date();
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}
export function useToday() {
  const [day, setDay] = useState(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function update() {
      clearTimeout(timer);
      setDay(today());
      const next = new Date();
      next.setHours(24, 0, 0, 0);
      timer = setTimeout(update, Math.max(100, next.getTime() - Date.now()));
    }
    update();
    document.addEventListener('visibilitychange', update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  return day;
}
const CatDay = createContext(0);
const coats = [
  ['#ffad60', '#dc7339'],
  ['#bdcbe2', '#798bb0'],
  ['#f6dfbc', '#b68465'],
  ['#d3b8a4', '#93614f'],
  ['#fff7e5', '#d69e65'],
  ['#c2bab9', '#796e78'],
  ['#ffce91', '#b87343'],
  ['#eee5d7', '#898498'],
  ['#edbca3', '#b16a54'],
  ['#b6c8cb', '#657f8b'],
  ['#ffe7cc', '#cf865d'],
];
const poses = [
  'reading',
  'waving',
  'napping',
  'stretching',
  'cheering',
  'sitting',
  'playing',
];
export function useDailyCat() {
  const day = useContext(CatDay);
  const [fur, stripe] = coats[day % coats.length];
  // Coprime cycles keep the same pose, coat and tilt from recurring for 1001 days.
  return {
    fur,
    stripe,
    pose: poses[day % poses.length],
    tilt: ((day * 5) % 13) - 6,
  };
}

export function DailyPalette({ children }: { children: ReactNode }) {
  const day = useToday();
  useEffect(() => {
    if (!day) return;
    // The golden angle separates consecutive palettes without an annual reset.
    document.documentElement.style.setProperty(
      '--hue',
      String((day * 137.507764) % 360),
    );
  }, [day]);
  return <CatDay.Provider value={day}>{children}</CatDay.Provider>;
}
export function example(day: number) {
  const n = 2 + (day % 97);
  const values = [n, n + 3, n + 1, n + 5];
  const list = JSON.stringify(values);
  const examples = [
    [
      'Sum a list',
      list + '.reduce((sum, x) => sum + x, 0)',
      values.reduce((s, x) => s + x, 0),
    ],
    ['Find the maximum', 'Math.max(...' + list + ')', Math.max(...values)],
    [
      'Select even numbers',
      list + '.filter(x => x % 2 === 0)',
      values.filter((x) => x % 2 === 0),
    ],
    ['Double each number', list + '.map(x => x * 2)', values.map((x) => x * 2)],
    [
      'Sort numerically',
      list + '.sort((a, b) => a - b)',
      [...values].sort((a, b) => a - b),
    ],
    [
      'Build a range',
      'Array.from({length: 4}, (_, i) => i + ' + n + ')',
      Array.from({ length: 4 }, (_, i) => i + n),
    ],
    [
      'Convert minutes to hours',
      'Math.floor(' + n + ' / 60)',
      Math.floor(n / 60),
    ],
    [
      'Pad an identifier',
      'String(' + n + ').padStart(4, "0")',
      String(n).padStart(4, '0'),
    ],
    ['Pick the last two values', list + '.slice(-2)', values.slice(-2)],
    [
      'Check a threshold',
      list + '.some(x => x > 50)',
      values.some((x) => x > 50),
    ],
    ['Create a label', list + '.join(" → ")', values.join(' → ')],
    ['Get the remainder', n + ' % 7', n % 7],
    ['Reverse a list', list + '.reverse()', [...values].reverse()],
  ] as const;
  const [name, expression, result] = examples[day % examples.length];
  return {
    name,
    code: 'console.log(' + expression + ');',
    output: JSON.stringify(result),
  };
}
export function DailyCode({ day }: { day: number }) {
  const [status, setStatus] = useState('Copy');
  const { name, code, output } = example(day);
  return (
    <section className="card daily-code">
      <div className="row">
        <CodeXml />
        <h2>Code of the day</h2>
        <button
          className="secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setStatus('Copied');
            } catch {
              setStatus('Select code to copy');
            }
            setTimeout(() => setStatus('Copy'), 2500);
          }}
        >
          {status === 'Copied' ? <Check size={16} /> : <Copy size={16} />}
          {status}
        </button>
      </div>
      <p>JavaScript · {name}</p>
      <pre>
        <code>{code}</code>
      </pre>
      <p>
        Output <code>{output}</code>
      </p>
    </section>
  );
}
