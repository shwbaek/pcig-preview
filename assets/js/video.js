// Keep research movies idle until their part of the page is visible.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const videos = [...document.querySelectorAll('video[data-lazy-video]')];
  function load(video) {
    const source = video.querySelector('source[data-src]');
    if (source) {
      const error = video.parentElement.querySelector('.media-error, .work-error');
      if (error) {
        error.hidden = true;
        const showError = () => { error.hidden = false; };
        video.addEventListener('error', showError, {once: true});
        source.addEventListener('error', showError, {once: true});
      }
      source.src = source.dataset.src; delete source.dataset.src; video.load();
    }
  }
  function update(video) {
    if (video.dataset.visible === 'true' && !document.hidden) {
      load(video);
      if (!reduced.matches && video.dataset.userPaused !== 'true') {
        video.muted = true;
        video.play().catch(() => {});
      }
    } else if (!video.paused) {
      video.dataset.autoPaused = 'true';
      video.pause();
    }
  }
  videos.forEach(video => {
    video.addEventListener('pause', () => {
      if (video.dataset.autoPaused === 'true') delete video.dataset.autoPaused;
      else if (!video.ended) video.dataset.userPaused = 'true';
    });
    video.addEventListener('play', () => { delete video.dataset.userPaused; });
    // Native controls remain usable with reduced motion enabled.
    video.addEventListener('pointerdown', () => load(video), {once: true});
    video.addEventListener('keydown', () => load(video), {once: true});
  });
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    entry.target.dataset.visible = String(entry.isIntersecting);
    update(entry.target);
  }), {threshold: 0.05});
  videos.forEach(video => observer.observe(video));
  document.addEventListener('visibilitychange', () => videos.forEach(update));
})();
