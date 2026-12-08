/**
 * santa-tracker-snowman.js
 * Interactive HTML5 Canvas Snowman Building Game for JohnB.io (/santa-tracker)
 * Mounts inside <div id="st-snowman-studio"></div>
 */
(function () {
  'use strict';

  const LOGICAL_W = 640;
  const LOGICAL_H = 520;

  // ── Shared single <style id="st-voice-snowman-styles"> injector ─────────────
  function injectModuleStyles(marker, css) {
    let styleEl = document.getElementById('st-voice-snowman-styles');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'st-voice-snowman-styles';
      document.head.appendChild(styleEl);
    }
    if (!styleEl.dataset[marker]) {
      styleEl.textContent += '\n' + css;
      styleEl.dataset[marker] = '1';
    }
  }

  const SNOWMAN_CSS = `
    /* ── Snowman Building Game (scoped to .sts-root) ── */
    .sts-root {
      --sts-gold: #fbbf24;
      --sts-crimson: #ff2e63;
      --sts-emerald: #22c55e;
      --sts-cyan: var(--secondary, #00eefc);
      --sts-bg: var(--background, #0e0e13);
      --sts-card: var(--surface-container, #19191f);
      --sts-ink: var(--on-surface, #f8f5fd);
      --sts-muted: var(--on-surface-variant, #acaab1);
      --sts-border: rgba(255, 255, 255, 0.1);
      font-family: 'Manrope', system-ui, -apple-system, sans-serif;
      color: var(--sts-ink);
    }

    .sts-shell {
      background:
        radial-gradient(circle at 8% 0%, rgba(0, 238, 252, 0.12), transparent 44%),
        radial-gradient(circle at 92% 10%, rgba(255, 46, 99, 0.12), transparent 44%),
        var(--sts-card);
      border: 1px solid rgba(0, 238, 252, 0.22);
      border-radius: 20px;
      padding: 1rem;
      box-shadow: 0 18px 46px rgba(0, 0, 0, 0.35);
      max-width: 100%;
      overflow: hidden;
    }

    .sts-layout {
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
      gap: 0.9rem;
      align-items: start;
      width: 100%;
    }

    .sts-stage-col {
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      min-width: 0;
      max-width: 100%;
    }

    .sts-canvas-frame {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 16px;
      overflow: hidden;
      border: 2px solid rgba(0, 238, 252, 0.3);
      background: #090d1a;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42), 0 0 24px rgba(0, 238, 252, 0.1);
      width: 100%;
      max-width: 100%;
    }

    .sts-canvas {
      display: block;
      width: min(100%, calc(52dvh * 640 / 520));
      max-width: 100%;
      height: auto;
      aspect-ratio: 640 / 520;
      margin: 0 auto;
      touch-action: none;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
    }

    .sts-canvas.is-grabbing {
      cursor: grabbing;
    }

    .sts-canvas.is-hover-part {
      cursor: grab;
    }

    .sts-canvas-hint {
      position: absolute;
      left: 0.7rem;
      top: 0.7rem;
      max-width: calc(100% - 1.4rem);
      padding: 0.3rem 0.68rem;
      border-radius: 999px;
      background: rgba(9, 13, 26, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: #e6f4ff;
      font-size: 0.72rem;
      font-weight: 600;
      backdrop-filter: blur(6px);
      pointer-events: none;
    }

    .sts-stage-actions {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.42rem;
      width: 100%;
    }

    .sts-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.32rem;
      padding: 0.52rem 0.65rem;
      min-height: 40px;
      border-radius: 11px;
      border: 1px solid transparent;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: transform 0.16s ease, box-shadow 0.18s ease, background 0.18s ease, border-color 0.18s ease;
    }

    .sts-btn .material-symbols-outlined {
      font-size: 1rem;
    }

    .sts-btn--dance {
      background: linear-gradient(135deg, var(--sts-crimson), #d91b52 55%, var(--sts-gold));
      color: #fff;
      box-shadow: 0 5px 16px rgba(255, 46, 99, 0.34);
    }

    .sts-btn--dance:hover {
      transform: translateY(-1px);
      box-shadow: 0 7px 22px rgba(255, 46, 99, 0.48);
    }

    .sts-btn--save {
      background: linear-gradient(135deg, var(--sts-gold), #f59e0b);
      color: #150e04;
      box-shadow: 0 5px 14px rgba(251, 191, 36, 0.28);
    }

    .sts-btn--save:hover {
      transform: translateY(-1px);
      box-shadow: 0 7px 20px rgba(251, 191, 36, 0.44);
    }

    .sts-btn--ghost {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.15);
      color: var(--sts-ink);
    }

    .sts-btn--ghost:hover {
      background: rgba(0, 238, 252, 0.12);
      border-color: rgba(0, 238, 252, 0.42);
      transform: translateY(-1px);
    }

    .sts-name-bar {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      background: rgba(14, 14, 19, 0.78);
      border: 1px solid var(--sts-border);
      border-radius: 11px;
      padding: 0.34rem 0.45rem 0.34rem 0.7rem;
      max-width: 100%;
    }

    .sts-name-bar label {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--sts-gold);
      white-space: nowrap;
    }

    .sts-name-input {
      flex: 1 1 100px;
      min-width: 0;
      width: 100%;
      background: transparent;
      border: none;
      color: var(--sts-ink);
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.88rem;
      font-weight: 600;
    }

    .sts-reset-mini {
      display: inline-flex;
      align-items: center;
      gap: 0.2rem;
      padding: 0.3rem 0.55rem;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      background: rgba(255, 255, 255, 0.05);
      color: var(--sts-muted);
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.73rem;
      font-weight: 700;
      cursor: pointer;
      flex-shrink: 0;
    }

    .sts-reset-mini:hover {
      color: #fff;
      border-color: rgba(0, 238, 252, 0.45);
    }

    .sts-name-input:focus {
      outline: none;
    }

    /* ── Controls Column ── */
    .sts-controls-col {
      display: flex;
      flex-direction: column;
      gap: 0.95rem;
      min-width: 0;
    }

    .sts-panel {
      background: rgba(14, 14, 19, 0.64);
      border: 1px solid var(--sts-border);
      border-radius: 16px;
      padding: 0.9rem;
    }

    .sts-section-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--sts-cyan);
      margin: 0 0 0.6rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .sts-scene-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.48rem;
    }

    .sts-chip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
      padding: 0.52rem 0.68rem;
      border-radius: 11px;
      border: 1px solid var(--sts-border);
      background: rgba(255, 255, 255, 0.03);
      color: var(--sts-muted);
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .sts-chip:hover {
      border-color: rgba(0, 238, 252, 0.45);
      color: var(--sts-ink);
    }

    .sts-chip.is-active {
      background: linear-gradient(135deg, rgba(0, 238, 252, 0.2), rgba(255, 46, 99, 0.14));
      border-color: var(--sts-cyan);
      color: #fff;
      box-shadow: 0 0 14px rgba(0, 238, 252, 0.18);
    }

    .sts-body-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      margin-bottom: 0.65rem;
    }

    .sts-body-row .sts-chip {
      flex: 1 1 72px;
    }

    .sts-toggles-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.55rem;
    }

    .sts-toggle-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.42rem;
      padding: 0.44rem 0.72rem;
      border-radius: 999px;
      border: 1px solid var(--sts-border);
      background: rgba(255, 255, 255, 0.04);
      font-size: 0.79rem;
      font-weight: 600;
      color: var(--sts-ink);
      cursor: pointer;
      user-select: none;
    }

    .sts-toggle-pill input {
      accent-color: var(--sts-gold);
      margin: 0;
    }

    /* ── Unified 8-Category Tab Strip ── */
    .sts-tabs {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.34rem;
      margin-bottom: 0.6rem;
    }

    .sts-tab {
      padding: 0.42rem 0.25rem;
      min-height: 36px;
      border-radius: 9px;
      border: 1px solid var(--sts-border);
      background: rgba(255, 255, 255, 0.03);
      color: var(--sts-muted);
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
      text-align: center;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .sts-tab:hover {
      color: var(--sts-ink);
      border-color: rgba(251, 191, 36, 0.45);
    }

    .sts-tab.is-active {
      background: linear-gradient(135deg, rgba(251, 191, 36, 0.24), rgba(255, 46, 99, 0.16));
      border-color: var(--sts-gold);
      color: #fff;
    }

    .sts-subgroup-label {
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--sts-gold);
      margin: 0.45rem 0 0.32rem;
    }

    .sts-subgroup-label:first-child {
      margin-top: 0;
    }

    .sts-items-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.4rem;
    }

    .sts-item-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.22rem;
      min-width: 0;
      padding: 0.38rem 0.22rem;
      border-radius: 11px;
      border: 1px solid var(--sts-border);
      background: rgba(255, 255, 255, 0.035);
      color: var(--sts-ink);
      cursor: pointer;
      transition: transform 0.14s ease, border-color 0.15s ease, background 0.15s ease;
    }

    .sts-item-btn:hover {
      border-color: rgba(251, 191, 36, 0.5);
      background: rgba(251, 191, 36, 0.09);
      transform: translateY(-1px);
    }

    .sts-item-btn.is-active {
      border-color: var(--sts-gold);
      background: linear-gradient(155deg, rgba(251, 191, 36, 0.22), rgba(0, 238, 252, 0.12));
      box-shadow: 0 0 0 1px rgba(251, 191, 36, 0.32);
    }

    .sts-thumb {
      width: 44px;
      height: 36px;
      display: block;
      pointer-events: none;
    }

    .sts-item-name {
      font-size: 0.68rem;
      font-weight: 600;
      text-align: center;
      line-height: 1.15;
      color: #e8e6f0;
    }

    .sts-status {
      font-size: 0.72rem;
      color: var(--sts-muted);
      min-height: 1.1em;
    }

    @media (max-width: 820px) {
      .sts-layout {
        grid-template-columns: minmax(0, 1fr);
        gap: 0.5rem;
      }
      .sts-shell {
        padding: 0;
        border: none;
        border-radius: 0;
        background: transparent;
        box-shadow: none;
      }
      .sts-stage-col,
      .sts-controls-col {
        gap: 0.45rem;
      }
      .sts-canvas-frame {
        border-radius: 14px;
      }
      .sts-canvas {
        width: min(100%, calc(34dvh * 640 / 520));
      }
      .sts-panel {
        padding: 0.55rem;
        border-radius: 13px;
      }
      .sts-tabs {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.28rem;
        margin-bottom: 0.45rem;
      }
      .sts-tab {
        min-height: 34px;
        padding: 0.24rem 0.2rem;
        font-size: 0.7rem;
      }
      .sts-items-grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.32rem;
      }
      .sts-item-btn {
        padding: 0.3rem 0.16rem;
        gap: 0.15rem;
      }
      .sts-thumb {
        width: 38px;
        height: 31px;
      }
      .sts-item-name {
        font-size: 0.64rem;
      }
      .sts-btn {
        min-height: 38px;
        padding: 0.4rem 0.4rem;
        font-size: 0.76rem;
      }
      .sts-status {
        display: none;
      }
      .sts-canvas-hint {
        font-size: 0.62rem;
        padding: 0.18rem 0.48rem;
      }
    }

    /* ── Fullscreen Mode Optimisations (.st-is-fullscreen) ── */
    .st-is-fullscreen .sts-shell {
      padding: 0;
      border: none;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
    }

    .st-is-fullscreen .sts-layout {
      gap: 0.55rem;
    }

    .st-is-fullscreen .sts-canvas {
      width: min(100%, calc(34dvh * 640 / 520));
      height: auto;
      margin: 0 auto;
    }

    .st-is-fullscreen #sts-palette-body {
      max-height: 30dvh;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }

    @media (min-width: 821px) {
      .st-is-fullscreen .sts-canvas {
        width: min(100%, calc(58dvh * 640 / 520));
      }
      .st-is-fullscreen #sts-palette-body {
        max-height: none;
        overflow-y: visible;
      }
    }

    @media (max-height: 520px) and (orientation: landscape) {
      .st-is-fullscreen .sts-layout {
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
        gap: 0.65rem;
        align-items: start;
      }
      .st-is-fullscreen .sts-stage-col {
        position: sticky;
        top: 0;
        gap: 0.35rem;
      }
      .st-is-fullscreen .sts-canvas {
        width: min(100%, calc(60dvh * 640 / 520));
      }
      .st-is-fullscreen .sts-controls-col {
        max-height: calc(100dvh - 3.8rem);
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }
      .st-is-fullscreen #sts-palette-body {
        max-height: none;
      }
      .st-is-fullscreen .sts-btn {
        min-height: 34px;
        padding: 0.32rem 0.45rem;
        font-size: 0.72rem;
      }
      .st-is-fullscreen .sts-name-bar {
        padding: 0.24rem 0.4rem 0.24rem 0.55rem;
      }
    }
  `;

  // ── Internal Web Audio Fallback for Festive Bell Chime ─────────────────────
  let fallbackAudioCtx = null;

  function playSnowmanChime(kind) {
    // Prefer global SantaTracker.playSfx if present
    try {
      if (window.SantaTracker && typeof window.SantaTracker.playSfx === 'function') {
        window.SantaTracker.playSfx(kind === 'pop' ? 'sparkle' : 'bell');
        return;
      }
    } catch {
      // fall through to internal Web Audio chime
    }

    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!fallbackAudioCtx) fallbackAudioCtx = new Ctx();
      if (fallbackAudioCtx.state === 'suspended') fallbackAudioCtx.resume().catch(() => {});
      const ctx = fallbackAudioCtx;
      const t = ctx.currentTime + 0.01;

      const notes = kind === 'pop'
        ? [880, 1318.5]
        : [659.25, 659.25, 659.25, 783.99, 523.25, 587.33, 659.25];
      const step = kind === 'pop' ? 0.06 : 0.13;

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t + i * step);
        gain.gain.setValueAtTime(0.0001, t + i * step);
        gain.gain.exponentialRampToValueAtTime(0.06, t + i * step + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * step + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t + i * step);
        osc.stop(t + i * step + 0.26);
      });
    } catch {
      // ignore audio failures
    }
  }

  // ── Catalogue Definitions ──────────────────────────────────────────────────
  const SCENES = [
    { id: 'aurora',   label: 'Northern Lights' },
    { id: 'workshop', label: 'North Pole Workshop' },
    { id: 'village',  label: 'Snowy Village' },
    { id: 'midnight', label: 'Starry Midnight' },
  ];

  const SHAPES = {
    chubby:  { label: 'Chubby',  rBottom: 88, rMid: 65, rHead: 47, baseY: 424 },
    classic: { label: 'Classic', rBottom: 78, rMid: 58, rHead: 44, baseY: 422 },
    tall:    { label: 'Tall',    rBottom: 68, rMid: 52, rHead: 41, baseY: 426 },
  };

  const TABS = [
    { id: 'hats',    label: 'Hats' },
    { id: 'eyes',    label: 'Eyes' },
    { id: 'noses',   label: 'Nose' },
    { id: 'mouths',  label: 'Mouth' },
    { id: 'scarves', label: 'Scarf' },
    { id: 'arms',    label: 'Props' },
    { id: 'scene',   label: 'Scene' },
    { id: 'style',   label: 'Style' },
  ];

  const CATALOG = {
    hats: [
      { id: 'tophat',   label: 'Top Hat' },
      { id: 'santahat', label: 'Santa Hat' },
      { id: 'beanie',   label: 'Pom Beanie' },
      { id: 'elfhat',   label: 'Elf Hat' },
      { id: 'crown',    label: 'Gold Crown' },
      { id: 'bucket',   label: 'Snow Bucket' },
      { id: 'none',     label: 'No Hat' },
    ],
    eyes: [
      { id: 'coal',       label: 'Coal Eyes' },
      { id: 'buttons',    label: 'Button Eyes' },
      { id: 'wink',       label: 'Happy Wink' },
      { id: 'starry',     label: 'Starry Eyes' },
      { id: 'sunglasses', label: 'Sunglasses' },
    ],
    noses: [
      { id: 'carrot',      label: 'Classic Carrot' },
      { id: 'giantcarrot', label: 'Giant Carrot' },
      { id: 'buttonnose',  label: 'Button Nose' },
      { id: 'rudolph',     label: 'Rudolph Nose' },
    ],
    mouths: [
      { id: 'coalsmile',  label: 'Coal Smile' },
      { id: 'cheeky',     label: 'Cheeky Grin' },
      { id: 'surprised',  label: 'Surprised O' },
      { id: 'santabeard', label: 'Santa Beard' },
    ],
    neckwear: [
      { id: 'redscarf',   label: 'Red Stripe' },
      { id: 'hollyscarf', label: 'Holly Green' },
      { id: 'cyanscarf',  label: 'Neon Cyan' },
      { id: 'bowtie',     label: 'Bow Tie' },
      { id: 'none',       label: 'None' },
    ],
    buttons: [
      { id: 'coalbuttons',  label: 'Coal' },
      { id: 'candybuttons', label: 'Candy Cane' },
      { id: 'starbuttons',  label: 'Gold Stars' },
      { id: 'none',         label: 'None' },
    ],
    arms: [
      { id: 'twigs',   label: 'Twig Arms' },
      { id: 'mittens', label: 'Red Mittens' },
    ],
    props: [
      { id: 'candycane', label: 'Candy Cane' },
      { id: 'broom',     label: 'Wood Broom' },
      { id: 'lantern',   label: 'Lantern' },
      { id: 'present',   label: 'Present' },
      { id: 'none',      label: 'No Prop' },
    ],
  };

  // ── Geometry Helper ────────────────────────────────────────────────────────
  function getSnowmanMetrics(shapeKey) {
    const s = SHAPES[shapeKey] || SHAPES.classic;
    const cx = LOGICAL_W * 0.5;
    const bottomY = s.baseY - s.rBottom * 0.72;
    const midY = bottomY - s.rBottom * 0.82 - s.rMid * 0.62;
    const headY = midY - s.rMid * 0.8 - s.rHead * 0.66;
    return {
      cx,
      baseY: s.baseY,
      bottomY,
      midY,
      headY,
      rBottom: s.rBottom,
      rMid: s.rMid,
      rHead: s.rHead,
    };
  }

  // ── Canvas 2D Drawing Primitives ───────────────────────────────────────────
  function drawStar(ctx, x, y, spikes, outerR, innerR) {
    let rot = -Math.PI / 2;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(rot) * outerR, y + Math.sin(rot) * outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(x + Math.cos(rot) * outerR, y + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(x + Math.cos(rot) * innerR, y + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // ── Scene Backgrounds (4 Festive Worlds) ───────────────────────────────────
  function drawScene(ctx, sceneId, timeSec, stars) {
    ctx.save();

    // 1. Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    if (sceneId === 'aurora') {
      sky.addColorStop(0, '#040a18');
      sky.addColorStop(0.5, '#0b1e36');
      sky.addColorStop(1, '#12314c');
    } else if (sceneId === 'workshop') {
      sky.addColorStop(0, '#0d1028');
      sky.addColorStop(0.55, '#1d1b42');
      sky.addColorStop(1, '#2b244e');
    } else if (sceneId === 'village') {
      sky.addColorStop(0, '#0a0f2c');
      sky.addColorStop(0.55, '#1b2452');
      sky.addColorStop(1, '#31376b');
    } else {
      sky.addColorStop(0, '#040611');
      sky.addColorStop(0.55, '#0a1430');
      sky.addColorStop(1, '#15254d');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // 2. Twinkling stars
    stars.forEach(st => {
      const tw = 0.45 + 0.55 * Math.sin(timeSec * st.speed + st.phase);
      ctx.fillStyle = `rgba(255, 252, 235, ${(st.alpha * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r * (0.85 + 0.25 * tw), 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Scene-specific sky/midground art
    if (sceneId === 'aurora') {
      // Animated Northern Lights curtains
      const ribbons = [
        { y: 115, amp: 24, col1: 'rgba(34, 197, 94, 0.34)', col2: 'rgba(0, 238, 252, 0.0)' },
        { y: 145, amp: 28, col1: 'rgba(0, 238, 252, 0.3)',  col2: 'rgba(139, 92, 246, 0.0)' },
        { y: 92,  amp: 18, col1: 'rgba(255, 46, 99, 0.18)', col2: 'rgba(34, 197, 94, 0.0)' },
      ];
      ribbons.forEach((rb, idx) => {
        ctx.save();
        const grad = ctx.createLinearGradient(0, rb.y - 75, 0, rb.y + 75);
        grad.addColorStop(0, rb.col2);
        grad.addColorStop(0.5, rb.col1);
        grad.addColorStop(1, rb.col2);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, rb.y + 70);
        for (let x = 0; x <= LOGICAL_W; x += 24) {
          const wave = Math.sin(x * 0.011 + timeSec * (0.7 + idx * 0.25) + idx * 1.8) * rb.amp;
          ctx.lineTo(x, rb.y + wave - 48);
        }
        for (let x = LOGICAL_W; x >= 0; x -= 24) {
          const wave = Math.sin(x * 0.011 + timeSec * (0.7 + idx * 0.25) + idx * 1.8) * rb.amp;
          ctx.lineTo(x, rb.y + wave + 46);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Snow-capped mountain ridge
      ctx.fillStyle = '#0d2238';
      ctx.beginPath();
      ctx.moveTo(0, 390);
      ctx.lineTo(85, 290);
      ctx.lineTo(170, 355);
      ctx.lineTo(270, 275);
      ctx.lineTo(390, 350);
      ctx.lineTo(520, 265);
      ctx.lineTo(640, 345);
      ctx.lineTo(640, 430);
      ctx.lineTo(0, 430);
      ctx.closePath();
      ctx.fill();

      // Pine silhouettes
      drawPineTree(ctx, 72, 395, 1.05, '#0b2b34');
      drawPineTree(ctx, 132, 402, 0.78, '#0f3640');
      drawPineTree(ctx, 540, 398, 1.15, '#0b2b34');
      drawPineTree(ctx, 595, 408, 0.82, '#0f3640');
    } else if (sceneId === 'workshop') {
      // North Pole Wooden Workshop on the left
      ctx.save();
      ctx.fillStyle = '#5c2d1f';
      ctx.strokeStyle = '#361911';
      ctx.lineWidth = 2;
      ctx.fillRect(36, 278, 152, 122);
      ctx.strokeRect(36, 278, 152, 122);

      // Chimney + smoke
      ctx.fillStyle = '#7c2d2d';
      ctx.fillRect(142, 212, 26, 56);
      for (let i = 0; i < 3; i++) {
        const puffT = (timeSec * 0.45 + i * 0.33) % 1;
        ctx.fillStyle = `rgba(235, 244, 255, ${(0.38 * (1 - puffT)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(156 + Math.sin(puffT * 5) * 8 + puffT * 14, 206 - puffT * 42, 8 + puffT * 11, 0, Math.PI * 2);
        ctx.fill();
      }

      // Steep snowy roof
      ctx.fillStyle = '#881337';
      ctx.beginPath();
      ctx.moveTo(20, 282);
      ctx.lineTo(112, 214);
      ctx.lineTo(204, 282);
      ctx.closePath();
      ctx.fill();
      // Roof snow trim
      ctx.strokeStyle = '#f1f7ff';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(24, 280);
      ctx.lineTo(112, 215);
      ctx.lineTo(200, 280);
      ctx.stroke();

      // Warm glowing arched windows
      [62, 124].forEach(wx => {
        const wGlow = ctx.createRadialGradient(wx + 18, 326, 4, wx + 18, 326, 42);
        wGlow.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
        wGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = wGlow;
        ctx.fillRect(wx - 24, 290, 84, 80);

        ctx.fillStyle = '#fde68a';
        drawRoundedRect(ctx, wx, 304, 36, 44, 14);
        ctx.fill();
        ctx.strokeStyle = '#5c2d1f';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(wx + 18, 304);
        ctx.lineTo(wx + 18, 348);
        ctx.moveTo(wx, 326);
        ctx.lineTo(wx + 36, 326);
        ctx.stroke();
      });

      // Candy-cane North Pole sign on the right
      const poleX = 548;
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(poleX - 6, 260, 12, 144);
      ctx.fillStyle = '#ff2e63';
      for (let py = 266; py < 398; py += 18) {
        ctx.beginPath();
        ctx.moveTo(poleX - 6, py);
        ctx.lineTo(poleX + 6, py - 6);
        ctx.lineTo(poleX + 6, py + 3);
        ctx.lineTo(poleX - 6, py + 9);
        ctx.closePath();
        ctx.fill();
      }
      // Golden finial orb
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(poleX, 256, 10, 0, Math.PI * 2);
      ctx.fill();
      // Wooden sign board
      ctx.fillStyle = '#b91c1c';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, poleX - 58, 274, 108, 28, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NORTH POLE', poleX - 4, 292);
      ctx.restore();

      // Festive fairy lights strung across top
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 32);
      ctx.quadraticCurveTo(LOGICAL_W * 0.5, 84, LOGICAL_W, 32);
      ctx.stroke();
      const bulbColors = ['#ff2e63', '#fbbf24', '#00eefc', '#22c55e'];
      for (let i = 1; i <= 11; i++) {
        const u = i / 12;
        const bx = u * LOGICAL_W;
        const by = (1 - u) * (1 - u) * 32 + 2 * (1 - u) * u * 84 + u * u * 32;
        const col = bulbColors[i % bulbColors.length];
        const glow = 0.65 + 0.35 * Math.sin(timeSec * 3.2 + i * 1.1);
        ctx.fillStyle = col;
        ctx.globalAlpha = glow;
        ctx.beginPath();
        ctx.arc(bx, by + 5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = glow * 0.25;
        ctx.beginPath();
        ctx.arc(bx, by + 5, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    } else if (sceneId === 'village') {
      // Crescent moon
      ctx.save();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(542, 82, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#121a40';
      ctx.beginPath();
      ctx.arc(554, 74, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Distant snowy hill
      ctx.fillStyle = '#c7d9ee';
      ctx.beginPath();
      ctx.ellipse(LOGICAL_W * 0.5, 435, 430, 95, 0, Math.PI, 0);
      ctx.fill();

      // Cottages
      drawCottage(ctx, 48, 328, 86, 62, '#47365e', '#991b1b');
      drawCottage(ctx, 146, 342, 68, 50, '#36415e', '#1e40af');
      drawCottage(ctx, 494, 332, 92, 62, '#4f3548', '#166534');

      // Lit village Christmas tree
      drawPineTree(ctx, 446, 396, 1.0, '#14532d');
      drawStar(ctx, 446, 314, 5, 9, 4);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      const ornaments = [
        [446, 336, '#ff2e63'], [435, 354, '#00eefc'], [456, 358, '#fbbf24'],
        [430, 376, '#fbbf24'], [448, 374, '#ff2e63'], [462, 378, '#00eefc'],
      ];
      ornaments.forEach(([ox, oy, c]) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Starry Midnight: radiant full moon + frosted pines + periodic shooting star
      const moonX = 528;
      const moonY = 92;
      const halo = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 108);
      halo.addColorStop(0, 'rgba(254, 249, 195, 0.52)');
      halo.addColorStop(0.5, 'rgba(186, 230, 253, 0.16)');
      halo.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 108, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(202, 188, 128, 0.28)';
      ctx.beginPath();
      ctx.arc(moonX - 10, moonY - 7, 7, 0, Math.PI * 2);
      ctx.arc(moonX + 12, moonY + 8, 5, 0, Math.PI * 2);
      ctx.arc(moonX + 4, moonY - 14, 4, 0, Math.PI * 2);
      ctx.fill();

      // Occasional shooting star
      const cycle = timeSec % 7;
      if (cycle < 1.1) {
        const p = cycle / 1.1;
        const sx = 95 + p * 230;
        const sy = 52 + p * 85;
        const sg = ctx.createLinearGradient(sx, sy, sx - 65, sy - 24);
        sg.addColorStop(0, 'rgba(255,255,255,0.95)');
        sg.addColorStop(1, 'rgba(0,238,252,0)');
        ctx.strokeStyle = sg;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 65, sy - 24);
        ctx.stroke();
      }

      drawPineTree(ctx, 64, 405, 1.25, '#0c233b');
      drawPineTree(ctx, 128, 412, 0.9, '#112e4d');
      drawPineTree(ctx, 514, 408, 0.92, '#112e4d');
      drawPineTree(ctx, 578, 402, 1.25, '#0c233b');
    }

    // 4. Crisp layered foreground snowdrifts
    const snowBack = ctx.createLinearGradient(0, 385, 0, LOGICAL_H);
    snowBack.addColorStop(0, '#d8e9fa');
    snowBack.addColorStop(1, '#b6d0ea');
    ctx.fillStyle = snowBack;
    ctx.beginPath();
    ctx.moveTo(0, 412);
    ctx.quadraticCurveTo(175, 372, 345, 406);
    ctx.quadraticCurveTo(510, 434, LOGICAL_W, 392);
    ctx.lineTo(LOGICAL_W, LOGICAL_H);
    ctx.lineTo(0, LOGICAL_H);
    ctx.closePath();
    ctx.fill();

    const snowFront = ctx.createLinearGradient(0, 405, 0, LOGICAL_H);
    snowFront.addColorStop(0, '#f7fbff');
    snowFront.addColorStop(0.55, '#e2effc');
    snowFront.addColorStop(1, '#c5dcf3');
    ctx.fillStyle = snowFront;
    ctx.beginPath();
    ctx.moveTo(0, 424);
    ctx.quadraticCurveTo(160, 404, 320, 422);
    ctx.quadraticCurveTo(495, 442, LOGICAL_W, 416);
    ctx.lineTo(LOGICAL_W, LOGICAL_H);
    ctx.lineTo(0, LOGICAL_H);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawPineTree(ctx, x, baseY, scale, color) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#3f2818';
    ctx.fillRect(-5, -14, 10, 16);
    const tiers = [
      { y: -12, w: 34, h: 34 },
      { y: -34, w: 28, h: 32 },
      { y: -54, w: 20, h: 28 },
    ];
    tiers.forEach(t => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, t.y - t.h);
      ctx.lineTo(t.w, t.y);
      ctx.lineTo(-t.w, t.y);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = 'rgba(241, 248, 255, 0.85)';
      ctx.beginPath();
      ctx.moveTo(0, t.y - t.h);
      ctx.lineTo(t.w * 0.48, t.y - t.h * 0.46);
      ctx.quadraticCurveTo(0, t.y - t.h * 0.34, -t.w * 0.48, t.y - t.h * 0.46);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  function drawCottage(ctx, x, y, w, h, wallCol, roofCol) {
    ctx.save();
    ctx.fillStyle = wallCol;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = roofCol;
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 2);
    ctx.lineTo(x + w / 2, y - 28);
    ctx.lineTo(x + w + 8, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#eef6ff';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 1);
    ctx.lineTo(x + w / 2, y - 27);
    ctx.lineTo(x + w + 6, y + 1);
    ctx.stroke();

    // Glowing warm windows
    ctx.fillStyle = '#fde68a';
    const winW = Math.max(12, Math.floor(w * 0.2));
    ctx.fillRect(x + w * 0.18, y + h * 0.32, winW, winW);
    ctx.fillRect(x + w * 0.62, y + h * 0.32, winW, winW);
    ctx.restore();
  }

  // ── Hand-Drawn Vector Snowman Body ─────────────────────────────────────────
  function drawSnowball(ctx, x, y, r) {
    const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.08, x, y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.58, '#f1f7fe');
    grad.addColorStop(0.86, '#cfe2f5');
    grad.addColorStop(1, '#adc7e3');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(130, 165, 205, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Soft top-left highlight glint
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.34, y - r * 0.36, r * 0.24, r * 0.14, -0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawIceAura(ctx, m, timeSec) {
    ctx.save();
    const cx = m.cx;
    const cy = m.midY - 6;
    const pulse = 1 + 0.05 * Math.sin(timeSec * 2.8);
    const aura = ctx.createRadialGradient(cx, cy, 45, cx, cy, 175 * pulse);
    aura.addColorStop(0, 'rgba(0, 238, 252, 0.32)');
    aura.addColorStop(0.55, 'rgba(125, 211, 252, 0.16)');
    aura.addColorStop(1, 'rgba(0, 238, 252, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 175 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting ice diamond sparkles
    for (let i = 0; i < 8; i++) {
      const a = timeSec * 0.8 + (i * Math.PI * 2) / 8;
      const ox = cx + Math.cos(a) * (120 + (i % 2) * 18);
      const oy = cy + Math.sin(a) * 138;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(timeSec + i);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0, 238, 252, 0.85)' : 'rgba(251, 191, 36, 0.85)';
      drawStar(ctx, 0, 0, 4, 6.5, 2.2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ── Hand-Drawn Vector Accessory Renderers ──────────────────────────────────

  function drawHat(ctx, id, x, y, scale) {
    if (!id || id === 'none') return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (id === 'tophat') {
      // Brim
      ctx.fillStyle = '#181822';
      ctx.strokeStyle = '#09090d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 8, 52, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Crown
      const g = ctx.createLinearGradient(-32, -54, 34, -54);
      g.addColorStop(0, '#12121a');
      g.addColorStop(0.35, '#34364a');
      g.addColorStop(1, '#101018');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-34, 6);
      ctx.lineTo(-28, -50);
      ctx.quadraticCurveTo(0, -56, 28, -50);
      ctx.lineTo(34, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Crimson satin ribbon
      ctx.fillStyle = '#ff2e63';
      ctx.fillRect(-32, -10, 64, 13);
      // Gold buckle
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.strokeRect(-9, -11, 18, 15);
    } else if (id === 'santahat') {
      // Red droopy body
      const g = ctx.createLinearGradient(-30, -52, 46, 12);
      g.addColorStop(0, '#ff3b6b');
      g.addColorStop(0.55, '#dc2626');
      g.addColorStop(1, '#991b1b');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-40, 6);
      ctx.quadraticCurveTo(-24, -56, 18, -46);
      ctx.quadraticCurveTo(48, -38, 52, -4);
      ctx.quadraticCurveTo(34, -14, 24, -16);
      ctx.quadraticCurveTo(32, -2, 38, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Fluffy white trim
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      for (let bx = -36; bx <= 36; bx += 14) {
        ctx.beginPath();
        ctx.arc(bx, 7, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Pom-pom
      ctx.beginPath();
      ctx.arc(54, -2, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (id === 'beanie') {
      // Knitted dome
      const g = ctx.createLinearGradient(-38, -40, 38, 8);
      g.addColorStop(0, '#0ea5e9');
      g.addColorStop(0.5, '#0284c7');
      g.addColorStop(1, '#0369a1');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 6, 40, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      // Festive stripe
      ctx.fillStyle = '#ff2e63';
      ctx.beginPath();
      ctx.arc(0, 6, 40, Math.PI * 1.12, Math.PI * 1.88);
      ctx.lineTo(35, -8);
      ctx.lineTo(-35, -8);
      ctx.closePath();
      ctx.fill();
      // Ribbed cuff
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, -43, -4, 86, 18, 9);
      ctx.fill();
      ctx.stroke();
      for (let rx = -34; rx <= 34; rx += 9) {
        ctx.beginPath();
        ctx.moveTo(rx, -3);
        ctx.lineTo(rx, 13);
        ctx.stroke();
      }
      // Fluffy pom-pom
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, -40, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();
    } else if (id === 'elfhat') {
      // Green pointed elf cap
      ctx.fillStyle = '#16a34a';
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-40, 8);
      ctx.quadraticCurveTo(-18, -56, 42, -48);
      ctx.quadraticCurveTo(22, -22, 38, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Red zigzag brim
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-43, 8);
      for (let i = 0; i < 6; i++) {
        const px = -43 + i * 14.4;
        ctx.lineTo(px + 7.2, -6);
        ctx.lineTo(px + 14.4, 8);
      }
      ctx.lineTo(43, 14);
      ctx.lineTo(-43, 14);
      ctx.closePath();
      ctx.fill();
      // Brass jingle bell at tip
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(44, -46, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(38, -44);
      ctx.lineTo(50, -44);
      ctx.stroke();
    } else if (id === 'crown') {
      const g = ctx.createLinearGradient(-36, -34, 36, 12);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.5, '#fbbf24');
      g.addColorStop(1, '#d97706');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-36, 10);
      ctx.lineTo(-40, -24);
      ctx.lineTo(-18, -8);
      ctx.lineTo(0, -34);
      ctx.lineTo(18, -8);
      ctx.lineTo(40, -24);
      ctx.lineTo(36, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Jewels
      const jewels = [
        [-22, -2, '#00eefc'],
        [0, -4, '#ff2e63'],
        [22, -2, '#22c55e'],
      ];
      jewels.forEach(([jx, jy, jc]) => {
        ctx.fillStyle = jc;
        ctx.beginPath();
        ctx.arc(jx, jy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(jx - 1.5, jy - 1.5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (id === 'bucket') {
      ctx.rotate(-0.14);
      const g = ctx.createLinearGradient(-34, -44, 34, 8);
      g.addColorStop(0, '#94a3b8');
      g.addColorStop(0.4, '#e2e8f0');
      g.addColorStop(1, '#64748b');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-36, 10);
      ctx.lineTo(-27, -42);
      ctx.lineTo(27, -42);
      ctx.lineTo(36, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Rim band
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-38, 10);
      ctx.lineTo(38, 10);
      ctx.stroke();
      // Wire handle
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -22, 34, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawEyes(ctx, id, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (id === 'coal') {
      [-15, 15].forEach(ex => {
        ctx.fillStyle = '#18181f';
        ctx.beginPath();
        ctx.ellipse(ex, 0, 6.2, 6.8, ex < 0 ? -0.15 : 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 2, -2, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (id === 'buttons') {
      [-16, 16].forEach(ex => {
        ctx.fillStyle = '#1d4ed8';
        ctx.strokeStyle = '#1e3a8a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ex, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Stitch X
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ex - 3, -3); ctx.lineTo(ex + 3, 3);
        ctx.moveTo(ex + 3, -3); ctx.lineTo(ex - 3, 3);
        ctx.stroke();
      });
    } else if (id === 'wink') {
      // Left sparkling eye
      ctx.fillStyle = '#18181f';
      ctx.beginPath();
      ctx.arc(-15, 0, 6.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-17, -2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Right joyful wink
      ctx.strokeStyle = '#18181f';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(15, 3, 8, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (id === 'starry') {
      [-16, 16].forEach(ex => {
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.6;
        drawStar(ctx, ex, 0, 5, 9, 4.2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(ex - 1.5, -1.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (id === 'sunglasses') {
      // Bridge & frames
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(6, -2);
      ctx.stroke();

      [-18, 18].forEach(ex => {
        ctx.fillStyle = '#0f172a';
        drawRoundedRect(ctx, ex - 13, -8, 26, 16, 5);
        ctx.fill();
        // Neon cyan diagonal sheen
        ctx.strokeStyle = '#00eefc';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ex - 7, 4);
        ctx.lineTo(ex + 2, -5);
        ctx.stroke();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.5;
        drawRoundedRect(ctx, ex - 13, -8, 26, 16, 5);
        ctx.stroke();
      });
    }

    ctx.restore();
  }

  function drawNose(ctx, id, x, y, scale, timeSec) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (id === 'carrot' || id === 'giantcarrot') {
      const len = id === 'giantcarrot' ? 54 : 34;
      const g = ctx.createLinearGradient(0, -7, 0, 7);
      g.addColorStop(0, '#fb923c');
      g.addColorStop(0.55, '#f97316');
      g.addColorStop(1, '#c2410c');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-3, -7);
      ctx.lineTo(len, 1);
      ctx.lineTo(-3, 7);
      ctx.quadraticCurveTo(-8, 0, -3, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Carrot texture lines
      ctx.strokeStyle = 'rgba(124, 45, 18, 0.55)';
      ctx.lineWidth = 1.2;
      for (let lx = 8; lx < len - 6; lx += 10) {
        ctx.beginPath();
        ctx.moveTo(lx, -3.5);
        ctx.lineTo(lx - 1, 3.5);
        ctx.stroke();
      }
      if (id === 'giantcarrot') {
        // Cute green sprout on giant carrot
        ctx.strokeStyle = '#16a34a';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-4, -3); ctx.quadraticCurveTo(-12, -13, -16, -9);
        ctx.moveTo(-4, 0);  ctx.quadraticCurveTo(-14, -4, -18, 1);
        ctx.stroke();
      }
    } else if (id === 'buttonnose') {
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fecdd3';
      ctx.beginPath();
      ctx.arc(-2.5, -2, 1.5, 0, Math.PI * 2);
      ctx.arc(2.5, 2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'rudolph') {
      const pulse = 0.8 + 0.2 * Math.sin((timeSec || 0) * 5.2);
      const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 26 * pulse);
      glow.addColorStop(0, 'rgba(255, 46, 99, 0.78)');
      glow.addColorStop(0.5, 'rgba(255, 46, 99, 0.24)');
      glow.addColorStop(1, 'rgba(255, 46, 99, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(-3, -3, 1, 0, 0, 9.5);
      g.addColorStop(0, '#ff8aa8');
      g.addColorStop(0.45, '#ff1f5a');
      g.addColorStop(1, '#9f1239');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-3, -3, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawMouth(ctx, id, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (id === 'coalsmile') {
      const pts = [
        [-18, -5], [-10, 1], [0, 4], [10, 1], [18, -5],
      ];
      pts.forEach(([px, py]) => {
        ctx.fillStyle = '#18181f';
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (id === 'cheeky') {
      ctx.strokeStyle = '#18181f';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, -4);
      ctx.quadraticCurveTo(0, 11, 18, -4);
      ctx.stroke();
      // Cheeky little pink tongue
      ctx.fillStyle = '#fb7185';
      ctx.strokeStyle = '#be123c';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(8, 3, 5.5, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else if (id === 'surprised') {
      ctx.fillStyle = '#18181f';
      ctx.beginPath();
      ctx.ellipse(0, 1, 7.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(0, 5, 4.2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'santabeard') {
      // Fluffy sculpted white beard
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-28, -8);
      ctx.quadraticCurveTo(-30, 20, 0, 32);
      ctx.quadraticCurveTo(30, 20, 28, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Curled moustache
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.bezierCurveTo(-12, -16, -26, -10, -28, -1);
      ctx.bezierCurveTo(-18, 4, -6, 2, 0, -2);
      ctx.bezierCurveTo(6, 2, 18, 4, 28, -1);
      ctx.bezierCurveTo(26, -10, 12, -16, 0, -6);
      ctx.fill();
      ctx.stroke();
      // Warm little smile peeking out
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(0, 4, 4.5, 0, Math.PI);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawScarf(ctx, id, x, y, scale) {
    if (!id || id === 'none') return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (id === 'bowtie') {
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2;
      // Left wing
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-28, -13);
      ctx.quadraticCurveTo(-33, 0, -28, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right wing
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(28, -13);
      ctx.quadraticCurveTo(33, 0, 28, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gold knot
      ctx.fillStyle = '#fbbf24';
      drawRoundedRect(ctx, -7, -7, 14, 14, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    const palette = id === 'hollyscarf'
      ? { base: '#15803d', stripe: '#22c55e', stroke: '#14532d' }
      : id === 'cyanscarf'
      ? { base: '#06b6d4', stripe: '#a5f3fc', stroke: '#0e7490' }
      : { base: '#e11d48', stripe: '#ffffff', stroke: '#881337' };

    // Hanging scarf tail
    ctx.fillStyle = palette.base;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, 4);
    ctx.lineTo(36, 4);
    ctx.lineTo(42, 62);
    ctx.lineTo(20, 62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stripes on tail
    ctx.fillStyle = palette.stripe;
    for (let sy = 16; sy < 56; sy += 14) {
      ctx.fillRect(19 + (sy - 16) * 0.06, sy, 20, 5.5);
    }

    // Fringe
    ctx.strokeStyle = palette.stripe;
    ctx.lineWidth = 2.4;
    for (let fx = 22; fx <= 40; fx += 4.5) {
      ctx.beginPath();
      ctx.moveTo(fx, 62);
      ctx.lineTo(fx + 1, 71);
      ctx.stroke();
    }

    // Neck wrap
    ctx.fillStyle = palette.base;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -44, -10, 88, 22, 11);
    ctx.fill();
    ctx.stroke();

    // Wrap stripes / details
    if (id === 'redscarf') {
      ctx.fillStyle = '#ffffff';
      for (let sx = -32; sx <= 28; sx += 16) {
        ctx.fillRect(sx, -9, 6, 20);
      }
    } else if (id === 'cyanscarf') {
      ctx.fillStyle = '#ffffff';
      [-24, 0, 24].forEach(sx => {
        drawStar(ctx, sx, 1, 6, 5.5, 2.2);
        ctx.fill();
      });
    } else if (id === 'hollyscarf') {
      // Holly leaves & red berries pin
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.ellipse(-8, 1, 10, 5, -0.45, 0, Math.PI * 2);
      ctx.ellipse(8, 1, 10, 5, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff2e63';
      [[-3, 3], [3, 3], [0, -2]].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  }

  function drawButtons(ctx, id, x, y, scale) {
    if (!id || id === 'none') return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const ys = [-22, 0, 22];
    ys.forEach(by => {
      if (id === 'coalbuttons') {
        ctx.fillStyle = '#1f2029';
        ctx.beginPath();
        ctx.ellipse(0, by, 7, 6.4, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(-2, by - 2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (id === 'candybuttons') {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, by, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Swirl stripes
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 2.2;
        for (let a = 0; a < 4; a++) {
          const ang = (a * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(0, by);
          ctx.quadraticCurveTo(
            Math.cos(ang + 0.5) * 4,
            by + Math.sin(ang + 0.5) * 4,
            Math.cos(ang) * 7,
            by + Math.sin(ang) * 7
          );
          ctx.stroke();
        }
      } else if (id === 'starbuttons') {
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.5;
        drawStar(ctx, 0, by, 5, 8.5, 3.8);
        ctx.fill();
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  function drawArms(ctx, id, m, armWave, offset) {
    ctx.save();
    ctx.translate(offset.dx, offset.dy);

    const leftStartX = m.cx - m.rMid * 0.85;
    const rightStartX = m.cx + m.rMid * 0.85;
    const shoulderY = m.midY - 6;

    // Left arm
    ctx.save();
    ctx.translate(leftStartX, shoulderY);
    ctx.rotate(-0.22 - armWave);
    drawSingleTwigArm(ctx, -1, id === 'mittens');
    ctx.restore();

    // Right arm
    ctx.save();
    ctx.translate(rightStartX, shoulderY);
    ctx.rotate(0.22 + armWave);
    drawSingleTwigArm(ctx, 1, id === 'mittens');
    ctx.restore();

    ctx.restore();
  }

  function drawSingleTwigArm(ctx, dir, withMitten) {
    ctx.strokeStyle = '#6b3f23';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(dir * 38, -14, dir * 74, -28);
    ctx.stroke();
    // Bark highlight
    ctx.strokeStyle = '#9a633e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dir * 6, -2);
    ctx.quadraticCurveTo(dir * 38, -16, dir * 68, -28);
    ctx.stroke();

    if (withMitten) {
      // Cosy red knitted mitten with fluffy cuff
      ctx.save();
      ctx.translate(dir * 76, -29);
      ctx.rotate(dir * -0.25);
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(dir * 8, 0, 15, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Thumb
      ctx.beginPath();
      ctx.ellipse(dir * 3, -11, 7, 5, dir * -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // White fluffy cuff
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      drawRoundedRect(ctx, dir > 0 ? -9 : -3, -11, 11, 22, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      // Forked twig fingers
      ctx.strokeStyle = '#6b3f23';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(dir * 58, -22); ctx.lineTo(dir * 74, -42);
      ctx.moveTo(dir * 74, -28); ctx.lineTo(dir * 92, -32);
      ctx.moveTo(dir * 68, -25); ctx.lineTo(dir * 86, -14);
      ctx.stroke();
    }
  }

  function drawProp(ctx, id, x, y, scale, timeSec) {
    if (!id || id === 'none') return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (id === 'candycane') {
      ctx.rotate(0.18);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.lineTo(0, -18);
      ctx.arc(14, -18, 14, Math.PI, 0, false);
      ctx.stroke();

      ctx.strokeStyle = '#ff2e63';
      ctx.lineWidth = 13;
      ctx.setLineDash([9, 10]);
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.lineTo(0, -18);
      ctx.arc(14, -18, 14, Math.PI, 0, false);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (id === 'broom') {
      ctx.rotate(0.12);
      // Handle
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(0, 54);
      ctx.stroke();
      // Straw brush
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, 36);
      ctx.lineTo(9, 36);
      ctx.lineTo(22, 82);
      ctx.lineTo(-22, 82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Binding band
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-11, 34, 22, 8);
      // Bristle lines
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.4;
      for (let bx = -14; bx <= 14; bx += 7) {
        ctx.beginPath();
        ctx.moveTo(bx * 0.4, 42);
        ctx.lineTo(bx, 81);
        ctx.stroke();
      }
    } else if (id === 'lantern') {
      const flicker = 0.88 + 0.12 * Math.sin((timeSec || 0) * 7.5);
      // Warm glow halo
      const glow = ctx.createRadialGradient(0, 18, 6, 0, 18, 52 * flicker);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
      glow.addColorStop(0.55, 'rgba(251, 191, 36, 0.22)');
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 18, 52 * flicker, 0, Math.PI * 2);
      ctx.fill();
      // Handle ring
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -8, 10, Math.PI, 0);
      ctx.stroke();
      // Cap & base
      ctx.fillStyle = '#1e293b';
      drawRoundedRect(ctx, -18, -4, 36, 8, 4);
      ctx.fill();
      drawRoundedRect(ctx, -18, 34, 36, 8, 4);
      ctx.fill();
      // Glass body
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.4;
      ctx.fillRect(-14, 4, 28, 30);
      ctx.strokeRect(-14, 4, 28, 30);
      // Candle flame
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(0, 19, 4.5, 8 * flicker, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'present') {
      ctx.fillStyle = '#ff2e63';
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, -24, -18, 48, 42, 6);
      ctx.fill();
      ctx.stroke();
      // Gold ribbon cross
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-5, -18, 10, 42);
      ctx.fillRect(-24, -2, 48, 10);
      // Bow loops
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(-9, -22, 9, 5, -0.35, 0, Math.PI * 2);
      ctx.ellipse(9, -22, 9, 5, 0.35, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawRobin(ctx, x, y, scale, timeSec) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const bob = Math.sin((timeSec || 0) * 4.5) * 1.5;
    ctx.translate(0, bob);

    // Little feet
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 12); ctx.lineTo(-4, 20);
    ctx.moveTo(4, 12);  ctx.lineTo(4, 20);
    ctx.stroke();

    // Tail
    ctx.fillStyle = '#5c4033';
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.lineTo(-27, -7);
    ctx.lineTo(-24, 4);
    ctx.closePath();
    ctx.fill();

    // Plump brown body
    ctx.fillStyle = '#6f4e37';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 13, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Cheerful red breast
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(7, 4, 9.5, 9, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Wing (tiny happy flutter)
    ctx.save();
    ctx.translate(-3, 2);
    ctx.rotate(Math.sin((timeSec || 0) * 8) * 0.12);
    ctx.fillStyle = '#4e3524';
    ctx.beginPath();
    ctx.ellipse(-2, 0, 10, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Beak & sparkling eye
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.lineTo(23, -1);
    ctx.lineTo(14, 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(9, -4, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(8.3, -4.7, 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawNameBanner(ctx, text, canvasW, canvasH) {
    const clean = (text || '').trim();
    if (!clean) return;

    ctx.save();
    ctx.font = '700 20px "Space Grotesk", sans-serif';
    const textW = ctx.measureText(clean).width;
    const bannerW = Math.min(canvasW - 80, Math.max(180, textW + 58));
    const bannerH = 38;
    const bx = (canvasW - bannerW) / 2;
    const by = canvasH - 54;

    // Ribbon tails
    ctx.fillStyle = '#9f1239';
    ctx.beginPath();
    ctx.moveTo(bx + 6, by + 6);
    ctx.lineTo(bx - 16, by + 12);
    ctx.lineTo(bx - 6, by + 24);
    ctx.lineTo(bx - 16, by + 36);
    ctx.lineTo(bx + 12, by + 34);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(bx + bannerW - 6, by + 6);
    ctx.lineTo(bx + bannerW + 16, by + 12);
    ctx.lineTo(bx + bannerW + 6, by + 24);
    ctx.lineTo(bx + bannerW + 16, by + 36);
    ctx.lineTo(bx + bannerW - 12, by + 34);
    ctx.closePath();
    ctx.fill();

    // Main festive banner
    const g = ctx.createLinearGradient(bx, by, bx + bannerW, by + bannerH);
    g.addColorStop(0, '#be123c');
    g.addColorStop(0.5, '#e11d48');
    g.addColorStop(1, '#be123c');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, bx, by, bannerW, bannerH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fffbeb';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(clean, canvasW / 2, by + bannerH / 2 + 1, bannerW - 26);
    ctx.restore();
  }

  // ── Render Miniature Vector Thumbnail for Each Accessory Button ────────────
  function paintThumbnail(canvasEl, category, itemId) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 52;
    const h = 44;
    canvasEl.width = w * dpr;
    canvasEl.height = h * dpr;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    if (itemId === 'none') {
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 12, 0, Math.PI * 2);
      ctx.moveTo(w / 2 - 8, h / 2 + 8);
      ctx.lineTo(w / 2 + 8, h / 2 - 8);
      ctx.stroke();
      return;
    }

    if (category === 'hats') {
      drawHat(ctx, itemId, w / 2, h * 0.72, 0.42);
    } else if (category === 'eyes') {
      drawEyes(ctx, itemId, w / 2, h / 2, 0.72);
    } else if (category === 'noses') {
      drawNose(ctx, itemId, itemId === 'giantcarrot' ? 14 : 20, h / 2, itemId === 'giantcarrot' ? 0.62 : 0.85, 0.4);
    } else if (category === 'mouths') {
      drawMouth(ctx, itemId, w / 2, itemId === 'santabeard' ? 16 : h / 2, 0.72);
    } else if (category === 'neckwear') {
      drawScarf(ctx, itemId, w / 2 - (itemId === 'bowtie' ? 0 : 4), itemId === 'bowtie' ? h / 2 : 14, 0.42);
    } else if (category === 'buttons') {
      drawButtons(ctx, itemId, w / 2, h / 2, 0.56);
    } else if (category === 'arms') {
      ctx.save();
      ctx.translate(10, 30);
      ctx.scale(0.42, 0.42);
      drawSingleTwigArm(ctx, 1, itemId === 'mittens');
      ctx.restore();
    } else if (category === 'props') {
      drawProp(ctx, itemId, w / 2, itemId === 'lantern' ? 16 : h / 2, 0.34, 0.5);
    } else if (category === 'robin') {
      drawRobin(ctx, w / 2, h / 2 + 2, 0.85, 0);
    }
  }

  // ── Main Snowman Studio Initialiser ────────────────────────────────────────
  function initSnowmanStudio() {
    const mount = document.getElementById('st-snowman-studio');
    if (!mount || mount.dataset.stsMounted === '1') return;
    mount.dataset.stsMounted = '1';

    injectModuleStyles('snowman', SNOWMAN_CSS);

    const prefersReducedMotion = () =>
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const defaultOffsets = () => ({
      hat:     { dx: 0, dy: 0 },
      eyes:    { dx: 0, dy: 0 },
      nose:    { dx: 0, dy: 0 },
      mouth:   { dx: 0, dy: 0 },
      scarf:   { dx: 0, dy: 0 },
      buttons: { dx: 0, dy: 0 },
      arms:    { dx: 0, dy: 0 },
      prop:    { dx: 0, dy: 0 },
      robin:   { dx: 0, dy: 0 },
    });

    const state = {
      scene: 'aurora',
      shape: 'classic',
      rosyCheeks: true,
      iceAura: false,
      activeTab: 'hats',
      hat: 'tophat',
      eyes: 'coal',
      nose: 'carrot',
      mouth: 'coalsmile',
      scarf: 'redscarf',
      buttons: 'coalbuttons',
      arms: 'twigs',
      prop: 'candycane',
      robin: false,
      name: '',
      offsets: defaultOffsets(),
      danceUntil: 0,
      dragPart: null,
      hoverPart: null,
      dragStartPtr: null,
      dragStartOff: null,
    };

    // Background stars + animated snowflakes + interactive snowballs/sparkles
    const stars = Array.from({ length: 64 }, () => ({
      x: Math.random() * LOGICAL_W,
      y: Math.random() * 290,
      r: 0.8 + Math.random() * 1.7,
      alpha: 0.4 + Math.random() * 0.6,
      speed: 1.2 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
    }));

    const snowflakes = Array.from({ length: 76 }, () => ({
      x: Math.random() * LOGICAL_W,
      y: Math.random() * LOGICAL_H,
      r: 1.4 + Math.random() * 2.8,
      vy: 24 + Math.random() * 44,
      vx: -14 + Math.random() * 28,
      phase: Math.random() * Math.PI * 2,
    }));

    const snowballs = [];
    const sparkles = [];

    function spawnSparkleBurst(x, y, count) {
      const colors = ['#fbbf24', '#00eefc', '#ffffff', '#ff2e63'];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 35 + Math.random() * 110;
        sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          life: 1,
          size: 3 + Math.random() * 4.5,
          color: colors[i % colors.length],
        });
      }
    }

    function dropInteractiveSnowball(targetX, targetY) {
      snowballs.push({
        x: targetX,
        y: Math.max(20, targetY - 85),
        targetY: Math.min(LOGICAL_H - 36, Math.max(targetY, 120)),
        vy: 30,
        r: 7 + Math.random() * 5,
        bounced: false,
        life: 1,
      });
      spawnSparkleBurst(targetX, targetY, 10);
      playSnowmanChime('pop');
    }

    // ── Build DOM Structure (Single-Screen Unified Studio) ───────────────────
    const tabsHtml = TABS.map(t => `
      <button type="button" class="sts-tab ${t.id === state.activeTab ? 'is-active' : ''}" data-sts-tab="${t.id}">
        ${t.label}
      </button>
    `).join('');

    mount.innerHTML = `
      <div class="sts-root">
        <div class="sts-shell">
          <div class="sts-layout">
            <div class="sts-stage-col">
              <div class="sts-canvas-frame">
                <canvas class="sts-canvas" id="sts-canvas" aria-label="Interactive Snowman Builder Canvas"></canvas>
                <div class="sts-canvas-hint">Drag parts to nudge • Tap sky for snowballs</div>
              </div>

              <div class="sts-name-bar">
                <label for="sts-name-input">Name:</label>
                <input id="sts-name-input" class="sts-name-input" type="text" maxlength="28" placeholder="Frosty McJingles" autocomplete="off">
                <button type="button" class="sts-reset-mini" id="sts-reset-btn" title="Start Over">
                  <span class="material-symbols-outlined" style="font-size:0.95rem;" aria-hidden="true">restart_alt</span>
                  <span>Reset</span>
                </button>
              </div>

              <div class="sts-stage-actions">
                <button type="button" class="sts-btn sts-btn--dance" id="sts-dance-btn">
                  <span class="material-symbols-outlined" aria-hidden="true">celebration</span>
                  <span>Shake / Dance</span>
                </button>
                <button type="button" class="sts-btn sts-btn--ghost" id="sts-surprise-btn">
                  <span class="material-symbols-outlined" aria-hidden="true">casino</span>
                  <span>Random</span>
                </button>
                <button type="button" class="sts-btn sts-btn--save" id="sts-save-btn">
                  <span class="material-symbols-outlined" aria-hidden="true">photo_camera</span>
                  <span>Save PNG</span>
                </button>
              </div>
              <div class="sts-status" id="sts-status" aria-live="polite"></div>
            </div>

            <div class="sts-controls-col">
              <div class="sts-panel">
                <div class="sts-tabs" role="tablist" aria-label="Snowman customisation categories">
                  ${tabsHtml}
                </div>
                <div id="sts-palette-body"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const canvas = mount.querySelector('#sts-canvas');
    const ctx = canvas.getContext('2d');
    const paletteBody = mount.querySelector('#sts-palette-body');
    const nameInput = mount.querySelector('#sts-name-input');
    const danceBtn = mount.querySelector('#sts-dance-btn');
    const saveBtn = mount.querySelector('#sts-save-btn');
    const surpriseBtn = mount.querySelector('#sts-surprise-btn');
    const resetBtn = mount.querySelector('#sts-reset-btn');
    const statusEl = mount.querySelector('#sts-status');

    function setStatus(msg) {
      statusEl.textContent = msg;
    }

    // ── High-DPI Canvas Setup ────────────────────────────────────────────────
    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(LOGICAL_W * dpr);
      canvas.height = Math.round(LOGICAL_H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();

    const handleViewportChange = () => {
      resizeCanvas();
      renderFrame(ctx, performance.now() / 1000, { isExport: false });
    };
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('santa:fullscreen', handleViewportChange);

    // ── Compute Part Anchor Points & Hit-Boxes ───────────────────────────────
    function getPartAnchors(m) {
      const o = state.offsets;
      return {
        hat:     { x: m.cx + o.hat.dx,               y: m.headY - m.rHead * 0.88 + o.hat.dy,   rx: 46, ry: 36 },
        eyes:    { x: m.cx + o.eyes.dx,              y: m.headY - 8 + o.eyes.dy,               rx: 32, ry: 16 },
        nose:    { x: m.cx + o.nose.dx,              y: m.headY + 4 + o.nose.dy,               rx: 30, ry: 16 },
        mouth:   { x: m.cx + o.mouth.dx,             y: m.headY + 18 + o.mouth.dy,             rx: 28, ry: 18 },
        scarf:   { x: m.cx + o.scarf.dx,             y: m.headY + m.rHead * 0.92 + o.scarf.dy, rx: 46, ry: 24 },
        buttons: { x: m.cx + o.buttons.dx,           y: m.midY + 6 + o.buttons.dy,             rx: 22, ry: 34 },
        arms:    { x: m.cx + o.arms.dx,              y: m.midY - 8 + o.arms.dy,                rx: 120, ry: 32 },
        prop:    { x: m.cx + m.rMid + 68 + o.prop.dx, y: m.midY - 26 + o.prop.dy,              rx: 34, ry: 52 },
        robin:   { x: m.cx - m.rMid - 56 + o.robin.dx, y: m.midY - 56 + o.robin.dy,            rx: 26, ry: 22 },
      };
    }

    function hitTestPart(px, py) {
      const m = getSnowmanMetrics(state.shape);
      const anchors = getPartAnchors(m);
      // Reverse priority order (topmost accessories first)
      const order = ['robin', 'prop', 'hat', 'nose', 'eyes', 'mouth', 'scarf', 'buttons'];
      for (const part of order) {
        if (part === 'robin' && !state.robin) continue;
        if (part === 'prop' && state.prop === 'none') continue;
        if (part === 'hat' && state.hat === 'none') continue;
        if (part === 'scarf' && state.scarf === 'none') continue;
        if (part === 'buttons' && state.buttons === 'none') continue;
        const a = anchors[part];
        if (Math.abs(px - a.x) <= a.rx && Math.abs(py - a.y) <= a.ry) {
          return part;
        }
      }
      return null;
    }

    // ── Render Single Frame (used by live loop AND high-res PNG exporter) ────
    function renderFrame(targetCtx, timeSec, opts) {
      const isExport = Boolean(opts && opts.isExport);
      const isDancing = !isExport && performance.now() < state.danceUntil;
      const danceT = isDancing ? (state.danceUntil - performance.now()) / 1000 : 0;
      const sway = isDancing
        ? Math.sin(timeSec * 13) * 0.08
        : (prefersReducedMotion() ? 0 : Math.sin(timeSec * 1.4) * 0.012);
      const hop = isDancing ? Math.abs(Math.sin(timeSec * 11)) * -18 : 0;
      const armWave = isDancing
        ? Math.sin(timeSec * 14) * 0.42
        : (prefersReducedMotion() ? 0 : Math.sin(timeSec * 2.1) * 0.06);

      // 1. Background scene
      drawScene(targetCtx, state.scene, timeSec, stars);

      const m = getSnowmanMetrics(state.shape);

      // 2. Ground cast shadow
      targetCtx.save();
      targetCtx.fillStyle = 'rgba(18, 42, 74, 0.22)';
      targetCtx.beginPath();
      targetCtx.ellipse(m.cx, m.baseY + 4, m.rBottom * (1.02 + hop * 0.006), 17, 0, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();

      // 3. Optional glowing ice aura
      if (state.iceAura) {
        drawIceAura(targetCtx, m, timeSec);
      }

      // 4. Snowman + attached accessories (with dance sway & hop!)
      targetCtx.save();
      targetCtx.translate(m.cx, m.baseY);
      targetCtx.rotate(sway);
      targetCtx.translate(-m.cx, -m.baseY + hop);

      // Arms behind torso
      drawArms(targetCtx, state.arms, m, armWave, state.offsets.arms);

      // 3 Snowballs
      drawSnowball(targetCtx, m.cx, m.bottomY, m.rBottom);
      drawSnowball(targetCtx, m.cx, m.midY, m.rMid);
      drawSnowball(targetCtx, m.cx, m.headY, m.rHead);

      // Rosy cheeks
      if (state.rosyCheeks) {
        [-22, 22].forEach(cxOff => {
          const rg = targetCtx.createRadialGradient(
            m.cx + cxOff, m.headY + 9, 1,
            m.cx + cxOff, m.headY + 9, 11
          );
          rg.addColorStop(0, 'rgba(255, 92, 138, 0.55)');
          rg.addColorStop(1, 'rgba(255, 92, 138, 0)');
          targetCtx.fillStyle = rg;
          targetCtx.beginPath();
          targetCtx.arc(m.cx + cxOff, m.headY + 9, 11, 0, Math.PI * 2);
          targetCtx.fill();
        });
      }

      const anchors = getPartAnchors(m);

      // Buttons
      drawButtons(targetCtx, state.buttons, anchors.buttons.x, anchors.buttons.y, 1);

      // Scarf / Bow Tie
      drawScarf(targetCtx, state.scarf, anchors.scarf.x, anchors.scarf.y, 1);

      // Mouth, Eyes, Nose
      drawMouth(targetCtx, state.mouth, anchors.mouth.x, anchors.mouth.y, 1);
      drawEyes(targetCtx, state.eyes, anchors.eyes.x, anchors.eyes.y, 1);
      drawNose(targetCtx, state.nose, anchors.nose.x, anchors.nose.y, 1, timeSec);

      // Hat
      drawHat(targetCtx, state.hat, anchors.hat.x, anchors.hat.y, 1);

      // Held Prop
      drawProp(targetCtx, state.prop, anchors.prop.x, anchors.prop.y, 1, timeSec);

      // Little Robin perched on branch
      if (state.robin) {
        drawRobin(targetCtx, anchors.robin.x, anchors.robin.y, 1, timeSec);
      }

      // Highlight ring when hovering or dragging an accessory
      if (!isExport && (state.dragPart || state.hoverPart)) {
        const activeKey = state.dragPart || state.hoverPart;
        const a = anchors[activeKey];
        if (a) {
          targetCtx.save();
          targetCtx.strokeStyle = state.dragPart ? '#fbbf24' : 'rgba(0, 238, 252, 0.72)';
          targetCtx.lineWidth = 2;
          targetCtx.setLineDash([5, 4]);
          targetCtx.beginPath();
          targetCtx.ellipse(a.x, a.y, a.rx, a.ry, 0, 0, Math.PI * 2);
          targetCtx.stroke();
          targetCtx.restore();
        }
      }

      targetCtx.restore();

      // 5. Falling Snowflakes
      targetCtx.save();
      const flurryBoost = isDancing ? 2.6 : 1;
      snowflakes.forEach(sf => {
        targetCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        targetCtx.beginPath();
        targetCtx.arc(sf.x, sf.y, sf.r * (isDancing ? 1.15 : 1), 0, Math.PI * 2);
        targetCtx.fill();
      });
      if (isDancing && danceT > 0) {
        // Extra swirling blizzard flecks during Shake Snow Globe
        for (let i = 0; i < 24; i++) {
          const sx = ((i * 89 + timeSec * 220 * flurryBoost) % LOGICAL_W);
          const sy = ((i * 61 + timeSec * 160) % LOGICAL_H);
          targetCtx.fillStyle = 'rgba(255, 255, 255, 0.65)';
          targetCtx.beginPath();
          targetCtx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          targetCtx.fill();
        }
      }
      targetCtx.restore();

      // 6. Interactive dropped snowballs & sparkle stars
      if (!isExport) {
        snowballs.forEach(sb => {
          targetCtx.save();
          targetCtx.globalAlpha = sb.life;
          drawSnowball(targetCtx, sb.x, sb.y, sb.r);
          targetCtx.restore();
        });
        sparkles.forEach(sp => {
          targetCtx.save();
          targetCtx.globalAlpha = Math.max(0, sp.life);
          targetCtx.fillStyle = sp.color;
          drawStar(targetCtx, sp.x, sp.y, 4, sp.size, sp.size * 0.36);
          targetCtx.fill();
          targetCtx.restore();
        });
      }

      // 7. Snowman Name Banner (live preview on canvas)
      if (!isExport && state.name.trim()) {
        drawNameBanner(targetCtx, state.name.trim(), LOGICAL_W, LOGICAL_H);
      }
    }

    // ── Animation Loop ───────────────────────────────────────────────────────
    let lastTs = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const timeSec = now / 1000;
      const isDancing = now < state.danceUntil;
      const motionMul = prefersReducedMotion() ? 0.15 : (isDancing ? 2.4 : 1);

      // Update snow
      snowflakes.forEach(sf => {
        sf.y += sf.vy * dt * motionMul;
        sf.x += (sf.vx + Math.sin(timeSec * 1.4 + sf.phase) * 16) * dt * motionMul;
        if (sf.y > LOGICAL_H + 8) {
          sf.y = -8;
          sf.x = Math.random() * LOGICAL_W;
        }
        if (sf.x < -8) sf.x = LOGICAL_W + 8;
        if (sf.x > LOGICAL_W + 8) sf.x = -8;
      });

      // Update dropped snowballs
      for (let i = snowballs.length - 1; i >= 0; i--) {
        const sb = snowballs[i];
        sb.vy += 420 * dt;
        sb.y += sb.vy * dt;
        if (sb.y >= sb.targetY) {
          sb.y = sb.targetY;
          if (!sb.bounced) {
            sb.bounced = true;
            sb.vy = -110;
            spawnSparkleBurst(sb.x, sb.y, 6);
          } else {
            sb.vy = 0;
            sb.life -= dt * 0.55;
            if (sb.life <= 0) snowballs.splice(i, 1);
          }
        }
      }

      // Update sparkle particles
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 120 * dt;
        sp.life -= dt * 1.25;
        if (sp.life <= 0) sparkles.splice(i, 1);
      }

      renderFrame(ctx, timeSec, { isExport: false });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // ── Pointer Drag-to-Nudge & Tap-to-Drop-Snowball ─────────────────────────
    function getCanvasCoords(evt) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((evt.clientX - rect.left) / rect.width) * LOGICAL_W,
        y: ((evt.clientY - rect.top) / rect.height) * LOGICAL_H,
      };
    }

    canvas.addEventListener('pointerdown', (e) => {
      const pt = getCanvasCoords(e);
      const hit = hitTestPart(pt.x, pt.y);
      if (hit) {
        state.dragPart = hit;
        state.dragStartPtr = pt;
        state.dragStartOff = { ...state.offsets[hit] };
        canvas.classList.add('is-grabbing');
        canvas.setPointerCapture?.(e.pointerId);
        setStatus(`Dragging ${hit} — release to place!`);
      } else {
        dropInteractiveSnowball(pt.x, pt.y);
        setStatus('Poof! Dropped a magic snowball!');
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      const pt = getCanvasCoords(e);
      if (state.dragPart && state.dragStartPtr) {
        const dx = Math.max(-130, Math.min(130, state.dragStartOff.dx + (pt.x - state.dragStartPtr.x)));
        const dy = Math.max(-110, Math.min(110, state.dragStartOff.dy + (pt.y - state.dragStartPtr.y)));
        state.offsets[state.dragPart] = { dx, dy };
        return;
      }
      const hover = hitTestPart(pt.x, pt.y);
      state.hoverPart = hover;
      canvas.classList.toggle('is-hover-part', Boolean(hover));
    });

    const endDrag = () => {
      if (state.dragPart) {
        state.dragPart = null;
        state.dragStartPtr = null;
        state.dragStartOff = null;
        canvas.classList.remove('is-grabbing');
      }
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', () => {
      state.hoverPart = null;
      canvas.classList.remove('is-hover-part');
    });

    // ── Render Accessory Palette for Active Tab ──────────────────────────────
    function createItemButton(category, item, isActive, onClick) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sts-item-btn ${isActive ? 'is-active' : ''}`;
      btn.setAttribute('aria-pressed', String(isActive));

      const thumb = document.createElement('canvas');
      thumb.className = 'sts-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      paintThumbnail(thumb, category, item.id);

      const label = document.createElement('span');
      label.className = 'sts-item-name';
      label.textContent = item.label;

      btn.appendChild(thumb);
      btn.appendChild(label);
      btn.addEventListener('click', onClick);
      return btn;
    }

    function renderPalette() {
      paletteBody.innerHTML = '';

      const addSection = (title, category, items, currentValue, onSelect) => {
        if (title) {
          const lbl = document.createElement('div');
          lbl.className = 'sts-subgroup-label';
          lbl.textContent = title;
          paletteBody.appendChild(lbl);
        }
        const grid = document.createElement('div');
        grid.className = 'sts-items-grid';
        items.forEach(item => {
          const active = typeof currentValue === 'boolean' ? currentValue : currentValue === item.id;
          grid.appendChild(createItemButton(category, item, active, () => onSelect(item)));
        });
        paletteBody.appendChild(grid);
      };

      const m = getSnowmanMetrics(state.shape);

      if (state.activeTab === 'hats') {
        addSection('', 'hats', CATALOG.hats, state.hat, item => {
          state.hat = item.id;
          state.offsets.hat = { dx: 0, dy: 0 };
          spawnSparkleBurst(m.cx, m.headY - m.rHead, 10);
          renderPalette();
          setStatus(`Equipped ${item.label}!`);
        });
      } else if (state.activeTab === 'eyes') {
        addSection('', 'eyes', CATALOG.eyes, state.eyes, item => {
          state.eyes = item.id;
          state.offsets.eyes = { dx: 0, dy: 0 };
          spawnSparkleBurst(m.cx, m.headY - 8, 8);
          renderPalette();
          setStatus(`Switched to ${item.label}!`);
        });
      } else if (state.activeTab === 'noses') {
        addSection('', 'noses', CATALOG.noses, state.nose, item => {
          state.nose = item.id;
          state.offsets.nose = { dx: 0, dy: 0 };
          spawnSparkleBurst(m.cx + 12, m.headY + 4, 8);
          renderPalette();
          setStatus(`Equipped ${item.label}!`);
        });
      } else if (state.activeTab === 'mouths') {
        addSection('', 'mouths', CATALOG.mouths, state.mouth, item => {
          state.mouth = item.id;
          state.offsets.mouth = { dx: 0, dy: 0 };
          spawnSparkleBurst(m.cx, m.headY + 18, 8);
          renderPalette();
          setStatus(`Equipped ${item.label}!`);
        });
      } else if (state.activeTab === 'scarves') {
        addSection('Scarves & Bow Tie', 'neckwear', CATALOG.neckwear, state.scarf, item => {
          state.scarf = item.id;
          state.offsets.scarf = { dx: 0, dy: 0 };
          spawnSparkleBurst(m.cx, m.headY + m.rHead, 10);
          renderPalette();
          setStatus(`Equipped ${item.label}!`);
        });
        addSection('Belly Buttons', 'buttons', CATALOG.buttons, state.buttons, item => {
          state.buttons = item.id;
          state.offsets.buttons = { dx: 0, dy: 0 };
          spawnSparkleBurst(m.cx, m.midY, 10);
          renderPalette();
          setStatus(`Equipped ${item.label} buttons!`);
        });
      } else if (state.activeTab === 'arms') {
        addSection('Arms & Mittens', 'arms', CATALOG.arms, state.arms, item => {
          state.arms = item.id;
          state.offsets.arms = { dx: 0, dy: 0 };
          spawnSparkleBurst(m.cx, m.midY - 12, 10);
          renderPalette();
          setStatus(`Switched to ${item.label}!`);
        });
        addSection('Held Props & Branch Friend', 'props', CATALOG.props, state.prop, item => {
          state.prop = item.id;
          state.offsets.prop = { dx: 0, dy: 0 };
          spawnSparkleBurst(m.cx + m.rMid + 64, m.midY - 24, 10);
          renderPalette();
          setStatus(`Equipped ${item.label}!`);
        });
        // Add Little Robin toggle button right inside the props grid
        const lastGrid = paletteBody.querySelector('.sts-items-grid:last-of-type');
        if (lastGrid) {
          lastGrid.appendChild(
            createItemButton('robin', { id: 'robin', label: 'Little Robin' }, state.robin, () => {
              state.robin = !state.robin;
              state.offsets.robin = { dx: 0, dy: 0 };
              spawnSparkleBurst(m.cx - m.rMid - 54, m.midY - 54, 12);
              renderPalette();
              setStatus(state.robin ? 'A little robin landed on the branch!' : 'Little robin flew off!');
            })
          );
        }
      } else if (state.activeTab === 'scene') {
        const lbl = document.createElement('div');
        lbl.className = 'sts-subgroup-label';
        lbl.textContent = 'Festive Backdrop';
        paletteBody.appendChild(lbl);

        const sceneGrid = document.createElement('div');
        sceneGrid.className = 'sts-scene-grid';
        SCENES.forEach(s => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `sts-chip ${s.id === state.scene ? 'is-active' : ''}`;
          b.dataset.stsScene = s.id;
          b.textContent = s.label;
          b.addEventListener('click', () => {
            state.scene = s.id;
            renderPalette();
            setStatus(`Changed scene to ${s.label}.`);
          });
          sceneGrid.appendChild(b);
        });
        paletteBody.appendChild(sceneGrid);
      } else if (state.activeTab === 'style') {
        const shapeLbl = document.createElement('div');
        shapeLbl.className = 'sts-subgroup-label';
        shapeLbl.textContent = 'Snowman Shape';
        paletteBody.appendChild(shapeLbl);

        const shapeRow = document.createElement('div');
        shapeRow.className = 'sts-body-row';
        Object.keys(SHAPES).forEach(k => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `sts-chip ${k === state.shape ? 'is-active' : ''}`;
          b.dataset.stsShape = k;
          b.textContent = SHAPES[k].label;
          b.addEventListener('click', () => {
            state.shape = k;
            const mm = getSnowmanMetrics(state.shape);
            spawnSparkleBurst(mm.cx, mm.midY, 12);
            renderPalette();
            setStatus(`Snowman shape set to ${SHAPES[k].label}.`);
          });
          shapeRow.appendChild(b);
        });
        paletteBody.appendChild(shapeRow);

        const glowLbl = document.createElement('div');
        glowLbl.className = 'sts-subgroup-label';
        glowLbl.textContent = 'Cheeks & Ice Magic';
        paletteBody.appendChild(glowLbl);

        const toggleRow = document.createElement('div');
        toggleRow.className = 'sts-toggles-row';

        const makeToggle = (id, labelText, checked, onChange) => {
          const pill = document.createElement('label');
          pill.className = 'sts-toggle-pill';
          const inp = document.createElement('input');
          inp.type = 'checkbox';
          inp.id = id;
          inp.checked = checked;
          inp.addEventListener('change', () => onChange(inp.checked));
          const span = document.createElement('span');
          span.textContent = labelText;
          pill.appendChild(inp);
          pill.appendChild(span);
          return pill;
        };

        toggleRow.appendChild(makeToggle('sts-rosy-check', 'Rosy Cheeks', state.rosyCheeks, (val) => {
          state.rosyCheeks = val;
        }));
        toggleRow.appendChild(makeToggle('sts-aura-check', 'Glowing Ice Aura', state.iceAura, (val) => {
          state.iceAura = val;
          if (val) {
            const mm = getSnowmanMetrics(state.shape);
            spawnSparkleBurst(mm.cx, mm.midY, 18);
          }
        }));
        paletteBody.appendChild(toggleRow);
      }
    }

    // ── Export High-Res Festive Snowman Postcard (PNG) ───────────────────────
    function exportPostcardPng() {
      const outW = 1280;
      const outH = 1040;
      const off = document.createElement('canvas');
      off.width = outW;
      off.height = outH;
      const octx = off.getContext('2d');
      if (!octx) return;

      // Outer festive postcard frame
      octx.fillStyle = '#0e1326';
      octx.fillRect(0, 0, outW, outH);

      // Candy-cane diagonal stripe border
      octx.save();
      octx.fillStyle = '#ffffff';
      octx.fillRect(14, 14, outW - 28, outH - 28);
      octx.beginPath();
      octx.rect(14, 14, outW - 28, outH - 28);
      octx.clip();
      octx.strokeStyle = '#e11d48';
      octx.lineWidth = 22;
      for (let i = -outH; i < outW + outH; i += 54) {
        octx.beginPath();
        octx.moveTo(i, 0);
        octx.lineTo(i + outH, outH);
        octx.stroke();
      }
      octx.restore();

      // Inner dark gold matte
      octx.fillStyle = '#101526';
      octx.fillRect(36, 36, outW - 72, outH - 72);
      octx.strokeStyle = '#fbbf24';
      octx.lineWidth = 4;
      octx.strokeRect(36, 36, outW - 72, outH - 72);

      // Draw crisp scaled scene inside postcard window
      const padX = 52;
      const padY = 52;
      const innerW = outW - padX * 2;
      const innerH = Math.round(innerW * (LOGICAL_H / LOGICAL_W));

      octx.save();
      octx.beginPath();
      drawRoundedRect(octx, padX, padY, innerW, innerH - 70, 18);
      octx.clip();
      octx.translate(padX, padY - 12);
      const scale = innerW / LOGICAL_W;
      octx.scale(scale, scale);
      renderFrame(octx, performance.now() / 1000, { isExport: true });
      octx.restore();

      // Festive gold postcard inner frame stroke
      octx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      octx.lineWidth = 3;
      drawRoundedRect(octx, padX, padY, innerW, innerH - 70, 18);
      octx.stroke();

      // North Pole Postage Stamp (top right)
      octx.save();
      octx.translate(outW - 156, 78);
      octx.rotate(0.06);
      octx.fillStyle = '#fffbeb';
      octx.fillRect(0, 0, 82, 92);
      octx.strokeStyle = '#dc2626';
      octx.lineWidth = 3;
      octx.strokeRect(6, 6, 70, 80);
      octx.fillStyle = '#dc2626';
      octx.font = 'bold 11px "Space Grotesk", sans-serif';
      octx.textAlign = 'center';
      octx.fillText('NORTH POLE', 41, 24);
      octx.fillStyle = '#fbbf24';
      drawStar(octx, 41, 50, 5, 16, 7);
      octx.fill();
      octx.fillStyle = '#1e293b';
      octx.font = 'bold 10px "Manrope", sans-serif';
      octx.fillText('AIR MAIL', 41, 78);
      octx.restore();

      // Name Banner & Footer Caption inside bottom bar
      const snowmanTitle = state.name.trim() || 'My North Pole Snowman';
      const footerTop = padY + innerH - 58;
      octx.fillStyle = '#fbbf24';
      octx.font = '700 34px "Space Grotesk", sans-serif';
      octx.textAlign = 'center';
      octx.fillText(snowmanTitle, outW / 2, footerTop + 42);

      octx.fillStyle = '#d8e4f5';
      octx.font = '600 18px "Manrope", sans-serif';
      octx.fillText(
        `Greetings from the North Pole • Built on johnb.io/santa-tracker`,
        outW / 2,
        footerTop + 76
      );

      // Trigger PNG download
      const slug = (state.name.trim() || 'north-pole-snowman')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'snowman';
      const link = document.createElement('a');
      link.download = `snowman-postcard-${slug}.png`;
      link.href = off.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      spawnSparkleBurst(LOGICAL_W / 2, LOGICAL_H / 2, 22);
      playSnowmanChime('bell');
      setStatus(`Saved "${snowmanTitle}" postcard PNG!`);
    }

    // ── Wire Controls ────────────────────────────────────────────────────────
    mount.querySelectorAll('[data-sts-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        state.activeTab = tab.dataset.stsTab;
        mount.querySelectorAll('[data-sts-tab]').forEach(t => t.classList.toggle('is-active', t === tab));
        renderPalette();
      });
    });

    nameInput.addEventListener('input', () => {
      state.name = nameInput.value;
    });

    danceBtn.addEventListener('click', () => {
      state.danceUntil = performance.now() + 3400;
      const m = getSnowmanMetrics(state.shape);
      spawnSparkleBurst(m.cx, m.headY - 20, 24);
      spawnSparkleBurst(m.cx - 80, m.midY, 14);
      spawnSparkleBurst(m.cx + 80, m.midY, 14);
      playSnowmanChime('bell');
      setStatus('Whoosh! Snow globe shaken - look at that festive dance!');
    });

    surpriseBtn.addEventListener('click', () => {
      const pick = arr => arr[Math.floor(Math.random() * arr.length)].id;
      const nonNone = arr => arr.filter(i => i.id !== 'none');

      state.scene = pick(SCENES);
      const shapeKeys = Object.keys(SHAPES);
      state.shape = shapeKeys[Math.floor(Math.random() * shapeKeys.length)];
      state.rosyCheeks = Math.random() > 0.2;
      state.iceAura = Math.random() > 0.45;
      state.hat = pick(nonNone(CATALOG.hats));
      state.eyes = pick(CATALOG.eyes);
      state.nose = pick(CATALOG.noses);
      state.mouth = pick(CATALOG.mouths);
      state.scarf = pick(nonNone(CATALOG.neckwear));
      state.buttons = pick(nonNone(CATALOG.buttons));
      state.arms = pick(CATALOG.arms);
      state.prop = pick(nonNone(CATALOG.props));
      state.robin = Math.random() > 0.4;
      state.offsets = defaultOffsets();
      state.danceUntil = performance.now() + 1400;

      renderPalette();

      const m = getSnowmanMetrics(state.shape);
      spawnSparkleBurst(m.cx, m.midY, 26);
      playSnowmanChime('bell');
      setStatus('Ta-da! Created a surprise festive snowman!');
    });

    resetBtn.addEventListener('click', () => {
      state.scene = 'aurora';
      state.shape = 'classic';
      state.rosyCheeks = true;
      state.iceAura = false;
      state.hat = 'tophat';
      state.eyes = 'coal';
      state.nose = 'carrot';
      state.mouth = 'coalsmile';
      state.scarf = 'redscarf';
      state.buttons = 'coalbuttons';
      state.arms = 'twigs';
      state.prop = 'candycane';
      state.robin = false;
      state.name = '';
      state.offsets = defaultOffsets();
      nameInput.value = '';

      renderPalette();
      setStatus('Fresh snowfall! Back to a classic snowman.');
    });

    saveBtn.addEventListener('click', exportPostcardPng);

    // Initial palette render
    renderPalette();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSnowmanStudio);
  } else {
    initSnowmanStudio();
  }
})();
