'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const cases = [
  ['demos/revision/index.html', 'revision', 'Decisiones de diseño', [
    'El bloqueo es automático, no una acción del usuario. Nadie decide si una unidad con los frenos fallando sale a carretera: la política se aplica sola al marcar la falla. Quitarla tampoco es opcional — la unidad sólo se libera cuando el punto crítico se corrige.',
    'No se puede cerrar una revisión incompleta ni sin firma. Una revisión a medias que se guarda como terminada es peor que ninguna revisión, porque genera confianza falsa.',
    'La regla vive separada del acceso a datos. En el sistema real dividí esto en una capa de política y una de repositorio, en revision_critica_policy.php y revision_critica_repository.php, para que la regla de negocio se pueda leer y probar sin tocar la base de datos.',
    'La firma se captura con Pointer Events sobre un canvas, así que funciona con dedo en el celular del operador, que es donde se usa de verdad.',
  ]],
  ['demos/inspection/index.html', 'inspection', 'Design decisions', [
    'The lockout is automatic, not a user action. Nobody decides whether a unit with failing brakes goes on the road: the policy applies itself the moment the fault is marked. Undoing it is not optional either — the unit is only released when the critical item is cleared.',
    'An incomplete or unsigned inspection cannot be closed. A half-done inspection saved as complete is worse than no inspection at all, because it creates false confidence.',
    'The rule lives apart from data access. In the real system I split this into a policy layer and a repository layer, in revision_critica_policy.php and revision_critica_repository.php, so the business rule can be read and tested without touching the database.',
    'The signature is captured with Pointer Events on a canvas, so it works with a finger on the driver’s phone, which is where it is actually used.',
  ]],
];
const text = html => html.replace(/<\/h3>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

for (const [path, slug, title, originals] of cases) {
  test(`${slug}: design decisions preserve the original text in zigzag clip blocks`, () => {
    const html = fs.readFileSync(path, 'utf8');
    assert.match(html, /<a href="#notas">/);
    const section = html.match(/<div class="panel notas" id="notas">([\s\S]*?)\s*<footer>/);
    assert.ok(section, 'missing linked decisions section');
    assert.ok(section[1].includes(`<h2>${title}</h2>`));
    assert.match(section[1], /<div class="como">/);
    const articles = [...section[1].matchAll(/<article class="paso-como">([\s\S]*?)<\/article>/g)];
    assert.equal(articles.length, originals.length);
    articles.forEach(([_, article], i) => {
      assert.match(article, /<div class="paso-texto">\s*<h3>[^<]+<\/h3>\s*<p>[\s\S]*?<\/p>\s*<\/div>/);
      assert.equal((article.match(/<h3>/g) || []).length, 1);
      assert.equal((article.match(/<video\b/g) || []).length, 1);
      const video = article.match(/<figure class="paso-clip">\s*<video\b([^>]*)><\/video>\s*<\/figure>/);
      assert.ok(video, 'missing video figure');
      const attrs = video[1], base = `/video/como/${slug}/${i + 1}`;
      assert.ok(attrs.includes(`data-clip="${base}"`));
      assert.ok(attrs.includes(`poster="${base}.webp"`));
      for (const attr of ['muted', 'loop', 'playsinline', 'preload="none"']) assert.match(attrs, new RegExp(`(?:^|\\s)${attr}(?:\\s|$)`));
      assert.match(attrs, /aria-label="[^"]+"/);
      assert.ok(text(article).includes(originals[i]), `decision ${i + 1} changed`);
    });
    assert.match(html, /@media print\s*\{[\s\S]*?body>\.wrap/);
  });
}

test('revision/inspection: every clip exists in dark and claro (webm, mp4, poster) and stays under 200 KB', () => {
  const fs2 = require('node:fs'), path2 = require('node:path'), raiz = path2.join(__dirname, '..');
  for (const pagina of ['demos/revision/index.html', 'demos/inspection/index.html']) {
    const clips = [...fs2.readFileSync(path2.join(raiz, pagina), 'utf8').matchAll(/data-clip="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(clips.length, 4, pagina);
    for (const c of clips) for (const suf of ['', '-claro', '-contraste']) for (const ext of ['webm', 'mp4', 'webp']) {
      const f = path2.join(raiz, `${c}${suf}.${ext}`);
      assert.ok(fs2.existsSync(f), f);
      assert.ok(fs2.statSync(f).size <= 200 * 1024, f);
    }
  }
});
