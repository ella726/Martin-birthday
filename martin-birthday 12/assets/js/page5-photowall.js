/* =========================================================
   Page 5 · Breathing Photo Wall (ref-05-photowall.mp4)
   Radial ring cluster intro -> staggered scattered layout ->
   subtle breathing drift; monochrome by default, color on hover/touch.
   ========================================================= */
(function () {
  const viewport = document.getElementById('wallViewport');
  const labelsLayer = document.getElementById('wallLabels');
  const replayBtn = document.getElementById('p5ReplayBtn');
  const hint = document.getElementById('p5Hint');
  if (!viewport) return;

  const photos = (window.MARTIN_ASSETS && window.MARTIN_ASSETS.wall) || [];
  let items = [];
  let animState = 'scattered'; // ring | scattered
  let stateStart = 0;
  let rafId = null;
  let isActivePage = false;

  const cornerMeta = [
    { text: '[ 001 ]', top: '4%', left: '3%' },
    { text: 'ARCHIVE · MARTIN', top: '4%', left: '42%' },
    { text: `[ ${String(photos.length).padStart(3, '0')} ]`, top: '4%', right: '5%' },
    { text: 'MONOCHROME\nSTUDY', bottom: '8%', left: '3%' },
    { text: 'HOVER / TAP\nTO COLOR', bottom: '8%', right: '5%' }
  ];

  function buildLabels() {
    if (!labelsLayer) return;
    labelsLayer.innerHTML = '';
    cornerMeta.forEach(m => {
      const d = document.createElement('div');
      d.className = 'wall-label-item';
      d.style.whiteSpace = 'pre-line';
      if (m.top) d.style.top = m.top;
      if (m.bottom) d.style.bottom = m.bottom;
      if (m.left) d.style.left = m.left;
      if (m.right) d.style.right = m.right;
      d.textContent = m.text;
      labelsLayer.appendChild(d);
    });
  }

  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function buildItems() {
    viewport.querySelectorAll('.wall-item').forEach(el => el.remove());
    items = [];

    const n = photos.length;
    if (n === 0) return;

    const cols = window.innerWidth < 640 ? 6 : (photos.length > 48 ? 10 : 6);
    const rows = Math.ceil(n / cols);

    photos.forEach((p, idx) => {
      const el = document.createElement('div');
      el.className = 'wall-item';

      const inner = document.createElement('div');
      inner.className = 'wall-item-inner';

      const img = document.createElement('img');
      img.src = p.src;
      img.alt = p.label || `Martin ${idx + 1}`;
      img.loading = 'lazy';
      img.draggable = false;

      inner.appendChild(img);
      el.appendChild(inner);

      if (idx % 3 === 0) {
        const cap = document.createElement('div');
        cap.className = 'wall-caption';
        cap.textContent = p.label || `NO.${String(idx + 1).padStart(2, '0')}`;
        el.appendChild(cap);
      }

      const aspect = p.w && p.h ? p.w / p.h : 1;
      const baseUnit = window.innerWidth < 640 ? 52 : (photos.length > 48 ? 82 : 108);
      const sizeScale = 0.72 + hash(idx + 11) * 0.56;
      let w = baseUnit * sizeScale * (aspect >= 1 ? 1.15 : 0.85);
      let h = w / Math.max(0.65, Math.min(1.55, aspect));

      el.style.width = `${w.toFixed(1)}px`;
      el.style.height = `${h.toFixed(1)}px`;

      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cellX = ((col + 0.5) / cols - 0.5) * 0.88;
      const cellY = ((row + 0.5) / rows - 0.5) * 0.76;
      const tx = cellX + (hash(idx * 3 + 1) - 0.5) * 0.085;
      const ty = cellY + (hash(idx * 5 + 2) - 0.5) * 0.08;

      const angle = (idx / n) * Math.PI * 2;
      const ringR = Math.min(window.innerWidth, window.innerHeight) * (0.16 + (idx % 4) * 0.055);

      const item = {
        el,
        tx, ty,
        ringAngle: angle,
        ringR,
        driftPhase: hash(idx + 7) * Math.PI * 2,
        driftSpeed: 0.45 + hash(idx + 17) * 0.55,
        driftAmp: 5 + hash(idx + 23) * 7,
        rot: (hash(idx + 31) - 0.5) * 2.2,
        active: false
      };

      el.addEventListener('touchstart', (e) => {
        e.stopPropagation();
        items.forEach(other => {
          if (other !== item) {
            other.active = false;
            other.el.classList.remove('is-active');
          }
        });
        item.active = !item.active;
        item.el.classList.toggle('is-active', item.active);
        if (hint) hint.classList.add('hidden');
      }, { passive: true });

      el.addEventListener('mouseenter', () => {
        if (hint) hint.classList.add('hidden');
      });

      viewport.appendChild(el);
      items.push(item);
    });
  }

  function playIntro() {
    animState = 'ring';
    stateStart = performance.now();
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function tick(now) {
    const W = viewport.clientWidth || window.innerWidth;
    const H = viewport.clientHeight || window.innerHeight;
    const elapsed = (now - stateStart) / 1000;
    const t = now * 0.001;

    if (animState === 'ring' && elapsed > 1.7) {
      animState = 'scattered';
      stateStart = now;
    }

    const scatterProgress = animState === 'scattered' ? Math.min(1, elapsed / 1.15) : 0;
    const ep = easeOutCubic(scatterProgress);

    items.forEach((item) => {
      const rx = Math.cos(item.ringAngle + t * 0.16) * item.ringR;
      const ry = Math.sin(item.ringAngle + t * 0.16) * item.ringR;

      const sx = item.tx * W + Math.sin(t * item.driftSpeed + item.driftPhase) * item.driftAmp;
      const sy = item.ty * H + Math.cos(t * item.driftSpeed * 0.8 + item.driftPhase) * item.driftAmp;

      let x, y, sc, op;
      if (animState === 'ring') {
        const ringIn = easeOutCubic(Math.min(1, elapsed / 0.85));
        x = rx * ringIn;
        y = ry * ringIn;
        sc = 0.52 + 0.25 * ringIn;
        op = ringIn;
      } else {
        x = rx + (sx - rx) * ep;
        y = ry + (sy - ry) * ep;
        sc = 0.77 + 0.23 * ep;
        op = 1;
      }

      item.el.style.opacity = op.toFixed(3);
      item.el.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) scale(${sc.toFixed(3)}) rotate(${item.rot.toFixed(2)}deg)`;
    });

    if (isActivePage || animState === 'ring' || scatterProgress < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  if (replayBtn) replayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    playIntro();
  });

  window.addEventListener('resize', () => {
    buildItems();
    if (isActivePage && !rafId) rafId = requestAnimationFrame(tick);
  });

  buildLabels();
  buildItems();

  window.PAGE5_CTRL = {
    activate: () => {
      isActivePage = true;
      if (stateStart === 0) playIntro();
      else if (!rafId) rafId = requestAnimationFrame(tick);
    },
    deactivate: () => { isActivePage = false; },
    replay: playIntro
  };
})();
