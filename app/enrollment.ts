// Work with calendar dates only. A daylight-saving transition must never
// duplicate or skip a lesson date.
export function enrollmentDates(start: string) {
  const date = new Date(start + 'T00:00:00Z');
  const dates: Record<string, string> = {};
  for (let n = 1; n <= 60; n++) {
    dates[n] = date.toISOString().slice(0, 10);
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return dates;
}
