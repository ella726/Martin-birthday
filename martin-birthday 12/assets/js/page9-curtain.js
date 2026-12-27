/* =========================================================
   Page 9 · Silk Text Curtain Tear + Moth-Emerging Korean Text
   (ref-09-curtain.mp4)
   Trimmed real tearing sound: assets/audio/curtain-tear.mp3
   ========================================================= */
(function () {
  const curtainCanvas = document.getElementById('p9-curtain-canvas');
  const mothCanvas = document.getElementById('p9-moth-canvas');
  const paperSheet = document.getElementById('p9Paper');
  const finalTextEl = document.getElementById('p9FinalText');
  const tearAudio = document.getElementById('p9TearAudio');
  const replayBtn = document.getElementById('p9ReplayBtn');
  const hint = document.getElementById('p9Hint');
  if (!curtainCanvas || !mothCanvas || !finalTextEl) return;

  const cctx = curtainCanvas.getContext('2d');
  const mctx = mothCanvas.getContext('2d');

  // Exact verbatim Korean text required by user prompt
  const KOREAN_TEXT = [
    '네 세상이 맑고 투명하기를. 매번의 몸부림 끝에, 너의 서툼을 조금쯤 품어줄 수 있는 넓은 평지에 닿기를. 천운이 따르고, 지리(地利)가 따르고, 인화(人和)가 따르기를. 음악과 역할이 너를 저버리지 않기를. 흔들리는 모든 사랑이 너를 마주할 때 너그러워지고 굳건해지기를.',
    '네가 가볍게 여겨지지 않기를.',
    '마음에 걸리는 게 너무나 많아도, 더 이상 아쉬움을 말하지 마. 그것들은 네가 과거에 두고 온 게 아니니까. 그 기대도, 외면도, 연민도, 넘기 어려웠던 것들도, 모두 곧 닿을 수 있는 것이 될 거야. COER들도 너와 똑같이 굳게 믿고 있어.',
    '온갖 시비를 피해 온 뒤, 삶의 궤적은 흔들리며 얽히고, 때로는 흐릿하고 때로는 선명해. 하지만 어디에서든, 너를 보기만 하면, 나는 1초 전보다 더 확신해. 너를 사랑해. 너의 눈물을, 너의 숨결을, 사랑이 존재한다고 지나치게 확신할 때마다 꽉 쥐는 너의 손바닥을 사랑해.',
    '생일 축하해, Martin.'
  ].join('\n\n');

  const CURTAIN_WORDS = 'silken thread memory martin cortis echo breathe tear drift whisper light shadow ';

  let W = 0, H = 0, DPR = 1;
  let rafId = null;
  let state = 'intact'; // intact | tearing | moths | settled
  let tearProgress = 0;
  let mothTime = 0;
  let isActive = false;

  const COLS = 60, ROWS = 38;
  let nodes = [];
  let charSpans = [];
  let moths = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = curtainCanvas.clientWidth || window.innerWidth;
    H = curtainCanvas.clientHeight || window.innerHeight;
    [curtainCanvas, mothCanvas].forEach(c => {
      c.width = Math.max(1, Math.floor(W * DPR));
      c.height = Math.max(1, Math.floor(H * DPR));
    });
    cctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    mctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    initCloth();
  }

  function initCloth() {
    nodes = [];
    for (let r = 0; r <= ROWS; r++) {
      for (let c = 0; c <= COLS; c++) {
        nodes.push({
          bx: (c / COLS) * W,
          by: (r / ROWS) * H,
          c, r,
          ch: CURTAIN_WORDS[(r * 17 + c * 3) % CURTAIN_WORDS.length]
        });
      }
    }
  }

  function buildTextSpans() {
    finalTextEl.innerHTML = '';
    charSpans = [];
    for (const ch of KOREAN_TEXT) {
      if (ch === '\n') {
        finalTextEl.appendChild(document.createElement('br'));
      } else {
        const s = document.createElement('span');
        s.className = 'p9-char';
        s.textContent = ch;
        finalTextEl.appendChild(s);
        if (ch.trim()) charSpans.push(s);
      }
    }
  }

  function launchMoths() {
    state = 'moths';
    mothTime = 0;
    moths = [];
    if (paperSheet) paperSheet.classList.add('revealed');

    const sampleStep = Math.max(1, Math.floor(charSpans.length / 190));
    charSpans.forEach((span, idx) => {
      const rect = span.getBoundingClientRect();
      const tx = rect.left + rect.width * 0.5;
      const ty = rect.top + rect.height * 0.5;
      if (idx % sampleStep === 0) {
        const sx = W * 0.5 + (Math.random() - 0.5) * 160;
        const sy = H * 0.5 + (Math.random() - 0.5) * 90;
        moths.push({
          ch: span.textContent,
          sx, sy, tx, ty,
          x: sx, y: sy,
          angle: Math.random() * Math.PI * 2,
          radius: 50 + Math.random() * 210,
          freq: 2.3 + Math.random() * 2.9,
          delay: Math.random() * 0.85
        });
      }
    });

    charSpans.forEach((span, idx) => {
      const d = 1400 + (idx / charSpans.length) * 1850;
      setTimeout(() => {
        if (state === 'moths' || state === 'settled') span.classList.add('settled');
      }, d);
    });
  }

  function triggerTear() {
    if (state !== 'intact') return;
    state = 'tearing';
    tearProgress = 0;
    if (hint) hint.classList.add('hidden');

    if (tearAudio) {
      try {
        tearAudio.currentTime = 0;
        tearAudio.play().catch(() => {});
      } catch (_) {}
    }
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  function reset() {
    state = 'intact';
    tearProgress = 0;
    mothTime = 0;
    moths.length = 0;
    if (paperSheet) paperSheet.classList.remove('revealed');
    if (hint) hint.classList.remove('hidden');
    if (tearAudio) {
      try { tearAudio.pause(); tearAudio.currentTime = 0; } catch (_) {}
    }
    charSpans.forEach(s => s.classList.remove('settled'));
    initCloth();
    mctx.clearRect(0, 0, W, H);
    if (isActive && !rafId) rafId = requestAnimationFrame(render);
  }

  function drawCurtain(dt) {
    cctx.clearRect(0, 0, W, H);
    if (state === 'moths' || state === 'settled') return;

    if (state === 'tearing') {
      tearProgress = Math.min(1, tearProgress + dt * 0.34);
      if (tearProgress >= 0.90 && state === 'tearing') {
        launchMoths();
      }
    }

    const time = performance.now() * 0.001;

    // Sheer white silk backdrop fading as it tears open
    cctx.fillStyle = `rgba(248, 248, 246, ${Math.max(0, 0.90 * (1 - tearProgress * 1.18))})`;
    cctx.fillRect(0, 0, W, H);

    cctx.font = `${Math.max(8.5, Math.min(11.5, W / 82))}px "Inter", monospace`;
    cctx.textAlign = 'center';
    cctx.textBaseline = 'middle';

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const u = n.c / COLS;
      const v = n.r / ROWS;

      const seamOffset = 0.46 + Math.sin(v * 7.2) * 0.055;
      const isLeft = u < seamOffset;
      const sag = Math.sin(u * Math.PI) * 32 * (0.18 + tearProgress * 4.8);

      let dx = Math.sin(time * 1.45 + v * 5.2 + u * 4.1) * (2.2 + tearProgress * 11);
      let dy = sag + Math.cos(time * 1.15 + u * 6.0) * 2.8;
      let alpha = 0.84;

      if (state === 'tearing') {
        const pull = Math.pow(tearProgress, 1.32);
        // Silk tears diagonally & hangs like the falling ribbon sheet in ref-09
        if (isLeft) {
          dx -= pull * W * (0.72 + (1 - v) * 0.38);
          dy += pull * H * (0.32 + v * 0.58);
        } else {
          dx += pull * W * (0.58 + v * 0.42);
          dy += pull * H * (0.24 + (1 - u) * 0.65);
        }
        alpha = Math.max(0, 0.90 - tearProgress * 0.94);
      }

      if (alpha <= 0.01) continue;
      cctx.fillStyle = `rgba(18, 18, 18, ${alpha.toFixed(3)})`;
      cctx.fillText(n.ch, n.bx + dx, n.by + dy);
    }
  }

  function drawMoths(dt) {
    mctx.clearRect(0, 0, W, H);
    if (state !== 'moths') return;

    mothTime += dt;
    let activeCount = 0;

    // Brief subtle torn paper slit shadow at the very start of moth burst
    if (mothTime < 1.15) {
      const slitAlpha = (1 - mothTime / 1.15) * 0.22;
      mctx.save();
      mctx.strokeStyle = `rgba(0,0,0,${slitAlpha})`;
      mctx.lineWidth = 3;
      mctx.beginPath();
      mctx.moveTo(W * 0.44, H * 0.42);
      mctx.quadraticCurveTo(W * 0.50, H * 0.52, W * 0.56, H * 0.59);
      mctx.stroke();
      mctx.restore();
    }

    mctx.font = '400 13px "Noto Serif KR", serif';
    mctx.textAlign = 'center';
    mctx.textBaseline = 'middle';

    moths.forEach(m => {
      const localT = mothTime - m.delay;
      if (localT < 0) { activeCount++; return; }

      if (localT < 1.15) {
        activeCount++;
        const flutter = localT / 1.15;
        m.x = m.sx + Math.cos(m.angle + localT * m.freq * 2.1) * m.radius * Math.sin(flutter * Math.PI * 0.72);
        m.y = m.sy + Math.sin(m.angle * 1.3 + localT * m.freq * 1.7) * m.radius * 0.65 * Math.sin(flutter * Math.PI * 0.75);
        mctx.fillStyle = `rgba(18, 18, 18, ${0.88 * Math.min(1, localT * 3)})`;
        mctx.fillText(m.ch, m.x, m.y);
      } else if (localT < 2.25) {
        activeCount++;
        const k = (localT - 1.15) / 1.1;
        const ease = 1 - Math.pow(1 - k, 3);
        m.x = m.x + (m.tx - m.x) * ease * 0.16;
        m.y = m.y + (m.ty - m.y) * ease * 0.16;
        mctx.fillStyle = `rgba(18, 18, 18, ${(1 - k) * 0.85})`;
        mctx.fillText(m.ch, m.x, m.y);
      }
    });

    if (activeCount === 0 || mothTime > 3.9) {
      state = 'settled';
      mctx.clearRect(0, 0, W, H);
    }
  }

  let lastTime = performance.now();
  function render(now) {
    const dt = Math.min(0.05, (now - lastTime) * 0.001);
    lastTime = now;

    drawCurtain(dt);
    drawMoths(dt);

    if (isActive || state === 'tearing' || state === 'moths') {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  }

  curtainCanvas.addEventListener('click', triggerTear);
  curtainCanvas.addEventListener('touchstart', () => triggerTear(), { passive: true });
  if (replayBtn) replayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    reset();
  });

  window.addEventListener('resize', resize);
  buildTextSpans();
  resize();

  window.PAGE9_CTRL = {
    activate: () => {
      isActive = true;
      resize();
      lastTime = performance.now();
      if (!rafId) rafId = requestAnimationFrame(render);
    },
    deactivate: () => {
      isActive = false;
      if (tearAudio) { try { tearAudio.pause(); } catch (_) {} }
    },
    replay: reset
  };
})();
