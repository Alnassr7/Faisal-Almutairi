(() => {
  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;
  const nav = $('#nav'), menu = $('#menu'), langButton = $('#lang');
  root.classList.add('js');

  // Arabic lives in the HTML; English lives in data-en.
  const items = [...document.querySelectorAll('[data-en]')].map((el) => {
    const attr = el.tagName === 'META' ? 'content' : el.tagName === 'IMG' ? 'alt' : 'textContent';
    return { el, attr, ar: el[attr], en: el.dataset.en };
  });

  function setLanguage(lang) {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    items.forEach((item) => { item.el[item.attr] = item[lang]; });
    langButton.textContent = lang === 'ar' ? 'English' : 'العربية';
    langButton.lang = lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('lang', lang); } catch { /* storage unavailable */ }
  }

  let saved;
  try { saved = localStorage.getItem('lang'); } catch { /* storage unavailable */ }
  if (saved === 'en') setLanguage('en');
  langButton.addEventListener('click', () => setLanguage(root.lang === 'ar' ? 'en' : 'ar'));

  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
  }
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', () => toggleMenu(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });

  if (!('IntersectionObserver' in window)) {
    root.classList.remove('js');
    return;
  }
  const reveal = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add('show');
  }));
  // Observe sections: a fully clipped heading never reports as visible.
  const headings = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) e.target.querySelector('h2')?.classList.add('show');
  }), { threshold: 0.15 });
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    nav.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.hash === `#${e.target.id}`));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section').forEach((s) => { headings.observe(s); spy.observe(s); });
})();
