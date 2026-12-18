(() => {
  const header = document.querySelector('.group-header');
  if (!header) return;
  const root = document.documentElement;
  const mobile = window.matchMedia('(max-width: 760px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let sectionNavigation;
  let backToTop;
  const measure = () => {
    root.style.setProperty('--group-header-height', (mobile.matches ? 0 : header.getBoundingClientRect().height) + 'px');
    root.style.setProperty('--section-navigation-height', (mobile.matches ? 0 : (sectionNavigation?.getBoundingClientRect().height || 0)) + 'px');
  };
  const updateBackToTop = () => {
    if (backToTop) backToTop.hidden = !mobile.matches || window.scrollY <= 320;
  };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(header);
  mobile.addEventListener('change', () => {
    measure();
    updateBackToTop();
  });
  document.addEventListener('DOMContentLoaded', () => {
    sectionNavigation = document.querySelector('.section-nav');
    if (sectionNavigation) observer.observe(sectionNavigation);
    backToTop = document.createElement('button');
    backToTop.type = 'button';
    backToTop.className = 'group-back-to-top';
    backToTop.hidden = true;
    backToTop.setAttribute('aria-label', 'Back to top');
    backToTop.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 12 6-6 6 6M12 6v13"/></svg><span>Top</span>';
    backToTop.addEventListener('click', () => {
      header.querySelector('a')?.focus({preventScroll: true});
      window.scrollTo({top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth'});
    });
    document.body.append(backToTop);
    window.addEventListener('scroll', updateBackToTop, {passive: true});
    window.addEventListener('pageshow', updateBackToTop);
    measure();
    updateBackToTop();
  }, {once: true});
})();
