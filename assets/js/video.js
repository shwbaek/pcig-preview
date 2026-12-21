// Research cards keep their poster and paper link even if a preview cannot play.
(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;

  document.querySelectorAll('.board-feature').forEach(feature => {
    const video = feature.querySelector('video');
    const button = feature.querySelector('.preview-toggle');
    const link = feature.querySelector('.board-tile');
    const firstFrame = video.hasAttribute('data-first-frame');
    let manual = false;

    function load() {
      if (video.hasAttribute('src')) return;
      video.muted = true;
      video.src = video.dataset.src;
      video.load();
    }

    function showState(playing) {
      button.classList.toggle('is-playing', playing);
      button.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + button.dataset.area + ' preview');
      video.classList.toggle('is-visible', playing || (firstFrame && video.readyState >= 2));
    }

    function stop() {
      if (active !== stop) return;
      active = null;
      manual = false;
      video.pause();
      showState(false);
    }

    function play(fromButton) {
      if (active === stop) return;
      if (active) active();
      active = stop;
      manual = fromButton;
      load();
      video.play().catch(error => {
        if (error.name !== 'AbortError') stop();
      });
    }

    video.addEventListener('playing', () => showState(true));
    video.addEventListener('pause', () => { if (video.paused) stop(); });
    video.addEventListener('loadeddata', () => showState(!video.paused));
    video.addEventListener('error', () => {
      stop();
      video.classList.remove('is-visible');
      button.hidden = true;
    });
    button.hidden = false;
    button.addEventListener('click', () => active === stop ? stop() : play(true));
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !reducedMotion.matches) play(false);
    });
    feature.addEventListener('pointerleave', () => { if (!manual) stop(); });
    feature.addEventListener('keydown', event => { if (event.key === 'Escape') stop(); });

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
      else if (firstFrame) load();
    });
    observer.observe(feature);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && active) active();
  });
})();
