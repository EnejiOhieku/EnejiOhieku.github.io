// Project filter and videos that load only when asked for.
const filters = document.querySelectorAll('[data-filter]');
for (const b of filters) b.addEventListener('click', () => {
  for (const o of filters) o.setAttribute('aria-pressed', o === b);
  for (const li of document.querySelectorAll('[data-area]')) li.hidden = b.dataset.filter !== 'all' && !li.dataset.area.split(' ').includes(b.dataset.filter);
});

for (const a of document.querySelectorAll('[data-youtube]')) a.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.youtube}?autoplay=1`;
  f.title = a.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.className = 'yt'; a.replaceWith(f); f.focus();
});
