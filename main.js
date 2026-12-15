// =====================================================================
//  main.js - connects the game to the web page
//  canvas sizing, pointer/touch/keyboard events, the frame loop
// =====================================================================
(function () {
  'use strict';
  const TLC = window.TLC;
  const canvas = document.getElementById('game');
  const loading = document.getElementById('loading');
  const ctx = canvas.getContext('2d', { alpha: false });

  const makeCanvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  };

  let ui = null;
  let vw = 0, vh = 0, dpr = 1, scale = 1, offX = 0, offY = 0;
  let tipShown = false;

  function resize() {
    vw = Math.max(1, window.innerWidth);
    vh = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ui.setView(vw, vh, dpr);
    scale = ui.viewScale;
    offX = (vw - ui.W * scale) / 2;
    offY = (vh - ui.H * scale) / 2;
    // a phone held sideways gets small buttons: say so once
    if (!tipShown && vw > vh && vh < 500 && (navigator.maxTouchPoints > 0 || 'ontouchstart' in window)) {
      tipShown = true;
      ui.toast('Tip: hold your phone upright for bigger buttons.');
    }
  }

  // CSS pixels of the page -> logical game coordinates
  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left - offX) / scale, y: (e.clientY - r.top - offY) / scale };
  }

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = TLC.theme.bgTop.css;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const k = dpr * scale;
    ctx.setTransform(k, 0, 0, k, offX * dpr, offY * dpr);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, ui.W, ui.H);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ui.drawAll(ctx);
    ctx.restore();
  }

  let last = 0;
  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    ui.update(dt);
    if (ui.needsRedraw()) render();
    window.requestAnimationFrame(frame);
  }

  function bindInput() {
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button > 0) return;
      const p = toLogical(e);
      ui.trackMouse = e.pointerType === 'mouse';
      ui.pointerDown(p.x, p.y);
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      ui.trackMouse = true;
      const p = toLogical(e);
      ui.pointerMove(p.x, p.y);
    });
    const release = (e) => { if (e.pointerType !== 'mouse') ui.pointerLeave(); };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('pointerleave', () => ui.pointerLeave());
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;   // leave browser shortcuts alone
      if (ui.keyDown(e.code)) e.preventDefault();
    });

    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => window.setTimeout(resize, 120));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => { ui.dirty = true; });
  }

  function start() {
    TLC.initGfx(makeCanvas);
    ui = new TLC.GameUI({ makeCanvas });
    resize();
    bindInput();
    window.TLC.app = ui;                     // handy for debugging in the browser console
    if (loading) loading.style.display = 'none';
    canvas.style.visibility = 'visible';
    last = performance.now();
    window.requestAnimationFrame(frame);
  }

  // wait for the four fonts, then start (start anyway after 4 s so a slow network never blocks the game)
  const families = ['"TLC Sans"', '"TLC Sans Bold"', '"TLC Serif"', '"TLC Serif Bold"'];
  let started = false;
  const go = () => { if (!started) { started = true; start(); } };
  if (document.fonts && document.fonts.load) {
    Promise.all(families.map((f) => document.fonts.load('16px ' + f, 'AaBb 0123')))
      .then(go, go);
    window.setTimeout(go, 4000);
    // if the fonts arrive after a slow start, forget measurements made with fallback fonts
    document.fonts.addEventListener('loadingdone', () => {
      if (started) { TLC.initGfx(makeCanvas); ui.backdropKey = ''; ui.dirty = true; }
    });
  } else {
    go();
  }
})();
