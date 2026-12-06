'use strict';

// «Cómo funciona» clip viewer (user: "que a los gifs al darles click se centren para verlos más claros y más grandes y
// que pase como una descripción de un video el texto que tiene al lado"). Clicking a clip opens it centered in a modal,
// larger, with the step's text underneath like a video description. Runs the real demo-tema.js with a small fake DOM.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

class El {
  constructor(tag, props = {}) {
    Object.assign(this, { tagName: tag.toUpperCase(), attrs: {}, children: [], listeners: {}, dataset: {}, className: '', textContent: '', parentNode: null }, props);
    if (tag === 'video') Object.assign(this, { jugando: false, muted: false, loop: false, playsInline: false, controls: false,
      load() {}, play() { this.jugando = true; return Promise.resolve(); }, pause() { this.jugando = false; } });
    if (tag === 'dialog') Object.assign(this, { open: false, showModal() { this.open = true; }, close() { this.open = false; this.emite('close', {}); } });
  }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  appendChild(c) { c.parentNode = this; this.children.push(c); return c; }
  removeChild(c) { this.children.splice(this.children.indexOf(c), 1); }
  addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }
  emite(t, e) { (this.listeners[t] || []).forEach((f) => f(Object.assign({ target: this, preventDefault() { e.prevenido = true; } }, e))); return e; }
  focus() { this.enfocado = true; }
  cloneNode() { return new El(this.tagName.toLowerCase(), { textContent: this.textContent, clon: true }); }
  todos() { return this.children.flatMap((c) => [c, ...c.todos()]); }
  querySelectorAll(sel) {
    if (sel === 'source') return this.children.filter((c) => c.tagName === 'SOURCE');
    return this.todos().filter((c) => c.sel === sel);
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}

function ejecuta({ clases = [], lang = 'es', reducido = false } = {}) {
  const body = new El('body');
  const paso = new El('article');
  const texto = paso.appendChild(new El('div', { sel: '.paso-texto', textContent: 'Cuando el texto no se puede extraer —una foto…' }));
  const figura = paso.appendChild(new El('figure', { sel: '.paso-clip' }));
  const clip = figura.appendChild(new El('video', { sel: 'video[data-clip]', dataset: { clip: '/video/como/expedientes/4' } }));
  clip.setAttribute('aria-label', 'Documento ilegible y opción de captura manual');
  body.appendChild(paso);
  const documento = {
    body, documentElement: { lang, classList: { contains: (c) => clases.includes(c) }, addEventListener() {}, style: {} },
    querySelectorAll: (sel) => (sel === '.paso-como' ? [paso] : []), querySelector: () => null, addEventListener() {}, hidden: false,
    createElement: (tag) => new El(tag),
  };
  const ventana = {
    document: documento, matchMedia: (q) => ({ matches: q.includes('reduced-motion') ? reducido : false, addEventListener() {} }),
    getComputedStyle: () => ({ getPropertyValue: () => '' }), requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    addEventListener() {}, innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1, setTimeout, clearTimeout,
  };
  ventana.window = ventana;
  vm.runInNewContext(leer('demos/demo-tema.js'), ventana);
  const visor = () => body.children.find((c) => c.tagName === 'DIALOG');
  return { body, paso, texto, figura, clip, visor };
}

test('a clip is a keyboard-reachable button that says it enlarges', () => {
  const es = ejecuta();
  assert.equal(es.figura.attrs.role, 'button');
  assert.equal(es.figura.attrs.tabindex, '0');
  assert.equal(es.figura.attrs['aria-haspopup'], 'dialog');
  assert.equal(es.figura.attrs['aria-label'], 'Ampliar: Documento ilegible y opción de captura manual');
  assert.equal(ejecuta({ lang: 'en' }).figura.attrs['aria-label'], 'Enlarge: Documento ilegible y opción de captura manual');
});

test('clicking a clip opens it centered and larger, with the step text underneath as its description', () => {
  const r = ejecuta();
  assert.equal(r.visor(), undefined, 'no dialog before the first click');
  r.figura.emite('click', {});
  const d = r.visor();
  assert.ok(d && d.open, 'a modal dialog is open');
  assert.equal(d.className, 'clip-visor');
  const [video] = d.querySelectorAll('video[data-clip]').length ? d.querySelectorAll('video[data-clip]') : d.todos().filter((c) => c.tagName === 'VIDEO');
  assert.ok(video, 'the dialog holds a video');
  assert.deepEqual(video.querySelectorAll('source').map((s) => s.attrs.src), ['/video/como/expedientes/4.webm', '/video/como/expedientes/4.mp4']);
  assert.equal(video.attrs.poster, '/video/como/expedientes/4.webp');
  assert.equal(video.muted && video.loop && video.playsInline, true);
  assert.equal(video.jugando, true);
  const desc = d.todos().find((c) => c.className === 'clip-visor-desc');
  assert.ok(desc, 'description block');
  const idx = (x) => d.todos().indexOf(x);
  assert.ok(idx(desc) > idx(video), 'description comes after the video');
  assert.ok(desc.children.some((c) => c.clon && c.textContent === r.texto.textContent), 'description is the step text');
});

