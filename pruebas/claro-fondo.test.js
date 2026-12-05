'use strict';

// demos-nueva-base S7 — user: "El fondo del modo claro debe de ser como el normal, cudriculado y con la luz que tiene".
// Light mode keeps the «Amanecer» colours but its grid and its light (the blurred orbs) are visible like in dark mode.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const ultima = (css, selector) => {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const todas = [...css.matchAll(new RegExp(`(?:^|\\})\\s*${esc}\\{([^}]*)\\}`, 'gm'))];
  return todas.length ? todas[todas.length - 1][1] : '';
};
const opacidad = (decl) => parseFloat((decl.match(/opacity:([\d.]+)/) || [])[1]);

test('home claro: the grid is drawn in a visible tinted colour, not 4.5% black', () => {
  const css = leer('css/sitio.css');
  const grid = ultima(css, 'html.a11y-claro .scene:after');
  assert.doesNotMatch(grid, /linear-gradient\(#000 1px/);
  assert.ok(opacidad(grid) >= 0.08, `claro grid opacity ${opacidad(grid)}`);
});

test('home claro: the light (orbs) is as present as in dark mode, with saturated coral/violet', () => {
  const css = leer('css/sitio.css');
  assert.equal(opacidad(ultima(css, 'html.a11y-claro .atmos')), 1);
  const orbe1 = ultima(css, 'html.a11y-claro .atmos i:nth-child(1)');
  assert.doesNotMatch(orbe1, /#ffc2a8/);
  assert.ok(opacidad(orbe1) >= 0.3, `orb 1 opacity ${opacidad(orbe1)}`);
});

test('demos claro: the light (orbs) matches the home — saturated coral/violet at full layer opacity', () => {
  const css = leer('demos/demo-tema.css');
  assert.equal(opacidad(ultima(css, 'html.a11y-claro .atmos')), 1);
  const orbe1 = ultima(css, 'html.a11y-claro .atmos i:nth-child(1)');
  assert.match(orbe1, /#ff8a65/);
  assert.ok(opacidad(orbe1) >= 0.3, `orb 1 opacity ${opacidad(orbe1)}`);
  assert.match(ultima(css, 'html.a11y-claro .atmos i:nth-child(2)'), /#a78bfa/);
});
