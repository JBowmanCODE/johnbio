/**
 * Santa AI Tracker — Interactive World Map & Sleigh Radar
 * Mounts into <div id="st-world-map"></div>
 *
 * Primary engine: amCharts 5 (dynamically loaded from cdn.amcharts.com,
 * matching JohnB.io's CSP-allowed pattern in igaming-compliance.js).
 * Fallback engine: Interactive high-DPI HTML5 Canvas World Radar Map
 * so #st-world-map never appears broken or empty if offline/blocked.
 */
(() => {
  'use strict';

  const CONTAINER_ID = 'st-world-map';
  const STAGE_ID = 'st-world-map-canvas';
  const STYLE_ID = 'st-map-styles';

  const AMCHARTS_URLS = {
    index: 'https://cdn.amcharts.com/lib/5/index.js',
    map: 'https://cdn.amcharts.com/lib/5/map.js',
    geodata: 'https://cdn.amcharts.com/lib/5/geodata/worldLow.js',
    animated: 'https://cdn.amcharts.com/lib/5/themes/Animated.js',
  };

  // Festive midnight-navy palette
  const COLORS = {
    upcomingFill: 0x1b1d2e,
    upcomingStroke: 0x2e3350,
    visitedFill: 0x166534,
    visitedStroke: 0x22c55e,
    currentFill: 0xff2e63,
    currentStroke: 0xfbbf24,
    hoverStroke: 0x00eefc,
    gold: 0xfbbf24,
    crimson: 0xff2e63,
    emerald: 0x22c55e,
    cyan: 0x00eefc,
    graticule: 0x4b6196,
    tooltipBg: 0x121526,
    textLight: 0xf8f5fd,
    textMuted: 0xb8bdd4,
  };

  const REDUCED_MOTION =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Minimal default stop list only if window.SantaTracker never appears after 3s
  const FALLBACK_STOPS = [
    { id: 'north-pole', iso: '', country: 'North Pole', city: 'North Pole Village', flag: '❄️', lat: 84, lng: 0, utcOffset: 0, greeting: 'Ho Ho Ho!', fact: 'Santa’s workshop headquarters.' },
    { id: 'kiribati', iso: 'KI', country: 'Kiribati', city: 'Kiritimati', flag: '🇰🇮', lat: 1.87, lng: -157.4, utcOffset: 14, greeting: 'Mauri!', fact: 'First inhabited island to welcome Christmas.' },
    { id: 'sydney', iso: 'AU', country: 'Australia', city: 'Sydney', flag: '🇦🇺', lat: -33.87, lng: 151.21, utcOffset: 11, greeting: 'Merry Christmas!', fact: 'Summer Christmas by Sydney Harbour.' },
    { id: 'tokyo', iso: 'JP', country: 'Japan', city: 'Tokyo', flag: '🇯🇵', lat: 35.68, lng: 139.69, utcOffset: 9, greeting: 'Meri Kurisumasu!', fact: 'Famous for sparkling winter illuminations.' },
    { id: 'london', iso: 'GB', country: 'United Kingdom', city: 'London', flag: '🇬🇧', lat: 51.51, lng: -0.13, utcOffset: 0, greeting: 'Happy Christmas!', fact: 'Mince pies and carrots await by the fireplace.' },
    { id: 'new-york', iso: 'US', country: 'United States', city: 'New York', flag: '🇺🇸', lat: 40.71, lng: -74.01, utcOffset: -5, greeting: 'Merry Christmas!', fact: 'Flying past the Rockefeller Center tree.' },
    { id: 'honolulu', iso: 'US', country: 'United States', city: 'Honolulu', flag: '🇺🇸', lat: 21.31, lng: -157.86, utcOffset: -10, greeting: 'Mele Kalikimaka!', fact: 'One of the final stops across the Pacific.' },
  ];

  // Simplified world landmass polygons [lng, lat] for crisp offline/fallback radar
  const FALLBACK_LANDMASSES = [
    // North America
    [[-168, 66], [-162, 70], [-140, 70], [-125, 71], [-110, 68], [-94, 68], [-82, 64], [-78, 53], [-64, 60], [-55, 52], [-66, 44], [-71, 41], [-76, 35], [-81, 25], [-83, 30], [-90, 29], [-97, 26], [-97, 19], [-88, 21], [-83, 10], [-78, 8], [-85, 11], [-92, 15], [-105, 20], [-110, 24], [-117, 32], [-124, 40], [-125, 49], [-136, 58], [-152, 60], [-164, 55], [-168, 66]],
    // Greenland
    [[-52, 60], [-42, 60], [-22, 70], [-18, 81], [-45, 83], [-66, 77], [-55, 68], [-52, 60]],
    // Iceland
    [[-24, 64], [-14, 64], [-14, 66], [-24, 66], [-24, 64]],
    // South America
    [[-78, 9], [-72, 11], [-61, 10], [-50, 1], [-35, -6], [-38, -14], [-41, -23], [-53, -34], [-65, -42], [-68, -55], [-74, -52], [-72, -36], [-71, -18], [-81, -5], [-78, 9]],
    // UK & Ireland
    [[-6, 50], [2, 51], [-2, 58], [-6, 57], [-10, 52], [-6, 50]],
    // Europe
    [[-9, 37], [-9, 43], [-2, 43], [-4, 48], [3, 51], [8, 54], [10, 57], [5, 61], [15, 69], [28, 71], [40, 67], [42, 55], [38, 46], [28, 41], [23, 37], [16, 38], [12, 44], [5, 43], [-5, 36], [-9, 37]],
    // Africa
    [[-17, 15], [-13, 28], [-5, 36], [10, 37], [25, 32], [33, 31], [43, 12], [51, 12], [41, -2], [40, -15], [33, -26], [20, -35], [14, -22], [12, -6], [9, 4], [-8, 5], [-17, 15]],
    // Madagascar
    [[44, -25], [47, -25], [50, -13], [47, -15], [44, -25]],
    // Eurasia / Asia
    [[28, 41], [42, 42], [42, 55], [40, 67], [65, 70], [105, 75], [140, 72], [176, 66], [162, 55], [141, 53], [135, 44], [129, 35], [122, 31], [120, 23], [109, 20], [104, 10], [100, 14], [96, 17], [89, 22], [80, 8], [72, 21], [66, 25], [56, 26], [59, 22], [44, 13], [35, 29], [36, 36], [28, 41]],
    // Japan
    [[130, 31], [136, 34], [141, 38], [145, 44], [141, 45], [136, 37], [130, 31]],
    // Indonesia / SE Islands
    [[96, 5], [105, -6], [115, -8], [120, -2], [116, 4], [106, -5], [96, 5]],
    [[131, -2], [141, -3], [150, -10], [142, -9], [131, -2]],
    // Australia
    [[114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [146, -19], [153, -28], [150, -37], [140, -38], [130, -32], [115, -34], [114, -22]],
    // New Zealand
    [[167, -46], [172, -43], [178, -37], [174, -35], [172, -41], [167, -46]],
  ];

  // Shared controller state
  let mounted = false;
  let containerEl = null;
  let stageEl = null;
  let followBtnEl = null;
  let badgeModeEl = null;
  let badgeCoordsEl = null;
  let loadingEl = null;

  let followSanta = false;
  let activeEngine = null; // 'amcharts' | 'fallback'
  let engineApi = null;
  let stops = [];
  let currentState = null;

  // ── UTILITIES ───────────────────────────────────────────────────────────────

  function normaliseIso(iso, stop) {
    if (!iso) return '';
    const code = String(iso).trim().toUpperCase();
    // Prevent North Pole placeholder 'NP' from lighting up Nepal
    if (
      stop &&
      (String(stop.id || '').toLowerCase().includes('north-pole') ||
        /north\s*pole/i.test(String(stop.city || '') + ' ' + String(stop.country || '')))
    ) {
      return '';
    }
    if (code === 'UK') return 'GB';
    return code;
  }

  function clampLat(lat, maxAbs = 84) {
    const n = Number(lat);
    if (!Number.isFinite(n)) return 0;
    return Math.max(-maxAbs, Math.min(maxAbs, n));
  }

  function wrapLng(lng) {
    let n = Number(lng);
    if (!Number.isFinite(n)) return 0;
    while (n > 180) n -= 360;
    while (n < -180) n += 360;
    return n;
  }

  function deltaLng(fromLng, toLng) {
    return ((toLng - fromLng + 540) % 360) - 180;
  }

  function formatCoords(lat, lng) {
    const la = Number(lat);
    const lo = Number(lng);
    if (!Number.isFinite(la) || !Number.isFinite(lo)) return '90.00° N, 0.00° E';
    const ns = la >= 0 ? 'N' : 'S';
    const ew = lo >= 0 ? 'E' : 'W';
    return `${Math.abs(la).toFixed(2)}° ${ns}, ${Math.abs(lo).toFixed(2)}° ${ew}`;
  }

  function getVisitedIsoSet(state) {
    const set = new Set();
    if (!state) return set;
    const raw = state.visitedIsos;
    if (raw) {
      const iterable = raw instanceof Set ? Array.from(raw) : Array.isArray(raw) ? raw : [];
      iterable.forEach((code) => {
        const norm = normaliseIso(code);
        if (norm && norm !== 'NP') set.add(norm);
      });
    }
    return set;
  }

  function getCurrentIso(state) {
    if (!state || !state.currentStop) return '';
    return normaliseIso(state.currentStop.iso, state.currentStop);
  }

  function findStopByIso(iso) {
    if (!iso || !stops.length) return null;
    const target = normaliseIso(iso);
    if (currentState?.currentStop && normaliseIso(currentState.currentStop.iso, currentState.currentStop) === target) {
      return currentState.currentStop;
    }
    if (currentState?.nextStop && normaliseIso(currentState.nextStop.iso, currentState.nextStop) === target) {
      return currentState.nextStop;
    }
    return stops.find((s) => normaliseIso(s.iso, s) === target) || null;
  }

  function dispatchSelectStop(stopId, iso) {
    const cleanIso = normaliseIso(iso);
    window.dispatchEvent(
      new CustomEvent('santa:selectStop', {
        detail: {
          stopId: stopId || null,
          iso: cleanIso || null,
        },
      })
    );
    try {
      window.SantaTracker?.playSfx?.('chime');
    } catch (_) {
      // Audio playback may be blocked before user gesture; ignore safely.
    }
  }

  /**
   * Compute ordered visited stop indices, golden flight trail coordinates,
   * and dashed cyan preview arc coordinates cleanly across all tracker modes.
   */
  function computeRouteGeometry(state, allStops) {
    const santaLat = clampLat(state?.lat ?? state?.currentStop?.lat ?? 84, 84);
    const santaLng = wrapLng(state?.lng ?? state?.currentStop?.lng ?? 0);
    const cur = state?.currentStop || null;
    const prev = state?.prevStop || null;
    const next = state?.nextStop || null;
    const visitedIsoSet = getVisitedIsoSet(state);

    const curIdx = cur ? allStops.findIndex((s) => s.id === cur.id) : -1;
    const prevIdx = prev ? allStops.findIndex((s) => s.id === prev.id) : -1;
    const nextIdx = next ? allStops.findIndex((s) => s.id === next.id) : -1;

    // Determine whether Santa is interpolated between currentStop -> nextStop
    // or between prevStop -> currentStop.
    let santaBetweenPrevAndCur = false;
    if (prev && cur && prev.id !== cur.id && next && next.id !== cur.id) {
      const vPrevCurLng = deltaLng(prev.lng, cur.lng);
      const vPrevCurLat = cur.lat - prev.lat;
      const vCurSantaLng = deltaLng(cur.lng, santaLng);
      const vCurSantaLat = santaLat - cur.lat;
      const vCurNextLng = deltaLng(cur.lng, next.lng);
      const vCurNextLat = next.lat - cur.lat;
      const dotNext = vCurSantaLng * vCurNextLng + vCurSantaLat * vCurNextLat;
      const dotBack = vCurSantaLng * -vPrevCurLng + vCurSantaLat * -vPrevCurLat;
      if (dotBack > 0.5 && dotNext < -0.5) {
        santaBetweenPrevAndCur = true;
      }
    }

    const visitedStopIds = new Set();
    const visitedCoords = [];

    const hasDeliveryRun = Boolean(state?.isLiveEve || state?.simMode || visitedIsoSet.size > 0);

    if (hasDeliveryRun && curIdx >= 0 && allStops.length > 0) {
      const endIdx = santaBetweenPrevAndCur && prevIdx >= 0 ? prevIdx : curIdx;
      for (let i = 0; i <= endIdx; i++) {
        const s = allStops[i];
        if (!s || !Number.isFinite(Number(s.lat)) || !Number.isFinite(Number(s.lng))) continue;
        visitedStopIds.add(s.id);
        visitedCoords.push([wrapLng(s.lng), clampLat(s.lat, 84)]);
      }
      // Append Santa's live interpolated point if distinct from last vertex
      const last = visitedCoords[visitedCoords.length - 1];
      if (!last || Math.abs(deltaLng(last[0], santaLng)) > 0.02 || Math.abs(last[1] - santaLat) > 0.02) {
        visitedCoords.push([santaLng, santaLat]);
      }
    } else {
      // North Pole Prep / Reindeer Test Flight: crisp short golden trail from prevStop -> Santa
      if (prev && Number.isFinite(Number(prev.lat)) && Number.isFinite(Number(prev.lng))) {
        visitedCoords.push([wrapLng(prev.lng), clampLat(prev.lat, 84)]);
      } else if (cur && Number.isFinite(Number(cur.lat)) && Number.isFinite(Number(cur.lng))) {
        visitedCoords.push([wrapLng(cur.lng), clampLat(cur.lat, 84)]);
      }
      const last = visitedCoords[visitedCoords.length - 1];
      if (!last || Math.abs(deltaLng(last[0], santaLng)) > 0.02 || Math.abs(last[1] - santaLat) > 0.02) {
        visitedCoords.push([santaLng, santaLat]);
      }
      // Still mark stops whose ISO is in visitedIsos
      allStops.forEach((s) => {
        const iso = normaliseIso(s.iso, s);
        if (iso && visitedIsoSet.has(iso)) visitedStopIds.add(s.id);
      });
    }

    // Dashed cyan preview arc to next stop (or currentStop if approaching it)
    const previewTarget = santaBetweenPrevAndCur && cur ? cur : next;
    const previewCoords = [];
    if (previewTarget && Number.isFinite(Number(previewTarget.lat)) && Number.isFinite(Number(previewTarget.lng))) {
      const targetLng = wrapLng(previewTarget.lng);
      const targetLat = clampLat(previewTarget.lat, 84);
      if (Math.abs(deltaLng(santaLng, targetLng)) > 0.02 || Math.abs(santaLat - targetLat) > 0.02) {
        previewCoords.push([santaLng, santaLat], [targetLng, targetLat]);
      }
    }

    return {
      santaLng,
      santaLat,
      curIdx,
      nextIdx,
      visitedStopIds,
      visitedCoords,
      previewCoords,
    };
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ── STYLES & HUD SHELL ──────────────────────────────────────────────────────

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${CONTAINER_ID} {
        position: relative;
        width: 100%;
        height: 490px;
        min-height: 360px;
        border-radius: inherit;
        overflow: hidden;
        background:
          radial-gradient(ellipse at 50% 30%, #131b3a 0%, #0a1026 58%, #060916 100%);
        box-shadow: inset 0 0 64px rgba(0, 238, 252, 0.06);
        user-select: none;
        -webkit-user-select: none;
        isolation: isolate;
      }

      #${CONTAINER_ID} .st-map-stars {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        background-image:
          radial-gradient(1px 1px at 8% 14%, rgba(248, 245, 253, 0.72), transparent),
          radial-gradient(1.2px 1.2px at 18% 72%, rgba(0, 238, 252, 0.55), transparent),
          radial-gradient(1px 1px at 26% 24%, rgba(251, 191, 36, 0.65), transparent),
          radial-gradient(1px 1px at 38% 82%, rgba(248, 245, 253, 0.55), transparent),
          radial-gradient(1.4px 1.4px at 51% 12%, rgba(248, 245, 253, 0.75), transparent),
          radial-gradient(1px 1px at 64% 68%, rgba(251, 191, 36, 0.52), transparent),
          radial-gradient(1.2px 1.2px at 74% 20%, rgba(0, 238, 252, 0.58), transparent),
          radial-gradient(1px 1px at 84% 78%, rgba(248, 245, 253, 0.65), transparent),
          radial-gradient(1.2px 1.2px at 92% 34%, rgba(251, 191, 36, 0.6), transparent),
          radial-gradient(1px 1px at 44% 48%, rgba(248, 245, 253, 0.4), transparent),
          radial-gradient(1px 1px at 61% 36%, rgba(248, 245, 253, 0.45), transparent),
          radial-gradient(1px 1px at 14% 46%, rgba(248, 245, 253, 0.42), transparent);
        opacity: 0.78;
        animation: stMapStarTwinkle 5.5s ease-in-out infinite alternate;
      }

      @keyframes stMapStarTwinkle {
        0% { opacity: 0.55; }
        100% { opacity: 0.92; }
      }

      #${STAGE_ID} {
        position: relative;
        z-index: 1;
        width: 100%;
        height: 100%;
      }

      #${CONTAINER_ID} .st-map-hud-tl {
        position: absolute;
        top: 12px;
        left: 12px;
        z-index: 5;
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 8px 12px;
        border-radius: 12px;
        background: rgba(11, 14, 28, 0.78);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(248, 245, 253, 0.12);
        pointer-events: none;
        max-width: calc(100% - 170px);
      }

      #${CONTAINER_ID} .st-map-radar-row {
        display: flex;
        align-items: center;
        gap: 7px;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #f8f5fd;
      }

      #${CONTAINER_ID} .st-map-radar-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: #ff2e63;
        box-shadow: 0 0 10px rgba(255, 46, 99, 0.85);
        flex-shrink: 0;
        animation: stMapDotPulse 1.6s ease-in-out infinite;
      }

      #${CONTAINER_ID} .st-map-radar-dot.is-sim {
        background: #00eefc;
        box-shadow: 0 0 10px rgba(0, 238, 252, 0.85);
      }

      #${CONTAINER_ID} .st-map-radar-dot.is-prep {
        background: #fbbf24;
        box-shadow: 0 0 10px rgba(251, 191, 36, 0.85);
      }

      @keyframes stMapDotPulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.35); opacity: 0.6; }
      }

      #${CONTAINER_ID} .st-map-coords {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.72rem;
        color: #00eefc;
        letter-spacing: 0.02em;
      }

      #${CONTAINER_ID} .st-map-hud-tr {
        position: absolute;
        top: 12px;
        right: 12px;
        z-index: 6;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
      }

      #${CONTAINER_ID} .st-map-follow-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 13px;
        border-radius: 999px;
        border: 1px solid rgba(251, 191, 36, 0.42);
        background: rgba(14, 17, 34, 0.86);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        color: #f8f5fd;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease, transform 0.15s ease;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
      }

      #${CONTAINER_ID} .st-map-follow-btn:hover {
        border-color: #fbbf24;
        background: rgba(27, 29, 54, 0.95);
        transform: translateY(-1px);
      }

      #${CONTAINER_ID} .st-map-follow-btn.is-active {
        border-color: #22c55e;
        background: linear-gradient(135deg, rgba(22, 101, 52, 0.92), rgba(20, 83, 45, 0.92));
        color: #ffffff;
        box-shadow: 0 0 18px rgba(34, 197, 94, 0.38);
      }

      #${CONTAINER_ID} .st-map-follow-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #fbbf24;
        transition: background 0.2s ease, box-shadow 0.2s ease;
      }

      #${CONTAINER_ID} .st-map-follow-btn.is-active .st-map-follow-dot {
        background: #4ade80;
        box-shadow: 0 0 8px #4ade80;
      }

      #${CONTAINER_ID} .st-map-zoom-group {
        display: flex;
        flex-direction: column;
        gap: 4px;
        background: rgba(11, 14, 28, 0.82);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(248, 245, 253, 0.14);
        border-radius: 12px;
        padding: 4px;
      }

      #${CONTAINER_ID} .st-map-icon-btn {
        width: 34px;
        height: 34px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: #f8f5fd;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 1rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
      }

      #${CONTAINER_ID} .st-map-icon-btn:hover {
        background: rgba(251, 191, 36, 0.18);
        color: #fbbf24;
      }

      #${CONTAINER_ID} .st-map-legend {
        position: absolute;
        bottom: 12px;
        left: 12px;
        z-index: 5;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px 14px;
        padding: 7px 12px;
        border-radius: 10px;
        background: rgba(11, 14, 28, 0.78);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(248, 245, 253, 0.12);
        font-family: 'Manrope', sans-serif;
        font-size: 0.72rem;
        color: rgba(248, 245, 253, 0.88);
        pointer-events: none;
      }

      #${CONTAINER_ID} .st-map-legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
      }

      #${CONTAINER_ID} .st-map-swatch {
        width: 10px;
        height: 10px;
        border-radius: 3px;
        display: inline-block;
        flex-shrink: 0;
      }

      #${CONTAINER_ID} .st-map-swatch--visited {
        background: #166534;
        border: 1px solid #22c55e;
      }

      #${CONTAINER_ID} .st-map-swatch--current {
        background: #ff2e63;
        border: 1px solid #fbbf24;
        box-shadow: 0 0 6px rgba(255, 46, 99, 0.7);
      }

      #${CONTAINER_ID} .st-map-swatch--upcoming {
        background: #1b1d2e;
        border: 1px solid #48507a;
      }

      #${CONTAINER_ID} .st-map-swatch--trail {
        width: 16px;
        height: 2px;
        border-radius: 2px;
        background: #fbbf24;
      }

      #${CONTAINER_ID} .st-map-swatch--next {
        width: 16px;
        height: 0;
        border-top: 2px dashed #00eefc;
      }

      #${CONTAINER_ID} .st-map-loading {
        position: absolute;
        inset: 0;
        z-index: 4;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
      }

      #${CONTAINER_ID} .st-map-loading-pill {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 10px 18px;
        border-radius: 999px;
        background: rgba(14, 17, 34, 0.88);
        border: 1px solid rgba(251, 191, 36, 0.35);
        color: #f8f5fd;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.84rem;
        font-weight: 600;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.4);
      }

      #${CONTAINER_ID} .st-map-spinner {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        border: 2px solid rgba(251, 191, 36, 0.28);
        border-top-color: #fbbf24;
        animation: stMapSpin 0.85s linear infinite;
      }

      @keyframes stMapSpin {
        to { transform: rotate(360deg); }
      }

      #${CONTAINER_ID} .st-map-fallback-tooltip {
        position: absolute;
        z-index: 7;
        pointer-events: none;
        padding: 8px 11px;
        border-radius: 10px;
        background: rgba(14, 17, 34, 0.95);
        border: 1px solid rgba(251, 191, 36, 0.55);
        color: #f8f5fd;
        font-family: 'Manrope', sans-serif;
        font-size: 0.76rem;
        line-height: 1.38;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
        max-width: 220px;
        transform: translate(-50%, calc(-100% - 12px));
        opacity: 0;
        transition: opacity 0.14s ease;
      }

      #${CONTAINER_ID} .st-map-fallback-tooltip.is-visible {
        opacity: 1;
      }

      #${CONTAINER_ID} .st-map-fallback-tooltip strong {
        display: block;
        color: #fbbf24;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.8rem;
        margin-bottom: 2px;
      }

      #${CONTAINER_ID} .st-map-fallback-tooltip em {
        color: #00eefc;
        font-style: normal;
      }

      @media (max-width: 640px) {
        #${CONTAINER_ID} {
          height: 370px;
          min-height: 330px;
          border-radius: 14px;
        }
        #${CONTAINER_ID} .st-map-hud-tl {
          top: 8px;
          left: 8px;
          padding: 6px 9px;
          max-width: calc(100% - 148px);
        }
        #${CONTAINER_ID} .st-map-radar-row {
          font-size: 0.64rem;
        }
        #${CONTAINER_ID} .st-map-coords {
          font-size: 0.65rem;
        }
        #${CONTAINER_ID} .st-map-hud-tr {
          top: 8px;
          right: 8px;
          gap: 6px;
        }
        #${CONTAINER_ID} .st-map-follow-btn {
          padding: 6px 10px;
          font-size: 0.72rem;
        }
        #${CONTAINER_ID} .st-map-icon-btn {
          width: 30px;
          height: 30px;
          font-size: 0.92rem;
        }
        #${CONTAINER_ID} .st-map-legend {
          bottom: 8px;
          left: 8px;
          right: 8px;
          padding: 5px 9px;
          gap: 6px 10px;
          font-size: 0.66rem;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        #${CONTAINER_ID} .st-map-stars,
        #${CONTAINER_ID} .st-map-radar-dot,
        #${CONTAINER_ID} .st-map-spinner {
          animation: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function buildShell(rootEl) {
    rootEl.innerHTML = `
      <div class="st-map-stars" aria-hidden="true"></div>
      <div id="${STAGE_ID}" role="region" aria-label="Santa live flight path world map"></div>
      <div class="st-map-loading" data-st-loading>
        <div class="st-map-loading-pill">
          <span class="st-map-spinner" aria-hidden="true"></span>
          <span>Initialising Sleigh Radar…</span>
        </div>
      </div>
      <div class="st-map-hud-tl" aria-live="polite">
        <div class="st-map-radar-row">
          <span class="st-map-radar-dot" data-st-dot aria-hidden="true"></span>
          <span data-st-mode>North Pole Radar</span>
        </div>
        <div class="st-map-coords" data-st-coords>90.00° N, 0.00° E</div>
      </div>
      <div class="st-map-hud-tr">
        <button type="button" class="st-map-follow-btn" data-st-follow aria-pressed="false" title="Automatically track Santa's sleigh">
          <span class="st-map-follow-dot" aria-hidden="true"></span>
          <span>Follow Santa</span>
        </button>
        <div class="st-map-zoom-group" role="group" aria-label="Map zoom controls">
          <button type="button" class="st-map-icon-btn" data-st-zoom="in" aria-label="Zoom in" title="Zoom in">+</button>
          <button type="button" class="st-map-icon-btn" data-st-zoom="out" aria-label="Zoom out" title="Zoom out">&minus;</button>
          <button type="button" class="st-map-icon-btn" data-st-zoom="reset" aria-label="Reset world view" title="Reset world view">&#x27F2;</button>
        </div>
      </div>
      <div class="st-map-legend" aria-hidden="true">
        <span class="st-map-legend-item"><span class="st-map-swatch st-map-swatch--visited"></span>Visited</span>
        <span class="st-map-legend-item"><span class="st-map-swatch st-map-swatch--current"></span>Current</span>
        <span class="st-map-legend-item"><span class="st-map-swatch st-map-swatch--upcoming"></span>Upcoming</span>
        <span class="st-map-legend-item"><span class="st-map-swatch st-map-swatch--trail"></span>Flight Path</span>
        <span class="st-map-legend-item"><span class="st-map-swatch st-map-swatch--next"></span>Next Stop</span>
      </div>
    `;

    stageEl = rootEl.querySelector(`#${STAGE_ID}`);
    loadingEl = rootEl.querySelector('[data-st-loading]');
    followBtnEl = rootEl.querySelector('[data-st-follow]');
    badgeModeEl = rootEl.querySelector('[data-st-mode]');
    badgeCoordsEl = rootEl.querySelector('[data-st-coords]');

    followBtnEl.addEventListener('click', () => {
      setFollowSanta(!followSanta, true);
      try {
        window.SantaTracker?.playSfx?.('pop');
      } catch (_) {}
    });

    rootEl.querySelector('[data-st-zoom="in"]').addEventListener('click', () => {
      engineApi?.zoomIn?.();
    });
    rootEl.querySelector('[data-st-zoom="out"]').addEventListener('click', () => {
      engineApi?.zoomOut?.();
    });
    rootEl.querySelector('[data-st-zoom="reset"]').addEventListener('click', () => {
      setFollowSanta(false, false);
      engineApi?.resetView?.();
    });
  }

  function hideLoading() {
    if (loadingEl) {
      loadingEl.remove();
      loadingEl = null;
    }
  }

  function setFollowSanta(enabled, recenterNow) {
    followSanta = Boolean(enabled);
    if (followBtnEl) {
      followBtnEl.classList.toggle('is-active', followSanta);
      followBtnEl.setAttribute('aria-pressed', followSanta ? 'true' : 'false');
    }
    if (followSanta && recenterNow && currentState) {
      engineApi?.focusSanta?.(currentState, true);
    }
  }

  function updateHud(state) {
    if (!state || !containerEl) return;
    const dotEl = containerEl.querySelector('[data-st-dot]');
    if (badgeModeEl) {
      if (state.isLiveEve && !state.simMode) {
        badgeModeEl.textContent = 'Live Christmas Eve Radar';
      } else if (state.simMode) {
        badgeModeEl.textContent = 'Time-Travel Radar';
      } else {
        badgeModeEl.textContent = 'North Pole Test Radar';
      }
    }
    if (dotEl) {
      dotEl.classList.toggle('is-sim', Boolean(state.simMode));
      dotEl.classList.toggle('is-prep', !state.isLiveEve && !state.simMode);
    }
    if (badgeCoordsEl) {
      const lat = state.lat ?? state.currentStop?.lat ?? 90;
      const lng = state.lng ?? state.currentStop?.lng ?? 0;
      badgeCoordsEl.textContent = formatCoords(lat, lng);
    }
  }

  // ── AMCHARTS 5 DYNAMIC LOADER (matching igaming-compliance.js) ──────────────

  function loadScript(src, timeoutMs = 8500) {
    return new Promise((resolve, reject) => {
      // Avoid duplicate script tags if already present
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing && existing.dataset.loaded === 'true') {
        resolve();
        return;
      }

      const s = document.createElement('script');
      s.src = src;
      s.async = true;

      let settled = false;
      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(new Error(`Timeout loading ${src}`));
      }, timeoutMs);

      s.onload = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        s.dataset.loaded = 'true';
        resolve();
      };
      s.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        reject(new Error(`Failed to load ${src}`));
      };

      document.head.appendChild(s);
    });
  }

  async function loadAmCharts() {
    if (typeof am5 === 'undefined') {
      await loadScript(AMCHARTS_URLS.index);
    }
    await Promise.all([
      typeof am5map === 'undefined' ? loadScript(AMCHARTS_URLS.map) : Promise.resolve(),
      typeof am5geodata_worldLow === 'undefined' ? loadScript(AMCHARTS_URLS.geodata) : Promise.resolve(),
      typeof am5themes_Animated === 'undefined' ? loadScript(AMCHARTS_URLS.animated) : Promise.resolve(),
    ]);
    if (typeof am5 === 'undefined' || typeof am5map === 'undefined' || typeof am5geodata_worldLow === 'undefined') {
      throw new Error('amCharts 5 globals unavailable after script load');
    }
  }

  // ── ENGINE 1: AMCHARTS 5 WORLD MAP ──────────────────────────────────────────

  function initAmChartsEngine() {
    const root = am5.Root.new(STAGE_ID);

    if (!REDUCED_MOTION && typeof am5themes_Animated !== 'undefined') {
      root.setThemes([am5themes_Animated.new(root)]);
    }

    // Subtle crisp chart container
    const chart = root.container.children.push(
      am5map.MapChart.new(root, {
        panX: 'rotateX',
        panY: 'translateY',
        wheelY: 'zoom',
        projection: am5map.geoNaturalEarth1(),
        minZoomLevel: 1,
        maxZoomLevel: 8,
        homeZoomLevel: 1,
        homeGeoPoint: { longitude: 12, latitude: 18 },
        paddingLeft: 0,
        paddingRight: 0,
        paddingTop: 0,
        paddingBottom: 0,
      })
    );

    // Transparent ocean fill so our starry midnight-navy backdrop shows through
    chart.chartContainer.set(
      'background',
      am5.Rectangle.new(root, {
        fill: am5.color(0x0a0f22),
        fillOpacity: 0,
      })
    );

    // Pause Follow Santa cleanly if the user manually drags the map
    let pointerDownPos = null;
    stageEl.addEventListener(
      'pointerdown',
      (e) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
      },
      { passive: true }
    );
    stageEl.addEventListener(
      'pointermove',
      (e) => {
        if (!pointerDownPos || !followSanta) return;
        const dx = e.clientX - pointerDownPos.x;
        const dy = e.clientY - pointerDownPos.y;
        if (dx * dx + dy * dy > 100) {
          pointerDownPos = null;
          setFollowSanta(false, false);
        }
      },
      { passive: true }
    );
    window.addEventListener(
      'pointerup',
      () => {
        pointerDownPos = null;
      },
      { passive: true }
    );

    // 1. Subtle starry graticule grid
    const graticuleSeries = chart.series.push(
      am5map.GraticuleSeries.new(root, {
        step: 20,
      })
    );
    graticuleSeries.mapLines.template.setAll({
      stroke: am5.color(COLORS.graticule),
      strokeOpacity: 0.2,
      strokeWidth: 0.75,
      strokeDasharray: [2, 4],
      interactive: false,
    });

    // Shared dark festive tooltip factory
    function createFestiveTooltip(borderColorHex) {
      const tip = am5.Tooltip.new(root, {
        getFillFromSprite: false,
        autoTextColor: false,
        pointerOrientation: 'vertical',
        dy: -6,
      });
      tip.get('background').setAll({
        fill: am5.color(COLORS.tooltipBg),
        fillOpacity: 0.96,
        stroke: am5.color(borderColorHex),
        strokeWidth: 1,
        strokeOpacity: 0.75,
        cornerRadius: 10,
      });
      tip.label.setAll({
        fill: am5.color(COLORS.textLight),
        fontSize: 12,
        fontFamily: 'Manrope, sans-serif',
        lineHeight: 1.4,
      });
      return tip;
    }

    // 2. Country polygons
    const polygonSeries = chart.series.push(
      am5map.MapPolygonSeries.new(root, {
        geoJSON: am5geodata_worldLow,
        exclude: ['AQ'],
      })
    );

    const countryTooltip = createFestiveTooltip(COLORS.gold);
    polygonSeries.set('tooltip', countryTooltip);

    polygonSeries.mapPolygons.template.setAll({
      tooltipText: '{name}',
      interactive: true,
      cursorOverStyle: 'pointer',
      fill: am5.color(COLORS.upcomingFill),
      stroke: am5.color(COLORS.upcomingStroke),
      strokeWidth: 0.6,
    });

    polygonSeries.mapPolygons.template.adapters.add('tooltipText', (text, target) => {
      const ctx = target.dataItem?.dataContext;
      if (!ctx) return text;
      const iso = normaliseIso(ctx.id);
      const curIso = getCurrentIso(currentState);
      const visitedSet = getVisitedIsoSet(currentState);
      const matchedStop = findStopByIso(iso);

      let statusLine = 'Upcoming stop';
      if (iso && iso === curIso) {
        statusLine = 'Santa is visiting right now!';
      } else if (iso && visitedSet.has(iso)) {
        statusLine = 'Visited by Santa';
      }

      if (matchedStop) {
        return `[bold #fbbf24]${matchedStop.flag ? matchedStop.flag + ' ' : ''}${ctx.name}[/]\n${matchedStop.city} · [#00eefc]${statusLine}[/]`;
      }
      return `[bold #fbbf24]${ctx.name}[/]\n[#b8bdd4]${statusLine}[/]`;
    });

    polygonSeries.mapPolygons.template.states.create('hover', {
      stroke: am5.color(COLORS.hoverStroke),
      strokeWidth: 1.5,
      fillOpacity: 0.92,
    });

    polygonSeries.mapPolygons.template.events.on('click', (e) => {
      const ctx = e.target.dataItem?.dataContext;
      if (!ctx || !ctx.id) return;
      const iso = normaliseIso(ctx.id);
      const matchedStop = findStopByIso(iso);
      dispatchSelectStop(matchedStop ? matchedStop.id : null, iso);
    });

    // 3. Visited golden flight path (soft aura + crisp golden core)
    const visitedGlowSeries = chart.series.push(am5map.MapLineSeries.new(root, {}));
    visitedGlowSeries.mapLines.template.setAll({
      stroke: am5.color(COLORS.gold),
      strokeWidth: 6.5,
      strokeOpacity: 0.16,
      interactive: false,
    });

    const visitedLineSeries = chart.series.push(am5map.MapLineSeries.new(root, {}));
    visitedLineSeries.mapLines.template.setAll({
      stroke: am5.color(COLORS.gold),
      strokeWidth: 2.3,
      strokeOpacity: 0.92,
      interactive: false,
    });

    // 4. Dashed cyan preview arc to next stop
    const previewLineSeries = chart.series.push(am5map.MapLineSeries.new(root, {}));
    previewLineSeries.mapLines.template.setAll({
      stroke: am5.color(COLORS.cyan),
      strokeWidth: 2.2,
      strokeOpacity: 0.88,
      strokeDasharray: [6, 5],
      interactive: false,
    });

    // 5. Clickable city stop pins
    const stopPointSeries = chart.series.push(
      am5map.MapPointSeries.new(root, {
        longitudeField: 'longitude',
        latitudeField: 'latitude',
      })
    );
    const stopTooltip = createFestiveTooltip(COLORS.cyan);
    stopPointSeries.set('tooltip', stopTooltip);

    const stopBulletMap = new Map();

    stopPointSeries.bullets.push((bulletRoot, _series, dataItem) => {
      const ctx = dataItem.dataContext || {};
      const container = am5.Container.new(bulletRoot, {
        cursorOverStyle: 'pointer',
        interactive: true,
        interactiveChildren: false,
        tooltipText: `[bold #fbbf24]${ctx.flag ? ctx.flag + ' ' : ''}${ctx.city || ''}, ${ctx.country || ''}[/]\n[#00eefc]“${ctx.greeting || 'Merry Christmas!'}”[/]`,
      });

      // Invisible generous hit area for easy touch & mouse hover/clicking
      container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 11,
          fill: am5.color(0x000000),
          fillOpacity: 0,
          centerX: am5.p50,
          centerY: am5.p50,
        })
      );

      const halo = container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 7,
          fill: am5.color(COLORS.gold),
          fillOpacity: 0.16,
          stroke: am5.color(COLORS.gold),
          strokeOpacity: 0.4,
          strokeWidth: 1,
          centerX: am5.p50,
          centerY: am5.p50,
        })
      );

      const dot = container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 3.6,
          fill: am5.color(0xdbe2f4),
          stroke: am5.color(0x0a0f22),
          strokeWidth: 1.2,
          centerX: am5.p50,
          centerY: am5.p50,
        })
      );

      container.events.on('click', () => {
        dispatchSelectStop(ctx.id, ctx.iso);
      });

      if (ctx.id) {
        stopBulletMap.set(ctx.id, { dot, halo, container });
      }

      return am5.Bullet.new(bulletRoot, {
        sprite: container,
      });
    });

    // 6. Animated Santa Sleigh marker (single persistent dataItem updated in-place)
    const santaPointSeries = chart.series.push(
      am5map.MapPointSeries.new(root, {
        longitudeField: 'longitude',
        latitudeField: 'latitude',
      })
    );
    const santaTooltip = createFestiveTooltip(COLORS.crimson);
    santaPointSeries.set('tooltip', santaTooltip);

    let santaBadgeContainer = null;

    santaPointSeries.bullets.push((bulletRoot) => {
      const container = am5.Container.new(bulletRoot, {
        cursorOverStyle: 'pointer',
        interactive: true,
        interactiveChildren: false,
        tooltipText: '[bold #fbbf24]Santa’s Sleigh[/]\nTracking live across the globe',
      });
      santaBadgeContainer = container;

      // Pulsing outer crimson radar ring
      const pulseOuter = container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 11,
          fill: am5.color(COLORS.crimson),
          fillOpacity: 0.28,
          stroke: am5.color(COLORS.crimson),
          strokeWidth: 1.6,
          strokeOpacity: 0.85,
          centerX: am5.p50,
          centerY: am5.p50,
        })
      );

      // Pulsing inner golden radar ring
      const pulseGold = container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 9,
          fill: am5.color(COLORS.gold),
          fillOpacity: 0.2,
          stroke: am5.color(COLORS.gold),
          strokeWidth: 1.4,
          strokeOpacity: 0.9,
          centerX: am5.p50,
          centerY: am5.p50,
        })
      );

      if (!REDUCED_MOTION) {
        pulseOuter.animate({
          key: 'scale',
          from: 1,
          to: 3.4,
          duration: 2100,
          easing: am5.ease.out(am5.ease.cubic),
          loops: Infinity,
        });
        pulseOuter.animate({
          key: 'opacity',
          from: 0.85,
          to: 0,
          duration: 2100,
          easing: am5.ease.out(am5.ease.cubic),
          loops: Infinity,
        });

        // Staggered second golden pulse
        window.setTimeout(() => {
          if (bulletRoot.isDisposed()) return;
          pulseGold.animate({
            key: 'scale',
            from: 1,
            to: 2.7,
            duration: 2100,
            easing: am5.ease.out(am5.ease.cubic),
            loops: Infinity,
          });
          pulseGold.animate({
            key: 'opacity',
            from: 0.9,
            to: 0,
            duration: 2100,
            easing: am5.ease.out(am5.ease.cubic),
            loops: Infinity,
          });
        }, 900);
      }

      // Main glowing sleigh badge
      container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 15,
          fill: am5.color(0x1f0b1d),
          stroke: am5.color(COLORS.gold),
          strokeWidth: 2.2,
          centerX: am5.p50,
          centerY: am5.p50,
          shadowColor: am5.color(COLORS.crimson),
          shadowBlur: 14,
          shadowOpacity: 0.75,
        })
      );

      // Sleigh emoji inside badge
      container.children.push(
        am5.Label.new(bulletRoot, {
          text: '🛷',
          fontSize: 15,
          centerX: am5.p50,
          centerY: am5.p50,
          dy: -1,
        })
      );

      // Rudolph bright nose beacon dot on the leading edge of the badge
      container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 3.2,
          fill: am5.color(COLORS.crimson),
          stroke: am5.color(0xffffff),
          strokeWidth: 0.8,
          x: 13,
          y: -8,
          centerX: am5.p50,
          centerY: am5.p50,
        })
      );

      // Compact "SANTA" floating tag underneath
      container.children.push(
        am5.Label.new(bulletRoot, {
          text: 'SANTA',
          fontSize: 9,
          fontWeight: '700',
          fontFamily: 'Space Grotesk, sans-serif',
          fill: am5.color(0x0a0f22),
          centerX: am5.p50,
          y: 19,
          paddingTop: 2,
          paddingBottom: 2,
          paddingLeft: 5,
          paddingRight: 5,
          background: am5.RoundedRectangle.new(bulletRoot, {
            fill: am5.color(COLORS.gold),
            cornerRadiusTL: 5,
            cornerRadiusTR: 5,
            cornerRadiusBL: 5,
            cornerRadiusBR: 5,
          }),
        })
      );

      container.events.on('click', () => {
        const cur = currentState?.currentStop;
        dispatchSelectStop(cur?.id || null, cur?.iso || null);
      });

      return am5.Bullet.new(bulletRoot, {
        sprite: container,
      });
    });

    // Create Santa's single persistent point dataItem
    santaPointSeries.data.setAll([
      {
        longitude: 0,
        latitude: 84,
      },
    ]);
    const santaDataItem = santaPointSeries.dataItems[0];

    // State diff caches to avoid unnecessary redraws on 1-second ticks
    let polygonsReady = false;
    let lastStopsSignature = '';
    let lastCountryColorKey = '';
    let lastPinStatusKey = '';
    let lastRouteKey = '';
    let lastSantaLng = null;
    let lastSantaLat = null;
    let lastFollowFocusLng = null;
    let lastFollowFocusLat = null;

    function syncStopsIfNeeded(list) {
      if (!Array.isArray(list) || !list.length) return;
      const sig = list.map((s) => s.id).join(',');
      if (sig === lastStopsSignature) return;
      lastStopsSignature = sig;
      stopBulletMap.clear();
      const pinData = list
        .filter((s) => Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng)))
        .map((s) => ({
          id: s.id,
          iso: normaliseIso(s.iso, s),
          city: s.city || s.country || s.id,
          country: s.country || '',
          flag: s.flag || '',
          greeting: s.greeting || 'Merry Christmas!',
          longitude: wrapLng(s.lng),
          latitude: clampLat(s.lat, 84),
        }));
      stopPointSeries.data.setAll(pinData);
      lastPinStatusKey = '';
    }

    function applyCountryColours(state, force) {
      if (!polygonsReady) return;
      const curIso = getCurrentIso(state);
      const visitedSet = getVisitedIsoSet(state);
      const key = `${curIso}|${Array.from(visitedSet).sort().join(',')}`;
      if (!force && key === lastCountryColorKey) return;
      lastCountryColorKey = key;

      polygonSeries.mapPolygons.each((polygon) => {
        const iso = normaliseIso(polygon.dataItem?.dataContext?.id);
        if (!iso) return;
        if (iso === curIso) {
          polygon.setAll({
            fill: am5.color(COLORS.currentFill),
            stroke: am5.color(COLORS.currentStroke),
            strokeWidth: 1.75,
          });
        } else if (visitedSet.has(iso)) {
          polygon.setAll({
            fill: am5.color(COLORS.visitedFill),
            stroke: am5.color(COLORS.visitedStroke),
            strokeWidth: 0.95,
          });
        } else {
          polygon.setAll({
            fill: am5.color(COLORS.upcomingFill),
            stroke: am5.color(COLORS.upcomingStroke),
            strokeWidth: 0.6,
          });
        }
      });
    }

    function applyStopPinColours(state, visitedStopIds) {
      const curId = state?.currentStop?.id || '';
      const nextId = state?.nextStop?.id || '';
      const key = `${curId}|${nextId}|${visitedStopIds.size}`;
      if (key === lastPinStatusKey) return;
      lastPinStatusKey = key;

      stopBulletMap.forEach((refs, id) => {
        if (id === curId) {
          refs.dot.setAll({
            radius: 5.2,
            fill: am5.color(COLORS.crimson),
            stroke: am5.color(COLORS.gold),
            strokeWidth: 1.8,
          });
          refs.halo.setAll({
            radius: 10,
            fill: am5.color(COLORS.crimson),
            fillOpacity: 0.28,
            stroke: am5.color(COLORS.gold),
            strokeOpacity: 0.8,
          });
        } else if (id === nextId) {
          refs.dot.setAll({
            radius: 4.4,
            fill: am5.color(COLORS.cyan),
            stroke: am5.color(0x0a0f22),
            strokeWidth: 1.3,
          });
          refs.halo.setAll({
            radius: 9,
            fill: am5.color(COLORS.cyan),
            fillOpacity: 0.22,
            stroke: am5.color(COLORS.cyan),
            strokeOpacity: 0.72,
          });
        } else if (visitedStopIds.has(id)) {
          refs.dot.setAll({
            radius: 4,
            fill: am5.color(COLORS.emerald),
            stroke: am5.color(COLORS.gold),
            strokeWidth: 1.1,
          });
          refs.halo.setAll({
            radius: 7.5,
            fill: am5.color(COLORS.emerald),
            fillOpacity: 0.18,
            stroke: am5.color(COLORS.gold),
            strokeOpacity: 0.45,
          });
        } else {
          refs.dot.setAll({
            radius: 3.1,
            fill: am5.color(0xcbd5f5),
            stroke: am5.color(0x0a0f22),
            strokeWidth: 1,
          });
          refs.halo.setAll({
            radius: 5.8,
            fill: am5.color(0x94a3b8),
            fillOpacity: 0.12,
            stroke: am5.color(0x64748b),
            strokeOpacity: 0.35,
          });
        }
      });
    }

    function updateRouteLines(route) {
      const vLen = route.visitedCoords.length;
      const pLen = route.previewCoords.length;
      const lastV = vLen ? route.visitedCoords[vLen - 1] : [0, 0];
      const lastP = pLen ? route.previewCoords[pLen - 1] : [0, 0];
      const key = `${vLen}:${lastV[0].toFixed(2)},${lastV[1].toFixed(2)}|${pLen}:${lastP[0].toFixed(2)},${lastP[1].toFixed(2)}`;
      if (key === lastRouteKey) return;
      lastRouteKey = key;

      if (vLen >= 2) {
        const lineData = [
          {
            geometry: {
              type: 'LineString',
              coordinates: route.visitedCoords,
            },
          },
        ];
        visitedGlowSeries.data.setAll(lineData);
        visitedLineSeries.data.setAll(lineData);
      } else {
        visitedGlowSeries.data.setAll([]);
        visitedLineSeries.data.setAll([]);
      }

      if (pLen >= 2) {
        previewLineSeries.data.setAll([
          {
            geometry: {
              type: 'LineString',
              coordinates: route.previewCoords,
            },
          },
        ]);
      } else {
        previewLineSeries.data.setAll([]);
      }
    }

    function updateSantaMarker(state, route) {
      const { santaLng, santaLat } = route;
      const moved =
        lastSantaLng === null ||
        Math.abs(deltaLng(lastSantaLng, santaLng)) > 0.005 ||
        Math.abs(lastSantaLat - santaLat) > 0.005;

      if (moved && santaDataItem) {
        santaDataItem.set('longitude', santaLng);
        santaDataItem.set('latitude', santaLat);
        santaDataItem.set('geometry', {
          type: 'Point',
          coordinates: [santaLng, santaLat],
        });
        if (typeof santaPointSeries.markDirtyValues === 'function') {
          santaPointSeries.markDirtyValues();
        }
        santaPointSeries.markDirty();
        lastSantaLng = santaLng;
        lastSantaLat = santaLat;
      }

      if (santaBadgeContainer) {
        const cur = state?.currentStop;
        const next = state?.nextStop;
        const here = cur ? `${cur.flag ? cur.flag + ' ' : ''}${cur.city}, ${cur.country}` : 'North Pole Skies';
        const heading = next ? `\nNext: [#00eefc]${next.flag ? next.flag + ' ' : ''}${next.city}[/]` : '';
        santaBadgeContainer.set('tooltipText', `[bold #fbbf24]Santa’s Sleigh[/]\n${here}${heading}`);
      }
    }

    function focusSanta(state, force) {
      const lng = wrapLng(state?.lng ?? state?.currentStop?.lng ?? 0);
      const lat = clampLat(state?.lat ?? state?.currentStop?.lat ?? 20, 78);
      if (
        !force &&
        lastFollowFocusLng !== null &&
        Math.abs(deltaLng(lastFollowFocusLng, lng)) < 0.25 &&
        Math.abs(lastFollowFocusLat - lat) < 0.25
      ) {
        return;
      }
      lastFollowFocusLng = lng;
      lastFollowFocusLat = lat;
      const targetZoom = Math.max(chart.get('zoomLevel') || 1, 2.2);
      chart.zoomToGeoPoint({ longitude: lng, latitude: lat }, targetZoom, true);
    }

    polygonSeries.events.on('datavalidated', () => {
      polygonsReady = true;
      if (currentState) {
        applyCountryColours(currentState, true);
      }
    });

    // Ensure stop pins sync once ready
    if (stops.length) {
      syncStopsIfNeeded(stops);
    }

    return {
      update(state, allStops) {
        if (root.isDisposed()) return;
        syncStopsIfNeeded(allStops);
        const route = computeRouteGeometry(state, allStops);
        applyCountryColours(state, false);
        applyStopPinColours(state, route.visitedStopIds);
        updateRouteLines(route);
        updateSantaMarker(state, route);
        if (followSanta) {
          focusSanta(state, false);
        }
      },
      focusSanta,
      zoomIn() {
        if (!root.isDisposed()) chart.zoomIn();
      },
      zoomOut() {
        if (!root.isDisposed()) chart.zoomOut();
      },
      resetView() {
        if (!root.isDisposed()) chart.goHome();
      },
    };
  }

  // ── ENGINE 2: FALLBACK INTERACTIVE CANVAS WORLD RADAR MAP ───────────────────

  function initFallbackRadarEngine() {
    stageEl.innerHTML = '';

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.cursor = 'grab';
    canvas.setAttribute('aria-label', 'Interactive Santa World Radar Map');
    stageEl.appendChild(canvas);

    const tooltipEl = document.createElement('div');
    tooltipEl.className = 'st-map-fallback-tooltip';
    containerEl.appendChild(tooltipEl);

    const ctx = canvas.getContext('2d');
    let width = 800;
    let height = 460;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Camera state (pan in normalised world coords, zoom 1..6)
    let zoom = 1;
    let centerLng = 10;
    let centerLat = 15;
    let routeCache = null;
    let hoveredStop = null;
    let rafId = null;

    function resize() {
      const rect = stageEl.getBoundingClientRect();
      width = Math.max(280, Math.round(rect.width));
      height = Math.max(240, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      draw(performance.now());
    }

    // Equirectangular-curved projection with horizontal wrap around centerLng
    function project(lng, lat) {
      const dLng = deltaLng(centerLng, lng);
      const scaleX = (width / 360) * zoom;
      const scaleY = (height / 172) * zoom;
      // Subtle Natural-Earth-like pole pinch
      const latRad = (clampLat(lat, 85) * Math.PI) / 180;
      const pinch = 0.72 + 0.28 * Math.cos(latRad);
      const x = width * 0.5 + dLng * scaleX * pinch;
      const y = height * 0.5 - (clampLat(lat, 85) - centerLat) * scaleY;
      return { x, y, dLng };
    }

    function draw(now) {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // 1. Graticule lines
      ctx.strokeStyle = 'rgba(75, 97, 150, 0.22)';
      ctx.lineWidth = 0.8;
      ctx.setLineDash([2, 4]);
      for (let lat = -60; lat <= 80; lat += 20) {
        ctx.beginPath();
        let started = false;
        for (let step = -180; step <= 180; step += 12) {
          const p = project(wrapLng(centerLng + step), lat);
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.stroke();
      }
      for (let lng = -160; lng <= 180; lng += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -80; lat <= 80; lat += 10) {
          const p = project(lng, lat);
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // 2. Continents
      FALLBACK_LANDMASSES.forEach((poly) => {
        ctx.beginPath();
        let prevX = null;
        poly.forEach(([lng, lat], idx) => {
          const p = project(lng, lat);
          if (idx === 0 || (prevX !== null && Math.abs(p.x - prevX) > width * 0.55)) {
            ctx.moveTo(p.x, p.y);
          } else {
            ctx.lineTo(p.x, p.y);
          }
          prevX = p.x;
        });
        ctx.closePath();
        ctx.fillStyle = '#1b1d2e';
        ctx.fill();
        ctx.strokeStyle = '#2e3350';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      const state = currentState;
      const route = routeCache || computeRouteGeometry(state, stops);
      const curId = state?.currentStop?.id || '';
      const nextId = state?.nextStop?.id || '';

      // 3. Soft emerald/crimson aura glow around visited & current stops
      stops.forEach((s) => {
        if (!Number.isFinite(Number(s.lat)) || !Number.isFinite(Number(s.lng))) return;
        const isCurrent = s.id === curId;
        const isVisited = route.visitedStopIds.has(s.id);
        if (!isCurrent && !isVisited) return;
        const p = project(s.lng, s.lat);
        const r = (isCurrent ? 28 : 18) * Math.sqrt(zoom);
        const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
        if (isCurrent) {
          grad.addColorStop(0, 'rgba(255, 46, 99, 0.55)');
          grad.addColorStop(1, 'rgba(255, 46, 99, 0)');
        } else {
          grad.addColorStop(0, 'rgba(34, 197, 94, 0.34)');
          grad.addColorStop(1, 'rgba(22, 101, 52, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 4. Golden visited flight path (antimeridian-safe segment drawing)
      if (route.visitedCoords.length >= 2) {
        const drawPath = (strokeStyle, lineWidth) => {
          ctx.strokeStyle = strokeStyle;
          ctx.lineWidth = lineWidth;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          let prev = null;
          route.visitedCoords.forEach(([lng, lat]) => {
            const p = project(lng, lat);
            if (!prev || Math.abs(p.x - prev.x) > width * 0.45) {
              ctx.moveTo(p.x, p.y);
            } else {
              ctx.lineTo(p.x, p.y);
            }
            prev = p;
          });
          ctx.stroke();
        };
        drawPath('rgba(251, 191, 36, 0.22)', 6);
        drawPath('#fbbf24', 2.2);
      }

      // 5. Dashed cyan preview arc to next stop
      if (route.previewCoords.length >= 2) {
        const a = project(route.previewCoords[0][0], route.previewCoords[0][1]);
        const b = project(route.previewCoords[1][0], route.previewCoords[1][1]);
        if (Math.abs(a.x - b.x) < width * 0.55) {
          ctx.save();
          ctx.strokeStyle = '#00eefc';
          ctx.lineWidth = 2.1;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          const midX = (a.x + b.x) * 0.5;
          const midY = (a.y + b.y) * 0.5 - Math.min(32, Math.hypot(b.x - a.x, b.y - a.y) * 0.18);
          ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(midX, midY, b.x, b.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 6. Clickable city stop pins
      stops.forEach((s) => {
        if (!Number.isFinite(Number(s.lat)) || !Number.isFinite(Number(s.lng))) return;
        const p = project(s.lng, s.lat);
        const isCurrent = s.id === curId;
        const isNext = s.id === nextId;
        const isVisited = route.visitedStopIds.has(s.id);
        const isHover = hoveredStop && hoveredStop.id === s.id;

        ctx.beginPath();
        ctx.arc(p.x, p.y, isHover ? 8 : isCurrent ? 7 : 5, 0, Math.PI * 2);
        ctx.fillStyle = isCurrent
          ? 'rgba(255, 46, 99, 0.35)'
          : isNext
            ? 'rgba(0, 238, 252, 0.28)'
            : isVisited
              ? 'rgba(34, 197, 94, 0.25)'
              : 'rgba(148, 163, 184, 0.18)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, isHover ? 4.8 : isCurrent ? 4.4 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = isCurrent ? '#ff2e63' : isNext ? '#00eefc' : isVisited ? '#22c55e' : '#cbd5f5';
        ctx.fill();
        ctx.strokeStyle = isCurrent || isVisited ? '#fbbf24' : '#0a0f22';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      });

      // 7. Animated pulsing Santa sleigh marker
      const sp = project(route.santaLng, route.santaLat);
      const phase1 = REDUCED_MOTION ? 0.35 : (now % 2000) / 2000;
      const phase2 = REDUCED_MOTION ? 0.65 : ((now + 950) % 2000) / 2000;

      // Crimson outer pulse
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 10 + phase1 * 26, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 46, 99, ${(1 - phase1) * 0.85})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Gold inner pulse
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 9 + phase2 * 20, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(251, 191, 36, ${(1 - phase2) * 0.85})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Glowing sleigh badge
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#1f0b1d';
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🛷', sp.x, sp.y + 0.5);

      // Rudolph red nose dot
      ctx.beginPath();
      ctx.arc(sp.x + 11, sp.y - 8, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ff2e63';
      ctx.fill();

      // SANTA tag pill
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(sp.x - 20, sp.y + 17, 40, 14, 5);
      } else {
        ctx.rect(sp.x - 20, sp.y + 17, 40, 14);
      }
      ctx.fill();
      ctx.fillStyle = '#0a0f22';
      ctx.font = '700 9px "Space Grotesk", sans-serif';
      ctx.fillText('SANTA', sp.x, sp.y + 24.5);

      ctx.restore();
    }

    function pickStopAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      let best = null;
      let bestDist = 18;
      stops.forEach((s) => {
        if (!Number.isFinite(Number(s.lat)) || !Number.isFinite(Number(s.lng))) return;
        const p = project(s.lng, s.lat);
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < bestDist) {
          bestDist = d;
          best = { stop: s, x: p.x, y: p.y };
        }
      });
      return best;
    }

    // Pan + hover + click interactions
    let dragging = false;
    let dragMoved = false;
    let dragStart = { x: 0, y: 0, lng: 0, lat: 0 };

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      dragMoved = false;
      dragStart = { x: e.clientX, y: e.clientY, lng: centerLng, lat: centerLat };
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture?.(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (dragging) {
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        if (dx * dx + dy * dy > 25) {
          dragMoved = true;
          if (followSanta) setFollowSanta(false, false);
        }
        centerLng = wrapLng(dragStart.lng - (dx / ((width / 360) * zoom)));
        centerLat = clampLat(dragStart.lat + dy / ((height / 172) * zoom), 65);
        tooltipEl.classList.remove('is-visible');
        draw(performance.now());
        return;
      }

      const hit = pickStopAt(e.clientX, e.clientY);
      hoveredStop = hit ? hit.stop : null;
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      if (hit) {
        const s = hit.stop;
        tooltipEl.innerHTML = `<strong>${escapeHtml((s.flag ? s.flag + ' ' : '') + s.city)}${s.country ? ', ' + escapeHtml(s.country) : ''}</strong><em>“${escapeHtml(s.greeting || 'Merry Christmas!')}”</em>`;
        tooltipEl.style.left = `${Math.max(90, Math.min(width - 90, hit.x))}px`;
        tooltipEl.style.top = `${Math.max(54, hit.y)}px`;
        tooltipEl.classList.add('is-visible');
      } else {
        tooltipEl.classList.remove('is-visible');
      }
    });

    canvas.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      canvas.style.cursor = hoveredStop ? 'pointer' : 'grab';
      if (!dragMoved) {
        const hit = pickStopAt(e.clientX, e.clientY);
        if (hit) {
          dispatchSelectStop(hit.stop.id, hit.stop.iso);
        }
      }
    });

    canvas.addEventListener('pointerleave', () => {
      hoveredStop = null;
      tooltipEl.classList.remove('is-visible');
    });

    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.2 : 0.84;
        zoom = Math.max(1, Math.min(6, zoom * factor));
        draw(performance.now());
      },
      { passive: false }
    );

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(resize);
      ro.observe(stageEl);
    } else {
      window.addEventListener('resize', resize);
    }

    function tick(now) {
      if (!document.hidden) {
        draw(now);
      }
      if (!REDUCED_MOTION) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    resize();
    if (!REDUCED_MOTION) {
      rafId = window.requestAnimationFrame(tick);
    }

    function focusSanta(state) {
      centerLng = wrapLng(state?.lng ?? state?.currentStop?.lng ?? 0);
      centerLat = clampLat(state?.lat ?? state?.currentStop?.lat ?? 15, 65);
      zoom = Math.max(zoom, 2.2);
      draw(performance.now());
    }

    return {
      update(state, allStops) {
        routeCache = computeRouteGeometry(state, allStops);
        if (followSanta) {
          focusSanta(state);
        } else if (REDUCED_MOTION) {
          draw(performance.now());
        }
      },
      focusSanta,
      zoomIn() {
        zoom = Math.min(6, zoom * 1.35);
        draw(performance.now());
      },
      zoomOut() {
        zoom = Math.max(1, zoom / 1.35);
        draw(performance.now());
      },
      resetView() {
        zoom = 1;
        centerLng = 10;
        centerLat = 15;
        draw(performance.now());
      },
      destroy() {
        if (rafId) window.cancelAnimationFrame(rafId);
      },
    };
  }

  // ── STATE SYNC & BOOTSTRAP ──────────────────────────────────────────────────

  function waitForSantaTracker(maxWaitMs = 3000) {
    return new Promise((resolve) => {
      if (window.SantaTracker && (typeof window.SantaTracker.getState === 'function' || Array.isArray(window.SantaTracker.STOPS))) {
        resolve(window.SantaTracker);
        return;
      }
      const start = Date.now();
      const interval = window.setInterval(() => {
        if (window.SantaTracker && (typeof window.SantaTracker.getState === 'function' || Array.isArray(window.SantaTracker.STOPS))) {
          window.clearInterval(interval);
          resolve(window.SantaTracker);
        } else if (Date.now() - start >= maxWaitMs) {
          window.clearInterval(interval);
          resolve(window.SantaTracker || null);
        }
      }, 50);
    });
  }

  function applyState(state) {
    if (!state) return;
    if (Array.isArray(state.stops) && state.stops.length) {
      stops = state.stops;
    } else if (!stops.length && Array.isArray(window.SantaTracker?.STOPS) && window.SantaTracker.STOPS.length) {
      stops = window.SantaTracker.STOPS;
    } else if (!stops.length) {
      stops = FALLBACK_STOPS;
    }

    currentState = state;
    updateHud(state);

    if (engineApi) {
      engineApi.update(state, stops);
    }
  }

  async function mount() {
    if (mounted) return;
    containerEl = document.getElementById(CONTAINER_ID);
    if (!containerEl) return;
    mounted = true;

    injectStyles();
    buildShell(containerEl);

    // Subscribe to live state ticks immediately so no early events are missed
    window.addEventListener('santa:state', (e) => {
      if (e && e.detail) {
        applyState(e.detail);
      }
    });

    // Wait for window.SantaTracker (up to 3s) AND load amCharts 5 in parallel
    const trackerPromise = waitForSantaTracker(3000).then((tracker) => {
      if (tracker) {
        if (Array.isArray(tracker.STOPS) && tracker.STOPS.length) {
          stops = tracker.STOPS;
        }
        if (typeof tracker.getState === 'function') {
          const initial = tracker.getState();
          if (initial) applyState(initial);
        }
      }
      if (!stops.length) {
        stops = FALLBACK_STOPS;
      }
      if (!currentState) {
        const first = stops[0];
        const second = stops[1] || stops[0];
        applyState({
          currentStop: first,
          nextStop: second,
          prevStop: null,
          progressBetween: 0,
          lat: first.lat,
          lng: first.lng,
          visitedIsos: [],
          isLiveEve: false,
          simMode: false,
          stops,
        });
      }
    });

    const amChartsPromise = loadAmCharts()
      .then(() => true)
      .catch((err) => {
        console.warn('Santa Tracker Map: amCharts 5 unavailable, switching to interactive radar fallback.', err);
        return false;
      });

    const [, amChartsOk] = await Promise.all([trackerPromise, amChartsPromise]);

    if (amChartsOk) {
      try {
        engineApi = initAmChartsEngine();
        activeEngine = 'amcharts';
      } catch (err) {
        console.warn('Santa Tracker Map: amCharts 5 init error, switching to interactive radar fallback.', err);
        engineApi = initFallbackRadarEngine();
        activeEngine = 'fallback';
      }
    } else {
      engineApi = initFallbackRadarEngine();
      activeEngine = 'fallback';
    }

    hideLoading();

    if (currentState) {
      engineApi.update(currentState, stops);
    }

    // Expose lightweight read-only control handle for debugging / integration
    window.SantaTrackerMap = {
      getEngine: () => activeEngine,
      isFollowing: () => followSanta,
      setFollow: (on) => setFollowSanta(on, true),
      resetView: () => {
        setFollowSanta(false, false);
        engineApi?.resetView?.();
      },
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
