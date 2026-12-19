(function drawLight() {
  const map = document.querySelector('.research-overview');
  const toggle = document.querySelector('.preview-toggle');
  const viewer = document.querySelector('.video-viewer');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { PI, sin, cos, exp, hypot } = Math;
  const tau = 2 * PI;
  const ink = '#284457', blue = '#107c98', coral = '#db4c35', amber = '#e79c2e';
  const glass = ['#f2ffff', '#a1d9e7', '#f6ffff', '#76b1c6'];
  const alloy = ['#6f899c', '#39596f', '#193446'];
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const mix = (a, b, t) => a + (b - a) * t;
  const at = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const pulse = (x, w) => exp(-((x / w) ** 2));
  // Shared coordinates for five small optical sketches. Distances are illustrative.
  let ctx;
  function gradient(x1, y1, x2, y2, colors) {
    const fill = ctx.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }
  function shape(fill, stroke, width) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function path(points, stroke, width = 1.5, fill = null) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    if (fill) ctx.closePath();
    shape(fill, stroke, width);
  }
  function oval(x, y, rx, ry, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, tau);
    shape(fill, stroke, width);
  }
  function glow(x, y, r, color) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, color);
    fill.addColorStop(1, color + '00');
    oval(x, y, r, r, fill);
  }
  function spark(x, y, color, r = 3) {
    glow(x, y, r * 3.3, color);
    oval(x, y, r, r, '#fff', color, 1.5);
  }
  function shadow(x, y, width) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.11);
    glow(0, 0, width, '#b7c3c7');
    ctx.restore();
  }

  // White light disperses into rays with different refraction angles.
  function wavelength(t) {
    const palette = ['#ec3552', '#f66821', '#ffb719', '#78b523', '#0cb596', '#0397d1', '#385fce', '#793eae'];
    const start = [4, 105], face = [64, 78], tip = [96, 16], base = [34, 136], end = [158, 136];
    shadow(107, 139, 87);
    path([tip, [120, 8], [181, 125], end], ink, 1.2, gradient(104, 16, 168, 120, glass));
    path([base, [58, 126], [181, 125], end], '#4d8397', 1, '#81baca6b');
    path([base, tip, end], ink, 1.7, gradient(59, 67, 146, 120, ['#a6dce9', '#effcfe', '#c5e4ee', '#8cbbcd']));
    path([[41, 132], [96, 24], [151, 131]], '#ffffffdb', 2.5);
    path([start, face], '#557684', 7);
    path([start, face], '#fff', 4.5);
    const time = (t / 3 + 0.37) % 1;
    if (time < 0.25) spark(...at(start, face, time * 4), blue);
    const rays = range(8, i => {
      const y = 71 + 3.4 * i;
      return [[96 + (y - 16) * 62 / 120, y], [234, 83 + 9.6 * i]];
    });
    rays.forEach(([exit, out], i) => {
      if (i > 0) {
        const [prev, last] = rays[i - 1];
        path([face, prev, last, out, exit], null, 0, gradient(0, last[1], 0, out[1], [palette[i - 1] + 'ad', palette[i] + '9c']));
      }
    });
    rays.forEach(([exit, out], i) => {
      path([face, exit, out], palette[i], 1.7);
      if (time >= 0.25) {
        const p = time < 0.52 ? at(face, exit, (time - 0.25) / 0.27) : at(exit, out, (time - 0.52) / 0.48);
        oval(...p, 2.7, 2.7, '#fff', palette[i], 1.1);
      }
    });
    path([[119, 9], [181, 125]], '#47728288', 1);
    path([tip, end], '#ffffffa8', 1.4);
  }

  // A tunable phase profile converts planar fronts into converging arcs.
  function phase(t) {
    const focus = 184 + 31 * sin(t * tau / 6);
    const f = focus - 84;
    const spacing = 19;
    const advance = (t * 27) % spacing;
    shadow(86, 143, 43);
    path([[4, 80], [235, 80]], '#9dabb3', 1);
    path([[6, 26], [84, 26], [84, 134], [6, 134]], null, 0, gradient(6, 80, 84, 80, ['#99dcee11','#7dcce44d']));
    for (let x = 5 + advance; x < 80; x += spacing) {
      path([[x, 26], [x, 134]], '#267c9d', 2.4);
    }
    path([[84, 26], [focus, 80], [84, 134]], null, 0, gradient(84, 80, focus, 80, ['#5cbfd624', '#088da944', '#ffb3298c']));
    for (let i = -2; i <= 2; i++) path([[84, 80 + i * 27], [focus, 80]], '#167e985c', 1.2);
    const angle = Math.atan(54 / f);
    for (let r = f - advance; r > 2; r -= spacing) {
      path(range(25, k => {
        const phi = angle * (k / 12 - 1);
        return [focus - r * cos(phi), 80 + r * sin(phi)];
      }), '#046d90', 2.2);
    }
    path([[79, 21], [85, 18], [85, 138], [79, 142]], ink, 1.3, '#6f9db2');
    for (let k = -9; k <= 9; k++) {
      const y = k * 6.2;
      const h = 4 + 13 * (1 - (hypot(y, f) - f) / 22);
      ctx.fillStyle = gradient(84, 0, 84 + h, 0, ['#115a7c', '#73d6dc']);
      ctx.fillRect(84, 77.5 + y, h, 5);
    }
    path([[focus, 61], [focus, 99]], '#d57c34', 1.4);
    spark(focus, 80, amber, 5.5);
  }

  // Perpendicular field components take the two paths of a polarizing beam splitter.
  function polarization(t) {
    const angle = t * tau * 0.55;
    const pitch = 39;
    const wave = (x, y, n, dx, dy, ax, ay, offset, color) => {
      const points = range(n + 1, i => {
        const amp = 15 * sin((i + offset) * tau / pitch - angle);
        return [x + dx * i + ax * amp, y + dy * i + ay * amp];
      });
      for (let i = 0; i < n; i += 3) {
        path([[x + i * dx, y + i * dy], points[i]], color + '80', 1.3);
      }
      path(points, color, 2.5);
    };
    shadow(123, 143, 60);
    path([[5, 100], [232, 100]], '#778997', 1.2);
    path([[118, 100], [118, 4]], '#778997', 1.2);
    wave(8, 100, 78, 1, 0, 0, 1, 0, coral);
    wave(8, 100, 78, 1, 0, 0.9, -0.63, 0, blue);
    wave(150, 100, 81, 1, 0, 0, 1, 142, coral);
    wave(118, 68, 62, 0, -1, 0.96, -0.48, 142, blue);
    path([[86, 68], [102, 56], [166, 56], [150, 68]], ink, 1.2, '#c8e9f2ce');
    path([[150, 68], [166, 56], [166, 120], [150, 132]], ink, 1.2, '#8cbdceaa');
    path([[86, 68], [150, 68], [150, 132], [86, 132]], ink, 1.6, gradient(85, 68, 150, 132, glass));
    path([[86, 132], [150, 68]], '#316883', 3);
    path([[86, 100], [150, 100]], coral, 2.6);
    path([[86, 103], [118, 103], [118, 65]], blue, 2.6);
    const s = (t / 2.6 + 0.45) % 1;
    if (s < 0.5) spark(8 + 220 * s, 100, ink);
    else {
      spark(118 + 222 * (s - 0.5), 100, coral);
      spark(118, 100 - 185 * (s - 0.5), blue);
    }
  }
  // The horizontal spacing of the peaks tracks the round-trip travel time.
  function flight(t) {
    const x = 178 + 27 * cos(t * tau / 8);
    const progress = (t / 2.6 + 0.2) % 1;
    const peak = 38 + (x - 53) * 1.06;
    const delay = (peak - 38) / 190;
    shadow(34, 94, 33);
    shadow(x + 8, 98, 32);
    path([[8, 22], [25, 13], [60, 18], [42, 28]], ink, 1.4, '#83aaba');
    path([[8, 22], [42, 28], [42, 89], [8, 80]], ink, 1.5, gradient(8, 20, 40, 86, alloy));
    path([[42, 28], [60, 18], [60, 79], [42, 89]], ink, 1.6, '#496778');
    for (const y of [39, 67]) {
      oval(52, y, 7, 11, '#142736', '#9ebeca');
      oval(53, y, 4, 7, y === 39 ? '#ffbd5a' : '#4ec4c7');
    }
    for (let i = 0; i < 4; i++) path([[13 + i * 5, 33 + i], [13 + i * 5, 48 + i]], ink, 2.3);
    path([[x, 18], [x + 20, 6], [x + 20, 81], [x, 94]], ink, 1.5, gradient(x, 0, x + 20, 0, glass));
    path([[x + 20, 6], [x + 26, 11], [x + 26, 85], [x + 20, 81]], ink, 1, '#7795a6');
    path([[x, 94], [x + 20, 81], [x + 26, 85], [x + 6, 99]], ink, 1, '#88a7bc');
    const out = [57, 39], hit = [x, 52], back = [57, 67];
    path([out, hit], '#e79c2ea0', 2.4);
    path([hit, back], '#107c98a0', 2.4);
    const pos = progress / delay;
    if (pos < 1) {
      const going = pos < 0.5;
      const [a, b, u] = going ? [out, hit, pos * 2] : [hit, back, pos * 2 - 1];
      const c = going ? amber : blue;
      path([at(a, b, Math.max(0, u - 0.2)), at(a, b, u)], c, 5);
      spark(...at(a, b, u), c, 4.4);
    }
    glow(x, 52, 4 + 14 * pulse(pos - 0.5, 0.07), '#f49721');
    path([[11, 146], [231, 146], [225, 142]], '#839ba4', 1.3);
    for (let i = 16; i < 220; i += 16) path([[i, 146], [i, 150]], ink, 1);
    const height = u => 142 - 36 * pulse(u - 38, 6) - 26 * pulse(u - peak, 9);
    for (const [center, color, width] of [[38, amber, 22], [peak, blue, 32]]) {
      path(range(2 * width + 1, i => [center - width + i, height(center - width + i)]), color, 2.3, color + '28');
    }
    const mid = (48 + peak - 11) / 2;
    path([[48, 113], [mid - 13, 113]], ink, 1.2);
    path([[mid + 13, 113], [peak - 11, 113]], ink, 1.2);
    ctx.fillStyle = ink;
    ctx.font = '600 15px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Δt', mid, 118);
    for (const [u, s] of [[48, 1], [peak - 11, -1]]) path([[u + s * 5, 110], [u, 113], [u + s * 5, 116]], ink, 1.2);
    const tick = 38 + 190 * progress;
    oval(tick, height(tick), 3, 3, ink);
  }

  // Multiple illumination directions reveal the same surface. Render a
  // parametric torus with Lambertian shading and depth-sort its mesh faces.
  function torus(tilt, azimuth, light, mesh) {
    const n = mesh ? 42 : 28, m = mesh ? 18 : 12;
    const ct = cos(tilt), st = sin(tilt), ca = cos(azimuth), sa = sin(azimuth);
    const faces = [];
    const grid = range(n, i => {
      const u = i * tau / n;
      return range(m, j => {
        const v = j * tau / m, radius = 0.68 + 0.32 * cos(v);
        const x = radius * cos(u), y = radius * sin(u) * ct - 0.32 * sin(v) * st;
        const z = radius * sin(u) * st + 0.32 * sin(v) * ct;
        const nx = cos(v) * cos(u), ny = cos(v) * sin(u) * ct - sin(v) * st;
        const nz = cos(v) * sin(u) * st + sin(v) * ct;
        const shade = Math.max(0, (nx * ca - ny * sa) * light[0] + (nx * sa + ny * ca) * light[1] + nz * light[2]);
        return { x: x * ca - y * sa, y: x * sa + y * ca, z, shade };
      });
    });
    for (let i = 0; i < n; i++) {
      const a = grid[i], b = grid[(i + 1) % n];
      for (let j = 0; j < m; j++) {
        const k = (j + 1) % m;
        const quad = [a[j], b[j], b[k], a[k]];
        const z = quad.reduce((sum, v) => sum + v.z, 0);
        const shade = quad.reduce((sum, v) => sum + v.shade, 0) / 4;
        faces.push({ quad, z, shade });
      }
    }
    faces.sort((a, b) => a.z - b.z);
    for (const { quad, z, shade } of faces) {
      const value = 19 + 55 * shade + 1.8 * z;
      const fill = mesh ? `hsl(${193 - 18 * z},58%,${value}%)` : `hsl(205,14%,${value}%)`;
      path(quad.map(p => [p.x, p.y]), mesh ? '#c5fcfbad' : fill, mesh ? 0.01 : 0.05, fill);
    }
  }

  function renderTorus(tilt, azimuth, light, mesh, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    torus(tilt, azimuth, light, mesh);
    ctx.restore();
  }

  const lights = [[-0.84, -0.33, 0.43], [0.77, -0.51, 0.38], [0, 0.87, 0.49]];
  let measurements;
  function intensity(t) {
    if (!measurements) {
      measurements = document.createElement('canvas');
      measurements.width = 132;
      measurements.height = 480;
      const target = ctx;
      ctx = measurements.getContext('2d');
      ctx.scale(3, 3);
      lights.forEach((light, i) => renderTorus(0.68, -0.55, light, false, 22, 30 + 50 * i, 20));
      ctx = target;
    }
    ctx.drawImage(measurements, 0, 0, 44, 160);
    for (let i = 0; i < 3; i++) {
      const y = 30 + 50 * i;
      const amount = (t / 3 + 1 - i / 3) % 1;
      path([[46, y], [78, 80], [95, 80]], '#7597a4', 1.4);
      if (amount < 0.33) {
        oval(22, y, 21, 21, null, '#d99230', 1.6);
        spark(...at([46, y], [78, 80], amount * 3), amber, 2.8);
      }
    }
    shadow(161, 147, 74);
    renderTorus(0.68 + 0.32 * sin(t * tau / 7), -0.55 + 0.45 * sin(t * tau / 9), [-0.45, -0.68, 0.57], true, 162, 80, 69);
  }

  const renderers = [wavelength, phase, polarization, flight, intensity];
  const nodes = [...map.querySelectorAll('.map-node')];
  const canvases = nodes.map(node => node.querySelector('canvas'));
  const caption = document.querySelector('.map-toolbar p');
  const intro = caption.textContent;
  const wide = matchMedia('(min-width: 761px)');
  function describe() {
    const current = nodes.find(node => node.matches(':hover')) ||
      nodes.find(node => node.matches(':focus-visible'));
    caption.textContent = wide.matches && current ? current.querySelector('.sr-only').textContent : intro;
  }
  for (const node of nodes) {
    node.addEventListener('pointerenter', describe);
    node.addEventListener('pointerleave', describe);
    node.addEventListener('focus', describe);
    node.addEventListener('blur', describe);
  }
  wide.addEventListener('change', describe);
  const contexts = canvases.map(c => c.getContext('2d'));
  if (contexts.some(c => !c)) return;
  function draw(t) {
    contexts.forEach((context, i) => {
      ctx = context;
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.clearRect(0, 0, 240, 160);
      renderers[i](t);
    });
  }

  let enabled = !reduced.matches;
  let visible = false;
  let elapsed = 0.85;
  let previous = 0;
  let frame;
  function loop(now) {
    if (now - previous >= 1000 / 25) {
      elapsed += Math.min(now - previous, 80) / 1000;
      draw(elapsed);
      previous = now;
    }
    frame = requestAnimationFrame(loop);
  }
  function update() {
    cancelAnimationFrame(frame);
    toggle.textContent = enabled ? 'Pause animation' : 'Play animation';
    toggle.classList.toggle('paused', !enabled);
    if (enabled && visible && !document.hidden && !viewer.open) {
      previous = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }
  draw(elapsed);
  map.classList.add('illustrated');
  toggle.hidden = false;
  toggle.addEventListener('click', () => { enabled = !enabled; update(); });
  reduced.addEventListener('change', () => { enabled = !reduced.matches; update(); });
  document.addEventListener('visibilitychange', update);
  viewer.addEventListener('toggle', update);
  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    update();
  }).observe(map);
})();
