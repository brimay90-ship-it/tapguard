// Run with: npm test   (uses Node's built-in test runner, no extra packages)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readMatLogFile, mapMatLogEntry, planMatLogImport, cleanDate } from './matlogImport.js';

// The three sessions from the first local test run
const SAMPLE = [
  { id: 'ml-1118', kind: 'bjj', date: '2026-11-18', type: 'gi', techniques: ['Knee slice'], rolls: 4, rollNotes: 'Got passed twice', feel: 4, durationMin: 90, notes: 'Worked knee slice' },
  { id: 'ml-1115', kind: 'strength', activity: 'ladder', date: '2026-11-15', minutes: 32, kcal: 310, source: 'Apple Health' },
  { id: 'ml-1112', kind: 'strength', activity: 'ladder', date: '2026-11-12', minutes: 28, kcal: 270 },
];

test('reads a plain array, { entries }, and database rows', () => {
  assert.equal(readMatLogFile(JSON.stringify(SAMPLE)).length, 3);
  assert.equal(readMatLogFile(JSON.stringify({ entries: SAMPLE })).length, 3);
  const rows = SAMPLE.map(({ id, ...data }) => ({ id, data }));
  assert.equal(readMatLogFile(JSON.stringify(rows))[0].id, 'ml-1118');
});

test('happy path: 3 sessions, 1 journal note', () => {
  const plan = planMatLogImport(readMatLogFile(JSON.stringify(SAMPLE)));
  assert.equal(plan.logs.length, 3);
  assert.equal(plan.journals.length, 1);
  assert.deepEqual(plan.logs.map(l => l.date), ['2026-11-18', '2026-11-15', '2026-11-12']);
  assert.equal(plan.logs[0].type, 'gi');
  assert.equal(plan.logs[1].type, 'workout');
});

test('malformed files give a readable error', () => {
  assert.throws(() => readMatLogFile(''), /empty/);
  assert.throws(() => readMatLogFile('{not json'), /valid JSON/);
  assert.throws(() => readMatLogFile('{"foo": 1}'), /No entries/);
  assert.throws(() => readMatLogFile('[]'), /no entries/);
  assert.doesNotThrow(() => readMatLogFile('﻿' + JSON.stringify(SAMPLE)));
});

test('bad entries are skipped with a reason, good ones still import', () => {
  const entries = readMatLogFile(JSON.stringify([
    ...SAMPLE,
    null, 42, 'text', [1, 2],
    { kind: 'bjj', date: '2026-11-01' },                         // no id
    { id: 'x1', kind: 'bjj' },                                   // no date
    { id: 'x2', kind: 'bjj', date: '2026-02-30' },               // not a real day
    { id: 'x3', kind: 'bjj', date: 'Nov 3' },                    // wrong format
    { id: 'x4', kind: 'yoga', date: '2026-11-04' },              // unknown kind
    { id: { nested: 1 }, kind: 'bjj', date: '2026-11-05' },      // id isn't a string/number
  ]));
  const plan = planMatLogImport(entries);
  assert.equal(plan.logs.length, 3);
  assert.equal(plan.skipped.length, 10);
  assert.ok(plan.skipped.every(s => typeof s.reason === 'string' && s.reason));
});

test('loose values are cleaned up', () => {
  const { log } = mapMatLogEntry({ id: 7, kind: 'cardio', activity: 'treadmill', date: '2026-11-20T06:30:00Z', minutes: '30', distanceMi: -2, incline: 'steep' });
  assert.equal(log.matlogId, '7');
  assert.equal(log.date, '2026-11-20');
  assert.equal(log.minutes, 30);
  assert.equal(log.distanceMi, undefined);
  assert.equal(log.incline, undefined);
  // kind left out: worked out from type / activity
  assert.equal(mapMatLogEntry({ id: 'a', date: '2026-11-21', type: 'nogi' }).log.type, 'nogi');
  assert.equal(mapMatLogEntry({ id: 'b', date: '2026-11-21', activity: 'ladder' }).log.type, 'workout');
  assert.equal(mapMatLogEntry({ id: 'c', date: '2026-11-21', type: 'toString' }).skip, 'unknown kind');
  assert.equal(cleanDate('2024-02-29'), '2024-02-29');
  assert.equal(cleanDate('2026-02-29'), null);
});

test('importing the same file twice adds nothing', () => {
  const entries = readMatLogFile(JSON.stringify(SAMPLE));
  const first = planMatLogImport(entries);
  const second = planMatLogImport(entries, first.logs, first.journals);
  assert.equal(second.logs.length, 0);
  assert.equal(second.journals.length, 0);
  assert.equal(second.duplicates, 3);
});

test('the same id twice in one file is imported once', () => {
  const plan = planMatLogImport(readMatLogFile(JSON.stringify([...SAMPLE, SAMPLE[0], SAMPLE[1]])));
  assert.equal(plan.logs.length, 3);
  assert.equal(plan.repeats, 2);
});

test('sessions that match a hand-logged one are held back unless opted in', () => {
  const handLogged = [{ id: 1, date: '2026-11-18', type: 'gi', note: 'class' }];
  const entries = readMatLogFile(JSON.stringify(SAMPLE));
  const held = planMatLogImport(entries, handLogged);
  assert.equal(held.logs.length, 2);
  assert.equal(held.lookalikes.length, 1);
  const all = planMatLogImport(entries, handLogged, [], { includeLookalikes: true });
  assert.equal(all.logs.length, 3);
});
