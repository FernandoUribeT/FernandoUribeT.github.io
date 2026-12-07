'use strict';

// portafolio-ia S1/S2 (odd/tasks/portafolio-ia.md) — user: "realmente ya soy ing en IA"; approved headline
// «Del documento a la respuesta.» with positioning «Ingeniero de software especializado en IA», AI first and full stack
// as the base, and no invented credentials.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const leer = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const paginas = {
  es: {
    html: leer('index.html'),
    title: 'Fernando Uribe Trujillo — Ingeniero de software especializado en IA',
    description: 'Búsqueda con citas (RAG), validación de documentos con evidencia y sistemas full stack en producción. Manzanillo, Colima · remoto.',
    ogDescription: 'Búsqueda con citas (RAG), validación de documentos con evidencia y sistemas full stack en producción.',
    h1: '<h1>Del documento<br>a la <span>respuesta</span>.</h1>',
    lede: 'Ing. Fernando Uribe Trujillo · Ingeniero de software especializado en IA. Construyo sistemas que leen documentos y responden con evidencia —o dicen que no saben—, sobre una base full stack probada en facturación electrónica y logística en producción.',
    viejo: /Desarrollador Full Stack|Del CFDI/,
  },
  en: {
    html: leer('en/index.html'),
    title: 'Fernando Uribe Trujillo — Software engineer specialized in AI',
    description: 'Search with citations (RAG), document validation with evidence and full-stack systems in production. Manzanillo, Colima · remote.',
    ogDescription: 'Search with citations (RAG), document validation with evidence and full-stack systems in production.',
    h1: '<h1>From document<br>to <span>answer</span>.</h1>',
    lede: 'Fernando Uribe Trujillo · Software engineer specialized in AI. I build systems that read documents and answer with evidence — or say they don\'t know — on a full-stack foundation proven in e-invoicing and logistics in production.',
    viejo: /Full Stack Developer|From CFDI/,
  },
};

for (const [lang, p] of Object.entries(paginas)) {
  test(`${lang}: the tab title, search description and share card present an AI-specialized software engineer`, () => {
    assert.ok(p.html.includes(`<title>${p.title}</title>`), 'title');
    assert.ok(p.html.includes(`<meta name="description" content="${p.description}">`), 'meta description');
    assert.ok(p.html.includes(`<meta property="og:title" content="${p.title}">`), 'og:title');
    assert.ok(p.html.includes(`<meta property="og:description" content="${p.ogDescription}">`), 'og:description');
  });
  test(`${lang}: the hero says the approved headline and lede`, () => {
    assert.ok(p.html.includes(p.h1), 'h1');
    assert.ok(p.html.includes(`<p class="lede">${p.lede}</p>`), 'lede');
  });
  test(`${lang}: the old full-stack-first positioning is gone from the head and hero`, () => {
    const cabeza = p.html.slice(0, p.html.indexOf('</header>'));
    assert.doesNotMatch(cabeza, p.viejo);
  });
}

// portafolio-ia S3 — featured projects, right after the hero («IA primero»): rag-demo as the AI project (links to its
// public repo), Glosa as document validation with evidence (private code: no link), dof-scraper + dof-watch as data
// automation, never called AI.
const seccionIa = (html) => {
  const i = html.indexOf('<section id="ia"');
  assert.ok(i > -1, 'section #ia exists');
  return html.slice(i, html.indexOf('</section>', i));
};
const tarjetas = (sec) => sec.split('<article class="case card').slice(1);
for (const [lang, p] of Object.entries(paginas)) {
  test(`${lang}: the AI section comes right after the hero and is first in the menu`, () => {
    const ia = p.html.indexOf('<section id="ia"');
    assert.ok(ia > p.html.indexOf('</header>') && ia < p.html.indexOf('id="bitacora"'), 'between the hero and #bitacora');
    const menu = p.html.match(/<nav class="top"[\s\S]*?<\/nav>/)[0];
    assert.match(menu, /<ul><li><a href="#ia">/);
  });
  test(`${lang}: featured projects are rag-demo, Glosa and dof-scraper + dof-watch, each described for what it is`, () => {
    const [rag, glosa, dof] = tarjetas(seccionIa(p.html));
    assert.match(rag, /<h3><a href="https:\/\/github\.com\/FernandoUribeT\/rag-demo">rag-demo<\/a>/);
    assert.match(glosa, /<h3>Glosa<\/h3>/);
    assert.doesNotMatch(glosa, /href=/, 'Glosa code is private: no link');
    assert.match(dof, /href="https:\/\/github\.com\/FernandoUribeT\/dof-scraper"/);
    assert.match(dof, /href="https:\/\/github\.com\/FernandoUribeT\/dof-watch"/);
    assert.doesNotMatch(dof.replace(/<[^>]+>/g, ' '), /\b(IA|AI|modelo|model)\b/, 'dof is automation, not AI');
    assert.match(rag.replace(/<[^>]+>/g, ' '), lang === 'es' ? /no responde/ : /does not answer/);
  });
}
