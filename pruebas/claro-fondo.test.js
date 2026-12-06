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
  assert.ok(opacidad(grid) >= 0.16, `claro grid opacity ${opacidad(grid)}`);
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

// User: "agrega la aimacion de las cuadriculsd tambien en la principal" — the grid glints of the demos also run on the
// home hero grid (.scene), aligned to its 56px lines, off with reduced motion / quieto / contraste and off-screen.
for (const pagina of ['index.html', 'en/index.html']) {
  test(`${pagina}: the hero grid has the glint canvas, hidden from assistive tech`, () => {
    assert.match(leer(pagina), /<div class="scene"><canvas class="rejilla-viva" aria-hidden="true"><\/canvas>/);
  });
}
test('home css/js: glint canvas fills the hero with the grid mask; driver gated like the demos and paused off-screen', () => {
  const css = leer('css/sitio.css'), js = leer('js/sitio.js');
  assert.match(css, /\.scene \.rejilla-viva\{[^}]*position:absolute[^}]*inset:0[^}]*mask-image:radial-gradient\(ellipse at 50% 15%/);
  assert.match(css, /html\.a11y-contraste \.scene \.rejilla-viva\{display:none\}/);
  const bloque = js.slice(js.indexOf('.scene .rejilla-viva'));
  assert.ok(bloque.length > 50, 'driver present');
  for (const s of ['prefers-reduced-motion', 'a11y-quieto', 'a11y-contraste', 'IntersectionObserver', 'requestAnimationFrame']) assert.ok(bloque.includes(s), s);
});
