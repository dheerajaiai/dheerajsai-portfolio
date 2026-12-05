// Portfolio interactions. No libraries. The page is complete and readable without any of it.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  // Copy the email address
  var toast = $('.toast'), timer;
  function say(m) { toast.textContent = m; toast.classList.add('show'); clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove('show'); }, 2200); }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy');
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { say('Copied ' + t); }, function () { say('Copy failed. The address is ' + t); });
      else say('The address is ' + t);
    });
  });

  // Filter the list
  $$('[data-f]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f');
      $$('[data-f]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      $$('[data-tags]').forEach(function (li) { li.hidden = !!f && li.getAttribute('data-tags').split(' ').indexOf(f) < 0; });
    });
  });

  // The phone bar waits until the hero buttons have scrolled away
  var dock = $('.dock'), first = $('.hero .foot .row');
  if (dock && first && 'IntersectionObserver' in window) new IntersectionObserver(function (l) { dock.classList.toggle('off', l[0].isIntersecting); }).observe(first);

  if (reduce) return;

  // Headings rise word by word
  $$('[data-split]').forEach(function (h) {
    var parts = h.textContent.split(' '); h.textContent = '';
    parts.forEach(function (w, i) {
      var o = document.createElement('span'), n = document.createElement('span');
      o.className = 'hw'; n.textContent = w; n.style.setProperty('--d', (i * 70) + 'ms'); o.appendChild(n); h.appendChild(o);
      if (i < parts.length - 1) h.appendChild(document.createTextNode(' '));
    });
  });

  // Order carries meaning in these groups, so their items arrive one after another
  $$('.nums.seq > div').forEach(function (e, i) { e.style.setProperty('--d', [0, 200, 380][i] + 'ms'); });
  $$('.chat.seq > p').forEach(function (e, i) { e.style.setProperty('--d', [0, 480][i] + 'ms'); });
  $$('.flow.seq li').forEach(function (e, i) { e.style.setProperty('--d', [0, 190, 350][i] + 'ms'); });
  $$('.flow.seq > p').forEach(function (e) { e.style.setProperty('--d', '620ms'); });
  $$('.verdicts.seq, .rules.seq').forEach(function (g) { [].slice.call(g.children).forEach(function (e, i) { e.style.setProperty('--d', [0, 150, 280, 460][i] + 'ms'); }); });
  $$('.list.seq, .certs.seq').forEach(function (g) { [].slice.call(g.children).forEach(function (e, i) { e.style.setProperty('--d', Math.round(Math.min(i, 6) * (70 - Math.min(i, 6) * 4)) + 'ms'); }); });

  // Everything below the first screen waits, then arrives once
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { settle(e.target); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    var settle = function (el) {
      el.classList.remove('wait');
      // Once it has arrived, drop the delays so filtering and hover respond at once
      setTimeout(function () { [].slice.call(el.querySelectorAll('[style*="--d"]')).forEach(function (c) { c.style.removeProperty('--d'); }); }, 1600);
    };
    $$('.rv, [data-split], .seq').forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); io.observe(el); } });
  }

  // The hero is one pinned screen. One progress value, 0 to 1, drives all of it:
  // zoom toward the tag, the tag grows into the project card, the verdicts light up, the card opens into the work section.
  var hero = $('.hero'), stage = $('.stage'), work = $('#work'), pin = null;
  function buildPin() {
    if (pin) { pin.cut.remove(); hero.classList.remove('pinned', 'done'); work.style.marginTop = ''; $$('.shot, .copy, .specs, .tag').forEach(function (e) { e.style.transform = e.style.visibility = ''; }); pin = null; }
    if (!hero || !stage || !work || innerHeight < (innerWidth < 768 ? 720 : 600)) return;
    var cut = document.createElement('div'), twin = work.cloneNode(true);
    cut.className = 'cut'; cut.setAttribute('aria-hidden', 'true'); cut.setAttribute('inert', '');
    twin.removeAttribute('id');
    [].slice.call(twin.querySelectorAll('[id]')).forEach(function (e) { e.setAttribute('data-twin', e.id); e.removeAttribute('id'); });
    [].slice.call(twin.querySelectorAll('.wait')).forEach(function (e) { e.classList.remove('wait'); });
    cut.appendChild(twin); stage.appendChild(cut);
    hero.classList.add('pinned');
    var card = twin.querySelector('[data-twin="shipkill"]'), a = card.getBoundingClientRect(), b = twin.getBoundingClientRect();
    var c = { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
    if (c.h > stage.offsetHeight - 16) { cut.remove(); hero.classList.remove('pinned'); return; }
    work.style.marginTop = -stage.offsetHeight + 'px';
    pin = { cut: cut, twin: twin, c: c, v: [].slice.call(card.querySelectorAll('.verdicts li')), shot: $('.shot'), over: $('.shot.over'), tag: $('.tag'), copy: $('.copy'), specs: $('.specs') };
  }
  function seg(p, from, to) { var t = Math.max(0, Math.min(1, (p - from) / (to - from))); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function story3() {
    if (!pin) return;
    var W = stage.clientWidth, H = stage.offsetHeight, p = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / (hero.offsetHeight - H)));
    var zoom = seg(p, 0, 0.36), pan = seg(p, 0.36, 0.76), out = seg(p, 0.02, 0.28), grow = seg(p, 0.36, 0.56), open = seg(p, 0.76, 0.98), s = pin.shot, t = pin.tag;
    // Tag centre inside the photo, before any transform
    var tx = t.offsetLeft + t.offsetWidth / 2, ty = t.offsetTop + t.offsetHeight / 2;
    s.style.transform = '';
    var box = s.getBoundingClientRect(), home = stage.getBoundingClientRect(), cx = box.left - home.left + tx, cy = box.top - home.top + ty;
    s.style.transformOrigin = tx + 'px ' + ty + 'px';
    s.style.transform = 'translate(' + ((W / 2 - cx) * zoom - W * 0.14 * pan) + 'px,' + ((H * 0.58 - cy) * zoom) + 'px) scale(' + (1 + 0.55 * zoom + 0.2 * pan) + ')';
    pin.over.style.transformOrigin = s.style.transformOrigin; pin.over.style.transform = s.style.transform;
    pin.copy.style.transform = 'translateY(' + out * H + 'px)';
    pin.specs.style.transform = 'translateY(' + out * H + 'px)';
    var on = p > 0.36;
    t.style.visibility = on ? 'hidden' : '';
    pin.cut.style.visibility = on ? 'visible' : 'hidden';
    if (on) {
      var c = pin.c, mid = { x: (W - c.w) / 2, y: Math.max(8, (H - c.h) / 2) };
      var from = { x: (W - t.offsetWidth * 1.55) / 2, y: H * 0.58 - t.offsetHeight * 0.78, w: t.offsetWidth * 1.55, h: t.offsetHeight * 1.55 };
      var r = { x: mix(from.x, mid.x, grow), y: mix(from.y, mid.y, grow), w: mix(from.w, c.w, grow), h: mix(from.h, c.h, grow) };
      var mx = r.x - c.x, my = r.y - c.y;
      r = { x: mix(r.x, 0, open), y: mix(r.y, 0, open), w: mix(r.w, W, open), h: mix(r.h, H, open) };
      pin.twin.style.transform = 'translate(' + mix(mx, 0, open) + 'px,' + mix(my, 0, open) + 'px)';
      pin.cut.style.clipPath = 'inset(' + r.y + 'px ' + (W - r.x - r.w) + 'px ' + (H - r.y - r.h) + 'px ' + r.x + 'px round ' + 24 * (1 - open) + 'px)';
      var lit = Math.floor(seg(p, 0.52, 0.74) * pin.v.length + 0.01);
      pin.v.forEach(function (li, i) { li.classList.toggle('on', i < lit || open > 0); });
    }
    hero.classList.toggle('done', p >= 1);
    if (dock) dock.classList.toggle('hold', p < 1);
  }
  buildPin();
  var width = innerWidth, again;
  addEventListener('resize', function () { clearTimeout(again); again = setTimeout(function () { if (innerWidth !== width) { width = innerWidth; buildPin(); story3(); } }, 200); });
  if (document.fonts) document.fonts.ready.then(function () { buildPin(); story3(); });

  // The "bit about me" lines: the section holds still while scrolling reveals one word at a time
  var story = $('.story'), words = [], marks = [];
  if (story) {
    $$('[data-story] p').forEach(function (p) {
      (function wrap(node) {
        [].slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (t) { if (!t) return; if (!t.trim()) frag.appendChild(document.createTextNode(t)); else { var s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); words.push(s); } });
            node.replaceChild(frag, n);
          } else wrap(n);
        });
      })(p);
    });
    marks = $$('[data-story] em').map(function (em) { var w = em.querySelectorAll('.w'); return { em: em, at: words.indexOf(w[w.length - 1]) }; });
    story.classList.add('live');
  }

  // One scroll loop: the pinned hero, progress bar, story words, the closing headline, the top bar
  var top = $('.top'), bar = $('.progress'), bye = $('.hi h2'), last = scrollY, queued = false;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function frame() {
    queued = false;
    story3();
    var y = scrollY, vh = innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + clamp(y / (document.documentElement.scrollHeight - vh)) + ')';
    if (words.length) {
      var box = story.getBoundingClientRect(), k = (vh * 0.45 - box.top) / (box.height - vh * 0.55), n = Math.round(clamp(k / 0.86) * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
      marks.forEach(function (m) { m.em.classList.toggle('on', m.at < n); });
    }
    if (bye) bye.style.transform = 'scale(' + (0.7 + 0.3 * clamp((vh - bye.getBoundingClientRect().top) / (vh * 0.6))) + ')';
    if (top) top.classList.toggle('away', y > last && y > 300);
    last = y;
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); frame();

})();
