// One muted player per research area. The original links also work without JS.
(() => {
  'use strict';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.media-board').forEach(board => {
    const feature = board.querySelector('.board-feature');
    const video = feature.querySelector('video');
    const button = feature.querySelector('.preview-toggle');
    const clips = [...board.querySelectorAll('a[data-clip]')];
    const failed = new Set();
    let index = 0;
    let visible = false;
    let pendingNext = false;
    let paused = reducedMotion.matches;
    video.muted = true;

    function setPlaying(playing) {
      button.classList.toggle('is-playing', playing);
      button.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + button.dataset.area + ' preview');
    }

    function sync() {
      if (paused || !visible || document.hidden || button.hidden) {
        video.pause();
        setPlaying(false);
        return;
      }
      if (pendingNext) {
        // Keep a link in place while it has keyboard focus or is being pressed.
        if (board.querySelector('a:focus-visible, a:active')) return;
        swapClip();
        pendingNext = false;
      }
      if (video.getAttribute('src') !== clips[index].dataset.clip || video.ended) {
        video.src = clips[index].dataset.clip;
      }
      video.play().catch(error => {
        // The browser can require a tap. Keep the play button and still image.
        if (error.name === 'NotAllowedError') {
          paused = true;
          setPlaying(false);
        }
      });
    }

    function swapClip() {
      // Move the whole link so each paper stays paired with its poster and title.
      const current = clips[index];
      do { index = (index + 1) % clips.length; } while (failed.has(clips[index]));
      const next = clips[index];
      video.classList.remove('is-visible');
      if (current !== next) {
        next.replaceWith(current);
        feature.prepend(next);
        next.append(video);
      }
    }

    function advance() {
      pendingNext = true;
      sync();
    }

    video.addEventListener('playing', () => {
      video.classList.add('is-visible');
      setPlaying(true);
    });
    video.addEventListener('ended', advance);
    video.addEventListener('error', () => {
      failed.add(clips[index]);
      if (failed.size < clips.length) advance();
      else {
        video.classList.remove('is-visible');
        button.hidden = true;
      }
    });
    button.hidden = false;
    button.addEventListener('click', () => {
      paused = !paused;
      sync();
    });
    board.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        paused = true;
        sync();
      }
    });
    for (const event of ['focusout', 'pointerup', 'pointercancel']) {
      board.addEventListener(event, () => {
        if (pendingNext) requestAnimationFrame(sync);
      });
    }
    reducedMotion.addEventListener('change', () => {
      paused = reducedMotion.matches;
      sync();
    });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(feature);
  });

  // Area demonstrations have native controls and a matching project caption.
  document.querySelectorAll('.research-media video').forEach(video => {
    let visible = false;
    let manualPause = false;
    const captions = [...video.parentElement.querySelectorAll('.demo-caption')];
    if (captions.length > 1) {
      video.loop = false;
      const first = captions[0];
      first.dataset.src = video.getAttribute('src');
      first.dataset.label = video.getAttribute('aria-label');
      let current = 0;
      const advance = () => {
        if (captions[current].querySelector('a:focus-visible, a:active')) return;
        captions[current].hidden = true;
        current = (current + 1) % captions.length;
        const next = captions[current];
        next.hidden = false;
        video.removeAttribute('poster');
        video.setAttribute('aria-label', next.dataset.label);
        video.src = next.dataset.src;
        sync();
      };
      video.addEventListener('ended', advance);
      for (const event of ['focusout', 'pointerup', 'pointercancel']) {
        video.parentElement.addEventListener(event, () => {
          requestAnimationFrame(() => { if (video.ended) advance(); });
        });
      }
    }
    function sync() {
      if (!visible || document.hidden) {
        video.pause();
      } else if (!manualPause && !reducedMotion.matches && video.muted) {
        video.play().catch(() => {}); // Native play remains available.
      }
    }
    video.addEventListener('pause', () => {
      if (visible && !document.hidden && !video.ended) manualPause = true;
    });
    video.addEventListener('play', () => { manualPause = false; });
    video.addEventListener('error', () => {
      video.parentElement.querySelector('.media-error').hidden = false;
    });
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) video.pause();
      else sync();
    });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(video);
  });
})();
