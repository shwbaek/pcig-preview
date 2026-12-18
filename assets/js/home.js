(() => {
  'use strict';
  document.querySelectorAll('.work-media video').forEach(video => {
    const showMediaError = () => { if (video.querySelector('source').hasAttribute('src')) video.parentElement.querySelector('.work-error').hidden = false; };
    video.addEventListener('error', showMediaError);
    video.querySelector('source').addEventListener('error', showMediaError);
  });
  // Collapse the news list to what fits beside the hero copy (at least 3 rows); the button reveals the rest.
  const more = document.getElementById('news-more');
  const rows = [...document.querySelectorAll('.news-row')];
  const copy = document.querySelector('.hero-copy');
  const aside = document.querySelector('.home-news');
  const collapsedLabel = more.textContent;
  let older = [];
  function collapse() {
    if (more.getAttribute('aria-expanded') === 'true') return;
    rows.forEach(row => { row.hidden = false; });
    more.hidden = false;
    let n = Math.min(5, rows.length);
    rows.forEach((row, i) => { row.hidden = i >= n; });
    const spaces = document.querySelector('.news-spaces');
    const stacked = !copy || !aside || matchMedia('(max-width: 820px)').matches;
    const fits = () => ((spaces || more).getBoundingClientRect().bottom - aside.getBoundingClientRect().top) <= copy.getBoundingClientRect().height;
    if (stacked) n = Math.min(3, rows.length);
    else while (n > 3 && !fits()) { n--; rows[n].hidden = true; }
    rows.forEach((row, i) => { row.hidden = i >= n; });
    older = rows.slice(n);
    more.hidden = older.length === 0;
  }
  collapse();
  window.addEventListener('resize', collapse);
  more.addEventListener('click', () => {
    const expanded = more.getAttribute('aria-expanded') !== 'true';
    older.forEach(row => { row.hidden = !expanded; });
    more.setAttribute('aria-expanded', String(expanded));
    more.textContent = expanded ? 'Show fewer updates ↑' : collapsedLabel;
  });
})();
