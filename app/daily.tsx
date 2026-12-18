'use client';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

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
    const palette = document.documentElement.style;
    palette.setProperty('--sky-angle', ((day * 73) % 360) + 'deg');
    palette.setProperty('--sky-x', 15 + ((day * 31) % 71) + '%');
    // The golden angle separates consecutive palettes without an annual reset.
    document.documentElement.style.setProperty(
      '--hue',
      String((day * 137.507764) % 360),
    );
  }, [day]);
  return <CatDay.Provider value={day}>{children}</CatDay.Provider>;
}
