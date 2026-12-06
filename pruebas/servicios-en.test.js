'use strict';

const { it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const pages = [
  ['', 'Services and pricing'],
  ['facturacion/', 'Electronic invoicing'],
  ['expedientes/', 'Digital document records'],
  ['operacion/', 'Operations and logistics'],
  ['web/', 'Custom websites and systems'],
  ['automatizacion/', 'Process automation'],
  ['soporte/', 'Support and maintenance'],
];
for (const [slug, heading] of pages) {
  it(`English services ${slug || 'index'} preserves structure and links`, () => {
    const enPath = path.join(root, 'en/servicios', slug, 'index.html');
    assert.ok(fs.existsSync(enPath), `${enPath} must exist`);
    const en = fs.readFileSync(enPath, 'utf8');
    const es = fs.readFileSync(path.join(root, 'servicios', slug, 'index.html'), 'utf8');
    assert.match(en, /<html lang="en">/);
    for (const item of ['/servicios/servicios-tema.css', '/demos/demo-tema.css', 'class="top"', 'class="brand"', 'id="demoA11yButton"', 'id="sonidoBtn"', 'rejilla-viva']) assert.ok(en.includes(item), item);
    assert.ok(new RegExp(`<h[12][^>]*>[^<]*${heading}`).test(en), heading);
    const ids = s => [...s.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(m => m[1]).sort();
    assert.deepEqual(ids(en), ids(es));
    for (const word of ['Volver a servicios', 'Platicar por WhatsApp', 'Preguntas frecuentes']) assert.ok(!en.includes(word), word);
    const wa = [...en.matchAll(/href="(https:\/\/wa\.me\/[^\"]+)"/g)];
    assert.ok(wa.length);
    for (const [, href] of wa) assert.ok(href.includes('525659304558'));
    assert.ok(en.includes(`class="lang" href="/servicios/${slug}"`));
    assert.ok(es.includes(`class="lang" href="/en/servicios/${slug}"`));
  });
}
