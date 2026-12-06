'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

// Track nesting in the static markup, excluding script/style and HTML void elements.
function elements(file) {
  const html = fs.readFileSync(file, 'utf8').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const root = { children: [] }, stack = [root], voids = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);
  for (const match of html.matchAll(/<\/?([a-z][\w-]*)\b([^>]*)>/gi)) {
    const tag = match[1].toLowerCase();
    if (match[0][1] === '/') { if (stack.length > 1) stack.pop(); continue; }
    const node = { tag, attrs: match[2], parent: stack.at(-1), children: [] };
    node.parent.children.push(node);
    if (!voids.has(tag) && !match[2].endsWith('/')) stack.push(node);
  }
  const all = [];
  function visit(node) { for (const child of node.children) { all.push(child); visit(child); } }
  visit(root);
  return all;
}
const hasClass = (node, name) => new RegExp(`class="[^"]*\\b${name}\\b`).test(node.attrs);
const ancestor = (node, predicate) => { for (let p = node.parent; p; p = p.parent) if (predicate(p)) return p; return null; };

for (const locale of ['qr', 'qr-en']) test(`${locale}: details are a full-width definition list after the layout`, () => {
  const nodes = elements(`demos/${locale}/index.html`);
  const details = nodes.find(n => /id="t-det"/.test(n.attrs));
  const layout = nodes.find(n => hasClass(n, 'layout'));
  assert.equal(details.tag, 'dl');
  assert.equal(ancestor(details, n => hasClass(n, 'side')), null);
  const panel = ancestor(details, n => hasClass(n, 'panel'));
  assert.equal(panel.parent, layout.parent);
  assert.equal(layout.parent.children.indexOf(panel), layout.parent.children.indexOf(layout) + 1);
});

for (const locale of ['revision', 'inspection']) test(`${locale}: history is inside the side column`, () => {
  const nodes = elements(`demos/${locale}/index.html`);
  const history = nodes.find(n => /id="historial"/.test(n.attrs));
  const section = ancestor(history, n => n.tag === 'section');
  assert.ok(section && ancestor(section, n => hasClass(n, 'side')));
});
