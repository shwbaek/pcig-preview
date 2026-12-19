(function videoResearch() {
  const map = document.querySelector('.research-overview');
  const nodes = [...map.querySelectorAll('.map-node')];
  const panels = nodes.map(node => document.getElementById(node.hash.slice(1)));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 760px)');

  // Older bookmarks may refer to an anchor inside a panel.
  function select(hash) {
    const target = document.getElementById(hash.slice(1))?.closest('.research-area');
    const active = target || panels[0];
    panels.forEach((panel, index) => {
      panel.hidden = panel !== active;
      if (panel === active) nodes[index].setAttribute('aria-current', 'location');
      else nodes[index].removeAttribute('aria-current');
    });
    return active;
  }

  nodes.forEach((node, index) => {
    node.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (location.hash !== node.hash) history.pushState(null, '', node.hash);
      const active = select(node.hash);
      // Keep the map in view when there's already room for the selected topic.
      const y = active.getBoundingClientRect().top;
      const behavior = reducedMotion.matches ? 'instant' : 'smooth';
      if (mobile.matches) {
        active.querySelector('h2').tabIndex = -1;
        active.querySelector('h2').focus({ preventScroll: true });
        active.scrollIntoView({ block: 'start', behavior });
      } else if (y > innerHeight - 210) {
        map.scrollIntoView({ block: 'start', behavior });
      }
    });
    node.addEventListener('keydown', event => {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[event.key];
      if (!step || event.metaKey || event.altKey || event.ctrlKey) return;
      event.preventDefault();
      nodes[(index + step + nodes.length) % nodes.length].focus();
    });
  });
  select(location.hash);
  window.addEventListener('hashchange', () => {
    if (location.hash !== '#overview') select(location.hash);
  });

  const viewer = document.querySelector('.video-viewer');
  const player = viewer.querySelector('video');
  const error = viewer.querySelector('p');
  const toggle = document.querySelector('.preview-toggle');
  const previews = map.querySelectorAll('video');
  let enabled = !reducedMotion.matches && !navigator.connection?.saveData;
  let visible = true;

  function updatePreviews() {
    const play = enabled && visible && !document.hidden && !viewer.open;
    toggle.textContent = enabled ? 'Pause videos' : 'Play videos';
    toggle.classList.toggle('paused', !enabled);
    previews.forEach(video => {
      if (!play) {
        video.pause();
        return;
      }
      if (!video.src) video.src = video.dataset.src;
      video.muted = true;
      video.play().catch(reason => {
        if (reason.name === 'NotAllowedError' && enabled) {
          enabled = false;
          updatePreviews();
        }
      });
    });
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    updatePreviews();
  });
  reducedMotion.addEventListener('change', () => {
    enabled = !reducedMotion.matches && !navigator.connection?.saveData;
    updatePreviews();
  });
  document.addEventListener('visibilitychange', updatePreviews);
  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    updatePreviews();
  }).observe(map);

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
    updatePreviews();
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
    updatePreviews();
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
  panels.forEach(panel => {
    const button = panel.querySelector('.feature-video');
    const item = panel.querySelector(`[data-paper="${button.dataset.demo}"][data-clip]`);
    if (!item) return;
    button.hidden = false;
    button.addEventListener('click', () => showClip(item));
  });
})();
