// ONYX card: type a name, pick a level, tilt it with the pointer. Nothing typed leaves the page.
(() => {
  const root = document.getElementById('onyx');
  if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const card = root.querySelector('.oc'), name = card.querySelector('[data-name]'), lvl = card.querySelector('[data-lvl]');
  const ticks = [...card.querySelectorAll('.oc__ticks i')], input = document.getElementById('onyx-name');
  const btns = [...root.querySelectorAll('[data-l]')];
  const label = () => card.setAttribute('aria-label', `ONYX card, ${lvl.textContent} level, name on card: ${name.textContent}`);
  const sweep = () => { if (reduce) return; card.classList.remove('is-sweep'); void card.offsetWidth; card.classList.add('is-sweep'); };
  const fill = (m) => ticks.forEach((t, i) => { t.style.transitionDelay = reduce ? '0s' : `${(i < m ? i : 0) * 0.022}s`; t.classList.toggle('on', i < m); });

  input.addEventListener('input', () => { name.textContent = input.value.trim() || 'Your Name'; label(); });
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((x) => x.setAttribute('aria-pressed', x === b));
    card.dataset.level = b.dataset.l;
    lvl.textContent = b.querySelector('b').textContent;
    fill(+b.dataset.m); sweep(); label();
  }));
  label();

  // It rises once, then the eighteen months fill in.
  let live = false;
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    card.classList.add('is-in');
    setTimeout(() => { fill(+btns.find((b) => b.getAttribute('aria-pressed') === 'true').dataset.m); sweep(); live = true; if (fine && !reduce) card.style.transition = 'opacity 0.7s'; }, reduce ? 0 : 1000);
  }, { threshold: 0.3 }).observe(card.parentElement);

  if (!fine || reduce) return;
  let tx = 0, ty = 0, x = 0, y = 0, on = false;
  const loop = () => {
    x += (tx - x) * 0.09; y += (ty - y) * 0.09;
    card.style.transform = `rotateX(${9 - y * 12}deg) rotateY(${-15 + x * 20}deg) rotate(2deg)`;
    card.style.setProperty('--mx', `${50 - x * 60}%`);
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.002) requestAnimationFrame(loop); else on = false;
  };
  const go = () => { if (live && !on) { on = true; requestAnimationFrame(loop); } };
  root.addEventListener('pointermove', (e) => { const r = root.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5; go(); }, { passive: true });
  root.addEventListener('pointerleave', () => { tx = ty = 0; go(); });
})();
