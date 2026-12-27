/* =========================================================
   Page 8 · Monochrome Isometric Pencil Sharpener (ref-08)
   Procedural flowing musical staves & notes background +
   monochrome sharpener, shortening pencil, curling ribbon
   shaving, and floating words + notes.
   ========================================================= */
(function () {
  const bgCanvas = document.getElementById('p8-bg-canvas');
  const scCanvas = document.getElementById('p8-scene-canvas');
  const replayBtn = document.getElementById('p8ReplayBtn');
  const hint = document.getElementById('p8Hint');
  if (!bgCanvas || !scCanvas) return;

  const bctx = bgCanvas.getContext('2d');
  const ctx = scCanvas.getContext('2d');

  const WORDS = [
    'dream', 'Liberation', 'freedom', 'Aspiration', 'Desire',
    'Soul', 'searching', 'Spirit', 'love', 'Obscurity'
  ];
  const NOTE_GLYPHS = ['♪', '♫', '♩', '♬'];

  let W = 0, H = 0, DPR = 1;
  let rafId = null;
  let isActive = false;
  let t = 0;
  let progress = 0.22; // start with subtle emerging ribbon

  // Exact "Happy Birthday to You" melody in C major starting on G4
  // staffStep: 0 = middle line (B4), + = down, - = up (half-line spacing = 4.5px)
  // G4=+2, A4=+1, B4=0, C5=-1, D5=-2, E5=-3, F5=-4, G5=-5
  const HB_SCORE = [
    // Happy birthday to you (G4 G4 A4 G4 C5 B4)
    { step: 2, dur: 0.75, note: 'G' }, { step: 2, dur: 0.25, note: 'G' },
    { step: 1, dur: 1.0,  note: 'A' }, { step: 2, dur: 1.0,  note: 'G' },
    { step: -1, dur: 1.0, note: 'C' }, { step: 0, dur: 1.9,  note: 'B', half: true },
    // Happy birthday to you (G4 G4 A4 G4 D5 C5)
    { step: 2, dur: 0.75, note: 'G' }, { step: 2, dur: 0.25, note: 'G' },
    { step: 1, dur: 1.0,  note: 'A' }, { step: 2, dur: 1.0,  note: 'G' },
    { step: -2, dur: 1.0, note: 'D' }, { step: -1, dur: 1.9, note: 'C', half: true },
    // Happy birthday dear Martin (G4 G4 G5 E5 C5 B4 A4)
    { step: 2, dur: 0.75, note: 'G' }, { step: 2, dur: 0.25, note: 'G' },
    { step: -5, dur: 1.0, note: 'G' }, { step: -3, dur: 1.0, note: 'E' },
    { step: -1, dur: 1.0, note: 'C' }, { step: 0, dur: 1.0,  note: 'B' },
    { step: 1, dur: 1.7,  note: 'A', half: true },
    // Happy birthday to you (F5 F5 E5 C5 D5 C5)
    { step: -4, dur: 0.75, note: 'F' }, { step: -4, dur: 0.25, note: 'F' },
    { step: -3, dur: 1.0,  note: 'E' }, { step: -1, dur: 1.0,  note: 'C' },
    { step: -2, dur: 1.0,  note: 'D' }, { step: -1, dur: 2.2,  note: 'C', half: true }
  ];
  const NOTE_SPACING = 66;
  const SCORE_SPAN = HB_SCORE.reduce((acc, n) => acc + Math.max(0.75, n.dur), 0) * NOTE_SPACING;
  const HB_OFFSETS = [];
  let cursorX = 0;
  HB_SCORE.forEach((n) => {
    HB_OFFSETS.push({ ...n, x0: cursorX });
    cursorX += Math.max(0.75, n.dur) * NOTE_SPACING;
  });

  const floaters = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = scCanvas.clientWidth || window.innerWidth;
    H = scCanvas.clientHeight || window.innerHeight;
    [bgCanvas, scCanvas].forEach(c => {
      c.width = Math.max(1, Math.floor(W * DPR));
      c.height = Math.max(1, Math.floor(H * DPR));
    });
    bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function reset() {
    progress = 0.12;
    floaters.length = 0;
    if (hint) hint.classList.remove('hidden');
    if (isActive && !rafId) rafId = requestAnimationFrame(render);
  }

  function spawnFloater(sx, sy) {
    const isWord = Math.random() < 0.68;
    const text = isWord
      ? WORDS[Math.floor(Math.random() * WORDS.length)]
      : NOTE_GLYPHS[Math.floor(Math.random() * NOTE_GLYPHS.length)];
    floaters.push({
      text,
      isWord,
      x: sx + (Math.random() - 0.5) * Math.min(W * 0.72, 560),
      y: sy + (Math.random() - 0.5) * 110,
      vx: (Math.random() - 0.5) * 86,
      vy: -32 - Math.random() * 52,
      size: isWord ? (12 + Math.random() * 15) : (14 + Math.random() * 14),
      life: 0,
      maxLife: 3.1 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2
    });
  }

  function drawBackground() {
    bctx.fillStyle = '#ffffff';
    bctx.fillRect(0, 0, W, H);

    // Flowing 5-line musical staves carrying the actual "Happy Birthday" score
    const scrollPx = (t * 36) % SCORE_SPAN;
    bctx.save();
    for (let s = 0; s < 3; s++) {
      const baseY = H * (0.23 + s * 0.28);
      const staffOffset = s * (SCORE_SPAN / 3);
      const lineGap = 9;
      const waveAt = (x) =>
        Math.sin(x * 0.0055 + t * 0.55 + s * 1.4) * 24
        + Math.cos(x * 0.0028 - t * 0.35 + s) * 12;

      // 5 flowing staff lines
      for (let line = -2; line <= 2; line++) {
        bctx.beginPath();
        for (let x = 0; x <= W; x += 18) {
          const y = baseY + line * lineGap + waveAt(x);
          if (x === 0) bctx.moveTo(x, y);
          else bctx.lineTo(x, y);
        }
        bctx.strokeStyle = 'rgba(17, 17, 17, 0.13)';
        bctx.lineWidth = 1;
        bctx.stroke();
      }

      // Delicate scrolling treble clef anchored gently near left side
      const clefY = baseY + waveAt(38) + 2;
      bctx.save();
      bctx.fillStyle = 'rgba(17, 17, 17, 0.26)';
      bctx.font = '46px "Noto Serif SC", Georgia, serif';
      bctx.textBaseline = 'middle';
      bctx.fillText('𝄞', 18, clefY);
      bctx.restore();

      // Draw actual Happy Birthday melody notes riding on the wavy staff
      const repeats = Math.ceil((W + SCORE_SPAN) / SCORE_SPAN) + 1;
      for (let rep = -1; rep < repeats; rep++) {
        HB_OFFSETS.forEach((n, idx) => {
          const nx = n.x0 + rep * SCORE_SPAN - ((scrollPx + staffOffset) % SCORE_SPAN);
          if (nx < -24 || nx > W + 24) return;
          const ny = baseY + waveAt(nx) + n.step * (lineGap / 2);

          bctx.save();
          bctx.strokeStyle = 'rgba(17, 17, 17, 0.32)';
          bctx.fillStyle = 'rgba(17, 17, 17, 0.30)';
          bctx.lineWidth = 1.25;

          // Subtle ledger line if note sits above top line (G5)
          if (n.step <= -5) {
            const ly = baseY + waveAt(nx) - 3 * lineGap;
            bctx.beginPath();
            bctx.moveTo(nx - 8, ly);
            bctx.lineTo(nx + 8, ly);
            bctx.stroke();
          }

          // Note head (tilted oval; hollow for held half-notes)
          bctx.translate(nx, ny);
          bctx.rotate(-0.28);
          bctx.beginPath();
          bctx.ellipse(0, 0, 5.2, 3.8, 0, 0, Math.PI * 2);
          if (n.half) bctx.stroke();
          else bctx.fill();
          bctx.restore();

          // Stem (up for notes below middle line B4, down for higher notes)
          const stemUp = n.step >= 0;
          const stemX = stemUp ? nx + 4.4 : nx - 4.4;
          const stemEndY = stemUp ? ny - 26 : ny + 26;
          bctx.save();
          bctx.strokeStyle = 'rgba(17, 17, 17, 0.28)';
          bctx.lineWidth = 1.15;
          bctx.beginPath();
          bctx.moveTo(stemX, ny);
          bctx.lineTo(stemX, stemEndY);
          bctx.stroke();

          // Short eighth-note flag on quick pickup notes ("Ha-ppy" 0.25 beat)
          if (n.dur <= 0.3) {
            bctx.beginPath();
            bctx.moveTo(stemX, stemEndY);
            bctx.quadraticCurveTo(stemX + (stemUp ? 8 : 6), stemEndY + (stemUp ? 5 : -5), stemX + (stemUp ? 5 : 4), stemEndY + (stemUp ? 12 : -12));
            bctx.stroke();
          }

          // Bar line after phrase-ending held notes
          if (n.half) {
            const barX = nx + 34;
            const by = baseY + waveAt(barX);
            bctx.strokeStyle = 'rgba(17, 17, 17, 0.16)';
            bctx.lineWidth = 1;
            bctx.beginPath();
            bctx.moveTo(barX, by - 2 * lineGap);
            bctx.lineTo(barX, by + 2 * lineGap);
            bctx.stroke();
          }
          bctx.restore();
        });
      }
    }
    bctx.restore();
  }

  function drawCuttingMat(cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    // Isometric diamond cutting mat in dark charcoal monochrome
    ctx.beginPath();
    ctx.moveTo(-250 * s, -40 * s);
    ctx.lineTo(40 * s, -155 * s);
    ctx.lineTo(270 * s, 25 * s);
    ctx.lineTo(-20 * s, 145 * s);
    ctx.closePath();
    ctx.fillStyle = '#252525';
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2 * s;
    ctx.stroke();

    // Subtle monochrome grid lines on mat
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 0.8 * s;
    for (let i = -8; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(-260 * s + i * 32 * s, -180 * s);
      ctx.lineTo(30 * s + i * 32 * s, 180 * s);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-280 * s, -160 * s + i * 26 * s);
      ctx.lineTo(280 * s, 160 * s + i * 26 * s);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawSharpener(cx, cy, s) {
    ctx.save();
    ctx.translate(cx - 105 * s, cy - 35 * s);
    // Metallic monochrome isometric sharpener body
    // Top face
    ctx.beginPath();
    ctx.moveTo(-58 * s, -18 * s);
    ctx.lineTo(20 * s, -48 * s);
    ctx.lineTo(82 * s, -14 * s);
    ctx.lineTo(4 * s, 18 * s);
    ctx.closePath();
    ctx.fillStyle = '#dcdcdc';
    ctx.fill();
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 1.6 * s;
    ctx.stroke();

    // Left front face
    ctx.beginPath();
    ctx.moveTo(-58 * s, -18 * s);
    ctx.lineTo(4 * s, 18 * s);
    ctx.lineTo(4 * s, 68 * s);
    ctx.lineTo(-58 * s, 32 * s);
    ctx.closePath();
    ctx.fillStyle = '#a8a8a8';
    ctx.fill();
    ctx.stroke();

    // Right side face (entry hole side)
    ctx.beginPath();
    ctx.moveTo(4 * s, 18 * s);
    ctx.lineTo(82 * s, -14 * s);
    ctx.lineTo(82 * s, 36 * s);
    ctx.lineTo(4 * s, 68 * s);
    ctx.closePath();
    ctx.fillStyle = '#737373';
    ctx.fill();
    ctx.stroke();

    // Steel blade & screw on top
    ctx.beginPath();
    ctx.moveTo(-16 * s, -24 * s);
    ctx.lineTo(36 * s, -8 * s);
    ctx.lineTo(22 * s, 0);
    ctx.lineTo(-30 * s, -16 * s);
    ctx.closePath();
    ctx.fillStyle = '#f4f4f4';
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1.1 * s;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(3 * s, -12 * s, 4 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#333';
    ctx.fill();

    // Shaving slot
    ctx.fillStyle = '#181818';
    ctx.beginPath();
    ctx.moveTo(22 * s, 16 * s);
    ctx.lineTo(54 * s, 3 * s);
    ctx.lineTo(54 * s, 11 * s);
    ctx.lineTo(22 * s, 24 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPencil(cx, cy, s, shorten) {
    // Pencil feeds straight into sharpener right side and shortens as progress -> 1
    const baseLen = 250 * s;
    const len = baseLen * (1 - shorten * 0.52);
    const rot = -0.34 + Math.sin(t * 26) * (progress < 0.98 ? 0.008 : 0);

    ctx.save();
    ctx.translate(cx - 56 * s, cy - 32 * s);
    ctx.rotate(rot);

    // Body with unmistakably spinning hexagonal facets (continuous axial rotation)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, -13 * s, len, 26 * s);
    ctx.clip();
    const spinPhase = (t * 2.6) % 1;
    const facetColors = ['#1d1d1d', '#3a3a3a', '#686868', '#4a4a4a', '#242424', '#555555'];
    for (let f = -1; f <= 6; f++) {
      const y0 = ((f + spinPhase) / 6) * 26 * s - 13 * s;
      const fh = (26 / 6 + 0.8) * s;
      ctx.fillStyle = facetColors[(f + 6) % facetColors.length];
      ctx.fillRect(0, y0, len, fh);
    }
    // Crisp specular rolling highlight sweeping downward across spinning shaft
    const hiY = ((spinPhase * 2) % 1) * 26 * s - 13 * s;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(0, hiY, len, 3.2 * s);
    ctx.restore();

    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 1.4 * s;
    ctx.strokeRect(0, -13 * s, len, 26 * s);

    // Metal ferrule
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(len, -13.5 * s, 20 * s, 27 * s);
    ctx.strokeRect(len, -13.5 * s, 20 * s, 27 * s);
    ctx.fillStyle = '#888888';
    ctx.fillRect(len + 6 * s, -13.5 * s, 3 * s, 27 * s);
    ctx.fillRect(len + 12 * s, -13.5 * s, 3 * s, 27 * s);

    // Eraser tip (muted gray monochrome)
    ctx.fillStyle = '#b4b4b4';
    ctx.beginPath();
    ctx.roundRect(len + 20 * s, -12 * s, 18 * s, 24 * s, [0, 8 * s, 8 * s, 0]);
    ctx.fill();
    ctx.stroke();

    // Subtle embossed word on pencil shaft
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = `500 ${9 * s}px "Inter", sans-serif`;
    if (len > 90 * s) {
      const labelY = (((t * 2.6) % 1) * 26 - 13) * s; if (Math.abs(labelY) < 9 * s) ctx.fillText('MARTIN · 19TH', 18 * s, labelY + 2 * s);
    }
    ctx.restore();
  }

  function drawCurlingRibbon(cx, cy, s, prog) {
    // Monochrome curling banknote-inspired ribbon unfolding across the mat
    const segs = Math.floor(10 + prog * 110);
    const startX = cx - 72 * s;
    const startY = cy - 16 * s;

    ctx.save();
    for (let i = 0; i < segs; i++) {
      const u = i / 120;
      const uNext = (i + 1) / 120;

      // Spiraling flowing ribbon path matching ref-08
      const px = startX + Math.sin(u * 14.5) * (65 + u * 130) * s + u * 150 * s;
      const py = startY + u * 145 * s + Math.cos(u * 12.0) * (24 + u * 28) * s;

      const nx = startX + Math.sin(uNext * 14.5) * (65 + uNext * 130) * s + uNext * 150 * s;
      const ny = startY + uNext * 145 * s + Math.cos(uNext * 12.0) * (24 + uNext * 28) * s;

      const width = (20 + Math.sin(u * 9.0) * 6) * s;
      const shade = Math.floor(215 - Math.abs(Math.sin(u * 14.5)) * 125);
      const col = `rgb(${shade},${shade},${shade})`;

      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      // Engraved monochrome inner stripe details
      if (i % 2 === 0) {
        ctx.strokeStyle = shade > 150 ? 'rgba(20,20,20,0.45)' : 'rgba(255,255,255,0.35)';
        ctx.lineWidth = width * 0.16;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nx, ny);
        ctx.stroke();
      }
      // Subtle dark outline edge
      ctx.strokeStyle = 'rgba(18,18,18,0.65)';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(px - width * 0.48, py - width * 0.08);
      ctx.lineTo(nx - width * 0.48, ny - width * 0.08);
      ctx.stroke();
    }
    ctx.restore();
  }

  function render() {
    t += 0.016;
    if (progress < 1) {
      progress = Math.min(1, progress + 0.0028);
      if (Math.random() < 0.14) {
        spawnFloater(W * 0.5 - 40, H * 0.46);
      }
    } else if (Math.random() < 0.04) {
      spawnFloater(W * 0.5 - 30, H * 0.48);
    }

    drawBackground();
    ctx.clearRect(0, 0, W, H);

    const s = Math.min(W / 680, H / 560, 1.22);
    const cx = W * 0.5;
    const cy = H * 0.54;

    drawCuttingMat(cx, cy, s);
    drawCurlingRibbon(cx, cy, s, progress);
    drawSharpener(cx, cy, s);
    drawPencil(cx, cy, s, progress);

    // Floating monochrome words & notes rising gently and fading out
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life += 0.016;
      if (f.life >= f.maxLife) {
        floaters.splice(i, 1);
        continue;
      }
      const k = f.life / f.maxLife;
      f.x += (f.vx + Math.sin(t * 2 + f.phase) * 14) * 0.016;
      f.y += f.vy * 0.016;

      ctx.save();
      ctx.globalAlpha = Math.sin(k * Math.PI) * 0.85;
      ctx.fillStyle = '#181818';
      ctx.font = f.isWord
        ? `italic 400 ${f.size}px "Noto Serif SC", Georgia, serif`
        : `${f.size}px "Inter", serif`;
      ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    if (isActive) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  }

  scCanvas.addEventListener('click', () => {
    if (hint) hint.classList.add('hidden');
    reset();
  });
  if (replayBtn) replayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    reset();
  });

  window.addEventListener('resize', resize);
  resize();

  window.PAGE8_CTRL = {
    activate: () => {
      isActive = true;
      resize();
      if (!rafId) rafId = requestAnimationFrame(render);
    },
    deactivate: () => {
      isActive = false;
    },
    replay: reset
  };
})();
