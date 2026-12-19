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
    // Show representative long and short waves along the prism's output rays.
    const colors = ['#df3844', '#f66821', '#ffb719', '#78b523', '#0cb596', '#0397d1', '#385fce', '#793eae'];
    const start = [3, 103], face = [48, 80], tip = [81, 5], base = [20, 143], end = [142, 143];
    shadow(91, 146, 82);
    path([tip, [102, -3], [163, 133], end], ink, 1.2, gradient(104, 16, 168, 120, glass));
    path([base, [42, 133], [163, 133], end], '#4d8397', 1, '#81baca6b');
    path([base, tip, end], ink, 1.7, gradient(32, 67, 124, 120, ['#a6dce9', '#effcfe', '#c5e4ee', '#8cbbcd']));
    path([[26, 139], [81, 13], [136, 139]], '#ffffffdb', 2.2);
    path([start, face], '#557684', 7);
    path([start, face], '#fff', 4.5);
    const progress = (t / 3 + 0.37) % 1;
    if (progress < 0.2) spark(...at(start, face, progress * 5), blue);
    const rays = colors.map((color, i) => {
      const y = 66 + 2.6 * i;
      return [[81 + (y - 5) * 61 / 138, y], [234, 74 + 11.7 * i]];
    });
    rays.forEach(([exit, out], i) => {
      if (!i) return;
      const [prev, last] = rays[i - 1];
      path([face, prev, last, out, exit], null, 0, gradient(0, last[1], 0, out[1], [colors[i - 1] + '7a', colors[i] + '61']));
    });
    rays.forEach(([exit, out], i) => {
      path([face, exit, out], colors[i], 1.45);
      if (progress >= 0.2) {
        const p = progress < 0.46 ? at(face, exit, (progress - 0.2) / 0.26) : at(exit, out, (progress - 0.46) / 0.54);
        oval(...p, 2.7, 2.7, '#fff', colors[i], 1.1);
      }
      if (i === 0 || i === 7) {
        const length = hypot(out[0] - exit[0], out[1] - exit[1]);
        const period = i ? 20 : 34;
        const wave = range(130, j => {
          const u = 0.16 + j * 0.83 / 129;
          const y = Math.min(1, (u - 0.16) * 4) * 8 * sin(tau * (length * u - t * 23) / period);
          const point = at(exit, out, u);
          return [point[0] - y * (out[1] - exit[1]) / length, point[1] + y * (out[0] - exit[0]) / length];
        });
        path(wave, '#fffc', 4);
        path(wave, colors[i], 2.25);
      }
    });
    path([[102, -3], [163, 133]], '#47728288', 1);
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
    // Reference and shifted waves show the center-to-edge phase delay.
    const shift = (hypot(54, f) - f) * tau / spacing;
    const trace = offset => range(101, j => [112 + j * 1.16, 137 - 12 * sin(j * tau / 41 + offset)]);
    path([[111, 137], [231, 137]], '#b7c5c7', 1);
    ctx.setLineDash([3, 3]);
    path(trace(0), '#6c7784', 1.65);
    ctx.setLineDash([]);
    path(trace(shift), blue, 2.45);
  }

  function metasurface(t) {
    // Front face of a patterned film in an oblique projection.
    const project = (u, v, h = 0) => [86 + u * 59 - h, 39 - u * 32 + v * 109 - h * 0.21];
    const A = project(0, 0), B = project(1, 0), C = project(1, 1), D = project(0, 1);
    const edge = p => [p[0] + 7, p[1] + 3.5];
    shadow(119, 150, 56);

    // Colors distinguish orthogonal polarizations, not wavelengths.
    function beam(p, q, color, delay, scale) {
      const dx = q[0] - p[0], dy = q[1] - p[1];
      const length = hypot(dx, dy);
      const count = 66;
      const curve = range(count + 1, i => {
        const fraction = i / count;
        const amount = 12 * sin(tau * ((length * fraction + delay) / 41 - t * 0.59));
        const [x, y] = at(p, q, fraction);
        return [x - scale * dy / length * amount, y + scale * dx / length * amount];
      });
      path([p, q], color + '88', 1.4);
      for (let j = 1; j < count; j += 2) path([at(p, q, j / count), curve[j]], color + '70', 1.4);
      path(curve, color, 2.4);
      spark(...at(p, q, (t * 0.42 + 0.1) % 1), color, 2.8);
    }
    beam([120, 80], [212, 21], blue, 73, 1);
    beam([120, 80], [212, 139], coral, 73, -1);
    // End-on electric-field axes identify the two orthogonal output states.
    for (const [y, vertical, color] of [[14, true, blue], [146, false, coral]]) {
      ctx.save();
      ctx.translate(220, y);
      if (vertical) ctx.rotate(PI / 2);
      oval(0, 0, 17.5, 17.5, '#fff', color, 1.3);
      path([[-12, 0], [12, 0]], color, 2);
      for (const sign of [1, -1]) path([[8 * sign, -3], [12 * sign, 0], [8 * sign, 3]], color, 1.7);
      oval(8 * sin(tau * 0.59 * t), 0, 3, 3, color);
      ctx.restore();
    }
    path([B, edge(B), edge(C), C], ink, 1.5, '#779cae');
    path([C, edge(C), edge(D), D], ink, 1.5, '#54798e');
    path([A, B, C, D], ink, 1.6, gradient(84, 70, 146, 88, ['#d7edf1', '#e4f8fc', '#70abbd']));
    // Each anisotropic nanofin is oriented in the plane of the surface.
    for (let row = 0; row < 8; row++) {
      for (let col = 4; col >= 0; col--) {
        const a = (row * 0.33 + col * 0.16) * PI;
        const centerU = (col + 0.5) / 5, centerV = (row + 0.5) / 8;
        const corner = (x, y, h) => project(
          centerU + (x * cos(a) - y * sin(a)) / 59,
          centerV + (x * sin(a) + y * cos(a)) / 109, h);
        const face = h => [corner(-4.7,-2.4,h), corner(4.7,-2.4,h), corner(4.7,2.4,h), corner(-4.7,2.4,h)];
        const back = face(0), top = face(10);
        const hue = 192 + 22 * sin(a);
        for (let k = 0; k < 4; k++) {
          const j = (k + 1) % 4;
          if (top[k][1] - top[j][1] > (top[k][0] - top[j][0]) * 0.21) continue;
          path([back[k], back[j], top[j], top[k]], ink, 0.65, 'hsl(' + hue + ' 46% 34%)');
        }
        path(top, ink, 0.85, 'hsl(' + hue + ' 65% 72%)');
      }
    }
    beam([5, 80], [83, 80], blue, 0, 1);
    path(range(48, i => {
      const v = 10 * sin(tau * (i * 78 / 47 / 41 - t * 0.59));
      return [5 + i * 78 / 47 + 0.58 * v, 80 - 0.66 * v];
    }), coral, 2);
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
  function amplitude(t) {
    // Three illuminated views feed the reconstruction. The wave height
    // represents field amplitude and the lightness of the spot follows A².
    if (!measurements) {
      measurements = document.createElement('canvas');
      measurements.width = 132;
      measurements.height = 480;
      const target = ctx;
      ctx = measurements.getContext('2d');
      ctx.scale(3, 3);
      lights.forEach((light, i) => renderTorus(0.68, -0.55, light, false, 22, 25 + 55 * i, 20));
      ctx = target;
    }
    ctx.drawImage(measurements, 0, 0, 44, 160);
    for (let i = 0; i < 3; i++) {
      const y = 25 + 55 * i;
      const progress = (t / 4.5 + 1 - i / 3) % 1;
      const a = [0.58, 1, 0.35][i];
      const color = progress < 1 / 3 ? '#c47916' : blue;
      path([[44, y], [95, y], [115, 80]], '#9fb4bc', 1.2);
      path(range(57, j => [46 + j * 0.79, y + 16 * a * sin(tau * (j / 28 - t * 0.68))]), color, 2);
      oval(95, y, 4.2, 4.2, 'rgba(236, 147, 15, ' + a * a + ')', '#be7b2b', 1);
      if (progress < 1 / 3) {
        oval(22, y, 21, 21, null, '#d99230', 1.6);
        spark(...at([95, y], [115, 80], progress * 3), amber, 2.8);
      }
    }
    shadow(175, 142, 61);
    renderTorus(0.68 + 0.32 * sin(t * tau / 7), -0.55 + 0.45 * sin(t * tau / 9), [-0.45, -0.68, 0.57], true, 175, 80, 62);
    ctx.fillStyle = ink;
    ctx.font = 'italic 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('I ∝ A²', 175, 165);
  }

  const renderers = [wavelength, phase, metasurface, flight, amplitude];
  const nodes = [...map.querySelectorAll('.map-node')];
  const canvases = nodes.map(node => node.querySelector('canvas'));
  const caption = document.querySelector('.field-intro');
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
      ctx.setTransform(2.5, 0, 0, 2.5, 0, 40);
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.clearRect(0, -16, 240, 192);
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
    document.body.classList.toggle('viewing-diagram', visible);
    update();
  }).observe(map);
})();
