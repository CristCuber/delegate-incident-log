import test from 'node:test';
import assert from 'node:assert/strict';
import { open, comp, inc, tally } from './app.mjs';

const ALEX = { name: 'Alex Example', wid: '2099EXAM01' }, SAM = { name: 'Sam Sample', wid: '2099SAMP01', att: '' };
const log = (items, opt) => open({ cur: 'c1', opt, items: { c1: comp('Test Open'), ...items } });

test('the whole report, section by section', () => {
  const p = log({
    a: inc('c1', { ...ALEX, dest: 'fb', wrc: true, what: 'The timer stopped.', act: 'Extra granted.', regs: ['11a3'], ask: 'Was this right?' }),
    b: inc('c1', { ...ALEX, dest: 'note', ev: '555', rd: 'f', att: 'E1', grp: '2', what: 'A long delay.', act: 'Result stands.' }),
    c: inc('c1', { ...ALEX, topic: 'dist', what: 'Camera flash.', more: [{ ...SAM, att: '3' }] }),
    d: inc('c1', { ...ALEX, what: 'Something else.' }),
    e: tally('c1', 'judge', 'Forgot to reset timer', 2),
  });
  assert.equal(p.report(), `### Incidents Requiring WRC/WIC Feedback

A1. **3x3x3 Cube, Round 1, attempt 2, Alex Example (2099EXAM01):** The timer stopped.

**Decision:** Extra granted.

**Regulations:** [11a3](https://www.worldcubeassociation.org/regulations/#11a3)

**Question for WRC:** Was this right?

### Noteworthy Incidents

1. **5x5x5 Cube, Final, Group 2, extra attempt 1, Alex Example (2099EXAM01):** A long delay.

   **Decision:** Result stands.

### Common Incidents

#### Judge's mistake

- Forgot to reset timer (2)

#### Distraction

D1. Alex Example(2099EXAM01), 3x3x3, 1st round, 2nd attempt
D1. Sam Sample(2099SAMP01), 3x3x3, 1st round, 3rd attempt: Camera flash.

#### Other

C1. Alex Example(2099EXAM01), 3x3x3, 1st round, 2nd attempt: Something else.
`);
});

test('an incident for the WIC has no name or WCA ID of anyone in it', () => {
  const p = log({ a: inc('c1', { ...ALEX, more: [SAM], dest: 'fb', wic: true, what: 'Alex Example (2099EXAM01) pushed Sam Sample.',
    act: 'Warned Alex Example.', ask: 'What should happen to 2099EXAM01 and to 2099OTHE01?' }) });
  assert.doesNotMatch(p.report(), /alex|example|sam |sample|2099/i);
  assert.match(p.report(), /the competitor \(\[WCA ID removed\]\) pushed the competitor\./);
});

test('asking both the WRC and the WIC also leaves the names out', () => {
  const p = log({ a: inc('c1', { ...ALEX, dest: 'fb', wrc: true, wic: true, what: 'Alex Example shouted.' }) });
  assert.doesNotMatch(p.report(), /alex/i);
});

test('part of a name left in an incident for the WIC gives a warning', () => {
  const told = what => log({ a: inc('c1', { ...ALEX, dest: 'fb', wic: true, what, act: 'Warning given.' }) }).warnings();
  assert.ok(told('Then alex shouted.').includes('w1'));
  assert.ok(!told('The competitor shouted.').includes('w1'));
});

test('a WCA ID in small letters is removed for the WIC too', { todo: 'only capital letters are matched' }, () => {
  const p = log({ a: inc('c1', { ...ALEX, dest: 'fb', wic: true, what: 'See 2099exam01.' }) });
  assert.doesNotMatch(p.report(), /2099exam01/i);
});

test('private notes and notes to finish stay out of the report', () => {
  const p = log({
    a: inc('c1', { ...ALEX, dest: 'wic', what: 'SECRET one' }),
    b: inc('c1', { ...ALEX, dest: 'skip', what: 'SECRET two' }),
    c: inc('c1', { ...ALEX, dest: 'note', what: 'SECRET three', todo: true }),
    d: inc('c1', { dest: 'note', what: 'Public.' }),
  });
  assert.doesNotMatch(p.report(), /SECRET|Alex/);
  assert.match(p.report(), /Public\./);
});

test('the text for the WIC has only what is for the WIC and was not sent yet', () => {
  const mail = log({
    a: inc('c1', { ...ALEX, dest: 'wic', what: 'Not sent.' }),
    b: inc('c1', { dest: 'wic', what: 'Already sent.', sent: true }),
    c: inc('c1', { dest: 'skip', what: 'For myself.' }),
  }).app.build().mail();
  assert.match(mail, /Alex Example \(2099EXAM01\): Not sent\./);
  assert.doesNotMatch(mail, /Already sent|For myself/);
});

test('with Competitor names off, no line starts with a name', () => {
  const p = log({ a: inc('c1', { ...ALEX, dest: 'note', what: 'One.' }), b: inc('c1', { ...ALEX, topic: 'dist', what: 'Two.' }) }, { name: false });
  assert.doesNotMatch(p.report(), /Alex|2099/);
});

test('another competition stays out of the report', () => {
  const p = log({ c2: comp('Other Open'), a: inc('c2', { dest: 'note', what: 'Elsewhere.' }), b: tally('c2', 'dist', 'Camera flash', 4) });
  assert.doesNotMatch(p.report(), /Elsewhere|Camera flash/);
});
