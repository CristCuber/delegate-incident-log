/* Runs the script of index.html with no browser: the page is made of empty stand-ins, and nothing reaches the network.
   Good for what the app works out and saves, not for how it looks. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const [, script] = /<script>\n([\s\S]*)<\/script>/.exec(html);
/* The app keeps its names inside one block, so what the tests use is handed out from in there */
const end = script.lastIndexOf('}');
const code = script.slice(0, end)
  + 'globalThis.app={build,restore,isReg,setLang,tallies,incs,todos,comps,get L(){return L},get undo(){return undo},get Ws(){return Ws}};\n'
  + script.slice(end);

function element() {
  const kids = {};
  const e = {
    dataset: {}, style: {}, children: [], value: '', textContent: '', innerHTML: '', hidden: false, scrollLeft: 0,
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    querySelectorAll: () => [], contains: () => false, closest: () => null,
    getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
    get firstElementChild() { return kids.first ??= element(); },
    get lastElementChild() { return kids.last ??= element(); },
    get parentElement() { return kids.parent ??= element(); },
    querySelector: () => kids.found ??= element(),
  };
  for (const f of ['addEventListener', 'append', 'after', 'before', 'remove', 'focus', 'select', 'click', 'close',
    'showModal', 'scrollIntoView', 'setAttribute', 'removeAttribute', 'insertAdjacentHTML']) e[f] = () => {};
  return e;
}

/* items: the saved records to start with. cur: the open competition. hash: the end of the link. opt: the report's boxes */
export function open({ items = {}, cur = '', hash = '', opt } = {}) {
  const store = new Map([['wca-incident-log', JSON.stringify({ items, cur, opt })]]), byId = {};
  const on = {}, location = { hash };
  const document = {
    ...element(), documentElement: element(), body: element(), activeElement: null, createElement: element,
    getElementById: id => byId[id] ??= element(), querySelectorAll: () => [], querySelector: () => element(),
  };
  const page = vm.createContext({
    document, location, navigator: {}, isSecureContext: false, scrollY: 0, innerHeight: 800,
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener: (type, f) => { (on[type] ??= []).push(f); },
    fetch: async () => { throw new Error('no network in tests'); },
    setTimeout: () => 0, clearTimeout() {}, scrollTo() {}, URL, AbortSignal,
  });
  page.window = page;
  vm.runInContext(code, page, { filename: 'index.html' });
  const { app } = page;
  return {
    app,
    /* the text that the app put into an element */
    text: id => byId[id]?.textContent,
    report: () => app.build().text,
    saved: () => JSON.parse(store.get('wca-incident-log')),
    warnings: () => Array.from(app.Ws, w => w[1]),
    counts: () => Object.fromEntries(Array.from(app.tallies(), v => [v.topic + '|' + v.text, v.n])),
    /* opens another link in the same page */
    follow(h) { location.hash = h; on.hashchange.forEach(f => f()); },
  };
}

/* Records in the form that the app saves. The people in the tests are made up */
export const comp = (name, more) => ({ kind: 'comp', name, at: '2026-01-10T01:00:00.000Z', upd: 1, ...more });
export const inc = (c, more) => ({ kind: 'inc', comp: c, ev: '333', rd: '1', att: '2', name: '', wid: '', grp: '', what: '', act: '',
  regs: [], dest: 'common', wrc: false, wic: false, ask: '', open: false, topic: '', more: [], pics: [], at: '2026-01-10T03:00:00.000Z', upd: 1, ...more });
export const tally = (c, topic, text, n, upd = 1) => ({ kind: 'tally', comp: c, topic, text, n, upd });
export const file = (items, cur = '') => JSON.stringify({ app: 'wca-incident-log', v: 1, at: '2026-01-10T09:00:00.000Z', cur, items, photos: {} });
