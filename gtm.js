// GTM page: the filterable field and the qualification game. Illustrations only, no real data.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- field of dots ----------
  var c = document.getElementById('field'), x = c.getContext('2d');
  var dots = [], mask = 0, W = 0, H = 0, px = -999, py = -999, raf = 0;
  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    var g = W < 600 ? 18 : 22; dots = [];
    for (var j = g; j < H - g / 2; j += g) for (var i = g; i < W - g / 2; i += g)
      dots.push({ x: i, y: j, s: (Math.random() < 0.4 ? 1 : 0) | (Math.random() < 0.4 ? 2 : 0) | (Math.random() < 0.4 ? 4 : 0), a: 1 });
    go();
  }
  function draw() {
    var more = false; x.clearRect(0, 0, W, H);
    dots.forEach(function (p) {
      var hit = (p.s & mask) === mask, t = hit ? 1 : 0.12;
      p.a = reduce ? t : p.a + (t - p.a) * 0.14;
      if (Math.abs(t - p.a) > 0.01) more = true;
      var near = Math.max(0, 1 - Math.hypot(p.x - px, p.y - py) / 90);
      x.globalAlpha = p.a; x.fillStyle = mask && hit ? '#243055' : '#0a0d15';
      x.beginPath(); x.arc(p.x, p.y, 3 + (mask && hit ? 2 : 0) + near * 5, 0, Math.PI * 2); x.fill();
    });
    raf = more ? requestAnimationFrame(draw) : 0;
  }
  function go() { if (!raf) raf = requestAnimationFrame(draw); }
  c.addEventListener('pointermove', function (e) { if (reduce) return; var r = c.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; go(); });
  c.addEventListener('pointerleave', function () { px = py = -999; go(); });
  document.querySelectorAll('[data-bit]').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on)); mask ^= Number(b.getAttribute('data-bit')); go();
    });
  });
  window.addEventListener('resize', size); size();

  // ---------- game ----------
  var g = document.getElementById('game');
  var SIGNALS = ['Hiring into budget roles', 'Leadership changes', 'Expansion'], N = 6;
  var round, right, history, cur, t0, busy;
  function deal() {
    var yes = Math.random() < 0.5, n = yes ? (Math.random() < 0.35 ? 3 : 2) : (Math.random() < 0.3 ? 0 : 1);
    var on = [0, 1, 2].sort(function () { return Math.random() - 0.5; }).slice(0, n);
    return { f: [0, 1, 2].map(function (i) { return on.indexOf(i) > -1; }), yes: yes };
  }
  function bar() {
    var h = ''; for (var i = 0; i < N; i++) h += '<i class="' + (history[i] === true ? 'ok' : history[i] === false ? 'no' : '') + '"></i>';
    return '<div class="bar" aria-hidden="true">' + h + '</div>';
  }
  function show(msg) {
    busy = false; cur = deal();
    g.innerHTML = bar() + '<div class="co"><p class="tag">Made up example</p><h3>Company ' + (round + 1) + ' of ' + N + '</h3><ul class="sig">' +
      SIGNALS.map(function (s, i) { return '<li><span>' + s + '</span><span class="' + (cur.f[i] ? 'y' : 'n') + '">' + (cur.f[i] ? 'Yes' : 'No') + '</span></li>'; }).join('') +
      '</ul></div><p class="fb">' + msg + '</p><div class="row"><button class="btn" type="button" data-send="0">Skip</button><button class="btn solid" type="button" data-send="1">Send email</button></div>';
  }
  function start() { round = 0; right = 0; history = []; t0 = 0; show('Two of three signals means send.'); }
  function pick(send) {
    if (busy || round >= N) return;
    busy = true; if (!t0) t0 = Date.now();
    var good = send === cur.yes, was = cur.yes; history[round] = good; if (good) right++; round++;
    g.querySelector('.co').classList.add(send ? 'r' : 'l');
    setTimeout(function () {
      if (round < N) { show(good ? 'Right call.' : was ? 'That one deserved an email.' : 'That one was noise.'); g.querySelector('[data-send="' + (send ? 1 : 0) + '"]').focus({ preventScroll: true }); }
      else end();
    }, reduce ? 0 : 260);
  }
  function end() {
    var secs = ((Date.now() - t0) / 1000).toFixed(1);
    var text = 'I qualified ' + right + ' of ' + N + ' made up companies correctly. Would you email them?';
    g.innerHTML = bar() + '<div class="co"><p class="tag">Your result</p><p class="score">' + right + '/' + N + '</p><p>Time from first call to last: ' + secs + ' seconds.</p></div><p class="fb" id="msg"></p><div class="row"><button class="btn solid" type="button" id="share">Share score</button><button class="btn" type="button" id="again">Play again</button></div>';
    document.getElementById('again').addEventListener('click', start);
    document.getElementById('share').addEventListener('click', function () {
      var url = location.href.split('#')[0], m = document.getElementById('msg');
      if (navigator.share) navigator.share({ text: text, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(function () { m.textContent = 'Score copied.'; }, function () { m.textContent = text; });
      else m.textContent = text;
    });
  }
  g.addEventListener('click', function (e) { var v = e.target.getAttribute('data-send'); if (v !== null) pick(v === '1'); });
  start();
})();
