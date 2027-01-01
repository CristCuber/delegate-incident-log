import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { open } from './app.mjs';
import { convert, versionOf, sameNumbers, compare, usedBy, report } from '../update-regs.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const regs = JSON.parse(read('regs.json'));

test('regs.json is a list of numbers and plain texts', () => {
  assert.ok(regs.length > 0);
  assert.equal(new Set(regs.map(r => r[0])).size, regs.length);
  const { isReg } = open().app;
  for (const r of regs) {
    assert.equal(r.length, 2);
    assert.ok(isReg(r[0]), r[0]);
    assert.ok(r[1] && !/<\/?[a-z]|&\w+;/i.test(r[1]), r[0]);
  }
});

test('every number that a button in the form adds is in regs.json', () => {
  const used = usedBy(read('src/js/data.js')), have = new Set(regs.map(r => r[0]));
  assert.ok(used.includes('4g') && used.includes('11e3'));
  assert.deepEqual(used.filter(id => !have.has(id)), []);
});

test('the page says the date of regs-date.js in both languages', () => {
  const [, y, m, d] = /'(\d{4})-(\d\d)-(\d\d)'/.exec(read('src/js/regs-date.js'));
  const p = open(), en = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
  assert.ok(p.text('f2').startsWith(`version of ${en}. `), p.text('f2'));
  p.app.setLang('th');
  assert.match(p.text('f2'), new RegExp(`^ฉบับ ${+d} [\\u0E00-\\u0E7F]+ ${y} `));
});

test('numbers typed by hand can be of the old and the new kind', () => {
  const { isReg } = open().app;
  for (const s of ['4g', 'A6b2', '1c+', '1c++', '1c+2', '11e+7']) assert.ok(isReg(s), s);
  for (const s of ['', 'timer', '1c+2+', '1c+a', '<b>']) assert.ok(!isReg(s), s);
});

const rule = (id, content_html, guideline_label) => ({ class: 'regulation', id, content_html, url: '', ...(guideline_label && { guideline_label }) });

test('the official JSON becomes plain text, with the label of a Guideline', () => {
  assert.deepEqual(convert([
    rule('1a', 'See <a href="https://example.org/#I">Article I</a> &amp; &quot;more&quot;,\n x &lt; 2&#39;.'),
    rule('1a+1', 'An example.', 'EXAMPLE')]), [['1a', 'See Article I & "more", x < 2\'.'], ['1a+1', '[EXAMPLE] An example.']]);
});

test('a line break in the official JSON becomes a space, so no words run together', () => {
  assert.deepEqual(convert([rule('10i3', 'Unsolved (DNF).<br>Exception: one<br/>two <br /> three')]), [['10i3', 'Unsolved (DNF). Exception: one two three']]);
});

test('an unexpected JSON is refused', () => {
  for (const [bad, why] of [
    [{}, /not a list/], [[], /not a list/], [[rule('x', 'Text')], /Not a number/], [[rule('1a', 'One'), rule('1a', 'Two')], /twice/],
    [[rule('1a', '')], /no text/], [[rule('1a', '<table>x</table>')], /tag <table>/], [[rule('1a', 'x&copy;')], /&copy;/],
    [[rule('1a+', 'No label')], /no label/]]) assert.throws(() => convert(bad), why);
});

test('the version comes from the page, which must have the same Regulations', () => {
  const page = '<p class="version">Version: January 2, 2027</p><li id="1a"></li><li id="1a+1"></li><h2 id="article-1-officials"></h2>';
  assert.equal(versionOf(page), '2027-01-02');
  assert.throws(() => versionOf('<p>nothing</p>'), /No version date/);
  sameNumbers([['1a', ''], ['1a+1', '']], page);
  assert.throws(() => sameNumbers([['1a', '']], page), /1a\+1/);
  assert.throws(() => sameNumbers([['1a', ''], ['1a+1', ''], ['1b', '']], page), /1b/);
});

test('the old number that the page keeps inside a Guideline for old links does not count', () => {
  const page = '<li id="1a"></li><li class="x" id="1a+1"><span id="1a+"><a href="#1a+1">1a+1</a>) One</span></li><li id="1a+2"><span id="1a++"></span></li>';
  sameNumbers([['1a', ''], ['1a+1', ''], ['1a+2', '']], page);
  assert.throws(() => sameNumbers([['1a', ''], ['1a+', ''], ['1a+1', ''], ['1a+2', '']], page), /1a\+/);
  assert.throws(() => sameNumbers([['1a', ''], ['1a+1', '']], page), /1a\+2/);
});

test('the summary tells new, gone, moved and changed apart, and points out the buttons', () => {
  const c = compare([['1a', 'A'], ['1b', 'B'], ['1c+', '[X] C'], ['4g', 'old']], [['1a', 'A'], ['1c+1', '[X] C'], ['1d', 'D'], ['4g', 'new']]);
  assert.deepEqual(c, { added: [['1d', 'D']], removed: [['1b', 'B']], moved: [['1c+', '1c+1']], changed: [['4g', 'old', 'new']] });
  assert.match(report(c, ['4g']), /READ THESE[^]*4g\n {4}was: old\n {4}now: new/);
  assert.match(report(c, ['1b']), /FIX THESE[^]*1b/);
  assert.doesNotMatch(report(c, ['1a']), /READ THESE|FIX THESE/);
  assert.match(report(compare(regs, regs), []), /are the same/);
});
