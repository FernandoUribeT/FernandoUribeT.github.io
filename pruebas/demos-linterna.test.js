'use strict';

// User: "ESTA PARPADEANDO esto raro, como bug" / "Sigue el error de que parpadea rapido la seccion" — panels of the
// revision demo kept vanishing (small grey dots left) while the mouse moved. Cause: the cursor flashlight
// (demo-tema.js) marked lit panels with the classes `luz` / `encima`, but pages already use those names for their own
// elements: the revision status dot (`.luz{width:14px;height:14px;border-radius:50%}`) and the servicios eyebrow
// (`.encima{font:...}`). A lit panel became a 14px dot, the cursor left it, it grew back, lit again... a fast flicker.
// The flashlight's state classes must never collide with a page's own classes.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.join(__dirname, '..');
const leer = (f) => fs.readFileSync(path.join(raiz, f), 'utf8');

// Every page that loads the shared flashlight.
function paginas(dir) {
  const out = [];
  for (const e of fs.readdirSync(path.join(raiz, dir), { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...paginas(rel));
    else if (e.name === 'index.html' && leer(rel).includes('/demos/demo-tema.js')) out.push(rel);
  }
  return out;
}

// Classes the flashlight puts on a panel while the cursor is on it (runs the real demo-tema.js with a fake DOM).
function clasesDeLaLinterna() {
  const clases = new Set();
  const panel = {
    classList: { add: (...c) => c.forEach((x) => clases.add(x)), remove() {}, toggle: (c, on) => on && clases.add(c), contains: () => false },
    style: { setProperty() {}, removeProperty() {} },
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 500, bottom: 400, width: 500, height: 400 }),
  };
  const escuchas = [];
  const ventana = {
    document: {
      documentElement: { classList: { contains: () => false }, addEventListener() {}, style: {} }, hidden: false,
      querySelectorAll: (sel) => (sel === '.panel' ? [panel] : []), querySelector: () => null,
      addEventListener: (n, f) => { if (n === 'pointermove') escuchas.push(f); }, createElement: () => ({}),
    },
    matchMedia: (q) => ({ matches: q.includes('pointer:fine'), addEventListener() {} }),
    getComputedStyle: () => ({ getPropertyValue: () => '' }), requestAnimationFrame: (f) => { f(0); return 1; },
    cancelAnimationFrame() {}, addEventListener() {}, innerHeight: 900, innerWidth: 1440, setTimeout, clearTimeout,
  };
  ventana.window = ventana;
  vm.runInNewContext(leer('demos/demo-tema.js'), ventana);
  escuchas.forEach((f) => f({ clientX: 250, clientY: 200 }));
  return [...clases];
}

const lista = [...paginas('demos'), ...paginas('servicios'), ...paginas('en')];
const clases = clasesDeLaLinterna();

test('the flashlight lights a panel under the cursor (sanity check of the harness)', () => {
  assert.ok(clases.length > 0, 'some class is added to the lit panel');
  assert.ok(lista.length >= 22, `found ${lista.length} pages using the flashlight`);
});

for (const pagina of lista) {
  test(`${pagina}: no own class shares a name with the flashlight's panel classes (${clases.join(', ')})`, () => {
    const html = leer(pagina);
    const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    for (const c of clases) {
      const choque = new RegExp(`\\.${c}(?![\\w-])`);
      const selectores = css.split('}').map((b) => b.split('{')[0]).flatMap((s) => s.split(','));
      const propios = selectores.filter((s) => choque.test(s) && !new RegExp(`\\.panel\\.${c}(?![\\w-])`).test(s));
      assert.deepEqual(propios.map((s) => s.trim()), [], `page CSS styles .${c}`);
      assert.doesNotMatch(html, new RegExp(`class="(?:[^"]*\\s)?${c}(?:\\s[^"]*)?"`), `page markup uses class ${c}`);
    }
  });
}
