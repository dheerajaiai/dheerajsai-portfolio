// The Samineni Review · SCOUT brief switcher: accessible tabs, the momentum arc fills and the score counts to each brief.
(() => {
  const root = document.querySelector('.bs');
  if (!root) return;
  const reduce = (window.X && window.X.reduce) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));

  const paint = (panel, animate) => {
    const box = panel.querySelector('.bs__score');
    const target = +box.dataset.score;
    const arc = panel.querySelector('.bs__arc--on');
    const n = panel.querySelector('.bs__n');
    arc.style.strokeDashoffset = 100;
    requestAnimationFrame(() => requestAnimationFrame(() => { arc.style.strokeDashoffset = 100 - target; }));
    if (!animate || reduce) { n.textContent = target; return; }
    const t0 = performance.now(), dur = 900;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      n.textContent = Math.round(target * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const select = (i, focus) => {
    tabs.forEach((t, j) => {
      const on = i === j;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      panels[j].hidden = !on;
      panels[j].classList.toggle('is-in', on && !reduce);
    });
    if (focus) tabs[i].focus();
    paint(panels[i], true);
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (k) { e.preventDefault(); select((i + k + tabs.length) % tabs.length, true); }
      else if (e.key === 'Home') { e.preventDefault(); select(0, true); }
      else if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
    });
  });

  // First paint when the widget scrolls into view.
  new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting) { paint(panels[0], true); o.disconnect(); }
  }, { threshold: 0.35 }).observe(root);
})();
