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
  ['qr', '/', '/demos/qr-en/'], ['qr-en', '/en/', '/demos/qr/']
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
