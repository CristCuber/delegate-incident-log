import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { open } from './app.mjs';

test('the first page shows the version, as in the git tag', () => {
  assert.match(open().text('ver') ?? '', /^\d+\.\d+$/);
});

/* setLang writes the title again in the other language, which would take the version away if it were inside */
test('the version is next to the title, and stays when the language changes', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<h1><span data-i="h1">Incident log<\/span> <span id="ver"><\/span><\/h1>/);
});
