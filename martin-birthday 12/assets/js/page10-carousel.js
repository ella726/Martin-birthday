/* =========================================================
   Page 10 · High-Detail Dreamcore Carousel Music Box
   (ref-10-carousel.mp4)
   Rich layered dome eaves, gilded scallops, double spinning
   columns, detailed prancing horses, soft dreamcore bloom haze,
   upward light shafts, floating dust/letters, Web Audio Happy
   Birthday music box, and 15s candle with fading golden
   "make a wish".
   ========================================================= */
(function () {
  const canvas = document.getElementById('p10-canvas');
  const replayBtn = document.getElementById('p10ReplayBtn');
  const hint = document.getElementById('p10Hint');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0, DPR = 1;
  let rafId = null;
  let isActive = false;
  let phase = 'idle'; // idle | carousel | candle | extinguished
  let elapsed = 0;
  let lastTs = performance.now();
  let candleTime = 0;
  let audioCtx = null;

  const HAPPY_BIRTHDAY = [
    [261.63, 0.35], [261.63, 0.2], [293.66, 0.55], [261.63, 0.55], [349.23, 0.55], [329.63, 1.0],
    [261.63, 0.35], [261.63, 0.2], [293.66, 0.55], [261.63, 0.55], [392.00, 0.55], [349.23, 1.0],
    [261.63, 0.35], [261.63, 0.2], [523.25, 0.55], [440.00, 0.55], [349.23, 0.55], [329.63, 0.55], [293.66, 0.9],
    [466.16, 0.35], [466.16, 0.2], [440.00, 0.55], [349.23, 0.55], [392.00, 0.55], [349.23, 1.3]
  ];

  function playMusicBox() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime + 0.08;
      let cursor = 0;
      HAPPY_BIRTHDAY.forEach(([freq, dur]) => {
        const osc = audioCtx.createOscillator();
        const overtone = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * 2, now + cursor);
        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 4, now + cursor);
        const oGain = audioCtx.createGain();
        oGain.gain.setValueAtTime(0.085, now + cursor);
        oGain.gain.exponentialRampToValueAtTime(0.0001, now + cursor + 0.48);
        gain.gain.setValueAtTime(0.0001, now + cursor);
        gain.gain.linearRampToValueAtTime(0.145, now + cursor + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + cursor + dur * 1.5);
        osc.connect(gain);
        overtone.connect(oGain);
        oGain.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + cursor);
        overtone.start(now + cursor);
        osc.stop(now + cursor + dur * 1.55);
        overtone.stop(now + cursor + dur * 1.55);
        cursor += dur;
      });
    } catch (_) {}
  }

  const CHARS = 'HAPPYBIRTHDAYMARTIN♪♫✧*';
  const sparks = [];
  const ambientDust = Array.from({ length: 90 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 2.2,
    vy: 0.008 + Math.random() * 0.018,
    phase: Math.random() * Math.PI * 2
  }));
  const smoke = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.max(1, Math.floor(W * DPR));
    canvas.height = Math.max(1, Math.floor(H * DPR));
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function startShow() {
    phase = 'carousel';
    elapsed = 0;
    candleTime = 0;
    sparks.length = 0;
    smoke.length = 0;
    if (hint) hint.classList.add('hidden');
    playMusicBox();
    if (!rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(render);
    }
  }

  function spawnSpark(cx, cy, spread) {
    sparks.push({
      x: cx + (Math.random() - 0.5) * spread,
      y: cy + (Math.random() - 0.5) * 54,
      vx: (Math.random() - 0.5) * 26,
      vy: -44 - Math.random() * 82,
      life: 0,
      maxLife: 1.9 + Math.random() * 2.4,
      isLetter: Math.random() < 0.34,
      ch: CHARS[Math.floor(Math.random() * CHARS.length)],
      color: Math.random() < 0.5 ? '#ffe7a6' : (Math.random() < 0.5 ? '#ffa585' : '#ffffff'),
      size: 1.4 + Math.random() * 2.8
    });
  }

  function drawDreamcoreBackdrop(t) {
    // Dreamy hazy royal blue gradient with soft overexposed glow center
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    bg.addColorStop(0, '#1f64ff');
    bg.addColorStop(0.45, '#0b4dff');
    bg.addColorStop(1, '#062cb8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Floating dreamy dust specks
    ambientDust.forEach(d => {
      d.y -= d.vy * 0.016;
      if (d.y < -0.02) { d.y = 1.02; d.x = Math.random(); }
      const px = d.x * W + Math.sin(t * 0.9 + d.phase) * 14;
      const py = d.y * H;
      const a = 0.16 + 0.3 * Math.sin(t * 2 + d.phase) ** 2;
      ctx.fillStyle = `rgba(255, 248, 232, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, d.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawDetailedHorse(px, hy, hs, facing, alpha) {
    ctx.save();
    ctx.translate(px, hy);
    ctx.scale(facing * hs, hs);
    ctx.fillStyle = `rgba(255, 248, 232, ${alpha.toFixed(3)})`;
    ctx.shadowColor = 'rgba(255, 224, 155, 0.75)';
    ctx.shadowBlur = 10;

    // Body
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 6.8, -0.06, 0, Math.PI * 2);
    ctx.fill();
    // Arched neck & head
    ctx.beginPath();
    ctx.moveTo(8, -3);
    ctx.quadraticCurveTo(18, -11, 20, -21);
    ctx.lineTo(27, -16);
    ctx.quadraticCurveTo(21, -8, 15, 2);
    ctx.closePath();
    ctx.fill();
    // Saddle accent (soft coral gold dreamcore tint)
    ctx.fillStyle = `rgba(255, 165, 128, ${(alpha * 0.85).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(-1, -4, 6.2, 3.2, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // Tail
    ctx.fillStyle = `rgba(255, 248, 232, ${(alpha * 0.9).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(-13, -1);
    ctx.quadraticCurveTo(-24, 2, -21, 13);
    ctx.quadraticCurveTo(-15, 7, -11, 3);
    ctx.closePath();
    ctx.fill();
    // Prancing legs
    ctx.strokeStyle = `rgba(255, 248, 232, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(7, 4); ctx.lineTo(14, 14); ctx.lineTo(19, 19);
    ctx.moveTo(2, 5); ctx.lineTo(6, 15); ctx.lineTo(3, 21);
    ctx.moveTo(-7, 4); ctx.lineTo(-13, 14); ctx.lineTo(-15, 20);
    ctx.moveTo(-11, 3); ctx.lineTo(-16, 11); ctx.lineTo(-20, 16);
    ctx.stroke();
    ctx.restore();
  }

  function drawCarousel(cx, cy, scale, openK, rot) {
    ctx.save();
    ctx.translate(cx, cy);

    const rx = 168 * scale * openK;
    const ry = 38 * scale * openK;
    const topY = -66 * scale;
    const botY = 54 * scale;

    // Soft overexposed dreamcore aura behind entire structure
    const aura = ctx.createRadialGradient(0, -10 * scale, 10 * scale, 0, 0, Math.max(30, 230 * scale * openK));
    aura.addColorStop(0, 'rgba(255, 244, 214, 0.72)');
    aura.addColorStop(0.28, 'rgba(255, 196, 132, 0.42)');
    aura.addColorStop(0.55, 'rgba(255, 130, 108, 0.18)');
    aura.addColorStop(1, 'rgba(11, 77, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 230 * scale * Math.max(0.2, openK), 0, Math.PI * 2);
    ctx.fill();

    // Upward dreamcore light shafts
    if (openK > 0.2) {
      const shaftGrad = ctx.createLinearGradient(0, topY - 120 * scale, 0, botY);
      shaftGrad.addColorStop(0, 'rgba(255,255,255,0)');
      shaftGrad.addColorStop(0.5, `rgba(255,244,218,${(0.14 * openK).toFixed(3)})`);
      shaftGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = shaftGrad;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.65, topY - 110 * scale);
      ctx.lineTo(rx * 0.65, topY - 110 * scale);
      ctx.lineTo(rx * 0.9, botY);
      ctx.lineTo(-rx * 0.9, botY);
      ctx.closePath();
      ctx.fill();
    }

    // Mirrored luminous reflection disc beneath base
    if (openK > 0.15) {
      const refGlow = ctx.createRadialGradient(0, botY + 34 * scale, 4, 0, botY + 34 * scale, rx * 0.95);
      refGlow.addColorStop(0, 'rgba(255, 240, 200, 0.34)');
      refGlow.addColorStop(1, 'rgba(11, 77, 255, 0)');
      ctx.fillStyle = refGlow;
      ctx.beginPath();
      ctx.ellipse(0, botY + 34 * scale, rx * 0.95, ry * 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Central luminous pillar (opening white bar)
    const pGrad = ctx.createLinearGradient(-8 * scale, topY - 50 * scale, 8 * scale, botY + 24 * scale);
    pGrad.addColorStop(0, 'rgba(255,255,255,0.98)');
    pGrad.addColorStop(0.5, 'rgba(255, 232, 185, 0.95)');
    pGrad.addColorStop(1, 'rgba(255,255,255,0.98)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.roundRect(-7 * scale, topY + 2 * scale, 14 * scale, (botY - topY) + 18 * scale, 7 * scale);
    ctx.fill();

    if (openK > 0.06) {
      // Double tiered glowing base platform
      for (let tier = 0; tier < 2; tier++) {
        ctx.strokeStyle = tier === 0 ? 'rgba(255, 238, 198, 0.95)' : 'rgba(255, 192, 140, 0.72)';
        ctx.lineWidth = (tier === 0 ? 3.2 : 2.0) * scale;
        ctx.beginPath();
        ctx.ellipse(0, botY + tier * 11 * scale, rx * (1 + tier * 0.05), ry * (1 + tier * 0.05), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Canopy tent dome with 16 soft glowing ribs
      const domePeak = topY - 58 * scale;
      for (let i = 0; i < 16; i++) {
        const a = rot * 0.7 + (i / 16) * Math.PI * 2;
        const depth = (Math.sin(a) + 1) * 0.5;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(255, 238, 195, ${(0.3 + depth * 0.58).toFixed(3)})`
          : `rgba(255, 162, 128, ${(0.24 + depth * 0.5).toFixed(3)})`;
        ctx.lineWidth = (1.1 + depth * 1.1) * scale;
        ctx.beginPath();
        ctx.moveTo(0, domePeak);
        ctx.quadraticCurveTo(Math.cos(a) * rx * 0.45, topY - 24 * scale, Math.cos(a) * rx, topY + Math.sin(a) * ry * 0.85);
        ctx.stroke();
      }

      // Finial star on canopy apex
      ctx.fillStyle = '#fff9df';
      ctx.shadowColor = '#ffe69c';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, domePeak - 4 * scale, 4.5 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Sort 12 detailed horses back-to-front
      const count = 12;
      const items = Array.from({ length: count }, (_, i) => {
        const a = rot + (i / count) * Math.PI * 2;
        return { i, a, depth: Math.sin(a) };
      }).sort((u, v) => u.depth - v.depth);

      items.forEach(({ i, a, depth }) => {
        const k = (depth + 1) * 0.5;
        const px = Math.cos(a) * rx;
        const pyTop = topY + Math.sin(a) * ry * 0.85;
        const pyBot = botY + Math.sin(a) * ry;
        const bob = Math.sin(rot * 3.1 + i * 1.1) * 11 * scale;
        const hy = (pyTop + pyBot) * 0.5 + bob;

        // Pole
        ctx.strokeStyle = `rgba(255, 240, 210, ${(0.30 + k * 0.62).toFixed(3)})`;
        ctx.lineWidth = (1.1 + k * 1.1) * scale;
        ctx.beginPath();
        ctx.moveTo(px, pyTop);
        ctx.lineTo(px, pyBot);
        ctx.stroke();

        // Detailed horse
        drawDetailedHorse(px, hy, (0.62 + k * 0.36) * scale, Math.cos(a) >= 0 ? 1 : -1, 0.38 + k * 0.6);

        // Glowing warm canopy bulb lamp
        ctx.fillStyle = i % 2 === 0 ? '#ffe082' : '#ff9a76';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(px, pyTop, (2.4 + k * 2.0) * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Scalloped eaves valance along canopy rim
      for (let i = 0; i < 24; i++) {
        const a1 = rot * 0.7 + (i / 24) * Math.PI * 2;
        const a2 = rot * 0.7 + ((i + 1) / 24) * Math.PI * 2;
        const x1 = Math.cos(a1) * rx, y1 = topY + Math.sin(a1) * ry * 0.85;
        const x2 = Math.cos(a2) * rx, y2 = topY + Math.sin(a2) * ry * 0.85;
        const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5 + 11 * scale;
        ctx.strokeStyle = 'rgba(255, 232, 185, 0.78)';
        ctx.lineWidth = 1.6 * scale;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(mx, my, x2, y2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawCandleFinale(cx, cy, scale, dt) {
    candleTime += dt;
    const litDuration = 15.0;
    const isLit = candleTime < litDuration;
    const fadeRatio = Math.min(1, candleTime / litDuration);

    const cw = 18 * scale, ch = 98 * scale;
    const topY = cy - 44 * scale;

    ctx.save();
    const waxGrad = ctx.createLinearGradient(cx - cw / 2, topY, cx + cw / 2, topY);
    waxGrad.addColorStop(0, '#eef2ff');
    waxGrad.addColorStop(0.5, '#ffffff');
    waxGrad.addColorStop(1, '#dce5ff');
    ctx.fillStyle = waxGrad;
    ctx.beginPath();
    ctx.roundRect(cx - cw / 2, topY, cw, ch, 6 * scale);
    ctx.fill();

    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1.8 * scale;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx, topY - 12 * scale);
    ctx.stroke();

    if (isLit) {
      const flicker = 1 + Math.sin(candleTime * 22) * 0.1 + Math.cos(candleTime * 31) * 0.06;
      const fy = topY - 24 * scale;
      const halo = ctx.createRadialGradient(cx, fy, 2 * scale, cx, fy, 68 * scale * flicker);
      halo.addColorStop(0, 'rgba(255, 248, 212, 0.96)');
      halo.addColorStop(0.35, 'rgba(255, 194, 88, 0.48)');
      halo.addColorStop(1, 'rgba(11, 77, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, fy, 68 * scale * flicker, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffbe4d';
      ctx.beginPath();
      ctx.ellipse(cx, fy, 7.5 * scale * flicker, 17 * scale * flicker, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9de';
      ctx.beginPath();
      ctx.ellipse(cx, fy + 4 * scale, 4 * scale * flicker, 9 * scale * flicker, 0, 0, Math.PI * 2);
      ctx.fill();

      const wishAlpha = Math.max(0, 1 - Math.pow(fadeRatio, 1.15));
      ctx.save();
      ctx.globalAlpha = wishAlpha;
      ctx.font = `500 ${Math.max(12, 16 * scale)}px "Noto Serif SC", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgb(${Math.round(248 - fadeRatio * 145)}, ${Math.round(212 - fadeRatio * 135)}, ${Math.round(108 - fadeRatio * 82)})`;
      ctx.shadowColor = 'rgba(255, 205, 92, 0.65)';
      ctx.shadowBlur = 12 * wishAlpha;
      ctx.fillText('make a wish', cx, topY - 58 * scale);
      ctx.restore();
    } else {
      phase = 'extinguished';
      if (smoke.length < 18 && Math.random() < 0.35) {
        smoke.push({
          x: cx + (Math.random() - 0.5) * 4,
          y: topY - 14 * scale,
          vy: -20 - Math.random() * 18,
          vx: (Math.random() - 0.5) * 14,
          r: 4 + Math.random() * 5,
          life: 0,
          maxLife: 2.2
        });
      }
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        s.life += dt;
        if (s.life >= s.maxLife) { smoke.splice(i, 1); continue; }
        s.x += s.vx * dt + Math.sin(s.life * 4) * 0.4;
        s.y += s.vy * dt;
        s.r += dt * 7;
        ctx.fillStyle = `rgba(255, 255, 255, ${(1 - s.life / s.maxLife) * 0.25})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function render(now) {
    const dt = Math.min(0.05, (now - lastTs) * 0.001);
    lastTs = now;
    const t = now * 0.001;

    drawDreamcoreBackdrop(t);

    const cx = W * 0.5;
    const cy = H * 0.49;
    const scale = Math.min(W / 460, H / 620, 1.25);

    if (phase === 'idle') {
      drawCarousel(cx, cy, scale, 0, 0);
    } else if (phase === 'carousel') {
      elapsed += dt;
      let openK = 1;
      if (elapsed < 1.3) openK = elapsed / 1.3;
      else if (elapsed > 8.6) openK = Math.max(0, 1 - (elapsed - 8.6) / 1.4);

      drawCarousel(cx, cy, scale, openK, elapsed * 0.92);
      if (openK > 0.2 && Math.random() < 0.65) {
        spawnSpark(cx, cy - 20 * scale, 190 * scale * openK);
      }

      if (elapsed >= 10.1) {
        phase = 'candle';
        candleTime = 0;
      }
    } else {
      drawCandleFinale(cx, cy, scale, dt);
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life += dt;
      if (p.life >= p.maxLife) { sparks.splice(i, 1); continue; }
      const k = p.life / p.maxLife;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.9;
      if (p.isLetter) {
        ctx.font = `400 ${11 * scale}px "Inter", sans-serif`;
        ctx.fillStyle = p.color;
        ctx.fillText(p.ch, p.x, p.y);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (isActive) rafId = requestAnimationFrame(render);
    else rafId = null;
  }

  canvas.addEventListener('click', () => {
    if (phase === 'idle' || phase === 'extinguished') startShow();
  });
  if (replayBtn) replayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startShow();
  });

  window.addEventListener('resize', resize);
  resize();

  window.PAGE10_CTRL = {
    activate: () => {
      isActive = true;
      resize();
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(render);
    },
    deactivate: () => { isActive = false; },
    replay: startShow
  };
})();
