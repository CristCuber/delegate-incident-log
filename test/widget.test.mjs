import test from 'node:test';
import assert from 'node:assert/strict';
import { open, comp, tally } from './app.mjs';

/* What the iPhone widget means by each letter and place. The widget is not in this repository and sends only these, so a line
   here may never move or change: that would put counts on the wrong line. New lines go at the end of their subheading, here
   and in TOP (src/js/data.js) */
const LINES = {
  a: ['judge', "Stopwatch didn't work", 'Accidentally reveal', 'Lift up cover when competitor was not ready', 'Forgot to reset timer',
    'Forgot to start stopwatch', 'Forgot to call 8 or 12 seconds', 'Touched the puzzle before ruling the result',
    'Reset timer before recording the result', 'Recorded the wrong time', 'Recorded the result in the wrong attempt',
    'Forgot to sign the score sheet', 'Missed a penalty'],
  b: ['a7g', 'Lift up cover by themself', 'Started the timer incorrectly', 'Stopped the timer incorrectly', 'Went over inspection time',
    'Touched the puzzle after stopping the timer', 'Reset timer before the result was recorded'],
  c: ['timer', 'Ran out of battery', 'Timer did not start', 'Timer did not stop', 'Timer stopped during the solve', 'Timer reset by itself',
    'Timer turned off during the solve', 'Sensor did not respond', 'Display did not work'],
  d: ['dist', 'Noise from the audience', 'Noise from other competitors', 'Announcement during the solve', 'Camera flash',
    'Someone bumped the table', 'Puzzle or object fell nearby', 'Judge distracted the competitor', 'Lights went out'],
  e: ['swap', 'Noticed before the attempt started', 'Noticed during inspection', 'Noticed during the solve', 'Noticed after the solve'],
};
const one = hash => open({ cur: 'c1', items: { c1: comp('Test Open') }, hash });

test('every line of the widget goes to its own line', () => {
  let n = 0, hash = '#count-1-s1-1';
  const want = {};
  for (const [letter, [topic, ...lines]] of Object.entries(LINES)) lines.forEach((text, i) => {
    want[topic + '|' + text] = ++n;
    hash += '-' + letter + i.toString(36) + n.toString(36);
  });
  assert.deepEqual(one(hash).counts(), want);
});

test('opening a link twice adds nothing', () => {
  const p = one('#count-1-s1-2-d33');
  p.follow('#count-1-s1-2-d33');
  assert.deepEqual(p.counts(), { 'dist|Camera flash': 3 });
});

test('a later link of the same session adds only the difference', () => {
  const p = one('#count-1-s1-2-d33');
  p.follow('#count-1-s1-5-d35-e01');
  assert.deepEqual(p.counts(), { 'dist|Camera flash': 5, 'swap|Noticed before the attempt started': 1 });
});

test('an older link that is opened late changes nothing', () => {
  const p = one('#count-1-s1-5-d35');
  p.follow('#count-1-s1-2-d33');
  assert.deepEqual(p.counts(), { 'dist|Camera flash': 5 });
});

test('another session adds to what is there', () => {
  const p = one('#count-1-s1-2-d33');
  p.follow('#count-1-s2-1-d32');
  assert.deepEqual(p.counts(), { 'dist|Camera flash': 5 });
});

test('counts stay when the subheading is cleared in the widget', () => {
  const p = one('#count-1-s1-3-d33');
  p.follow('#count-1-s1-6-d32-zd1');
  assert.deepEqual(p.counts(), { 'dist|Camera flash': 5 });
});

test('with more than one open competition nothing is counted before one is picked', () => {
  const p = open({ cur: 'c1', items: { c1: comp('One'), c2: comp('Two') }, hash: '#count-1-s1-1-d33' });
  assert.deepEqual(p.counts(), {});
});

test('a link that is not from the widget is ignored', () => {
  for (const h of ['#count-2-s1-1-d33', '#count-1-s1-1-x33', '#count-1-s1-1-dz3', '#count-1-<b>-1-d33']) assert.deepEqual(one(h).counts(), {}, h);
});

/* Counts saved before each browser had records of its own */
test('counts from an earlier version go on, up and down', () => {
  const rec = { kind: 'widget', comp: 'c1', seq: 2, counts: { 'dist|Camera flash': 3 }, clr: {}, upd: 1 };
  const old = () => open({ cur: 'c1', items: { c1: comp('Test Open'), 'n-c1-x': tally('c1', 'dist', 'Camera flash', 3), 'w-s1': rec } });
  for (const n of [5, 1]) {
    const p = old();
    p.follow('#count-1-s1-3-d3' + n);
    assert.deepEqual(p.counts(), { 'dist|Camera flash': n });
  }
});
