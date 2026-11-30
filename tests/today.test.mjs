import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildTodayPlan, buildYearProgress } from '../src/js/today.js';

const topic = (id, name, subject, domain, ageRangeStart = 5, standards = []) => ({
  id, name, subject, domain, ageRangeStart, ageRangeEnd: ageRangeStart + 1,
  description: `${name} description`, centrality: 0.8, standards,
});

const MATH_1 = topic('t_m1', 'One-to-one counting', 'Mathematics', 'Counting & Cardinality', 5, ['acara-v9:AC9MFN01']);
const MATH_2 = topic('t_m2', 'How Many in Total?', 'Mathematics', 'Counting & Cardinality', 5, ['acara-v9:AC9MFN03']);
const ENG_1 = topic('t_e1', 'Hear first sounds', 'English', 'Phonics & Word Reading', 5, ['acara-v9:AC9EFLY01']);
const ENG_2 = topic('t_e2', 'Retell a story', 'English', 'Reading Comprehension', 6, ['acara-v9:AC9EFLY05']);
const SCI_1 = topic('t_s1', 'Living and non-living', 'Science', 'Biology', 6, ['acara-v9:AC9SFU01']);

const STANDARDS_INDEX = new Map([
  ['AC9MFN01', { code: 'AC9MFN01', yearLevels: ['F'] }],
  ['AC9MFN03', { code: 'AC9MFN03', yearLevels: ['F'] }],
  ['AC9EFLY01', { code: 'AC9EFLY01', yearLevels: ['F'] }],
  ['AC9EFLY05', { code: 'AC9EFLY05', yearLevels: ['F'] }],
  ['AC9SFU01', { code: 'AC9SFU01', yearLevels: ['F'] }],
]);

test('buildTodayPlan produces 3 de-duplicated stops for an early reader with phonics reading in Stop 2', () => {
  const plan = buildTodayPlan({
    age: 6,
    year: 'F',
    choices: {
      numeracy: { options: [MATH_1, MATH_2], pick: null },
      literacy: { options: [ENG_1, ENG_2], pick: null },
    },
    calendarTopics: [MATH_1, SCI_1],
    recommended: [{ topic: MATH_1, status: 'learning' }, { topic: SCI_1, status: 'none' }],
    reading: { graphemes: ['s', 'a', 't', 'p', 'i', 'f', 'c', 'm'] },
    standardsIndex: STANDARDS_INDEX,
    statusOf: (id) => (id === MATH_1.id ? 'learning' : 'none'),
  });

  assert.equal(plan.pause, null);
  assert.equal(plan.stops.length, 3);
  assert.equal(plan.stops[0].kind, 'topic');
  assert.equal(plan.stops[0].topic.id, MATH_1.id);
  assert.match(plan.stops[0].eyebrow, /Working on · Maths/);
  assert.match(plan.stops[0].badge, /Foundation Maths · AC9MFN01/);
  assert.equal(plan.stops[0].alternative.id, MATH_2.id);

  assert.equal(plan.stops[1].kind, 'reading');
  assert.equal(plan.stops[1].stageNumber, 2);
  assert.match(plan.stops[1].title, /Set 2/);

  assert.equal(plan.stops[2].kind, 'topic');
  assert.equal(plan.stops[2].topic.id, ENG_1.id);

  // Never duplicates a topic across stops.
  const topicIds = plan.stops.filter((s) => s.kind === 'topic').map((s) => s.topic.id);
  assert.equal(new Set(topicIds).size, topicIds.length);
  assert.ok(plan.estimatedMinutes > 0);
});

test('buildTodayPlan puts an active project in Stop 3 with its next incomplete step', () => {
  const plan = buildTodayPlan({
    age: 6,
    year: 'F',
    choices: { numeracy: { options: [MATH_2], pick: MATH_2.id } },
    reading: { graphemes: ['s', 'a', 't', 'p'] },
    projects: [{
      id: 'p1',
      title: 'Backyard Bug Hotel',
      subject: 'Science',
      status: 'active',
      steps: [
        { id: 's1', text: 'Sketch a plan', done: true },
        { id: 's2', text: 'Collect twigs and pinecones', done: false },
      ],
    }],
  });

  assert.equal(plan.stops.length, 3);
  assert.equal(plan.stops[2].kind, 'project');
  assert.equal(plan.stops[2].title, 'Backyard Bug Hotel');
  assert.match(plan.stops[2].eyebrow, /Step 2 of 2/);
  assert.match(plan.stops[2].description, /Collect twigs and pinecones/);
});

test('buildTodayPlan skips phonics Stop 2 for older learners with no phonics ticks and stays de-duplicated', () => {
  const plan = buildTodayPlan({
    age: 10,
    choices: {
      numeracy: { options: [MATH_1, MATH_2], pick: null },
      literacy: { options: [ENG_1, ENG_2], pick: null },
    },
    recommended: [{ topic: SCI_1, status: 'none' }],
    reading: { graphemes: [] },
  });

  assert.equal(plan.stops.length, 3);
  assert.ok(plan.stops.every((s) => s.kind === 'topic'));
  assert.deepEqual(plan.stops.map((s) => s.topic.id), [MATH_1.id, ENG_1.id, SCI_1.id]);
});

test('buildTodayPlan returns an empty stop list on a rest day or break', () => {
  const pause = { kind: 'rest', nextKey: '2026-10-12' };
  const plan = buildTodayPlan({
    age: 6,
    pause,
    choices: { numeracy: { options: [MATH_1], pick: null } },
    levelsetObserveCount: 2,
  });

  assert.equal(plan.pause, pause);
  assert.deepEqual(plan.stops, []);
  assert.equal(plan.estimatedMinutes, 0);
  assert.equal(plan.levelCheckNudge.kind, 'observe');
  assert.equal(plan.levelCheckNudge.count, 2);
});

test('buildYearProgress computes Foundation-scoped counts plus Phonics Reading set', () => {
  const summary = buildYearProgress({
    age: 6,
    year: 'F',
    topics: [MATH_1, MATH_2, ENG_1, ENG_2, SCI_1],
    standardsIndex: STANDARDS_INDEX,
    statusOf: (id) => (id === MATH_1.id || id === ENG_1.id ? 'mastered' : 'none'),
    reading: { graphemes: ['s', 'a', 't', 'p', 'i', 'f', 'c', 'm'] },
  });

  assert.equal(summary.scopeLabel, 'Foundation');
  assert.equal(summary.subtitle, 'Current Foundation progression');
  assert.equal(summary.rows.length, 3);
  assert.equal(summary.rows[0].label, 'Foundation Maths');
  assert.equal(summary.rows[0].meta, '1 of 2 topics');
  assert.equal(summary.rows[0].pct, 50);

  assert.equal(summary.rows[1].label, 'Phonics Reading');
  assert.match(summary.rows[1].meta, /^Set 2 of \d+ sets$/);

  assert.equal(summary.rows[2].label, 'Foundation English');
  assert.equal(summary.rows[2].meta, '1 of 2 topics');
});
