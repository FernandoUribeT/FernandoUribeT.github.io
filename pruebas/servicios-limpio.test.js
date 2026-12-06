'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// S12: after the restyle (c9be976) these files are dead: the old dot-canvas driver and a page generator that reads
// temporary files that no longer exist. They must not come back and no page may reference them.
test('servicios: the dead dot-canvas driver and the stale page generator are gone', () => {
  for (const f of ['servicios/_fondo-vivo.js', 'servicios/_generador.py']) {
    assert.equal(fs.existsSync(path.join(__dirname, '..', f)), false, f);
  }
});
