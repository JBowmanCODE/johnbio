/**
 * santa-tracker-games.js
 * Two festive kids' games for JohnB.io (/santa-tracker):
 *   1. Help the Elves Wrap Presents -> mounts into <div id="st-wrap-game"></div>
 *   2. Pin the Tail on the Reindeer -> mounts into <div id="st-tail-game"></div>
 */
(function () {
  'use strict';

  // ── Self-contained <style id="st-games-styles"> ────────────────────────────
  function injectGamesStyles() {
    if (document.getElementById('st-games-styles')) return;
    const style = document.createElement('style');
    style.id = 'st-games-styles';
    style.textContent = `
      /* ── Shared Santa Games Base (scoped to .stg-root) ── */
      .stg-root {
        --stg-bg: var(--background, #0e0e13);
        --stg-card: var(--surface-container, #19191f);
        --stg-card-dark: rgba(11, 13, 22, 0.82);
        --stg-ink: var(--on-surface, #f8f5fd);
        --stg-muted: var(--on-surface-variant, #acaab1);
        --stg-crimson: #ff2e63;
        --stg-gold: #fbbf24;
        --stg-emerald: #22c55e;
        --stg-cyan: #00eefc;
        --stg-border: rgba(255, 255, 255, 0.11);
        font-family: 'Manrope', system-ui, -apple-system, sans-serif;
        color: var(--stg-ink);
        max-width: 100%;
      }

      .stg-shell {
        background:
          radial-gradient(circle at 10% 0%, rgba(255, 46, 99, 0.13), transparent 46%),
          radial-gradient(circle at 90% 10%, rgba(0, 238, 252, 0.11), transparent 44%),
          var(--stg-card);
        border: 1px solid rgba(251, 191, 36, 0.24);
        border-radius: 22px;
        padding: 1.35rem;
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.36);
        max-width: 100%;
        overflow: hidden;
      }

      .stg-shell--tail {
        border-color: rgba(255, 46, 99, 0.28);
        background:
          radial-gradient(circle at 8% 0%, rgba(34, 197, 94, 0.12), transparent 44%),
          radial-gradient(circle at 92% 8%, rgba(251, 191, 36, 0.14), transparent 44%),
          var(--stg-card);
      }

      .stg-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .stg-mode-switch {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        padding: 0.28rem;
        border-radius: 13px;
        background: rgba(10, 12, 20, 0.72);
        border: 1px solid var(--stg-border);
        max-width: 100%;
      }

      .stg-mode-btn {
        border: 1px solid transparent;
        background: transparent;
        color: var(--stg-muted);
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.82rem;
        font-weight: 700;
        padding: 0.48rem 0.85rem;
        border-radius: 9px;
        cursor: pointer;
        transition: all 0.16s ease;
      }

      .stg-mode-btn:hover {
        color: var(--stg-ink);
      }

      .stg-mode-btn.is-active {
        background: linear-gradient(135deg, rgba(255, 46, 99, 0.26), rgba(251, 191, 36, 0.2));
        border-color: rgba(251, 191, 36, 0.55);
        color: #fff;
        box-shadow: 0 0 14px rgba(251, 191, 36, 0.18);
      }

      .stg-rank-pill {
        display: inline-flex;
        align-items: center;
        gap: 0.42rem;
        padding: 0.42rem 0.82rem;
        border-radius: 999px;
        background: rgba(251, 191, 36, 0.13);
        border: 1px solid rgba(251, 191, 36, 0.4);
        color: var(--stg-gold);
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.82rem;
        font-weight: 700;
      }

      /* ── HUD Strip ── */
      .stg-hud {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.6rem;
        margin-bottom: 1rem;
      }

      .stg-stat {
        background: var(--stg-card-dark);
        border: 1px solid var(--stg-border);
        border-radius: 13px;
        padding: 0.62rem 0.78rem;
        min-width: 0;
      }

      .stg-stat-label {
        display: block;
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.07em;
        color: var(--stg-muted);
      }

      .stg-stat-val {
        display: block;
        margin-top: 0.18rem;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.28rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: #fff;
      }

      .stg-stat-val--gold { color: var(--stg-gold); }
      .stg-stat-val--cyan { color: var(--stg-cyan); }
      .stg-stat-val--emerald { color: var(--stg-emerald); }
      .stg-stat-val--crimson { color: var(--stg-crimson); }

      /* ── Two-Column Responsive Layout ── */
      .stg-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.92fr);
        gap: 1.15rem;
        align-items: start;
        width: 100%;
      }

      .stg-col {
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
        min-width: 0;
        max-width: 100%;
      }

      .stg-canvas-wrap {
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        max-width: 100%;
        border-radius: 18px;
        overflow: hidden;
        border: 2px solid rgba(251, 191, 36, 0.32);
        background: #0b1022;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
      }

      .stg-canvas {
        display: block;
        width: 100%;
        max-width: 100%;
        height: auto;
        user-select: none;
        -webkit-user-select: none;
      }

      .stg-canvas--wrap {
        aspect-ratio: 600 / 360;
      }

      .stg-canvas--tail {
        aspect-ratio: 640 / 400;
        touch-action: manipulation;
        cursor: crosshair;
      }

      .stg-panel {
        background: var(--stg-card-dark);
        border: 1px solid var(--stg-border);
        border-radius: 16px;
        padding: 0.95rem;
        min-width: 0;
        max-width: 100%;
      }

      .stg-panel-title {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.78rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--stg-cyan);
        margin: 0 0 0.65rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.4rem;
      }

      /* ── Order Ticket (Wrap Game) ── */
      .stg-order-card {
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
        padding: 0.85rem;
        border-radius: 14px;
        background: linear-gradient(145deg, rgba(251, 191, 36, 0.12), rgba(255, 46, 99, 0.1));
        border: 1px solid rgba(251, 191, 36, 0.36);
      }

      .stg-order-toy {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.05rem;
        font-weight: 700;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
      }

      .stg-order-reqs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .stg-req-pill {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.34rem 0.68rem;
        border-radius: 999px;
        background: rgba(10, 12, 20, 0.74);
        border: 1px solid rgba(255, 255, 255, 0.15);
        font-size: 0.8rem;
        font-weight: 600;
        color: #f3f1fa;
      }

      .stg-req-pill.is-done {
        border-color: var(--stg-emerald);
        background: rgba(34, 197, 94, 0.18);
        color: #dcfce7;
      }

      .stg-swatch {
        width: 13px;
        height: 13px;
        border-radius: 50%;
        border: 1.5px solid rgba(255, 255, 255, 0.75);
        flex-shrink: 0;
      }

      /* ── Choice Buttons ── */
      .stg-step-block {
        margin-top: 0.7rem;
      }

      .stg-step-label {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 0.78rem;
        font-weight: 700;
        color: var(--stg-gold);
        margin-bottom: 0.45rem;
      }

      .stg-step-badge {
        font-size: 0.7rem;
        color: var(--stg-muted);
        font-weight: 600;
      }

      .stg-choices {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.48rem;
      }

      .stg-choice-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.62rem 0.75rem;
        border-radius: 12px;
        border: 1px solid var(--stg-border);
        background: rgba(255, 255, 255, 0.04);
        color: var(--stg-ink);
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.83rem;
        font-weight: 700;
        cursor: pointer;
        text-align: left;
        min-width: 0;
        transition: transform 0.14s ease, border-color 0.16s ease, background 0.16s ease, opacity 0.16s ease;
      }

      .stg-choice-btn:hover:not(:disabled) {
        border-color: rgba(251, 191, 36, 0.55);
        background: rgba(251, 191, 36, 0.11);
        transform: translateY(-1px);
      }

      .stg-choice-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .stg-choice-btn.is-picked {
        border-color: var(--stg-emerald);
        background: rgba(34, 197, 94, 0.2);
        box-shadow: 0 0 14px rgba(34, 197, 94, 0.22);
      }

      .stg-choice-btn.is-wrong {
        border-color: var(--stg-crimson);
        background: rgba(255, 46, 99, 0.2);
      }

      /* ── Primary & Action Buttons ── */
      .stg-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        padding: 0.74rem 1.15rem;
        border-radius: 13px;
        border: 1px solid transparent;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.9rem;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.18s ease, opacity 0.16s ease, background 0.16s ease;
      }

      .stg-btn:disabled {
        opacity: 0.48;
        cursor: not-allowed;
        transform: none !important;
      }

      .stg-btn--primary {
        background: linear-gradient(135deg, var(--stg-crimson), #d91b52 55%, var(--stg-gold));
        color: #fff;
        box-shadow: 0 8px 22px rgba(255, 46, 99, 0.34);
      }

      .stg-btn--primary:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 10px 28px rgba(255, 46, 99, 0.48);
      }

      .stg-btn--emerald {
        background: linear-gradient(135deg, #16a34a, #22c55e);
        color: #061b0e;
        box-shadow: 0 8px 22px rgba(34, 197, 94, 0.32);
      }

      .stg-btn--emerald:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 10px 26px rgba(34, 197, 94, 0.48);
      }

      .stg-btn--gold {
        background: linear-gradient(135deg, var(--stg-gold), #f59e0b);
        color: #160f03;
        box-shadow: 0 8px 20px rgba(251, 191, 36, 0.28);
      }

      .stg-btn--gold:hover:not(:disabled) {
        transform: translateY(-1px);
      }

      .stg-btn--ghost {
        background: rgba(255, 255, 255, 0.05);
        border-color: rgba(255, 255, 255, 0.16);
        color: var(--stg-ink);
      }

      .stg-btn--ghost:hover:not(:disabled) {
        background: rgba(0, 238, 252, 0.12);
        border-color: rgba(0, 238, 252, 0.42);
      }

      .stg-btn--full {
        width: 100%;
      }

      .stg-feedback {
        min-height: 1.45em;
        font-size: 0.86rem;
        font-weight: 600;
        color: #e6f4ff;
        padding: 0.55rem 0.78rem;
        border-radius: 11px;
        background: rgba(0, 238, 252, 0.09);
        border: 1px solid rgba(0, 238, 252, 0.24);
      }

      .stg-feedback.is-win {
        background: rgba(34, 197, 94, 0.14);
        border-color: rgba(34, 197, 94, 0.38);
        color: #dcfce7;
      }

      .stg-feedback.is-warn {
        background: rgba(255, 46, 99, 0.14);
        border-color: rgba(255, 46, 99, 0.38);
        color: #ffd9e2;
      }

      .stg-shift-banner {
        margin-top: 0.75rem;
        padding: 1rem;
        border-radius: 14px;
        background: linear-gradient(145deg, rgba(251, 191, 36, 0.18), rgba(255, 46, 99, 0.16));
        border: 1px solid rgba(251, 191, 36, 0.5);
        text-align: center;
      }

      .stg-shift-banner[hidden] { display: none !important; }

      .stg-shift-banner h4 {
        margin: 0 0 0.25rem;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.15rem;
        color: var(--stg-gold);
      }

      .stg-shift-banner p {
        margin: 0 0 0.75rem;
        font-size: 0.88rem;
        color: #f8f5fd;
      }

      /* ── Pin the Tail Specifics ── */
      .stg-tail-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.6rem;
      }

      .stg-player-field {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        flex: 1 1 170px;
        min-width: 0;
        background: rgba(14, 14, 19, 0.8);
        border: 1px solid var(--stg-border);
        border-radius: 12px;
        padding: 0.52rem 0.78rem;
      }

      .stg-player-field label {
        font-size: 0.78rem;
        font-weight: 700;
        color: var(--stg-gold);
        white-space: nowrap;
      }

      .stg-player-input {
        flex: 1;
        min-width: 0;
        width: 100%;
        background: transparent;
        border: none;
        color: var(--stg-ink);
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.9rem;
        font-weight: 700;
      }

      .stg-player-input:focus {
        outline: none;
      }

      .stg-result-card {
        padding: 0.9rem;
        border-radius: 14px;
        background: linear-gradient(145deg, rgba(251, 191, 36, 0.14), rgba(0, 238, 252, 0.1));
        border: 1px solid rgba(251, 191, 36, 0.36);
      }

      .stg-result-score {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1.55rem;
        font-weight: 700;
        color: var(--stg-gold);
        line-height: 1.15;
      }

      .stg-result-msg {
        margin: 0.32rem 0 0;
        font-size: 0.9rem;
        color: #fff;
        line-height: 1.4;
      }

      .stg-board-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
        max-height: 230px;
        overflow-y: auto;
      }

      .stg-board-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        padding: 0.5rem 0.7rem;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        font-size: 0.82rem;
      }

      .stg-board-item.is-leader {
        border-color: rgba(251, 191, 36, 0.48);
        background: rgba(251, 191, 36, 0.12);
      }

      .stg-board-left {
        display: flex;
        align-items: center;
        gap: 0.48rem;
        min-width: 0;
      }

      .stg-board-name {
        font-weight: 700;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .stg-board-pct {
        font-family: 'Space Grotesk', sans-serif;
        font-weight: 700;
        color: var(--stg-gold);
        font-variant-numeric: tabular-nums;
        flex-shrink: 0;
      }

      .stg-empty-board {
        font-size: 0.82rem;
        color: var(--stg-muted);
        margin: 0;
      }

      /* ── Elf on the Shelf Arcade Controls ── */
      .stg-shell--shelf {
        border-color: rgba(0, 238, 252, 0.28);
        background:
          radial-gradient(circle at 12% 0%, rgba(0, 238, 252, 0.12), transparent 44%),
          radial-gradient(circle at 88% 8%, rgba(255, 46, 99, 0.13), transparent 44%),
          var(--stg-card);
      }

      .stg-canvas--shelf {
        aspect-ratio: 640 / 400;
        touch-action: none;
        cursor: ew-resize;
      }

      .stg-shelf-pad {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr) minmax(0, 1fr);
        gap: 0.6rem;
        width: 100%;
        max-width: 100%;
      }

      .stg-steer-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.35rem;
        min-height: 58px;
        padding: 0.85rem 0.65rem;
        border-radius: 14px;
        border: 1.5px solid rgba(0, 238, 252, 0.48);
        background: rgba(0, 238, 252, 0.12);
        color: #fff;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1rem;
        font-weight: 700;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        touch-action: none;
        transition: background 0.12s ease, transform 0.1s ease, border-color 0.12s ease;
      }

      .stg-steer-btn:hover,
      .stg-steer-btn.is-held {
        background: rgba(0, 238, 252, 0.28);
        border-color: var(--stg-cyan);
        transform: scale(0.98);
      }

      .stg-shelf-hud {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.6rem;
        margin-bottom: 0.9rem;
      }

      @media (max-width: 920px) {
        .stg-grid {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      @media (max-width: 680px) {
        .stg-shell {
          padding: 0;
          border: none;
          border-radius: 0;
          background: transparent;
          box-shadow: none;
        }
        .stg-topbar {
          gap: 0.5rem;
          margin-bottom: 0.65rem;
        }
        .stg-hud {
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 0.35rem;
          margin-bottom: 0.65rem;
        }
        .stg-hud .stg-stat {
          padding: 0.44rem 0.35rem;
          border-radius: 10px;
          text-align: center;
        }
        .stg-hud .stg-stat-label {
          font-size: 0.58rem;
          letter-spacing: 0.03em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .stg-hud .stg-stat-val {
          font-size: 1.02rem;
          margin-top: 0.1rem;
        }
        .stg-shelf-hud {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.4rem;
          margin-bottom: 0.6rem;
        }
        .stg-shelf-hud .stg-stat {
          padding: 0.45rem 0.45rem;
          text-align: center;
        }
        .stg-shelf-hud .stg-stat-val {
          font-size: 1.08rem;
        }
        .stg-grid {
          gap: 0.7rem;
        }
        .stg-col {
          gap: 0.6rem;
        }
        .stg-canvas-wrap {
          border-radius: 14px;
        }
        .stg-panel {
          padding: 0.72rem;
          border-radius: 14px;
        }
        .stg-choice-btn,
        .stg-btn,
        .stg-mode-btn {
          min-height: 44px;
        }
        .stg-choice-btn {
          padding: 0.52rem 0.58rem;
          font-size: 0.8rem;
        }
        .stg-player-field {
          min-height: 44px;
        }
        .stg-shelf-pad {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 0.5rem;
        }
        .stg-shelf-pad .stg-steer-btn {
          min-height: 60px;
          font-size: 1.04rem;
        }
        .stg-shelf-pad .stg-btn--primary {
          grid-column: 1 / -1;
          order: 3;
          min-height: 48px;
        }
        .stg-mode-switch {
          width: 100%;
        }
        .stg-mode-btn {
          flex: 1 1 auto;
          text-align: center;
          padding: 0.46rem 0.5rem;
          font-size: 0.76rem;
        }
        .stg-tail-controls .stg-btn {
          width: 100%;
        }
      }

      /* ── Fullscreen Mode Optimisations (.st-is-fullscreen) ── */
      .st-is-fullscreen .stg-shell {
        padding: 0;
        border: none;
        border-radius: 0;
        background: transparent;
        box-shadow: none;
      }

      .st-is-fullscreen .stg-topbar {
        margin-bottom: 0.55rem;
      }

      .st-is-fullscreen .stg-hud,
      .st-is-fullscreen .stg-shelf-hud {
        margin-bottom: 0.55rem;
      }

      .st-is-fullscreen .stg-grid {
        gap: 0.68rem;
      }

      .st-is-fullscreen .stg-col {
        gap: 0.55rem;
      }

      .st-is-fullscreen .stg-canvas--wrap {
        width: min(100%, calc(27dvh * 600 / 360));
        max-height: 230px;
        height: auto;
        margin: 0 auto;
      }

      .st-is-fullscreen .stg-canvas--tail {
        width: min(100%, calc(44dvh * 640 / 400));
        height: auto;
        margin: 0 auto;
      }

      .st-is-fullscreen .stg-canvas--shelf {
        width: min(100%, calc(48dvh * 640 / 400));
        height: auto;
        margin: 0 auto;
      }

      /* ── Single-Screen Wrap Presents Redesign (.stw-*) ── */
      .stw-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.42rem;
        margin-bottom: 0.55rem;
      }

      .stw-stats-inline {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.35rem;
      }

      .stw-mini-stat {
        display: inline-flex;
        align-items: center;
        gap: 0.28rem;
        padding: 0.26rem 0.55rem;
        border-radius: 9px;
        background: var(--stg-card-dark);
        border: 1px solid var(--stg-border);
        font-size: 0.75rem;
        font-weight: 700;
        color: var(--stg-muted);
      }

      .stw-mini-stat strong {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.88rem;
        font-variant-numeric: tabular-nums;
      }

      .stw-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
        gap: 0.8rem;
        align-items: start;
        width: 100%;
      }

      .stw-stage-box {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
        min-width: 0;
        max-width: 100%;
      }

      .stw-order-line {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.35rem 0.55rem;
        padding: 0.4rem 0.65rem;
        border-radius: 11px;
        background: linear-gradient(135deg, rgba(251, 191, 36, 0.16), rgba(255, 46, 99, 0.12));
        border: 1px solid rgba(251, 191, 36, 0.42);
        font-size: 0.78rem;
        font-weight: 700;
        color: #fff;
      }

      .stw-order-pills {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.4rem;
      }

      .stw-order-tag {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        padding: 0.14rem 0.46rem;
        border-radius: 999px;
        background: rgba(10, 12, 20, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.16);
        font-size: 0.74rem;
      }

      .stw-order-tag.is-done {
        border-color: var(--stg-emerald);
        background: rgba(34, 197, 94, 0.22);
        color: #dcfce7;
      }

      .stw-dock {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        background: var(--stg-card-dark);
        border: 1px solid var(--stg-border);
        border-radius: 15px;
        padding: 0.7rem;
        min-width: 0;
        max-width: 100%;
      }

      .stw-row-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 0.73rem;
        font-weight: 700;
        color: var(--stg-gold);
        margin-bottom: 0.26rem;
      }

      .stw-choices-4 {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.36rem;
      }

      .stw-swatch-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.22rem;
        min-height: 46px;
        padding: 0.36rem 0.2rem;
        border-radius: 11px;
        border: 1px solid var(--stg-border);
        background: rgba(255, 255, 255, 0.045);
        color: var(--stg-ink);
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
        min-width: 0;
        transition: transform 0.12s ease, border-color 0.15s ease, background 0.15s ease, opacity 0.15s ease;
      }

      .stw-swatch-btn:hover:not(:disabled) {
        border-color: rgba(251, 191, 36, 0.6);
        background: rgba(251, 191, 36, 0.13);
        transform: translateY(-1px);
      }

      .stw-swatch-btn:disabled {
        opacity: 0.42;
        cursor: not-allowed;
      }

      .stw-swatch-btn.is-picked {
        border-color: var(--stg-emerald);
        background: rgba(34, 197, 94, 0.24);
      }

      .stw-swatch-btn.is-wrong {
        border-color: var(--stg-crimson);
        background: rgba(255, 46, 99, 0.24);
      }

      .stw-swatch-dot {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.85);
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
      }

      .stw-send-btn {
        min-height: 46px;
        padding: 0.6rem 0.9rem;
        font-size: 0.9rem;
      }

      .stw-feedback-slim {
        font-size: 0.76rem;
        font-weight: 600;
        padding: 0.34rem 0.6rem;
        border-radius: 9px;
        background: rgba(0, 238, 252, 0.09);
        border: 1px solid rgba(0, 238, 252, 0.24);
        color: #e6f4ff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .stw-feedback-slim.is-win {
        background: rgba(34, 197, 94, 0.15);
        border-color: rgba(34, 197, 94, 0.38);
        color: #dcfce7;
      }

      .stw-feedback-slim.is-warn {
        background: rgba(255, 46, 99, 0.15);
        border-color: rgba(255, 46, 99, 0.4);
        color: #ffd9e2;
      }

      @media (max-width: 768px) {
        .stw-grid {
          grid-template-columns: minmax(0, 1fr);
          gap: 0.45rem;
        }
        .stw-topbar {
          gap: 0.32rem;
          margin-bottom: 0.4rem;
        }
        .stw-topbar .stg-mode-switch {
          width: auto;
          padding: 0.2rem;
        }
        .stw-topbar .stg-mode-btn {
          min-height: 34px;
          padding: 0.28rem 0.55rem;
          font-size: 0.74rem;
        }
        .stw-topbar .stg-rank-pill {
          padding: 0.25rem 0.55rem;
          font-size: 0.7rem;
        }
        .stw-mini-stat {
          padding: 0.2rem 0.42rem;
          font-size: 0.68rem;
        }
        .stw-mini-stat strong {
          font-size: 0.82rem;
        }
        .stg-canvas--wrap {
          width: min(100%, calc(26dvh * 600 / 360));
          max-height: 215px;
          margin: 0 auto;
        }
        .stw-dock {
          padding: 0.52rem;
          gap: 0.4rem;
        }
        .stw-swatch-btn {
          min-height: 44px;
          padding: 0.3rem 0.14rem;
          font-size: 0.7rem;
        }
        .stw-send-btn {
          min-height: 46px;
        }
      }

      /* ── Feed the Reindeer Barn Game (.str-*) ── */
      .stg-shell--reindeer {
        border-color: rgba(34, 197, 94, 0.28);
        background:
          radial-gradient(circle at 10% 0%, rgba(251, 191, 36, 0.12), transparent 44%),
          radial-gradient(circle at 90% 10%, rgba(34, 197, 94, 0.12), transparent 44%),
          var(--stg-card);
      }

      .str-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.42rem;
        margin-bottom: 0.55rem;
      }

      .str-hud-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.34rem;
      }

      .str-barn-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.48rem;
        margin-bottom: 0.55rem;
        width: 100%;
      }

      .str-stall {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: 0.24rem;
        padding: 0.48rem 0.38rem 0.45rem;
        border-radius: 14px;
        border: 1.5px solid rgba(255, 255, 255, 0.12);
        background:
          linear-gradient(180deg, rgba(124, 67, 33, 0.24), rgba(14, 16, 28, 0.9) 55%);
        color: #fff;
        cursor: pointer;
        text-align: center;
        min-width: 0;
        transition: transform 0.15s ease, border-color 0.16s ease, box-shadow 0.16s ease;
        overflow: visible;
      }

      .str-stall:hover {
        border-color: rgba(251, 191, 36, 0.55);
        transform: translateY(-1px);
      }

      .str-stall.is-craving {
        border-color: var(--stg-gold);
        box-shadow: 0 0 18px rgba(251, 191, 36, 0.26);
      }

      .str-stall.is-full {
        border-color: rgba(34, 197, 94, 0.55);
        background:
          linear-gradient(180deg, rgba(34, 197, 94, 0.18), rgba(14, 16, 28, 0.92) 60%);
      }

      .str-stall.is-fed {
        animation: str-jump 0.42s cubic-bezier(0.22, 1.25, 0.36, 1);
      }

      @keyframes str-jump {
        0%   { transform: translateY(0) scale(1); }
        45%  { transform: translateY(-7px) scale(1.04); }
        100% { transform: translateY(0) scale(1); }
      }

      .str-craving-bubble {
        position: absolute;
        top: -7px;
        right: -5px;
        display: inline-flex;
        align-items: center;
        gap: 0.18rem;
        padding: 0.16rem 0.42rem;
        border-radius: 999px;
        background: #fffbeb;
        color: #1c1005;
        border: 2px solid var(--stg-gold);
        font-size: 0.78rem;
        font-weight: 800;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
        animation: str-bob 1.2s ease-in-out infinite;
        z-index: 2;
      }

      @keyframes str-bob {
        0%, 100% { transform: translateY(0); }
        50%      { transform: translateY(-3px); }
      }

      .str-pop-float {
        position: absolute;
        top: 6px;
        left: 50%;
        transform: translateX(-50%);
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.74rem;
        font-weight: 800;
        color: #fef08a;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.8);
        pointer-events: none;
        animation: str-float-up 0.65s ease-out forwards;
        z-index: 3;
      }

      @keyframes str-float-up {
        0%   { opacity: 1; transform: translate(-50%, 0) scale(0.95); }
        100% { opacity: 0; transform: translate(-50%, -22px) scale(1.15); }
      }

      .str-deer-svg {
        width: 52px;
        height: 44px;
        display: block;
        flex-shrink: 0;
      }

      .str-stall-name {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.78rem;
        font-weight: 700;
        color: #f8f5fd;
        line-height: 1.1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }

      .str-bar-track {
        width: 100%;
        height: 7px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.12);
        overflow: hidden;
      }

      .str-bar-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--stg-crimson), var(--stg-gold), var(--stg-emerald));
        transition: width 0.22s ease;
      }

      .str-stall-pct {
        font-size: 0.66rem;
        font-weight: 700;
        color: var(--stg-muted);
        font-variant-numeric: tabular-nums;
      }

      .str-treat-dock {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.42rem;
        width: 100%;
      }

      .str-treat-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.14rem;
        min-height: 54px;
        padding: 0.36rem 0.24rem;
        border-radius: 13px;
        border: 1.5px solid rgba(255, 255, 255, 0.16);
        background: rgba(14, 16, 26, 0.85);
        color: #fff;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
        min-width: 0;
        transition: transform 0.13s ease, border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
      }

      .str-treat-btn:hover {
        border-color: rgba(251, 191, 36, 0.6);
        transform: translateY(-1px);
      }

      .str-treat-btn.is-active {
        border-color: var(--stg-gold);
        background: linear-gradient(145deg, rgba(251, 191, 36, 0.24), rgba(255, 46, 99, 0.16));
        box-shadow: 0 0 16px rgba(251, 191, 36, 0.28);
      }

      .str-treat-btn.is-wanted {
        border-color: var(--stg-emerald);
        box-shadow: 0 0 16px rgba(34, 197, 94, 0.32);
      }

      .str-treat-emoji {
        font-size: 1.28rem;
        line-height: 1;
      }

      .str-footer-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.45rem;
        margin-top: 0.45rem;
      }

      @media (max-width: 680px) {
        .str-topbar {
          gap: 0.3rem;
          margin-bottom: 0.4rem;
        }
        .str-topbar .stg-mode-switch {
          width: auto;
          padding: 0.18rem;
        }
        .str-topbar .stg-mode-btn {
          min-height: 34px;
          padding: 0.26rem 0.5rem;
          font-size: 0.72rem;
        }
        .str-barn-grid {
          gap: 0.36rem;
          margin-bottom: 0.45rem;
        }
        .str-stall {
          padding: 0.38rem 0.24rem 0.34rem;
          border-radius: 12px;
        }
        .str-deer-svg {
          width: 44px;
          height: 36px;
        }
        .str-stall-name {
          font-size: 0.72rem;
        }
        .str-treat-dock {
          gap: 0.32rem;
        }
        .str-treat-btn {
          min-height: 50px;
          font-size: 0.68rem;
        }
      }

      @media (min-width: 769px) {
        .st-is-fullscreen .stg-canvas--wrap {
          width: min(100%, calc(56dvh * 600 / 360));
          max-height: none;
        }
      }

      @media (min-width: 921px) {
        .st-is-fullscreen .stg-canvas--tail {
          width: min(100%, calc(60dvh * 640 / 400));
        }
        .st-is-fullscreen .stg-canvas--shelf {
          width: min(100%, calc(60dvh * 640 / 400));
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .str-stall.is-fed,
        .str-craving-bubble,
        .str-pop-float {
          animation: none !important;
        }
      }

      @media (max-height: 520px) and (orientation: landscape) {
        .st-is-fullscreen .stg-grid {
          grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
          gap: 0.7rem;
          align-items: start;
        }
        .st-is-fullscreen .stg-canvas--wrap {
          width: min(100%, calc(54dvh * 600 / 360));
        }
        .st-is-fullscreen .stg-canvas--tail {
          width: min(100%, calc(56dvh * 640 / 400));
        }
        .st-is-fullscreen .stg-canvas--shelf {
          width: min(100%, calc(52dvh * 640 / 400));
        }
        .st-is-fullscreen .stg-grid > .stg-col:last-child {
          max-height: calc(100dvh - 5.2rem);
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
        }
        .st-is-fullscreen .stg-shelf-pad {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr) minmax(0, 1fr);
        }
        .st-is-fullscreen .stg-shelf-pad .stg-btn--primary {
          grid-column: auto;
          order: 0;
        }
        .st-is-fullscreen .stg-shelf-pad .stg-steer-btn {
          min-height: 48px;
        }
        .st-is-fullscreen .stg-hud {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
        .st-is-fullscreen .stg-feedback {
          padding: 0.36rem 0.6rem;
          font-size: 0.78rem;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .stg-btn,
        .stg-choice-btn,
        .stg-mode-btn {
          transition: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // ── Safe Sound Effects Helper ──────────────────────────────────────────────
  let fallbackCtx = null;

  function playSfx(name) {
    try {
      if (window.SantaTracker && typeof window.SantaTracker.playSfx === 'function') {
        window.SantaTracker.playSfx(name);
        return;
      }
    } catch {
      // fall back quietly
    }

    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!fallbackCtx) fallbackCtx = new Ctx();
      if (fallbackCtx.state === 'suspended') fallbackCtx.resume().catch(() => {});
      const ctx = fallbackCtx;
      const t = ctx.currentTime + 0.01;
      const seqs = {
        pop:     [520, 740],
        chime:   [659.25, 880, 1046.5],
        bell:    [783.99, 987.77, 1318.5, 1567.98],
        sparkle: [1046.5, 1318.5, 1567.98],
        crunch:  [220, 175],
      };
      const notes = seqs[name] || [660];
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = name === 'crunch' ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, t + idx * 0.065);
        g.gain.setValueAtTime(0.0001, t + idx * 0.065);
        g.gain.exponentialRampToValueAtTime(0.045, t + idx * 0.065 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.065 + 0.18);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t + idx * 0.065);
        osc.stop(t + idx * 0.065 + 0.2);
      });
    } catch {
      // safe no-op
    }
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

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

  // ═══════════════════════════════════════════════════════════════════════════
  // GAME 1: HELP THE ELVES WRAP PRESENTS (#st-wrap-game)
  // ═══════════════════════════════════════════════════════════════════════════
  function initWrapGame() {
    const mount = document.getElementById('st-wrap-game');
    if (!mount || mount.dataset.stgMounted === '1') return;
    mount.dataset.stgMounted = '1';

    const W = 600;
    const H = 360;
    const BEST_KEY = 'st_wrap_best_rush_v1';

    const TOYS = [
      { id: 'train',     name: 'Wooden Train' },
      { id: 'teddy',     name: 'Teddy Bear' },
      { id: 'scooter',   name: 'Red Scooter' },
      { id: 'storybook', name: 'Magic Storybook' },
      { id: 'rocket',    name: 'Lego Rocket' },
      { id: 'dollhouse', name: 'Cosy Dollhouse' },
    ];

    const PAPERS = [
      { id: 'red',   name: 'Red Stars',   short: 'Red',   base: '#e11d48', dark: '#9f1239', accent: '#fde047' },
      { id: 'green', name: 'Holly Green', short: 'Green', base: '#16a34a', dark: '#14532d', accent: '#ff2e63' },
      { id: 'cyan',  name: 'Icy Cyan',    short: 'Cyan',  base: '#06b6d4', dark: '#155e75', accent: '#ffffff' },
      { id: 'gold',  name: 'Sleigh Gold', short: 'Gold',  base: '#f59e0b', dark: '#92400e', accent: '#fffbeb' },
    ];

    const RIBBONS = [
      { id: 'gold',    name: 'Gold Bow',    short: 'Gold',    color: '#fbbf24', shade: '#b45309' },
      { id: 'crimson', name: 'Crimson Bow', short: 'Crimson', color: '#ff2e63', shade: '#9f1239' },
      { id: 'emerald', name: 'Emerald Bow', short: 'Emerald', color: '#22c55e', shade: '#15803d' },
      { id: 'silver',  name: 'Silver Bow',  short: 'Silver',  color: '#e2e8f0', shade: '#64748b' },
    ];

    function getElfRank(count) {
      if (count >= 10) return 'Head Elf of Wrapping!';
      if (count >= 6)  return 'Master Wrapper';
      if (count >= 3)  return 'Ribbon Pro';
      return 'Apprentice Wrapper';
    }

    function readBest() {
      try {
        return parseInt(window.localStorage.getItem(BEST_KEY) || '0', 10) || 0;
      } catch {
        return 0;
      }
    }

    function saveBest(val) {
      try {
        window.localStorage.setItem(BEST_KEY, String(val));
      } catch {
        // ignore storage errors
      }
    }

    const state = {
      mode: 'rush',         // 'rush' | 'chill'
      timerRunning: false,
      shiftEnded: false,
      timeLeft: 60,
      wrapped: 0,
      streak: 0,
      best: readBest(),
      order: null,
      step: 1,              // 1 = pick paper, 2 = pick ribbon, 3 = stamp & send
      chosenPaper: null,
      chosenRibbon: null,
      wrapAnim: 0,
      ribbonAnim: 0,
      slideAnim: 1,
      launchAnim: 0,        // >0 while flying into sleigh
      launchingOrder: null,
      wobbleUntil: 0,
      confetti: [],
      timerId: null,
    };

    function randomOrder(prevToyId) {
      const pool = TOYS.filter(t => t.id !== prevToyId);
      const toy = pool[Math.floor(Math.random() * pool.length)];
      const paper = PAPERS[Math.floor(Math.random() * PAPERS.length)];
      const ribbon = RIBBONS[Math.floor(Math.random() * RIBBONS.length)];
      return { toy, paper, ribbon };
    }

    state.order = randomOrder(null);

    const paperBtnsHtml = PAPERS.map(p => `
      <button type="button" class="stw-swatch-btn" data-wrap-paper="${p.id}" aria-label="${p.name} wrapping paper">
        <span class="stw-swatch-dot" style="background:${p.base};" aria-hidden="true"></span>
        <span>${p.short}</span>
      </button>
    `).join('');

    const ribbonBtnsHtml = RIBBONS.map(r => `
      <button type="button" class="stw-swatch-btn" data-wrap-ribbon="${r.id}" aria-label="${r.name} ribbon">
        <span class="stw-swatch-dot" style="background:${r.color};" aria-hidden="true"></span>
        <span>${r.short}</span>
      </button>
    `).join('');

    mount.innerHTML = `
      <div class="stg-root">
        <div class="stg-shell">
          <div class="stw-topbar">
            <div class="stg-mode-switch" role="group" aria-label="Wrapping game mode">
              <button type="button" class="stg-mode-btn is-active" data-wrap-mode="rush">60s Rush</button>
              <button type="button" class="stg-mode-btn" data-wrap-mode="chill">Chill</button>
            </div>
            <div class="stw-stats-inline">
              <span class="stw-mini-stat">Wrapped <strong style="color:var(--stg-gold);" id="stw-score">0</strong></span>
              <span class="stw-mini-stat">Streak <strong style="color:var(--stg-emerald);" id="stw-streak">0</strong></span>
              <span class="stw-mini-stat">Clock <strong style="color:var(--stg-cyan);" id="stw-timer">60s</strong></span>
              <span class="stw-mini-stat">Best <strong style="color:var(--stg-crimson);" id="stw-best">${state.best}</strong></span>
              <span class="stg-rank-pill" id="stw-rank-pill" style="padding:0.24rem 0.56rem;font-size:0.72rem;">
                <span id="stw-rank-text">Apprentice Wrapper</span>
              </span>
              <button type="button" class="stg-mode-btn" id="stw-reset-btn" style="padding:0.24rem 0.5rem;font-size:0.72rem;border:1px solid rgba(255,255,255,0.16);min-height:30px;" aria-label="Reset shift">Reset</button>
            </div>
          </div>

          <div class="stw-grid">
            <div class="stw-stage-box">
              <div class="stg-canvas-wrap">
                <canvas class="stg-canvas stg-canvas--wrap" id="stw-canvas" aria-label="North Pole Gift Wrapping Bench"></canvas>
              </div>
              <div class="stw-order-line">
                <span id="stw-order-toy">Wooden Train</span>
                <span class="stw-order-pills">
                  <span class="stw-order-tag" id="stw-req-paper">
                    <span class="stg-swatch" id="stw-req-paper-swatch"></span>
                    <span id="stw-req-paper-name"></span>
                  </span>
                  <span class="stw-order-tag" id="stw-req-ribbon">
                    <span class="stg-swatch" id="stw-req-ribbon-swatch"></span>
                    <span id="stw-req-ribbon-name"></span>
                  </span>
                  <span style="font-size:0.7rem;color:var(--stg-gold);" id="stw-step-indicator">Step 1/3</span>
                </span>
              </div>
              <div class="stg-shift-banner" id="stw-shift-banner" hidden>
                <h4 id="stw-shift-title">Shift Complete!</h4>
                <p id="stw-shift-summary"></p>
                <button type="button" class="stg-btn stg-btn--gold" id="stw-play-again-btn">
                  <span class="material-symbols-outlined" aria-hidden="true">replay</span>
                  <span>Start Another 60s Shift</span>
                </button>
              </div>
            </div>

            <div class="stw-dock">
              <div>
                <div class="stw-row-head">
                  <span>1. Wrapping Paper</span>
                  <span class="stg-step-badge" id="stw-s1-status">Pick now</span>
                </div>
                <div class="stw-choices-4" role="group" aria-label="Wrapping paper options">
                  ${paperBtnsHtml}
                </div>
              </div>

              <div>
                <div class="stw-row-head">
                  <span>2. Ribbon &amp; Bow</span>
                  <span class="stg-step-badge" id="stw-s2-status">Waiting for paper</span>
                </div>
                <div class="stw-choices-4" role="group" aria-label="Ribbon bow options">
                  ${ribbonBtnsHtml}
                </div>
              </div>

              <button type="button" class="stg-btn stg-btn--emerald stg-btn--full stw-send-btn" id="stw-send-btn" disabled>
                <span class="material-symbols-outlined" aria-hidden="true">local_shipping</span>
                <span>3. Stamp &amp; Send to Sleigh!</span>
              </button>

              <div class="stw-feedback-slim" id="stw-feedback" role="status" aria-live="polite">
                Step 1: Pick the matching wrapping paper!
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const canvas = mount.querySelector('#stw-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = mount.querySelector('#stw-score');
    const streakEl = mount.querySelector('#stw-streak');
    const timerEl = mount.querySelector('#stw-timer');
    const bestEl = mount.querySelector('#stw-best');
    const rankTextEl = mount.querySelector('#stw-rank-text');
    const feedbackEl = mount.querySelector('#stw-feedback');
    const shiftBanner = mount.querySelector('#stw-shift-banner');
    const shiftTitle = mount.querySelector('#stw-shift-title');
    const shiftSummary = mount.querySelector('#stw-shift-summary');
    const playAgainBtn = mount.querySelector('#stw-play-again-btn');
    const resetBtn = mount.querySelector('#stw-reset-btn');

    const orderToyEl = mount.querySelector('#stw-order-toy');
    const stepIndEl = mount.querySelector('#stw-step-indicator');
    const reqPaperEl = mount.querySelector('#stw-req-paper');
    const reqPaperSwatch = mount.querySelector('#stw-req-paper-swatch');
    const reqPaperName = mount.querySelector('#stw-req-paper-name');
    const reqRibbonEl = mount.querySelector('#stw-req-ribbon');
    const reqRibbonSwatch = mount.querySelector('#stw-req-ribbon-swatch');
    const reqRibbonName = mount.querySelector('#stw-req-ribbon-name');
    const s1Status = mount.querySelector('#stw-s1-status');
    const s2Status = mount.querySelector('#stw-s2-status');
    const sendBtn = mount.querySelector('#stw-send-btn');

    const paperBtns = Array.from(mount.querySelectorAll('[data-wrap-paper]'));
    const ribbonBtns = Array.from(mount.querySelectorAll('[data-wrap-ribbon]'));
    const modeBtns = Array.from(mount.querySelectorAll('[data-wrap-mode]'));

    function setupCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    window.addEventListener('santa:fullscreen', setupCanvas);

    function setFeedback(msg, tone) {
      feedbackEl.textContent = msg;
      feedbackEl.classList.remove('is-win', 'is-warn');
      if (tone === 'win') feedbackEl.classList.add('is-win');
      if (tone === 'warn') feedbackEl.classList.add('is-warn');
    }

    function spawnConfetti(x, y, count) {
      const cols = ['#fbbf24', '#ff2e63', '#00eefc', '#22c55e', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 170;
        state.confetti.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 90,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          size: 4 + Math.random() * 5,
          color: cols[i % cols.length],
          life: 1,
        });
      }
    }

    function syncUI() {
      scoreEl.textContent = String(state.wrapped);
      streakEl.textContent = String(state.streak);
      bestEl.textContent = String(state.best);
      timerEl.textContent = state.mode === 'rush' ? `${state.timeLeft}s` : 'Chill';
      rankTextEl.textContent = getElfRank(state.wrapped);

      const ord = state.order;
      orderToyEl.textContent = ord.toy.name;
      reqPaperSwatch.style.background = ord.paper.base;
      reqPaperName.textContent = ord.paper.name;
      reqRibbonSwatch.style.background = ord.ribbon.color;
      reqRibbonName.textContent = ord.ribbon.name;

      reqPaperEl.classList.toggle('is-done', state.step >= 2);
      reqRibbonEl.classList.toggle('is-done', state.step >= 3);
      stepIndEl.textContent = `Step ${state.step} of 3`;

      s1Status.textContent = state.step >= 2 ? 'Wrapped!' : 'Pick now';
      s2Status.textContent = state.step === 1 ? 'Wrap paper first' : (state.step >= 3 ? 'Bow tied!' : 'Pick now');

      paperBtns.forEach(btn => {
        const id = btn.dataset.wrapPaper;
        btn.disabled = state.shiftEnded || state.step !== 1;
        btn.classList.toggle('is-picked', state.chosenPaper && state.chosenPaper.id === id);
      });

      ribbonBtns.forEach(btn => {
        const id = btn.dataset.wrapRibbon;
        btn.disabled = state.shiftEnded || state.step !== 2;
        btn.classList.toggle('is-picked', state.chosenRibbon && state.chosenRibbon.id === id);
      });

      sendBtn.disabled = state.shiftEnded || state.step !== 3;
      modeBtns.forEach(b => b.classList.toggle('is-active', b.dataset.wrapMode === state.mode));
    }

    function startRushTimerIfNeeded() {
      if (state.mode !== 'rush' || state.timerRunning || state.shiftEnded) return;
      state.timerRunning = true;
      state.timerId = setInterval(() => {
        state.timeLeft -= 1;
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          clearInterval(state.timerId);
          state.timerId = null;
          state.timerRunning = false;
          state.shiftEnded = true;
          if (state.wrapped > state.best) {
            state.best = state.wrapped;
            saveBest(state.best);
          }
          shiftTitle.textContent = `Time's Up! Rank: ${getElfRank(state.wrapped)}`;
          shiftSummary.textContent = `You wrapped ${state.wrapped} present${state.wrapped === 1 ? '' : 's'} for Santa's sleigh! Best 60s Rush score: ${state.best}.`;
          shiftBanner.hidden = false;
          playSfx('bell');
          setFeedback('Workshop bell rang! Brilliant elf shift!', 'win');
        }
        syncUI();
      }, 1000);
    }

    function resetShift(newMode) {
      if (state.timerId) {
        clearInterval(state.timerId);
        state.timerId = null;
      }
      if (newMode) state.mode = newMode;
      state.timerRunning = false;
      state.shiftEnded = false;
      state.timeLeft = 60;
      state.wrapped = 0;
      state.streak = 0;
      state.step = 1;
      state.chosenPaper = null;
      state.chosenRibbon = null;
      state.wrapAnim = 0;
      state.ribbonAnim = 0;
      state.slideAnim = 0;
      state.launchAnim = 0;
      state.launchingOrder = null;
      state.order = randomOrder(null);
      shiftBanner.hidden = true;
      setFeedback('Step 1: Pick the matching wrapping paper on the Elf Order Card!');
      syncUI();
    }

    function flashWrong(btn, hint) {
      btn.classList.add('is-wrong');
      setTimeout(() => btn.classList.remove('is-wrong'), 420);
      state.wobbleUntil = performance.now() + 360;
      state.streak = 0;
      playSfx('crunch');
      setFeedback(hint, 'warn');
      syncUI();
    }

    paperBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.shiftEnded || state.step !== 1) return;
        startRushTimerIfNeeded();
        const id = btn.dataset.wrapPaper;
        if (id !== state.order.paper.id) {
          flashWrong(btn, `Oops! This order needs ${state.order.paper.name} paper.`);
          return;
        }
        state.chosenPaper = state.order.paper;
        state.step = 2;
        state.wrapAnim = 0.01;
        playSfx('pop');
        setFeedback(`Nice fold! Step 2: Tie the ${state.order.ribbon.name}.`, 'win');
        syncUI();
      });
    });

    ribbonBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.shiftEnded || state.step !== 2) return;
        const id = btn.dataset.wrapRibbon;
        if (id !== state.order.ribbon.id) {
          flashWrong(btn, `Almost! This gift needs the ${state.order.ribbon.name}.`);
          return;
        }
        state.chosenRibbon = state.order.ribbon;
        state.step = 3;
        state.ribbonAnim = 0.01;
        playSfx('chime');
        setFeedback('Ribbon tied! Step 3: Tap "Stamp & Send to Sleigh!"', 'win');
        syncUI();
      });
    });

    sendBtn.addEventListener('click', () => {
      if (state.shiftEnded || state.step !== 3) return;
      state.wrapped += 1;
      state.streak += 1;
      if (state.mode === 'rush' && state.wrapped > state.best) {
        state.best = state.wrapped;
        saveBest(state.best);
      }

      state.launchingOrder = {
        paper: state.chosenPaper,
        ribbon: state.chosenRibbon,
      };
      state.launchAnim = 0.01;
      spawnConfetti(310, 175, 24);
      playSfx('bell');
      playSfx('sparkle');

      // Slide in next toy
      const prevToy = state.order.toy.id;
      state.order = randomOrder(prevToy);
      state.step = 1;
      state.chosenPaper = null;
      state.chosenRibbon = null;
      state.wrapAnim = 0;
      state.ribbonAnim = 0;
      state.slideAnim = 0;

      const streakNote = state.streak >= 3 ? ` (${state.streak}x Elf Streak!)` : '';
      setFeedback(`Stamped & sent to Santa's sleigh!${streakNote} Next up: ${state.order.toy.name}.`, 'win');
      syncUI();
    });

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        resetShift(btn.dataset.wrapMode);
      });
    });

    resetBtn.addEventListener('click', () => resetShift(state.mode));
    playAgainBtn.addEventListener('click', () => resetShift('rush'));

    // ── Vector Toy Drawing on the Wrapping Bench ─────────────────────────────
    function drawToy(c, toyId, x, y) {
      c.save();
      c.translate(x, y);

      if (toyId === 'train') {
        // Wooden Steam Train
        c.fillStyle = '#e11d48';
        drawRoundedRect(c, -52, -16, 62, 34, 6);
        c.fill();
        c.fillStyle = '#2563eb';
        drawRoundedRect(c, 4, -36, 42, 54, 6);
        c.fill();
        // Chimney
        c.fillStyle = '#fbbf24';
        c.fillRect(-40, -34, 14, 20);
        // Window
        c.fillStyle = '#bae6fd';
        c.fillRect(14, -26, 22, 18);
        // Roof
        c.fillStyle = '#fbbf24';
        drawRoundedRect(c, 0, -42, 50, 9, 4);
        c.fill();
        // Wheels
        [-32, -6, 26].forEach(wx => {
          c.fillStyle = '#1e293b';
          c.beginPath();
          c.arc(wx, 24, 13, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#fbbf24';
          c.beginPath();
          c.arc(wx, 24, 5, 0, Math.PI * 2);
          c.fill();
        });
      } else if (toyId === 'teddy') {
        // Cute Shaded Teddy Bear
        c.fillStyle = '#a16207';
        // Ears
        c.beginPath();
        c.arc(-24, -44, 13, 0, Math.PI * 2);
        c.arc(24, -44, 13, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fde68a';
        c.beginPath();
        c.arc(-24, -44, 6, 0, Math.PI * 2);
        c.arc(24, -44, 6, 0, Math.PI * 2);
        c.fill();
        // Body + limbs
        c.fillStyle = '#b45309';
        c.beginPath();
        c.ellipse(0, 14, 34, 30, 0, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.arc(-32, 6, 12, 0, Math.PI * 2);
        c.arc(32, 6, 12, 0, Math.PI * 2);
        c.arc(-18, 36, 12, 0, Math.PI * 2);
        c.arc(18, 36, 12, 0, Math.PI * 2);
        c.fill();
        // Head
        c.beginPath();
        c.arc(0, -24, 26, 0, Math.PI * 2);
        c.fill();
        // Belly + snout
        c.fillStyle = '#fde68a';
        c.beginPath();
        c.ellipse(0, 16, 18, 16, 0, 0, Math.PI * 2);
        c.ellipse(0, -17, 11, 8, 0, 0, Math.PI * 2);
        c.fill();
        // Face
        c.fillStyle = '#18181b';
        c.beginPath();
        c.arc(-9, -29, 3.2, 0, Math.PI * 2);
        c.arc(9, -29, 3.2, 0, Math.PI * 2);
        c.arc(0, -20, 4, 0, Math.PI * 2);
        c.fill();
        // Red festive bowtie
        c.fillStyle = '#ff2e63';
        c.beginPath();
        c.moveTo(0, 0); c.lineTo(-14, -7); c.lineTo(-14, 7); c.closePath();
        c.moveTo(0, 0); c.lineTo(14, -7); c.lineTo(14, 7); c.closePath();
        c.fill();
      } else if (toyId === 'scooter') {
        // Red Scooter
        c.strokeStyle = '#ff2e63';
        c.lineWidth = 8;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-42, 24);
        c.lineTo(32, 24);
        c.lineTo(20, -40);
        c.stroke();
        // Handlebars
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(8, -42);
        c.lineTo(32, -38);
        c.stroke();
        // Wheels
        [-42, 36].forEach(wx => {
          c.fillStyle = '#0f172a';
          c.beginPath();
          c.arc(wx, 28, 15, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = '#00eefc';
          c.lineWidth = 3;
          c.stroke();
        });
      } else if (toyId === 'storybook') {
        // Magic Storybook
        c.fillStyle = '#6d28d9';
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 3;
        drawRoundedRect(c, -40, -44, 80, 88, 8);
        c.fill();
        c.stroke();
        c.fillStyle = '#4c1d95';
        c.fillRect(-40, -44, 15, 88);
        c.fillStyle = '#fbbf24';
        drawStar(c, 6, -4, 5, 22, 10);
        c.fill();
        c.fillStyle = '#fef08a';
        drawStar(c, 26, -26, 4, 7, 3);
        c.fill();
      } else if (toyId === 'rocket') {
        // Lego Space Rocket
        c.fillStyle = '#ff2e63';
        c.beginPath();
        c.moveTo(-22, 18); c.lineTo(-42, 40); c.lineTo(-16, 36); c.closePath();
        c.moveTo(22, 18); c.lineTo(42, 40); c.lineTo(16, 36); c.closePath();
        c.fill();
        // Body
        c.fillStyle = '#f8fafc';
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, -54);
        c.quadraticCurveTo(28, -22, 24, 34);
        c.lineTo(-24, 34);
        c.quadraticCurveTo(-28, -22, 0, -54);
        c.fill();
        c.stroke();
        // Nose cone
        c.fillStyle = '#ff2e63';
        c.beginPath();
        c.moveTo(0, -54);
        c.quadraticCurveTo(16, -34, 18, -22);
        c.lineTo(-18, -22);
        c.quadraticCurveTo(-16, -34, 0, -54);
        c.fill();
        // Porthole
        c.fillStyle = '#00eefc';
        c.strokeStyle = '#1e293b';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(0, 2, 12, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      } else {
        // Cosy Dollhouse
        c.fillStyle = '#f472b6';
        c.strokeStyle = '#9d174d';
        c.lineWidth = 2;
        c.fillRect(-44, -14, 88, 56);
        c.strokeRect(-44, -14, 88, 56);
        // Roof
        c.fillStyle = '#7c3aed';
        c.beginPath();
        c.moveTo(-52, -12);
        c.lineTo(0, -52);
        c.lineTo(52, -12);
        c.closePath();
        c.fill();
        // Door & glowing windows
        c.fillStyle = '#fbbf24';
        drawRoundedRect(c, -11, 12, 22, 30, 8);
        c.fill();
        c.fillStyle = '#fef08a';
        c.fillRect(-34, -2, 16, 16);
        c.fillRect(18, -2, 16, 16);
      }

      c.restore();
    }

    function drawWrappedGift(c, x, y, boxW, boxH, paper, ribbon, wrapProg, ribbonProg, stamped) {
      c.save();
      c.translate(x, y);

      const h = boxH * wrapProg;
      const topY = boxH / 2 - h;

      // Gift box paper body
      c.save();
      drawRoundedRect(c, -boxW / 2, topY, boxW, h, 10);
      c.clip();
      const grad = c.createLinearGradient(-boxW / 2, topY, boxW / 2, boxH / 2);
      grad.addColorStop(0, paper.base);
      grad.addColorStop(1, paper.dark);
      c.fillStyle = grad;
      c.fillRect(-boxW / 2, topY, boxW, h);

      // Pattern
      c.fillStyle = paper.accent;
      c.globalAlpha = 0.52;
      for (let gx = -boxW / 2 + 16; gx < boxW / 2; gx += 28) {
        for (let gy = -boxH / 2 + 16; gy < boxH / 2; gy += 28) {
          if (paper.id === 'red') {
            drawStar(c, gx, gy, 5, 6, 2.8);
            c.fill();
          } else if (paper.id === 'cyan') {
            drawStar(c, gx, gy, 6, 5.5, 2);
            c.fill();
          } else if (paper.id === 'green') {
            c.beginPath();
            c.arc(gx, gy, 4, 0, Math.PI * 2);
            c.fill();
          } else {
            c.beginPath();
            c.moveTo(gx, gy - 6); c.lineTo(gx + 6, gy); c.lineTo(gx, gy + 6); c.lineTo(gx - 6, gy);
            c.closePath();
            c.fill();
          }
        }
      }
      c.restore();

      c.strokeStyle = 'rgba(255,255,255,0.28)';
      c.lineWidth = 2;
      drawRoundedRect(c, -boxW / 2, topY, boxW, h, 10);
      c.stroke();

      // Ribbon & Bow
      if (ribbon && ribbonProg > 0) {
        const rp = Math.min(1, ribbonProg);
        c.fillStyle = ribbon.color;
        c.strokeStyle = ribbon.shade;
        c.lineWidth = 1.6;
        // Vertical band
        const vh = boxH * rp;
        c.fillRect(-10, -boxH / 2, 20, vh);
        // Horizontal band
        const hw = boxW * rp;
        c.fillRect(-hw / 2, -10, hw, 20);

        // Bouncy Bow on top
        const bowScale = Math.min(1, rp * 1.15);
        c.save();
        c.translate(0, -boxH / 2 - 2);
        c.scale(bowScale, bowScale);
        c.fillStyle = ribbon.color;
        c.strokeStyle = ribbon.shade;
        c.lineWidth = 2.2;
        // Left loop
        c.beginPath();
        c.ellipse(-20, -10, 22, 12, -0.35, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        // Right loop
        c.beginPath();
        c.ellipse(20, -10, 22, 12, 0.35, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        // Centre knot
        c.beginPath();
        c.arc(0, -4, 9, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.restore();
      }

      // Official North Pole Stamp
      if (stamped) {
        c.save();
        c.translate(28, 22);
        c.rotate(-0.18);
        c.fillStyle = '#fffbeb';
        c.strokeStyle = '#dc2626';
        c.lineWidth = 2.2;
        drawRoundedRect(c, -26, -15, 52, 30, 5);
        c.fill();
        c.stroke();
        c.fillStyle = '#dc2626';
        c.font = '700 8px "Space Grotesk", sans-serif';
        c.textAlign = 'center';
        c.fillText('NORTH POLE', 0, -2);
        c.fillText('OFFICIAL', 0, 9);
        c.restore();
      }

      c.restore();
    }

    // ── Wrap Bench Animation Loop ────────────────────────────────────────────
    let lastTs = performance.now();
    function renderWrapLoop(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now / 1000;

      if (state.slideAnim < 1) {
        state.slideAnim = Math.min(1, state.slideAnim + dt * (prefersReducedMotion() ? 10 : 3.4));
      }
      if (state.wrapAnim > 0 && state.wrapAnim < 1) {
        state.wrapAnim = Math.min(1, state.wrapAnim + dt * (prefersReducedMotion() ? 10 : 4.2));
      }
      if (state.ribbonAnim > 0 && state.ribbonAnim < 1) {
        state.ribbonAnim = Math.min(1, state.ribbonAnim + dt * (prefersReducedMotion() ? 10 : 4.4));
      }
      if (state.launchAnim > 0) {
        state.launchAnim += dt * (prefersReducedMotion() ? 6 : 2.1);
        if (state.launchAnim >= 1) {
          state.launchAnim = 0;
          state.launchingOrder = null;
        }
      }

      // Background Workshop Wall
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#13162b');
      bg.addColorStop(0.68, '#1e1c36');
      bg.addColorStop(1, '#261a24');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Snowy arched workshop window
      ctx.save();
      drawRoundedRect(ctx, 44, 28, 148, 128, 18);
      ctx.fillStyle = '#07142b';
      ctx.fill();
      ctx.strokeStyle = '#6b3f23';
      ctx.lineWidth = 6;
      ctx.stroke();
      // Twinkling stars inside window
      [[78, 58], [116, 48], [156, 68], [96, 92], [142, 102]].forEach(([sx, sy], i) => {
        ctx.fillStyle = `rgba(254, 249, 195, ${(0.5 + 0.5 * Math.sin(t * 2.5 + i)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      // Window muntins
      ctx.beginPath();
      ctx.moveTo(118, 28); ctx.lineTo(118, 156);
      ctx.moveTo(44, 92); ctx.lineTo(192, 92);
      ctx.stroke();
      ctx.restore();

      // Sleigh Chute on the right
      ctx.save();
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, 476, 178, 108, 72, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.font = '700 12px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TO SANTA’S', 530, 208);
      ctx.fillText('SLEIGH →', 530, 226);
      ctx.restore();

      // Fairy lights across top
      const bulbs = ['#ff2e63', '#fbbf24', '#00eefc', '#22c55e'];
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 52);
      ctx.quadraticCurveTo(W / 2, 74, W, 52);
      ctx.stroke();
      for (let i = 1; i <= 9; i++) {
        const u = i / 10;
        const bx = u * W;
        const by = (1 - u) * (1 - u) * 52 + 2 * (1 - u) * u * 74 + u * u * 52;
        ctx.fillStyle = bulbs[i % bulbs.length];
        ctx.beginPath();
        ctx.arc(bx, by + 5, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Baked-in Elf Order Banner across top of canvas
      ctx.save();
      ctx.fillStyle = 'rgba(9, 12, 24, 0.86)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 1.8;
      drawRoundedRect(ctx, 14, 10, W - 28, 34, 10);
      ctx.fill();
      ctx.stroke();

      const ord = state.order;
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 13px "Space Grotesk", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`ORDER: ${ord.toy.name}`, 26, 27);

      // Paper swatch + label on banner
      ctx.fillStyle = ord.paper.base;
      ctx.beginPath();
      ctx.arc(270, 27, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = state.step >= 2 ? '#86efac' : '#f8f5fd';
      ctx.font = '700 12px "Manrope", sans-serif';
      ctx.fillText(`${state.step >= 2 ? '✓ ' : ''}${ord.paper.name}`, 283, 27);

      // Ribbon swatch + label on banner
      ctx.fillStyle = ord.ribbon.color;
      ctx.beginPath();
      ctx.arc(432, 27, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = state.step >= 3 ? '#86efac' : '#f8f5fd';
      ctx.fillText(`${state.step >= 3 ? '✓ ' : ''}${ord.ribbon.name}`, 445, 27);
      ctx.restore();

      // Wooden Wrapping Workbench
      const benchGrad = ctx.createLinearGradient(0, 246, 0, H);
      benchGrad.addColorStop(0, '#7c4a2d');
      benchGrad.addColorStop(0.22, '#5c341d');
      benchGrad.addColorStop(1, '#3b1f11');
      ctx.fillStyle = benchGrad;
      ctx.fillRect(0, 248, W, H - 248);
      ctx.fillStyle = '#9a613d';
      ctx.fillRect(0, 246, W, 8);

      // Current Toy & Gift Box on Bench
      const easeOut = 1 - Math.pow(1 - state.slideAnim, 3);
      const wobble = now < state.wobbleUntil ? Math.sin(now * 0.055) * 9 : 0;
      const itemX = 278 - (1 - easeOut) * 210 + wobble;
      const itemY = 194;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(itemX, 260, 74, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw unwrapped toy (fades out once wrapped)
      if (state.wrapAnim < 0.95) {
        drawToy(ctx, state.order.toy.id, itemX, itemY);
      }

      // Draw folding wrapping paper & ribbon
      if (state.chosenPaper && state.wrapAnim > 0) {
        drawWrappedGift(
          ctx,
          itemX,
          itemY + 4,
          132,
          112,
          state.chosenPaper,
          state.chosenRibbon,
          state.wrapAnim,
          state.ribbonAnim,
          state.step === 3
        );
      }

      // Draw launching gift flying into Santa's Sleigh!
      if (state.launchingOrder && state.launchAnim > 0) {
        const p = state.launchAnim;
        const lx = 278 + p * 260;
        const ly = 194 - Math.sin(p * Math.PI) * 115;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(p * 0.85);
        ctx.scale(1 - p * 0.38, 1 - p * 0.38);
        drawWrappedGift(ctx, 0, 0, 128, 108, state.launchingOrder.paper, state.launchingOrder.ribbon, 1, 1, true);
        ctx.restore();
      }

      // Confetti burst particles
      for (let i = state.confetti.length - 1; i >= 0; i--) {
        const p = state.confetti[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.rot += p.vrot * dt;
        p.life -= dt * 1.1;
        if (p.life <= 0) {
          state.confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }

      requestAnimationFrame(renderWrapLoop);
    }

    syncUI();
    requestAnimationFrame(renderWrapLoop);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // GAME 2: PIN THE TAIL ON THE REINDEER — CLOSE YOUR EYES! (#st-tail-game)
  // ═══════════════════════════════════════════════════════════════════════════
  function initTailGame() {
    const mount = document.getElementById('st-tail-game');
    if (!mount || mount.dataset.stgMounted === '1') return;
    mount.dataset.stgMounted = '1';

    const W = 640;
    const H = 400;
    // Exact rump target coordinates where Rudolph's fluffy tail belongs
    const TARGET = { x: 186, y: 224 };
    const PIN_COLORS = ['#ff2e63', '#fbbf24', '#00eefc', '#22c55e', '#a855f7', '#fb923c'];

    const state = {
      mode: 'blindfold',    // 'blindfold' | 'party'
      phase: 'ready',       // 'ready' | 'countdown' | 'curtain' | 'revealed'
      countdownVal: 2,
      countdownTimer: null,
      curtainProgress: 0,   // 0 = lifted, 1 = fully covering reindeer
      pins: [],             // { player, x, y, accuracy, message, color, dist }
      latestPin: null,
      confetti: [],
      turnCounter: 1,
    };

    const stars = Array.from({ length: 42 }, () => ({
      x: Math.random() * W,
      y: Math.random() * 195,
      r: 0.9 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    }));

    const flakes = Array.from({ length: 44 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.4 + Math.random() * 2.4,
      vy: 20 + Math.random() * 34,
      phase: Math.random() * Math.PI * 2,
    }));

    mount.innerHTML = `
      <div class="stg-root">
        <div class="stg-shell stg-shell--tail">
          <div class="stg-topbar">
            <div class="stg-mode-switch" role="group" aria-label="Pin the Tail game mode">
              <button type="button" class="stg-mode-btn is-active" data-tail-mode="blindfold">Blindfold Curtain (No Peeking!)</button>
              <button type="button" class="stg-mode-btn" data-tail-mode="party">Party Mode (Eyes Closed Together!)</button>
            </div>
            <div class="stg-rank-pill" id="stt-status-pill">
              <span class="material-symbols-outlined" style="font-size:1rem;" aria-hidden="true">visibility_off</span>
              <span id="stt-mode-hint">Solo Blindfold Ready</span>
            </div>
          </div>

          <div class="stg-grid">
            <div class="stg-col">
              <div class="stg-canvas-wrap">
                <canvas class="stg-canvas stg-canvas--tail" id="stt-canvas" aria-label="Pin the Tail on Rudolph Game Canvas"></canvas>
              </div>

              <div class="stg-tail-controls">
                <div class="stg-player-field">
                  <label for="stt-player-name">Player:</label>
                  <input id="stt-player-name" class="stg-player-input" type="text" maxlength="20" value="Player 1" autocomplete="off">
                </div>
                <button type="button" class="stg-btn stg-btn--primary" id="stt-start-btn">
                  <span class="material-symbols-outlined" aria-hidden="true">visibility_off</span>
                  <span id="stt-start-label">Close Your Eyes &amp; Start!</span>
                </button>
                <button type="button" class="stg-btn stg-btn--ghost" id="stt-clear-btn">
                  <span class="material-symbols-outlined" aria-hidden="true">restart_alt</span>
                  <span>Clear Board</span>
                </button>
              </div>
            </div>

            <div class="stg-col">
              <div class="stg-panel">
                <h4 class="stg-panel-title">Latest Pin Result</h4>
                <div class="stg-result-card" id="stt-result-card" role="status" aria-live="polite">
                  <div class="stg-result-score" id="stt-result-score">Ready to Pin!</div>
                  <p class="stg-result-msg" id="stt-result-msg">
                    Memorise the golden target on Rudolph’s rump, click <strong>Close Your Eyes &amp; Start!</strong>, and tap where the fluffy tail goes!
                  </p>
                </div>
              </div>

              <div class="stg-panel">
                <h4 class="stg-panel-title">
                  <span>Family Leaderboard</span>
                  <span style="font-size:0.7rem;color:var(--stg-gold);text-transform:none;letter-spacing:0;">Closest Pin Wins!</span>
                </h4>
                <ul class="stg-board-list" id="stt-leaderboard">
                  <li class="stg-empty-board">No tails pinned yet — take the first turn!</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const canvas = mount.querySelector('#stt-canvas');
    const ctx = canvas.getContext('2d');
    const playerInput = mount.querySelector('#stt-player-name');
    const startBtn = mount.querySelector('#stt-start-btn');
    const startLabel = mount.querySelector('#stt-start-label');
    const clearBtn = mount.querySelector('#stt-clear-btn');
    const modeHintEl = mount.querySelector('#stt-mode-hint');
    const resultScoreEl = mount.querySelector('#stt-result-score');
    const resultMsgEl = mount.querySelector('#stt-result-msg');
    const leaderboardEl = mount.querySelector('#stt-leaderboard');
    const modeBtns = Array.from(mount.querySelectorAll('[data-tail-mode]'));

    function setupCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    window.addEventListener('santa:fullscreen', setupCanvas);

    function spawnTailConfetti(x, y, count) {
      const cols = ['#fbbf24', '#ff2e63', '#00eefc', '#22c55e', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 175;
        state.confetti.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 95,
          size: 4 + Math.random() * 4.5,
          color: cols[i % cols.length],
          life: 1,
        });
      }
    }

    function evaluatePin(px, py) {
      const dist = Math.hypot(px - TARGET.x, py - TARGET.y);
      const maxDist = 310;
      const accuracy = Math.max(0, Math.min(100, Math.round(100 * (1 - dist / maxDist))));

      // Funny zone detection against Rudolph's landmarks
      const distNose = Math.hypot(px - 472, py - 156);
      const distAntlers = Math.hypot(px - 412, py - 84);
      const distHead = Math.hypot(px - 426, py - 152);
      const onBack = px >= 205 && px <= 375 && py >= 182 && py <= 275;
      const onLegs = px >= 205 && px <= 385 && py > 275 && py <= 355;

      let message;
      if (accuracy >= 92) {
        message = "BULLSEYE! Rudolph's Tail Champion! That fluffy tail could not be any more spot-on!";
      } else if (accuracy >= 78) {
        message = "So close! You nearly nailed the exact spot — Rudolph’s tail is wagging with joy!";
      } else if (distNose <= 44) {
        message = "Haha! You pinned the tail right on Rudolph's glowing red nose!";
      } else if (distAntlers <= 60) {
        message = "Whoa! You hung the tail on Rudolph's antlers like a Christmas bauble!";
      } else if (distHead <= 56) {
        message = "Giggle alert! You pinned the fluffy tail right onto Rudolph's head!";
      } else if (onBack) {
        message = "Warm! You tickled Rudolph's back — aim just a tiny bit further left next time!";
      } else if (onLegs) {
        message = "Haha! Rudolph's hooves just got a brand-new fluffy pom-pom!";
      } else if (py > 325) {
        message = "Brrr! You pinned the tail straight into a North Pole snowbank!";
      } else if (py < 130) {
        message = "Way up high! That tail is floating in the starry North Pole sky!";
      } else {
        message = "Brilliant try! Rudolph is cheering you on for the next turn!";
      }

      return { accuracy, dist: Math.round(dist), message };
    }

    function renderLeaderboard() {
      if (!state.pins.length) {
        leaderboardEl.innerHTML = '<li class="stg-empty-board">No tails pinned yet — take the first turn!</li>';
        return;
      }
      const sorted = [...state.pins].sort((a, b) => b.accuracy - a.accuracy);
      leaderboardEl.innerHTML = '';
      sorted.forEach((pin, idx) => {
        const li = document.createElement('li');
        li.className = `stg-board-item ${idx === 0 ? 'is-leader' : ''}`;

        const left = document.createElement('div');
        left.className = 'stg-board-left';

        const dot = document.createElement('span');
        dot.className = 'stg-swatch';
        dot.style.background = pin.color;

        const name = document.createElement('span');
        name.className = 'stg-board-name';
        name.textContent = `${idx === 0 ? '★ ' : ''}${pin.player}`;

        left.appendChild(dot);
        left.appendChild(name);

        const pct = document.createElement('span');
        pct.className = 'stg-board-pct';
        pct.textContent = `${pin.accuracy}%`;

        li.appendChild(left);
        li.appendChild(pct);
        leaderboardEl.appendChild(li);
      });
    }

    function syncTailUI() {
      modeBtns.forEach(b => b.classList.toggle('is-active', b.dataset.tailMode === state.mode));

      if (state.mode === 'party') {
        modeHintEl.textContent = 'Party Mode — Close Eyes & Tap!';
        startLabel.textContent = 'Ready for Next Player!';
        startBtn.disabled = false;
      } else {
        if (state.phase === 'countdown') {
          modeHintEl.textContent = `Memorise the spot... ${state.countdownVal}`;
          startLabel.textContent = 'Get Ready...';
          startBtn.disabled = true;
        } else if (state.phase === 'curtain') {
          modeHintEl.textContent = 'Blindfold Active — Tap Canvas!';
          startLabel.textContent = 'Tap Canvas to Pin!';
          startBtn.disabled = true;
        } else {
          modeHintEl.textContent = state.pins.length ? 'Take Another Turn!' : 'Solo Blindfold Ready';
          startLabel.textContent = state.pins.length ? 'Close Your Eyes & Pin Again!' : 'Close Your Eyes & Start!';
          startBtn.disabled = false;
        }
      }
    }

    function startBlindfoldRound() {
      if (state.countdownTimer) {
        clearInterval(state.countdownTimer);
        state.countdownTimer = null;
      }
      if (state.mode === 'party') {
        state.phase = 'ready';
        state.curtainProgress = 0;
        resultScoreEl.textContent = `${(playerInput.value.trim() || 'Player 1')}'s Turn!`;
        resultMsgEl.textContent = 'Close your eyes tight — everyone else watch and laugh — then tap Rudolph!';
        syncTailUI();
        return;
      }

      state.phase = 'countdown';
      state.countdownVal = 2;
      state.curtainProgress = 0;
      playSfx('pop');
      resultScoreEl.textContent = 'Memorise the Spot!';
      resultMsgEl.textContent = 'Look closely at the golden circle on Rudolph’s rump... curtain drops in 2 seconds!';
      syncTailUI();

      state.countdownTimer = setInterval(() => {
        state.countdownVal -= 1;
        if (state.countdownVal <= 0) {
          clearInterval(state.countdownTimer);
          state.countdownTimer = null;
          state.phase = 'curtain';
          playSfx('chime');
          resultScoreEl.textContent = 'CLOSE YOUR EYES!';
          resultMsgEl.textContent = 'No peeking! Tap anywhere on the starry curtain to pin Rudolph’s fluffy tail!';
          syncTailUI();
        } else {
          playSfx('pop');
          syncTailUI();
        }
      }, 850);
    }

    function placePinAt(px, py) {
      const playerName = playerInput.value.trim() || `Player ${state.turnCounter}`;
      const color = PIN_COLORS[state.pins.length % PIN_COLORS.length];
      const evalRes = evaluatePin(px, py);

      const pin = {
        player: playerName,
        x: px,
        y: py,
        accuracy: evalRes.accuracy,
        dist: evalRes.dist,
        message: evalRes.message,
        color,
      };

      state.pins.push(pin);
      if (state.pins.length > 12) state.pins.shift();
      state.latestPin = pin;
      state.phase = 'revealed';

      resultScoreEl.textContent = `${pin.player}: ${pin.accuracy}% Accuracy!`;
      resultMsgEl.textContent = pin.message;

      if (pin.accuracy >= 78) {
        spawnTailConfetti(px, py, pin.accuracy >= 92 ? 34 : 18);
        playSfx('bell');
        playSfx('sparkle');
      } else {
        spawnTailConfetti(px, py, 8);
        playSfx('pop');
      }

      // Auto-advance default Player N label if user left default naming
      if (/^Player \d+$/i.test(playerName)) {
        state.turnCounter += 1;
        playerInput.value = `Player ${state.turnCounter}`;
      }

      renderLeaderboard();
      syncTailUI();
    }

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const py = ((e.clientY - rect.top) / rect.height) * H;

      if (state.mode === 'party') {
        placePinAt(px, py);
        return;
      }

      // Blindfold mode
      if (state.phase === 'curtain') {
        placePinAt(px, py);
      } else if (state.phase === 'ready' || state.phase === 'revealed') {
        startBlindfoldRound();
      }
    });

    startBtn.addEventListener('click', startBlindfoldRound);

    clearBtn.addEventListener('click', () => {
      if (state.countdownTimer) {
        clearInterval(state.countdownTimer);
        state.countdownTimer = null;
      }
      state.pins = [];
      state.latestPin = null;
      state.phase = 'ready';
      state.curtainProgress = 0;
      state.turnCounter = 1;
      playerInput.value = 'Player 1';
      resultScoreEl.textContent = 'Board Cleared!';
      resultMsgEl.textContent = state.mode === 'blindfold'
        ? 'Memorise the golden target, click Close Your Eyes & Start!, and tap to pin Rudolph’s tail!'
        : 'Close your eyes tight and tap anywhere on Rudolph to pin the fluffy tail!';
      renderLeaderboard();
      syncTailUI();
    });

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.countdownTimer) {
          clearInterval(state.countdownTimer);
          state.countdownTimer = null;
        }
        state.mode = btn.dataset.tailMode;
        state.phase = 'ready';
        state.curtainProgress = 0;
        if (state.mode === 'party') {
          resultScoreEl.textContent = 'Party Mode Ready!';
          resultMsgEl.textContent = 'Keep Rudolph on screen so everyone can watch — player shuts their eyes and taps the screen!';
        } else {
          resultScoreEl.textContent = 'Blindfold Curtain Ready!';
          resultMsgEl.textContent = 'Press Close Your Eyes & Start! to drop the starry blindfold curtain so nobody can peek!';
        }
        syncTailUI();
      });
    });

    // ── Hand-Drawn Vector Reindeer (Rudolph) & Snowy Paddock ─────────────────
    function drawReindeerPaddock(c, t) {
      // Sky
      const sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#070c22');
      sky.addColorStop(0.62, '#13244c');
      sky.addColorStop(1, '#1d3663');
      c.fillStyle = sky;
      c.fillRect(0, 0, W, H);

      // Stars
      stars.forEach(s => {
        const a = 0.45 + 0.55 * Math.sin(t * 2.2 + s.phase);
        c.fillStyle = `rgba(255, 252, 235, ${a.toFixed(2)})`;
        c.beginPath();
        c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        c.fill();
      });

      // Snowy ground
      const snow = c.createLinearGradient(0, 290, 0, H);
      snow.addColorStop(0, '#eef6ff');
      snow.addColorStop(1, '#bdd6f2');
      c.fillStyle = snow;
      c.beginPath();
      c.moveTo(0, 310);
      c.quadraticCurveTo(220, 286, 440, 308);
      c.quadraticCurveTo(560, 318, W, 298);
      c.lineTo(W, H);
      c.lineTo(0, H);
      c.closePath();
      c.fill();

      // Paddock fence behind reindeer
      c.strokeStyle = '#6b4226';
      c.fillStyle = '#5c361d';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(20, 274); c.lineTo(620, 274);
      c.moveTo(20, 296); c.lineTo(620, 296);
      c.stroke();
      for (let fx = 44; fx <= 600; fx += 92) {
        c.fillRect(fx - 5, 250, 10, 62);
        // Snow cap on fence post
        c.fillStyle = '#f8fbff';
        c.beginPath();
        c.ellipse(fx, 250, 7, 4, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#5c361d';
      }
    }

    function drawRudolph(c, t) {
      c.save();

      // Ground shadow
      c.fillStyle = 'rgba(18, 42, 74, 0.24)';
      c.beginPath();
      c.ellipse(305, 344, 128, 16, 0, 0, Math.PI * 2);
      c.fill();

      // Back legs (darker brown)
      c.strokeStyle = '#6b3a1e';
      c.lineWidth = 17;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(242, 268); c.lineTo(234, 336);
      c.moveTo(348, 268); c.lineTo(356, 336);
      c.stroke();

      // Front legs (rich chestnut)
      c.strokeStyle = '#8b4c26';
      c.lineWidth = 18;
      c.beginPath();
      c.moveTo(222, 264); c.lineTo(212, 340);
      c.moveTo(366, 264); c.lineTo(378, 340);
      c.stroke();

      // Hooves
      c.fillStyle = '#1e1b24';
      [212, 234, 356, 378].forEach(hx => {
        drawRoundedRect(c, hx - 10, 332, 20, 13, 5);
        c.fill();
      });

      // Plump Reindeer Body (tail deliberately missing so players pin it!)
      const bodyGrad = c.createRadialGradient(296, 214, 18, 294, 238, 124);
      bodyGrad.addColorStop(0, '#b56737');
      bodyGrad.addColorStop(0.65, '#8c4a23');
      bodyGrad.addColorStop(1, '#683316');
      c.fillStyle = bodyGrad;
      c.strokeStyle = '#4e240e';
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(294, 236, 106, 52, -0.03, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Cream belly patch
      c.fillStyle = '#f3d7b6';
      c.beginPath();
      c.ellipse(296, 266, 66, 20, 0, 0, Math.PI * 2);
      c.fill();

      // Neck
      c.fillStyle = '#9a5328';
      c.beginPath();
      c.moveTo(354, 224);
      c.quadraticCurveTo(374, 174, 396, 152);
      c.lineTo(426, 170);
      c.quadraticCurveTo(408, 214, 392, 248);
      c.closePath();
      c.fill();

      // Festive Red Collar + Golden Jingle Bell
      c.strokeStyle = '#e11d48';
      c.lineWidth = 13;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(362, 198);
      c.quadraticCurveTo(392, 214, 412, 206);
      c.stroke();
      // Bell
      c.fillStyle = '#fbbf24';
      c.strokeStyle = '#92400e';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(406, 220, 11, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Branched Antlers
      c.strokeStyle = '#4a2a14';
      c.lineWidth = 7;
      c.lineCap = 'round';
      // Back antler
      c.beginPath();
      c.moveTo(400, 126); c.quadraticCurveTo(392, 86, 372, 68);
      c.moveTo(388, 96); c.lineTo(368, 92);
      c.moveTo(392, 86); c.lineTo(404, 68);
      c.stroke();
      // Front antler
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(416, 124); c.quadraticCurveTo(426, 82, 452, 62);
      c.moveTo(426, 94); c.lineTo(414, 72);
      c.moveTo(436, 80); c.lineTo(458, 86);
      c.stroke();

      // Expressive Ear
      c.fillStyle = '#8c4a23';
      c.strokeStyle = '#4e240e';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(384, 134, 18, 9, -0.45, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#f3d7b6';
      c.beginPath();
      c.ellipse(384, 134, 10, 4.5, -0.45, 0, Math.PI * 2);
      c.fill();

      // Reindeer Head & Snout
      const headGrad = c.createRadialGradient(418, 140, 8, 424, 152, 54);
      headGrad.addColorStop(0, '#ba6d3c');
      headGrad.addColorStop(1, '#82431e');
      c.fillStyle = headGrad;
      c.strokeStyle = '#4e240e';
      c.lineWidth = 2.4;
      c.beginPath();
      c.ellipse(424, 152, 44, 30, 0.14, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Happy Eye
      c.fillStyle = '#111827';
      c.beginPath();
      c.arc(426, 144, 6.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(424, 142, 2.3, 0, Math.PI * 2);
      c.fill();

      // Cheerful Smile
      c.strokeStyle = '#451a03';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(444, 162, 11, 0.25, Math.PI * 0.78);
      c.stroke();

      // Glowing Bright Red Rudolph Nose!
      const glowPulse = 0.84 + 0.16 * Math.sin(t * 5);
      const noseGlow = c.createRadialGradient(470, 156, 3, 470, 156, 34 * glowPulse);
      noseGlow.addColorStop(0, 'rgba(255, 46, 99, 0.85)');
      noseGlow.addColorStop(0.5, 'rgba(255, 46, 99, 0.28)');
      noseGlow.addColorStop(1, 'rgba(255, 46, 99, 0)');
      c.fillStyle = noseGlow;
      c.beginPath();
      c.arc(470, 156, 34 * glowPulse, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#ff1f5a';
      c.beginPath();
      c.arc(470, 156, 12, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(466, 152, 3.2, 0, Math.PI * 2);
      c.fill();

      // Subtle Golden Target Circle on Rump (where the tail goes!)
      const pulse = 1 + 0.08 * Math.sin(t * 4);
      c.save();
      c.strokeStyle = '#fbbf24';
      c.lineWidth = 2.4;
      c.setLineDash([5, 4]);
      c.beginPath();
      c.arc(TARGET.x, TARGET.y, 18 * pulse, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = 'rgba(251, 191, 36, 0.22)';
      c.beginPath();
      c.arc(TARGET.x, TARGET.y, 12, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath();
      c.arc(TARGET.x, TARGET.y, 3.5, 0, Math.PI * 2);
      c.fill();

      // Small arrow label pointing to target when waiting to start
      if (state.phase === 'ready' || state.phase === 'countdown') {
        c.fillStyle = 'rgba(10, 14, 30, 0.82)';
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 1.6;
        drawRoundedRect(c, 58, 174, 114, 28, 9);
        c.fill();
        c.stroke();
        c.fillStyle = '#fef08a';
        c.font = '700 11px "Space Grotesk", sans-serif';
        c.textAlign = 'center';
        c.fillText('TAIL GOES HERE →', 115, 192);
      }
      c.restore();

      c.restore();
    }

    function drawFluffyTailPin(c, pin, isLatest) {
      c.save();
      c.translate(pin.x, pin.y);

      // Fluffy sculpted reindeer tail (chestnut top + snow-white tuft)
      c.fillStyle = '#7c3f1d';
      c.strokeStyle = '#3f1d0b';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(4, -6);
      c.quadraticCurveTo(-24, -18, -32, -2);
      c.quadraticCurveTo(-24, 16, 4, 8);
      c.closePath();
      c.fill();
      c.stroke();

      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(-20, 4, 11, 7, -0.2, 0, Math.PI * 2);
      c.fill();

      // Colour-coded shiny thumbtack pinhead
      c.fillStyle = pin.color;
      c.strokeStyle = '#ffffff';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, isLatest ? 7.5 : 6, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Player label pill
      c.font = '700 11px "Space Grotesk", sans-serif';
      const txt = `${pin.player} (${pin.accuracy}%)`;
      const tw = c.measureText(txt).width + 14;
      c.fillStyle = 'rgba(10, 12, 22, 0.84)';
      c.strokeStyle = pin.color;
      c.lineWidth = 1.6;
      drawRoundedRect(c, -tw / 2, 12, tw, 20, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.fillText(txt, 0, 26);

      c.restore();
    }

    function drawBlindfoldCurtain(c, prog, t) {
      if (prog <= 0.01) return;
      const curH = H * prog;
      c.save();
      const grad = c.createLinearGradient(0, 0, 0, curH);
      grad.addColorStop(0, '#1a0b2e');
      grad.addColorStop(0.55, '#2b1045');
      grad.addColorStop(1, '#3b124d');
      c.fillStyle = grad;
      c.fillRect(0, 0, W, curH);

      // Golden velvet scalloped bottom trim
      c.fillStyle = '#fbbf24';
      c.fillRect(0, curH - 6, W, 6);

      // Sparkling stars on curtain
      for (let i = 0; i < 16; i++) {
        const sx = ((i * 79 + 34) % (W - 40)) + 20;
        const sy = ((i * 53 + 28) % Math.max(40, curH - 30));
        const sc = 0.75 + 0.25 * Math.sin(t * 3 + i);
        c.fillStyle = i % 2 === 0 ? 'rgba(251, 191, 36, 0.72)' : 'rgba(0, 238, 252, 0.6)';
        drawStar(c, sx, sy, 4, 7 * sc, 2.6 * sc);
        c.fill();
      }

      if (prog > 0.82) {
        c.fillStyle = '#fbbf24';
        c.font = '700 28px "Space Grotesk", sans-serif';
        c.textAlign = 'center';
        c.fillText('NO PEEKING! CLOSE YOUR EYES!', W / 2, H / 2 - 14);
        c.fillStyle = '#f8f5fd';
        c.font = '600 17px "Manrope", sans-serif';
        c.fillText('Tap anywhere on the screen to pin Rudolph’s fluffy tail!', W / 2, H / 2 + 22);
      }
      c.restore();
    }

    // ── Pin the Tail Animation Loop ──────────────────────────────────────────
    let lastTs = performance.now();
    function renderTailLoop(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now / 1000;

      // Animate blindfold curtain smoothly
      const targetCurtain = (state.mode === 'blindfold' && state.phase === 'curtain') ? 1 : 0;
      const curtainSpeed = prefersReducedMotion() ? 14 : 5.2;
      if (state.curtainProgress < targetCurtain) {
        state.curtainProgress = Math.min(1, state.curtainProgress + dt * curtainSpeed);
      } else if (state.curtainProgress > targetCurtain) {
        state.curtainProgress = Math.max(0, state.curtainProgress - dt * curtainSpeed);
      }

      // Draw paddock & Rudolph
      drawReindeerPaddock(ctx, t);
      drawRudolph(ctx, t);

      // Dashed measurement line for the latest pin
      if (state.latestPin && state.phase !== 'curtain') {
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(state.latestPin.x, state.latestPin.y);
        ctx.lineTo(TARGET.x, TARGET.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Draw all pinned tails
      state.pins.forEach(pin => {
        drawFluffyTailPin(ctx, pin, pin === state.latestPin);
      });

      // Gentle falling snow
      const snowMul = prefersReducedMotion() ? 0.15 : 1;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      flakes.forEach(sf => {
        sf.y += sf.vy * dt * snowMul;
        sf.x += Math.sin(t * 1.2 + sf.phase) * 14 * dt * snowMul;
        if (sf.y > H + 6) {
          sf.y = -6;
          sf.x = Math.random() * W;
        }
        ctx.beginPath();
        ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Countdown banner overlay
      if (state.mode === 'blindfold' && state.phase === 'countdown') {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 12, 24, 0.78)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        drawRoundedRect(ctx, W / 2 - 210, 18, 420, 52, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.font = '700 20px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Memorise the spot... ${state.countdownVal}!`, W / 2, 51);
        ctx.restore();
      }

      // Blindfold curtain overlay
      drawBlindfoldCurtain(ctx, state.curtainProgress, t);

      // Confetti burst
      for (let i = state.confetti.length - 1; i >= 0; i--) {
        const p = state.confetti[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.life -= dt * 1.1;
        if (p.life <= 0) {
          state.confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        drawStar(ctx, p.x, p.y, 4, p.size, p.size * 0.4);
        ctx.fill();
        ctx.restore();
      }

      requestAnimationFrame(renderTailLoop);
    }

    renderLeaderboard();
    syncTailUI();
    requestAnimationFrame(renderTailLoop);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // GAME 3: ELF ON THE SHELF (#st-elf-shelf-game)
  // ═══════════════════════════════════════════════════════════════════════════
  function initElfShelfGame() {
    const mount = document.getElementById('st-elf-shelf-game');
    if (!mount || mount.dataset.stgMounted === '1') return;
    mount.dataset.stgMounted = '1';

    const W = 640;
    const H = 400;
    const SHELF_Y = 304;
    const SHELF_LEFT = 46;
    const SHELF_RIGHT = W - 46;
    const ELF_MIN_X = SHELF_LEFT + 26;
    const ELF_MAX_X = SHELF_RIGHT - 26;
    const BEST_KEY = 'st_elf_shelf_best_v1';

    const FALLING_ITEMS = [
      { id: 'present',   name: 'Wrapped Present', radius: 17 },
      { id: 'snowball',  name: 'Fluffy Snowball', radius: 15 },
      { id: 'bauble',    name: 'Shiny Bauble',    radius: 16 },
      { id: 'candycane', name: 'Candy Cane',      radius: 16 },
      { id: 'mincepie',  name: 'Mince Pie',       radius: 16 },
      { id: 'bell',      name: 'Jingle Bell',     radius: 15 },
      { id: 'pinecone',  name: 'Pinecone',        radius: 15 },
      { id: 'snowglobe', name: 'Mini Snow Globe', radius: 17 },
      { id: 'icicle',    name: 'Crystal Icicle',  radius: 14 },
    ];

    function getBalanceRank(sec) {
      if (sec >= 30) return 'Master of the Mantlepiece!';
      if (sec >= 18) return 'Shelf Acrobat';
      if (sec >= 8)  return 'Nimble Elf';
      return 'Wobbly Elf';
    }

    function readBest() {
      try {
        return parseFloat(window.localStorage.getItem(BEST_KEY) || '0') || 0;
      } catch {
        return 0;
      }
    }

    function saveBest(val) {
      try {
        window.localStorage.setItem(BEST_KEY, val.toFixed(1));
      } catch {
        // ignore storage failures
      }
    }

    const state = {
      phase: 'idle',        // 'idle' | 'playing' | 'fallen'
      elapsed: 0,
      best: readBest(),
      dodged: 0,
      elfX: W / 2,
      elfY: SHELF_Y,
      elfVx: 0,
      elfVy: 0,
      elfRot: 0,
      elfRunPhase: 0,
      facing: 1,
      keys: { left: false, right: false },
      btnHeld: { left: false, right: false },
      pointerTargetX: null,
      items: [],
      poofs: [],
      spawnCooldown: 0.7,
      hitByName: '',
    };

    const windowStars = Array.from({ length: 28 }, () => ({
      x: 110 + Math.random() * 420,
      y: 26 + Math.random() * 170,
      r: 0.9 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
    }));

    mount.innerHTML = `
      <div class="stg-root">
        <div class="stg-shell stg-shell--shelf">
          <div class="stg-topbar">
            <div class="stg-rank-pill" id="ste-rank-pill">
              <span class="material-symbols-outlined" style="font-size:1rem;" aria-hidden="true">balance</span>
              <span id="ste-rank-text">Wobbly Elf</span>
            </div>
            <span style="font-size:0.8rem;color:var(--stg-muted);">Arrow keys / A-D, drag on canvas, or hold Left &amp; Right below</span>
          </div>

          <div class="stg-shelf-hud">
            <div class="stg-stat">
              <span class="stg-stat-label">Time on Shelf</span>
              <span class="stg-stat-val stg-stat-val--gold" id="ste-time">0.0s</span>
            </div>
            <div class="stg-stat">
              <span class="stg-stat-label">Best Time</span>
              <span class="stg-stat-val stg-stat-val--cyan" id="ste-best">${state.best.toFixed(1)}s</span>
            </div>
            <div class="stg-stat">
              <span class="stg-stat-label">Items Dodged</span>
              <span class="stg-stat-val stg-stat-val--emerald" id="ste-dodged">0</span>
            </div>
          </div>

          <div class="stg-col">
            <div class="stg-canvas-wrap">
              <canvas class="stg-canvas stg-canvas--shelf" id="ste-canvas" aria-label="Elf on the Shelf Dodge Game Canvas"></canvas>
            </div>

            <div class="stg-shelf-pad">
              <button type="button" class="stg-steer-btn" id="ste-left-btn" aria-label="Move elf left">
                <span>◀ Left</span>
              </button>
              <button type="button" class="stg-btn stg-btn--primary" id="ste-start-btn">
                <span class="material-symbols-outlined" aria-hidden="true">play_arrow</span>
                <span id="ste-start-label">Start Shelf Run!</span>
              </button>
              <button type="button" class="stg-steer-btn" id="ste-right-btn" aria-label="Move elf right">
                <span>Right ▶</span>
              </button>
            </div>

            <div class="stg-feedback" id="ste-feedback" role="status" aria-live="polite">
              Press Start Shelf Run! Dodge falling Christmas items to keep your elf perched on the mantelpiece.
            </div>
          </div>
        </div>
      </div>
    `;

    const canvas = mount.querySelector('#ste-canvas');
    const ctx = canvas.getContext('2d');
    const timeEl = mount.querySelector('#ste-time');
    const bestEl = mount.querySelector('#ste-best');
    const dodgedEl = mount.querySelector('#ste-dodged');
    const rankEl = mount.querySelector('#ste-rank-text');
    const startBtn = mount.querySelector('#ste-start-btn');
    const startLabel = mount.querySelector('#ste-start-label');
    const leftBtn = mount.querySelector('#ste-left-btn');
    const rightBtn = mount.querySelector('#ste-right-btn');
    const feedbackEl = mount.querySelector('#ste-feedback');

    function setupCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    window.addEventListener('santa:fullscreen', setupCanvas);

    function setShelfFeedback(msg, tone) {
      feedbackEl.textContent = msg;
      feedbackEl.classList.remove('is-win', 'is-warn');
      if (tone === 'win') feedbackEl.classList.add('is-win');
      if (tone === 'warn') feedbackEl.classList.add('is-warn');
    }

    function syncShelfHud() {
      timeEl.textContent = `${state.elapsed.toFixed(1)}s`;
      bestEl.textContent = `${state.best.toFixed(1)}s`;
      dodgedEl.textContent = String(state.dodged);
      rankEl.textContent = getBalanceRank(state.phase === 'idle' ? state.best : state.elapsed);
    }

    function spawnPoof(x, y, count) {
      const cols = ['#ffffff', '#bae6fd', '#fbbf24', '#ff2e63'];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 140;
        state.poofs.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          r: 3 + Math.random() * 5,
          color: cols[i % cols.length],
          life: 1,
        });
      }
    }

    function spawnFallingItem() {
      const spec = FALLING_ITEMS[Math.floor(Math.random() * FALLING_ITEMS.length)];
      const difficulty = Math.min(1, state.elapsed / 38);
      const baseSpeed = 125 + difficulty * 155 + Math.random() * 55;
      // Gently bias ~35% of drops near elf X so standing still isn't infinitely safe
      const nearElf = Math.random() < 0.35;
      const x = nearElf
        ? Math.max(SHELF_LEFT + 18, Math.min(SHELF_RIGHT - 18, state.elfX + (Math.random() - 0.5) * 140))
        : (SHELF_LEFT + 18) + Math.random() * (SHELF_RIGHT - SHELF_LEFT - 36);

      state.items.push({
        id: spec.id,
        name: spec.name,
        radius: spec.radius,
        x,
        y: -26,
        vy: baseSpeed,
        vx: (Math.random() - 0.5) * 28,
        rot: (Math.random() - 0.5) * 0.6,
        vrot: (Math.random() - 0.5) * 3.2,
        hue: ['#ff2e63', '#00eefc', '#fbbf24', '#22c55e'][Math.floor(Math.random() * 4)],
      });
    }

    function startRun() {
      state.phase = 'playing';
      state.elapsed = 0;
      state.dodged = 0;
      state.elfX = W / 2;
      state.elfY = SHELF_Y;
      state.elfVx = 0;
      state.elfVy = 0;
      state.elfRot = 0;
      state.items = [];
      state.poofs = [];
      state.hitByName = '';
      state.pointerTargetX = null;
      state.spawnCooldown = 0.45;
      startLabel.textContent = 'Restart Run';
      playSfx('chime');
      setShelfFeedback('Go! Dodge the falling Christmas objects to stay on the shelf!', 'win');
      syncShelfHud();
    }

    function triggerKnockOff(item) {
      state.phase = 'fallen';
      state.hitByName = item.name;
      state.elfVy = -175;
      state.elfVx = (state.elfX >= item.x ? 1 : -1) * 115;
      state.pointerTargetX = null;
      spawnPoof(state.elfX, state.elfY - 28, 22);
      playSfx('bell');

      const finalTime = state.elapsed;
      let recordMsg = '';
      if (finalTime > state.best) {
        state.best = finalTime;
        saveBest(state.best);
        recordMsg = ' New personal best!';
      }

      startLabel.textContent = 'Play Again!';
      setShelfFeedback(
        `WHOA! Bumped by a ${item.name} after ${finalTime.toFixed(1)}s on the shelf (${getBalanceRank(finalTime)}).${recordMsg}`,
        'warn'
      );
      syncShelfHud();
    }

    // ── Controls: Keyboard, Canvas Pointer, Hold Buttons ─────────────────────
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        state.keys.left = true;
        state.pointerTargetX = null;
        if (state.phase === 'playing' && e.key === 'ArrowLeft') e.preventDefault();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        state.keys.right = true;
        state.pointerTargetX = null;
        if (state.phase === 'playing' && e.key === 'ArrowRight') e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') state.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') state.keys.right = false;
    });

    function bindHoldButton(btn, dir) {
      const press = (e) => {
        e.preventDefault();
        if (state.phase === 'idle') startRun();
        state.btnHeld[dir] = true;
        state.pointerTargetX = null;
        btn.classList.add('is-held');
      };
      const release = () => {
        state.btnHeld[dir] = false;
        btn.classList.remove('is-held');
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
    }
    bindHoldButton(leftBtn, 'left');
    bindHoldButton(rightBtn, 'right');

    let canvasDragging = false;
    function steerToPointer(e) {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      state.pointerTargetX = Math.max(ELF_MIN_X, Math.min(ELF_MAX_X, px));
    }

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvasDragging = true;
      canvas.setPointerCapture?.(e.pointerId);
      if (state.phase !== 'playing') {
        startRun();
      }
      steerToPointer(e);
    });

    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
    }, { passive: false });

    canvas.addEventListener('pointermove', (e) => {
      if (state.phase !== 'playing') return;
      if (canvasDragging || e.pointerType === 'mouse') {
        steerToPointer(e);
      }
    });

    const releaseCanvasDrag = () => { canvasDragging = false; };
    canvas.addEventListener('pointerup', releaseCanvasDrag);
    canvas.addEventListener('pointercancel', releaseCanvasDrag);
    canvas.addEventListener('pointerleave', () => {
      canvasDragging = false;
      state.pointerTargetX = null;
    });

    startBtn.addEventListener('click', startRun);

    // ── Hand-Drawn Vector Art: Room, Mantelpiece Shelf, Elf & 9 Falling Items ─
    function drawMantelpieceScene(c, t) {
      // Cosy winter room wall
      const wall = c.createLinearGradient(0, 0, 0, H);
      wall.addColorStop(0, '#0a0f24');
      wall.addColorStop(0.75, '#191832');
      wall.addColorStop(1, '#261420');
      c.fillStyle = wall;
      c.fillRect(0, 0, W, H);

      // Wide arched wintry window in background
      c.save();
      drawRoundedRect(c, 92, 16, 456, 212, 24);
      const night = c.createLinearGradient(0, 16, 0, 228);
      night.addColorStop(0, '#040a1a');
      night.addColorStop(1, '#102446');
      c.fillStyle = night;
      c.fill();
      c.strokeStyle = '#472c24';
      c.lineWidth = 6;
      c.stroke();

      // Twinkling window stars
      windowStars.forEach(s => {
        const a = 0.4 + 0.6 * Math.sin(t * 2.4 + s.phase);
        c.fillStyle = `rgba(255, 250, 225, ${a.toFixed(2)})`;
        c.beginPath();
        c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        c.fill();
      });

      // Subtle window panes
      c.strokeStyle = 'rgba(100, 68, 52, 0.55)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(W / 2, 16); c.lineTo(W / 2, 228);
      c.moveTo(92, 122); c.lineTo(548, 122);
      c.stroke();
      c.restore();

      // Warm fireplace glow beneath the shelf
      const fireGlow = c.createRadialGradient(W / 2, H + 12, 16, W / 2, H, 210);
      fireGlow.addColorStop(0, 'rgba(251, 146, 60, 0.34)');
      fireGlow.addColorStop(0.55, 'rgba(255, 46, 99, 0.12)');
      fireGlow.addColorStop(1, 'rgba(255, 46, 99, 0)');
      c.fillStyle = fireGlow;
      c.fillRect(0, SHELF_Y + 20, W, H - SHELF_Y);

      // Wooden Mantelpiece Shelf
      const shelfH = 24;
      const shelfGrad = c.createLinearGradient(0, SHELF_Y, 0, SHELF_Y + shelfH);
      shelfGrad.addColorStop(0, '#a16236');
      shelfGrad.addColorStop(0.4, '#7c4321');
      shelfGrad.addColorStop(1, '#4a2511');
      c.fillStyle = shelfGrad;
      c.strokeStyle = '#331709';
      c.lineWidth = 2;
      drawRoundedRect(c, SHELF_LEFT - 10, SHELF_Y, (SHELF_RIGHT - SHELF_LEFT) + 20, shelfH, 7);
      c.fill();
      c.stroke();

      // Shelf top highlight & brackets
      c.fillStyle = 'rgba(255, 232, 200, 0.28)';
      c.fillRect(SHELF_LEFT - 4, SHELF_Y + 2, (SHELF_RIGHT - SHELF_LEFT) + 8, 3);
      c.fillStyle = '#4a2511';
      c.fillRect(SHELF_LEFT + 18, SHELF_Y + shelfH, 18, 34);
      c.fillRect(SHELF_RIGHT - 36, SHELF_Y + shelfH, 18, 34);

      // Mini knitted stockings hanging under shelf
      const stockings = [
        { x: 140, col: '#e11d48' },
        { x: 320, col: '#16a34a' },
        { x: 500, col: '#e11d48' },
      ];
      stockings.forEach(st => {
        c.save();
        c.translate(st.x, SHELF_Y + shelfH);
        c.fillStyle = st.col;
        drawRoundedRect(c, -10, 4, 20, 30, 6);
        c.fill();
        c.beginPath();
        c.ellipse(6, 30, 14, 9, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f8fafc';
        drawRoundedRect(c, -12, 0, 24, 9, 4);
        c.fill();
        c.restore();
      });

      // Holly sprigs & twinkling fairy lights along shelf front
      const bulbs = ['#ff2e63', '#fbbf24', '#00eefc', '#22c55e'];
      c.strokeStyle = 'rgba(255,255,255,0.28)';
      c.lineWidth = 1.6;
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const sx = SHELF_LEFT + i * ((SHELF_RIGHT - SHELF_LEFT) / 6);
        const ex = SHELF_LEFT + (i + 1) * ((SHELF_RIGHT - SHELF_LEFT) / 6);
        c.moveTo(sx, SHELF_Y + 14);
        c.quadraticCurveTo((sx + ex) / 2, SHELF_Y + 32, ex, SHELF_Y + 14);
      }
      c.stroke();

      for (let i = 0; i <= 12; i++) {
        const bx = SHELF_LEFT + i * ((SHELF_RIGHT - SHELF_LEFT) / 12);
        const by = SHELF_Y + 16 + (i % 2 === 1 ? 8 : 0);
        const glow = 0.65 + 0.35 * Math.sin(t * 4 + i * 0.9);
        c.fillStyle = bulbs[i % bulbs.length];
        c.globalAlpha = glow;
        c.beginPath();
        c.arc(bx, by, 4, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    }

    function drawElf(c, x, y, rot, runPhase, tilt, facing, fallen) {
      c.save();
      c.translate(x, y);
      c.rotate(rot + tilt);

      const stride = Math.sin(runPhase) * 7;

      // Striped legs & curled elf boots
      c.strokeStyle = '#ffffff';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-7, -18); c.lineTo(-9 - stride * 0.6, -4);
      c.moveTo(7, -18);  c.lineTo(9 + stride * 0.6, -4);
      c.stroke();

      c.strokeStyle = '#ff2e63';
      c.lineWidth = 6;
      c.setLineDash([4, 4]);
      c.beginPath();
      c.moveTo(-7, -18); c.lineTo(-9 - stride * 0.6, -4);
      c.moveTo(7, -18);  c.lineTo(9 + stride * 0.6, -4);
      c.stroke();
      c.setLineDash([]);

      // Pointy green elf boots
      c.fillStyle = '#15803d';
      [[-10 - stride * 0.6, -3], [10 + stride * 0.6, -3]].forEach(([bx, by]) => {
        c.beginPath();
        c.ellipse(bx + facing * 3, by, 8, 4.5, 0, 0, Math.PI * 2);
        c.fill();
      });

      // Green Elf Tunic + Gold Belt
      c.fillStyle = '#16a34a';
      c.strokeStyle = '#14532d';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-14, -44);
      c.lineTo(14, -44);
      c.lineTo(19, -17);
      c.lineTo(-19, -17);
      c.closePath();
      c.fill();
      c.stroke();

      // Belt & gold buckle
      c.fillStyle = '#18181b';
      c.fillRect(-17, -28, 34, 6);
      c.strokeStyle = '#fbbf24';
      c.lineWidth = 2.2;
      c.strokeRect(-5, -29, 10, 8);

      // Red collar zigzags
      c.fillStyle = '#e11d48';
      c.beginPath();
      c.moveTo(-15, -44); c.lineTo(-8, -36); c.lineTo(0, -43); c.lineTo(8, -36); c.lineTo(15, -44);
      c.closePath();
      c.fill();

      // Waving Arms
      const armSwing = fallen ? -0.9 : Math.cos(runPhase) * 0.35;
      c.strokeStyle = '#16a34a';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(-13, -40); c.lineTo(-23, -30 + armSwing * 14);
      c.moveTo(13, -40);  c.lineTo(23, -30 - armSwing * 14);
      c.stroke();
      c.fillStyle = '#fde2c4';
      c.beginPath();
      c.arc(-24, -29 + armSwing * 14, 4, 0, Math.PI * 2);
      c.arc(24, -29 - armSwing * 14, 4, 0, Math.PI * 2);
      c.fill();

      // Pointy Elf Ears
      c.fillStyle = '#fde2c4';
      c.beginPath();
      c.moveTo(-14, -57); c.lineTo(-24, -61); c.lineTo(-14, -51); c.closePath();
      c.moveTo(14, -57);  c.lineTo(24, -61);  c.lineTo(14, -51);  c.closePath();
      c.fill();

      // Cute Round Head
      c.fillStyle = '#fde2c4';
      c.strokeStyle = '#d4a373';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(0, -56, 15, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Rosy cheeks
      c.fillStyle = 'rgba(255, 46, 99, 0.35)';
      c.beginPath();
      c.arc(-8, -53, 3.6, 0, Math.PI * 2);
      c.arc(8, -53, 3.6, 0, Math.PI * 2);
      c.fill();

      // Eyes & Expression
      c.fillStyle = '#18181f';
      c.beginPath();
      c.arc(-5, -58, 2.5, 0, Math.PI * 2);
      c.arc(5, -58, 2.5, 0, Math.PI * 2);
      c.fill();

      if (fallen) {
        // Surprised "O" mouth
        c.fillStyle = '#be123c';
        c.beginPath();
        c.arc(0, -49, 4, 0, Math.PI * 2);
        c.fill();
      } else {
        c.strokeStyle = '#7c2d12';
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(0, -52, 5.2, 0.18, Math.PI - 0.18);
        c.stroke();
      }

      // Pointed Elf Hat with Gold Bell
      c.fillStyle = '#16a34a';
      c.strokeStyle = '#14532d';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(-16, -65);
      c.quadraticCurveTo(-4, -95, 18 * facing, -88);
      c.quadraticCurveTo(10, -76, 16, -65);
      c.closePath();
      c.fill();
      c.stroke();

      // Hat trim & jingle bell
      c.fillStyle = '#e11d48';
      drawRoundedRect(c, -17, -69, 34, 7, 3);
      c.fill();
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.arc(19 * facing, -87, 4.8, 0, Math.PI * 2);
      c.fill();

      c.restore();

      // Comic "WHOA!" bubble when falling off the shelf
      if (fallen) {
        c.save();
        const bx = Math.max(70, Math.min(W - 70, x));
        const by = Math.max(55, Math.min(H - 60, y - 92));
        c.fillStyle = '#fffbeb';
        c.strokeStyle = '#ff2e63';
        c.lineWidth = 2.6;
        drawRoundedRect(c, bx - 44, by - 18, 88, 32, 12);
        c.fill();
        c.stroke();
        c.fillStyle = '#e11d48';
        c.font = '700 15px "Space Grotesk", sans-serif';
        c.textAlign = 'center';
        c.fillText('WHOA!', bx, by + 4);
        c.restore();
      }
    }

    function drawFallingItem(c, item) {
      c.save();
      c.translate(item.x, item.y);
      c.rotate(item.rot);

      if (item.id === 'present') {
        c.fillStyle = item.hue;
        c.strokeStyle = 'rgba(0,0,0,0.35)';
        c.lineWidth = 1.8;
        drawRoundedRect(c, -15, -14, 30, 28, 4);
        c.fill();
        c.stroke();
        c.fillStyle = '#fbbf24';
        c.fillRect(-3.5, -14, 7, 28);
        c.fillRect(-15, -3.5, 30, 7);
        c.beginPath();
        c.arc(-6, -16, 4.5, 0, Math.PI * 2);
        c.arc(6, -16, 4.5, 0, Math.PI * 2);
        c.fill();
      } else if (item.id === 'snowball') {
        const g = c.createRadialGradient(-4, -4, 2, 0, 0, 15);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.7, '#dbeafe');
        g.addColorStop(1, '#93c5fd');
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, 15, 0, Math.PI * 2);
        c.fill();
      } else if (item.id === 'bauble') {
        c.fillStyle = '#fbbf24';
        c.fillRect(-4, -19, 8, 5);
        const g = c.createRadialGradient(-5, -5, 2, 0, 0, 15);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, item.hue);
        g.addColorStop(1, '#1e1b4b');
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, 15, 0, Math.PI * 2);
        c.fill();
      } else if (item.id === 'candycane') {
        c.lineCap = 'round';
        c.strokeStyle = '#ffffff';
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(-2, 16); c.lineTo(-2, -6); c.arc(5, -6, 7, Math.PI, 0);
        c.stroke();
        c.strokeStyle = '#ff2e63';
        c.setLineDash([5, 5]);
        c.beginPath();
        c.moveTo(-2, 16); c.lineTo(-2, -6); c.arc(5, -6, 7, Math.PI, 0);
        c.stroke();
        c.setLineDash([]);
      } else if (item.id === 'mincepie') {
        c.fillStyle = '#d97706';
        c.strokeStyle = '#92400e';
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(0, 2, 16, 12, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#fef08a';
        drawStar(c, 0, 1, 5, 7, 3);
        c.fill();
      } else if (item.id === 'bell') {
        c.fillStyle = '#fbbf24';
        c.strokeStyle = '#92400e';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-13, 11);
        c.quadraticCurveTo(-11, -13, 0, -14);
        c.quadraticCurveTo(11, -13, 13, 11);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = '#b45309';
        c.beginPath();
        c.arc(0, 12, 4, 0, Math.PI * 2);
        c.fill();
      } else if (item.id === 'pinecone') {
        c.fillStyle = '#78350f';
        c.strokeStyle = '#451a03';
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(0, 0, 12, 15, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.strokeStyle = '#b45309';
        c.beginPath();
        c.moveTo(-8, -4); c.lineTo(8, 4);
        c.moveTo(-8, 4);  c.lineTo(8, -4);
        c.stroke();
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.arc(0, -11, 5, 0, Math.PI * 2);
        c.fill();
      } else if (item.id === 'snowglobe') {
        c.fillStyle = 'rgba(186, 230, 253, 0.85)';
        c.strokeStyle = '#ffffff';
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(0, -3, 13, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#15803d';
        c.beginPath();
        c.moveTo(0, -11); c.lineTo(6, 3); c.lineTo(-6, 3); c.closePath();
        c.fill();
        c.fillStyle = '#b91c1c';
        drawRoundedRect(c, -11, 7, 22, 8, 3);
        c.fill();
      } else {
        // Crystal Icicle
        const g = c.createLinearGradient(0, -18, 0, 18);
        g.addColorStop(0, '#e0f2fe');
        g.addColorStop(0.5, '#38bdf8');
        g.addColorStop(1, '#0284c7');
        c.fillStyle = g;
        c.strokeStyle = '#ffffff';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-9, -15);
        c.lineTo(9, -15);
        c.lineTo(0, 19);
        c.closePath();
        c.fill();
        c.stroke();
      }

      c.restore();
    }

    // ── Elf on the Shelf Main Loop ───────────────────────────────────────────
    let lastTs = performance.now();
    let hudTickAccum = 0;

    function renderShelfLoop(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now / 1000;

      if (state.phase === 'playing') {
        state.elapsed += dt;
        hudTickAccum += dt;
        if (hudTickAccum >= 0.08) {
          hudTickAccum = 0;
          syncShelfHud();
        }

        // Steer elf along shelf
        const moveLeft = state.keys.left || state.btnHeld.left;
        const moveRight = state.keys.right || state.btnHeld.right;
        const speed = 330;

        if (moveLeft && !moveRight) {
          state.elfVx = -speed;
          state.facing = -1;
        } else if (moveRight && !moveLeft) {
          state.elfVx = speed;
          state.facing = 1;
        } else if (state.pointerTargetX !== null) {
          const diff = state.pointerTargetX - state.elfX;
          if (Math.abs(diff) > 3) {
            state.elfVx = Math.max(-speed * 1.15, Math.min(speed * 1.15, diff * 10));
            state.facing = diff >= 0 ? 1 : -1;
          } else {
            state.elfVx = 0;
          }
        } else {
          state.elfVx *= Math.max(0, 1 - dt * 14);
        }

        state.elfX = Math.max(ELF_MIN_X, Math.min(ELF_MAX_X, state.elfX + state.elfVx * dt));
        if (Math.abs(state.elfVx) > 20) {
          state.elfRunPhase += dt * 16;
        } else {
          state.elfRunPhase *= 0.85;
        }

        // Spawn falling Christmas items (gentle at start, faster over time)
        state.spawnCooldown -= dt;
        if (state.spawnCooldown <= 0) {
          spawnFallingItem();
          const difficulty = Math.min(1, state.elapsed / 38);
          state.spawnCooldown = Math.max(0.38, 1.02 - difficulty * 0.6) + Math.random() * 0.16;
        }

        // Update falling items & check collision with elf
        const elfHitX = state.elfX;
        const elfHitY = state.elfY - 40;
        const elfHitR = 20;

        for (let i = state.items.length - 1; i >= 0; i--) {
          const it = state.items[i];
          it.y += it.vy * dt;
          it.x += it.vx * dt;
          it.rot += it.vrot * dt;

          const dist = Math.hypot(it.x - elfHitX, it.y - elfHitY);
          if (dist < it.radius + elfHitR) {
            triggerKnockOff(it);
            break;
          }

          if (it.y > H + 34) {
            state.items.splice(i, 1);
            state.dodged += 1;
          }
        }
      } else if (state.phase === 'fallen') {
        // Comic tumble off the shelf!
        state.elfVy += 560 * dt;
        state.elfX += state.elfVx * dt;
        state.elfY = Math.min(H + 65, state.elfY + state.elfVy * dt);
        state.elfRot += (state.elfVx >= 0 ? 1 : -1) * 6.5 * dt;

        // Remaining items keep drifting out of view
        for (let i = state.items.length - 1; i >= 0; i--) {
          state.items[i].y += state.items[i].vy * dt;
          if (state.items[i].y > H + 40) state.items.splice(i, 1);
        }
      }

      // Update snowy poof particles
      for (let i = state.poofs.length - 1; i >= 0; i--) {
        const p = state.poofs[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 240 * dt;
        p.life -= dt * 1.4;
        if (p.life <= 0) state.poofs.splice(i, 1);
      }

      // Render frame
      drawMantelpieceScene(ctx, t);

      state.items.forEach(it => drawFallingItem(ctx, it));

      const tilt = state.phase === 'playing' ? (state.elfVx / 330) * 0.14 : 0;
      drawElf(ctx, state.elfX, state.elfY, state.elfRot, state.elfRunPhase, tilt, state.facing, state.phase === 'fallen');

      state.poofs.forEach(p => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Idle / Game Over overlay prompt
      if (state.phase === 'idle') {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 12, 24, 0.78)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.4;
        drawRoundedRect(ctx, W / 2 - 205, 58, 410, 74, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.font = '700 22px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KEEP THE ELF ON THE SHELF!', W / 2, 90);
        ctx.fillStyle = '#f8f5fd';
        ctx.font = '600 14px "Manrope", sans-serif';
        ctx.fillText('Tap Start or touch the canvas to dodge falling treats', W / 2, 115);
        ctx.restore();
      } else if (state.phase === 'fallen') {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 12, 24, 0.84)';
        ctx.strokeStyle = '#ff2e63';
        ctx.lineWidth = 2.6;
        drawRoundedRect(ctx, W / 2 - 215, 52, 430, 96, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.font = '700 24px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`STAYED ON SHELF: ${state.elapsed.toFixed(1)}s`, W / 2, 88);
        ctx.fillStyle = '#ffd6e2';
        ctx.font = '600 14px "Manrope", sans-serif';
        ctx.fillText(`Bumped by a ${state.hitByName} • Rank: ${getBalanceRank(state.elapsed)}`, W / 2, 114);
        ctx.fillStyle = '#00eefc';
        ctx.font = '700 13px "Space Grotesk", sans-serif';
        ctx.fillText('Press Play Again or tap the canvas for another go!', W / 2, 136);
        ctx.restore();
      }

      requestAnimationFrame(renderShelfLoop);
    }

    syncShelfHud();
    requestAnimationFrame(renderShelfLoop);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // GAME 4: FEED THE REINDEER BARN GAME (#st-reindeer-game)
  // ═══════════════════════════════════════════════════════════════════════════
  function initReindeerGame() {
    const mount = document.getElementById('st-reindeer-game');
    if (!mount || mount.dataset.stgMounted === '1') return;
    mount.dataset.stgMounted = '1';

    const BEST_KEY = 'st_reindeer_rush_best_v1';

    const TREATS = [
      { id: 'carrot', emoji: '🥕', label: 'Carrot',    full: 'Crunchy Carrot' },
      { id: 'oats',   emoji: '🌾', label: 'Oats',      full: 'Magic Oats' },
      { id: 'pie',    emoji: '🥧', label: 'Mince Pie', full: 'Mince Pie' },
      { id: 'apple',  emoji: '🍎', label: 'Apple',     full: 'Golden Apple' },
    ];

    const HERD = [
      { id: 'dasher',  name: 'Dasher',  fur: '#9c5a32', nose: '#2d1a12' },
      { id: 'dancer',  name: 'Dancer',  fur: '#a8643a', nose: '#2d1a12' },
      { id: 'prancer', name: 'Prancer', fur: '#8f502a', nose: '#2d1a12' },
      { id: 'vixen',   name: 'Vixen',   fur: '#b36b3f', nose: '#2d1a12' },
      { id: 'comet',   name: 'Comet',   fur: '#8a4c28', nose: '#2d1a12' },
      { id: 'cupid',   name: 'Cupid',   fur: '#a35f36', nose: '#2d1a12' },
      { id: 'donner',  name: 'Donner',  fur: '#7e4423', nose: '#2d1a12' },
      { id: 'blitzen', name: 'Blitzen', fur: '#96562e', nose: '#2d1a12' },
      { id: 'rudolph', name: 'Rudolph', fur: '#9c562c', nose: '#ff1f5a', isRudolph: true },
    ];

    function readBest() {
      try {
        return parseInt(window.localStorage.getItem(BEST_KEY) || '0', 10) || 0;
      } catch {
        return 0;
      }
    }

    function saveBest(val) {
      try {
        window.localStorage.setItem(BEST_KEY, String(val));
      } catch {
        // ignore storage errors
      }
    }

    function makeDeerSvg(d) {
      const glow = d.isRudolph
        ? '<circle cx="32" cy="36" r="8" fill="rgba(255,31,90,0.45)" /><circle cx="32" cy="36" r="4.8" fill="#ff1f5a" /><circle cx="30.6" cy="34.6" r="1.4" fill="#fff" />'
        : `<ellipse cx="32" cy="36" rx="4.2" ry="3.2" fill="${d.nose}" />`;
      return `
        <svg class="str-deer-svg" viewBox="0 0 64 52" aria-hidden="true">
          <path d="M22 18 C16 11, 13 6, 10 4 M17 12 L10 12 M19 10 L21 4" stroke="#5c3318" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="M42 18 C48 11, 51 6, 54 4 M47 12 L54 12 M45 10 L43 4" stroke="#5c3318" stroke-width="3" stroke-linecap="round" fill="none"/>
          <ellipse cx="16" cy="22" rx="7" ry="4" transform="rotate(-22 16 22)" fill="${d.fur}"/>
          <ellipse cx="48" cy="22" rx="7" ry="4" transform="rotate(22 48 22)" fill="${d.fur}"/>
          <ellipse cx="32" cy="30" rx="16" ry="15" fill="${d.fur}" stroke="#4e2610" stroke-width="1.5"/>
          <ellipse cx="32" cy="36" rx="10" ry="7.5" fill="#f3d7b6"/>
          <circle cx="25" cy="26" r="2.7" fill="#111827"/><circle cx="24.2" cy="25.2" r="0.9" fill="#fff"/>
          <circle cx="39" cy="26" r="2.7" fill="#111827"/><circle cx="38.2" cy="25.2" r="0.9" fill="#fff"/>
          ${glow}
          <path d="M20 44 Q32 50 44 44" stroke="#e11d48" stroke-width="4" stroke-linecap="round" fill="none"/>
          <circle cx="32" cy="47.5" r="3.4" fill="#fbbf24" stroke="#92400e" stroke-width="1"/>
        </svg>
      `;
    }

    const state = {
      mode: 'rush',          // 'rush' (45s Hungry Herd Rush) | 'free' (Cosy Stable)
      selectedTreat: 'carrot',
      fedCount: 0,
      streak: 0,
      best: readBest(),
      timeLeft: 45,
      timerRunning: false,
      rushEnded: false,
      timerId: null,
      celebratedAll100: false,
      herd: HERD.map(h => ({
        ...h,
        energy: 40 + Math.floor(Math.random() * 25),
        craving: null,
        cravingAt: 0,
      })),
    };

    function randomTreatId() {
      return TREATS[Math.floor(Math.random() * TREATS.length)].id;
    }

    function ensureCravings(targetCount) {
      if (state.mode !== 'rush') return;
      const active = state.herd.filter(d => d.craving);
      const needed = targetCount - active.length;
      if (needed <= 0) return;
      const idle = state.herd.filter(d => !d.craving);
      for (let i = 0; i < needed && idle.length > 0; i++) {
        const pickIdx = Math.floor(Math.random() * idle.length);
        const deer = idle.splice(pickIdx, 1)[0];
        deer.craving = randomTreatId();
        deer.cravingAt = Date.now() + i;
      }
    }

    ensureCravings(3);

    const stallsHtml = state.herd.map((d, idx) => `
      <button type="button" class="str-stall" data-str-deer="${idx}" aria-label="Feed ${d.name}">
        <span class="str-craving-bubble" data-str-bubble="${idx}" hidden></span>
        ${makeDeerSvg(d)}
        <span class="str-stall-name">${d.name}</span>
        <span class="str-bar-track"><span class="str-bar-fill" data-str-bar="${idx}" style="width:${d.energy}%;"></span></span>
        <span class="str-stall-pct" data-str-pct="${idx}">${d.energy}%</span>
      </button>
    `).join('');

    const treatsHtml = TREATS.map(tr => `
      <button type="button" class="str-treat-btn ${tr.id === state.selectedTreat ? 'is-active' : ''}" data-str-treat="${tr.id}">
        <span class="str-treat-emoji" aria-hidden="true">${tr.emoji}</span>
        <span>${tr.label}</span>
      </button>
    `).join('');

    mount.innerHTML = `
      <div class="stg-root">
        <div class="stg-shell stg-shell--reindeer">
          <div class="str-topbar">
            <div class="stg-mode-switch" role="group" aria-label="Feed the Reindeer mode">
              <button type="button" class="stg-mode-btn is-active" data-str-mode="rush">45s Hungry Herd Rush</button>
              <button type="button" class="stg-mode-btn" data-str-mode="free">Cosy Stable</button>
            </div>
            <div class="str-hud-row">
              <span class="stw-mini-stat">Fed <strong style="color:var(--stg-gold);" id="str-fed">0</strong></span>
              <span class="stw-mini-stat">Streak <strong style="color:var(--stg-emerald);" id="str-streak">0</strong></span>
              <span class="stw-mini-stat">Herd <strong style="color:var(--stg-cyan);" id="str-herd-pct">0%</strong></span>
              <span class="stw-mini-stat"><span id="str-clock-label">Clock</span> <strong style="color:var(--stg-crimson);" id="str-clock">45s</strong></span>
              <span class="stw-mini-stat">Best <strong style="color:var(--stg-gold);" id="str-best">${state.best}</strong></span>
            </div>
          </div>

          <div class="str-barn-grid" role="group" aria-label="9 Reindeer Stalls">
            ${stallsHtml}
          </div>

          <div class="str-treat-dock" role="group" aria-label="Choose a reindeer treat">
            ${treatsHtml}
          </div>

          <div class="str-footer-row">
            <div class="stw-feedback-slim" id="str-feedback" style="flex:1 1 200px;" role="status" aria-live="polite">
              Tap the treat shown in a reindeer's craving bubble to toss it into their stall!
            </div>
            <div style="display:flex;gap:0.4rem;flex-shrink:0;">
              <button type="button" class="stg-btn stg-btn--gold" id="str-feast-btn" style="min-height:38px;padding:0.4rem 0.78rem;font-size:0.78rem;" hidden>
                <span class="material-symbols-outlined" style="font-size:1rem;" aria-hidden="true">celebration</span>
                <span>Feast for All 9!</span>
              </button>
              <button type="button" class="stg-btn stg-btn--ghost" id="str-reset-btn" style="min-height:38px;padding:0.4rem 0.72rem;font-size:0.78rem;">
                <span class="material-symbols-outlined" style="font-size:1rem;" aria-hidden="true">replay</span>
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const fedEl = mount.querySelector('#str-fed');
    const streakEl = mount.querySelector('#str-streak');
    const herdPctEl = mount.querySelector('#str-herd-pct');
    const clockEl = mount.querySelector('#str-clock');
    const bestEl = mount.querySelector('#str-best');
    const feedbackEl = mount.querySelector('#str-feedback');
    const feastBtn = mount.querySelector('#str-feast-btn');
    const resetBtn = mount.querySelector('#str-reset-btn');
    const modeBtns = Array.from(mount.querySelectorAll('[data-str-mode]'));
    const stallBtns = Array.from(mount.querySelectorAll('[data-str-deer]'));
    const treatBtns = Array.from(mount.querySelectorAll('[data-str-treat]'));

    function setBarnFeedback(msg, tone) {
      feedbackEl.textContent = msg;
      feedbackEl.classList.remove('is-win', 'is-warn');
      if (tone === 'win') feedbackEl.classList.add('is-win');
      if (tone === 'warn') feedbackEl.classList.add('is-warn');
    }

    function avgHerdEnergy() {
      const sum = state.herd.reduce((acc, d) => acc + d.energy, 0);
      return Math.round(sum / state.herd.length);
    }

    function animateStallFeed(idx, treatEmoji, boostLabel) {
      const stall = stallBtns[idx];
      if (!stall) return;
      stall.classList.remove('is-fed');
      void stall.offsetWidth;
      stall.classList.add('is-fed');

      const pop = document.createElement('span');
      pop.className = 'str-pop-float';
      pop.textContent = `${treatEmoji} ${boostLabel}`;
      stall.appendChild(pop);
      setTimeout(() => pop.remove(), 680);
    }

    function syncBarnUI() {
      fedEl.textContent = String(state.fedCount);
      streakEl.textContent = state.streak >= 2 ? `${state.streak}x` : String(state.streak);
      herdPctEl.textContent = `${avgHerdEnergy()}%`;
      clockEl.textContent = state.mode === 'rush' ? `${state.timeLeft}s` : 'Free';
      bestEl.textContent = String(state.best);
      feastBtn.hidden = state.mode !== 'free';

      modeBtns.forEach(b => b.classList.toggle('is-active', b.dataset.strMode === state.mode));

      const wantedSet = new Set();
      state.herd.forEach((d, idx) => {
        const stall = stallBtns[idx];
        const bubble = mount.querySelector(`[data-str-bubble="${idx}"]`);
        const bar = mount.querySelector(`[data-str-bar="${idx}"]`);
        const pct = mount.querySelector(`[data-str-pct="${idx}"]`);

        if (bar) bar.style.width = `${d.energy}%`;
        if (pct) pct.textContent = d.energy >= 100 ? '100% ★' : `${d.energy}%`;
        stall.classList.toggle('is-full', d.energy >= 100);
        stall.classList.toggle('is-craving', state.mode === 'rush' && Boolean(d.craving));

        if (state.mode === 'rush' && d.craving && !state.rushEnded) {
          const tr = TREATS.find(t => t.id === d.craving);
          if (tr) {
            bubble.textContent = tr.emoji;
            bubble.hidden = false;
            wantedSet.add(tr.id);
          }
        } else {
          bubble.hidden = true;
        }
      });

      treatBtns.forEach(b => {
        const id = b.dataset.strTreat;
        b.classList.toggle('is-active', id === state.selectedTreat);
        b.classList.toggle('is-wanted', state.mode === 'rush' && wantedSet.has(id));
      });
    }

    function startRushClockIfNeeded() {
      if (state.mode !== 'rush' || state.timerRunning || state.rushEnded) return;
      state.timerRunning = true;
      state.timerId = setInterval(() => {
        state.timeLeft -= 1;
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          clearInterval(state.timerId);
          state.timerId = null;
          state.timerRunning = false;
          state.rushEnded = true;
          if (state.fedCount > state.best) {
            state.best = state.fedCount;
            saveBest(state.best);
          }
          playSfx('bell');
          setBarnFeedback(`Time's up! You served ${state.fedCount} treats (Herd Energy ${avgHerdEnergy()}%, Best ${state.best})! Tap Reset to play again.`, 'win');
        }
        syncBarnUI();
      }, 1000);
    }

    function feedReindeer(idx, treatId) {
      const deer = state.herd[idx];
      const tr = TREATS.find(t => t.id === treatId) || TREATS[0];
      if (!deer) return;

      deer.energy = Math.min(100, deer.energy + 15);
      state.fedCount += 1;
      state.streak += 1;
      if (state.mode === 'rush' && state.fedCount > state.best) {
        state.best = state.fedCount;
        saveBest(state.best);
      }

      if (state.mode === 'rush') {
        deer.craving = null;
        ensureCravings(3);
      }

      animateStallFeed(idx, tr.emoji, '+15%');
      playSfx(state.streak >= 3 ? 'bell' : 'crunch');

      const allFull = state.herd.every(d => d.energy >= 100);
      if (allFull && !state.celebratedAll100) {
        state.celebratedAll100 = true;
        playSfx('bell');
        playSfx('sparkle');
        setBarnFeedback('ALL 9 REINDEER 100% SUPERCHARGED FOR TAKEOFF! Rudolph’s nose is shining bright!', 'win');
      } else {
        const comboTag = state.streak >= 2 ? ` (${state.streak}x Combo!)` : '';
        setBarnFeedback(`Yum! ${deer.name} loved the ${tr.full}!${comboTag}`, 'win');
      }

      syncBarnUI();
    }

    function resetBarn(newMode) {
      if (state.timerId) {
        clearInterval(state.timerId);
        state.timerId = null;
      }
      if (newMode) state.mode = newMode;
      state.fedCount = 0;
      state.streak = 0;
      state.timeLeft = 45;
      state.timerRunning = false;
      state.rushEnded = false;
      state.celebratedAll100 = false;
      state.herd.forEach(d => {
        d.energy = 35 + Math.floor(Math.random() * 25);
        d.craving = null;
      });
      if (state.mode === 'rush') {
        ensureCravings(3);
        setBarnFeedback("Tap the treat shown in a reindeer's craving bubble to toss it into their stall!");
      } else {
        setBarnFeedback('Cosy Stable: pick any treat below and tap a reindeer, or tap Feast for All 9!');
      }
      syncBarnUI();
    }

    // Treat dock clicks
    treatBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const treatId = btn.dataset.strTreat;
        state.selectedTreat = treatId;

        if (state.mode === 'rush') {
          if (state.rushEnded) {
            resetBarn('rush');
          }
          startRushClockIfNeeded();
          // Find oldest craving reindeer wanting this treat
          const matches = state.herd
            .map((d, idx) => ({ d, idx }))
            .filter(item => item.d.craving === treatId)
            .sort((a, b) => a.d.cravingAt - b.d.cravingAt);
          if (matches.length > 0) {
            feedReindeer(matches[0].idx, treatId);
            return;
          }
          state.streak = 0;
          playSfx('pop');
          setBarnFeedback('No reindeer is craving that treat right now - match a craving bubble!', 'warn');
          syncBarnUI();
          return;
        }

        const tr = TREATS.find(t => t.id === treatId);
        playSfx('pop');
        setBarnFeedback(`Holding ${tr ? tr.full : treatId} - tap any reindeer stall to feed them!`);
        syncBarnUI();
      });
    });

    // Direct stall clicks
    stallBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const deer = state.herd[idx];
        if (state.mode === 'rush') {
          if (state.rushEnded) {
            resetBarn('rush');
            return;
          }
          startRushClockIfNeeded();
          if (deer.craving && deer.craving === state.selectedTreat) {
            feedReindeer(idx, state.selectedTreat);
          } else if (deer.craving) {
            const tr = TREATS.find(t => t.id === deer.craving);
            state.streak = 0;
            playSfx('pop');
            setBarnFeedback(`${deer.name} is craving ${tr ? `${tr.emoji} ${tr.label}` : deer.craving}!`, 'warn');
            syncBarnUI();
          } else {
            setBarnFeedback(`${deer.name} is happy for now - look for a craving bubble!`);
          }
          return;
        }

        // Cosy Stable free-feed
        feedReindeer(idx, state.selectedTreat);
      });
    });

    feastBtn.addEventListener('click', () => {
      const tr = TREATS.find(t => t.id === state.selectedTreat) || TREATS[0];
      state.herd.forEach((d, idx) => {
        d.energy = Math.min(100, d.energy + 20);
        animateStallFeed(idx, tr.emoji, '+20%');
      });
      state.fedCount += 9;
      state.streak += 1;
      playSfx('bell');
      playSfx('sparkle');
      const allFull = state.herd.every(d => d.energy >= 100);
      if (allFull) {
        state.celebratedAll100 = true;
        setBarnFeedback('FEAST COMPLETE! All 9 reindeer are 100% Supercharged for Takeoff!', 'win');
      } else {
        setBarnFeedback(`Feast for All 9! Everyone munched ${tr.full} (+20% energy)!`, 'win');
      }
      syncBarnUI();
    });

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => resetBarn(btn.dataset.strMode));
    });

    resetBtn.addEventListener('click', () => resetBarn(state.mode));

    syncBarnUI();
  }

  // ── Bootstrap All Four Games ───────────────────────────────────────────────
  function initAllGames() {
    injectGamesStyles();
    initWrapGame();
    initTailGame();
    initElfShelfGame();
    initReindeerGame();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllGames);
  } else {
    initAllGames();
  }
})();
