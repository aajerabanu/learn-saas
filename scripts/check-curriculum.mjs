import { enrich } from '../curriculum/starter.mjs';
import assert from 'node:assert/strict';
import { seed } from '../curriculum/seed.mjs';

const rows = seed('audit');
const byId = new Map(rows.map((row) => [row.id, row]));
const all = (kind) => rows.filter((row) => row.kind === kind);
const lines = (text) => text.split('\n').filter(Boolean);
assert.equal(byId.size, rows.length, 'Duplicate curriculum identifier');
assert.equal(
  all('domains').reduce((sum, row) => sum + Number(row.data.weight), 0),
  100,
);
for (let i = 1; i <= 60; i++) {
  const daily = (kind) => all(kind).filter((row) => row.data.day === String(i));
  for (const kind of ['roadmaps', 'lessons', 'labs']) {
    assert.equal(daily(kind).length, 1, 'Day ' + i + ' ' + kind);
    const { module, path, objective } = daily(kind)[0].data;
    assert.equal(byId.get(module)?.kind, 'modules');
    assert.equal(byId.get(path)?.kind, 'certifications');
    assert.equal(objective, daily('lessons')[0].data.objective);
  }
  const lab = daily('labs')[0].data;
  assert.ok(
    lab.steps.trim() && lab.expected.trim(),
    'Incomplete lab on day ' + i,
  );
  assert.ok(daily('assessments').length, 'Missing assessment on day ' + i);
}
assert.equal(all('mock-exams').length, 6);
for (const { id, data, kind } of [
  ...all('assessments'),
  ...all('mock-exams'),
]) {
  const final = id === 'audit:clf:mock5';
  if (final) enrich(rows, 'audit', id);
  const questions = lines(data.questions);
  assert.ok(questions.length, id);
  assert.equal(new Set(questions).size, questions.length, id);
  for (const key of questions)
    assert.equal(byId.get(key)?.kind, 'questions', id + ' references ' + key);
  if (kind === 'mock-exams') {
    const unscored = new Set(lines(data.unscored));
    assert.equal(questions.length, 65, id);
    assert.equal(Number(data.minutes), 90, id);
    assert.equal(unscored.size, 15, id);
    for (const key of unscored) assert.ok(questions.includes(key), id);
    const scored = questions.filter((key) => !unscored.has(key));
    if (final) {
      const items = questions.map((key) => byId.get(key).data);
      assert.equal(new Set(items.map((q) => q.title)).size, 65);
      assert.deepEqual(
        [...new Set(scored.map((key) => byId.get(key).data.objective))].sort(),
        '1.1 1.2 1.3 1.4 2.1 2.2 2.3 2.4 3.1 3.2 3.3 3.4 3.5 3.6 3.7 3.8 4.1 4.2 4.3'.split(
          ' ',
        ),
      );
    }
    for (const { data: domain } of all('domains')) {
      assert.equal(
        scored.filter((key) => byId.get(key).data.domain === domain.domain)
          .length,
        Number(domain.weight) / 2,
        id,
      );
    }
  }
}
console.log(
  'Checked 60 study days, all assessment references and six mock exam blueprints.',
);

for (let day = 1; day <= 60; day++) {
  enrich(rows, 'audit', 'audit:clf:check' + day);
  const get = (key) => byId.get('audit:clf:' + key + day).data;
  const lesson = get('lesson'),
    lab = get('lab');
  assert.ok(
    lesson.body.includes(lesson.examFocus) &&
      lesson.starterTask &&
      lesson.rubric,
  );
  if (day >= 11) {
    assert.match(lesson.body, /Solutions Architect perspective/);
    assert.match(lesson.body, /Developer perspective/);
  }
  assert.ok(lab.challenge && lab.solution);
  const items = lines(get('check').questions).map((id) => byId.get(id).data);
  assert.equal(items.length, 10);
  assert.equal(new Set(items.map((q) => q.title)).size, 10);
  for (const q of items.slice(0, 5)) {
    assert.equal(q.type, 'Scenario');
    assert.equal(new Set(lines(q.options)).size, 4);
    assert.ok(lines(q.options).includes(q.answer) && q.explanation);
  }
}
console.log('Checked 60 CLF-C02 starter units and 300 AWS scenarios.');

const dailyBank = all('questions').map(({ data }) => data);
assert.equal(dailyBank.length, 600);
assert.equal(new Set(dailyBank.map((q) => q.title)).size, 600);
for (const q of dailyBank) {
  const options = lines(q.options);
  assert.equal(new Set(options).size, options.length, q.title);
  assert.ok(
    q.explanation &&
      q.answer &&
      lines(q.answer).every((a) => options.includes(a)),
    q.title,
  );
}
console.log(
  'Verified 600 distinct daily questions, answer keys and explanations.',
);
