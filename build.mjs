/* Puts the files in src/ together into index.html, the one file that the site serves.
     node build.mjs           writes index.html
     node build.mjs --check   writes nothing, and fails when index.html is not what src/ gives */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

/* All of these end up in one script and share their variables. The order matters: it is the order they run in */
const JS = ['helpers', 'i18n', 'regs-date', 'version', 'data', 'store', 'report', 'list', 'photos', 'translate', 'tabs',
  'count', 'form', 'widget', 'save-edit', 'competitions', 'wca-api', 'close-competition', 'share-backup', 'boot'].map(n => n + '.js');

const at = p => new URL(p, import.meta.url);
const read = p => readFileSync(at(p), 'utf8');
const fail = m => { console.error(m); process.exit(1); };

const left = readdirSync(at('src/js/')).filter(f => f.endsWith('.js') && !JS.includes(f));
if (left.length) fail('Not in the JS list of build.mjs: ' + left.join(', '));

/* Swaps a marker line of the page for the text of the files */
const fill = (page, marker, text) => {
  const parts = page.split(marker + '\n');
  if (parts.length !== 2) fail(`src/page.html must have this line once: ${marker}`);
  return parts.join(text);
};
let out = read('src/page.html');
out = fill(out, '/* build: style.css */', read('src/style.css'));
out = fill(out, '/* build: js */', JS.map(f => read('src/js/' + f)).join(''));

if (!process.argv.includes('--check')) {
  writeFileSync(at('index.html'), out);
  console.log('index.html written');
} else if (read('index.html') === out) console.log('index.html matches src/');
else fail('index.html does not match src/. Make changes in src/, then run: node build.mjs');
