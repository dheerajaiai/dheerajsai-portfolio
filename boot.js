// Runs before first paint (the site's security policy allows no inline script).
// Marks the page as scripted so reveal styles apply; if the page scripts have not arrived after 2.5 s, shows everything.
document.documentElement.classList.add('js');
setTimeout(() => {
  const c = document.documentElement.classList;
  if (!c.contains('js-ready')) c.add('js-safe');
}, 2500);
