// Portfolio interactions. No libraries. The page is complete and readable without any of it.
// Loaded in <head> so the "js" class lands before the first paint; everything else waits for the document.
// Motion: a quick rise as blocks arrive, the interest icons drawing in, and short card loops that play once when seen.
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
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

  // Work filters: All, Tech, Business, Tech + business. Nothing is hidden until a visitor picks one.
  var work = $('#work'), count = $('[data-count]'), fbtn = $$('.filters button');
  $$('.work [data-zone]').forEach(function (c, i) { c.style.viewTransitionName = 'w' + i; });
  fbtn.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f');
      function apply() {
        work.setAttribute('data-f', f);
        fbtn.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      }
      if (document.startViewTransition && !reduce && !work.classList.contains('hz')) document.startViewTransition(apply); else apply();
      var n = $$('.work [data-zone]').filter(function (c) { return f === 'all' || c.getAttribute('data-zone') === f; }).length;
      count.textContent = 'Showing ' + n + (n === 1 ? ' project' : ' projects');
    });
  });

  // A result in the hero always lands on its case study, even if a filter had hidden it
  $$('.proof a').forEach(function (a) {
    a.addEventListener('click', function () {
      var all = $('.filters [data-f="all"]');
      if (all && work.getAttribute('data-f') !== 'all') all.click();
    });
  });

  // The phone bar stays out of the way while the intro's own buttons or the contact section are on screen
  var dock = $('.dock'), near = {};
  if (dock && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (e) { near[e.target.className] = e.isIntersecting; });
      dock.classList.toggle('off', Object.keys(near).some(function (k) { return near[k]; }));
    });
    [$('.foot .row'), $('.proof'), $('#contact')].forEach(function (el) { if (el) io.observe(el); });
  }

  // The gift: first the socials, with a cute line; a beat later, the promised skill
  var box = $('[data-gift]'), g2 = $('.g2');
  if (box) box.querySelector('.gbtn').addEventListener('click', function () {
    box.classList.add('open');
    setTimeout(function () { g2.classList.add('open'); }, reduce ? 0 : 1600);
    var first = box.querySelector('.g1 a'); if (first) first.focus({ preventScroll: true });
  });

  // The nav: clear over the stage, a blurred bar once the page moves, tucked away while reading down
  var top = $('.top'), last = scrollY;
  function nav() {
    var y = scrollY;
    if (top) { top.classList.toggle('solid', y > 24); top.classList.toggle('away', !reduce && y > last && y > 300); }
    last = y;
  }
  if (reduce) { addEventListener('scroll', nav, { passive: true }); nav(); return; }

  // Reveal: blocks below the fold rise in as they arrive. Blocks that arrive together ripple, with gaps that shrink.
  if ('IntersectionObserver' in window) {
    var rv = new IntersectionObserver(function (l) {
      l.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; })
        .sort(function (a, b) { var x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return (x.top - y.top) || (x.left - y.left); })
        .forEach(function (el, i) {
          var d = Math.round(420 * (1 - Math.pow(0.8, i)));
          el.style.setProperty('--d', d + 'ms'); el.classList.add('shown'); rv.unobserve(el);
          if (el._count) el._count();
          if (el.hasAttribute('data-draw')) return;
          setTimeout(function () { el.classList.toggle('rv', false); el.classList.toggle('shown', false); el.style.removeProperty('--d'); }, d + 1100);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-draw]').forEach(function (g) { [].slice.call(g.children).forEach(function (c, i) { c.style.setProperty('--i', i); }); });
    $$('.work .eyebrow,.filters,.cards>*,.gt,.also>li,.exp .eyebrow,.tl>li,.life .eyebrow,[data-draw],.tiles>li,.school .eyebrow,.kit>*,.think .memo,.allc,.hi .lead').forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight * 0.95) return;
      el.classList.add(el.hasAttribute('data-draw') ? 'armed' : 'rv');
      rv.observe(el);
    });
  }

  // Cards follow the pointer with a soft light
  if (fine) document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card,.also li,.tiles li,.panel,.deg,.g2');
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); c.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
  }, { passive: true });

  // The gift button leans toward the pointer
  var g0 = $('.g0'), gb = $('.gbtn');
  if (fine && g0 && gb) {
    g0.addEventListener('pointermove', function (e) { var r = gb.getBoundingClientRect(); gb.style.translate = ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + 'px'; });
    g0.addEventListener('pointerleave', function () { gb.style.translate = ''; });
  }

  // Card loops. Each shows how the project works, runs under 3 s, plays once when it is half in view and again on hover.
  // Without JavaScript, or with reduced motion, every frame rests on its final state.
  var players = {
    verdicts: function (el, t) {
      var li = [].slice.call(el.children), steps = [0, 1, 2, 3, 0];
      steps.forEach(function (k, i) { t(function () { li.forEach(function (x, j) { x.classList.toggle('lit', j === k); }); }, i * 620); });
      return steps.length * 620;
    },
    dots: function (el, t) {
      var hits = [].slice.call(el.querySelectorAll('.hit'));
      el.classList.add('armed'); hits.forEach(function (h) { h.classList.remove('on'); });
      hits.forEach(function (h, i) { t(function () { h.classList.add('on'); }, [260, 600, 900][i]); });
      return 1500;
    },
    flow: function (el) {
      // dash lengths are in screen pixels here (non-scaling stroke), so each pulse travels its own line's length
      var svg = el.querySelector('svg'), r = svg.getBoundingClientRect(), kx = r.width / 300, ky = r.height / 64;
      [].slice.call(el.querySelectorAll('path.p')).forEach(function (pa) {
        var L = pa.getTotalLength(), d = 0, a = pa.getPointAtLength(0);
        for (var i = 1; i <= 16; i++) { var b = pa.getPointAtLength(L * i / 16); d += Math.hypot((b.x - a.x) * kx, (b.y - a.y) * ky); a = b; }
        pa.style.setProperty('--len', Math.round(d) + 'px');
      });
      el.classList.remove('play'); void el.offsetWidth; el.classList.add('play');
      return 1800;
    },
    chat: function (el, t) {
      el.classList.add('armed'); el.classList.remove('s1', 's2', 's3');
      t(function () { el.classList.add('s1'); }, 80);
      t(function () { el.classList.add('s2'); }, 650);
      t(function () { el.classList.remove('s2'); el.classList.add('s3'); }, 1850);
      return 2400;
    }
  };
  function play(el) {
    if (el._busy) return;
    var t = function (f, ms) { setTimeout(f, ms); };
    el._busy = true;
    var ms = players[el.getAttribute('data-play')](el, t);
    setTimeout(function () { el._busy = false; }, ms);
  }
  var loops = $$('[data-play]');
  loops.forEach(function (el) {
    var kind = el.getAttribute('data-play');
    if (kind === 'chat' || kind === 'dots') el.classList.add('armed');
    var card = el.closest('.card');
    if (card && fine) card.addEventListener('pointerenter', function () { if (el._seen) play(el); });
  });
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (l) {
      l.forEach(function (e) { if (e.isIntersecting) { e.target._seen = true; play(e.target); seen.unobserve(e.target); } });
    }, { threshold: 0.45 });
    loops.forEach(function (el) { seen.observe(el); });
  } else loops.forEach(function (el) { el.classList.remove('armed'); });

  // The photo leans a little toward the pointer
  var intro = $('.intro'), shot = $('.shot.photo');
  if (fine && intro && shot) {
    intro.addEventListener('pointermove', function (e) {
      var r = intro.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      shot.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg'); shot.style.setProperty('--rx', (y * -7).toFixed(2) + 'deg');
    });
    intro.addEventListener('pointerleave', function () { shot.style.setProperty('--ry', '0deg'); shot.style.setProperty('--rx', '0deg'); });
  }

  // One scroll loop for the nav
  var queued = false;
  function frame() { queued = false; nav(); }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', queue, { passive: true }); frame();
});
