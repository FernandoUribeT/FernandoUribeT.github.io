const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'demos/demo-controls.css'), 'utf8');
for (const [demo, home, language] of [
  ['calendario', '/', '/demos/calendar/'], ['calendar', '/en/', '/demos/calendario/'],
  ['expedientes', '/', '/demos/records/'], ['records', '/en/', '/demos/expedientes/'],
  ['revision', '/', '/demos/inspection/'], ['inspection', '/en/', '/demos/revision/'],
  ['qr', '/', '/demos/qr-en/'], ['qr-en', '/en/', '/demos/qr/'],
  ['rag', '/', '/demos/rag-en/'], ['rag-en', '/en/', '/demos/rag/']
]) {
  test(`${demo}: home chrome and links`, () => {
    const html = fs.readFileSync(path.join(root, 'demos', demo, 'index.html'), 'utf8');
    assert.ok(html.includes(`<a class="brand" href="${home}">FUT<i aria-hidden="true"></i></a>`));
    assert.match(html, /<button[^>]*class="sonido-btn"[^>]*id="sonidoBtn"[^>]*aria-pressed="false"/);
    assert.match(html, /<script src="\/js\/sonido\.js" defer><\/script>/);
    assert.ok(html.includes(`href="${language}"`));
    assert.match(html, /href="#(?:reglas|notas)"[^>]*>(?:Cómo funciona|How it works)</i);
  });
}
test('accessibility shortcut matches home', () => {
  assert.match(css, /\.a11y-fab,\.wa-fab\{[^}]*width:54px;height:54px/);
  assert.match(css, /\.a11y-fab\{[^}]*background:var\(--accent-grad\)[^}]*color:var\(--accent-text\)/);
  assert.match(css, /html\.a11y-contraste \.a11y-fab\{[^}]*background:#ffe600[^}]*color:#000/);
});

// User report (QR demo washed white when the music is turned on): the sound "dust" canvas must not inherit a demo's
// generic `canvas{…}` rule (QR: white background; revisión: 130px tall cream box). It stays a transparent full-screen layer.
test('demo-tema.css: the dust canvas resets inherited canvas styles to a transparent full-screen layer', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'demos/demo-tema.css'), 'utf8');
  const reglas = [...css.matchAll(/(?:^|\})\s*\.polvo\{([^}]*)\}/g)].map((m) => m[1]).join(';');
  for (const decl of ['background:transparent', 'border:0', 'border-radius:0', 'width:100vw', 'height:100vh', 'max-width:none']) {
    assert.ok(reglas.includes(decl), `.polvo needs ${decl}`);
  }
});

// User screenshot: a tool-output marker ("[19 more lines in file. Use offset=207 to continue.]") was pasted into
// every demo page and showed at the bottom. No page may contain tool or editor artefacts.
test('demo pages contain no pasted tool-output markers', () => {
  for (const d of ['calendario', 'calendar', 'expedientes', 'records', 'revision', 'inspection', 'qr', 'qr-en', 'rag', 'rag-en']) {
    const html = fs.readFileSync(path.join(root, `demos/${d}/index.html`), 'utf8');
    assert.doesNotMatch(html, /more lines in file|Use offset=\d+ to continue/, d);
  }
});
