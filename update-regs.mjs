/* Takes the current Regulations and Guidelines from the WCA and says what changed.
     node update-regs.mjs           writes regs.json and src/js/regs-date.js, and builds index.html
     node update-regs.mjs --check   only says what would change
   Nothing is written when what the WCA sends is not in the expected form. */
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const JSON_URL = 'https://regulations.worldcubeassociation.org/wca-regulations.json';
/* The JSON does not say which version it is. This page does, and has the same Regulations */
const PAGE_URL = 'https://www.worldcubeassociation.org/regulations/full/';
/* The numbers: 4g, A6b2, and Guidelines as 1c++ (until 2026) or 1c+2 */
const NUMBER = /^(\d{1,2}[a-z]|[A-Z]\d{1,2})[0-9a-z]*(\++|\+\d+)?$/;
/* These only style words. Any other tag may split or move text, so it needs a look first */
const TAGS = ['a', 'b', 'strong', 'i', 'em', 'code', 'span', 'sub', 'sup'];
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function plain(source, id) {
  const html = source.replace(/<br\s*\/?>/gi, ' ');
  for (const [, tag] of html.matchAll(/<\/?([a-z][a-z0-9]*)/gi))
    if (!TAGS.includes(tag.toLowerCase())) throw new Error(`${id}: does not expect the tag <${tag}>`);
  return html.replace(/<[^>]+>/g, '').replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (all, dec, hex, name) => {
    if (name && !Object.hasOwn(ENTITIES, name)) throw new Error(`${id}: does not know ${all}`);
    return name ? ENTITIES[name] : String.fromCodePoint(dec ? +dec : parseInt(hex, 16));
  }).replace(/\s+/g, ' ').trim();
}

/* the official JSON as pairs of number and text, in the same order */
export function convert(official) {
  if (!Array.isArray(official) || !official.length) throw new Error('The JSON is not a list of Regulations');
  const seen = new Set();
  return official.map(r => {
    const id = r?.id;
    if (typeof id !== 'string' || !NUMBER.test(id)) throw new Error(`Not a number of a Regulation: ${JSON.stringify(id)}`);
    if (seen.has(id)) throw new Error(`${id} is there twice`);
    seen.add(id);
    const text = typeof r.content_html === 'string' ? plain(r.content_html, id) : '';
    if (!text) throw new Error(`${id} has no text`);
    if (id.includes('+') && !r.guideline_label) throw new Error(`Guideline ${id} has no label`);
    return [id, (r.guideline_label ? `[${r.guideline_label}] ` : '') + text];
  });
}

/* the date of the version on the page, as 2026-04-01 */
export function versionOf(page) {
  const m = new RegExp(`Version: (${MONTHS.join('|')}) (\\d{1,2}), (\\d{4})`).exec(page);
  if (!m) throw new Error('No version date on ' + PAGE_URL);
  return `${m[3]}-${String(MONTHS.indexOf(m[1]) + 1).padStart(2, '0')}-${m[2].padStart(2, '0')}`;
}

/* The JSON and the page can be of two versions for a while after a release: their numbers must be the same.
   Only list items count: inside a Guideline the page also keeps its number of before 2027 (1c+ in 1c+1), for old links */
export function sameNumbers(regs, page) {
  const there = new Set([...page.matchAll(/<li\b[^>]*\bid="([^"]+)"/g)].map(m => m[1]).filter(id => NUMBER.test(id)));
  const odd = [...regs.map(r => r[0]).filter(id => !there.delete(id)), ...there];
  if (odd.length) throw new Error(`The JSON and the page do not have the same Regulations. Try again later. For example: ${odd.slice(0, 5).join(', ')}`);
}

/* moved: the same text under another number */
export function compare(before, after) {
  const was = new Map(before), now = new Map(after);
  const added = after.filter(([id]) => !was.has(id)), removed = before.filter(([id]) => !now.has(id)), moved = [];
  for (const old of [...removed]) {
    const to = added.find(r => r[1] === old[1]);
    if (!to) continue;
    moved.push([old[0], to[0]]);
    added.splice(added.indexOf(to), 1);
    removed.splice(removed.indexOf(old), 1);
  }
  return { added, removed, moved, changed: after.filter(([id, t]) => was.has(id) && was.get(id) !== t).map(([id, t]) => [id, was.get(id), t]) };
}

/* the numbers that the buttons in the form add */
export function usedBy(data) {
  const from = data.indexOf('const PRE='), to = data.indexOf('const PROV=');
  if (from < 0 || to < from) throw new Error('PRE and ACT are not where they were in src/js/data.js');
  return [...new Set([...data.slice(from, to).matchAll(/'([^'\\]+)'/g)].map(m => m[1]).filter(s => NUMBER.test(s)))];
}

export function report({ added, removed, moved, changed }, used) {
  const cut = t => t.length > 100 ? t.slice(0, 100) + '…' : t, out = [];
  const part = (title, rows) => rows.length && out.push(`${title} (${rows.length})`, ...rows.map(r => '  ' + r), '');
  part('Added', added.map(([id, t]) => `${id}  ${cut(t)}`));
  part('Removed', removed.map(([id, t]) => `${id}  ${cut(t)}`));
  part('Same text, new number', moved.map(m => m.join(' -> ')));
  part('New wording', changed.map(c => c[0]));
  part('READ THESE: buttons in the form add them, and the wording is new', changed.filter(c => used.includes(c[0])).map(([id, a, b]) => `${id}\n    was: ${a}\n    now: ${b}`));
  part('FIX THESE in PRE or ACT in src/js/data.js: buttons add them, and they are gone', [...removed, ...moved].map(r => r[0]).filter(id => used.includes(id)));
  return out.join('\n') || 'The Regulations and Guidelines are the same.\n';
}

export const DATE_FILE = date => `/* the version of the Regulations in regs.json. Written by update-regs.mjs */\nconst REGS_DATE='${date}';\n`;

async function main() {
  const at = p => new URL(p, import.meta.url), read = p => readFileSync(at(p), 'utf8');
  const get = async url => {
    const r = await fetch(url, { signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    return r;
  };
  const [official, page] = await Promise.all([get(JSON_URL).then(r => r.json()), get(PAGE_URL).then(r => r.text())]);
  const regs = convert(official), date = versionOf(page), old = /'(.+)'/.exec(read('src/js/regs-date.js'))?.[1];
  sameNumbers(regs, page);
  console.log(`Here: ${old}. At the WCA: ${date}, ${regs.length} Regulations and Guidelines.\n`);
  console.log(report(compare(JSON.parse(read('regs.json')), regs), usedBy(read('src/js/data.js'))));
  if (process.argv.includes('--check')) return;
  writeFileSync(at('regs.json'), JSON.stringify(regs));
  writeFileSync(at('src/js/regs-date.js'), DATE_FILE(date));
  process.exitCode = spawnSync(process.execPath, [fileURLToPath(at('build.mjs'))], { stdio: 'inherit' }).status;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main().catch(e => { console.error(e.message + '\nNothing was written.'); process.exitCode = 1; });
