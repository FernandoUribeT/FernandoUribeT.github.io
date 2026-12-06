'use strict';

// demos-nueva-base S10 — «Cómo funciona» in zigzag: text on one side, a looping clip of that part on the other,
// alternating; stacked on phones. Clips are muted looping videos with a poster, lazy, paused off-screen, and a still
// poster with reduced motion / quieto. This file pins the shared layout and player.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('demo-tema.css: two-column blocks that alternate sides and stack on phones', () => {
  const css = leer('demos/demo-tema.css');
  assert.match(css, /\.paso-como\{[^}]*display:grid[^}]*grid-template-columns:minmax\(0,1fr\) minmax\(0,1\.15fr\)/);
  assert.match(css, /\.paso-como:nth-child\(even\) \.paso-texto\{order:2\}/);
  assert.match(css, /@media \(max-width:900px\)\{\.paso-como\{grid-template-columns:1fr\}\.paso-como:nth-child\(even\) \.paso-texto\{order:0\}\}/);
  assert.match(css, /\.paso-clip video\{[^}]*width:100%/);
});

// Run the real demo-tema.js with a tiny fake DOM to observe what the clip player does.
function ejecuta({ reducido = false, clases = [] } = {}) {
  const fuentes = [];
  const video = {
    dataset: { clip: '/video/como/qr/1' }, muted: false, loop: false, playsInline: false, autoplay: false,
    jugando: false, cargado: false, attrs: {},
    setAttribute(k, v) { this.attrs[k] = v; }, appendChild(s) { fuentes.push(s); },
    querySelectorAll() { return fuentes; }, removeChild(s) { fuentes.splice(fuentes.indexOf(s), 1); },
    load() { this.cargado = true; }, play() { this.jugando = true; return Promise.resolve(); }, pause() { this.jugando = false; },
  };
  let observado = null;
  const documento = {
    documentElement: { classList: { contains: (c) => clases.includes(c) }, addEventListener() {}, style: {} },
    querySelectorAll: (sel) => (sel.includes('paso-clip') ? [video] : []),
    querySelector: () => null, addEventListener() {}, hidden: false,
    createElement: () => ({ setAttribute(k, v) { this[k] = v; } }),
  };
  const ventana = {
    document: documento, matchMedia: (q) => ({ matches: q.includes('reduced-motion') ? reducido : false, addEventListener() {} }),
    IntersectionObserver: function (cb) { observado = cb; this.observe = () => {}; this.unobserve = () => {}; },
    MutationObserver: function () { this.observe = () => {}; },
    getComputedStyle: () => ({ getPropertyValue: () => '' }), requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    addEventListener() {}, innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1, performance: { now: () => 0 }, setTimeout, clearTimeout,
  };
  ventana.window = ventana;
  vm.runInNewContext(leer('demos/demo-tema.js'), ventana);
  return { video, fuentes, entra: () => observado && observado([{ target: video, isIntersecting: true }]), sale: () => observado && observado([{ target: video, isIntersecting: false }]) };
}

test('demo-tema.js: a clip loads webm+mp4 and plays only once it is on screen, and pauses when it leaves', () => {
  const r = ejecuta();
  assert.equal(r.video.jugando, false);
  r.entra();
  assert.deepEqual(r.fuentes.map((s) => s.src), ['/video/como/qr/1.webm', '/video/como/qr/1.mp4']);
  assert.equal(r.video.muted, true);
  assert.equal(r.video.loop, true);
  assert.equal(r.video.jugando, true);
  r.sale();
  assert.equal(r.video.jugando, false);
});

test('demo-tema.js: light mode plays the -claro clip', () => {
  const r = ejecuta({ clases: ['a11y-claro'] });
  r.entra();
  assert.deepEqual(r.fuentes.map((s) => s.src), ['/video/como/qr/1-claro.webm', '/video/como/qr/1-claro.mp4']);
  assert.equal(r.video.attrs.poster, '/video/como/qr/1-claro.webp');
});
test('demo-tema.js: high contrast plays the -contraste clip and poster (S13)', () => {
  for (const clases of [['a11y-contraste'], ['a11y-contraste', 'a11y-claro']]) {
    const r = ejecuta({ clases });
    r.entra();
    assert.deepEqual(r.fuentes.map((s) => s.src), ['/video/como/qr/1-contraste.webm', '/video/como/qr/1-contraste.mp4']);
    assert.equal(r.video.attrs.poster, '/video/como/qr/1-contraste.webp');
  }
});
test('demo-tema.js: in quieto + claro the still poster is the light one', () => {
  const r = ejecuta({ clases: ['a11y-claro', 'a11y-quieto'] });
  r.entra();
  assert.equal(r.video.attrs.poster, '/video/como/qr/1-claro.webp');
  assert.equal(r.video.jugando, false);
});

test('demo-tema.js: with reduced motion or quieto the clip never plays (the poster stays)', () => {
  for (const op of [{ reducido: true }, { clases: ['a11y-quieto'] }]) {
    const r = ejecuta(op);
    r.entra();
    assert.equal(r.video.jugando, false);
  }
});

test('demo-tema.js: turning quieto on while a clip plays unloads it so the still poster shows again', () => {
  const clases = [];
  const r = ejecuta({ clases });
  r.entra();
  assert.equal(r.video.jugando, true);
  clases.push('a11y-quieto');
  r.entra(); // the player re-evaluates the visible clip (class change / re-entry)
  assert.equal(r.video.jugando, false);
  assert.equal(r.fuentes.length, 0);
  assert.equal(r.video.attrs.poster, '/video/como/qr/1.webp');
});
