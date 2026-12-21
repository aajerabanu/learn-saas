// One calendar boundary for the production session and the login scene.
const offset = 330 * 60_000;
const day = 86_400_000;
export function midnight(now = Date.now()) {
  return (Math.floor((now + offset) / day) + 1) * day - offset;
}
export function festival(end: number) {
  const date = new Date(end + offset - day);
  const key = date.toISOString().slice(5, 10);
  const index = Math.floor((end + offset) / day);
  const newYear = key === '12-25' ? false :
    ['12-31', '01-01'].includes(key) || index % 2 === 0;
  return { newYear, hue: (newYear ? 224 : 148) + (index * 17 % 32) };
}
