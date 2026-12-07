'use strict';
// Risk item 3: the demo handoff moved from an inline script on each homepage to the
// shared js/demo-handoff.js. These tests pin the old contract through the file itself.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'js/demo-handoff.js'), 'utf8');
function run(page, qs) {
  const rep = [], push = [], nav = [], to = [];
  const w = { location: { href: 'https://x.test' + page + qs, pathname: page, assign: (u) => nav.push(u) },
    history: { replaceState: (a, b, u) => rep.push(u), pushState: (a, b, u) => push.push(u) },
    setTimeout: (f) => to.push(f) };
  vm.runInNewContext(src, { window: w, URL, Object });
  to.forEach((f) => f());
  return JSON.parse(JSON.stringify({ rep, push, nav }));
}
const es = ['/demos/calendario/', '/demos/expedientes/', '/demos/revision/', '/demos/qr/'];
const en = ['/demos/calendar/', '/demos/records/', '/demos/inspection/', '/demos/qr-en/'];
const none = { rep: [], push: [], nav: [] };
test('accepted demo paths hand off once and clean the URL, keeping query and hash', () => {
  for (const [page, list] of [['/', es], ['/en/', en]]) for (const t of list) {
    const r = run(page, '?demo-handoff=' + encodeURIComponent(t) + '&a=1#h');
    assert.deepEqual(r, { rep: [page + '?a=1#h'], push: [page + '?a=1#h'], nav: [t] }, page + ' ' + t);
  }
});
test('each homepage ignores the other locale\'s demo paths, as before', () => {
  for (const t of en) assert.deepEqual(run('/', '?demo-handoff=' + encodeURIComponent(t)), none, t);
  for (const t of es) assert.deepEqual(run('/en/', '?demo-handoff=' + encodeURIComponent(t)), none, t);
});
test('non-allowlisted, external and prototype-key values are ignored', () => {
  for (const page of ['/', '/en/']) for (const t of ['https://evil.com/', '//evil.com/', '/demos/calendario', '/demos/calendario/x', '/servicios/', '__proto__', 'constructor', 'toString', 'hasOwnProperty', '', 'javascript:alert(1)', '/DEMOS/qr/']) {
    assert.deepEqual(run(page, '?demo-handoff=' + encodeURIComponent(t)), none, page + ' ' + t);
  }
  assert.deepEqual(run('/', ''), none);
});
test('demo-controls only emits handoff targets the homepage allowlist accepts', () => {
  const m = fs.readFileSync(path.join(root, 'demos/demo-controls.js'), 'utf8').match(/localizedDemoPaths=\{([\s\S]*?)\};/)[1];
  const paths = [...m.matchAll(/'(\/demos\/[^']+)':/g)].map((x) => x[1]);
  assert.equal(paths.length, 10); // + /demos/rag/ and /demos/rag-en/ (portafolio-ia S4)
  for (const p of paths) assert.ok(src.includes(`'${p}':true`), p);
});
test('both homepages load the handoff synchronously in <head>, before the stylesheet', () => {
  for (const f of ['index.html', 'en/index.html']) {
    const head = fs.readFileSync(path.join(root, f), 'utf8').match(/<head>([\s\S]*?)<\/head>/)[1];
    const i = head.indexOf('<script src="/js/demo-handoff.js"></script>');
    assert.ok(i > -1 && i < head.indexOf('/css/sitio.css'), f);
  }
});
