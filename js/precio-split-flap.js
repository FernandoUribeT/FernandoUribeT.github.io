/* Approved design A: a silent split-flap price, like an airport board. While the price is on screen, every
   CYCLE_MS each cell runs through the alphabet in order (staggered start) and lands back on the real price.
   The real heading and links remain in HTML; this script only enhances the decorative copy. It stays still
   off-screen, on hidden tabs, and with Quieto, high contrast or prefers-reduced-motion. */
(function () {
  var CYCLE_MS = 3500, FLIP_MS = 70, STAGGER_MS = 400, CHARSET = ' ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789$,.:';
  var TILT = [{ transform: 'perspective(200px) rotateX(0deg)' }, { transform: 'perspective(200px) rotateX(-75deg)', offset: .5 }, { transform: 'perspective(200px) rotateX(0deg)' }];
  var root = document.documentElement;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-price-flap]').forEach(function (row) {
    var value = row.textContent, cells = [], animations = [], run = 0, visible = false, timer = 0;
    if (!value || value !== row.dataset.priceFlap) return;

    function blocked() {
      return document.hidden || reduced.matches || root.classList.contains('a11y-quieto') || root.classList.contains('a11y-contraste');
    }
    function glyph(cell, part) { return cell.querySelector('.price-flap-' + part + ' .price-flap-glyph'); }
    function show(cell, character) {
      cell.dataset.shown = character;
      glyph(cell, 'static').textContent = character;
      glyph(cell, 'base').textContent = character;
      glyph(cell, 'front').textContent = character;
    }
    function finish() {
      run++;
      clearTimeout(timer); timer = 0;
      animations.forEach(function (animation) { animation.cancel(); });
      animations = [];
      cells.forEach(function (cell) { cell.dataset.settled = 'true'; show(cell, cell.dataset.value); });
      row.dataset.flapState = 'final';
    }
    function schedule(delay) {
      clearTimeout(timer);
      timer = visible && !blocked() ? setTimeout(shuffle, delay) : 0;
    }

    Array.from(value).forEach(function (character) {
      var cell = document.createElement('span');
      cell.className = 'price-flap-cell';
      cell.dataset.value = character;
      cell.dataset.settled = 'true';
      ['top price-flap-static', 'bottom price-flap-base', 'top price-flap-front', 'bottom price-flap-back'].forEach(function (part) {
        var half = document.createElement('span'), text = document.createElement('span');
        half.className = 'price-flap-half price-flap-' + part;
        text.className = 'price-flap-glyph';
        text.textContent = character;
        half.appendChild(text); cell.appendChild(half);
      });
      var hinge = document.createElement('span');
      hinge.className = 'price-flap-hinge'; cell.appendChild(hinge);
      cells.push(cell);
    });
    row.replaceChildren.apply(row, cells);
    row.dataset.flapState = 'waiting';

    /* Same mechanics as effect 12 of the effects lab (Proyectos/demo-efectos): every FLIP_MS the whole cell tilts
       and advances one character through CHARSET in order, until it has gone round back to its own character. */
    function walk(cell, token) {
      return new Promise(function (resolve) {
        var i = CHARSET.indexOf(cell.dataset.value), end = i;
        function step() {
          if (token !== run) { resolve(); return; }
          i = (i + 1) % CHARSET.length;
          var tilt = cell.animate(TILT, { duration: FLIP_MS });
          animations.push(tilt);
          tilt.onfinish = function () { animations = animations.filter(function (a) { return a !== tilt; }); };
          show(cell, CHARSET.charAt(i));
          if (i === end) setTimeout(resolve, FLIP_MS + 30); else setTimeout(step, FLIP_MS);
        }
        setTimeout(step, Math.random() * STAGGER_MS);
      });
    }
    function shuffle() {
      timer = 0;
      if (!visible || blocked()) { finish(); return; }
      var token = ++run;
      row.dataset.flapState = 'playing';
      Promise.all(cells.map(function (cell) { return walk(cell, token); })).then(function () {
        if (token !== run) return;
        cells.forEach(function (cell) { cell.dataset.settled = 'true'; });
        row.dataset.flapState = 'final';
        schedule(CYCLE_MS);
      }).catch(function () { /* finish() already restored the final price. */ });
    }

    if (!('IntersectionObserver' in window) || !Element.prototype.animate) { finish(); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible = entry.isIntersecting;
        if (visible && blocked()) finish();
        else if (visible) { if (row.dataset.flapState !== 'playing') schedule(row.dataset.flapState === 'waiting' ? 0 : 600); }
        else if (row.dataset.flapState !== 'waiting') finish();
        else clearTimeout(timer);
      });
    }, { threshold: 0.25 }).observe(row);
    function sync() {
      if (blocked()) { if (visible || row.dataset.flapState !== 'waiting') finish(); else clearTimeout(timer); }
      else if (visible && row.dataset.flapState !== 'playing' && !timer) schedule(CYCLE_MS);
    }
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
  });
})();
