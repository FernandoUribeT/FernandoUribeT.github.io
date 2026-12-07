'use strict';

// portafolio-ia S4 (odd/tasks/portafolio-ia.md) — «RAG que no inventa (precalculada)»: real rag-demo answers generated
// beforehand over its sample documents; the page ships only results (static site, no model, no key) and shows an answer
// with its cited sources, or the abstention when retrieval finds nothing relevant.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const ABSTENCION = 'No encontré información sobre eso en los documentos disponibles.';
const paginas = {
  rag: { lang: 'es', gemela: '/demos/rag-en/', home: 'index.html', cta: 'Probar la demo', pill: 'Resultados reales precalculados' },
  'rag-en': { lang: 'en', gemela: '/demos/rag/', home: 'en/index.html', cta: 'Try the demo', pill: 'Real precomputed results' },
};
const datos = (html) => {
  const js = html.match(/<script data-logica-rag>([\s\S]*?)<\/script>/);
  assert.ok(js, 'demo logic block');
  return JSON.parse(js[1].match(/var DATA=(\[[\s\S]*?\]), T=/)[1]);
};

for (const [d, p] of Object.entries(paginas)) {
  const html = leer(`demos/${d}/index.html`);
  test(`${d}: a ${p.lang} page that links to its twin and says the results are precomputed`, () => {
    assert.match(html, new RegExp(`<html lang="${p.lang}">`));
    assert.match(html, new RegExp(`class="lang demo-language" href="${p.gemela}"`));
    assert.ok(html.includes(`<div class="demo-pill">${p.pill}</div>`));
    assert.match(html, /href="https:\/\/github\.com\/FernandoUribeT\/rag-demo"/);
  });
  test(`${d}: ships no model, key or request — only results`, () => {
    assert.doesNotMatch(html, /fetch\(|XMLHttpRequest|new WebSocket|11434|\/api\/(generate|embed)|api[_-]?key/i);
  });
  test(`${d}: real results with both outcomes, and every citation points to one of its own sources`, () => {
    const r = datos(html);
    assert.ok(r.length >= 5);
    assert.ok(r.some((x) => !x.abstuvo && x.fuentes.length > 0), 'at least one answered question');
    assert.ok(r.some((x) => x.abstuvo), 'at least one abstention');
    for (const x of r) {
      if (x.abstuvo) {
        assert.equal(x.fuentes.length, 0);
        assert.equal(x.respuesta, ABSTENCION, 'abstention is the pipeline message, untouched');
      }
      for (const f of x.fuentes) assert.ok(f.similitud >= 0.4, `${f.id} passed the 0.40 threshold`);
      const ids = new Set(x.fuentes.map((f) => f.id));
      for (const c of x.respuesta.matchAll(/\[([\w-]+#\d+)\]/g)) assert.ok(ids.has(c[1]), `${x.pregunta}: cites ${c[1]}`);
    }
  });
  test(`${d}: the home links to it from the rag-demo card`, () => {
    const home = leer(p.home);
    const sec = home.slice(home.indexOf('<section id="ia"'), home.indexOf('</section>', home.indexOf('<section id="ia"')));
    const rag = sec.split('<article class="case card').slice(1)[0];
    assert.match(rag, new RegExp(`<a class="btn" href="/demos/${d}/">[\\s\\S]*?${p.cta}</a>`));
  });
}
