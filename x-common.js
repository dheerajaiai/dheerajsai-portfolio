// Shared page behaviour. No inline styles: the security policy forbids them.
// Smooth scroll, reveals, the word fill, counters, the dots, fit-to-width type and copy email.
(() => {
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const X = (window.X = { reduce, fine, lenis: null });

  // Type that spans its container exactly. Measured at 100px, then scaled.
  const fits = [...document.querySelectorAll('[data-fit]')];
  X.fit = () => fits.forEach((el) => {
    el.style.fontSize = '100px';
    const w = el.scrollWidth, box = el.parentElement.clientWidth;
    if (w) el.style.fontSize = `${(100 * box) / w}px`;
  });
  if (fits.length) {
    X.fit();
    document.fonts && document.fonts.ready.then(() => { X.fit(); window.ScrollTrigger && ScrollTrigger.refresh(); });
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(X.fit, 120); });
  }

  // Smooth scroll, synced to GSAP when it is on the page.
  if (!reduce && window.Lenis) {
    const lenis = (X.lenis = new Lenis({ lerp: 0.09, smoothWheel: true }));
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href'), el = id.length > 1 && document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { duration: 1.4 });
      history.pushState(null, '', id);
    });
  }

  // Things arrive once as they enter.
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  doc.classList.add('js-ready');

  // Counters count up once.
  document.querySelectorAll('[data-count]').forEach((n) => {
    if (reduce) return;
    const target = Number(n.dataset.count), pre = n.dataset.pre || '';
    n.textContent = pre + '0';
    new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      const t0 = performance.now(), dur = Number(n.dataset.dur || 1400);
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        n.textContent = pre + Math.round(target * e);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 }).observe(n);
  });

  // CODE-AI: one dot per email, the 3 deals light in turn.
  document.querySelectorAll('[data-dots]').forEach((box) => {
    const lit = new Set(box.dataset.lit.split(',').map(Number)), on = [];
    const f = document.createDocumentFragment();
    for (let i = 0; i < Number(box.dataset.dots); i++) {
      const d = document.createElement('i');
      if (lit.has(i)) { d.className = 'on'; on.push(d); }
      f.appendChild(d);
    }
    box.appendChild(f);
    if (reduce) { box.classList.add('is-lit'); return; }
    on.forEach((d, k) => { d.style.transitionDelay = `${0.3 + k * 0.45}s`; });
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { box.classList.add('is-lit'); o.disconnect(); } }, { threshold: 0.5 }).observe(box);
  });

  // The note: words fill in as they cross the screen.
  document.querySelectorAll('[data-words]').forEach((q) => {
    const wrap = (node) => {
      for (const c of [...node.childNodes]) {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) f.appendChild(document.createTextNode(p));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; f.appendChild(s); }
          });
          c.replaceWith(f);
        } else if (c.nodeType === 1) wrap(c);
      }
    };
    wrap(q);
    const words = [...q.querySelectorAll('.w')];
    if (reduce) { words.forEach((w) => w.classList.add('is-on')); return; }
    let ticking = false;
    const paint = () => {
      ticking = false;
      const r = q.getBoundingClientRect();
      const p = (innerHeight * 0.78 - r.top) / (r.height + innerHeight * 0.3);
      const k = Math.round(Math.max(0, Math.min(1, p)) * words.length);
      words.forEach((w, i) => w.classList.toggle('is-on', i < k));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    paint();
  });

  // Copy email.
  const status = document.getElementById('copy-status');
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('[data-copy-label]');
    const idle = label ? label.textContent : '';
    btn.addEventListener('click', async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(btn.dataset.copy); } catch { ok = false; }
      const msg = ok ? 'Email address copied' : btn.dataset.copy;
      btn.dataset.copied = '';
      if (label) label.textContent = ok ? 'Copied' : btn.dataset.copy;
      if (btn.hasAttribute('data-icon')) btn.setAttribute('aria-label', msg);
      if (status) status.textContent = msg;
      clearTimeout(btn._t);
      btn._t = setTimeout(() => {
        delete btn.dataset.copied;
        if (label) label.textContent = idle;
        if (btn.hasAttribute('data-icon')) btn.setAttribute('aria-label', 'Copy email address');
      }, 2200);
    });
  });

  // A small ring that trails the pointer and names what a link does.
  const ring = document.querySelector('.cursor');
  if (ring && fine && !reduce) {
    const tag = ring.querySelector('span');
    let x = -100, y = -100, cx = x, cy = y;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; doc.classList.add('has-cursor'); }, { passive: true });
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      ring.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest && e.target.closest('a, button, summary, [data-cursor]');
      ring.classList.toggle('is-big', !!t);
      if (tag) tag.textContent = (t && t.dataset.cursor) || '';
    });
  }
})();
