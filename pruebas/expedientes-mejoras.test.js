'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

for (const page of ['expedientes', 'records']) {
  const html = fs.readFileSync(`demos/${page}/index.html`, 'utf8');
  function logic() {
    const match = html.match(/<script\s+data-logica-expedientes\s*>([\s\S]*?)<\/script>/);
    assert.ok(match, 'pure logic script must be present');
    const context = {};
    vm.runInNewContext(match[1], context);
    return context.expedientesLogic;
  }
  test(`${page}: extracted provider fields have exact ranges`, () => {
    const api = logic();
    const text = 'RFC: XAXX010101000\nCURP: XAXX010101HDFXXX00\nNOMBRE: NOMBRE APELLIDO APELLIDO\nDOMICILIO: CALLE EJEMPLO 000';
    const fields = {rfc:'XAXX010101000',curp:'XAXX010101HDFXXX00',nombre:'NOMBRE APELLIDO APELLIDO',dom:'CALLE EJEMPLO 000'};
    const ranges = JSON.parse(JSON.stringify(api.findPositions(text, fields)));
    for (const key of Object.keys(fields)) {
      assert.equal(text.slice(ranges[key].start, ranges[key].end), fields[key]);
    }
    assert.equal(api.findPositions('unrelated', fields).rfc, null);
  });
  test(`${page}: realistic cases differ by validation mode`, () => {
    const api = logic();
    for (const [id, reason] of [['expired', 'expired'], ['illegible', 'illegible'], ['duplicate', 'duplicate']]) {
      const doc = api.documents.find(d => d.id === id);
      assert.ok(doc, `missing ${id}`);
      assert.equal(api.validate(doc, 'ing', '2026-12-01').verdict, 'accepted');
      const hardened = api.validate(doc, 'end', '2026-12-01');
      assert.equal(hardened.verdict, 'rejected');
      assert.equal(hardened.reason, reason);
    }
  });
  test(`${page}: previous document verdicts are preserved`, () => {
    const api = logic();
    const expected = {acta:['misfiled','accepted'], acuse:['misfiled','accepted'], 'ine-ajena':['accepted','rejected'], csf:['accepted','accepted'], 'cfe-viejo':['accepted','rejected'], foto:['stopped','stopped']};
    for (const [id, verdicts] of Object.entries(expected)) {
      const doc = api.documents.find(d => d.id === id);
      assert.ok(doc, `missing ${id}`);
      assert.equal(api.validate(doc, 'ing', '2026-12-01').verdict, verdicts[0]);
      assert.equal(api.validate(doc, 'end', '2026-12-01').verdict, verdicts[1]);
    }
  });
  test(`${page}: comparison covers every document and marks disagreements`, () => {
    const api = logic();
    const rows = api.comparison('2026-12-01');
    assert.equal(rows.length, api.documents.length);
    for (const row of rows) assert.equal(row.disagrees, row.naive.verdict !== row.hardened.verdict);
  });
  test(`${page}: expiry, confidence, fingerprints and missing matches at boundaries`, () => {
    const api = logic();
    assert.equal(api.expired('2026-09-01', '2026-12-01'), false);
    assert.equal(api.expired('2026-08-31', '2026-12-01'), true);
    assert.equal(api.illegible(0.7), false);
    assert.equal(api.illegible(0.69), true);
    assert.equal(api.fingerprint('same content'), api.fingerprint('same content'));
    assert.notEqual(api.fingerprint('same content'), api.fingerprint('different content'));
    const missing = api.findPositions('RFC: XAXX010101000', {rfc:'XAXX010101000',curp:'XAXX010101HDFXXX00'});
    assert.equal(missing.curp, null);
  });
  test(`${page}: original analysis explanations remain available`, () => {
    const phrases = page === 'expedientes' ? [
      'La versión ingenua guardaba el archivo igual, con los campos vacíos.',
      'Fallar de forma explícita evita un expediente aprobado con datos en blanco.',
      'El clasificador se guió por los', 'Identificado por su marcador propio:',
      'RFC del documento coincide con el del proveedor', 'CURP coincide',
      'Nombre del titular coincide', 'Domicilio coincide', 'Vigente al día de hoy',
      'Es de otra persona', 'Se explica el motivo al proveedor'
    ] : [
      'The naive version saved the file anyway, with empty fields.',
      'Failing explicitly avoids an approved record with blank data.',
      'The classifier went by the', 'Identified by its own marker:',
      'Document RFC matches the supplier RFC', 'CURP matches',
      'Holder name matches', 'Address matches', 'Still valid today',
      'It belongs to someone else', 'The reason is explained to the supplier'
    ];
    for (const phrase of phrases) assert.ok(html.includes(phrase), phrase);
  });
  test(`${page}: missing expected field is rejected and matches are mode-aware`, () => {
    const api = logic();
    const base = api.documents.find(d => d.id === 'csf');
    const doc = {...base, txt:base.txt.replace(api.provider.curp, '')};
    const result = api.validate(doc, 'end', '2026-12-01');
    assert.equal(result.verdict, 'rejected');
    assert.equal(result.reason, 'missing');
    assert.equal(result.field, 'curp');
    const illegibleDoc = api.documents.find(d => d.id === 'illegible');
    assert.deepEqual(JSON.parse(JSON.stringify(api.matches(illegibleDoc, 'end'))), {});
    assert.deepEqual(JSON.parse(JSON.stringify(api.expectedFields(base))), ['rfc','curp','nombre','dom']);
    assert.deepEqual(JSON.parse(JSON.stringify(api.expectedFields(api.documents.find(d => d.id === 'acta')))), ['curp','nombre']);
  });
  test(`${page}: accessible comparison and highlighting markup`, () => {
    assert.match(html, /<table\b/i);
    assert.match(html, /<caption\b/i);
    assert.match(html, /<th\b[^>]*scope=["'](?:col|row)["']/i);
    assert.match(html, /<mark\b/i);
    assert.match(html, /legend|leyenda/i);
  });
  if (page === 'records') test('records: user-facing UI labels are English', () => {
    for (const word of ['Validación ingenua', 'Validación endurecida', 'No encontrado', 'Difieren', 'Documento vencido']) {
      assert.equal(html.includes(word), false, word);
    }
  });
}
