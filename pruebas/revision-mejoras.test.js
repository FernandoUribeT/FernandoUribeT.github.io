'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

for (const [language, path, messages] of [
  ['es', 'demos/revision/index.html', ['Registra la reparación de cada falla crítica.', 'Escribe el nombre del supervisor.', 'Falta la firma del supervisor.']],
  ['en', 'demos/inspection/index.html', ['Record a repair for every critical fault.', 'Enter the supervisor name.', 'Supervisor signature is required.']],
]) {
  const html = fs.readFileSync(path, 'utf8');
  function logic() {
    const match = html.match(/<script\s+data-logica-revision\s*>([\s\S]*?)<\/script>/);
    assert.ok(match, 'missing extractable inspection logic');
    const context = {};
    vm.runInNewContext(match[1], context);
    return context.revisionLogic;
  }
  const copy = value => JSON.parse(JSON.stringify(value));

  test(`${language}: release requires repairs, supervisor and signature`, () => {
    const api = logic();
    const base = { blocked: true, repairs: [{ id: 1, repaired: true, note: 'fixed' }], supervisor: 'Alex', signed: true };
    for (const [change, message] of [
      [{ repairs: [{ id: 1, repaired: false, note: '' }] }, messages[0]],
      [{ repairs: [{ id: 1, repaired: true, note: ' ' }] }, messages[0]],
      [{ repairs: [{ id: 1, repaired: true, note: 'fixed' }, { id: 2, repaired: false, note: '' }] }, messages[0]],
      [{ supervisor: ' ' }, messages[1]],
      [{ signed: false }, messages[2]],
    ]) {
      const result = copy(api.canRelease({ ...base, ...change }, language));
      assert.equal(result.allowed, false);
      assert.equal(result.message, message);
      assert.equal(result.blocked, true);
    }
    assert.deepEqual(copy(api.canRelease(base, language)), { allowed: true, message: '', blocked: false });
  });

  test(`${language}: closing requires a complete signed inspection and critical faults block`, () => {
    const api = logic();
    assert.equal(api.canClose({ complete: false, signed: true }), false);
    assert.equal(api.canClose({ complete: true, signed: false }), false);
    assert.equal(api.canClose({ complete: true, signed: true }), true);
    assert.equal(api.inspectionResult([1, 0], [2]), 'blocked');
    assert.equal(api.inspectionResult([1, 1], [2]), 'pass');
  });

  test(`${language}: records and history are validated, newest first and capped`, () => {
    const api = logic();
    const record = copy(api.buildRecord({ date: '2026-01-01T00:00:00.000Z', result: 'released', failedItems: [1, 3], operatorSigned: true, supervisor: 'Alex' }));
    assert.deepEqual(record, { date: '2026-01-01T00:00:00.000Z', result: 'released', failedItems: [1, 3], operatorSigned: true, supervisor: 'Alex' });
    assert.deepEqual(copy(api.parseHistory('{')), []);
    assert.deepEqual(copy(api.parseHistory('{"foreign":true}')), []);
    assert.deepEqual(copy(api.parseHistory('null')), []);
    assert.deepEqual(copy(api.parseHistory('[{"date":"bad"}]')), []);
    const history = Array.from({ length: 21 }, (_, i) => ({ ...record, date: new Date(Date.UTC(2026, 0, i + 1)).toISOString() }));
    const parsed = copy(api.parseHistory(JSON.stringify(history)));
    assert.equal(parsed.length, 20);
    assert.equal(parsed[0].date, history[20].date);
    assert.equal(parsed[19].date, history[1].date);
  });

  test(`${language}: close messages distinguish passing and blocked inspections`, () => {
    const title = language === 'es' ? 'Revisión cerrada' : 'Inspection closed';
    const sentence = language === 'es' ? 'puntos quedaron revisados, sin fallas críticas y con firma. La unidad queda disponible para asignar viajes.' : 'items were checked, no critical faults, signature on file. The unit is available for trip assignment.';
    assert.ok(html.includes(title));
    assert.ok(html.includes(sentence));
    assert.ok(html.includes(language === 'es' ? 'Cerrada como bloqueada' : 'Closed as blocked'));
    assert.match(html, /say\('no',/);
    assert.match(html, /if\s*\(guardar\('blocked'\)\)/);
  });

  test(`${language}: blocked close button is explicit`, () => {
    assert.ok(html.includes(language === 'es' ? 'Cerrar como bloqueada' : 'Close as blocked'));
  });

  test(`${language}: history and print use page locale`, () => {
    const locale = language === 'es' ? 'es-MX' : 'en-US';
    assert.equal((html.match(new RegExp(`toLocaleString\\('${locale}'\\)`, 'g')) || []).length, 2);
  });

  test(`${language}: print sheet includes a real table, repair notes and signature boxes`, () => {
    assert.match(html, /<table[^>]*>[\s\S]*?<\/table>/i);
    assert.match(html, /id="hoja-reparaciones"/);
    assert.match(html, /@page\s*\{/);
    assert.match(html, /width:\s*240px/);
    assert.match(html, /height:\s*90px/);
    assert.match(html, /object-fit:\s*contain/);
    assert.ok(html.includes(language === 'es' ? 'FALLA' : 'FAIL'));
  });

  test(`${language}: release, history and print interfaces are accessible`, () => {
    assert.match(html, /aria-live\s*=\s*["']polite["']/i);
    assert.match(html, /<canvas[^>]+id=["']firma-supervisor["'][^>]+aria-/i);
    assert.match(html, /<label[^>]+for=["']supervisor["']/i);
    assert.match(html, /id=["']autorizar["']/i);
    assert.match(html, /id=["']historial["']/i);
    assert.match(html, /id=["']borrar-historial["']/i);
    assert.match(html, /id=["']imprimir["']/i);
    assert.match(html, /window\.print\s*\(/);
    assert.match(html, /@media\s+print[\s\S]*?\.atmos[\s\S]*?\.fondo-vivo[\s\S]*?\.luces/);
    assert.match(html, /@media\s+print[\s\S]*?\.hoja-imprimible/);
  });
}

test('English visible markup does not contain Spanish interface labels', () => {
  const html = fs.readFileSync('demos/inspection/index.html', 'utf8')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<a\b[^>]*lang="es"[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<[^>]*>/g, ' ');
  assert.doesNotMatch(html, /\b(?:revisión|reparación|historial|borrar|autorizar|firma del operador)\b/i);
});
