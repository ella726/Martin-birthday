/* =========================================================
   Main App Controller — Martin Birthday (Pages 3 -> 10)
   Handles page navigation, dark/light nav adaptation,
   Page 6 exact blockprint rectangle injection, and lifecycle.
   ========================================================= */
(function () {
  const stage = document.getElementById('stage');
  const nav = document.getElementById('pageNav');
  const navBtns = Array.from(nav.querySelectorAll('button'));
  const cue = document.getElementById('scrollCue');
  const cueText = document.getElementById('scrollCueText');
  const pages = Array.from(document.querySelectorAll('.page'));

  // Exact percentage rectangles detected from page6-bg.png (564 x 671)
  const BLOCKPRINT_SLOTS = [
    { x: 62.23, y: 70.94, w: 9.04,  h: 13.56 },
    { x: 73.23, y: 75.11, w: 12.94, h: 9.54  },
    { x: 24.11, y: 64.08, w: 11.88, h: 6.86  },
    { x: 72.52, y: 57.23, w: 11.70, h: 6.56  },
    { x: 15.07, y: 74.52, w: 9.40,  h: 9.84  },
    { x: 27.13, y: 14.90, w: 8.33,  h: 8.05  },
    { x: 50.35, y: 79.58, w: 9.57,  h: 7.00  },
    { x: 16.31, y: 23.70, w: 8.33,  h: 8.35  }
  ];

  function populateBlockprint() {
    const frame = document.getElementById('blockprintFrame');
    const bp = (window.MARTIN_ASSETS && window.MARTIN_ASSETS.blockprint) || [];
    if (!frame || bp.length === 0) return;

    BLOCKPRINT_SLOTS.forEach((slot, idx) => {
      const photo = bp[idx];
      if (!photo) return;
      const el = document.createElement('div');
      el.className = 'blockprint-slot';
      el.style.left = `${slot.x}%`;
      el.style.top = `${slot.y}%`;
      el.style.width = `${slot.w}%`;
      el.style.height = `${slot.h}%`;

      const img = document.createElement('img');
      img.src = photo.src;
      img.alt = photo.name || `Martin blockprint ${idx + 1}`;
      img.loading = 'lazy';
      el.appendChild(img);
      frame.appendChild(el);
    });
  }

  const controllers = {
    '3': window.PAGE3_CTRL,
    '4': window.PAGE4_CTRL,
    '5': window.PAGE5_CTRL,
    '7': window.PAGE7_CTRL,
    '8': window.PAGE8_CTRL,
    '9': window.PAGE9_CTRL,
    '10': window.PAGE10_CTRL,
    '11': window.PAGE11_CTRL
  };

  let activePageNum = null;

  function setActivePage(pageEl) {
    const num = pageEl.dataset.page;
    const isDark = pageEl.dataset.theme === 'dark';

    if (activePageNum && activePageNum !== num && controllers[activePageNum]?.deactivate) {
      controllers[activePageNum].deactivate();
    }
    activePageNum = num;

    if (controllers[num]?.activate) {
      controllers[num].activate();
    }

    nav.classList.toggle('on-dark', isDark);
    cue.classList.toggle('on-dark', isDark);
    if (cueText) cueText.textContent = `${String(num).padStart(2, '0')} / 11`;

    navBtns.forEach(b => {
      b.classList.toggle('active', b.dataset.target === pageEl.id);
    });
  }

  // Smooth jump via right-hand indicator
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Keyboard arrow navigation
  window.addEventListener('keydown', (e) => {
    const idx = pages.findIndex(p => p.dataset.page === activePageNum);
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      if (idx >= 0 && idx < pages.length - 1) {
        pages[idx + 1].scrollIntoView({ behavior: 'smooth' });
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      if (idx > 0) {
        pages[idx - 1].scrollIntoView({ behavior: 'smooth' });
      }
    }
  });

  // Observe visible page
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
        setActivePage(entry.target);
      }
    });
  }, { root: stage, threshold: [0.55] });

  pages.forEach(p => observer.observe(p));

  populateBlockprint();
  if (pages[0]) setActivePage(pages[0]);
})();
