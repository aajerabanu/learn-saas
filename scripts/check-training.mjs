import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { seed } from '../curriculum/seed.mjs';

const { courses, days } = JSON.parse(readFileSync('curriculum/aws-training.json', 'utf8'));
const lessons = seed('test').filter(row => row.kind === 'lessons');
assert.equal(lessons.length, 60);
assert.deepEqual(Object.keys(days), lessons.map(l => l.data.day));
const referenced = new Set();
let links = 0;
for (const [day, { focus, courses: ids }] of Object.entries(days)) {
  assert(focus.trim(), day);
  assert.equal(ids.length, new Set(ids).size, day);
  assert(ids.some(id => courses[id].provider === 'AWS Skill Builder' && courses[id].access === 'Sign in'), 'No sign-in-only course on day ' + day);
  for (const id of ids) {
    const c = courses[id];
    assert(c?.title && c.format && c.access, id);
    const url = new URL(c.url);
    assert.equal(url.protocol, 'https:');
    assert.equal(url.search, '');
    if (c.provider === 'AWS Skill Builder') {
      assert.equal(url.hostname, 'skillbuilder.aws');
      assert.match(url.pathname, /^\/learn\/[A-Z0-9]+\/[^/]+\/[A-Z0-9]+$/);
      assert(c.duration);
    } else if (c.provider === 'AWS Educate') {
      assert.equal(url.hostname, 'www.awseducate.com');
    } else assert.equal(url.hostname, 'docs.aws.amazon.com');
    referenced.add(id);
    links++;
  }
}
assert.equal(referenced.size, Object.keys(courses).length);
console.log(lessons.length, 'days,', links, 'matches,', referenced.size, 'distinct resources');
