/* =========================================================
   Page 3 · Burning Letter (ref-03-burning.mp4)
   Irregular spreading flame front, charred brown curled rim,
   blue/amber flame halo, drifting ash embers, Korean reveal.
   ========================================================= */
(function () {
  const canvas = document.getElementById('burn-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const hint = document.getElementById('p3Hint');
  const replayBtn = document.getElementById('p3ReplayBtn');
  const paras = Array.from(document.querySelectorAll('#p3LetterText .burn-para'));

  let W = 0, H = 0, DPR = 1;
  let rafId = null;
  let phase = 'idle'; // idle | burning | done
  let burnProgress = 0; // 0 -> 1
  let igniteX = 0.5, igniteY = 0.5;
  let time = 0;
  let revealTimer = null;

  // Offscreen mask for smooth organic burn silhouette
  const maskCanvas = document.createElement('canvas');
  const mctx = maskCanvas.getContext('2d');

  // Pre-generated noise angles for irregular organic paper edge
  const ANGLES = 140;
  const noiseSeeds = Array.from({ length: ANGLES }, (_, i) => ({
    a: (i / ANGLES) * Math.PI * 2,
    f1: 1.0 + Math.sin(i * 1.73) * 0.14 + Math.cos(i * 3.17) * 0.08,
    f2: Math.sin(i * 5.21 + 0.4) * 0.045 + Math.cos(i * 8.13) * 0.025,
    phase: Math.random() * Math.PI * 2
  }));

  // Floating ash & ember particles
  const particles = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(W * DPR));
    canvas.height = Math.max(1, Math.floor(H * DPR));
    maskCanvas.width = Math.max(1, Math.floor(W));
    maskCanvas.height = Math.max(1, Math.floor(H));
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function reset() {
    phase = 'idle';
    burnProgress = 0;
    particles.length = 0;
    if (revealTimer) {
      clearTimeout(revealTimer);
      revealTimer = null;
    }
    paras.forEach(p => p.classList.remove('visible'));
    if (hint) hint.classList.remove('hidden');
    startLoop();
  }

  function ignite(clientX, clientY) {
    if (phase === 'burning') return;
    if (phase === 'done') {
      reset();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    igniteX = clientX != null ? (clientX - rect.left) / rect.width : 0.48;
    igniteY = clientY != null ? (clientY - rect.top) / rect.height : 0.48;
    phase = 'burning';
    burnProgress = 0.015;
    if (hint) hint.classList.add('hidden');

    // Reveal Korean text progressively as the central paper island opens up
    paras.forEach((p, idx) => {
      setTimeout(() => p.classList.add('visible'), 550 + idx * 420);
    });
    startLoop();
  }

  function spawnEmbers(cx, cy, rx, ry, count) {
    for (let i = 0; i < count; i++) {
      const s = noiseSeeds[Math.floor(Math.random() * noiseSeeds.length)];
      const rMod = s.f1 + s.f2 * Math.sin(time * 2.2 + s.phase);
      const px = cx + Math.cos(s.a) * rx * rMod;
      const py = cy + Math.sin(s.a) * ry * rMod;
      const isAsh = Math.random() < 0.55;
      particles.push({
        x: px + (Math.random() - 0.5) * 10,
        y: py + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 34 + (isAsh ? 10 : 0),
        vy: -18 - Math.random() * 58,
        size: isAsh ? (2 + Math.random() * 5) : (1.5 + Math.random() * 2.8),
        life: 0,
        maxLife: 0.7 + Math.random() * 1.4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 4,
        isAsh
      });
    }
  }

  function traceOrganicContour(context, cx, cy, rx, ry, jitterScale) {
    context.beginPath();
    for (let i = 0; i <= ANGLES; i++) {
      const s = noiseSeeds[i % ANGLES];
      const wobble = s.f1 + s.f2 * Math.sin(time * 1.9 + s.phase) * jitterScale;
      const x = cx + Math.cos(s.a) * rx * wobble;
      const y = cy + Math.sin(s.a) * ry * wobble;
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.closePath();
  }

  function drawMatch(mx, my, active) {
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(-0.68 + Math.sin(time * 3.1) * 0.03);
    // Match wood stick
    const stickGrad = ctx.createLinearGradient(0, 0, 56, 0);
    stickGrad.addColorStop(0, '#c89b6e');
    stickGrad.addColorStop(1, '#e6cba5');
    ctx.fillStyle = stickGrad;
    ctx.fillRect(0, -2.2, 54, 4.4);
    // Match head
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.2, 4.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = active ? '#2b1912' : '#7b2a22';
    ctx.fill();

    // Flame when idle/burning
    const fl = 1 + Math.sin(time * 18) * 0.14;
    const fy = -6;
    const g = ctx.createRadialGradient(0, fy, 1, 0, fy - 5, 18 * fl);
    g.addColorStop(0, 'rgba(255, 255, 240, 0.96)');
    g.addColorStop(0.28, 'rgba(255, 175, 65, 0.85)');
    g.addColorStop(0.65, 'rgba(235, 92, 34, 0.4)');
    g.addColorStop(1, 'rgba(235, 92, 34, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, fy - 3, 10 * fl, 16 * fl, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function render() {
    time += 0.016;
    ctx.clearRect(0, 0, W, H);

    // Base white paper veil that gets burned open at the center
    const cx = W * (0.5 + (igniteX - 0.5) * 0.14 * (1 - burnProgress));
    const cy = H * (0.49 + (igniteY - 0.5) * 0.14 * (1 - burnProgress));

    if (phase === 'idle') {
      // Intact white paper with subtle warm center shadow and resting matchstick
      ctx.fillStyle = '#fdfdfc';
      ctx.fillRect(0, 0, W, H);
      // Very faint burn hint mark
      drawMatch(W * 0.5 + Math.sin(time * 1.4) * 6, H * 0.52 + Math.cos(time * 1.1) * 4, false);
      rafId = requestAnimationFrame(render);
      return;
    }

    if (phase === 'burning') {
      // Eased spreading curve matching reference pacing
      const speed = 0.0062 + (1 - burnProgress) * 0.0065;
      burnProgress = Math.min(1, burnProgress + speed);
      if (burnProgress >= 1) {
        phase = 'done';
      }
    }

    // Target final "paper island" framing the Korean letter
    const targetRx = Math.min(W * 0.46, 440);
    const targetRy = Math.min(H * 0.44, 345);
    const rx = targetRx * (0.04 + 0.96 * Math.pow(burnProgress, 0.62));
    const ry = targetRy * (0.04 + 0.96 * Math.pow(burnProgress, 0.62));

    // Draw outer unburned sheet with irregular cutout
    mctx.clearRect(0, 0, W, H);
    mctx.globalCompositeOperation = 'source-over';
    mctx.fillStyle = '#fcfcfa';
    mctx.fillRect(0, 0, W, H);

    // Subtle paper grain border lines matching ref-03
    mctx.globalCompositeOperation = 'destination-out';
    traceOrganicContour(mctx, cx, cy, rx, ry, 1.0);
    mctx.fill();
    mctx.globalCompositeOperation = 'source-over';

    ctx.drawImage(maskCanvas, 0, 0);

    // Outer scorched watercolor halo (warm sepia / soft blue-violet rim like ref-03)
    ctx.save();
    traceOrganicContour(ctx, cx, cy, rx + 11, ry + 11, 1.0);
    ctx.strokeStyle = 'rgba(130, 82, 42, 0.18)';
    ctx.lineWidth = 18;
    ctx.filter = 'blur(8px)';
    ctx.stroke();
    ctx.restore();

    // Inner charred brown-black curled edge
    ctx.save();
    traceOrganicContour(ctx, cx, cy, rx + 3, ry + 3, 1.0);
    ctx.strokeStyle = '#3d2515';
    ctx.lineWidth = 7.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(20, 14, 10, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    // Glowing ember edge & subtle electric-blue inner flame fringe while actively burning
    if (phase === 'burning') {
      const intensity = Math.max(0.18, 1 - burnProgress * 0.68);
      ctx.save();
      traceOrganicContour(ctx, cx, cy, rx, ry, 1.15);
      ctx.strokeStyle = `rgba(255, 118, 32, ${0.9 * intensity})`;
      ctx.lineWidth = 4.2 + Math.sin(time * 24) * 1.4;
      ctx.shadowColor = 'rgba(255, 100, 20, 0.9)';
      ctx.shadowBlur = 16;
      ctx.stroke();

      // Secondary blue-white hot inner edge from ref-03
      ctx.strokeStyle = `rgba(110, 148, 255, ${0.55 * intensity})`;
      ctx.lineWidth = 1.8;
      ctx.shadowColor = 'rgba(120, 130, 255, 0.75)';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.restore();

      // Spawn embers along active perimeter
      spawnEmbers(cx, cy, rx, ry, burnProgress < 0.85 ? 5 : 2);
      // Matchstick retreating slightly
      if (burnProgress < 0.35) {
        drawMatch(W * 0.5 + burnProgress * 120, H * 0.52 + burnProgress * 90, true);
      }
    }

    // Update & draw ash / ember particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += 0.016;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      const k = p.life / p.maxLife;
      p.x += p.vx * 0.016 + Math.sin(time * 4 + i) * 0.4;
      p.y += p.vy * 0.016;
      p.rot += p.vrot * 0.016;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = (1 - k) * (p.isAsh ? 0.65 : 0.95);
      if (p.isAsh) {
        ctx.fillStyle = '#2e2620';
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.55);
      } else {
        ctx.fillStyle = k < 0.4 ? '#ffca5a' : '#ff5e1a';
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (phase === 'burning' || particles.length > 0) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  canvas.addEventListener('click', (e) => ignite(e.clientX, e.clientY));
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) ignite(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  if (replayBtn) replayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    reset();
  });

  window.addEventListener('resize', () => {
    resize();
    if (!rafId) render();
  });

  resize();
  reset();

  window.PAGE3_CTRL = {
    activate: () => { resize(); if (!rafId) render(); },
    reset
  };
})();
