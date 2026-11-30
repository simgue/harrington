import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEARNER_KEYS, validateDocument } from '../src/js/document.js';
import { SCHEMA_VERSION } from '../src/js/schema.js';

const baseDoc = (projects) => ({
  schemaVersion: SCHEMA_VERSION,
  students: [{ id: 's1', name: 'Rowan Example', birthYear: 2020 }],
  activeStudentId: 's1',
  projects,
});

test('projects is in LEARNER_KEYS and valid projects pass validateDocument', () => {
  assert.ok(LEARNER_KEYS.includes('projects'));
  const doc = baseDoc({
    s1: [{
      id: 'prj_1',
      title: 'Backyard Bug Hotel',
      summary: 'Build a habitat for native pollinators.',
      subject: 'Science',
      status: 'active',
      topicIds: ['mt_1', 'mt_2'],
      steps: [
        { id: 'st_1', text: 'Gather twigs and bark', done: true },
        { id: 'st_2', text: 'Pack materials into frame', done: false, topicId: 'mt_1' },
      ],
      createdAt: 1790000000000,
      updatedAt: 1790000000000,
    }],
  });
  assert.equal(validateDocument(doc), null);
});

test('validateDocument refuses malformed project entries and invalid statuses', () => {
  assert.match(validateDocument(baseDoc({ s1: 'not-a-list' })), /"projects"/);
  assert.match(validateDocument(baseDoc({ s1: [{ id: 'p1', title: '   ' }] })), /title/);
  assert.match(validateDocument(baseDoc({ s1: [{ id: 'p1', title: 'Bug Hotel', status: 'archived' }] })), /status/);
  assert.match(validateDocument(baseDoc({ s1: [{ id: 'p1', title: 'Bug Hotel', steps: [{ id: '', text: 'Bad' }] }] })), /step without an id/);
  assert.match(validateDocument(baseDoc({ s1: [{ id: 'p1', title: 'Bug Hotel', steps: [{ id: 's1', text: 'Ok', done: 'yes' }] }] })), /non-boolean/);
});
