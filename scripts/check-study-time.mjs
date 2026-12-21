import assert from 'node:assert/strict';
import { activeDelta, autoId, mergeTime, idleMs, tracksStudy } from '../app/study-time.ts';
import { rewards } from '../app/streaks.ts';

assert.equal(tracksStudy('dashboard'), true);
assert.equal(tracksStudy('learning/clf-c02/day/1'), true);
for (const page of ['settings', 'admin/users', 'calendar', 'roadmap', 'certifications', 'english', 'notes', 'analytics', 'mock-exams']) {
  assert.equal(tracksStudy(page), true, page);
}
for (const page of ['login', 'welcome', 'register', 'forgot-password', 'reset-password']) {
  assert.equal(tracksStudy(page), false, page);
}
assert.equal(activeDelta(0, 1000, 0), 1000);
assert.equal(activeDelta(idleMs - 500, idleMs + 500, 0), 500);
assert.equal(activeDelta(idleMs, idleMs + 1000, 0), 0);
assert.equal(activeDelta(idleMs, idleMs + 1000, idleMs), 1000);
assert.equal(activeDelta(0, 60000, 0), 0);
const path = 'clf',
  date = '2026-01-05';
const entry = (minutes, course = path, when = date) => ({
  id: autoId(when, course),
  date: when,
  path: course,
  minutes,
});
const manual = { id: 'offline', date, path, minutes: 12 };
let rows = mergeTime([manual], [entry(1)]);
assert.equal(rewards({ sessions: rows }, date, path).current, 1);
rows = mergeTime(rows, [entry(3)]);
assert.deepEqual(mergeTime(rows, [entry(3)]), rows);
assert.deepEqual(mergeTime(rows, [entry(2)]), rows);
// Profile saved from another tab with older study time.
assert.deepEqual(mergeTime([manual, entry(1)], rows), [manual, entry(3)]);
assert.deepEqual(mergeTime([manual], rows), [manual, entry(3)]);
rows = mergeTime(rows, [entry(2, 'other'), entry(5, path, '2026-01-06')]);
assert.equal(rows.length, 4);
assert.equal(rewards({ sessions: rows }, '2026-01-06', path).current, 2);
assert.equal(
  rows.reduce((sum, r) => sum + r.minutes, 0),
  22,
);
console.log('Study time checks passed');
