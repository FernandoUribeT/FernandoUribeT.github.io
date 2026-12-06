'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

// User: "Modo claro tambien debe de ser el color normal de whats" then "deja el modo oscuro como estaba antes":
// dark keeps brand green #25d366 with the dark green logo; only light mode (a11y-claro) shows the WhatsApp white logo.
for (const archivo of ['css/sitio.css', 'demos/demo-controls.css']) {
  test(`${archivo}: floating WhatsApp button keeps its dark logo in dark mode and a white logo in light mode`, () => {
    const css = leer(archivo);
    const regla = css.match(/\.wa-fab\{left:18px;[^}]*\}/)?.[0];
    assert.ok(regla, 'wa-fab rule');
    assert.match(regla, /background:#25d366/);
    assert.match(regla, /color:#0b2f19/);
    assert.match(css, /html\.a11y-claro \.wa-fab\{color:#fff\}/);
  });
}
