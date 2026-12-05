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
