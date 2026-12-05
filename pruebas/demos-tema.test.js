'use strict';

// demos-nueva-base S1/S2: the eight demo pages share the home's visual
// language — cyan→violet accent instead of gold, and one shared theme sheet.

const { it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const demos = ['calendario', 'calendar', 'expedientes', 'records', 'revision', 'inspection', 'qr', 'qr-en'];
const leer = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const estilos = (html) => [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');

for (const d of demos) {
  const file = `demos/${d}/index.html`;

  it(`${d}: brand accent is cyan→violet in dark and claro, no brand gold left`, () => {
    const css = estilos(leer(file));
    assert.match(css, /:root\{[^}]*--accent:#2ed3dd/);
    assert.match(css, /html\.a11y-claro\{[^}]*--accent:#c2410c/);
    assert.doesNotMatch(css, /240,180,41|#9a6b00|#7d5600|154,107,0|#f0b42966/);
    assert.doesNotMatch(css, /--accent:#f0b429/);
  });

  it(`${d}: live background draws in cyan, not gold`, () => {
    const html = leer(file);
    assert.match(html, /vivoC:'46,211,221'/);
    assert.doesNotMatch(html, /vivoC:'240,180,41'|linea:'240,180,41'/);
  });
}

it('demo-controls.css carries no brand gold', () => {
  const css = leer('demos/demo-controls.css');
  assert.doesNotMatch(css, /240,180,41|#9a6b00/);
});

it('calendar event colours stay as content (salida keeps its amber)', () => {
  for (const d of ['calendario', 'calendar']) assert.match(leer(`demos/${d}/index.html`), /--sal:#f0b429/);
});

// S2: one shared theme sheet + script, loaded after each page's own styles.
for (const d of demos) {
  const file = `demos/${d}/index.html`;

  it(`${d}: links the shared theme after its inline styles and the flashlight script deferred`, () => {
    const html = leer(file);
    const iStyle = html.lastIndexOf('</style>');
    const iTema = html.indexOf('<link rel="stylesheet" href="/demos/demo-tema.css">');
    assert.ok(iTema > iStyle && iStyle > -1, 'demo-tema.css must come after the inline <style>');
    assert.match(html, /<script src="\/demos\/demo-tema\.js" defer><\/script>/);
  });

  it(`${d}: has the decorative orb layer hidden from assistive tech`, () => {
    assert.match(leer(file), /<div class="luces" aria-hidden="true"><i><\/i><i><\/i><i><\/i><\/div><div class="atmos" aria-hidden="true"><i><\/i><i><\/i><i><\/i><\/div>/);
  });
}

it('demo-tema.css: home type, background, orbs off in contraste and still in quieto/reduced motion, claro «Amanecer»', () => {
  const css = leer('demos/demo-tema.css');
  assert.match(css, /@font-face\{font-family:'Space Grotesk';src:url\('\/fuentes\/space-grotesk\.woff2'\)/);
  assert.match(css, /:root\{[^}]*--bg:#04060a/);
  assert.match(css, /html\.a11y-claro\{[^}]*--bg:#fff7f2/);
  assert.match(css, /html\.a11y-contraste \.atmos\{display:none\}/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{[^}]*\.atmos i\{animation:none\}/);
  assert.match(css, /html\.a11y-quieto \.atmos i\{animation:none\}/);
  assert.match(css, /\.panel\.luz:after/);
});

it('demo-tema.js: flashlight only for fine pointers, off with reduced motion, quieto and contraste', () => {
  const js = leer('demos/demo-tema.js');
  assert.match(js, /\(pointer:fine\)/);
  assert.match(js, /prefers-reduced-motion:reduce/);
  assert.match(js, /a11y-quieto/);
  assert.match(js, /a11y-contraste/);
  assert.match(js, /--mx/);
});

// User (screenshot of the QR demo at ~1640px: empty left area, narrow side panel with wrapped labels): "No aprovechas
// el espacio de ahi, y dejaste los margin mu limitados... recuerda de lo que te comente del ancho desde la primera
// pagina del nuevo, no quiero que se vea apretado". Demos use the home's full width and margins, and side columns grow.
it('demo-tema.css: demos use the home width (no max-width cap, padding clamp(20px,5vw,80px))', () => {
  const css = leer('demos/demo-tema.css');
  assert.match(css, /--pad:clamp\(20px,5vw,80px\)/);
  assert.match(css, /(?:^|\})\s*\.wrap\{[^}]*max-width:none[^}]*padding-inline:var\(--pad\)/m);
});
for (const d of demos) {
  it(`${d}: the side columns of the demo layout grow with the screen (clamp), not a fixed px width`, () => {
    const regla = estilos(leer(`demos/${d}/index.html`)).match(/\.layout\{display:grid;grid-template-columns:([^;]*);/);
    assert.ok(regla, 'layout grid rule');
    assert.match(regla[1], /clamp\(/);
    assert.doesNotMatch(regla[1], /(^|\s)\d+px(\s|$)/);
  });
}
