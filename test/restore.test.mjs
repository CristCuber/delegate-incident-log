import test from 'node:test';
import assert from 'node:assert/strict';
import { open, comp, inc, tally, file } from './app.mjs';

const mine = () => open({ cur: 'c1', items: {
  c1: comp('Test Open', { wca: 'TestOpen2026', evs: ['333'] }),
  a: inc('c1', { dest: 'note', what: 'Mine.' }), 'n-c1-x': tally('c1', 'dist', 'Camera flash', 3) } });
/* the same competition on the device of another Delegate, where it has another id */
const theirs = () => file({
  z9: comp('Test Open', { wca: 'TestOpen2026', evs: ['333'] }),
  b: inc('z9', { dest: 'note', what: 'Theirs.' }), 'n-z9-x': tally('z9', 'dist', 'Camera flash', 2) });
const whats = p => Array.from(p.app.incs(), i => i.what).sort();

test('a file from another Delegate is merged into the same competition', async () => {
  const p = mine();
  await p.app.restore(theirs());
  assert.equal(p.app.comps().length, 1);
  assert.deepEqual(whats(p), ['Mine.', 'Theirs.']);
  assert.deepEqual(p.counts(), { 'dist|Camera flash': 5 });
});

test('the same file again adds nothing', async () => {
  const p = mine();
  await p.app.restore(theirs());
  const once = p.saved().items;
  await p.app.restore(theirs());
  assert.deepEqual(p.saved().items, once);
});

test('Undo takes back all that a file added', async () => {
  const p = mine(), before = p.saved().items;
  await p.app.restore(theirs());
  p.app.undo();
  assert.deepEqual(p.saved().items, before);
});

test('competitions typed by hand are matched by name, whatever the capitals', async () => {
  const p = open({ cur: 'c1', items: { c1: comp('Test Open') } });
  await p.app.restore(file({ z9: comp('  test OPEN '), b: inc('z9', { what: 'Theirs.' }) }));
  assert.equal(p.app.comps().length, 1);
  assert.deepEqual(whats(p), ['Theirs.']);
});

test('competitions with different WCA ids stay apart, even with the same name', async () => {
  const p = mine();
  await p.app.restore(file({ z9: comp('Test Open', { wca: 'TestOpen2027', evs: [] }), b: inc('z9', { what: 'Next year.' }) }));
  assert.equal(p.app.comps().length, 2);
  assert.deepEqual(whats(p), ['Mine.']);
});

test('the newer copy of an incident is kept', async () => {
  const p = open({ cur: 'c1', items: { c1: comp('Test Open'), a: inc('c1', { what: 'Here.', upd: 50 }) } });
  await p.app.restore(file({ c1: comp('Test Open'), a: inc('c1', { what: 'Older.', upd: 40 }) }));
  assert.deepEqual(whats(p), ['Here.']);
  await p.app.restore(file({ c1: comp('Test Open'), a: inc('c1', { what: 'Newer.', upd: 60 }) }));
  assert.deepEqual(whats(p), ['Newer.']);
});

test('private notes and notes to finish are still that after a restore', async () => {
  const p = open();
  await p.app.restore(file({ c1: comp('Test Open'), a: inc('c1', { dest: 'wic', what: 'SECRET one', sent: true }),
    b: inc('c1', { dest: 'skip', what: 'SECRET two' }), c: inc('c1', { dest: 'note', what: 'SECRET three', todo: true }) }, 'c1'));
  assert.equal(p.app.incs().length, 2);
  assert.equal(p.app.todos().length, 1);
  assert.equal(p.saved().items.a.sent, true);
  assert.doesNotMatch(p.report(), /SECRET/);
});

test('a file that is not a backup changes nothing', async () => {
  const p = mine(), before = p.saved();
  for (const t of ['', 'not json', '[]', 'null', '{"app":"other","items":{}}', '{"app":"wca-incident-log"}']) await p.app.restore(t);
  assert.deepEqual(p.saved(), before);
});

test('only known records and fields are taken from a file', async () => {
  const p = mine();
  await p.app.restore(file({ c1: comp('Test Open'), good: inc('c1', { what: 'Good.', extra: 'x', regs: ['11e', 5] }),
    'bad id!': inc('c1', { what: 'Bad id.' }), lost: inc('nowhere', { what: 'No competition.' }), odd: { kind: 'odd', comp: 'c1' } }));
  assert.deepEqual(whats(p), ['Good.', 'Mine.']);
  const { good, odd } = p.saved().items;
  assert.equal(odd, undefined);
  assert.equal(good.extra, undefined);
  assert.deepEqual(good.regs, ['11e']);
});

/* The two go on under the same competition id, since the second began from the file of the first */
test('counts add up when the other Delegate began from my file', async () => {
  const send = p => file(p.saved().items, 'c1');
  const a = open({ cur: 'c1', items: { c1: comp('Test Open') }, hash: '#count-1-s1-1-d33' }), b = open();
  await b.app.restore(send(a));
  b.follow('#count-1-s2-1-d31');
  a.follow('#count-1-s1-2-d35');
  await a.app.restore(send(b));
  assert.deepEqual(a.counts(), { 'dist|Camera flash': 6 });
  await b.app.restore(send(a));
  assert.deepEqual(b.counts(), { 'dist|Camera flash': 6 });
  await a.app.restore(send(b));
  assert.deepEqual(a.counts(), { 'dist|Camera flash': 6 });
});
