'use strict';
// Run with `node pruebas/precio-split-flap.browser.cjs` while the site is served on :8080.
// Uses an isolated agent-browser session. Never starts music, follows WhatsApp, or changes stored user preferences.
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const screenshots = fs.mkdtempSync(path.join(os.tmpdir(), 'price-flap-'));
let session = 'portfolio-price-flap-check';
function browser(...args) {
  return execFileSync('agent-browser', ['--session', session, ...args], { encoding: 'utf8', timeout: 20000 }).trim();
}
function evaluate(source) {
  const value = JSON.parse(browser('eval', source));
  return typeof value === 'string' ? JSON.parse(value) : value;
}
function open(locale) {
  browser('open', 'http://localhost:8080/' + (locale === 'en' ? 'en/' : ''));
  browser('wait', '--fn', 'document.querySelector("[data-price-flap]")?.dataset.flapState !== undefined');
}
const measure = `JSON.stringify((()=>{
  const row=document.querySelector('[data-price-flap]'),card=row.closest('.price');
  const cells=[...row.querySelectorAll('.price-flap-cell')];
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  return {state:row.dataset.flapState,heading:card.querySelector('h3').textContent,
    value:cells.map(c=>c.dataset.value).join(''),
    bottom:cells.map(c=>c.querySelector('.price-flap-base .price-flap-glyph').textContent).join(''),
    hidden:row.closest('[aria-hidden="true"]')!==null,
    animations:row.getAnimations({subtree:true}).length,
    keys:row.getAnimations({subtree:true}).flatMap(a=>a.effect.getKeyframes().flatMap(k=>Object.keys(k))).filter(k=>!['offset','computedOffset','easing','composite','transform'].includes(k)),
    overflow:document.documentElement.scrollWidth>innerWidth,
    cellsFit:cells.every(c=>{ctx.font=getComputedStyle(c).font;return ctx.measureText(c.dataset.value).width<=c.getBoundingClientRect().width}),
    services:card.querySelector('a.primary').getAttribute('href'),
    whatsapp:card.querySelector('a.wa').getAttribute('href'),
    whatsappSafe:card.querySelector('a.wa').rel==='noopener',
    eyebrow:card.querySelector('.eyebrow').textContent,
    backgrounds:[getComputedStyle(row).color,getComputedStyle(row.querySelector('.price-flap-half')).backgroundColor]};
})())`;
function assertPrice(locale) {
  const result = evaluate(measure);
  assert.equal(result.value, '$8,000');
  assert.equal(result.heading, (locale === 'en' ? 'From' : 'Desde') + ' $8,000 MXN');
  assert.equal(result.hidden, true);
  assert.equal(result.services, '/servicios/');
  assert.ok(result.whatsapp.startsWith('https://wa.me/525659304558?text='));
  assert.equal(result.whatsappSafe, true);
  assert.ok(result.eyebrow.includes('50/50'));
  assert.equal(result.overflow, false, JSON.stringify(result));
  assert.equal(result.cellsFit, true, JSON.stringify(result));
  assert.deepEqual(result.keys, []);
  return result;
}
function reveal() {
  browser('eval', 'document.querySelector("[data-price-flap]").scrollIntoView({block:"center",behavior:"instant"})');
}
// The board cycles every few seconds, so a resting moment is checked atomically: state, glyphs and animations
// are read in the same evaluation (separate commands could straddle the start of the next cycle).
const RESTING = '(()=>{const r=document.querySelector("[data-price-flap]");return r.dataset.flapState==="final"&&r.getAnimations({subtree:true}).length===0&&[...r.querySelectorAll(".price-flap-base .price-flap-glyph")].map(g=>g.textContent).join("")==="$8,000"})()';
function settled(locale) {
  browser('wait', '--fn', RESTING);
  return assertPrice(locale);
}
try {
  browser('set', 'viewport', '1440', '1000');
  browser('set', 'media', 'dark');
  for (const locale of ['es', 'en']) {
    open(locale);
    assert.equal(assertPrice(locale).state, 'waiting', 'price waits below the fold');
    reveal();
    browser('wait', '--fn', 'document.querySelector("[data-price-flap]").dataset.flapState === "playing"');
    // Cells start staggered (0-400 ms, like the effects lab), so wait for the first tilt instead of sampling at once.
    browser('wait', '--fn', 'document.querySelector("[data-price-flap]").getAnimations({subtree:true}).length > 0');
    assertPrice(locale);
    // Like an airport board: cells shuffle through other characters before landing on the price.
    browser('wait', '--fn', '[...document.querySelectorAll(".price-flap-cell")].some(c=>c.dataset.shown&&c.dataset.shown!==c.dataset.value)');
    settled(locale);
    browser('screenshot', path.join(screenshots, locale + '-dark.png'));
    // While visible, it shuffles again every few seconds and always lands on $8,000.
    browser('wait', '--fn', 'document.querySelector("[data-price-flap]").dataset.flapState === "playing"');
    settled(locale);
    // Off-screen it stays still: no timers keep animating what nobody sees.
    browser('eval', 'scrollTo({top:0,behavior:"instant"})');
    browser('wait', '11000');
    const away = assertPrice(locale);
    assert.equal(away.state, 'final', 'off-screen price must not shuffle');
    assert.equal(away.animations, 0);
    console.log('PASS ' + locale + ': silent periodic shuffle while visible, still off-screen, exact price and original CTAs.');

    for (const width of [390, 320]) {
      browser('set', 'viewport', String(width), '844');
      open(locale); reveal(); settled(locale);
      browser('screenshot', path.join(screenshots, locale + '-' + width + '.png'));
    }
    console.log('PASS ' + locale + ': 390px and 320px price glyphs fit without horizontal overflow.');
  }

  browser('set', 'viewport', '1440', '1000');
  open('es');
  browser('click', '#a11yBtn');
  browser('click', '[data-cls="a11y-claro"]');
  reveal(); settled('es');
  browser('press', 'Escape');
  browser('screenshot', path.join(screenshots, 'es-light.png'));

  // Turn off light mode, then stop the next reveal mid-flight through the real Quieto control.
  browser('click', '#a11yBtn');
  browser('click', '[data-cls="a11y-claro"]');
  open('es'); browser('click', '#a11yBtn'); reveal();
  browser('wait', '--fn', 'document.querySelector("[data-price-flap]").dataset.flapState === "playing"');
  browser('click', '[data-cls="a11y-quieto"]');
  settled('es');
  browser('press', 'Escape');
  browser('screenshot', path.join(screenshots, 'es-quiet.png'));
  browser('click', '#a11yBtn');
  browser('click', '[data-cls="a11y-quieto"]');
  assert.equal(assertPrice('es').state, 'final', 'leaving Quieto must not replay the effect');
  browser('click', '[data-cls="a11y-contraste"]');
  open('en'); reveal(); settled('en');
  browser('screenshot', path.join(screenshots, 'en-contrast.png'));
  console.log('PASS live Quieto cancellation, no replay on re-enable, light and contrast modes.');

  browser('click', '#a11yBtn'); browser('click', '#a11yReset');
  browser('set', 'media', 'dark', 'reduced-motion');
  for (const locale of ['es', 'en']) {
    open(locale); reveal(); settled(locale);
    browser('screenshot', path.join(screenshots, locale + '-reduced.png'));
  }
  console.log('PASS actual prefers-reduced-motion emulation in ES and EN.');

  browser('set', 'viewport', '320', '844');
  open('es'); browser('click', '#a11yBtn');
  browser('click', '[data-txt="2"]'); browser('click', '[data-cls="a11y-fuente"]');
  browser('press', 'Escape'); reveal(); settled('es');
  browser('screenshot', path.join(screenshots, 'es-320-readable.png'));
  console.log('PASS readable font and largest site text setting at 320px.');

  // Register the failure before the first navigation in a fresh browser context.
  // The warmed session may reuse the loaded script instead of issuing an interceptable request.
  browser('close');
  session = 'portfolio-price-flap-fallback-check';
  browser('network', 'route', '**/js/precio-split-flap.js', '--abort');
  browser('open', 'http://localhost:8080/?price-fallback-check=1');
  browser('wait', '--fn', 'document.readyState === "complete"');
  const fallback=evaluate('JSON.stringify({price:document.querySelector("[data-price-flap]").textContent,state:document.querySelector("[data-price-flap]").dataset.flapState,display:getComputedStyle(document.querySelector("[data-price-flap]")).display,heading:document.querySelector(".price h3").textContent})');
  assert.equal(fallback.price, '$8,000'); assert.equal(fallback.state, undefined);
  assert.equal(fallback.display, 'block'); assert.equal(fallback.heading, 'Desde $8,000 MXN');
  console.log('PASS progressive enhancement: complete static price when the animation script cannot load.');
  console.log('Screenshots: ' + screenshots);
  console.log('ALL LIVE PRICE CHECKS PASSED');
} finally {
  browser('close');
}
