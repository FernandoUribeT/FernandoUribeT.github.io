'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const pages = {
  calendario: [
    'Un viaje no puede moverse a una fecha pasada; el intento se rechaza y el evento permanece en su día.',
    'El arrastre usa Pointer Events y funciona con mouse o dedo. Un movimiento mayor a 4 píxeles se interpreta como arrastre.',
    'La casilla destino se resalta en verde o rojo antes de soltar; los eventos se reprograman directamente al día válido.',
    'Un clic sin movimiento abre una ficha informativa de solo lectura con los datos esenciales del evento.',
    'Los colores se configuran por tipo de evento desde el panel derecho; los filtros de cliente, unidad y operador se combinan.',
    'Crea viajes con el formulario; los choques se señalan, la vista por unidad muestra una semana y .ics exporta los viajes filtrados. Los datos son ficticios y los colores elegidos se guardan localmente en este navegador.',
  ],
  calendar: [
    'A trip cannot be moved to a past date; the attempt is rejected and the event stays on its original day.',
    'Dragging uses Pointer Events and works with a mouse or touch. Movement greater than 4 pixels counts as a drag.',
    'The target day highlights green or red before you release; valid events move directly to that day.',
    'A click without movement opens a read-only information card with the event’s essential details.',
    'Event colors are configured by type in the right panel; client, unit, and driver filters combine.',
    'Create trips with the form; conflicts are marked, the unit view shows a week, and .ics exports filtered trips. All data is synthetic, and selected colors are stored locally in this browser.',
  ],
};

for (const [locale, bullets] of Object.entries(pages)) {
  test(`${locale}: explanatory zigzag preserves all original rules`, () => {
    const html = fs.readFileSync(`demos/${locale}/index.html`, 'utf8');
    const section = html.match(/<div class="panel" id="reglas">([\s\S]*?)<script/)?.[1];
    assert.ok(section, 'rules section exists');
    assert.match(section, /<div class="como">/);
    const blocks = [...section.matchAll(/<article class="paso-como">([\s\S]*?)<\/article>/g)];
    assert.equal(blocks.length, 5);
    for (const [index, [, block]] of blocks.entries()) {
      assert.equal((block.match(/<h3>/g) || []).length, 1);
      assert.equal((block.match(/<video\b/g) || []).length, 1);
      assert.match(block, new RegExp(`data-clip="/video/como/${locale}/${index + 1}"`));
      assert.match(block, /\bmuted\b[^>]*\bloop\b[^>]*\bplaysinline\b[^>]*preload="none"[^>]*aria-label="[^"]+"/);
    }
    const text = section.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
    for (const bullet of bullets) assert.ok(text.includes(bullet), `${locale} retains: ${bullet}`);
  });
}

test('calendario/calendar: every clip exists in dark and claro (webm, mp4, poster) and stays under 200 KB', () => {
  const fs2 = require('node:fs'), path2 = require('node:path'), raiz = path2.join(__dirname, '..'), ok = require('node:assert/strict');
  for (const pagina of ['demos/calendario/index.html', 'demos/calendar/index.html']) {
    const clips = [...fs2.readFileSync(path2.join(raiz, pagina), 'utf8').matchAll(/data-clip="([^"]+)"/g)].map((m) => m[1]);
    ok.equal(clips.length, 5, pagina);
    for (const c of clips) for (const suf of ['', '-claro', '-contraste']) for (const ext of ['webm', 'mp4', 'webp']) {
      const f = path2.join(raiz, `${c}${suf}.${ext}`);
      ok.ok(fs2.existsSync(f), f);
      ok.ok(fs2.statSync(f).size <= 200 * 1024, f);
    }
  }
});
