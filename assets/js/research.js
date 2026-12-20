(() => {
  const viewer = document.querySelector('.video-viewer');
  const player = viewer.querySelector('video');
  const still = viewer.querySelector('img');
  const paper = viewer.querySelector('.viewer-paper');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function showPreview(tile, citation) {
    const image = tile.querySelector('img');
    viewer.querySelector('h2').textContent = image.alt;
    viewer.querySelector('.viewer-venue').textContent = tile.dataset.venue;
    viewer.querySelector('.viewer-entry').href = tile.href;
    paper.href = citation.href;
    paper.textContent = tile.dataset.linkLabel + ' ↗';
    still.src = image.src;
    still.hidden = !!tile.dataset.clip;
    player.hidden = !tile.dataset.clip;
    viewer.showModal();
    if (!player.hidden) {
      player.setAttribute('aria-label', image.alt);
      player.poster = image.src;
      player.src = tile.dataset.clip;
      if (!reduced.matches) player.play().catch(() => {});
    }
  }

  player.addEventListener('error', () => {
    player.hidden = true;
    still.hidden = false;
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    player.pause();
    player.removeAttribute('src');
    player.load();
  });

  document.querySelectorAll('.mosaic a').forEach(tile => {
    const citation = tile.closest('.map-node').querySelector(`.citation[data-paper="${tile.dataset.paper}"]`);
    if (!citation) return;
    // Keep each method visually connected to its image in the mosaic.
    for (const [source, peer] of [[tile, citation], [citation, tile]]) {
      const sync = () => peer.classList.toggle('paired', source.matches(':hover, :focus-visible'));
      for (const type of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
        source.addEventListener(type, sync);
      }
    }
    if (!viewer.showModal) return;
    tile.setAttribute('aria-haspopup', 'dialog');
    tile.setAttribute('aria-label', 'Preview ' + tile.title);
    tile.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPreview(tile, citation);
    });
  });
})();
