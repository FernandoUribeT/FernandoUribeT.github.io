'use strict';

// demos-nueva-base S8 — user (screenshot of the QR demo in light mode with the dot grid): "eliminar los puntos que
// arrastraste de la version vieja y que se quede con la version del inicio del nuevo". The demos drop the old live
// dot canvas (.fondo-vivo + .luces, from /servicios/facturacion/) and use the home's 56px line grid, faded from the top,
// in dark and light mode, hidden in alto contraste. This supersedes demos-fondo / fondo-sin-velo / fondo-rendimiento.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const demos = ['calendario', 'calendar', 'expedientes', 'records', 'revision', 'inspection', 'qr', 'qr-en', 'rag', 'rag-en'];

for (const d of demos) {
  test(`${d}: no old dot background (canvas, orb layer, styles or driver script)`, () => {
    const html = leer(`demos/${d}/index.html`);
    assert.doesNotMatch(html, /<canvas class="fondo-vivo"|<div class="luces"|<style id="fondo-vivo">|querySelector\('\.fondo-vivo'\)/);
    assert.match(html, /<div class="atmos" aria-hidden="true"><i><\/i><i><\/i><i><\/i><\/div>/);
  });
}

test('demo-tema.css: the home line grid (56px, faded from the top) in dark and light, hidden in contraste', () => {
  const css = leer('demos/demo-tema.css');
  assert.match(css, /\.atmos:before\{[^}]*linear-gradient\(#fff 1px,transparent 1px\),linear-gradient\(90deg,#fff 1px,transparent 1px\)[^}]*background-size:56px 56px[^}]*mask-image:radial-gradient/);
  assert.match(css, /html\.a11y-claro \.atmos:before\{[^}]*rgb\(150 70 90\)[^}]*opacity:\.18/);
  assert.match(css, /html\.a11y-contraste \.atmos\{display:none\}/);
});
