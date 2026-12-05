const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

for (const locale of ['calendario', 'calendar']) {
  const html = fs.readFileSync(`demos/${locale}/index.html`, 'utf8');
  function logic() {
    const match = html.match(/<script\s+data-logica-calendario\s*>([\s\S]*?)<\/script>/);
    assert.ok(match, 'extractable calendar logic');
    const context = vm.createContext({});
    vm.runInContext(match[1], context);
    return context;
  }
  test(`${locale}: conflicts include unit and operator only on the same day`, () => {
    const { choques } = logic();
    const events = [
      { id: 1, k: '2026-12-3', uni: 'TF13', ope: 'A' },
      { id: 2, k: '2026-12-3', uni: 'TF13', ope: 'B' },
      { id: 3, k: '2026-12-3', uni: 'T05', ope: 'A' },
      { id: 4, k: '2026-12-4', uni: 'TF13', ope: 'A' }
    ];
    assert.deepEqual(JSON.parse(JSON.stringify(choques(events))).map(({a,b,motivo}) => [a.id,b.id,motivo]), [[1,2,'unidad'],[1,3,'operador']]);
  });
  test(`${locale}: required and past date validation`, () => {
    const { validaViaje } = logic();
    const required = validaViaje({}, '2026-12-03');
    for (const field of ['t','fecha','hora','cli','uni','ope']) assert.equal(required[field], locale === 'calendario' ? 'Este campo es obligatorio.' : 'This field is required.', field);
    const input = {t:'ent',fecha:'2026-12-02',hora:'09:15',cli:'Atlas',uni:'TF13',ope:'A'};
    assert.equal(validaViaje(input, '2026-12-03').fecha, locale === 'calendario' ? 'La fecha no puede ser anterior a hoy.' : 'The date cannot be before today.');
    input.fecha = '2026-12-03';
    assert.deepEqual(JSON.parse(JSON.stringify(validaViaje(input, '2026-12-03'))), {});
  });
  test(`${locale}: calendar export escapes and folds UTF-8 lines with CRLF`, () => {
    const { aIcs } = logic();
    const text = aIcs([{id:1,k:'2026-12-3',txt:'09:15 Test, \\;\n'+ 'é'.repeat(80),cli:'Atlas',uni:'TF13',ope:'A'}], new Date('2026-12-01T12:00:00Z'));
    assert.ok(text.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
    assert.match(text, /\r\nPRODID:/);
    assert.match(text, /\r\nBEGIN:VEVENT\r\n/);
    assert.match(text, /\r\nDTSTAMP:20261201T120000Z\r\n/);
    assert.match(text, /\r\nDTSTART:/);
    assert.match(text, /\r\nSUMMARY:.*Test\\, \\\\\\;\\n/);
    assert.match(text, /\r\nDESCRIPTION:.*Atlas.*TF13.*A/);
    assert.match(text, /\r\n /);
    assert.ok(text.endsWith('END:VCALENDAR\r\n'));
    for (const line of text.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
    assert.equal(text.replace(/\r\n/g, '').includes('\n'), false);
  });
  test(`${locale}: week grouping starts on Monday across months`, () => {
    const { agrupaSemana } = logic();
    const result = JSON.parse(JSON.stringify(agrupaSemana('2026-12-02', [{k:'2026-12-1',uni:'TF13'}], ['TF13'])));
    assert.equal(result.dias.length, 7);
    assert.equal(result.dias[0], '2026-11-30');
    assert.equal(result.dias[6], '2026-12-6');
    assert.equal(result.filas[0].unidad, 'TF13');
  });
  test(`${locale}: week headers have localized weekdays and identify today`, () => {
    const { cabecerasSemana } = logic();
    const headers = JSON.parse(JSON.stringify(cabecerasSemana('2026-12-02', '2026-12-1')));
    assert.deepEqual(headers.map(h => h.texto), locale === 'calendario'
      ? ['LUN 30', 'MAR 1', 'MIÉ 2', 'JUE 3', 'VIE 4', 'SÁB 5', 'DOM 6']
      : ['MON 30', 'TUE 1', 'WED 2', 'THU 3', 'FRI 4', 'SAT 5', 'SUN 6']);
    assert.deepEqual(headers.map(h => h.actual), [false, true, false, false, false, false, false]);
    assert.match(html, /setAttribute\('aria-current','date'\)/);
  });
  test(`${locale}: accessible creation, views and live status are present`, () => {
    assert.match(html, /<button[^>]*id="nuevo-viaje"/);
    assert.match(html, /role="dialog"[^>]*id="nuevo-dialogo"|id="nuevo-dialogo"[^>]*role="dialog"/);
    for (const field of ['tipo','fecha','hora','cliente','unidad','operador']) assert.match(html, new RegExp(`<label[^>]*for="nuevo-${field}"`));
    assert.match(html, /aria-pressed="true"/);
    assert.match(html, /aria-live="polite"/);
  });
  test(`${locale}: hidden calendar views honor the hidden attribute`, () => {
    assert.match(html, /\.grid\[hidden\][\s\S]*?display\s*:\s*none/);
  });
  test(`${locale}: event color changes update both views`, () => {
    const script = html.match(/<script>([\s\S]*?var MES=[\s\S]*?)<\/script>/)?.[1] || '';
    const body = script.match(/function aplicaColorEvento\(ev\)\{([\s\S]*?)\n  \}/)?.[1] || '';
    assert.match(body, /timeline[\s\S]*?querySelectorAll/);
  });
  test(`${locale}: form submission validates before adding an event`, () => {
    const script = html.match(/<script>([\s\S]*?var MES=[\s\S]*?)<\/script>/)?.[1] || '';
    assert.match(script, /validaViaje\([\s\S]*?if\(Object\.keys\(errores\)\.length\)[\s\S]*?return;[\s\S]*?evs\.push\(/);
  });
}

test('English sample company names and filter narration are translated', () => {
  const html = fs.readFileSync('demos/calendar/index.html', 'utf8');
  assert.doesNotMatch(html, /Naviera del Pacífico|Comercial Atlas|Logística Rivera|\+v\+' de '\+evs\.length/);
});

// Parent review: the rules keep the local-storage disclosure, and a conflict chip keeps the trip text visible
// (the warning icon marks it; "Choque"/"Conflict" goes to the accessible name, not the narrow chip).
for (const [file, aviso, palabra] of [
  ['demos/calendario/index.html', 'Los datos son ficticios y los colores elegidos se guardan localmente en este navegador.', 'Choque'],
  ['demos/calendar/index.html', 'All data is synthetic, and selected colors are stored locally in this browser.', 'Conflict'],
]) {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', file), 'utf8');
  test(`${file}: rules keep the local-storage disclosure`, () => {
    assert.ok(html.includes(aviso));
  });
  test(`${file}: conflict chips show the icon and the trip text, the word goes to aria-label`, () => {
    assert.doesNotMatch(html, new RegExp(`'⚠ '\\s*\\+\\s*"${palabra}: "`));
    assert.match(html, new RegExp(`setAttribute\\('aria-label',"${palabra}: "\\+x\\.txt\\)`));
  });
}
