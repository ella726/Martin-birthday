/* =========================================================
   Page 7 · Cassette + 3-Song Full-Track Spotify Queue
   Order: 1. What You Want -> 2. REDRED -> 3. Wassup (CORTIS)
   Uses official Spotify IFrame API; auto-advances at end of track.
   Click toggles play/pause; mouseleave pauses; touch toggles.
   ========================================================= */
(function () {
  const btn = document.getElementById('cassetteBtn');
  const statusEl = document.getElementById('cassetteStatus');
  const hint = document.getElementById('p7Hint');
  const reelL = document.getElementById('reelLeft');
  const reelR = document.getElementById('reelRight');
  const tapeCanvas = document.getElementById('cassette-canvas');
  const dock = document.getElementById('spotifyDock');
  if (!btn || !tapeCanvas) return;

  const ctx = tapeCanvas.getContext('2d');

  // Official CORTIS Spotify track URIs (full tracks, sequential queue)
  const PLAYLIST = [
    { title: 'What You Want', uri: 'spotify:track:3nDV7BC1cRsyNAHejaSUhe' },
    { title: 'REDRED',        uri: 'spotify:track:2fCwv2ppU5nTRTckomIGsd' },
    { title: 'Wassup',        uri: 'spotify:track:3dCdcURa0Kk5UWXRY00HQy' }
  ];

  let trackIdx = 0;
  let spotifyController = null;
  let spotifyReady = false;
  let isPlaying = false;
  let reelAngle = 0;
  let rafId = null;
  let t = 0;
  let touchMode = false;
  let lastPos = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = tapeCanvas.clientWidth || 500;
    const h = tapeCanvas.clientHeight || 400;
    tapeCanvas.width = Math.max(1, Math.floor(w * dpr));
    tapeCanvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateStatus(prefix) {
    const cur = PLAYLIST[trackIdx];
    const idxLabel = `${String(trackIdx + 1).padStart(2, '0')} / 03`;
    if (statusEl) {
      statusEl.textContent = `${prefix ? prefix + ' · ' : ''}${idxLabel} · ${cur.title.toUpperCase()}`;
    }
  }

  function advanceTrack() {
    trackIdx = (trackIdx + 1) % PLAYLIST.length;
    lastPos = 0;
    if (spotifyController && spotifyReady) {
      try {
        spotifyController.loadUri(PLAYLIST[trackIdx].uri);
        if (isPlaying) {
          setTimeout(() => { try { spotifyController.play(); } catch (_) {} }, 250);
        }
      } catch (_) {}
    }
    updateStatus(isPlaying ? 'PLAYING' : 'READY');
  }

  window.onSpotifyIframeApiReady = (IFrameAPI) => {
    const el = document.getElementById('spotifyEmbed');
    if (!el) return;
    IFrameAPI.createController(
      el,
      { uri: PLAYLIST[0].uri, width: 280, height: 80 },
      (controller) => {
        spotifyController = controller;
        spotifyReady = true;
        controller.addListener('playback_update', (ev) => {
          const data = ev && ev.data ? ev.data : {};
          const pos = data.position || 0;
          const dur = data.duration || 0;
          // Auto-advance when current full track finishes (or hits 30s preview end if logged out)
          if (isPlaying && dur > 0 && pos >= dur - 600 && pos > lastPos) {
            advanceTrack();
          }
          lastPos = pos;
        });
      }
    );
  };

  function togglePlayback(forcePlay) {
    const next = typeof forcePlay === 'boolean' ? forcePlay : !isPlaying;
    isPlaying = next;
    if (hint) hint.classList.add('hidden');

    if (isPlaying) {
      if (spotifyController && spotifyReady) {
        try { spotifyController.play(); } catch (_) {
          if (dock) dock.classList.add('fallback-visible');
        }
      }
      updateStatus('PLAYING');
      if (!rafId) rafId = requestAnimationFrame(render);
    } else {
      if (spotifyController && spotifyReady) {
        try { spotifyController.pause(); } catch (_) {}
      }
      btn.style.transform = '';
      updateStatus('PAUSED');
    }
  }

  function render() {
    t += 0.016;
    const w = tapeCanvas.clientWidth || 500;
    const h = tapeCanvas.clientHeight || 400;
    ctx.clearRect(0, 0, w, h);

    const anchorX = w * 0.5;
    const anchorY = h * 0.51;
    const spread = w * 0.04;

    if (isPlaying) {
      reelAngle = (reelAngle + 4.4) % 360;
      if (reelL) reelL.style.transform = `rotate(${reelAngle}deg)`;
      if (reelR) reelR.style.transform = `rotate(${reelAngle}deg)`;

      const beat = Math.pow(Math.abs(Math.sin(t * 6.8)), 4);
      const scale = 1.0 + beat * 0.032;
      const tilt = Math.sin(t * 3.4) * 1.1;
      btn.style.transform = `scale(${scale.toFixed(4)}) rotate(${tilt.toFixed(2)}deg)`;
    }

    const sway = isPlaying ? Math.sin(t * 5.2) * 18 : Math.sin(t * 1.4) * 3;
    const drop = isPlaying ? h * (0.28 + Math.sin(t * 7.5) * 0.03) : h * 0.14;
    const sway2 = isPlaying ? Math.cos(t * 4.4) * 24 : 0;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(anchorX - spread, anchorY);
    ctx.bezierCurveTo(
      anchorX - spread - 12 + sway * 0.5, anchorY + drop * 0.55,
      anchorX + sway + sway2 * 0.4, anchorY + drop,
      anchorX + spread + 6 + sway * 0.3, anchorY + drop * 0.58
    );
    ctx.bezierCurveTo(
      anchorX + spread + 14, anchorY + drop * 0.25,
      anchorX + spread + 2, anchorY + 12,
      anchorX + spread, anchorY
    );
    ctx.lineWidth = isPlaying ? 2.6 : 2.1;
    ctx.strokeStyle = 'rgba(20, 20, 20, 0.9)';
    ctx.stroke();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = 'rgba(220, 220, 220, 0.38)';
    ctx.stroke();

    if (isPlaying) {
      ctx.beginPath();
      ctx.moveTo(anchorX - spread * 0.4, anchorY);
      ctx.bezierCurveTo(
        anchorX - 28 - sway, anchorY + drop * 0.65,
        anchorX + 26 + sway2, anchorY + drop * 1.15,
        anchorX + spread * 0.5, anchorY
      );
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(18, 18, 18, 0.62)';
      ctx.stroke();
    }
    ctx.restore();

    if (isPlaying || Math.abs(sway) > 0.1) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  }

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (touchMode) return;
    togglePlayback();
  });

  btn.addEventListener('mouseleave', () => {
    if (!touchMode && isPlaying) togglePlayback(false);
  });

  btn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchMode = true;
    togglePlayback();
  }, { passive: false });

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  updateStatus('CLICK TO PLAY');
  rafId = requestAnimationFrame(render);

  window.PAGE7_CTRL = {
    activate: () => {
      resizeCanvas();
      if (!rafId) rafId = requestAnimationFrame(render);
    },
    deactivate: () => {
      if (isPlaying) togglePlayback(false);
    }
  };
})();
