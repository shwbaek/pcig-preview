const seminarDate = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
document.querySelectorAll('.sem-badge[data-upcoming-through]').forEach(badge => {
  if (badge.dataset.upcomingThrough < seminarDate) badge.remove();
});
// Google Sites injects a base URL; keep section links inside the current embed.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const destination = document.getElementById(link.getAttribute('href').slice(1));
  if (!destination) return;
  event.preventDefault();
  // scrollIntoView also scrolls ancestor frames, hiding the entire embed header.
  // Move only this document, preserving the same sticky-header/section offsets.
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const margin = parseFloat(getComputedStyle(destination).scrollMarginTop) || 0;
  const top = window.scrollY + destination.getBoundingClientRect().top - padding - margin;
  window.scrollTo({top: Math.max(0, top), behavior: 'auto'});
  if (!destination.hasAttribute('tabindex')) destination.setAttribute('tabindex', '-1');
  destination.focus({preventScroll: true});
});
