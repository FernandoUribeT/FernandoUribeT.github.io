'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const css = fs.readFileSync(path.join(__dirname, '..', 'demos', 'demo-tema.css'), 'utf8');

// User (screenshot of the calendar demo): "Separa eso, que no se vea amontonado con el calendario y ponle un padding
// a lo de adentro de la tarjeta, se ve mal que esté al ras". The «Cómo funciona» card sat flush against the calendar
// (0px) and its text and clips touched the card edges (1px) in calendario, expedientes and revisión.
test('demo-tema.css: the explanation card is separated from the layout above it', () => {
  assert.match(css, /\.layout\s*\+\s*\.panel\{[^}]*margin-top:clamp\(24px,3vw,40px\)/);
});
test('demo-tema.css: content inside the explanation card has inner padding, aligned with its «02» header', () => {
  assert.match(css, /\.panel>\.demo-section-title,\.panel>\.como\{[^}]*padding-inline:clamp\(20px,3vw,48px\)/);
  assert.match(css, /\.panel>\.como\{[^}]*padding-bottom:clamp\(28px,3vw,48px\)/);
});
