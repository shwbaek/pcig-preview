(function researchVideos() {
  const viewer = document.querySelector('.video-viewer');
  const player = viewer.querySelector('video');
  const error = viewer.querySelector('p');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const previews = document.querySelectorAll('.feature-video video');
  const stopPreviews = () => previews.forEach(video => video.pause());
  document.addEventListener('visibilitychange', stopPreviews);
  reduced.addEventListener('change', stopPreviews);

  function showClip(item) {
    const paper = item.querySelector('.paper-title');
    viewer.querySelector('h2').textContent = paper.textContent;
    const link = viewer.querySelector('a');
    link.href = paper.href;
    link.textContent = paper.hostname === 'arxiv.org' ? 'View on arXiv ↗' : 'Project page ↗';
    player.setAttribute('aria-label', paper.textContent);
    error.hidden = true;
    player.hidden = false;
    player.src = item.dataset.clip;
    viewer.showModal();
    stopPreviews();
    // Native controls remain available if autoplay is disabled.
    player.play().catch(() => {});
  }
  player.addEventListener('error', () => {
    if (!viewer.open) return;
    player.hidden = true;
    error.hidden = false;
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    player.pause();
    player.removeAttribute('src');
    player.load();
  });

  document.querySelectorAll('[data-clip]').forEach(item => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'clip-button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', 'Watch video: ' + item.querySelector('a').textContent);
    button.innerHTML = '<span class="play-icon" aria-hidden="true"></span>';
    button.addEventListener('click', () => showClip(item));
    item.append(button);
  });
  document.querySelectorAll('.feature-video').forEach(link => {
    const item = link.closest('.research-area').querySelector(`[data-paper="${link.dataset.demo}"][data-clip]`);
    if (!item) return;
    const preview = link.querySelector('video');
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !reduced.matches && !viewer.open) {
        preview.muted = true;
        preview.play().catch(() => {});
      }
    });
    link.addEventListener('pointerleave', () => preview.pause());
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      showClip(item);
    });
  });
})();
