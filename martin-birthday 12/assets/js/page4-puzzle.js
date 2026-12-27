/* =========================================================
   Page 4 · Outer-Edge Ink Dissipation Overlay
   Main puzzle stays completely still; only fine ink wisps
   drift off the outer edges and gradually fade to transparent.
   ========================================================= */
(function () {
  const canvas = document.getElementById('p4-edge-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0, DPR = 1;
  let rafId = null;
  let isActive = false;
  const particles = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.max(1, Math.floor(W * DPR));
    canvas.height = Math.max(1, Math.floor(H * DPR));
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function spawnEdgeWisp() {
    const cx = W * 0.5;
    const cy = H * 0.5;
    const baseR = Math.min(W * 0.82, H * 0.76, 660) * 0.43;
    const angle = Math.random() * Math.PI * 2;
    const r = baseR * (0.88 + Math.random() * 0.18);
    particles.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      vx: Math.cos(angle) * (10 + Math.random() * 22),
      vy: Math.sin(angle) * (10 + Math.random() * 22) - 4,
      size: 1.5 + Math.random() * 4.5,
      alpha: 0.24 + Math.random() * 0.32,
      life: 0,
      maxLife: 2.2 + Math.random() * 2.4
    });
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    if (particles.length < 95 && Math.random() < 0.75) spawnEdgeWisp();

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += 0.016;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      const k = p.life / p.maxLife;
      p.x += p.vx * 0.016;
      p.y += p.vy * 0.016;
      p.size += 0.035;

      const fade = Math.pow(1 - k, 1.8) * p.alpha;
      ctx.save();
      ctx.fillStyle = `rgba(28, 28, 28, ${fade.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (isActive) rafId = requestAnimationFrame(render);
    else rafId = null;
  }

  window.addEventListener('resize', resize);
  resize();

  window.PAGE4_CTRL = {
    activate: () => {
      isActive = true;
      resize();
      if (!rafId) rafId = requestAnimationFrame(render);
    },
    deactivate: () => { isActive = false; }
  };
})();
