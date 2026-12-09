// Portfolio interactions. No libraries. The page is complete and readable without any of it.
// Loaded in <head> so the "js" class lands before the first paint; everything else waits for the document.
// Motion: the story at the top (hello, two zones roll in, merge, burst, a clock that deals out the timeline),
// the interest icons drawing in, the gift reveal, and short card loops that play once when seen.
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
      if (document.startViewTransition && !reduce) document.startViewTransition(apply); else apply();
      var n = $$('.work [data-zone]').filter(function (c) { return f === 'all' || c.getAttribute('data-zone') === f; }).length;
      count.textContent = 'Showing ' + n + (n === 1 ? ' project' : ' projects');
    });
  });

  // The phone bar stays out of the way during the story and once the gift is on screen
  var dock = $('.dock'), gift = $('#contact');
  if (dock && gift && 'IntersectionObserver' in window) new IntersectionObserver(function (l) { dock.classList.toggle('off', l[0].isIntersecting); }).observe(gift);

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
    $$('.work .eyebrow,.work h2,.filters,.cards>*,.gt,.also>li,.exp .eyebrow,.exp h2,.tl>li,.life .eyebrow,.life h2,[data-draw],.tiles>li,.school .eyebrow,.school h2,.kit>*,.certs>h3,.cg>*,.hi .eyebrow,.hi .lead,.box,.polaroid').forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight * 0.95) return;
      el.classList.add(el.hasAttribute('data-draw') ? 'armed' : 'rv');
      rv.observe(el);
    });
    // The numbers count up to their real value, held at their final width so nothing moves
    $$('.nums dd').forEach(function (dd) {
      var m = dd.textContent.match(/^(\D*)(\d+)(\D*)$/), card = dd.closest('.rv');
      if (!m || !card) return;
      var n = +m[2]; dd.style.width = dd.offsetWidth + 'px'; dd.textContent = m[1] + '0' + m[3];
      var prev = card._count;
      card._count = function () {
        if (prev) prev();
        var t0 = performance.now() + 350;
        (function step(t) { var k = Math.max(0, Math.min(1, (t - t0) / 1300)); dd.textContent = m[1] + Math.round(n * (1 - Math.pow(1 - k, 3))) + m[3]; if (k < 1) requestAnimationFrame(step); })(t0);
      };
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

  // The story. One progress value p (0 to 1) across the pinned section. The script of it:
  //   0.01 to 0.05  hello fades up and away
  //   0.04 to 0.15  the tech line reveals word by word; at 0.045 the tech circle rolls in from the left and bounces
  //   0.16 to 0.28  the business line; at 0.165 the business circle rolls in from the right
  //   0.30 to 0.42  the circles slide together (--m); when they touch, a burst of sparks and a ripple
  //   0.39 to 0.53  "I work in all three."
  //   0.52 to 0.62  all three fold into one circle (--m2)
  //   0.63 to 0.71  the circle swells to fill the screen (--b); a flash and two shock waves
  //   0.71 to 0.77  it clears to the map (--c); past 0.78 the clock spins and deals out the dots
  // Rolls, bursts and the clock play in time once their point is crossed, so they never stutter under the wheel.
  // Same media test as the CSS.
  var mq = matchMedia('(min-width: 768px) and (min-height: 600px), (max-width: 767px) and (min-height: 640px)');
  var story = $('.story'), stage = $('.stage'), one = $('.one'), clock = $('.clock'), skip = $('.skipintro'), live = false;
  var dots = $$('.tline .dot'), words = { lt: [], lb: [] };
  dots.forEach(function (d, i) { d.closest('li').style.setProperty('--i', i); d.style.setProperty('--i', i); });
  $$('.tline li').forEach(function (li, i) { [].slice.call(li.querySelectorAll('a > *')).forEach(function (x) { x.style.setProperty('--i', i); }); });
  $$('[data-words]').forEach(function (p) {
    var list = words[p.classList.contains('lt') ? 'lt' : 'lb'], said = document.createElement('span'), shown = document.createElement('span');
    said.className = 'sr'; said.textContent = p.textContent; shown.setAttribute('aria-hidden', 'true');
    while (p.firstChild) shown.appendChild(p.firstChild);
    p.appendChild(said); p.appendChild(shown);
    (function wrap(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) { if (!t) return; if (!t.trim()) frag.appendChild(document.createTextNode(t)); else { var s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); list.push(s); } });
          node.replaceChild(frag, n);
        } else wrap(n);
      });
    })(shown);
  });
  function lin(p, a, b) { return Math.max(0, Math.min(1, (p - a) / (b - a))); }
  function seg(p, a, b) { var t = lin(p, a, b); return t * t * (3 - 2 * t); }
  function measure() {
    if (!stage) return;
    live = mq.matches;
    if (!live) { stage.removeAttribute('style'); stage.className = 'stage'; if (dock) dock.classList.remove('hold'); if (skip) skip.classList.remove('on'); return; }
    stage.style.setProperty('--S', (Math.hypot(innerWidth, innerHeight) / Math.max(1, one.offsetWidth) * 1.1).toFixed(2));
    var k = clock.getBoundingClientRect(), cx = k.left + k.width / 2, cy = k.top + k.height / 2, R = k.width * 0.37, n = dots.length;
    dots.forEach(function (d, i) {
      d.style.setProperty('--fx', '0px'); d.style.setProperty('--fy', '0px');
      var r = d.getBoundingClientRect(), a = (720 * i * 140 / 1600) * Math.PI / 180;
      d.style.setProperty('--fx', (cx + R * Math.sin(a) - (r.left + r.width / 2)).toFixed(1) + 'px');
      d.style.setProperty('--fy', (cy - R * Math.cos(a) - (r.top + r.height / 2)).toFixed(1) + 'px');
    });
  }
  function scene() {
    if (!stage) return;
    if (!live) return;
    var H = stage.offsetHeight, box = story.getBoundingClientRect(), p = lin(-box.top, 0, story.offsetHeight - H), st = stage.style, cl = stage.classList;
    st.setProperty('--p', p.toFixed(4));
    st.setProperty('--m', seg(p, 0.30, 0.42).toFixed(4));
    st.setProperty('--m2', seg(p, 0.52, 0.62).toFixed(4));
    st.setProperty('--b', lin(p, 0.63, 0.71).toFixed(4));
    st.setProperty('--c', seg(p, 0.71, 0.77).toFixed(4));
    st.setProperty('--k', seg(p, 0.585, 0.63).toFixed(4));
    cl.toggle('charge', p > 0.6 && p < 0.635);
    cl.toggle('past', p > 0.06);
    cl.toggle('a-in', p > 0.045);
    cl.toggle('b-in', p > 0.165);
    cl.toggle('met', p > 0.335);
    cl.toggle('boomed', p > 0.64);
    cl.toggle('tick', p > 0.78);
    var a = Math.round(lin(p, 0.04, 0.15) * words.lt.length), b = Math.round(lin(p, 0.165, 0.28) * words.lb.length);
    words.lt.forEach(function (w, i) { w.classList.toggle('on', i < a); });
    words.lb.forEach(function (w, i) { w.classList.toggle('on', i < b); });
    if (dock) dock.classList.toggle('hold', box.bottom > 0 && p < 1);
    if (skip) skip.classList.toggle('on', box.top < H && p < 0.76);
  }
  if (skip) skip.addEventListener('click', function (e) {
    if (!live) return;
    e.preventDefault();
    scrollTo({ top: story.offsetTop + (story.offsetHeight - stage.offsetHeight) * 0.84, behavior: 'instant' });
  });
  function remeasure() { measure(); scene(); }
  var again;
  addEventListener('resize', function () { clearTimeout(again); again = setTimeout(remeasure, 150); });
  if (document.fonts) document.fonts.ready.then(remeasure);
  measure();

  // The photo leans a little toward the pointer
  var intro = $('.intro'), shot = $('.shot.photo');
  if (fine && intro && shot) {
    intro.addEventListener('pointermove', function (e) {
      var r = intro.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      shot.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg'); shot.style.setProperty('--rx', (y * -7).toFixed(2) + 'deg');
    });
    intro.addEventListener('pointerleave', function () { shot.style.setProperty('--ry', '0deg'); shot.style.setProperty('--rx', '0deg'); });
  }

  // One scroll loop: the story and the nav
  var queued = false;
  function frame() { queued = false; scene(); nav(); }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', queue, { passive: true }); frame();
});
