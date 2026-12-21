(() => {
  const rows = [...document.querySelectorAll('.publication-entry')];
  const groups = [...document.querySelectorAll('.publication-year')];
  const years = [...document.querySelectorAll('.year-nav a')];
  const search = document.getElementById('publication-search');
  const status = document.getElementById('publication-count');
  const empty = document.getElementById('publication-empty');
  const topic = document.getElementById('publication-topic');
  let year = 'all', active = null;
  const params = new URLSearchParams(location.search);
  const initialTopic = params.get('topic');
  if ([...topic.options].some(option => option.value === initialTopic)) {
    topic.value = initialTopic;
    year = 'all';
  }
  const selectedPaper = rows.find(row => row.dataset.paper === params.get('paper'));
  if (selectedPaper) {
    topic.value = 'all';
    search.value = selectedPaper.querySelector('h3').textContent;
    year = 'all';
  }
  const normalized = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const texts = new Map(rows.map(row => [row, normalized(row.querySelector('.publication-copy').textContent)]));
  function stop() {
    if (!active) return;
    const {video, control} = active;
    video.pause(); video.removeAttribute('src'); video.load(); video.remove();
    if (control.getAttribute('role') === 'button') control.setAttribute('aria-pressed', 'false');
    active = null;
  }
  async function play(media, control) {
    if (active?.media === media) return;
    stop();
    media.querySelector('.publication-preview-status').textContent = '';
    const video = document.createElement('video');
    video.className = 'publication-preview'; video.muted = true; video.playsInline = true; video.loop = true;
    video.setAttribute('aria-hidden', 'true');
    video.src = media.dataset.previewSrc;
    media.querySelector('.publication-visual').append(video);
    active = {video, control, media};
    if (control.getAttribute('role') === 'button') control.setAttribute('aria-pressed', 'true');
    try { await video.play(); } catch (_) {
      if (active?.video === video) {
        stop();
        media.querySelector('.publication-preview-status').textContent = 'Preview unavailable. See the project link.';
      }
    }
  }
  function render(paper = null) {
    stop();
    const terms = normalized(search.value.trim()).split(/\s+/).filter(Boolean);
    // A direct link identifies one paper, even when its title also matches a longer one.
    const matches = paper ? [paper] : rows.filter(row => (topic.value === 'all' || row.dataset.topics.split(' ').includes(topic.value)) && (year === 'all' || row.dataset.year === year) && terms.every(term => texts.get(row).includes(term)));
    const visible = new Set(matches);
    rows.forEach(row => { row.hidden = !visible.has(row); });
    groups.forEach(group => {
      const count = [...group.querySelectorAll('.publication-entry')].filter(row => !row.hidden).length;
      group.hidden = !count;
      group.querySelector('h2 span').textContent = `${count} publication${count === 1 ? '' : 's'}`;
    });
    years.forEach(link => link.setAttribute('aria-current', String(link.dataset.year === year)));
    status.textContent = `${matches.length} publication${matches.length === 1 ? '' : 's'}${year === 'all' ? ' · All years' : ' · ' + year}${topic.value === 'all' ? '' : ' · ' + topic.selectedOptions[0].textContent}`;
    empty.hidden = matches.length > 0;
  }
  years.forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); year = link.dataset.year; render();
  }));
  search.addEventListener('input', () => {
    year = 'all';
    render();
  });
  topic.addEventListener('change', () => { year = 'all'; render(); });
  const observer = new IntersectionObserver(entries => {
    if (active && entries.some(entry => entry.target === active.media && !entry.isIntersecting)) stop();
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.publication-media[data-preview-src]').forEach(media => {
    const visual = media.querySelector('.publication-visual');
    const link = visual.querySelector('a');
    const control = link || visual;
    let touchClick = false;
    if (!link) {
      control.tabIndex = 0;
      control.setAttribute('role', 'button');
      control.setAttribute('aria-pressed', 'false');
      control.setAttribute('aria-label', 'Video preview: ' + visual.querySelector('img').alt.replace(' — research illustration', ''));
    }
    control.title = 'Hover to preview. Tap or press Space to play or stop.';
    const toggle = () => active?.media === media ? stop() : play(media, control);
    observer.observe(media);
    visual.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !reducedMotion.matches) play(media, control);
    });
    visual.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && active?.media === media) stop();
    });
    visual.addEventListener('pointerdown', event => { touchClick = event.pointerType !== 'mouse'; });
    visual.addEventListener('click', event => {
      // Mouse clicks retain the original project link; touch toggles the preview.
      if (touchClick || (!link && reducedMotion.matches)) {
        event.preventDefault(); touchClick = false; toggle();
      }
    });
    visual.addEventListener('keydown', event => {
      if (event.key === ' ' || (event.key === 'Enter' && !link)) { event.preventDefault(); toggle(); }
      if (event.key === 'Escape' && active?.media === media) stop();
    });
    visual.addEventListener('focusout', event => {
      if (!visual.contains(event.relatedTarget) && active?.media === media) stop();
    });
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
  document.querySelector('.publication-tools').hidden = false;
  render(selectedPaper);
})();
