'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const lessons = {
  expedientes: [
    'Que un documento contenga un dato no significa que sea ese documento. Un acta de nacimiento trae la CURP impresa, y el clasificador ingenuo la tomaba por un documento de CURP. La clasificación se hace por marcadores propios del documento, no por los campos que aparecen dentro.',
    'Un documento válido puede no ser tuyo. Una INE auténtica de otra persona pasa cualquier validación de formato. Por eso la validación cruzada compara los datos extraídos contra los del contribuyente antes de aceptar.',
    'La vigencia importa tanto como el contenido. Un comprobante de domicilio de hace dos años es un documento correcto y a la vez inservible.',
    'Cuando el texto no se puede extraer —una foto o un escaneo sin capa de texto— el sistema lo dice y ofrece captura manual, en lugar de fallar en silencio.'
  ],
  records: [
    'A document containing a field does not make it that document. A birth certificate has the CURP printed on it, and the naive classifier took it for a CURP document. Classification goes by the document’s own markers, not by the fields that appear inside.',
    'A valid document may not be yours. A genuine ID belonging to someone else passes any format check. That is why cross-validation compares the extracted data against the taxpayer record before accepting.',
    'Validity dates matter as much as content. A two-year-old proof of address is a correct document and a useless one at the same time.',
    'When the text cannot be extracted — a photo or a scan with no text layer — the system says so and offers manual entry, instead of failing silently.'
  ]
};
for (const [page, original] of Object.entries(lessons)) {
  const html = fs.readFileSync(`demos/${page}/index.html`, 'utf8');
  test(`${page}: learning blocks preserve the original text and have themed clips`, () => {
    const section = html.match(/<div class="como">([\s\S]*?)<\/div>\s*<\/div>\s*<footer>/);
    assert.ok(section, 'learning section must contain a .como');
    const blocks = [...section[1].matchAll(/<article class="paso-como">([\s\S]*?)<\/article>/g)];
    assert.equal(blocks.length, original.length);
    blocks.forEach(([_, block], index) => {
      assert.equal((block.match(/<h3>/g) || []).length, 1);
      const text = block.match(/<div class="paso-texto">([\s\S]*?)<\/div>/)[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
      assert.equal(text, original[index]);
      const videos = [...block.matchAll(/<video\b([^>]*)><\/video>/g)];
      assert.equal(videos.length, 1);
      const base = `/video/como/${page}/${index + 1}`;
      assert.match(videos[0][1], new RegExp(`data-clip="${base}"`));
      assert.match(videos[0][1], new RegExp(`poster="${base}\\.webp"`));
      assert.match(videos[0][1], /aria-label="[^"]+"/);
      for (const attr of ['muted', 'loop', 'playsinline', 'preload="none"']) assert.ok(videos[0][1].includes(attr));
      for (const theme of ['', '-claro', '-contraste']) for (const ext of ['webm', 'mp4', 'webp']) {
        const path = `.${base}${theme}.${ext}`;
        assert.ok(fs.statSync(path).size <= 200 * 1024, `${path} exceeds 200 KiB`);
      }
    });
  });
}
