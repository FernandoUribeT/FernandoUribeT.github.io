'use strict';

// User: "estube jugando con lo de retoroceder avanzar, y choques con lo que decidi, osea si active el modo oscuro si
// hago retorcede si estaba en la pagina el modo claro se pasa a modo claro". The browser restores a page from the
// back/forward cache with the classes it had when you left it, so a theme chosen on another page was ignored. Every
// script that applies the 'a11y-prefs' must apply them again when the page is restored (pageshow, persisted).

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

function bloqueInicio() {
  const js = leer('js/sitio.js');
  return js.slice(0, js.indexOf('})();') + 5);
}
function bloqueAviso() {
  const html = leer('aviso-privacidad/index.html');
  const bloque = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes("LS='a11y-prefs'"));
  assert.ok(bloque, 'aviso-privacidad applies a11y-prefs inline');
  return bloque;
}

function boton(attr, valor) {
  return { dataset: { [attr]: valor }, attrs: {}, classList: { toggle() {} }, setAttribute(k, v) { this.attrs[k] = v; } };
}

function ejecuta(codigo, tipo, guardado) {
  let almacen = JSON.stringify(guardado);
  const clases = new Set();
  const escuchas = {};
  const html = { classList: {
    toggle(c, on) { if (on) clases.add(c); else clases.delete(c); }, contains: (c) => clases.has(c),
    add: (c) => clases.add(c), remove: (c) => clases.delete(c) } };
  const claroDemo = boton('prefClass', 'a11y-claro');
  const claroInicio = boton('cls', 'a11y-claro');
  const panel = { hidden: true, addEventListener() {}, setAttribute() {},
    querySelectorAll: (sel) => (sel === '[data-pref-class]' ? [claroDemo] : []) };
  const documento = {
    documentElement: html, addEventListener() {},
    getElementById: (id) => (tipo === 'demo' && id === 'demoA11yPanel' ? panel
      : { addEventListener() {}, setAttribute() {}, focus() {}, classList: { toggle() {}, contains: () => false }, querySelector: () => null }),
    querySelectorAll: (sel) => (sel === '.a11y-sw' ? [claroInicio] : []), querySelector: () => null,
  };
  const localStorage = { getItem: () => almacen, setItem: (k, v) => { almacen = v; } };
  const matchMedia = () => ({ matches: false, addEventListener() {} });
  const ctx = { document: documento, localStorage, matchMedia, JSON, Number, URL,
    addEventListener: (n, f) => { (escuchas[n] = escuchas[n] || []).push(f); } };
  ctx.window = ctx;
  vm.runInNewContext(codigo, ctx);
  return {
    clases,
    boton: tipo === 'demo' ? claroDemo : claroInicio,
    guarda: (prefs) => { almacen = JSON.stringify(prefs); },
    vuelve: (persisted) => (escuchas.pageshow || []).forEach((f) => f({ persisted })),
  };
}

const scripts = {
  'demos and servicios (demo-controls.js)': [() => leer('demos/demo-controls.js'), 'demo'],
  'home ES/EN (js/sitio.js)': [bloqueInicio, 'inicio'],
  'aviso de privacidad': [bloqueAviso, 'inicio'],
};

for (const [nombre, [codigo, tipo]] of Object.entries(scripts)) {
  test(`${nombre}: going back re-applies the theme chosen on another page`, () => {
    const r = ejecuta(codigo(), tipo, { cls: ['a11y-claro'], txt: 1 });
    assert.equal(r.clases.has('a11y-claro'), true, 'claro applied on load');
    assert.equal(r.boton.attrs['aria-pressed'], 'true');
    r.guarda({ cls: [], txt: 1 }); // dark chosen on another page
    r.vuelve(true);
    assert.equal(r.clases.has('a11y-claro'), false, 'dark after back');
    assert.equal(r.boton.attrs['aria-pressed'], 'false', 'the switch shows the current theme');
    r.guarda({ cls: ['a11y-contraste'], txt: 2 });
    r.vuelve(true);
    assert.equal(r.clases.has('a11y-contraste'), true, 'high contrast after back');
    assert.equal(r.clases.has('a11y-txt2'), true, 'text size after back');
  });
}
