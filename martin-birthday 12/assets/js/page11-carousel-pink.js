/* =========================================================
   Page 11 · Original White Particle Lace Carousel
   Exact monochrome white-particle palette matching video 19-43-09_1.MP4
   (Dark code-atmosphere bg, pure glowing white/silver lace canopy
    & particle horses, zero color tinting).
   ========================================================= */
(function () {
  const canvas = document.getElementById('p11-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0, DPR = 1;
  let rafId = null;
  let isActive = false;
  let t = 0;

  const CODE_LINES = [
    '<div class="carousel-wrapper">',
    '  <div class="canopy-lace"></div>',
    '  const particles = Array.from({ length: 680 });',
    '  @keyframes spin { from { rotateY(0deg); } to { rotateY(360deg); } }',
    '  .horse-pole { background: linear-gradient(#fff, rgba(255,255,255,0.2)); }',
    '  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";'
  ];

  // High-density white particle lattice for authentic lace canopy
  const laceParticles = Array.from({ length: 680 }, () => ({
    a: Math.random() * Math.PI * 2,
    v: Math.pow(Math.random(), 0.72), // denser near scalloped rim
    s: 0.55 + Math.random() * 1.35,
    tw: Math.random() * Math.PI * 2
  }));

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.max(1, Math.floor(W * DPR));
    canvas.height = Math.max(1, Math.floor(H * DPR));
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function drawCodeBackdrop() {
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.font = '10.5px "Courier New", monospace';
    ctx.fillStyle = 'rgba(240, 240, 245, 0.09)';
    const stepY = 18;
    const rows = Math.ceil(H / stepY);
    for (let i = 0; i < rows; i++) {
      ctx.fillText(CODE_LINES[i % CODE_LINES.length], 24, (i * stepY + t * 7) % (H + 20) - 10);
    }
    ctx.restore();
  }

  function drawWhiteLaceCanopy(cx, cy, s, rot) {
    const rx = 152 * s;
    const ry = 35 * s;
    const apexY = cy - 178 * s;
    const rimY = cy - 26 * s;

    // Soft pure-white glow halo
    const glow = ctx.createRadialGradient(cx, rimY - 36 * s, 8, cx, rimY, 215 * s);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    glow.addColorStop(0.55, 'rgba(255, 255, 255, 0.05)');
    glow.addColorStop(1, 'rgba(9, 9, 10, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, rimY, 215 * s, 0, Math.PI * 2);
    ctx.fill();

    // Ribbed translucent lace structure
    const ribs = 16;
    for (let i = 0; i < ribs; i++) {
      const a = rot + (i / ribs) * Math.PI * 2;
      const depth = (Math.sin(a) + 1) * 0.5;
      const xRim = cx + Math.cos(a) * rx;
      const yRim = rimY + Math.sin(a) * ry;
      const cpx = cx + Math.cos(a) * rx * 0.36;
      const cpy = apexY + 86 * s;

      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.20 + depth * 0.52).toFixed(3)})`;
      ctx.lineWidth = (0.85 + depth * 0.9) * s;
      ctx.beginPath();
      ctx.moveTo(cx, apexY);
      ctx.quadraticCurveTo(cpx, cpy, xRim, yRim);
      ctx.stroke();
    }

    // Diamond lace scallop drapes along rim
    for (let i = 0; i < 32; i++) {
      const a1 = rot + (i / 32) * Math.PI * 2;
      const a2 = rot + ((i + 1) / 32) * Math.PI * 2;
      const depth = (Math.sin((a1 + a2) * 0.5) + 1) * 0.5;
      const x1 = cx + Math.cos(a1) * rx, y1 = rimY + Math.sin(a1) * ry;
      const x2 = cx + Math.cos(a2) * rx, y2 = rimY + Math.sin(a2) * ry;
      const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5 + 18 * s;

      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.28 + depth * 0.62).toFixed(3)})`;
      ctx.lineWidth = (1.0 + depth * 0.9) * s;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();

      // Pendant bead chain
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.35 + depth * 0.58).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my + 5 * s, (1.1 + depth * 0.7) * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // 680 white glowing lace shimmer particles across dome surface
    laceParticles.forEach(p => {
      const a = p.a + rot;
      const depth = (Math.sin(a) + 1) * 0.5;
      const curve = Math.pow(p.v, 0.85);
      const pr = rx * curve;
      const px = cx + Math.cos(a) * pr;
      const py = apexY + p.v * (rimY - apexY) + Math.sin(a) * ry * curve;
      const twinkle = 0.25 + 0.75 * Math.pow(Math.sin(t * 2.8 + p.tw), 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${(twinkle * (0.28 + depth * 0.62)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, p.s * s * 0.78, 0, Math.PI * 2);
      ctx.fill();
    });

    // Apex finial point
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(cx, apexY - 6 * s, 3.6 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function drawWhiteHorses(cx, cy, s, rot) {
    const rx = 126 * s;
    const ry = 27 * s;
    const rimY = cy - 22 * s;
    const baseY = cy + 96 * s;
    const horses = 8;

    const list = Array.from({ length: horses }, (_, i) => {
      const a = rot + (i / horses) * Math.PI * 2;
      return { i, a, depth: Math.sin(a) };
    }).sort((p, q) => p.depth - q.depth);

    list.forEach(({ i, a, depth }) => {
      const k = (depth + 1) * 0.5;
      const px = cx + Math.cos(a) * rx;
      const pyTop = rimY + Math.sin(a) * ry;
      const pyBot = baseY + Math.sin(a) * ry * 0.65;
      const bob = Math.sin(rot * 2.5 + i * 1.1) * 11 * s;
      const hy = (pyTop + pyBot) * 0.52 + bob;
      const hs = (0.72 + k * 0.34) * s;

      // Suspended white glowing rod
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.25 + k * 0.58).toFixed(3)})`;
      ctx.lineWidth = (1.0 + k * 0.8) * s;
      ctx.beginPath();
      ctx.moveTo(px, pyTop);
      ctx.lineTo(px, pyBot);
      ctx.stroke();

      // White glowing carousel horse silhouette
      const facing = Math.cos(a) >= 0 ? 1 : -1;
      ctx.save();
      ctx.translate(px, hy);
      ctx.scale(facing * hs, hs);
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.45 + k * 0.50).toFixed(3)})`;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
      ctx.shadowBlur = 9;

      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 7.6, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, -4);
      ctx.quadraticCurveTo(22, -12, 23, -24);
      ctx.lineTo(31, -18);
      ctx.quadraticCurveTo(24, -10, 18, 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-15, -2);
      ctx.quadraticCurveTo(-28, 2, -24, 15);
      ctx.quadraticCurveTo(-18, 8, -13, 3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 + k * 0.42).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(8, 5); ctx.lineTo(16, 17); ctx.lineTo(22, 23);
      ctx.moveTo(3, 6); ctx.lineTo(8, 18); ctx.lineTo(4, 25);
      ctx.moveTo(-8, 5); ctx.lineTo(-15, 16); ctx.lineTo(-18, 23);
      ctx.moveTo(-12, 4); ctx.lineTo(-19, 13); ctx.lineTo(-24, 18);
      ctx.stroke();

      ctx.restore();
    });
  }

  function render() {
    t += 0.016;
    drawCodeBackdrop();
    const s = Math.min(W / 480, H / 520, 1.32);
    const cx = W * 0.56;
    const cy = H * 0.54;
    const rot = t * 0.42;

    drawWhiteLaceCanopy(cx, cy, s, rot);
    drawWhiteHorses(cx, cy, s, rot);

    if (isActive) rafId = requestAnimationFrame(render);
    else rafId = null;
  }

  window.addEventListener('resize', resize);
  resize();

  window.PAGE11_CTRL = {
    activate: () => {
      isActive = true;
      resize();
      if (!rafId) rafId = requestAnimationFrame(render);
    },
    deactivate: () => { isActive = false; }
  };
})();
