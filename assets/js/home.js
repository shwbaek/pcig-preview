(() => {
  'use strict';
  const list = document.getElementById('news-list');
  const slides = [...list.children];
  if (slides.length < 2) return;

  const controls = document.querySelector('.news-controls');
  const count = controls.querySelector('.news-count');
  const play = document.getElementById('news-play');
  const more = document.getElementById('news-more');
  const previous = document.getElementById('news-prev');
  const next = document.getElementById('news-next');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  let visible = false;
  let expanded = false;
  let reading = false;
  let index = 0;
  let timer;

  function schedule() {
    clearTimeout(timer);
    const running = !paused && !expanded && visible && !document.hidden && !reading;
    list.setAttribute('aria-live', running ? 'off' : 'polite');
    if (running) timer = setTimeout(() => show(index + 1), 7000);
  }

  function label(button, text) {
    button.setAttribute('aria-label', text);
    button.title = text;
  }

  function show(position) {
    index = (position + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('current', i === index);
      slide.setAttribute('aria-hidden', String(!expanded && i !== index));
    });
    count.textContent = String(index + 1).padStart(2, '0') + ' / ' + slides.length;
    schedule();
  }

  function setPaused(value) {
    paused = value;
    play.classList.toggle('paused', paused);
    label(play, paused ? 'Play slideshow' : 'Pause slideshow');
    schedule();
  }

  function setExpanded(value) {
    expanded = value;
    list.classList.toggle('slideshow', !expanded);
    more.setAttribute('aria-expanded', String(expanded));
    label(more, expanded ? 'Back to slideshow' : 'Show all updates');
    count.hidden = previous.hidden = next.hidden = play.hidden = expanded;
    show(index);
  }

  previous.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  play.addEventListener('click', () => setPaused(!paused));
  more.addEventListener('click', () => setExpanded(!expanded));
  let touch;
  list.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  list.addEventListener('touchend', event => {
    if (!touch || expanded) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 2)) show(index + (dx < 0 ? 1 : -1));
    touch = null;
  });
  list.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') {
      reading = true;
      schedule();
    }
  });
  list.addEventListener('pointerleave', () => {
    reading = false;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => setPaused(reducedMotion.matches));
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    schedule();
  }, { threshold: .25 }).observe(list);

  setExpanded(false);
  setPaused(paused);
  controls.hidden = false;
})();
