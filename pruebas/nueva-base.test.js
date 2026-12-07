'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const html = readFileSync('index.html', 'utf8');
const file = p => existsSync(p) ? readFileSync(p, 'utf8') : '';
const css = file('css/sitio.css'), js = file('js/sitio.js');

test('la portada enlaza CSS compartido y JS compartido diferido', () => {
  assert.ok(/<link\b[^>]*href=["']\/?css\/sitio\.css["']/i.test(html));
  assert.ok(/<script\b(?=[^>]*\bsrc=["']\/?js\/sitio\.js["'])(?=[^>]*\bdefer\b)[^>]*>/i.test(html));
  assert.ok(css && js);
});
test('S19: orbes pulidos — manchas desenfocadas, paleta azul/violeta, deriva lenta y grano contra bandas', () => {
  // L21 supersedes the hard radial ellipses of S1; the 56px lab grid stays.
  assert.match(css, /56px/);
  for (const size of ['600px 400px', '500px 360px', '700px 500px']) assert.ok(!css.includes(size), size);
  for (const page of [html, en]) assert.match(page, /<body>\s*<div class="atmos" aria-hidden="true"><i><\/i><i><\/i><i><\/i><\/div>/);
  assert.match(css, /\.atmos\{position:fixed;inset:0;z-index:-3;overflow:hidden;pointer-events:none\}/);
  assert.match(css, /\.atmos i\{[^}]*border-radius:50%[^}]*filter:blur\(\d{2,3}px\)[^}]*animation:deriva/);
  // drift moves only transforms (GPU), never layout or colour
  const drift = css.match(/@keyframes deriva\{[^@]*?\}\}/)?.[0] || '';
  assert.match(drift, /transform:translate3d/); assert.doesNotMatch(drift, /(left|top|width|height|background|opacity):/);
  // grain dithers the gradients
  assert.match(css, /\.atmos:after\{[^}]*feTurbulence[^}]*fractalNoise/);
  // narrow palette: only the brand blue / violet / cyan
  const blobs = [...css.matchAll(/\.atmos i:nth-child\(\d\)\{[^}]*\}/g)].map(m => m[0]).join('');
  assert.match(blobs, /#4d9fff/); assert.match(blobs, /#b78cff/);
  // off-switches
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.atmos i\{animation:none\}\}html\.a11y-quieto \.atmos i\{animation:none\}/);
  assert.match(css, /html\.a11y-contraste \.atmos\{display:none\}/);
  assert.match(css, /html\.a11y-claro \.atmos\{opacity:/);
});
test('el selector líquido ofrece dos rutas con estados accesibles', () => {
  assert.match(html, /role="group"[^>]*aria-label=/);
  assert.match(html, /aria-pressed="true"[^>]*data-route=/);
  assert.match(html, /aria-pressed="false"[^>]*data-route=/);
  assert.match(html, /id="contratar"/); assert.match(html, /id="negocio"[^>]*hidden/);
});
test('L31: la bitácora es un log en vivo (tail -f) que se pausa fuera de pantalla y respeta movimiento reducido', () => {
  const block = js.match(/\/\* Live log:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.ok(block, 'live log block');
  // lines keep cycling: the oldest leaves at the top, a copy enters at the bottom with the clock moved forward
  assert.match(block, /cloneNode\(true\)/); assert.match(block, /classList\.add\('sale'\)/); assert.match(block, /classList\.add\([^)]*'entra'\)/);
  // L32: the new line is typed key by key, and the log height is locked so the card never grows mid-swap
  assert.match(block, /escribe\(/); assert.match(block, /log\.style\.height=/);
  // L33: from the start, the six real lines are typed one by one when the log first comes on screen
  assert.match(block, /async function inicio\(/); assert.match(block, /classList\.add\([^)]*'espera'\)/);
  assert.match(css, /\.log-line\.espera\{visibility:hidden\}/);
  assert.match(block, /padStart\(2,'0'\)/);
  // pauses when hidden or off screen, stops for quieto / reduced motion
  assert.match(block, /document\.hidden/); assert.match(block, /getBoundingClientRect/); assert.match(block, /quiet\(\)/);
  assert.match(css, /\.log-line\.entra\{animation:entra/); assert.match(css, /\.log-line\.sale\{/);
  assert.match(css, /\.log-line\.danger\.alerta span\{animation:alerta/); assert.match(css, /\.log-line \.tecla:after\{/);
  assert.match(css, /\.terminal\.vivo \.term-head:after\{/);
  assert.match(css, /html\.a11y-quieto \.log-line\.entra/);
  // the six real lines stay in the HTML for no-JS and screen readers
  for (const page of [html, en]) assert.equal((page.match(/class="log-line/g) || []).length, 6);
});
test('la bitácora se identifica como ilustrativa y muestra las cuatro cifras', () => {
  assert.match(html, /bitácora ilustrativa/i);
  for (const n of ['169', '45', '71', '11', '9.46']) assert.ok(html.includes(n), n);
});
test('los once proyectos y sus vínculos originales permanecen', () => {
  for (const href of ['/demos/calendario/', '/demos/expedientes/', '/demos/revision/', '/demos/qr/', 'https://github.com/FernandoUribeT/fleet-maintenance', 'https://github.com/FernandoUribeT/dof-scraper', 'https://github.com/FernandoUribeT/dof-watch', 'https://github.com/FernandoUribeT/simulador-ensamblaje-unity', 'https://github.com/FernandoUribeT/appsalon-mvc-php']) assert.ok(html.includes(`href="${href}"`), href);
  assert.match(html, /ODS 9 e Innovación/); assert.match(html, /Pulsera de monitoreo cardiaco/);
});
test('se conservan las siete experiencias de Velor', () => {
  for (const title of ['Velor Innovation', 'Calendario y asignación de viajes', 'Portal de proveedores y expedientes digitales', 'Autorrellenado desde la Constancia de Situación Fiscal', 'Revisión vehicular', 'Facturación electrónica', 'Rendimiento', 'Un bug que enseña más que una función']) assert.ok(html.includes(title), title);
});
test('panel de accesibilidad mantiene controles y preferencias', () => {
  for (const cls of ['a11y-contraste','a11y-claro','a11y-fuente','a11y-links','a11y-quieto']) assert.ok(html.includes(`data-cls="${cls}"`), cls);
  for (const size of [0,1,2]) assert.ok(html.includes(`data-txt="${size}"`));
  assert.match(html, /id="a11yReset"/); assert.match(js, /a11y-prefs/);
});
test('efectos tienen protecciones para movimiento reducido, quieto y contraste', () => {
  assert.match(css, /prefers-reduced-motion/); assert.match(css, /a11y-quieto/); assert.match(css, /a11y-contraste/);
  assert.match(css, /fog/i); assert.match(css, /clip-path/); assert.match(js, /Math\.exp/); assert.match(js, /Math\.log/); assert.match(css, /pointer\s*:\s*fine/);
});
test('tres capítulos conservan problema, solución, prueba y enlaces de demo', () => {
  const section = html.match(/<section\b[^>]*id="casos"[\s\S]*?<\/section>/)?.[0] || '';
  const chapters = [...section.matchAll(/<article\b[^>]*class="[^"]*\bchapter\b[^"]*"[\s\S]*?<\/article>/g)];
  assert.equal(chapters.length, 3);
  for (const [i, slug] of ['calendario', 'expedientes', 'revision'].entries()) {
    for (const label of ['Problema', 'Qué hice', 'Prueba']) assert.ok(chapters[i][0].includes(label), `${slug}: ${label}`);
    assert.ok(chapters[i][0].includes(`href="/demos/${slug}/"`));
  }
  assert.match(section, /class="rail"/);
  for (const id of ['casos', 'proyectos', 'experiencia']) assert.match(html, new RegExp(`<section(?=[^>]*id="${id}")(?=[^>]*class="[^"]*\\brevela\\b)[^>]*>`));
});
test('la portada usa solo estilos y scripts externos', () => {
  assert.doesNotMatch(html, /<style\b/i);
  assert.doesNotMatch(html, /<script\b(?![^>]*\bsrc=)[^>]*>/i);
});
test('los modos accesibles definen sus estilos en la hoja compartida', () => {
  for (const mode of ['claro','contraste','quieto','fuente']) assert.match(css, new RegExp(`html\\.a11y-${mode}\\b`));
});
test('servicios conserva precio, pago por etapas y WhatsApp', () => {
  const section = html.match(/<section\b[^>]*id="servicios"[\s\S]*?<\/section>/)?.[0] || '';
  assert.match(section, /\$8,000 MXN/); assert.match(section, /50\/50/);
  assert.match(section, /https:\/\/wa\.me\/525659304558/);
});
test('head SEO y fuente local', () => {
  for (const value of ['https://fernandouribet.github.io/', 'https://fernandouribet.github.io/en/', 'canonical', 'hreflang="es"', 'hreflang="en"', 'hreflang="x-default"', 'og:title', 'og:description', 'og:image', 'twitter:card', 'theme-color', '/fuentes/space-grotesk.woff2', 'preload']) assert.ok(html.includes(value), value);
  assert.doesNotMatch(html, /https:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com)/);
});

// --- T2 / S8: the English page is the same base, in English -----------------
const en = readFileSync('en/index.html', 'utf8');
const ids = (s) => [...s.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
const classes = (s) => [...s.matchAll(/\bclass="([^"]+)"/g)].map((m) => m[1]).join('|');

test('ES y EN comparten estructura: mismas secciones, mismas clases y mismos recursos', () => {
  assert.deepEqual(ids(en), ids(html));
  assert.equal(classes(en), classes(html));
  for (const page of [html, en]) {
    assert.match(page, /<script src="\/js\/demo-handoff\.js"><\/script>/);
    assert.match(page, /<link rel="stylesheet" href="\/css\/sitio\.css">/);
    assert.match(page, /<script src="\/js\/sitio\.js" defer><\/script>/);
  }
  assert.doesNotMatch(en, /<style\b/i);
  assert.doesNotMatch(en, /<script\b(?![^>]*\bsrc=)[^>]*>/i);
});

test('EN declara su idioma, su URL y el enlace de vuelta al español', () => {
  assert.match(en, /<html lang="en">/);
  assert.match(en, /<link rel="canonical" href="https:\/\/fernandouribet\.github\.io\/en\/">/);
  assert.match(en, /<meta property="og:url" content="https:\/\/fernandouribet\.github\.io\/en\/">/);
  assert.match(en, /<a class="lang" href="\/" lang="es">ES<\/a>/);
  assert.match(html, /<a class="lang" href="\/en\/" lang="en">EN<\/a>/);
});

test('EN conserva sus cifras y rutas propias (GPA 3.78, demos en inglés, WhatsApp en inglés)', () => {
  assert.match(en, /data-count="3\.78">3\.78</);
  assert.match(en, /GPA 3\.78\/4\.0/);
  assert.doesNotMatch(en, /9\.46/);
  for (const href of ['/demos/calendar/', '/demos/records/', '/demos/inspection/', '/demos/qr-en/', 'https://github.com/FernandoUribeT/fleet-maintenance', 'https://github.com/FernandoUribeT/dof-scraper', 'https://github.com/FernandoUribeT/dof-watch', 'https://github.com/FernandoUribeT/simulador-ensamblaje-unity', 'https://github.com/FernandoUribeT/appsalon-mvc-php']) assert.ok(en.includes(`href="${href}"`), href);
  assert.doesNotMatch(en, /href="\/demos\/(calendario|expedientes|revision|qr)\/"/);
  assert.match(en, /wa\.me\/525659304558\?text=Hi%20Fernando/);
  assert.doesNotMatch(en, /text=Hola%20Fernando/);
});

test('EN no deja texto visible en español', () => {
  const visible = en.replace(/<head>[\s\S]*?<\/head>/, '').replace(/<[^>]+>/g, ' ');
  const allowed = /Universidad de Colima|Carta Porte|Diario Oficial|Manzanillo|Colima|Velor|Naranjo|Uribe|e\.firma/g;
  const rest = visible.replace(allowed, '');
  for (const word of ['Correo', 'Formación', 'Servicios', 'Experiencia', 'Proyectos', 'Validación', 'Optimización', 'AUTOR ÚNICO', ' DE 71', 'Quiero contratarte', 'Tengo un negocio', 'Bitácora', 'Prueba', 'Problema']) {
    assert.ok(!rest.includes(word), word);
  }
});

// --- behavior carried over from the retired home-design suites --------------
test('cada enlace a wa.me lleva el símbolo de WhatsApp y existe el botón flotante', () => {
  for (const page of [html, en]) {
    const links = [...page.matchAll(/<a\b[^>]*href="https:\/\/wa\.me\/[^"]*"[^>]*>([\s\S]*?)<\/a>/g)];
    assert.ok(links.length >= 3);
    for (const [, inner] of links) assert.match(inner, /<svg\b/, 'WhatsApp link without its symbol');
    assert.match(page, /<a class="wa-fab"[^>]*aria-label="[^"]+"/);
  }
});

test('ambas páginas conservan los dos CV, copiar correo, GitHub y LinkedIn', () => {
  for (const page of [html, en]) {
    for (const href of ['/Fernando_Uribe_CV_ES.pdf', '/Fernando_Uribe_CV.pdf', 'https://github.com/FernandoUribeT', 'https://www.linkedin.com/in/fernandouribetrujillo/', 'mailto:uribetrujillof7@gmail.com', '/servicios/', '/aviso-privacidad/']) assert.ok(page.includes(`href="${href}"`), href);
    assert.match(page, /id="copyBtn" data-mail="uribetrujillof7@gmail.com"/);
    assert.match(page, /<div class="toast" id="toast" role="status">/);
  }
  assert.match(js, /navigator\.clipboard\.writeText/);
  assert.match(js, /location\.href='mailto:'\+m/);
});

test('las capturas siguen el tema activo', () => {
  assert.match(js, /img\[data-base\]/);
  assert.match(js, /'-contraste':R\.classList\.contains\('a11y-claro'\)\?'-claro':''/);
  assert.match(js, /im\.src=im\.dataset\.base\+t\+'\.webp'/);
});

test('S14: las demos son un carrusel accesible dentro del hero', () => {
  const demos = {
    [html]: ['/demos/calendario/', '/demos/expedientes/', '/demos/revision/', '/demos/qr/'],
    [en]: ['/demos/calendar/', '/demos/records/', '/demos/inspection/', '/demos/qr-en/'],
  };
  for (const page of [html, en]) {
    const hero = page.match(/<header class="hero">[\s\S]*?<\/header>/)?.[0] || '';
    assert.match(hero, /class="carrusel"/);
    assert.doesNotMatch(page, /demo-grid|demo-card|card demos/);
    const slides = [...hero.matchAll(/<article class="slide"[^>]*>[\s\S]*?<img [^>]*data-base="\/img\/[a-z]+"[\s\S]*?<h3>[^<]+<\/h3><p>[^<]+<\/p>[\s\S]*?<a href="([^"]+)">/g)].map(m => m[1]);
    assert.deepEqual(slides, demos[page]);
    assert.equal((hero.match(/class="dot"/g) || []).length, 4);
    assert.match(hero, /aria-current="true"/);
    assert.match(hero, /aria-label=/);
  }
  assert.match(css, /\.carrusel[^}]*max-width:900px/);
  // L15: text 35% / carousel 65%
  assert.match(css, /\.scene \.hero\{display:grid;grid-template-columns:minmax\(0,35fr\) minmax\(0,65fr\)/);
  assert.match(css, /\.carrusel \.shot video\{[^}]*object-fit:contain/);
  const carousel = js.match(/\/\* Demo carousel:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  for (const rule of ['prefers-reduced-motion', 'a11y-quieto', 'visibilitychange', 'ArrowLeft', 'ArrowRight']) assert.ok(carousel.includes(rule), rule);
  assert.match(carousel, /aria-current/);
});

test('el acento es el degradado cian→violeta (L4) y los modos claro/contraste lo sustituyen', () => {
  assert.match(css, /--accent-grad:linear-gradient\(110deg,#2ed3dd,#b78cff\)/);
  assert.match(css, /\.btn\.primary\{background:var\(--accent-grad\)/);
  assert.match(css, /html\.a11y-claro\{[^}]*--accent-grad:linear-gradient\(110deg,#0a7d86,#6d3fc4\)/);
  assert.match(css, /html\.a11y-contraste\{[^}]*--accent-grad:#ffe600/);
  assert.doesNotMatch(css, /#f0b429/i);
});


test('S11: los números de capítulo se llenan con el degradado según el avance del scroll', () => {
  // L9: each number fills from its own outline colour into a harmonious partner
  assert.match(css, /\.chapter\{[^}]*--tono:#4d9fff;--tono2:#b78cff\}/);
  assert.match(css, /\.chapter\.c2\{--tono:#3ba55d;--tono2:#2ed3dd\}/);
  assert.match(css, /\.chapter\.c3\{--tono:#ff6f5e;--tono2:#ffb057\}/);
  assert.match(css, /\.chapter-number\{[^}]*background-image:linear-gradient\(to top,var\(--tono\),var\(--tono2\)\)[^}]*background-size:100% calc\(\.13em \+ var\(--p,0\)\*\(100% - \.13em\)\)[^}]*background-position:bottom[^}]*-webkit-background-clip:text[^}]*background-clip:text/);
  const fill = js.match(/\/\* Chapter numbers fill:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(fill, /\.chapter-number/);
  assert.match(fill, /setProperty\('--p'/);
  assert.match(fill, /requestAnimationFrame/);
  assert.match(fill, /passive:true/);
  // quieto / reduced motion: no scroll-linked fill, numbers stay as outline
  assert.match(fill, /a11y-quieto/); assert.match(fill, /prefers-reduced-motion: reduce/);
  assert.match(fill, /removeProperty\('--p'\)/);
  for (const page of [html, en]) assert.equal((page.match(/class="chapter-number"/g) || []).length, 3);
});

test('S12: las secciones se revelan aunque la recarga caiga a mitad de una sección', () => {
  // IntersectionObserver applies the target's own clip-path (inset(0 50%) = zero width), so a section
  // that fills the viewport after a reload was never revealed. Reveal by geometry instead.
  const block = js.match(/\/\* Section reveal:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(block, /querySelectorAll\('\.revela'\)/);
  assert.match(block, /getBoundingClientRect\(\)/);
  assert.match(block, /classList\.add\('visible'\)/);
  for (const ev of ['scroll', 'resize', 'load', 'pageshow']) assert.match(block, new RegExp(`addEventListener\\('${ev}'`));
  assert.doesNotMatch(js, /reveals\.forEach\(el=>revealer\.observe\(el\)\)/);
});

test('S13: el índice cambia cuando el número siguiente llega a su sitio y el relleno termina justo ahí', () => {
  // L12: the rail switched while the previous number was still pinned and full. One shared line: the sticky
  // slot of the numbers (their CSS top + a quarter of their height); the fill reaches 100% exactly at that switch.
  // L49: the shared line (lineaCapitulo) is gone; rail and fill are independent.
  const rail = js.match(/\/\* Chapter rail:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(rail, /setAttribute\('aria-current','true'\)/);
  assert.match(rail, /removeAttribute\('aria-current'\)/);
  const fill = js.match(/\/\* Chapter numbers fill:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  // L44 supersedes the fill end: it now reaches 100% when the sticky number tops out (see L44), before the switch.
  assert.match(fill, /avanceCapitulo\(n\)/);
  assert.doesNotMatch(js, /rootMargin:'-15% 0px -55% 0px'/);
});

test('S15: el capítulo marcado en el índice toma el color de su capítulo', () => {
  assert.match(css, /\.rail a:nth-child\(1\)\{--tono:var\(--azul\)\}\.rail a:nth-child\(2\)\{--tono:var\(--verde\)\}\.rail a:nth-child\(3\)\{--tono:var\(--rojo\)\}/);
  assert.match(css, /\.rail a\[aria-current\]\{color:var\(--tono\)/);
  assert.match(css, /html\.a11y-contraste \.rail a\[aria-current\]\{color:var\(--selected\)\}/);
  // dark theme vars equal the chapter outline colours, so link and number match
  for (const [v, hex] of [['azul', '#4d9fff'], ['verde', '#3ba55d'], ['rojo', '#ff6f5e']]) assert.match(css, new RegExp(`--${v}:${hex}`));
  assert.match(css, /\.chapter\{[^}]*--tono:#4d9fff/); assert.match(css, /\.chapter\.c2\{--tono:#3ba55d/); assert.match(css, /\.chapter\.c3\{--tono:#ff6f5e/);
});

test('S16: la linterna del cursor iguala a la del laboratorio (anillo intenso + halo interior)', () => {
  // lab: demo-estilos #oscuro .card::before (260px ring, .9) + .card::after (420px inner glow, .1)
  assert.match(css, /:root\{--linterna-borde:rgb\(150 165 255\/\.9\);--linterna-halo:rgb\(120 140 255\/\.1\)\}/);
  assert.match(css, /html\.a11y-claro\{--linterna-borde:[^;]+;--linterna-halo:[^}]+\}/);
  assert.match(css, /\.card\{[^}]*isolation:isolate/);
  assert.match(css, /\.card:after\{[^}]*radial-gradient\(110px circle at var\(--mx,-500px\) var\(--my,-500px\),var\(--linterna-borde\),transparent 60%\)/);
  assert.match(css, /\.card:before\{[^}]*z-index:-1[^}]*radial-gradient\(var\(--linterna-alcance\) circle at var\(--mx,-500px\) var\(--my,-500px\),var\(--linterna-halo\),transparent 45%\)/);
  // same off-switches as the ring
  assert.match(css, /@media \(pointer:coarse\),\(prefers-reduced-motion:reduce\)\{\.card:after,\.card:before\{display:none\}/);
  assert.match(css, /html\.a11y-quieto \.card:after,html\.a11y-contraste \.card:after,html\.a11y-quieto \.card:before,html\.a11y-contraste \.card:before\{display:none\}/);
});

test('S17: la linterna es una sola luz para toda la página, como en el laboratorio', () => {
  // L17: the light also reaches neighbouring cards near the cursor, not only the hovered one.
  const block = js.match(/\/\* Cursor flashlight:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(block, /document\.addEventListener\('pointermove'/);
  assert.match(block, /requestAnimationFrame/);
  assert.match(block, /\.map\(function\(c\)\{return c\.getBoundingClientRect\(\);\}\)/); // read all, then write
  assert.match(block, /setProperty\('--mx'/); assert.match(block, /setProperty\('--my'/);
  assert.match(block, /removeProperty\('--mx'\)/);
  assert.match(block, /document\.documentElement\.addEventListener\('pointerleave'/);
  // L19/L20: lamp reach back to 420px (single CSS knob); only the edge light stays at the short "30" radii
  assert.match(css, /:root\{--linterna-alcance:420px\}/);
  assert.match(block, /getPropertyValue\('--linterna-alcance'\)/);
  for (const gate of ['(pointer: fine)', 'a11y-quieto', 'a11y-contraste', 'prefers-reduced-motion: reduce']) assert.ok(block.includes(gate), gate);
  assert.doesNotMatch(js, /card\.addEventListener\('pointermove'/);
});

test('S18: destellos suaves que recorren la orilla iluminada, solo en tarjetas encendidas', () => {
  assert.match(css, /@property --ang\{syntax:'<angle>';inherits:false;initial-value:0deg\}/);
  assert.match(css, /:root\{[^}]*--linterna-destello:rgb\([^)]+\/\.[0-9]+\)/);
  assert.match(css, /html\.a11y-claro\{[^}]*--linterna-destello:/);
  // glints: rotating conic gradient centred on the cursor, layered over the ring
  assert.match(css, /\.card:after\{[^}]*background:conic-gradient\(from var\(--ang\) at var\(--mx,-500px\) var\(--my,-500px\),[^}]*var\(--linterna-destello\)[^}]*\) border-box,radial-gradient\(110px circle/);
  // only near the cursor: ring mask intersected with a radial mask
  assert.match(css, /\.card:after\{[^}]*mask:radial-gradient\(130px circle at var\(--mx,-500px\) var\(--my,-500px\),#000,transparent 70%\),linear-gradient\(#000 0 0\) padding-box,linear-gradient\(#000 0 0\);mask-composite:intersect,exclude/);
  // animation only on lit cards; off with reduced motion and quieto
  assert.match(css, /\.card\.luz:after\{animation:destellos 16s linear infinite\}@keyframes destellos\{to\{--ang:360deg\}\}/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.card\.luz:after\{animation:none\}\}html\.a11y-quieto \.card\.luz:after\{animation:none\}/);
  const block = js.match(/\/\* Cursor flashlight:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(block, /classList\.add\('luz'\)/); assert.match(block, /classList\.remove\('luz'\)/);
});

test('S20: tarjetas con relieve — filo de luz, sombra en dos capas y elevación/inclinación al pasar el cursor', () => {
  assert.match(css, /:root\{--relieve-filo:rgb\(255 255 255\/\.0\d+\);--relieve-sombra:[^}]+\}/);
  assert.match(css, /html\.a11y-claro\{--relieve-filo:[^;]+;--relieve-sombra:[^}]+\}/);
  assert.match(css, /\.card\{[^}]*background:linear-gradient\(180deg,var\(--relieve-filo\),transparent 38%\),var\(--surface\)/);
  assert.match(css, /\.card\{[^}]*box-shadow:inset 0 1px 0 var\(--relieve-filo\),var\(--relieve-sombra\)/);
  // L51: no cursor tilt; the card lifts and then floats on its own
  assert.match(css, /\.card\{[^}]*transform:translateY\(var\(--alza,0px\)\)/);
  assert.doesNotMatch(css, /rotateX\(var\(--rx/);
  assert.match(css, /\.card\.encima\{--alza:-3px/);
  assert.match(css, /\.serv:hover,\.serv:focus-visible\{--alza:-3px;/);
  assert.match(css, /html\.a11y-contraste \.card\{box-shadow:none\}/);
  const block = js.match(/\/\* Cursor flashlight:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.doesNotMatch(block, /INCLINA|--rx|--ry/);
  assert.match(block, /classList\.add\('encima'\)/); assert.match(block, /classList\.remove\('encima'\)/);
});

test('S21: ritmo entre secciones — número de contorno, línea degradada y proyecto destacado ancho', () => {
  for (const page of [html, en]) assert.equal((page.match(/class="section revela"/g) || []).length, 8); // portafolio-ia S3 added #ia
  assert.match(css, /body\{counter-reset:seccion\}\.section\{counter-increment:seccion;position:relative\}/);
  // giant outline index, hidden from assistive tech
  assert.match(css, /\.sec-num:before\{content:counter\(seccion,decimal-leading-zero\) \/ "";[^}]*-webkit-text-stroke:1px/);
  assert.match(css, /\.sec-num\{position:absolute;right:0;bottom:0;z-index:-1;[^}]*pointer-events:none\}/);
  for (const page of [html, en]) assert.equal((page.match(/<div class="section-head"><span class="sec-num" aria-hidden="true"><\/span>/g) || []).length, 8);
  // gradient divider on top of each section
  assert.match(css, /\.section:before\{content:"";position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient\(90deg,transparent,#4d9fff 30%,#b78cff 70%,transparent\)/);
  assert.match(css, /html\.a11y-contraste \.section:before\{background:var\(--line\)\}/);
  // featured project: full width, two columns on wide screens
  assert.match(css, /@media\(min-width:900px\)\{\.project-grid>\.case:first-child\{grid-column:1\/-1;display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(0,1\.3fr\)/);
  // L56: the QR identifier card opens the projects section (first, wide)
  const first = p => { const i = p.indexOf('<div class="project-grid">', p.indexOf('id="proyectos"')); return p.slice(i, p.indexOf('</article>', i)); };
  assert.match(first(html), /Identificador QR de unidades/); assert.match(first(en), /Fleet QR identifiers/);
  for (const page of [html, en]) assert.match(page, /<div class="project-grid">[\s\S]*?fleet-maintenance/);
});

test('S22: los números de sección están llenos desde el inicio y un reflejo los cruza al revelarse', () => {
  const rule = css.match(/\.sec-num:before\{content:counter[^}]*\}/)?.[0] || '';
  // filled from the start: faint brand gradient clipped to the text, plus the sweep layer parked off the number
  assert.match(rule, /background-image:linear-gradient\(100deg,transparent 40%,var\(--barrido\) 50%,transparent 60%\),linear-gradient\(135deg,var\(--num-a\),var\(--num-b\)\)/);
  assert.match(rule, /-webkit-background-clip:text;background-clip:text/);
  assert.match(rule, /background-size:250% 100%,100% 100%;background-position:var\(--barre\) 0,0 0/);
  // Chrome did not interpolate background-position on this pseudo-element; a registered property does (L22)
  assert.match(css, /@property --barre\{syntax:'<percentage>';inherits:false;initial-value:150%\}/);
  assert.match(css, /:root\{--num-a:rgb\(46 211 221\/\.\d+\);--num-b:rgb\(183 140 255\/\.\d+\);--barrido:rgb\(255 255 255\/\.\d+\)\}/);
  assert.match(css, /html\.a11y-claro\{--num-a:[^;]+;--num-b:[^;]+;--barrido:[^}]+\}/);
  // one sweep when the section is revealed
  assert.match(css, /\.section\.visible \.sec-num:before\{animation:barrido 1\.6s \.9s cubic-bezier\(\.22,\.61,\.36,1\) backwards\}@keyframes barrido\{from\{--barre:150%\}to\{--barre:-50%\}\}/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.section\.visible \.sec-num:before\{animation:none\}\.sec-num\.brilla:before\{transition:none\}\}html\.a11y-quieto \.section\.visible \.sec-num:before\{animation:none\}/);
  assert.match(css, /html\.a11y-contraste \.sec-num:before\{[^}]*background:none/);
});

test('S23: el número de sección brilla cada vez que el cursor pasa encima y se reinicia al salir', () => {
  // L23: hover shine; leaving resets instantly so the next pass shines again
  assert.match(css, /\.sec-num:before\{[^}]*transition:none/);
  assert.match(css, /\.sec-num\.brilla:before\{--barre:-50%;transition:--barre 1\.1s cubic-bezier\(\.22,\.61,\.36,1\)\}/);
  const block = js.match(/\/\* Section number shine:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(block, /querySelectorAll\('\.sec-num'\)/);
  assert.match(block, /getBoundingClientRect\(\)/); // geometry: the number sits behind the heading
  assert.match(block, /classList\.toggle\('brilla'/);
  for (const gate of ['(pointer: fine)', 'a11y-quieto', 'prefers-reduced-motion: reduce']) assert.ok(block.includes(gate), gate);
});

test('S24: efecto git diff en «Cómo trabajo» con las frases del dominio, en ES y EN', () => {
  const V = {
    [html]: [['init: primera versión', 'Valido facturas.'], ['feat: agrega expedientes', 'Valido facturas y expedientes.'], ['fix: validar antes de timbrar y archivar', 'Valido facturas antes de timbrarlas y expedientes antes de archivarlos.']],
    [en]: [['init: first version', 'I validate invoices.'], ['feat: add records', 'I validate invoices and records.'], ['fix: validate before stamping and filing', 'I validate invoices before they are stamped and records before they are filed.']],
  };
  for (const page of [html, en]) {
    const card = page.match(/<div class="card como-trabajo">[\s\S]*?<\/div>\s*<\/section>/)?.[0] || '';
    const box = card.match(/<div class="git-diff" data-versiones='([^']+)'>([\s\S]*?)<\/div>/);
    assert.ok(box, 'git-diff inside como-trabajo');
    assert.deepEqual(JSON.parse(box[1]).map(v => [v.msg, v.t]), V[page]);
    assert.match(box[2], /<p class="diff-cab" aria-hidden="true"><b class="diff-hash">[0-9a-f]{7}<\/b><span class="diff-msg">[^<]+<\/span><span class="mas"><\/span><span class="menos"><\/span><\/p>/);
    assert.match(box[2], /<p class="diff" aria-hidden="true">[^<]+<\/p>/);
    assert.match(box[2], new RegExp(`<p class="sr-only">${V[page][2][1]}</p>`)); // screen readers: final sentence only
    assert.match(box[2], /<button type="button" class="btn diff-sig">→ [^<]+<\/button>/);
  }
  assert.match(css, /\.sr-only\{position:absolute;width:1px;height:1px;[^}]*clip:rect\(0 0 0 0\)/);
  assert.match(css, /\.w\{display:inline-grid;grid-template-columns:1fr;[^}]*transition:grid-template-columns/);
  assert.match(css, /\.w\.cerrado\{grid-template-columns:0fr\}/);
  assert.match(css, /\.w\.del>span\{[^}]*text-decoration:line-through/);
  assert.match(css, /\.w\.add>span\{/);
  const block = js.match(/\/\* Git diff:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(block, /function lcs\(a,b\)/);
  assert.match(block, /JSON\.parse\(box\.dataset\.versiones\)/);
  for (const gate of ['a11y-quieto', 'prefers-reduced-motion: reduce']) assert.ok(block.includes(gate), gate);
  assert.match(block, /getBoundingClientRect\(\)/); // autoplay only while on screen
  assert.match(block, /addEventListener\('click'/);
});

test('S26: escena fijada — la captura oscura de expedientes se vuelve clara con un recorte que crece al hacer scroll', () => {
  const T = {
    [html]: { href: '/demos/expedientes/', h2: 'El mismo validador, de noche y de día.' },
    [en]: { href: '/demos/records/', h2: 'The same validator, by night and by day.' },
  };
  for (const page of [html, en]) {
    const sc = page.match(/<section class="escena" id="escena" aria-labelledby="escena-h">[\s\S]*?<\/section>\s*<section id="casos"/)?.[0] || '';
    assert.ok(sc, 'scene right before #casos');
    assert.ok(sc.includes(`<h2 id="escena-h">${T[page].h2}</h2>`));
    assert.match(sc, /<img class="oscuro" src="\/img\/expedientes\.webp" alt="[^"]+"/);
    assert.match(sc, /<img class="claro" src="\/img\/expedientes-claro\.webp" alt="[^"]+"/);
    assert.doesNotMatch(sc, /data-base/); // the theme switcher must not swap these two
    assert.equal((sc.match(/<li>/g) || []).length, 3);
    assert.ok(sc.includes(`href="${T[page].href}"`));
  }
  assert.match(css, /\.escena\{position:relative;height:260vh\}/);
  assert.match(css, /\.escena-pin\{position:sticky;top:0;height:100vh;/);
  assert.match(css, /\.escena-vista \.claro\{clip-path:circle\(calc\(var\(--e,0\)\*72%\) at 50% 50%\)\}/);
  // static fallback: no pin, both captures side by side
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.escena\{height:auto\}/);
  assert.match(css, /html\.a11y-quieto \.escena\{height:auto\}/);
  const block = js.match(/\/\* Pinned scene:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(block, /setProperty\('--e'/);
  assert.match(block, /requestAnimationFrame/);
  assert.match(block, /aria-current/);
});

test('S27: el titular entra letra por letra y los botones principales son magnéticos', () => {
  // headline stays real text in the HTML (SEO, no-JS); the split is progressive enhancement
  assert.match(html, /<h1>Del documento<br>a la <span>respuesta<\/span>\.<\/h1>/); // portafolio-ia S1: approved headline
  assert.match(en, /<h1>From document<br>to <span>answer<\/span>\.<\/h1>/);
  const split = js.match(/\/\* Split headline:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(split, /className='sr-only'/);            // screen readers keep the whole sentence
  assert.match(split, /setAttribute\('aria-hidden','true'\)/);
  assert.match(split, /setProperty\('--i'/);
  assert.match(split, /backgroundPosition/);            // gradient stays continuous across "deploy"
  for (const gate of ['a11y-quieto', 'prefers-reduced-motion: reduce']) assert.ok(split.includes(gate), gate);
  assert.match(css, /\.split i\{font-style:normal\}/); // <i> is italic by default
  assert.match(css, /\.split \.pal\{display:inline-block;overflow:hidden;[^}]*\}/);
  assert.match(css, /\.split \.l\{display:inline-block;transform:translateY\(110%\);transition:transform 1s cubic-bezier\(\.22,\.61,\.36,1\) calc\(var\(--i\)\*40ms\)\}\.split\.in \.l\{transform:none\}/);
  const mag = js.match(/\/\* Magnetic buttons:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(mag, /querySelectorAll\('\.btn\.primary'\)/);
  assert.match(mag, /var CAMPO=80, FUERZA=6;/);
  for (const gate of ['(pointer: fine)', 'a11y-quieto', 'prefers-reduced-motion: reduce']) assert.ok(mag.includes(gate), gate);
  assert.match(css, /\.btn\.primary\{[^}]*translate:var\(--mgx,0px\) var\(--mgy,0px\);transition:[^}]*translate \.35s/);
});

test('S28: parallax en dos capas en las capturas de «Casos»', () => {
  assert.match(css, /\.chapter-preview \.shot\{transform:translateY\(var\(--py,0px\)\) scale\(var\(--ps,1\)\);will-change:transform\}/);
  assert.match(css, /\.chapter-preview \.shot>img,\.chapter-preview \.shot>video\{transform:translateY\(var\(--pi,0px\)\) scale\(var\(--pz,1\)\)\}/);
  const block = js.match(/\/\* Case parallax:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(block, /querySelectorAll\('\.chapter-preview \.shot'\)/);
  for (const v of ['--py', '--ps', '--pi', '--pz']) assert.ok(block.includes(`setProperty('${v}'`), v);
  assert.match(block, /removeProperty\('--pz'\)/); // quieto / reduced motion: identity, no crop
  for (const gate of ['a11y-quieto', 'prefers-reduced-motion: reduce']) assert.ok(block.includes(gate), gate);
  assert.match(block, /requestAnimationFrame/);
});

test('S29: la tarjeta «Cómo trabajo» no se inclina en 3D', () => {
  // L27: the tilt vars are set inline by the flashlight script; an important author rule beats them
  assert.doesNotMatch(css, /\.card\.como-trabajo\{--rx/);
  for (const page of [html, en]) assert.equal((page.match(/<div class="card como-trabajo">/g) || []).length, 1);
});

test('S30: Stack es una terminal que se escribe, con la misma lista real de 6 categorías', () => {
  const ES = { Lenguajes: ['PHP', 'JavaScript', 'SQL', 'Python', 'Kotlin', 'C/C++'], Frameworks: ['Laravel', 'Eloquent', 'Blade'], Pruebas: ['PHPUnit', 'TDD', 'Pint'], Datos: ['MySQL', 'Firebase', 'XML', 'OCR'], Dominio: ['CFDI 4.0', 'Carta Porte', 'e.firma'], Herramientas: ['Git', 'REST APIs', 'n8n', 'Unity', 'Linux'] };
  const FIN = { [html]: '6 categorías · 24 entradas', [en]: '6 categories · 24 entries' };
  for (const page of [html, en]) {
    const sec = page.match(/<section id="stack"[\s\S]*?<div class="card como-trabajo">/)?.[0] || '';
    const term = sec.match(/<div class="card stack-term">([\s\S]*?)<\/div>\s*<div class="card como-trabajo">/)?.[1] || '';
    assert.match(term, /<div class="term-head"><span class="dots" aria-hidden="true">●●●<\/span>[^<]+<\/div>/);
    assert.match(term, /<p class="stack-cmd" aria-hidden="true"><span class="prompt">\$<\/span> <span class="cmd">stack --list<\/span><\/p>/);
    const rows = [...term.matchAll(/<div class="row"><dt>([^<]+)<\/dt><dd class="tags">([\s\S]*?)<\/dd><\/div>/g)].map(m => [m[1], [...m[2].matchAll(/<span class="tag">([^<]+)<\/span>/g)].map(t => t[1])]);
    assert.equal(rows.length, 6);
    assert.equal(rows.reduce((n, r) => n + r[1].length, 0), 24);
    if (page === html) assert.deepEqual(Object.fromEntries(rows), ES);
    else assert.deepEqual(rows.map(r => r[1]), Object.values(ES)); // same entries, translated category names
    assert.ok(term.includes(`<p class="stack-fin" aria-hidden="true"><span class="ok">✓</span> ${FIN[page]}</p>`));
  }
  // hidden rows only while the script is typing: without JS everything is visible
  assert.match(css, /\.stack-term\.escribe \.row:not\(\.sale\),\.stack-term\.escribe \.stack-fin:not\(\.sale\)\{opacity:0;transform:translateY\(6px\)\}/);
  assert.match(css, /\.stack-term \.cursor\{[^}]*animation:parpadeo 1s steps\(2\) infinite\}/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.stack-term \.cursor\{animation:none\}\}html\.a11y-quieto \.stack-term \.cursor\{animation:none\}/);
  assert.doesNotMatch(css, /\.card\.stack-term\{--rx/);
  const block = js.match(/\/\* Stack terminal:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(block, /classList\.add\('escribe'\)/); assert.match(block, /classList\.add\('sale'\)/);
  assert.match(block, /getBoundingClientRect\(\)/);
  for (const gate of ['a11y-quieto', 'prefers-reduced-motion: reduce']) assert.ok(block.includes(gate), gate);
});
test('L34/L35: al pasar el cursor, el relleno de todos los botones brilla de forma constante (sin destello que cruza), sin exagerar', () => {
  assert.match(css, /\.btn\{[^}]*position:relative;overflow:hidden;isolation:isolate/);
  // a steady inner light fades in and stays while hovered; no sweeping stripe
  assert.match(css, /\.btn:before\{content:"";position:absolute;inset:-60%;z-index:-1;[^}]*opacity:0;transition:opacity \.3s/);
  assert.match(css, /\.btn:hover:before,\.btn:focus-visible:before\{opacity:1[;}]/);
  assert.doesNotMatch(css, /\.btn:before\{[^}]*translateX/);
  // soft glow in each button's own colour
  assert.match(css, /\.btn\.primary:hover\{[^}]*box-shadow:/); assert.match(css, /\.btn\.wa:hover\{[^}]*box-shadow:[^}]*#25d366/);
  assert.match(css, /html\.a11y-contraste \.btn:before\{display:none\}/);
});
test('L36: al pasar el cursor la luz del botón tiene vida: deriva lenta dentro del relleno y el degradado de sus dos colores fluye', () => {
  // a soft light blob drifts slowly inside every button while hovered
  // L60: a straight, linear left-to-right sweep that loops (reappears on the left), not a back-and-forth drift
  assert.match(css, /\.btn:before\{[^}]*inset:-60%[^}]*animation:vida 3\.5s linear infinite paused/);
  assert.doesNotMatch(css, /animation:vida[^;}]*alternate/);
  assert.match(css, /\.btn:hover:before,\.btn:focus-visible:before\{opacity:1;animation-play-state:running\}/);
  assert.match(css, /@keyframes vida\{from\{transform:translateX\(-75%\)\}to\{transform:translateX\(75%\)\}\}/);
  // the primary fill flows between its own two colours (same pair, light mode keeps its pair)
  assert.match(css, /\.btn\.primary:hover,\.btn\.primary:focus-visible\{background:linear-gradient\(110deg,var\(--a1,#2ed3dd\),var\(--a2,#b78cff\),var\(--a1,#2ed3dd\)\) 0 50%\/200% 100%;animation:fluye 4\.5s linear infinite\}/);
  // L37: 10% faster, and the single-colour green buttons flow in a wave to a whitish green and back
  assert.match(css, /\.btn\.wa:hover,\.btn\.wa:focus-visible\{background:linear-gradient\(110deg,#25d366,#47f58e,#25d366\) 0 50%\/200% 100%;animation:fluye 4\.5s linear infinite\}/);
  assert.match(css, /html\.a11y-claro\{--a1:#0a7d86;--a2:#6d3fc4\}/);
  // off-switches: steady light, no movement
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.btn:before,\.btn\.primary:hover,\.btn\.primary:focus-visible,\.btn\.wa:hover,\.btn\.wa:focus-visible\{animation:none\}\}/);
  assert.match(css, /html\.a11y-quieto \.btn:before,html\.a11y-quieto \.btn\.primary:hover,html\.a11y-quieto \.btn\.primary:focus-visible,html\.a11y-quieto \.btn\.wa:hover,html\.a11y-quieto \.btn\.wa:focus-visible\{animation:none\}/);
  assert.match(css, /html\.a11y-contraste \.btn\.wa:hover,html\.a11y-contraste \.btn\.wa:focus-visible\{background:#25d366;animation:none\}/);
  assert.match(css, /html\.a11y-contraste \.btn\.primary:hover,html\.a11y-contraste \.btn\.primary:focus-visible\{background:var\(--accent-grad\);animation:none\}/);
});
test('L37: el icono de los botones de WhatsApp no reutiliza la clase del botón flotante (no se encima al texto)', () => {
  for (const page of [html, en]) assert.doesNotMatch(page, /<svg class="wa-fab"/);
});
test('L38: en WhatsApp la luz viva es verde (simula iluminación), no blanca', () => {
  assert.match(css, /\.btn\.wa:before\{background:radial-gradient\(closest-side at 50% 50%,rgb\(120 255 160\/\.35\)/);
});
test('L39: los números de capítulo no se ven cenizos: color pleno, brillo arriba y halo de su propio tono', () => {
  assert.match(css, /\.chapter-number\{[^}]*opacity:1;[^}]*background-image:linear-gradient\(to top,var\(--tono\),var\(--tono2\) 70%,color-mix\(in oklab,var\(--tono2\),#fff 25%\)\)/);
  assert.match(css, /\.chapter-number\{[^}]*filter:drop-shadow\(0 0 22px color-mix\(in srgb,var\(--tono\) 35%,transparent\)\)/);
  assert.match(css, /html\.a11y-contraste \.chapter-number\{[^}]*filter:none/);
});
test('L40: modo claro «Amanecer» — fondo durazno→lila, acentos coral→violeta, orbes visibles, números y selector con vida', () => {
  const block = css.slice(css.indexOf('/* Light mode «Amanecer»'));
  assert.ok(block.length > 100, 'Amanecer block');
  assert.match(block, /html\.a11y-claro\{[^}]*--bg:#fff7f2;[^}]*--fg:#1d1520;[^}]*--line:#f1e2dc;[^}]*--accent-grad:linear-gradient\(110deg,#d4441f,#7c3aed\)/);
  assert.match(block, /html\.a11y-claro body\{background:linear-gradient\(160deg,#fff7f2,#f6f1ff\) fixed\}/);
  // orbs: peach and lilac, visible
  // S7 (demos-nueva-base): the light-mode orbs became saturated coral/violet so the light is as visible as in dark.
  assert.match(block, /html\.a11y-claro \.atmos i:nth-child\(1\)\{background:radial-gradient\(circle,#ff8a65/);
  assert.match(block, /html\.a11y-claro \.atmos i:nth-child\(2\)\{background:radial-gradient\(circle,#a78bfa/);
  // section numbers coral→violet, no longer ashy
  assert.match(block, /html\.a11y-claro\{[^}]*--num-a:rgb\(255 106 77\/\.55\);--num-b:rgb\(139 92 246\/\.55\)/);
  // headline accent and buttons
  assert.match(block, /html\.a11y-claro h1 span\{background:linear-gradient\(110deg,#f2552f,#8b5cf6\)/);
  assert.match(block, /html\.a11y-claro\{--a1:#d4441f;--a2:#7c3aed\}/);
  // switch thumb: white glass with a soft coral glow instead of the heavy beige
  assert.match(block, /html\.a11y-claro \.thumb\{[^}]*background:linear-gradient\(145deg,#fff,#fff1ea\)[^}]*box-shadow:[^}]*rgb\(255 106 77\/\.25\)/);
});
test('L42: en modo claro las terminales tienen el mismo fondo que las demás tarjetas, con texto y colores legibles', () => {
  const block = css.slice(css.indexOf('/* Light terminals (L42)'));
  assert.ok(block.length > 100, 'light terminals block');
  assert.match(block, /html\.a11y-claro \.terminal,html\.a11y-claro \.stack-term\{background:var\(--surface\);color:#1d1520;--fg:#1d1520;--fg-dim:#584a55;--line:#f1e2dc;--selected:#c2410c/);
  // deeper module colours for AA on white
  for (const c of ['#1d4ed8', '#6d28d9', '#15803d', '#0e7490', '#b91c1c', '#b45309']) assert.ok(block.includes(c), c);
  assert.match(block, /html\.a11y-claro \.log-line\.danger\.alerta span\{animation-name:alerta-claro\}/);
  assert.match(block, /html\.a11y-claro \.terminal\.vivo \.term-head:after\{color:#15803d\}/);
  // the dark-terminal overrides of L41 are gone
  assert.doesNotMatch(css, /html\.a11y-claro \.terminal\{background:#10131a/);
  assert.doesNotMatch(css, /html\.a11y-claro \.stack-term\{background:#10131a/);
});
test('L43: en pantallas de móvil (número no fijo) los números de capítulo se muestran llenos desde el inicio', () => {
  assert.match(css, /@media\(max-width:900px\)\{\.chapter-number\{background-size:100% 100%!important\}\}/);
});
test('L44: en laptop en adelante el número del capítulo llega al 100% justo cuando topa (deja de ser fijo)', () => {
  const block = js.match(/\/\* Chapter numbers fill:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  // the end point is where sticky stops: its sticky top + its own height + the chapter's bottom padding
  const shared = js.match(/function avanceCapitulo\(n\)\{[\s\S]*?\n\}/)?.[0] || '';
  assert.match(js, /function finCapitulo\(n\)\{[^}]*return top\+n\.offsetHeight\+pb;/);
  assert.match(shared, /fin=finCapitulo\(n\)/);
  assert.match(block, /avanceCapitulo\(n\)/);
});
test('L49: relleno y lista son independientes — el número llega al 100% al topar; pausa; luego el siguiente; la lista cambia al topar', () => {
  const fill = js.match(/\/\* Chapter numbers fill:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  const rail = js.match(/\/\* Chapter rail:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  const shared = js.match(/function avanceCapitulo\(n\)\{[\s\S]*?\n\}/)?.[0] || '';
  // fill: only its own chapter; starts PAUSA px before its own end line, ends exactly at the top-out
  assert.match(js, /var PAUSA_CAPITULO=80;/);
  assert.match(shared, /inicio=fin-PAUSA_CAPITULO/);
  assert.match(shared, /\(inicio-r\.top\)\/Math\.max\(r\.height\+inicio-fin,1\)/);
  assert.doesNotMatch(shared, /indexOf\(n\)|todos\[i-1\]|innerHeight/);
  assert.match(fill, /avanceCapitulo\(n\)/);
  // L50: the rail follows the number: a chapter becomes current only once its own number is visibly filling (3%)
  assert.match(rail, /avanceCapitulo\(num\)>=0\.03/);
  assert.doesNotMatch(rail, /getComputedStyle\(prev\)\.top/);
  // at 100% the fill covers the whole number (no unfilled arc on top)
  assert.match(css, /\.chapter-number\{[^}]*background-size:100% calc\(\.13em \+ var\(--p,0\)\*\(100% - \.13em\)\)/);
});
test('L51: al pasar el cursor la tarjeta se levanta un poco y flota sola, sin seguir al cursor ni invadir otras', () => {
  assert.match(css, /\.card\.encima(:not\(#_\))?\{[^}]*animation:flota 4\.5s ease-in-out infinite/);
  const kf = css.match(/@keyframes flota\{[\s\S]*?\}\}/)?.[0] || '';
  assert.match(kf, /translate:/); assert.match(kf, /rotate:/);
  // subtle: at most 3px of drift and a quarter degree
  for (const m of kf.matchAll(/translate:(-?[\d.]+)px (-?[\d.]+)px/g)) { assert.ok(Math.abs(+m[1]) <= 3 && Math.abs(+m[2]) <= 3, m[0]); }
  for (const m of kf.matchAll(/rotate:(-?[\d.]+)deg/g)) assert.ok(Math.abs(+m[1]) <= .25, m[0]);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.card\.encima\{animation:none\}\}html\.a11y-quieto \.card\.encima\{animation:none\}/);
});
test('L52/L54: con el cursor encima una luz de tamaño fijo recorre el borde de la tarjeta, de esquina en esquina', () => {
  assert.match(css, /@property --bx\{syntax:'<length>';inherits:false;initial-value:-200px\}/);
  assert.match(css, /@property --by\{syntax:'<length>';inherits:false;initial-value:-200px\}/);
  // a round light of fixed size on the card's own 1px border (border-box layer), over the plain border colour
  assert.match(css, /\.card\.encima:not\(#_\)\{border-color:transparent;background:linear-gradient\(180deg,var\(--relieve-filo\),transparent 38%\) padding-box,var\(--surface\) padding-box,linear-gradient\(var\(--bg\),var\(--bg\)\) padding-box,radial-gradient\(90px circle at var\(--bx\) var\(--by\),var\(--a2,#b78cff\),var\(--a1,#2ed3dd\) 40%,transparent 75%\) border-box,linear-gradient\(var\(--line\),var\(--line\)\) border-box;animation:flota 4\.5s ease-in-out infinite\}/);
  assert.doesNotMatch(css, /conic-gradient\(from var\(--giro\)/);
  assert.match(css, /html\.a11y-contraste \.card\.encima:not\(#_\)\{border-color:var\(--line\);background:var\(--surface\)\}/);
  // the run: corner to corner, keyframe offsets proportional to the perimeter, so the speed is constant
  const block = js.match(/\/\* Cursor flashlight:[\s\S]*?\n\}\)\(\);/)?.[0] || '';
  assert.match(block, /var VEL_LUZ=350;/);
  assert.match(block, /function vuelta\(c\)\{/);
  assert.match(block, /\{'--bx':w\+'px','--by':'0px',offset:w\/per\}/);
  assert.match(block, /c\.animate\(kf,\{duration:per\/VEL_LUZ\*1000,iterations:Infinity\}\)/);
  assert.match(block, /_vuelta\.cancel\(\)/);
});
test('L55: el número de sección no baja de su cabecera, así las tarjetas no le tapan la base en pantallas anchas', () => {
  assert.match(css, /\.sec-num\{position:absolute;right:0;bottom:0;/);
});
test('L57/L58: cuando el primer proyecto lleva captura, la captura y el botón van a la izquierda y el título con su texto a la derecha', () => {
  const rule = '@media(min-width:900px){.project-grid>.case:first-child:has(>.shot){grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}.project-grid>.case:first-child:has(>.shot)>*{grid-column:2;grid-row:auto}.project-grid>.case:first-child:has(>.shot)>.shot{grid-column:1;grid-row:1/span 3;align-self:start;margin:0}.project-grid>.case:first-child:has(>.shot)>.btn{grid-column:1;grid-row:4;align-self:end}.project-grid>.case:first-child:has(>.shot)>.prob{margin-top:18px}}';
  assert.ok(css.includes(rule));
});
test('L59/L62: sonido opcional — tonos al pasar el mouse (sin fondo sintetizado), apagado por defecto con botón', () => {
  const sonido = file('js/sonido.js');
  assert.ok(sonido, 'js/sonido.js exists');
  // the button, off by default, next to the accessibility one, in both languages
  assert.match(html, /<button type="button" class="sonido-btn" id="sonidoBtn" aria-pressed="false" aria-label="Activar sonido">/);
  assert.match(en, /<button type="button" class="sonido-btn" id="sonidoBtn" aria-pressed="false" aria-label="Turn sound on">/);
  for (const page of [html, en]) assert.ok(/<script\b(?=[^>]*\bsrc=["']\/js\/sonido\.js["'])(?=[^>]*\bdefer\b)[^>]*>/.test(page));
  assert.match(css, /\.sonido-btn\{position:fixed;right:18px;bottom:84px;/);
  // synthesized with Web Audio: no audio files to download
  assert.match(sonido, /new \(window\.AudioContext\|\|window\.webkitAudioContext\)\(\)/);
  // L62: no synthesized background (it sounded robotic); hover tones softened with a short reverb
  assert.doesNotMatch(sonido, /creaFondo|respira|createOscillator\(\)[^;]*FONDO/);
  assert.match(sonido, /createConvolver\(\)/);
  // L68: no shrill notes — one octave lower and narrower (C4 to C5), softer harmonic and filter
  assert.match(sonido, /var PENTA=\[261\.63,293\.66,329\.63,392,440,523\.25\]/);
  assert.match(sonido, /filtro\.frequency\.value=1800/); assert.match(sonido, /\[2,'triangle',0\.12\]/);
  assert.doesNotMatch(sonido, /1046\.5|1174\.66|1318\.51/);
  // hover tones: one pentatonic note per element, so they differ but always fit together
  assert.match(sonido, /var PENTA=\[/); assert.match(sonido, /\.card,\.btn\.primary,\.btn\.wa/);
  assert.match(sonido, /pointerType!=='mouse'/);
  // off by default, remembered, never starts without a gesture, silenced by the quiet mode, paused when hidden
  assert.match(sonido, /localStorage\.getItem\('fut-sonido'\)==='1'/);
  assert.match(sonido, /a11y-quieto/); assert.match(sonido, /visibilitychange/);
  assert.match(sonido, /Desactivar sonido/); assert.match(sonido, /Turn sound off/);
});
test('L63: una sección ya revelada no recorta el borde, la luz ni la sombra de las tarjetas que tocan su orilla', () => {
  assert.match(css, /\.revela\{clip-path:inset\(-60px\);transition:clip-path \.8s ease,opacity \.8s ease\}/);
  assert.doesNotMatch(css, /\.revela\{clip-path:inset\(0\);/);
  assert.match(css, /\.revela:not\(\.visible\)\{clip-path:inset\(0 50%\);opacity:0\}/);
});
test('L65: los tonos al pasar el mouse suenan al 10% del volumen anterior', () => {
  assert.match(file('js/sonido.js'), /var VOL_TONO=0\.00428,/); // L73: +7% over 0.004
});
test('L64: el fondo es la pista del usuario («Warm Sustained Tone») como loop sin cortes, descargado solo al activar el sonido', () => {
  const sonido = file('js/sonido.js');
  const { statSync } = require('node:fs');
  // a light 61 s seamless loop cut from the body of the track (the fades of the original are left out)
  assert.ok(existsSync('audio/fondo.m4a'));
  assert.ok(statSync('audio/fondo.m4a').size < 800 * 1024, 'fondo.m4a stays under 800 KB');
  // fetched lazily, decoded and looped gaplessly with Web Audio (not an <audio loop>, which leaves a gap)
  assert.match(sonido, /fetch\('\/audio\/fondo\.m4a'\)/);
  assert.match(sonido, /decodeAudioData/);
  assert.match(sonido, /\.loop=true/); assert.match(sonido, /loopStart=/); assert.match(sonido, /loopEnd=/);
  assert.doesNotMatch(html + en, /<audio\b/);
  // soft, with its own fade in and out
  // L66: back on, at 15% of the previous 0.25
  assert.match(sonido, /VOL_FONDO=0\.025;/); // L67: 10% of the original 0.25
  assert.match(sonido, /fondoGain\.gain\.linearRampToValueAtTime\(VOL_FONDO,t\+3\)/);
});
test('L69: el relleno del número de sección cubre todo el dígito (también la parte que sobresale de su caja)', () => {
  assert.match(css, /\.sec-num:before\{padding:\.1em \.15em \.2em \.05em;margin:0 -\.15em 0 -\.05em\}/);
});
test('L70: con el sonido encendido, polvo de luz hecho de 0 y 1 flota en el fondo y brilla con el volumen real', () => {
  const sonido = file('js/sonido.js');
  // a canvas behind the content, above the orbs, never interactive
  assert.match(sonido, /className='polvo'/); assert.match(sonido, /setAttribute\('aria-hidden','true'\)/);
  assert.match(css, /\.polvo\{position:fixed;inset:0;z-index:-2;pointer-events:none;opacity:0;transition:opacity 2s ease\}\.polvo\.on\{opacity:1\}/);
  // binary digits, drifting up, sometimes flipping
  assert.match(sonido, /fillText\(p\.d,/); assert.match(sonido, /p\.d=p\.d==='0'\?'1':'0'/);
  // reacts to the real output level through an analyser
  assert.match(sonido, /createAnalyser\(\)/); assert.match(sonido, /getByteTimeDomainData/);
  // only while sound is on; off for reduced motion, quiet mode and high contrast
  assert.match(sonido, /prefers-reduced-motion: reduce/);
  assert.match(css, /html\.a11y-contraste \.polvo\{display:none\}/);
  assert.match(sonido, /cancelAnimationFrame/);
});
test('L71: el polvo de 0 y 1 se reparte parejo (cuadrícula con variación y reaparición lejos de las vecinas), sin racimos', () => {
  const sonido = file('js/sonido.js');
  assert.match(sonido, /function reparte\(/);          // jittered grid: one particle per cell
  assert.match(sonido, /function lejos\(/);            // respawn at the best of several candidate x positions
  assert.match(sonido, /for\(var k=0;k<10;k\+\+\)/);
  assert.match(sonido, /v:9\+Math\.random\(\)\*4/);    // similar speeds, so they do not catch up and bunch
});
test('L72: tras recargar con el sonido recordado, el botón late y avisa que un clic lo reanuda (los navegadores exigen un gesto)', () => {
  const sonido = file('js/sonido.js');
  assert.match(sonido, /btn\.classList\.add\('espera'\)/); assert.match(sonido, /btn\.classList\.remove\('espera'\)/);
  assert.match(sonido, /Sonido en pausa: haz clic para reanudar/); assert.match(sonido, /Sound paused: click to resume/);
  assert.match(css, /\.sonido-btn\.espera\{animation:espera 1\.6s ease-in-out infinite\}/);
  assert.match(sonido, /if\(soloReanuda\)\{soloReanuda=false;return;\}/); // a resume click on the speaker does not turn it off
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.sonido-btn\.espera\{animation:none\}\}/);
});
test('L74: en celular las cifras de la bitácora van en dos columnas compactas, con el mismo tamaño de número', () => {
  assert.match(css, /@media\(max-width:600px\)\{\.bento\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\);grid-auto-rows:auto;gap:12px\}\.bento \.terminal,\.bento \.stack\{grid-column:1\/-1\}\.bento \.stat,\.bento \.small\{grid-column:auto;padding:18px;gap:10px;justify-content:flex-start\}\.bento \.stat \.num,\.bento \.small \.num\{font-size:clamp\(30px,9vw,44px\)\}\.bento \.stat p\{font-size:14px;line-height:1\.4\}\}/);
});
test('L75: en celular el número de sección va en su propia línea, encima del encabezado, sin encimarse con el título', () => {
  assert.match(css, /@media\(max-width:600px\)\{\.sec-num\{position:static;display:block;font-size:60px;margin:0 0 12px;text-align:right\}\}/);
});
