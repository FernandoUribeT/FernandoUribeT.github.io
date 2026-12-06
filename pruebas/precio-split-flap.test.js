'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

// User approved direction A: keep the card, animate only its price.
test('ES and EN expose the unchanged price once to assistive tech and a decorative split-flap price', () => {
  for (const [file, prefix, label] of [
    ['index.html', 'Desde', 'Ver servicios y precios'],
    ['en/index.html', 'From', 'See services and pricing'],
  ]) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const card = html.match(/<aside class="card price">[\s\S]*?<\/aside>/)?.[0];
    assert.ok(card, file);
    assert.ok(card.includes(`<h3 class="price-accessible">${prefix} $8,000 MXN</h3>`), `${file}: stable accessible price`);
    assert.match(card, /<div class="price-display" aria-hidden="true">/);
    assert.match(card, /class="price-flap-row" data-price-flap="\$8,000">\$8,000<\/span>/);
    assert.ok(card.includes(`>${prefix}</span>`));
    assert.match(card, /class="price-currency">MXN<\/span>/);
    assert.ok(card.includes(`href="${file === 'en/index.html' ? '/en' : ''}/servicios/">${label}</a>`));
    assert.match(card, /href="https:\/\/wa\.me\/525659304558\?[^\"]+" target="_blank" rel="noopener"/);
    assert.match(html, /<script src="\/js\/precio-split-flap\.js" defer><\/script>/);
  }
});
