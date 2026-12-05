'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

for (const locale of ['qr', 'qr-en']) {
  test(`${locale}: damaged codewords respect the correction budget`, () => {
    const html = fs.readFileSync(`demos/${locale}/index.html`, 'utf8');
    const script = html.match(/<script data-logica-qr>([\s\S]*?)<\/script>/);
    assert.ok(script, 'extractable QR logic');
    const context = vm.createContext({});
    vm.runInContext(script[1], context);
    const symbol = context.QRLogic.make('HELLO WORLD', 'H');
    const modules = [];
    const seen = new Set();
    for (let y = 0; y < symbol.size; y++) for (let x = 0; x < symbol.size; x++) {
      const cw = symbol.own[y][x];
      if (cw >= 0 && symbol.enc.owner[cw] === 0 && !seen.has(cw)) {
        seen.add(cw); modules.push([y, x]);
      }
    }
    const budget = Math.floor(symbol.enc.ec / 2);
    assert.equal(context.QRLogic.verdict(symbol, modules.slice(0, budget)).scans, true);
    assert.equal(context.QRLogic.verdict(symbol, modules.slice(0, budget + 1)).scans, false);
  });
  test(`${locale}: scratch function patterns have separate finder and duplicated format rules`, () => {
    const html = fs.readFileSync(`demos/${locale}/index.html`, 'utf8');
    const script = html.match(/<script data-logica-qr>([\s\S]*?)<\/script>/);
    assert.ok(script);
    const context = vm.createContext({});
    vm.runInContext(script[1], context);
    const r = context.QRLogic.make('HELLO WORLD', 'H');
    const n = r.size;
    const first = [[8, 0], [8, 1], [8, 2], [8, 3]];
    const second = [[n-1, 8], [n-2, 8], [n-3, 8], [n-4, 8]];
    assert.equal(context.QRLogic.verdict(r, [[6, 10]], []).scans, true, 'timing module');
    assert.equal(context.QRLogic.verdict(r, first, []).scans, true, 'one format copy');
    assert.equal(context.QRLogic.verdict(r, first.concat(second.slice(0, 3)), []).scans, true, 'three damaged bits remain correctable');
    assert.equal(context.QRLogic.verdict(r, first.concat(second), []).scans, false, 'both format copies over BCH budget');
    assert.equal(context.QRLogic.verdict(r, [[3, 3]], []).scans, false, 'finder centre');
    assert.equal(context.QRLogic.verdict(r, [[3, 7]], []).scans, false, 'finder separator');
    assert.equal(context.QRLogic.verdict(r, [[n-3, 7]], []).scans, false, 'bottom finder separator');
    assert.equal(context.QRLogic.verdict(r, [], [[6, 10]]).scans, false, 'legacy logo rule');
  });
  test(`${locale}: legacy logo module accounting stays unchanged`, () => {
    const html = fs.readFileSync(`demos/${locale}/index.html`, 'utf8');
    const script = html.match(/<script data-logica-qr>([\s\S]*?)<\/script>/);
    assert.ok(script, 'extractable QR logic');
    const context = vm.createContext({});
    vm.runInContext(script[1], context);
    for (const level of ['L', 'M', 'Q', 'H']) for (const size of [0, 6, 10]) {
      const symbol = context.QRLogic.make('A representative fleet identifier 12345', level);
      const start = Math.floor((symbol.size - size) / 2), damaged = [];
      for (let y = start; y < start + size; y++) for (let x = start; x < start + size; x++) {
        if (symbol.matrix[y][x]) damaged.push([y, x]);
      }
      const touched = new Set(), blocks = Array(symbol.enc.nb).fill(0);
      let functionDamage = 0;
      for (const [y, x] of damaged) {
        if (symbol.res[y][x]) functionDamage++;
        else if (symbol.own[y][x] >= 0) touched.add(symbol.own[y][x]);
      }
      for (const cw of touched) blocks[symbol.enc.owner[cw]]++;
      const budget = Math.floor(symbol.enc.ec / 2);
      const result = context.QRLogic.verdict(symbol, damaged);
      assert.deepEqual(Array.from(result.blocks), blocks);
      assert.equal(result.scans, functionDamage === 0 && Math.max(...blocks) <= budget);
    }
  });
  test(`${locale}: SVG and construction stages`, () => {
    const html = fs.readFileSync(`demos/${locale}/index.html`, 'utf8');
    const script = html.match(/<script data-logica-qr>([\s\S]*?)<\/script>/);
    assert.ok(script, 'extractable QR logic');
    const context = vm.createContext({});
    vm.runInContext(script[1], context);
    const symbol = context.QRLogic.make('HELLO WORLD', 'H');
    const svg = context.QRLogic.svg(symbol, 0, 10);
    assert.match(svg, new RegExp(`viewBox="0 0 ${symbol.size + 8} ${symbol.size + 8}"`));
    assert.equal((svg.match(/<path\b/g) || []).length, 1);
    assert.match(svg, /shape-rendering="crispEdges"/);
    const stages = context.QRLogic.stages(symbol);
    assert.equal(stages.length, 5);
    assert.ok(stages.every(stage => stage.length === symbol.size && stage.every(row => row.length === symbol.size)));
    const count = stage => stage.flat().filter(Boolean).length;
    assert.ok(count(stages[2]) > count(stages[1]));
    assert.ok(count(stages[3]) > count(stages[2]));
    assert.deepEqual(JSON.parse(JSON.stringify(stages[4])), JSON.parse(JSON.stringify(symbol.matrix)));
  });
  test(`${locale}: controls and live descriptions`, () => {
    const html = fs.readFileSync(`demos/${locale}/index.html`, 'utf8');
    for (const id of ['scratch', 'scratch-clear', 'scratch-random', 'step-start', 'step-prev', 'step-next', 'step-exit', 'download-png', 'download-svg']) {
      assert.ok(new RegExp(`<button[^>]*id="${id}"`).test(html), `missing button ${id}`);
    }
    assert.match(html, /id="step-description"[^>]*aria-live="polite"/);
    assert.match(html, /id="block-budget"[^>]*aria-live="polite"/);
  });
}
