/**
 * santa-tracker-voice.js
 * Parent Santa Audio Message Studio for JohnB.io (/santa-tracker)
 * Mounts inside <div id="st-voice-studio"></div>
 */
(function () {
  'use strict';

  const WORKER_URL = 'https://tts-worker.ukjbowman.workers.dev';
  const MAX_CHARS = 450;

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

  const VOICE_CSS = `
    /* ── Santa Voice Studio (scoped to .stv-root) ── */
    .stv-root {
      --stv-gold: #fbbf24;
      --stv-crimson: #ff2e63;
      --stv-emerald: #22c55e;
      --stv-cyan: var(--secondary, #00eefc);
      --stv-bg: var(--background, #0e0e13);
      --stv-card: var(--surface-container, #19191f);
      --stv-card-hi: var(--surface-container-high, #1f1f26);
      --stv-ink: var(--on-surface, #f8f5fd);
      --stv-muted: var(--on-surface-variant, #acaab1);
      --stv-border: rgba(255, 255, 255, 0.1);
      font-family: 'Manrope', system-ui, -apple-system, sans-serif;
      color: var(--stv-ink);
      position: relative;
    }

    .stv-shell {
      background:
        radial-gradient(circle at 12% 0%, rgba(255, 46, 99, 0.14), transparent 44%),
        radial-gradient(circle at 88% 8%, rgba(251, 191, 36, 0.12), transparent 42%),
        var(--stv-card);
      border: 1px solid rgba(251, 191, 36, 0.22);
      border-radius: 22px;
      padding: 1.5rem;
      box-shadow: 0 18px 46px rgba(0, 0, 0, 0.35);
      overflow: hidden;
    }

    .stv-topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
      padding-bottom: 1.15rem;
      margin-bottom: 1.25rem;
      border-bottom: 1px solid var(--stv-border);
    }

    .stv-topbar-title {
      display: flex;
      align-items: center;
      gap: 0.7rem;
    }

    .stv-seal {
      width: 44px;
      height: 44px;
      border-radius: 13px;
      background: linear-gradient(135deg, var(--stv-crimson), #c81e4a 65%, var(--stv-gold));
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 1.35rem;
      box-shadow: 0 0 22px rgba(255, 46, 99, 0.35);
      flex-shrink: 0;
    }

    .stv-heading {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--stv-ink);
      margin: 0;
      line-height: 1.25;
    }

    .stv-sub {
      margin: 0.15rem 0 0;
      font-size: 0.86rem;
      color: var(--stv-muted);
    }

    .stv-kid-toggle {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.62rem 1.05rem;
      border-radius: 999px;
      border: 1px solid rgba(251, 191, 36, 0.45);
      background: rgba(251, 191, 36, 0.12);
      color: var(--stv-gold);
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.88rem;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
    }

    .stv-kid-toggle:hover {
      background: rgba(251, 191, 36, 0.2);
      box-shadow: 0 0 18px rgba(251, 191, 36, 0.25);
      transform: translateY(-1px);
    }

    .stv-kid-toggle[aria-pressed="true"] {
      background: linear-gradient(135deg, var(--stv-gold), #f59e0b);
      color: #120d05;
      border-color: var(--stv-gold);
      box-shadow: 0 0 24px rgba(251, 191, 36, 0.45);
    }

    /* ── Parent Form Layout ── */
    .stv-parent-panel[hidden] {
      display: none !important;
    }

    .stv-templates-label {
      display: block;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--stv-gold);
      margin-bottom: 0.55rem;
    }

    .stv-templates {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.6rem;
      margin-bottom: 1.2rem;
    }

    .stv-tpl-btn {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.22rem;
      padding: 0.72rem 0.85rem;
      border-radius: 13px;
      border: 1px solid var(--stv-border);
      background: rgba(255, 255, 255, 0.03);
      color: var(--stv-ink);
      text-align: left;
      cursor: pointer;
      transition: border-color 0.18s ease, background 0.18s ease, transform 0.16s ease;
    }

    .stv-tpl-btn:hover {
      border-color: rgba(251, 191, 36, 0.45);
      background: rgba(251, 191, 36, 0.08);
      transform: translateY(-1px);
    }

    .stv-tpl-btn.is-active {
      border-color: var(--stv-gold);
      background: linear-gradient(145deg, rgba(251, 191, 36, 0.18), rgba(255, 46, 99, 0.12));
      box-shadow: 0 0 0 1px rgba(251, 191, 36, 0.25);
    }

    .stv-tpl-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--stv-ink);
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }

    .stv-tpl-title .material-symbols-outlined {
      font-size: 1rem;
      color: var(--stv-gold);
    }

    .stv-tpl-desc {
      font-size: 0.75rem;
      color: var(--stv-muted);
      line-height: 1.3;
    }

    .stv-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.9rem;
      margin-bottom: 1rem;
    }

    .stv-field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .stv-field--full {
      grid-column: 1 / -1;
    }

    .stv-label-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .stv-label {
      font-size: 0.83rem;
      font-weight: 600;
      color: var(--stv-ink);
    }

    .stv-label-opt {
      font-weight: 400;
      color: var(--stv-muted);
      font-size: 0.78rem;
    }

    .stv-input,
    .stv-textarea {
      width: 100%;
      background: rgba(14, 14, 19, 0.82);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 12px;
      padding: 0.72rem 0.9rem;
      color: var(--stv-ink);
      font-family: 'Manrope', sans-serif;
      font-size: 0.92rem;
      transition: border-color 0.18s ease, box-shadow 0.18s ease;
    }

    .stv-input:focus,
    .stv-textarea:focus {
      border-color: var(--stv-cyan);
      box-shadow: 0 0 0 3px rgba(0, 238, 252, 0.14);
      outline: none;
    }

    .stv-textarea {
      min-height: 112px;
      resize: vertical;
      line-height: 1.55;
    }

    .stv-script-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-top: 0.35rem;
      font-size: 0.78rem;
      color: var(--stv-muted);
    }

    .stv-char-count {
      font-variant-numeric: tabular-nums;
      font-weight: 600;
    }

    .stv-char-count.is-near { color: var(--stv-gold); }
    .stv-char-count.is-max  { color: var(--stv-crimson); }

    .stv-link-btn {
      background: none;
      border: none;
      color: var(--stv-cyan);
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      padding: 0.1rem 0.25rem;
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    .stv-link-btn:hover {
      color: var(--stv-gold);
    }

    /* ── Engine Selector & Controls ── */
    .stv-engine-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
      padding: 0.9rem 1rem;
      border-radius: 14px;
      background: rgba(14, 14, 19, 0.62);
      border: 1px solid var(--stv-border);
      margin-bottom: 1.1rem;
    }

    .stv-engine-group {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .stv-engine-opt {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.52rem 0.85rem;
      border-radius: 10px;
      border: 1px solid var(--stv-border);
      background: rgba(255, 255, 255, 0.03);
      color: var(--stv-muted);
      font-size: 0.84rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.16s ease;
    }

    .stv-engine-opt input {
      accent-color: var(--stv-crimson);
      margin: 0;
    }

    .stv-engine-opt.is-selected {
      color: var(--stv-ink);
      border-color: rgba(255, 46, 99, 0.55);
      background: rgba(255, 46, 99, 0.14);
    }

    .stv-badge-tag {
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 0.14rem 0.42rem;
      border-radius: 6px;
      background: rgba(251, 191, 36, 0.18);
      color: var(--stv-gold);
    }

    .stv-jingle-check {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.82rem;
      color: var(--stv-muted);
      cursor: pointer;
      user-select: none;
    }

    .stv-jingle-check input {
      accent-color: var(--stv-gold);
      width: 15px;
      height: 15px;
    }

    .stv-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem;
    }

    .stv-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.48rem;
      padding: 0.78rem 1.35rem;
      border-radius: 13px;
      border: 1px solid transparent;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 0.94rem;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.16s ease, box-shadow 0.18s ease, opacity 0.18s ease, background 0.18s ease;
      text-decoration: none;
    }

    .stv-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none !important;
    }

    .stv-btn--primary {
      background: linear-gradient(135deg, var(--stv-crimson), #d91b52 60%, #ff4f79);
      color: #fff;
      box-shadow: 0 8px 24px rgba(255, 46, 99, 0.34);
    }

    .stv-btn--primary:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 10px 28px rgba(255, 46, 99, 0.48);
    }

    .stv-btn--gold {
      background: linear-gradient(135deg, var(--stv-gold), #f59e0b);
      color: #140f04;
      box-shadow: 0 8px 22px rgba(251, 191, 36, 0.28);
    }

    .stv-btn--gold:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 10px 26px rgba(251, 191, 36, 0.44);
    }

    .stv-btn--ghost {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.16);
      color: var(--stv-ink);
    }

    .stv-btn--ghost:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(0, 238, 252, 0.45);
    }

    .stv-spinner {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2.5px solid rgba(255, 255, 255, 0.35);
      border-top-color: #fff;
      animation: stv-spin 0.75s linear infinite;
    }

    @keyframes stv-spin {
      to { transform: rotate(360deg); }
    }

    .stv-notice {
      margin-top: 0.9rem;
      padding: 0.72rem 0.95rem;
      border-radius: 12px;
      font-size: 0.85rem;
      line-height: 1.45;
      display: flex;
      align-items: flex-start;
      gap: 0.55rem;
    }

    .stv-notice[hidden] { display: none !important; }

    .stv-notice--info {
      background: rgba(0, 238, 252, 0.1);
      border: 1px solid rgba(0, 238, 252, 0.32);
      color: #d6fbff;
    }

    .stv-notice--warn {
      background: rgba(251, 191, 36, 0.12);
      border: 1px solid rgba(251, 191, 36, 0.38);
      color: #fef3c7;
    }

    .stv-notice--error {
      background: rgba(255, 46, 99, 0.14);
      border: 1px solid rgba(255, 46, 99, 0.42);
      color: #ffd7e1;
    }

    /* ── Magical North Pole Player / Kid Mode Stage ── */
    .stv-player-stage {
      margin-top: 1.25rem;
      border-radius: 18px;
      padding: 1.35rem;
      background:
        radial-gradient(circle at 50% 0%, rgba(251, 191, 36, 0.2), transparent 58%),
        radial-gradient(circle at 15% 100%, rgba(255, 46, 99, 0.18), transparent 55%),
        radial-gradient(circle at 85% 90%, rgba(0, 238, 252, 0.14), transparent 55%),
        linear-gradient(160deg, #161124, #0f111c 60%, #19111b);
      border: 1px solid rgba(251, 191, 36, 0.36);
      box-shadow: 0 0 36px rgba(251, 191, 36, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      position: relative;
      overflow: hidden;
    }

    .stv-player-stage.is-kid-stage {
      margin-top: 0;
      padding: 2rem 1.5rem;
      border-width: 2px;
      border-color: rgba(251, 191, 36, 0.65);
      box-shadow:
        0 0 46px rgba(251, 191, 36, 0.22),
        0 0 80px rgba(255, 46, 99, 0.14);
      text-align: center;
    }

    .stv-player-stage.is-playing {
      border-color: var(--stv-gold);
      box-shadow:
        0 0 48px rgba(251, 191, 36, 0.3),
        0 0 70px rgba(255, 46, 99, 0.2);
    }

    .stv-live-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.3rem 0.78rem;
      border-radius: 999px;
      background: rgba(255, 46, 99, 0.18);
      border: 1px solid rgba(255, 46, 99, 0.45);
      color: #ffd5e0;
      font-size: 0.74rem;
      font-weight: 700;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      margin-bottom: 0.75rem;
    }

    .stv-live-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--stv-gold);
      box-shadow: 0 0 10px var(--stv-gold);
      animation: stv-pulse 1.5s ease-in-out infinite;
    }

    @keyframes stv-pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(1.3); }
    }

    .stv-stage-headline {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.35rem;
      font-weight: 700;
      color: #fff;
      margin: 0 0 0.25rem;
      line-height: 1.25;
    }

    .stv-player-stage.is-kid-stage .stv-stage-headline {
      font-size: clamp(1.35rem, 3.2vw, 1.85rem);
      background: linear-gradient(90deg, #fff, var(--stv-gold), #ffd1df);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

    .stv-stage-sub {
      margin: 0 0 1.1rem;
      font-size: 0.9rem;
      color: #d6d3de;
    }

    /* ── Animated Sleigh Audio Visualiser ── */
    .stv-vis-wrap {
      display: flex;
      align-items: flex-end;
      justify-content: center;
      gap: 5px;
      height: 64px;
      margin: 0 auto 1.1rem;
      max-width: 440px;
      padding: 0.45rem 0.75rem;
      border-radius: 14px;
      background: rgba(10, 10, 16, 0.55);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .stv-vis-bar {
      flex: 1;
      min-width: 4px;
      max-width: 12px;
      height: 18%;
      border-radius: 999px;
      background: linear-gradient(180deg, var(--stv-gold), var(--stv-crimson) 65%, var(--stv-cyan));
      transition: height 0.09s ease-out;
      box-shadow: 0 0 8px rgba(251, 191, 36, 0.25);
    }

    .stv-player-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.85rem;
    }

    .stv-play-circle {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: 2px solid rgba(251, 191, 36, 0.7);
      background: linear-gradient(135deg, var(--stv-crimson), #c81e4a);
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 0 24px rgba(255, 46, 99, 0.45);
      transition: transform 0.16s ease, box-shadow 0.18s ease;
      flex-shrink: 0;
    }

    .stv-play-circle:hover {
      transform: scale(1.06);
      box-shadow: 0 0 32px rgba(251, 191, 36, 0.5);
    }

    .stv-play-circle .material-symbols-outlined {
      font-size: 1.9rem;
    }

    .stv-progress-block {
      flex: 1;
      min-width: 190px;
      max-width: 420px;
      text-align: left;
    }

    .stv-progress-track {
      position: relative;
      height: 10px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      cursor: pointer;
      overflow: hidden;
    }

    .stv-progress-fill {
      height: 100%;
      width: 0%;
      border-radius: 999px;
      background: linear-gradient(90deg, var(--stv-crimson), var(--stv-gold), var(--stv-cyan));
      transition: width 0.1s linear;
    }

    .stv-time-row {
      display: flex;
      justify-content: space-between;
      margin-top: 0.35rem;
      font-size: 0.76rem;
      color: var(--stv-muted);
      font-variant-numeric: tabular-nums;
    }

    .stv-player-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.65rem;
      margin-top: 1.05rem;
    }

    .stv-engine-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.76rem;
      color: var(--stv-muted);
      padding: 0.32rem 0.7rem;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--stv-border);
    }

    @media (max-width: 820px) {
      .stv-templates {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 600px) {
      .stv-shell {
        padding: 1.05rem;
        border-radius: 18px;
      }
      .stv-grid {
        grid-template-columns: 1fr;
      }
      .stv-templates {
        grid-template-columns: 1fr 1fr;
      }
      .stv-btn {
        width: 100%;
      }
      .stv-kid-toggle {
        width: 100%;
        justify-content: center;
      }
      .stv-player-stage.is-kid-stage {
        padding: 1.4rem 1rem;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .stv-live-dot,
      .stv-spinner {
        animation: none !important;
      }
      .stv-vis-bar {
        transition: none !important;
      }
    }
  `;

  // ── Festive Message Templates (UK English) ─────────────────────────────────
  const TEMPLATES = [
    {
      id: 'bedtime',
      title: 'Bedtime Countdown',
      icon: 'bedtime',
      desc: 'Cosy reminder to get tucked in',
      compose({ name, town, deed, gift }) {
        const who = name || 'my little friend';
        const where = town ? ` all the way in ${town}` : '';
        const deedLine = deed
          ? ` Rudolph and I heard all about you ${deed}, and it made the whole workshop cheer!`
          : ' The elves told me how wonderfully kind and helpful you have been this year!';
        const giftLine = gift
          ? ` Keep your ears open for sleigh bells, because we have packed a little hint of ${gift} in the red sack.`
          : ' We are polishing the sleigh right now for our trip to your chimney.';
        return `Ho, ho, ho! Merry Christmas, ${who}${where}! This is Santa Claus calling from the North Pole.${deedLine}${giftLine} Now hop into bed, snuggle under the duvet, and go straight to sleep so the reindeer can land safely on your roof!`;
      },
    },
    {
      id: 'nicelist',
      title: 'Official Nice List',
      icon: 'verified',
      desc: 'Gold-ink Nice List confirmation',
      compose({ name, town, deed, gift }) {
        const who = name || 'superstar';
        const where = town ? ` in ${town}` : '';
        const deedLine = deed
          ? ` Mrs Claus read out your entry for ${deed}, and we stamped it with three golden stars!`
          : ' Your name is glowing in bright gold ink right at the very top of my Great Nice List!';
        const giftLine = gift
          ? ` The toy elves have been working extra carefully on ${gift} just for you.`
          : ' The elves are already tying the ribbons on your Christmas surprises.';
        return `Ho, ho, ho! Hello ${who}${where}! Santa Claus here with official news from the North Pole.${deedLine}${giftLine} Keep up that brilliant Christmas spirit, and do not forget a carrot for Rudolph!`;
      },
    },
    {
      id: 'xmaseve',
      title: 'Christmas Eve Buzz',
      icon: 'celebration',
      desc: 'Live dispatch from the sleigh',
      compose({ name, town, deed, gift }) {
        const who = name || 'there';
        const where = town ? ` over in ${town}` : '';
        const deedLine = deed
          ? ` Dasher and Dancer were so impressed to hear about you ${deed}!`
          : ' Every single reindeer is jumping with excitement to fly over your house tonight!';
        const giftLine = gift
          ? ` I just double-checked the sleigh manifest and tucked ${gift} safely under the magic velvet blanket.`
          : ' The sleigh is loaded high with presents and Rudolph’s nose is shining like a beacon.';
        return `Ho, ho, ho! Merry Christmas Eve, ${who}${where}! Can you hear the sleigh bells jingling?${deedLine}${giftLine} Leave out a mince pie if you can, close your eyes tight, and we will see you while you dream!`;
      },
    },
    {
      id: 'kindness',
      title: 'Big Kindness Praise',
      icon: 'favorite',
      desc: 'Warm praise from Santa & Mrs Claus',
      compose({ name, town, deed, gift }) {
        const who = name || 'my dear friend';
        const where = town ? ` from ${town}` : '';
        const deedLine = deed
          ? ` Mrs Claus and I wanted to say a huge thank you for ${deed}. That is real Christmas magic!`
          : ' Mrs Claus and I have noticed what a kind heart and bright smile you have shared all year.';
        const giftLine = gift
          ? ` Because you have been so thoughtful, we made sure to note down ${gift} on our special list.`
          : ' You have made everyone at the North Pole extraordinarily proud.';
        return `Ho, ho, ho! Warmest North Pole greetings to ${who}${where}!${deedLine}${giftLine} Stay wonderful, look after the people you love, and have the most magical Christmas!`;
      },
    },
  ];

  // ── Web Audio Sleigh Bells & Sparkle Chime Synthesiser ─────────────────────
  let sharedAudioCtx = null;

  function getAudioContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  function playSleighBellStrike(ctx, startTime, gainLevel) {
    // High metallic partials + brief filtered noise burst = crisp sleigh bells
    const freqs = [2637, 3136, 3951, 4698, 5587];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f + (Math.random() * 18 - 9), startTime);

      const amp = (gainLevel / (idx + 1.4));
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(amp, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22 + idx * 0.025);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.34);
    });
  }

  function playSparkleNote(ctx, freq, startTime, duration, vol) {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + duration + 0.03);
    osc2.stop(startTime + duration + 0.03);
  }

  function playFestiveIntro() {
    return new Promise(resolve => {
      try {
        const ctx = getAudioContext();
        if (!ctx) {
          resolve();
          return;
        }
        const t = ctx.currentTime + 0.02;
        // Sleigh-bell shake cadence (jingle-jingle-jingle!)
        playSleighBellStrike(ctx, t, 0.07);
        playSleighBellStrike(ctx, t + 0.14, 0.08);
        playSleighBellStrike(ctx, t + 0.28, 0.095);
        playSleighBellStrike(ctx, t + 0.48, 0.075);

        // Rising festive sparkle glissando (C5 -> E5 -> G5 -> C6)
        const sparkle = [523.25, 659.25, 783.99, 1046.5];
        sparkle.forEach((f, i) => {
          playSparkleNote(ctx, f, t + 0.12 + i * 0.11, 0.42, 0.055);
        });

        setTimeout(resolve, 680);
      } catch {
        resolve();
      }
    });
  }

  function playFestiveOutro() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const t = ctx.currentTime + 0.04;
      // Warm cosy Christmas cadence (G5 -> E5 -> F5 -> D5 -> C5 + sleigh bells)
      const notes = [
        { f: 783.99, dt: 0.0, d: 0.28 },
        { f: 659.25, dt: 0.16, d: 0.28 },
        { f: 698.46, dt: 0.32, d: 0.26 },
        { f: 587.33, dt: 0.48, d: 0.28 },
        { f: 523.25, dt: 0.64, d: 0.65 },
      ];
      notes.forEach(n => playSparkleNote(ctx, n.f, t + n.dt, n.d, 0.05));
      playSleighBellStrike(ctx, t + 0.64, 0.07);
      playSleighBellStrike(ctx, t + 0.82, 0.055);
    } catch {
      // ignore audio errors
    }
  }

  // ── Deepest English Male Voice Selector (Web Speech API) ───────────────────
  function pickBestSantaVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;

    const english = voices.filter(v => /^en/i.test(v.lang));
    const pool = english.length ? english : voices;

    const preferredMaleNames = [
      'george', 'daniel', 'arthur', 'oliver', 'ryan', 'alfie', 'brian',
      'david', 'mark', 'guy', 'aaron', 'alex', 'fred', 'thomas', 'james',
      'richard', 'william', 'male', 'uk english male', 'us english male',
    ];

    let best = null;
    let bestScore = -1;

    for (const v of pool) {
      const lower = (v.name + ' ' + v.voiceURI).toLowerCase();
      let score = 0;
      if (/^en-gb/i.test(v.lang)) score += 30;
      else if (/^en-au|en-ie/i.test(v.lang)) score += 20;
      else if (/^en-us/i.test(v.lang)) score += 16;

      for (let i = 0; i < preferredMaleNames.length; i++) {
        if (lower.includes(preferredMaleNames[i])) {
          score += 60 - i;
          break;
        }
      }
      if (/female|samantha|victoria|kate|susan|hazel|zira|serena|martha|karen|moira/i.test(lower)) {
        score -= 40;
      }
      if (v.localService) score += 4;

      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    }
    return best;
  }

  function formatTime(sec) {
    if (!sec || !isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function slugifyName(str) {
    const clean = (str || 'christmas').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return clean || 'christmas';
  }

  // ── Mount Studio ───────────────────────────────────────────────────────────
  function initVoiceStudio() {
    const mount = document.getElementById('st-voice-studio');
    if (!mount || mount.dataset.stvMounted === '1') return;
    mount.dataset.stvMounted = '1';

    injectModuleStyles('voice', VOICE_CSS);

    // Pre-warm voices list if browser supports Web Speech API
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.addEventListener?.('voiceschanged', () => {
          window.speechSynthesis.getVoices();
        });
      } catch {
        // ignore
      }
    }

    const state = {
      activeTemplate: 'bedtime',
      engine: 'ai',          // 'ai' | 'browser'
      activePlayerEngine: null, // 'ai' | 'browser'
      jinglesEnabled: true,
      kidMode: false,
      userEditedScript: false,
      isLoading: false,
      isPlaying: false,
      audioBlob: null,
      audioUrl: null,
      lastGeneratedText: '',
      speechTimer: null,
      speechProgressTimer: null,
      speechStartMs: 0,
      speechEstDurationMs: 12000,
      visRaf: null,
    };

    const BAR_COUNT = 24;
    const barsHtml = Array.from({ length: BAR_COUNT }, () => '<span class="stv-vis-bar" aria-hidden="true"></span>').join('');

    const tplButtonsHtml = TEMPLATES.map(t => `
      <button type="button" class="stv-tpl-btn ${t.id === state.activeTemplate ? 'is-active' : ''}" data-stv-tpl="${t.id}">
        <span class="stv-tpl-title">
          <span class="material-symbols-outlined" aria-hidden="true">${t.icon}</span>
          <span>${t.title}</span>
        </span>
        <span class="stv-tpl-desc">${t.desc}</span>
      </button>
    `).join('');

    mount.innerHTML = `
      <div class="stv-root">
        <div class="stv-shell">
          <div class="stv-topbar">
            <div class="stv-topbar-title">
              <div class="stv-seal" aria-hidden="true">
                <span class="material-symbols-outlined">record_voice_over</span>
              </div>
              <div>
                <h3 class="stv-heading">North Pole Santa Voice Studio</h3>
                <p class="stv-sub">Write a secret personalised message from Santa, then hide the script for the big reveal.</p>
              </div>
            </div>
            <button type="button" class="stv-kid-toggle" id="stv-kid-mode-btn" aria-pressed="false">
              <span class="material-symbols-outlined" aria-hidden="true">visibility_off</span>
              <span data-stv-kid-label>Hide Script (Kid Mode)</span>
            </button>
          </div>

          <div class="stv-parent-panel" data-stv-parent-panel>
            <span class="stv-templates-label">1. Pick a festive template</span>
            <div class="stv-templates" role="group" aria-label="Santa message templates">
              ${tplButtonsHtml}
            </div>

            <div class="stv-grid">
              <div class="stv-field">
                <label class="stv-label" for="stv-name">Child's Name</label>
                <input id="stv-name" class="stv-input" type="text" maxlength="40" placeholder="e.g. Oliver or Maya" autocomplete="off">
              </div>

              <div class="stv-field">
                <label class="stv-label" for="stv-town">Age or Town <span class="stv-label-opt">(optional)</span></label>
                <input id="stv-town" class="stv-input" type="text" maxlength="50" placeholder="e.g. Manchester" autocomplete="off">
              </div>

              <div class="stv-field">
                <label class="stv-label" for="stv-deed">Good Deed / Reason for Nice List</label>
                <input id="stv-deed" class="stv-input" type="text" maxlength="110" placeholder="e.g. helping tidy up and being kind at school" autocomplete="off">
              </div>

              <div class="stv-field">
                <label class="stv-label" for="stv-gift">Gift Hint or Special Note <span class="stv-label-opt">(optional)</span></label>
                <input id="stv-gift" class="stv-input" type="text" maxlength="80" placeholder="e.g. a shiny red scooter" autocomplete="off">
              </div>

              <div class="stv-field stv-field--full">
                <div class="stv-label-row">
                  <label class="stv-label" for="stv-script">Santa's Script <span class="stv-label-opt">(auto-composed or edit freely)</span></label>
                  <button type="button" class="stv-link-btn" id="stv-resync-btn" hidden>Re-sync from fields</button>
                </div>
                <textarea id="stv-script" class="stv-textarea" maxlength="${MAX_CHARS}" aria-describedby="stv-char-wrap"></textarea>
                <div class="stv-script-meta" id="stv-char-wrap">
                  <span>Tip: Keep sentences short with commas so Santa sounds extra jolly.</span>
                  <span class="stv-char-count" id="stv-char-count">0 / ${MAX_CHARS}</span>
                </div>
              </div>
            </div>

            <div class="stv-engine-row">
              <div class="stv-engine-group" role="radiogroup" aria-label="Santa voice engine">
                <label class="stv-engine-opt is-selected" data-stv-engine-label="ai">
                  <input type="radio" name="stv-engine" value="ai" checked>
                  <span>AI Santa Voice (OpenAI MP3)</span>
                  <span class="stv-badge-tag">Downloadable</span>
                </label>
                <label class="stv-engine-opt" data-stv-engine-label="browser">
                  <input type="radio" name="stv-engine" value="browser">
                  <span>Instant Browser Santa Voice</span>
                  <span class="stv-badge-tag">Unlimited</span>
                </label>
              </div>
              <label class="stv-jingle-check">
                <input type="checkbox" id="stv-jingles" checked>
                <span>Sleigh bells intro &amp; outro</span>
              </label>
            </div>

            <div class="stv-actions">
              <button type="button" class="stv-btn stv-btn--primary" id="stv-generate-btn">
                <span class="material-symbols-outlined" aria-hidden="true">auto_awesome</span>
                <span data-stv-gen-text>Create Santa's Voice Message</span>
              </button>
              <button type="button" class="stv-btn stv-btn--gold" id="stv-kid-launch-btn">
                <span class="material-symbols-outlined" aria-hidden="true">celebration</span>
                <span>Switch to Kid Mode</span>
              </button>
            </div>
          </div>

          <div class="stv-notice stv-notice--info" id="stv-notice" role="status" aria-live="polite" hidden></div>

          <div class="stv-player-stage" id="stv-player-stage" hidden>
            <div class="stv-live-pill">
              <span class="stv-live-dot" aria-hidden="true"></span>
              <span id="stv-signal-text">North Pole Sleigh Radio — Ready</span>
            </div>
            <h4 class="stv-stage-headline" id="stv-stage-headline">Incoming Message from Santa Claus at the North Pole!</h4>
            <p class="stv-stage-sub" id="stv-stage-sub">Press play to hear your magical North Pole voice dispatch.</p>

            <div class="stv-vis-wrap" id="stv-vis-wrap" aria-hidden="true">
              ${barsHtml}
            </div>

            <div class="stv-player-controls">
              <button type="button" class="stv-play-circle" id="stv-play-btn" aria-label="Play Santa's voice message">
                <span class="material-symbols-outlined" id="stv-play-icon" aria-hidden="true">play_arrow</span>
              </button>

              <div class="stv-progress-block">
                <div class="stv-progress-track" id="stv-progress-track" role="slider" aria-label="Audio playback progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
                  <div class="stv-progress-fill" id="stv-progress-fill"></div>
                </div>
                <div class="stv-time-row">
                  <span id="stv-time-cur">0:00</span>
                  <span id="stv-time-dur">0:00</span>
                </div>
              </div>
            </div>

            <div class="stv-player-footer">
              <span class="stv-engine-badge" id="stv-engine-badge">
                <span class="material-symbols-outlined" style="font-size:1rem;" aria-hidden="true">graphic_eq</span>
                <span id="stv-engine-badge-text">AI Santa Voice (MP3)</span>
              </span>
              <a class="stv-btn stv-btn--gold" id="stv-download-link" href="#" download="santa-message.mp3" hidden>
                <span class="material-symbols-outlined" aria-hidden="true">download</span>
                <span>Download MP3</span>
              </a>
              <button type="button" class="stv-btn stv-btn--ghost" id="stv-exit-kid-btn" hidden>
                <span class="material-symbols-outlined" aria-hidden="true">edit</span>
                <span>Parent Setup</span>
              </button>
            </div>

            <audio id="stv-audio" preload="metadata"></audio>
          </div>
        </div>
      </div>
    `;

    // ── Element References ───────────────────────────────────────────────────
    const parentPanel = mount.querySelector('[data-stv-parent-panel]');
    const kidModeBtn = mount.querySelector('#stv-kid-mode-btn');
    const kidLaunchBtn = mount.querySelector('#stv-kid-launch-btn');
    const exitKidBtn = mount.querySelector('#stv-exit-kid-btn');
    const kidModeLabel = mount.querySelector('[data-stv-kid-label]');
    const tplBtns = Array.from(mount.querySelectorAll('[data-stv-tpl]'));

    const nameInput = mount.querySelector('#stv-name');
    const townInput = mount.querySelector('#stv-town');
    const deedInput = mount.querySelector('#stv-deed');
    const giftInput = mount.querySelector('#stv-gift');
    const scriptInput = mount.querySelector('#stv-script');
    const charCountEl = mount.querySelector('#stv-char-count');
    const resyncBtn = mount.querySelector('#stv-resync-btn');

    const engineRadios = Array.from(mount.querySelectorAll('input[name="stv-engine"]'));
    const engineLabels = Array.from(mount.querySelectorAll('[data-stv-engine-label]'));
    const jinglesCheckbox = mount.querySelector('#stv-jingles');
    const generateBtn = mount.querySelector('#stv-generate-btn');
    const noticeEl = mount.querySelector('#stv-notice');

    const playerStage = mount.querySelector('#stv-player-stage');
    const signalText = mount.querySelector('#stv-signal-text');
    const stageHeadline = mount.querySelector('#stv-stage-headline');
    const stageSub = mount.querySelector('#stv-stage-sub');
    const visBars = Array.from(mount.querySelectorAll('.stv-vis-bar'));
    const playBtn = mount.querySelector('#stv-play-btn');
    const playIcon = mount.querySelector('#stv-play-icon');
    const progressTrack = mount.querySelector('#stv-progress-track');
    const progressFill = mount.querySelector('#stv-progress-fill');
    const timeCur = mount.querySelector('#stv-time-cur');
    const timeDur = mount.querySelector('#stv-time-dur');
    const engineBadgeText = mount.querySelector('#stv-engine-badge-text');
    const downloadLink = mount.querySelector('#stv-download-link');
    const audioEl = mount.querySelector('#stv-audio');

    const prefersReducedMotion = () =>
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ── Script Composer & Counter ────────────────────────────────────────────
    function updateCharCounter() {
      const len = scriptInput.value.length;
      charCountEl.textContent = `${len} / ${MAX_CHARS}`;
      charCountEl.classList.toggle('is-near', len >= 380 && len < MAX_CHARS);
      charCountEl.classList.toggle('is-max', len >= MAX_CHARS);
    }

    function composeFromFields(force) {
      if (state.userEditedScript && !force) return;
      const tpl = TEMPLATES.find(t => t.id === state.activeTemplate) || TEMPLATES[0];
      let text = tpl.compose({
        name: nameInput.value.trim(),
        town: townInput.value.trim(),
        deed: deedInput.value.trim(),
        gift: giftInput.value.trim(),
      });
      if (text.length > MAX_CHARS) {
        text = text.slice(0, MAX_CHARS - 1).trimEnd() + '!';
      }
      scriptInput.value = text;
      state.userEditedScript = false;
      resyncBtn.hidden = true;
      updateCharCounter();
      refreshStageHeadline();
    }

    function refreshStageHeadline() {
      const childName = nameInput.value.trim();
      if (state.kidMode) {
        stageHeadline.textContent = childName
          ? `Incoming Message for ${childName} from Santa Claus!`
          : 'Incoming Message from Santa Claus at the North Pole!';
        stageSub.textContent = state.isPlaying
          ? 'Shhh... listen closely to the North Pole sleigh radio!'
          : 'Tap the glowing play button to hear Santa’s special message.';
      } else {
        stageHeadline.textContent = childName
          ? `Santa’s Message for ${childName}`
          : 'Incoming Message from Santa Claus at the North Pole!';
        stageSub.textContent = state.activePlayerEngine === 'ai'
          ? 'Preview below, download the MP3, or tap Kid Mode to hide the script.'
          : 'Instant Browser Santa Voice ready — press play or switch to Kid Mode!';
      }
    }

    function showNotice(message, type) {
      if (!message) {
        noticeEl.hidden = true;
        noticeEl.textContent = '';
        return;
      }
      noticeEl.className = `stv-notice stv-notice--${type || 'info'}`;
      const iconName = type === 'error' ? 'error' : type === 'warn' ? 'campaign' : 'info';
      noticeEl.innerHTML = `<span class="material-symbols-outlined" style="font-size:1.15rem;flex-shrink:0;" aria-hidden="true">${iconName}</span><span></span>`;
      noticeEl.querySelector('span:last-child').textContent = message;
      noticeEl.hidden = false;
    }

    function setLoading(on) {
      state.isLoading = on;
      generateBtn.disabled = on;
      if (on) {
        generateBtn.innerHTML = '<span class="stv-spinner" aria-hidden="true"></span><span>Contacting North Pole Studio...</span>';
      } else {
        const label = state.engine === 'ai' ? "Create Santa's Voice Message" : "Play Instant Browser Santa Voice";
        const icon = state.engine === 'ai' ? 'auto_awesome' : 'play_circle';
        generateBtn.innerHTML = `<span class="material-symbols-outlined" aria-hidden="true">${icon}</span><span>${label}</span>`;
      }
    }

    // ── Visualiser Animation ─────────────────────────────────────────────────
    function setVisualiserIdle() {
      if (state.visRaf) {
        cancelAnimationFrame(state.visRaf);
        state.visRaf = null;
      }
      visBars.forEach((bar, i) => {
        const wave = 14 + Math.sin(i * 0.65) * 6;
        bar.style.height = `${Math.round(wave)}%`;
      });
    }

    function startVisualiser() {
      if (state.visRaf) cancelAnimationFrame(state.visRaf);
      if (prefersReducedMotion()) {
        visBars.forEach((bar, i) => {
          bar.style.height = `${32 + ((i * 19) % 44)}%`;
        });
        return;
      }
      const tick = (now) => {
        if (!state.isPlaying) {
          setVisualiserIdle();
          return;
        }
        const t = now * 0.0065;
        for (let i = 0; i < visBars.length; i++) {
          const centreWeight = 1 - Math.abs(i - (visBars.length - 1) / 2) / (visBars.length * 0.62);
          const v =
            0.42 +
            0.28 * Math.sin(t * 1.4 + i * 0.55) +
            0.22 * Math.cos(t * 2.3 - i * 0.85) +
            0.14 * Math.sin(t * 3.7 + i * 1.3);
          const pct = Math.max(14, Math.min(96, Math.round(v * 95 * Math.max(0.45, centreWeight))));
          visBars[i].style.height = `${pct}%`;
        }
        state.visRaf = requestAnimationFrame(tick);
      };
      state.visRaf = requestAnimationFrame(tick);
    }

    // ── Stop All Playback Cleanly ────────────────────────────────────────────
    function stopPlayback(silent) {
      state.isPlaying = false;
      playerStage.classList.remove('is-playing');
      playIcon.textContent = 'play_arrow';
      playBtn.setAttribute('aria-label', "Play Santa's voice message");

      if (!audioEl.paused) {
        audioEl.pause();
      }
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      if (state.speechTimer) {
        clearTimeout(state.speechTimer);
        state.speechTimer = null;
      }
      if (state.speechProgressTimer) {
        clearInterval(state.speechProgressTimer);
        state.speechProgressTimer = null;
      }
      setVisualiserIdle();
      if (!silent) {
        signalText.textContent = 'North Pole Sleigh Radio — Ready';
        refreshStageHeadline();
      }
    }

    // ── Browser Santa Voice Playback (Web Speech API + Web Audio chimes) ────
    async function playBrowserSanta(text) {
      stopPlayback(true);

      state.activePlayerEngine = 'browser';
      state.lastGeneratedText = text;
      playerStage.hidden = false;
      downloadLink.hidden = true;
      engineBadgeText.textContent = 'Instant Browser Santa Voice';

      // Estimate speaking duration (~11 chars/sec at 0.84 rate)
      const estSec = Math.max(3, Math.round(text.length / 10.5));
      state.speechEstDurationMs = estSec * 1000;
      timeCur.textContent = '0:00';
      timeDur.textContent = `~${formatTime(estSec)}`;
      progressFill.style.width = '0%';
      progressTrack.setAttribute('aria-valuenow', '0');

      state.isPlaying = true;
      playerStage.classList.add('is-playing');
      playIcon.textContent = 'stop';
      playBtn.setAttribute('aria-label', "Stop Santa's voice message");
      signalText.textContent = 'LIVE — Santa Claus Speaking from the North Pole';
      refreshStageHeadline();
      startVisualiser();

      if (state.jinglesEnabled) {
        await playFestiveIntro();
        if (!state.isPlaying) return; // stopped during intro
      }

      const startProgressTicker = () => {
        state.speechStartMs = Date.now();
        state.speechProgressTimer = setInterval(() => {
          if (!state.isPlaying) return;
          const elapsed = Date.now() - state.speechStartMs;
          const pct = Math.min(98, (elapsed / state.speechEstDurationMs) * 100);
          progressFill.style.width = `${pct}%`;
          progressTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
          timeCur.textContent = formatTime(elapsed / 1000);
        }, 120);
      };

      const finishSpeech = (playOutro) => {
        if (!state.isPlaying) return;
        progressFill.style.width = '100%';
        progressTrack.setAttribute('aria-valuenow', '100');
        timeCur.textContent = formatTime(estSec);
        stopPlayback(false);
        signalText.textContent = 'North Pole Transmission Complete!';
        if (playOutro && state.jinglesEnabled) {
          playFestiveOutro();
        }
      };

      if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance === 'undefined') {
        showNotice('Your browser does not support Web Speech synthesis, so sleigh chimes are playing instead. Try Chrome, Edge, or Safari for voice playback.', 'warn');
        startProgressTicker();
        state.speechTimer = setTimeout(() => finishSpeech(true), 2400);
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const voice = pickBestSantaVoice();
        if (voice) utter.voice = voice;
        utter.lang = voice?.lang || 'en-GB';
        utter.pitch = 0.72;
        utter.rate = 0.84;
        utter.volume = 1.0;

        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          finishSpeech(true);
        };

        utter.onend = done;
        utter.onerror = () => {
          if (settled) return;
          settled = true;
          stopPlayback(false);
        };

        startProgressTicker();
        window.speechSynthesis.speak(utter);

        // Safety fallback timeout in case browser speech engine stalls silently
        state.speechTimer = setTimeout(() => {
          if (!settled && !window.speechSynthesis.speaking) {
            done();
          }
        }, state.speechEstDurationMs + 8000);
      } catch {
        finishSpeech(false);
      }
    }

    // ── OpenAI MP3 Playback (with Web Audio Sleigh Bells Intro + Outro) ─────
    async function playAiAudio() {
      if (!audioEl.src) return;
      if (state.isPlaying) {
        stopPlayback(false);
        return;
      }

      state.isPlaying = true;
      playerStage.classList.add('is-playing');
      playIcon.textContent = 'pause';
      playBtn.setAttribute('aria-label', "Pause Santa's voice message");
      signalText.textContent = 'LIVE — Santa Claus Speaking from the North Pole';
      refreshStageHeadline();
      startVisualiser();

      const fromBeginning = audioEl.currentTime < 0.25 || audioEl.ended;
      if (audioEl.ended) audioEl.currentTime = 0;

      if (fromBeginning && state.jinglesEnabled) {
        await playFestiveIntro();
        if (!state.isPlaying) return;
      }

      try {
        await audioEl.play();
      } catch {
        stopPlayback(false);
        showNotice('Tap Play once more to allow audio playback in your browser.', 'info');
      }
    }

    audioEl.addEventListener('loadedmetadata', () => {
      timeDur.textContent = formatTime(audioEl.duration);
    });

    audioEl.addEventListener('timeupdate', () => {
      if (!audioEl.duration || state.activePlayerEngine !== 'ai') return;
      const pct = (audioEl.currentTime / audioEl.duration) * 100;
      progressFill.style.width = `${pct}%`;
      progressTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
      timeCur.textContent = formatTime(audioEl.currentTime);
    });

    audioEl.addEventListener('ended', () => {
      if (state.activePlayerEngine !== 'ai') return;
      progressFill.style.width = '100%';
      progressTrack.setAttribute('aria-valuenow', '100');
      stopPlayback(false);
      signalText.textContent = 'North Pole Transmission Complete!';
      if (state.jinglesEnabled) {
        playFestiveOutro();
      }
    });

    // ── Generate / Trigger Santa Voice ───────────────────────────────────────
    async function generateSantaMessage(autoPlay) {
      const text = scriptInput.value.trim();
      if (!text) {
        showNotice('Please enter a message for Santa to read first.', 'error');
        return;
      }
      if (text.length > MAX_CHARS) {
        showNotice(`Please keep Santa's script under ${MAX_CHARS} characters.`, 'error');
        return;
      }

      showNotice('', 'info');
      stopPlayback(true);

      if (state.engine === 'browser') {
        await playBrowserSanta(text);
        return;
      }

      // AI Santa Voice (OpenAI MP3 via live JohnB.io worker)
      setLoading(true);
      try {
        const res = await fetch(WORKER_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voice: 'onyx',
            speed: 0.88,
          }),
        });

        if (!res.ok) {
          let errMsg = `Worker returned ${res.status}`;
          const ct = res.headers.get('content-type') || '';
          if (ct.includes('application/json')) {
            const data = await res.json().catch(() => ({}));
            if (data.error) errMsg = data.error;
          }
          throw new Error(errMsg);
        }

        const blob = await res.blob();
        if (!blob || blob.size === 0) {
          throw new Error('Empty audio response');
        }

        if (state.audioUrl) URL.revokeObjectURL(state.audioUrl);
        state.audioBlob = blob;
        state.audioUrl = URL.createObjectURL(blob);
        state.activePlayerEngine = 'ai';
        state.lastGeneratedText = text;

        audioEl.src = state.audioUrl;
        audioEl.currentTime = 0;
        downloadLink.href = state.audioUrl;
        downloadLink.download = `santa-message-${slugifyName(nameInput.value.trim())}.mp3`;
        downloadLink.hidden = false;
        engineBadgeText.textContent = 'AI Santa Voice (OpenAI MP3)';
        progressFill.style.width = '0%';
        progressTrack.setAttribute('aria-valuenow', '0');
        timeCur.textContent = '0:00';
        timeDur.textContent = '0:00';
        playerStage.hidden = false;
        signalText.textContent = 'North Pole AI Voice Ready!';
        refreshStageHeadline();

        if (autoPlay) {
          await playAiAudio();
        }
      } catch (err) {
        // Automatic graceful fallback to Instant Browser Santa Voice
        const isLimit = /limit|allowance|429/i.test(String(err && err.message));
        const reason = isLimit
          ? `${err.message} Switched automatically to Instant Browser Santa Voice so the magic keeps going!`
          : 'AI Santa Voice relay is unavailable right now (for example on local preview or busy North Pole lines), so we switched straight to Instant Browser Santa Voice!';
        showNotice(reason, 'warn');
        await playBrowserSanta(text);
      } finally {
        setLoading(false);
      }
    }

    // ── Kid Mode Toggle ──────────────────────────────────────────────────────
    function setKidMode(on) {
      state.kidMode = on;
      parentPanel.hidden = on;
      kidModeBtn.setAttribute('aria-pressed', String(on));
      kidModeLabel.textContent = on ? 'Show Script (Parent Mode)' : 'Hide Script (Kid Mode)';
      const iconEl = kidModeBtn.querySelector('.material-symbols-outlined');
      if (iconEl) iconEl.textContent = on ? 'visibility' : 'visibility_off';

      playerStage.classList.toggle('is-kid-stage', on);
      exitKidBtn.hidden = !on;

      if (on) {
        playerStage.hidden = false;
        if (!state.activePlayerEngine) {
          engineBadgeText.textContent = state.engine === 'ai'
            ? 'AI Santa Voice (OpenAI MP3)'
            : 'Instant Browser Santa Voice';
          signalText.textContent = 'Incoming Transmission from the North Pole!';
        }
      }
      refreshStageHeadline();
    }

    // ── Wire Events ──────────────────────────────────────────────────────────
    tplBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeTemplate = btn.dataset.stvTpl;
        tplBtns.forEach(b => b.classList.toggle('is-active', b === btn));
        composeFromFields(true);
      });
    });

    [nameInput, townInput, deedInput, giftInput].forEach(el => {
      el.addEventListener('input', () => {
        composeFromFields(false);
        refreshStageHeadline();
      });
    });

    scriptInput.addEventListener('input', () => {
      state.userEditedScript = true;
      resyncBtn.hidden = false;
      updateCharCounter();
    });

    resyncBtn.addEventListener('click', () => composeFromFields(true));

    engineRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        state.engine = radio.value;
        engineLabels.forEach(lbl => {
          lbl.classList.toggle('is-selected', lbl.dataset.stvEngineLabel === state.engine);
        });
        setLoading(false);
      });
    });

    jinglesCheckbox.addEventListener('change', () => {
      state.jinglesEnabled = jinglesCheckbox.checked;
    });

    generateBtn.addEventListener('click', () => {
      generateSantaMessage(true);
    });

    kidModeBtn.addEventListener('click', () => {
      setKidMode(!state.kidMode);
    });

    kidLaunchBtn.addEventListener('click', () => {
      setKidMode(true);
    });

    exitKidBtn.addEventListener('click', () => {
      setKidMode(false);
    });

    playBtn.addEventListener('click', () => {
      if (state.isPlaying) {
        stopPlayback(false);
        return;
      }

      const currentScript = scriptInput.value.trim();
      // If we have an AI MP3 matching the current script, play it directly
      if (state.activePlayerEngine === 'ai' && state.audioUrl && state.lastGeneratedText === currentScript) {
        playAiAudio();
      } else if (state.activePlayerEngine === 'browser' && state.engine === 'browser' && currentScript) {
        playBrowserSanta(currentScript);
      } else {
        // Not yet generated (e.g. child pressed Play straight from Kid Mode)
        generateSantaMessage(true);
      }
    });

    progressTrack.addEventListener('click', (e) => {
      if (state.activePlayerEngine !== 'ai' || !audioEl.duration) return;
      const rect = progressTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audioEl.currentTime = ratio * audioEl.duration;
    });

    progressTrack.addEventListener('keydown', (e) => {
      if (state.activePlayerEngine !== 'ai' || !audioEl.duration) return;
      if (e.key === 'ArrowRight') {
        audioEl.currentTime = Math.min(audioEl.duration, audioEl.currentTime + 3);
      } else if (e.key === 'ArrowLeft') {
        audioEl.currentTime = Math.max(0, audioEl.currentTime - 3);
      }
    });

    // Initialise default composed script & visualiser idle pose
    composeFromFields(true);
    setVisualiserIdle();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVoiceStudio);
  } else {
    initVoiceStudio();
  }
})();
