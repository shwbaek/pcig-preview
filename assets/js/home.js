(() => {
  'use strict';
  // Collapse the news list to what fits beside the hero copy (at least 3 rows); the button reveals the rest.
  const more = document.getElementById('news-more');
  const rows = [...document.querySelectorAll('.news-row')];
  const copy = document.querySelector('.hero-copy');
  const spaces = document.querySelector('.news-spaces');
  const collapsedLabel = more.textContent;
  function collapse() {
    if (more.getAttribute('aria-expanded') === 'true') return;
    const stacked = matchMedia('(max-width: 820px)').matches;
    let n = Math.min(stacked ? 3 : 5, rows.length);
    more.hidden = false;
    rows.forEach((row, i) => { row.hidden = i >= n; });
    const fits = () => spaces.getBoundingClientRect().bottom <= copy.getBoundingClientRect().bottom + 1;
    while (n > 3 && !fits()) rows[--n].hidden = true;
    more.hidden = n === rows.length;
  }
  collapse();
  document.fonts.ready.then(collapse);
  window.addEventListener('resize', collapse);
  more.addEventListener('click', () => {
    const expanded = more.getAttribute('aria-expanded') !== 'true';
    more.setAttribute('aria-expanded', String(expanded));
    more.textContent = expanded ? 'Show fewer updates ↑' : collapsedLabel;
    if (expanded) rows.forEach(row => { row.hidden = false; });
    else collapse();
  });
})();
