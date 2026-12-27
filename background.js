(() => {
  const canvas = document.getElementById('bg');
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, streams = [], last = 0, frame = 0;
  let request = 0, seed = 1729;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const glyph = () => random() > 0.5 ? '1' : '0';

  function resize() {
    width = innerWidth;
    height = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    seed = 1729;
    streams = [];
    const spacing = width < 600 ? 22 : 23;
    for (let x = 8; x < width; x += spacing) {
      if (random() < 0.10) continue;
      const depth = random();
      const size = 12 + Math.round(depth * 5);
      const length = 6 + Math.floor(random() * 12);
      const span = height + length * size + 100;
      streams.push({
        x: x + random() * 5, size, length, span, depth,
        y: random() * span, speed: 26 + depth * 68,
        digits: Array.from({ length }, glyph)
      });
    }
    draw(0);
  }

  function draw(dt) {
    ctx.clearRect(0, 0, width, height);
    const light = document.documentElement.dataset.theme === 'light';
    for (const stream of streams) {
      stream.y = (stream.y + stream.speed * dt) % stream.span;
      const head = stream.y;
      ctx.font = `500 ${stream.size}px ui-monospace, Consolas, monospace`;
      for (let i = 0; i < stream.length; i++) {
        const y = head - i * stream.size;
        if (y < -stream.size || y > height + stream.size) continue;
        const fade = 1 - i / stream.length;
        const alpha = (0.19 + stream.depth * 0.46) * fade * fade;
        ctx.fillStyle = light
          ? `rgba(27, 96, 146, ${alpha * 0.75})`
          : `rgba(${stream.depth > 0.5 ? '55, 244, 206' : '65, 151, 255'}, ${alpha})`;
        if (i === 0 && !light && stream.depth > 0.7) {
          ctx.shadowColor = '#45f5d0';
          ctx.shadowBlur = 8;
          ctx.fillStyle = 'rgba(153, 255, 231, 0.64)';
        }
        ctx.fillText(stream.digits[i], stream.x, y);
        ctx.shadowBlur = 0;
      }
    }
    if (++frame % 12 === 0) {
      for (const stream of streams) {
        if (random() < 0.35) stream.digits[Math.floor(random() * stream.length)] = glyph();
      }
    }
  }

  function tick(time) {
    request = requestAnimationFrame(tick);
    if (!last) last = time;
    if (time - last < 33) return;
    const dt = Math.min((time - last) / 1000, 0.08);
    last = time;
    draw(dt);
  }
  function syncMotion() {
    cancelAnimationFrame(request);
    last = 0;
    if (!reduced.matches && !document.hidden) request = requestAnimationFrame(tick);
    else draw(0);
  }
  addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  new MutationObserver(() => draw(0)).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  if (matchMedia('(pointer: fine)').matches && !reduced.matches) {
    addEventListener('pointermove', event => {
      document.body.style.setProperty('--pointer-x', event.clientX + 'px');
      document.body.style.setProperty('--pointer-y', event.clientY + 'px');
    }, { passive: true });
  }
  resize();
  syncMotion();
})();
