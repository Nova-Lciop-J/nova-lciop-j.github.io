(() => {
  'use strict';
  const canvas = document.querySelector('#ocean');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !window.Path2D) return;

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hidden = matchMedia('print, (forced-colors: active)');
  const { PI, sin, cos, abs, min, max } = Math;
  const tau = PI * 2;
  const clamp = (x, lo, hi) => min(hi, max(lo, x));
  const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  let width, height, margin, mobile, dark, water, time = 0;
  let frame = 0, last = 0, paused = reduced.matches;
  const ripples = [];
  const bubbles = [];
  const wakes = [[], []];
  const mouse = { x: -1000, y: -1000 };
  let response = 0;
  try { paused ||= localStorage.getItem('ocean-paused') === 'true'; } catch {}

  // Sample a humpback's silhouette in local coordinates, nose pointing right.
  // Keep the flukes, flipper and body separate so each can move independently.
  const forms = [
    new Path2D('M33 -4 C73 -6 95 -19 107 -24 Q104 -30 97 -34 Q109 -36 122 -27 C169 -36 244 -49 283 -28 Q315 -14 319 1 Q318 14 301 21 C253 53 171 34 117 18 Q70 5 33 4 Z'),
    new Path2D('M42 0 C39 -20 26 -48 -5 -55 Q9 -40 5 -20 Q5 -9 20 0 Q6 8 7 22 Q7 35 -4 49 C20 46 36 25 42 0 Z'),
    new Path2D('M232 12 Q216 29 193 36 C168 46 150 67 121 69 Q130 53 157 37 Q180 21 197 12 Z')
  ];
  const chars = '.:~-+oxs%8M@';
  const points = [];
  const atlas = document.createElement('canvas');
  const ink = atlas.getContext('2d');
  const halo = document.createElement('canvas');
  halo.width = halo.height = 192;
  const light = halo.getContext('2d');
  const tile = 36;
  atlas.width = chars.length * tile;
  atlas.height = tile * 3;
  // Stable per-cell variation avoids random flicker between frames.
  const grain = (x, y) => {
    const n = sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return n - Math.floor(n);
  };
  for (let y = -53; y <= 70; y += 7) {
    for (let x = 1; x <= 320; x += 5.4) {
      const part = forms.findLastIndex(path => ink.isPointInPath(path, x, y));
      if (part < 0 || Math.hypot(x - 260, y + 1) < 6.5) continue;
      const variation = grain(x, y);
      const back = 0.5 - y / 86;
      const pleats = y > 9 && x > 218 ? cos((y + (x - 235) ** 2 / 300) * .64) : 0;
      const tone = (part === 0 ? back * .64 + .12 + pleats * .2 : .48) + .42 * (variation - .45);
      const glyph = clamp(Math.floor(tone * chars.length), 0, chars.length - 1);
      points.push({ x, y, part, glyph, alpha: .4 + .6 * variation });
    }
  }
  const flukes = points.filter(p => p.part === 1);

  function palette() {
    dark = root.dataset.theme === 'dark';
    const colors = dark ? ['#70b4ef', '#7edbef', '#b1ebff'] : ['#175e9e', '#0a7193', '#165f7f'];
    water = colors[1];
    // The whale and the smallest flecks share this soft, pre-rendered light.
    const radiance = light.createRadialGradient(96, 96, 0, 96, 96, 96);
    radiance.addColorStop(0, dark ? '#46edff' : '#23b8d4');
    radiance.addColorStop(.46, dark ? '#258cff73' : '#468ee553');
    radiance.addColorStop(1, '#287de000');
    light.clearRect(0, 0, 192, 192);
    light.fillStyle = radiance;
    light.fillRect(0, 0, 192, 192);
    // Cache the glyphs once per theme, instead of shaping text on every frame.
    ink.clearRect(0, 0, atlas.width, atlas.height);
    ink.font = 'bold 32px Consolas, monospace';
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    colors.forEach((color, row) => {
      ink.fillStyle = color;
      for (let i = 0; i < chars.length; i++) ink.fillText(chars[i], (i + .5) * tile, (row + .52) * tile);
    });
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = min(devicePixelRatio || 1, 2, Math.sqrt(4e6 / (width * height)));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    mobile = width < 760;
    margin = document.querySelector('.layout').getBoundingClientRect().left;
    bubbles.length = 0;
    const count = clamp(Math.round(width * height / 7200), 55, 420);
    for (let i = 0; i < count; i++) {
      bubbles.push({
        x: width * grain(i, 12), y: (height + 30) * grain(i, 31),
        rise: 4 + grain(i, 5) * 13, size: .55 + grain(i, 21) * 1.65,
        offsetX: 0, offsetY: 0
      });
    }
    // Stagger a fixed pool over one lifetime, including the first frame.
    const countPerSide = mobile ? 40 : 116;
    wakes.forEach((wake, side) => {
      wake.length = 0;
      if (mobile && side) return;
      for (let i = 0; i < countPerSide; i++) {
        const p = {seed: grain(i, side + 81), life: 2.9 + grain(i, side + 66) * 1.6};
        release(p, side, time - p.life * i / countPerSide);
        wake.push(p);
      }
    });
    ripples.length = 0;
    draw();
  }

  // Fade towards the reading column, including on screens with narrow gutters.
  function exposure(x) {
    const edge = min(x, width - x);
    const spread = mobile ? clamp(width / 2 - 31, 90, 220) : max(75, margin);
    return .075 + .925 * smooth((spread + 29 - edge) / 72);
  }

  function pose(side, seconds) {
    const left = side === 0;
    const lane = mobile ? clamp((width - 123) / 2, 83, 180) : max(99, margin);
    const orbit = (left ? -1.04 : 2.28) + seconds * (left ? .151 : .129);
    const cx = (left ? lane / 2 : width - lane / 2) + lane * .24 * cos(orbit);
    const cy = mobile ? 168 + 48 * sin(orbit) : height * (.5 - .275 * sin(orbit));
    const heading = Math.atan2((mobile ? 1.7 : -1.7) * cos(orbit), -sin(orbit));
    const dx = cos(heading), dy = sin(heading);
    const length = min(mobile ? 125 : 395, height * .43, lane * .88 + 47) * (left ? 1 : .87);
    const scale = length / 320 * (1 - .12 * abs(dx));
    return {cx, cy, dx, dy, scale};
  }

  // Use the same moving fluke coordinates for drawing and particle emission.
  function tailPoint(p, beat, bank) {
    const u = 1 - p.x / 320;
    return {
      x: p.x - 160 + p.y * .26 * cos(beat - 3.7),
      y: p.y * (.85 + .15 * sin(beat - 3.7)) * bank + 32 * u * u * sin(beat - u * 3.7)
    };
  }

  function release(p, side, birth) {
    const {cx, cy, dx, dy, scale} = pose(side, birth);
    const tip = flukes[Math.floor(p.seed * flukes.length)];
    const q = tailPoint(tip, birth * 1.74 + side * 2, .78 + .22 * abs(dy));
    const speed = scale * (10 + grain(p.seed, 41) * 24);
    const spread = scale * (q.y * .24 + 11 * sin(birth + p.seed * tau));
    p.born = birth;
    p.x = cx + (q.x * dx - q.y * dy) * scale;
    p.y = cy + (q.x * dy + q.y * dx) * scale;
    p.vx = -dx * speed - dy * spread;
    p.vy = -dy * speed + dx * spread - 6;
    p.radius = (.65 + grain(p.seed, 47) * 1.25) * max(.64, scale);
    p.offsetX = p.offsetY = 0;
  }

  // A soft outward push with a slight swirl, easing back to the original path.
  function disturb(p, x, y) {
    const dx = x - mouse.x, dy = y - mouse.y;
    const strength = max(0, 1 - (dx * dx + dy * dy) / 15625) ** 2;
    p.offsetX += ((.44 * dx - .18 * dy) * strength - p.offsetX) * response;
    p.offsetY += ((.44 * dy + .18 * dx) * strength - p.offsetY) * response;
    return strength;
  }

  function drawWake(side, opacity) {
    ctx.fillStyle = dark ? '#a1f3ff' : '#107ba8';
    for (const p of wakes[side]) {
      if (time - p.born >= p.life) release(p, side, p.born + p.life);
      const age = time - p.born, fraction = age / p.life;
      const drift = sin(age * 2.2 + p.seed * tau) * age * 1.6;
      const x = p.x + p.vx * age + drift, y = p.y + p.vy * age - age * age * 1.3;
      const near = disturb(p, x, y);
      const px = x + p.offsetX, py = y + p.offsetY;
      const radius = p.radius * (1 - fraction * .55 + near * .32);
      const alpha = opacity * exposure(px) * (1 - fraction) ** 1.45;
      ctx.globalAlpha = alpha * .62;
      ctx.drawImage(halo, px - radius * 4, py - radius * 4, radius * 8, radius * 8);
      ctx.globalAlpha = alpha * (.8 + .2 * cos(age * 4 + p.seed * tau));
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, tau);
      ctx.fill();
    }
  }

  function swim(side) {
    const {cx, cy, dx, dy, scale} = pose(side, time);
    const clearance = mobile ? .82 - .51 * smooth(scrollY / 200) : .45 + .55 * smooth(margin / 140);
    const opacity = (dark ? .75 : .55) * clearance;
    const beat = time * 1.74 + side * 2;
    const size = max(4.5, 11 * scale);
    const fin = sin(beat * .58);
    const bank = .78 + .22 * abs(dy);
    ctx.save();
    ctx.globalAlpha = opacity * exposure(cx) * (.2 + .022 * sin(beat));
    ctx.translate(cx, cy);
    ctx.transform(dx, dy, -dy, dx, 0, 0);
    ctx.drawImage(halo, -199 * scale, -123 * scale, 449 * scale, 246 * scale);
    ctx.restore();
    drawWake(side, opacity);

    for (const p of points) {
      // Travelling stroke increases in amplitude from the shoulders to the tail.
      const u = (320 - p.x) / 320;
      let x = p.x - 160, y = p.y;
      if (p.part === 1) {
        ({x, y} = tailPoint(p, beat, bank));
      } else {
        if (p.part === 2) y += (215 - p.x) * .19 * fin;
        y = y * bank + 32 * u * u * sin(beat - u * 3.7);
      }
      const px = cx + scale * (x * dx - y * dy);
      const py = cy + scale * (x * dy + y * dx);
      const shimmer = sin(p.x * .041 + p.y * .05 - time * 1.2);
      const row = p.part === 2 ? 1 : (p.y > 7 ? 2 : 0);
      ctx.globalAlpha = opacity * exposure(px) * p.alpha * (.86 + .14 * shimmer);
      ctx.drawImage(atlas, p.glyph * tile, row * tile, tile, tile,
        px - size / 2, py - size / 2, size, size);
    }
    const eyeX = cx + 100 * dx * scale;
    ctx.globalAlpha = min(1, exposure(eyeX) * opacity * 1.45);
    ctx.fillStyle = dark ? '#d1f5ff' : '#10547a';
    ctx.beginPath();
    ctx.arc(eyeX, cy + 100 * dy * scale, 2.5 * scale, 0, tau);
    ctx.fill();

    // Bubbles keep their release position as the whale swims away.
    for (let i = 0; i < 8; i++) {
      const age = (time + i * .5 + side) % 4;
      const past = pose(side, time - age);
      const x = past.cx + (82 * past.dx + 32 * past.dy) * past.scale + 7 * sin(age * 2 + i);
      const y = past.cy + (82 * past.dy - 32 * past.dx) * past.scale - age * (18 + i * 2);
      ctx.globalAlpha = opacity * exposure(x) * sin(PI * age / 4) * .76;
      ctx.beginPath();
      ctx.arc(x, y, .65 + (i % 3 + age * .35) * scale, 0, tau);
      ctx.stroke();
    }
  }

  function draw(dt = 0) {
    if (!width || !height) return;
    response = 1 - Math.exp(-dt * 8);
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = ctx.fillStyle = water;
    ctx.lineWidth = .9;
    for (const b of bubbles) {
      let y = height + 15 - (b.y + time * b.rise) % (height + 30);
      let x = b.x + sin(y * .009 + time * .38 + b.rise) * 12;
      const near = disturb(b, x, y);
      x += b.offsetX;
      y += b.offsetY;
      ctx.globalAlpha = exposure(x) * (dark ? .38 : .33) * (.77 + .23 * sin(time + b.x)) + .28 * near;
      if (b.size < 1.43) ctx.fillRect(x, y, 1.6, 1.6);
      else {
        ctx.beginPath();
        ctx.arc(x, y, b.size, 0, tau);
        ctx.stroke();
      }
    }
    swim(0);
    if (!mobile) swim(1);
    while (ripples.length && time - ripples[0].start > 1.65) ripples.shift();
    for (const wave of ripples) {
      for (let i = 0; i < 3; i++) {
        const age = (time - wave.start - i * .16) / 1.3;
        if (age <= 0 || age >= 1) continue;
        ctx.globalAlpha = (.16 + exposure(wave.x) * .31) * (1 - age) ** 2;
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, 4 + 118 * age ** .78, 0, tau);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    const elapsed = now - last;
    if (elapsed >= (mobile ? 48 : 32)) {
      const dt = min(elapsed, 85) / 1000;
      time += dt;
      last = now;
      draw(dt);
    }
    frame = requestAnimationFrame(tick);
  }

  const control = document.createElement('button');
  control.type = 'button';
  control.id = 'ocean-toggle';
  function releaseMouse() { mouse.x = mouse.y = -1000; }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    releaseMouse();
    root.toggleAttribute('data-motion-paused', paused);
    const zh = root.lang.startsWith('zh');
    const label = paused
      ? (zh ? '播放背景动画' : 'Play background animation')
      : (zh ? '暂停背景动画' : 'Pause background animation');
    control.title = label;
    control.setAttribute('aria-label', label);
    const path = paused ? 'M6 4L20 12L6 20Z' : 'M5 5H9V19H5ZM15 5H19V19H15Z';
    control.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
    if (!control.isConnected) document.querySelector('.switches')?.prepend(control);
    if (paused) ripples.length = 0;
    if (document.hidden || hidden.matches || document.querySelector('dialog[open]')) return;
    draw();
    last = performance.now();
    if (!paused) frame = requestAnimationFrame(tick);
  }

  control.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('ocean-paused', String(paused)); } catch {}
    sync();
  });
  window.addEventListener('pointermove', e => {
    if (!frame || e.pointerType !== 'mouse' || e.buttons || reduced.matches) return releaseMouse();
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, {passive: true});
  root.addEventListener('pointerleave', releaseMouse);
  document.addEventListener('pointercancel', releaseMouse);
  window.addEventListener('blur', releaseMouse);
  window.addEventListener('pointerdown', e => {
    if (!frame || e.button !== 0 || e.target.closest('button, a, dialog, nav')) return;
    if (ripples.length >= 6) ripples.shift();
    ripples.push({x:e.clientX, y:e.clientY, start:time});
  }, {passive:true});
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    try { paused ||= localStorage.getItem('ocean-paused') === 'true'; } catch {}
    sync();
  });
  hidden.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', resize, {passive:true});
  const changes = new MutationObserver(records => {
    if (records.some(r => r.attributeName === 'data-theme')) palette();
    sync();
  });
  changes.observe(root, {attributes:true, attributeFilter:['data-theme', 'lang']});
  changes.observe(document.querySelector('#detail'), {attributes:true, attributeFilter:['open']});
  palette();
  resize();
  sync();
})();