test('Enter or Space on a focused clip opens the viewer; other keys do not', () => {
  const r = ejecuta();
  r.figura.emite('keydown', { key: 'a' });
  assert.equal(r.visor(), undefined);
  const e = r.figura.emite('keydown', { key: 'Enter' });
  assert.ok(r.visor().open);
  assert.equal(e.prevenido, true);
  const s = ejecuta();
  s.figura.emite('keydown', { key: ' ' });
  assert.ok(s.visor().open);
});

test('the close button and a click on the backdrop close it, stop its video and give focus back to the clip', () => {
  for (const como of ['boton', 'fondo']) {
    const r = ejecuta();
    r.figura.emite('click', {});
    const d = r.visor();
    const video = d.todos().find((c) => c.tagName === 'VIDEO');
    if (como === 'boton') {
      const cerrar = d.todos().find((c) => c.className === 'clip-visor-cerrar');
      assert.equal(cerrar.attrs['aria-label'], 'Cerrar');
      cerrar.emite('click', {});
    } else d.emite('click', { target: d });
    assert.equal(d.open, false, como);
    assert.equal(video.jugando, false, como);
    assert.equal(r.figura.enfocado, true, como);
  }
});

test('a click inside the dialog content does not close it', () => {
  const r = ejecuta();
  r.figura.emite('click', {});
  const d = r.visor();
  d.emite('click', { target: d.children[0] });
  assert.equal(d.open, true);
});

test('the inline clip pauses while the viewer is open', () => {
  const r = ejecuta();
  r.clip.jugando = true;
  r.figura.emite('click', {});
  assert.equal(r.clip.jugando, false);
});

test('light mode shows the -claro clip; quieto and reduced motion keep the still poster', () => {
  const c = ejecuta({ clases: ['a11y-claro'] });
  c.figura.emite('click', {});
  const vc = c.visor().todos().find((x) => x.tagName === 'VIDEO');
  assert.deepEqual(vc.querySelectorAll('source').map((s) => s.attrs.src), ['/video/como/expedientes/4-claro.webm', '/video/como/expedientes/4-claro.mp4']);
  for (const op of [{ clases: ['a11y-quieto'] }, { reducido: true }]) {
    const q = ejecuta(op);
    q.figura.emite('click', {});
    const v = q.visor().todos().find((x) => x.tagName === 'VIDEO');
    assert.equal(v.jugando, false);
    assert.equal(v.querySelectorAll('source').length, 0);
    assert.equal(v.attrs.poster, '/video/como/expedientes/4.webp');
  }
});

test('high contrast shows the -contraste clip in the viewer (S13)', () => {
  const r = ejecuta({ clases: ['a11y-contraste'] });
  r.figura.emite('click', {});
  const v = r.visor().todos().find((x) => x.tagName === 'VIDEO');
  assert.deepEqual(v.querySelectorAll('source').map((s) => s.attrs.src), ['/video/como/expedientes/4-contraste.webm', '/video/como/expedientes/4-contraste.mp4']);
  assert.equal(v.attrs.poster, '/video/como/expedientes/4-contraste.webp');
});

test('English pages label the close button «Close»', () => {
  const r = ejecuta({ lang: 'en' });
  r.figura.emite('click', {});
  assert.equal(r.visor().todos().find((c) => c.className === 'clip-visor-cerrar').attrs['aria-label'], 'Close');
});

test('demo-tema.css: the viewer is centered, large, dimmed behind, and the clip shows it can be enlarged', () => {
  const css = leer('demos/demo-tema.css');
  assert.match(css, /\.paso-clip\{[^}]*cursor:zoom-in/);
  assert.match(css, /\.clip-visor\{[^}]*width:min\(1200px,94vw\)/);
  assert.match(css, /\.clip-visor::backdrop\{[^}]*background/);
  assert.match(css, /\.clip-visor video\{[^}]*max-height:72vh[^}]*object-fit:contain/);
  assert.match(css, /\.paso-clip:focus-visible\{[^}]*outline/);
});

test('demo-tema.css: the viewer still scrolls when needed but its scrollbar is invisible', () => {
  const css = leer('demos/demo-tema.css');
  assert.match(css, /\.clip-visor\{[^}]*overflow:auto[^}]*scrollbar-width:none/);
  assert.match(css, /\.clip-visor::-webkit-scrollbar\{display:none\}/);
});
