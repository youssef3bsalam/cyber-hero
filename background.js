(() => {
  const canvas = document.getElementById("bg");
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0, h = 0, scene = [], frame = 0, last = 0, elapsed = 0, seed = 1729;
  let route = "home";
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const digit = () => rand() < .5 ? "0" : "1";
  const symbols = ["{", "}", "[", "]", "(", ")", ";", "<", ">", "/"];
  const symbol = () => symbols[Math.floor(rand() * symbols.length)];
  const color = (rgb, a) => `rgba(${rgb},${a})`;
  const light = () => document.documentElement.dataset.theme === "light";

  function initialize() {
    route = document.documentElement.dataset.route || "home";
    w = innerWidth; h = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    seed = 1729; scene = []; elapsed = 0;
    if (route === "ai") {
      const count = Math.min(85, Math.max(25, Math.round(w * h / 14500)));
      scene = Array.from({length: count}, () => ({
        x: rand() * w, y: rand() * h, vx: (rand() - .5) * 24,
        vy: (rand() - .5) * 24, phase: rand() * Math.PI * 2, size: 1.5 + rand() * 2
      }));
    } else if (route === "code") {
      scene = Array.from({length: Math.ceil(h / 30)}, (_, i) => ({
        y: i * 30 + 12, x: rand() * (w + 300), speed: 24 + rand() * 48,
        length: 4 + Math.floor(rand() * 8),
        chars: Array.from({length: 12}, symbol)
      }));
    } else if (route === "security") {
      const size = w < 600 ? 25 : 34;
      const stepX = size * 1.5, stepY = size * Math.sqrt(3);
      for (let x = -size; x < w + size; x += stepX) {
        const column = Math.round((x + size) / stepX);
        for (let y = -stepY; y < h + stepY; y += stepY) {
          scene.push({x, y: y + (column % 2) * stepY / 2, size, phase: rand() * 2});
        }
      }
    } else {
      for (let x = 8; x < w; x += 23) {
        if (rand() < .1) continue;
        const depth = rand(), size = 12 + Math.round(depth * 5), length = 6 + Math.floor(rand() * 12);
        const span = h + length * size + 100;
        scene.push({x: x + rand() * 5, y: rand() * span, size, length, span,
          depth, speed: 26 + depth * 68, chars: Array.from({length}, digit)});
      }
    }
    draw(0);
  }

  function drawRain(dt) {
    const isLight = light();
    for (const stream of scene) {
      stream.y = (stream.y + stream.speed * dt) % stream.span;
      ctx.font = `500 ${stream.size}px ui-monospace, Consolas, monospace`;
      for (let i = 0; i < stream.length; i++) {
        const y = stream.y - i * stream.size;
        if (y < -stream.size || y > h + stream.size) continue;
        const alpha = (.19 + stream.depth * .46) * (1 - i / stream.length) ** 2;
        ctx.fillStyle = color(isLight ? "27,96,146" : (stream.depth > .5 ? "55,244,206" : "65,151,255"), alpha);
        ctx.fillText(stream.chars[i], stream.x, y);
      }
    }
  }

  function drawNetwork(dt) {
    const rgb = light() ? "91,65,192" : "151,130,255";
    for (const p of scene) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    for (let i = 0; i < scene.length; i++) {
      const p = scene[i];
      for (let j = i + 1; j < scene.length; j++) {
        const q = scene[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d > 140) continue;
        ctx.strokeStyle = color(rgb, .34 * (1 - d / 140));
        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
      const pulse = .45 + .2 * Math.sin(elapsed * 1.8 + p.phase);
      ctx.fillStyle = color(rgb, pulse);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = color(rgb, pulse * .27);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size + 4 + 2 * Math.sin(elapsed + p.phase), 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawCode(dt) {
    const rgb = light() ? "153,75,28" : "255,176,105";
    ctx.font = "500 16px ui-monospace, Consolas, monospace";
    for (const stream of scene) {
      stream.x = (stream.x + stream.speed * dt) % (w + 300);
      for (let i = 0; i < stream.length; i++) {
        const x = stream.x - i * 19 - 90;
        if (x < -20 || x > w + 20) continue;
        ctx.fillStyle = color(rgb, .55 * (1 - i / stream.length) ** 2);
        ctx.fillText(stream.chars[i], x, stream.y);
      }
      ctx.strokeStyle = color(rgb, .075);
      ctx.beginPath(); ctx.moveTo(0, stream.y + 7); ctx.lineTo(w, stream.y + 7); ctx.stroke();
    }
  }

  function drawHexagons() {
    const rgb = light() ? "16,112,102" : "59,232,184";
    for (const cell of scene) {
      const wave = (Math.sin(cell.x * .012 + cell.y * .009 - elapsed * 1.5 + cell.phase * .3) + 1) / 2;
      ctx.strokeStyle = color(rgb, .055 + wave * .19);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3;
        const x = cell.x + cell.size * Math.cos(angle), y = cell.y + cell.size * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
      if (wave > .85) {
        ctx.fillStyle = color(rgb, (wave - .85) * .30);
        ctx.fill();
      }
    }
  }

  function draw(dt) {
    elapsed += dt;
    ctx.clearRect(0, 0, w, h);
    if (route === "ai") drawNetwork(dt);
    else if (route === "code") drawCode(dt);
    else if (route === "security") drawHexagons();
    else drawRain(dt);
  }
  function tick(time) {
    frame = requestAnimationFrame(tick);
    if (!last) last = time;
    if (time - last < 33) return;
    const dt = Math.min((time - last) / 1000, .08);
    last = time; draw(dt);
  }
  function sync() {
    cancelAnimationFrame(frame); last = 0;
    if (!motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
    else draw(0);
  }
  addEventListener("resize", initialize, {passive: true});
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  new MutationObserver(() => { initialize(); sync(); }).observe(document.documentElement, {
    attributes: true, attributeFilter: ["data-route", "data-theme"]
  });
  if (matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", e => {
      document.body.style.setProperty("--pointer-x", e.clientX + "px");
      document.body.style.setProperty("--pointer-y", e.clientY + "px");
    }, {passive: true});
  }
  initialize(); sync();
})();
