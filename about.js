// More about me: flipping board letters, section reveals and India clock. The page is complete without it.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clock = document.querySelector('[data-clock]');
  function tick() { clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date()) + ' India'; }
  tick(); setInterval(tick, 30000);

  if (reduce || !('IntersectionObserver' in window)) return;

  // Split flap: each letter cycles, then lands, left to right
  var SET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function flip(el, delay) {
    var text = el.textContent, start = null;
    el.setAttribute('aria-label', text);
    el.style.minWidth = el.offsetWidth + 'px'; el.style.display = 'inline-block';
    function step(now) {
      if (start === null) start = now + delay;
      var done = Math.max(0, Math.floor((now - start) / 55));
      el.textContent = text.split('').map(function (ch, i) { return i < done || ch === ' ' ? ch : SET[(Math.random() * 26) | 0]; }).join('');
      if (done < text.length) requestAnimationFrame(step); else el.textContent = text;
    }
    requestAnimationFrame(step);
  }
  var rows = new IntersectionObserver(function (list) {
    list.filter(function (e) { return e.isIntersecting; }).forEach(function (e, n) {
      rows.unobserve(e.target);
      e.target.querySelectorAll('.flap').forEach(function (f) { flip(f, n * 90); });
    });
  }, { threshold: 0.5 });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    document.querySelectorAll('.board tbody tr').forEach(function (r) { rows.observe(r); });
  });

  document.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('[data-in]').forEach(function (s) { io.observe(s); });
})();
