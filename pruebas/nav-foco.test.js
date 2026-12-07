'use strict';

// On narrow screens the nav links form a horizontally scrollable row (.nav ul).
// The new base keeps the language link outside that row, so the old sticky-lang
// geometry rule is gone; what must still hold is that a keyboard-focused link is
// brought fully into view, smoothly unless motion is reduced, and only when the
// row actually overflows. The shared script runs here against a minimal fake DOM.

const { it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'js', 'sitio.js'), 'utf8');
const block = script.match(/\/\* Narrow screens:[\s\S]*?\n\}\)\(\);/)?.[0];

function run({ overflow, quieto = false, reduced = false }) {
  assert.ok(block, 'sitio.js contains the narrow-screen nav focus block');
  const calls = [];
  let handler = null;
  const link = { scrollIntoView: (opts) => calls.push(opts) };
  const fila = {
    scrollWidth: overflow ? 600 : 300,
    clientWidth: 300,
    addEventListener: (type, fn) => { if (type === 'focusin') handler = fn; },
  };
  const document = {
    querySelector: (sel) => (sel === '.nav ul' ? fila : null),
    documentElement: { classList: { contains: (c) => c === 'a11y-quieto' && quieto } },
  };
  const window = { matchMedia: () => ({ matches: reduced }) };
  vm.runInNewContext(block, { document, window, matchMedia: window.matchMedia });
  assert.ok(handler, 'a focusin handler is wired on .nav ul');
  handler({ target: link });
  return JSON.parse(JSON.stringify(calls));
}

for (const file of ['index.html', 'en/index.html']) {
  it(`${file}: nav links live in the scrollable .nav ul row and the language link sits outside it`, () => {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const nav = html.match(/<nav class="top"[\s\S]*?<\/nav>/)?.[0] || '';
    const row = nav.match(/<ul>([\s\S]*?)<\/ul>/)?.[1] || '';
    assert.equal((row.match(/href="#/g) || []).length, 5, 'five section links in the row (portafolio-ia S3 added #ia)');
    assert.doesNotMatch(row, /class="lang"/, 'the language link is not inside the scrolling row');
    assert.match(nav, /<a class="lang" href="[^"]+" lang="(es|en)">/, 'the language link is present');
  });
}

it('a focused link in an overflowing row is scrolled fully into view, smoothly', () => {
  assert.deepEqual(run({ overflow: true }), [{ block: 'nearest', inline: 'nearest', behavior: 'smooth' }]);
});

it('quiet mode and reduced motion scroll instantly', () => {
  assert.deepEqual(run({ overflow: true, quieto: true }), [{ block: 'nearest', inline: 'nearest', behavior: 'auto' }]);
  assert.deepEqual(run({ overflow: true, reduced: true }), [{ block: 'nearest', inline: 'nearest', behavior: 'auto' }]);
});

it('a row that does not overflow is left alone', () => {
  assert.deepEqual(run({ overflow: false }), []);
});
