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
    visitorFill: 0x162d47,
    visitorStroke: 0x00eefc,
    visitedFill: 0x166534,
    visitedStroke: 0x22c55e,
    currentFill: 0xff2e63,
    currentStroke: 0xfbbf24,
    hoverStroke: 0x00eefc,
    gold: 0xfbbf24,
    crimson: 0xff2e63,
    emerald: 0x22c55e,
    cyan: 0x00eefc,
    plannedRoute: 0x38bdf8,
    graticule: 0x4b6196,
    tooltipBg: 0x121526,
    textLight: 0xf8f5fd,
    textMuted: 0xb8bdd4,
  };

  const REDUCED_MOTION =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Minimal country-only fallback stop list if window.SantaTracker never loads after 3s
  const FALLBACK_STOPS = [
    { id: 'kiribati', iso: 'KI', country: 'Kiribati', flag: '🇰🇮', lat: 1.87, lng: -157.4, utcOffset: 14, greeting: 'Mauri!', fact: 'First country in the world to welcome Christmas.' },
    { id: 'australia', iso: 'AU', country: 'Australia', flag: '🇦🇺', lat: -25.27, lng: 133.78, utcOffset: 10, greeting: 'Merry Christmas!', fact: 'Warm summer Christmas celebrations across the continent.' },
    { id: 'japan', iso: 'JP', country: 'Japan', flag: '🇯🇵', lat: 36.2, lng: 138.25, utcOffset: 9, greeting: 'Meri Kurisumasu!', fact: 'Famous for sparkling winter illuminations nationwide.' },
    { id: 'united-kingdom', iso: 'GB', country: 'United Kingdom', flag: '🇬🇧', lat: 54.0, lng: -2.0, utcOffset: 0, greeting: 'Happy Christmas!', fact: 'Mince pies and carrots await by the fireplace.' },
    { id: 'brazil', iso: 'BR', country: 'Brazil', flag: '🇧🇷', lat: -14.24, lng: -51.93, utcOffset: -3, greeting: 'Feliz Natal!', fact: 'Midnight family feasts and festive fireworks.' },
    { id: 'united-states', iso: 'US', country: 'United States', flag: '🇺🇸', lat: 39.83, lng: -98.58, utcOffset: -6, greeting: 'Merry Christmas!', fact: 'Milk and cookies left out from coast to coast.' },
    { id: 'north-pole', iso: '', country: 'North Pole', flag: '❄️', lat: 84, lng: 0, utcOffset: 0, greeting: 'Ho Ho Ho!', fact: 'Santa’s workshop headquarters.' },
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
  let legendVisitorEl = null;
  let legendPlannedEl = null;
  let loadingEl = null;

  let followSanta = false;
  let activeEngine = null; // 'amcharts' | 'fallback'
  let engineApi = null;
  let stops = [];
  let currentState = null;

  // ── UTILITIES ───────────────────────────────────────────────────────────────

  function isNorthPoleStop(stop) {
    if (!stop) return false;
    const id = String(stop.id || '').toLowerCase();
    const country = String(stop.country || '');
    return id.includes('north-pole') || /north\s*pole/i.test(country);
  }

  function normaliseIso(iso, stop) {
    if (!iso) return '';
    if (stop && isNorthPoleStop(stop)) return '';
    const code = String(iso).trim().toUpperCase();
    if (code === 'UK') return 'GB';
    return code;
  }

  function getStopCountryLabel(stop) {
    if (!stop) return 'North Pole';
    return stop.country || stop.id || 'North Pole';
  }

  function getFlagImgHtml(iso, stop) {
    if (stop && isNorthPoleStop(stop)) {
      return '<span style="display:inline-block;flex-shrink:0;margin-right:6px;vertical-align:-1px;" aria-hidden="true">❄️</span>';
    }
    if (!iso) return '';
    let code = String(iso).trim().toLowerCase();
    if (code === 'uk') {
      code = 'gb';
    } else if (code === 'um' || code.startsWith('um-')) {
      code = 'us';
    }
    if (!/^[a-z]{2}(-[a-z]{2,3})?$/.test(code)) return '';
    return `<img src="https://flagcdn.com/w40/${code}.png" srcset="https://flagcdn.com/w80/${code}.png 2x" width="22" height="15" alt="" style="display:inline-block;flex-shrink:0;width:22px;height:15px;object-fit:cover;border-radius:2px;vertical-align:-2px;margin-right:6px;box-shadow:0 0 0 1px rgba(255,255,255,0.22);" onerror="this.style.display='none'">`;
  }

  function buildCountryTooltipHtml(iso, countryName, statusLine, greeting, stop) {
    const flagHtml = getFlagImgHtml(iso, stop);
    const titleHtml = `<div style="display:flex;align-items:center;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:12.5px;color:#fbbf24;line-height:1.3;">${flagHtml}<span>${escapeHtml(countryName)}</span></div>`;
    const statusHtml = statusLine
      ? `<div style="margin-top:2px;font-size:11.5px;color:#00eefc;line-height:1.35;">${escapeHtml(statusLine)}</div>`
      : '';
    const greetingHtml = greeting
      ? `<div style="margin-top:2px;font-size:11.5px;color:#b8bdd4;line-height:1.35;">“${escapeHtml(greeting)}”</div>`
      : '';
    return `<div style="font-family:'Manrope',sans-serif;color:#f8f5fd;max-width:235px;white-space:normal;padding:1px 2px;">${titleHtml}${statusHtml}${greetingHtml}</div>`;
  }

  function buildSantaTooltipHtml(state) {
    const cur = state?.currentStop || null;
    const next = state?.nextStop || null;
    const curFlag = cur ? getFlagImgHtml(cur.iso, cur) : '<span style="display:inline-block;flex-shrink:0;margin-right:6px;" aria-hidden="true">❄️</span>';
    const curName = cur ? getStopCountryLabel(cur) : 'North Pole Skies';
    const nextRow = next
      ? `<div style="display:flex;align-items:center;margin-top:3px;font-size:11.5px;color:#00eefc;"><span style="color:#b8bdd4;margin-right:5px;flex-shrink:0;">Next:</span>${getFlagImgHtml(next.iso, next)}<span>${escapeHtml(getStopCountryLabel(next))}</span></div>`
      : '';
    return `<div style="font-family:'Manrope',sans-serif;color:#f8f5fd;max-width:240px;white-space:normal;padding:1px 2px;"><div style="font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:12.5px;color:#fbbf24;margin-bottom:3px;">Santa’s Sleigh</div><div style="display:flex;align-items:center;font-size:12px;color:#f8f5fd;">${curFlag}<span>${escapeHtml(curName)}</span></div>${nextRow}</div>`;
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
        if (norm) set.add(norm);
      });
    }
    return set;
  }

  function getCurrentIso(state) {
    if (!state || !state.currentStop) return '';
    return normaliseIso(state.currentStop.iso, state.currentStop);
  }

  function getVisitorIso(state) {
    if (!state) return '';
    return normaliseIso(state.visitorCountryIso);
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
   * Split a polyline of [lng, lat] points into antimeridian-safe segments
   * whenever |lng2 - lng1| > 180 so amCharts and Canvas never draw a
   * giant horizontal streak across the Pacific Date Line.
   */
  function splitAntimeridianSegments(coords) {
    if (!Array.isArray(coords) || coords.length < 2) return [];
    const segments = [];
    let current = [coords[0]];

    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const next = coords[i];
      const lng1 = prev[0];
      const lat1 = prev[1];
      const lng2 = next[0];
      const lat2 = next[1];

      if (Math.abs(lng2 - lng1) > 180) {
        const d = deltaLng(lng1, lng2);
        if (Math.abs(d) > 0.001) {
          const exitEdge = d > 0 ? 179.95 : -179.95;
          const entryEdge = d > 0 ? -179.95 : 179.95;
          const t = Math.max(0, Math.min(1, (exitEdge - lng1) / d));
          const latCross = clampLat(lat1 + (lat2 - lat1) * t, 84);
          current.push([exitEdge, latCross]);
          if (current.length >= 2) segments.push(current);
          current = [[entryEdge, latCross], next];
        } else {
          if (current.length >= 2) segments.push(current);
          current = [next];
        }
      } else {
        current.push(next);
      }
    }

    if (current.length >= 2) segments.push(current);
    return segments;
  }

  function pushUniqueCoord(list, lng, lat) {
    const wLng = wrapLng(lng);
    const cLat = clampLat(lat, 84);
    const last = list[list.length - 1];
    if (!last || Math.abs(deltaLng(last[0], wLng)) > 0.02 || Math.abs(last[1] - cLat) > 0.02) {
      list.push([wLng, cLat]);
    }
  }

  /**
   * Compute ordered visited stop IDs, antimeridian-safe golden flight trail segments,
   * dashed cyan preview segments to next stop, and faint upcoming planned route segments.
   */
  function computeRouteGeometry(state, allStops) {
    const santaLat = clampLat(state?.lat ?? state?.currentStop?.lat ?? 84, 84);
    const santaLng = wrapLng(state?.lng ?? state?.currentStop?.lng ?? 0);
    const cur = state?.currentStop || null;
    const prev = state?.prevStop || null;
    const next = state?.nextStop || null;
    const visitedIsoSet = getVisitedIsoSet(state);

    const stopById = new Map();
    allStops.forEach((s) => {
      if (s && s.id) stopById.set(s.id, s);
    });

    const curIdx = cur ? allStops.findIndex((s) => s.id === cur.id) : -1;
    const prevIdx = prev ? allStops.findIndex((s) => s.id === prev.id) : -1;
    const nextIdx = next ? allStops.findIndex((s) => s.id === next.id) : -1;

    // Detect whether Santa is interpolated between prev -> cur vs cur -> next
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

    const rawVisitedIds = state?.visitedStopIds
      ? state.visitedStopIds instanceof Set
        ? Array.from(state.visitedStopIds)
        : Array.isArray(state.visitedStopIds)
          ? state.visitedStopIds
          : null
      : null;

    if (rawVisitedIds && rawVisitedIds.length > 0) {
      // Exact chronological visited order supplied by window.SantaTracker
      // (works cleanly for both full ~90-country runs AND short prep circuits)
      rawVisitedIds.forEach((id) => {
        visitedStopIds.add(id);
        const s = stopById.get(id);
        if (s && Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng))) {
          pushUniqueCoord(visitedCoords, s.lng, s.lat);
        }
      });
      pushUniqueCoord(visitedCoords, santaLng, santaLat);
    } else {
      const hasDeliveryRun = Boolean(state?.isLiveEve || state?.simMode || state?.routePreviewActive);
      if (hasDeliveryRun && curIdx >= 0 && allStops.length > 0) {
        const endIdx = santaBetweenPrevAndCur && prevIdx >= 0 ? prevIdx : curIdx;
        for (let i = 0; i <= endIdx; i++) {
          const s = allStops[i];
          if (!s || !Number.isFinite(Number(s.lat)) || !Number.isFinite(Number(s.lng))) continue;
          visitedStopIds.add(s.id);
          pushUniqueCoord(visitedCoords, s.lng, s.lat);
        }
        pushUniqueCoord(visitedCoords, santaLng, santaLat);
      } else {
        if (prev && Number.isFinite(Number(prev.lat)) && Number.isFinite(Number(prev.lng))) {
          pushUniqueCoord(visitedCoords, prev.lng, prev.lat);
        } else if (cur && Number.isFinite(Number(cur.lat)) && Number.isFinite(Number(cur.lng))) {
          pushUniqueCoord(visitedCoords, cur.lng, cur.lat);
        }
        pushUniqueCoord(visitedCoords, santaLng, santaLat);
        allStops.forEach((s) => {
          const iso = normaliseIso(s.iso, s);
          if (iso && visitedIsoSet.has(iso)) visitedStopIds.add(s.id);
        });
      }
    }

    // Dashed cyan preview arc to next stop (or currentStop if approaching it)
    const previewTarget = santaBetweenPrevAndCur && cur ? cur : next;
    const previewCoords = [];
    if (previewTarget && Number.isFinite(Number(previewTarget.lat)) && Number.isFinite(Number(previewTarget.lng))) {
      pushUniqueCoord(previewCoords, santaLng, santaLat);
      pushUniqueCoord(previewCoords, previewTarget.lng, previewTarget.lat);
    }

    // Faint dotted planned upcoming route ahead (when routePreviewActive is true)
    const plannedCoords = [];
    if (state?.routePreviewActive && allStops.length > 1) {
      const startIdx = nextIdx >= 0 ? nextIdx : curIdx >= 0 ? Math.min(allStops.length - 1, curIdx + 1) : 0;
      if (previewTarget && Number.isFinite(Number(previewTarget.lat)) && Number.isFinite(Number(previewTarget.lng))) {
        pushUniqueCoord(plannedCoords, previewTarget.lng, previewTarget.lat);
      } else {
        pushUniqueCoord(plannedCoords, santaLng, santaLat);
      }
      for (let i = startIdx; i < allStops.length; i++) {
        const s = allStops[i];
        if (!s || !Number.isFinite(Number(s.lat)) || !Number.isFinite(Number(s.lng))) continue;
        pushUniqueCoord(plannedCoords, s.lng, s.lat);
      }
    }

    return {
      santaLng,
      santaLat,
      curIdx,
      nextIdx,
      visitedStopIds,
      visitedSegments: splitAntimeridianSegments(visitedCoords),
      previewSegments: splitAntimeridianSegments(previewCoords),
      plannedSegments: splitAntimeridianSegments(plannedCoords),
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
        gap: 8px 13px;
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
        max-width: calc(100% - 24px);
      }

      #${CONTAINER_ID} .st-map-legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
      }

      #${CONTAINER_ID} .st-map-legend-item[hidden] {
        display: none;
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

      #${CONTAINER_ID} .st-map-swatch--visitor {
        background: #162d47;
        border: 1.5px solid #00eefc;
        box-shadow: 0 0 6px rgba(0, 238, 252, 0.65);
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

      #${CONTAINER_ID} .st-map-swatch--planned {
        width: 16px;
        height: 0;
        border-top: 2px dotted rgba(56, 189, 248, 0.65);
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

      #${CONTAINER_ID} .st-map-fallback-tooltip .st-map-tt-home {
        display: block;
        margin-top: 2px;
        font-size: 0.69rem;
        color: #38bdf8;
        font-weight: 600;
      }

      #${STAGE_ID} > div {
        width: 100% !important;
        height: 100% !important;
      }

      .st-is-fullscreen #${CONTAINER_ID},
      #radar-map.st-is-fullscreen #${CONTAINER_ID} {
        height: min(68dvh, 580px);
        min-height: 300px;
      }

      @media (max-width: 680px) {
        #${CONTAINER_ID} {
          height: 350px;
          min-height: 310px;
          border-radius: inherit;
        }
        .st-is-fullscreen #${CONTAINER_ID},
        #radar-map.st-is-fullscreen #${CONTAINER_ID} {
          height: min(56dvh, 520px);
          min-height: 300px;
        }
        #${CONTAINER_ID} .st-map-hud-tl {
          top: 6px;
          left: 6px;
          padding: 5px 8px;
          gap: 2px;
          border-radius: 9px;
          max-width: calc(100% - 140px);
        }
        #${CONTAINER_ID} .st-map-radar-row {
          font-size: 0.61rem;
          gap: 5px;
        }
        #${CONTAINER_ID} .st-map-radar-dot {
          width: 6px;
          height: 6px;
        }
        #${CONTAINER_ID} .st-map-coords {
          font-size: 0.62rem;
        }
        #${CONTAINER_ID} .st-map-hud-tr {
          top: 6px;
          right: 6px;
          gap: 5px;
        }
        #${CONTAINER_ID} .st-map-follow-btn {
          min-height: 38px;
          padding: 6px 10px;
          font-size: 0.7rem;
          gap: 5px;
        }
        #${CONTAINER_ID} .st-map-zoom-group {
          padding: 3px;
          gap: 3px;
          border-radius: 10px;
        }
        #${CONTAINER_ID} .st-map-icon-btn {
          width: 38px;
          height: 38px;
          min-width: 38px;
          min-height: 38px;
          font-size: 1rem;
        }
        #${CONTAINER_ID} .st-map-legend {
          bottom: 6px;
          left: 6px;
          right: 6px;
          max-width: none;
          flex-wrap: nowrap;
          overflow-x: auto;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          pointer-events: auto;
          padding: 4px 8px;
          gap: 8px;
          border-radius: 8px;
          font-size: 0.63rem;
        }
        #${CONTAINER_ID} .st-map-legend::-webkit-scrollbar {
          display: none;
        }
      }

      @media (max-height: 520px) and (orientation: landscape) {
        .st-is-fullscreen #${CONTAINER_ID},
        #radar-map.st-is-fullscreen #${CONTAINER_ID} {
          height: min(74dvh, 420px);
          min-height: 230px;
        }
        #${CONTAINER_ID} .st-map-hud-tl {
          top: 6px;
          left: 6px;
          padding: 4px 8px;
          gap: 1px;
        }
        #${CONTAINER_ID} .st-map-hud-tr {
          top: 6px;
          right: 6px;
          flex-direction: row;
          align-items: center;
          gap: 6px;
        }
        #${CONTAINER_ID} .st-map-follow-btn {
          min-height: 36px;
          padding: 5px 10px;
          font-size: 0.7rem;
        }
        #${CONTAINER_ID} .st-map-zoom-group {
          flex-direction: row;
          padding: 2px;
          gap: 2px;
        }
        #${CONTAINER_ID} .st-map-icon-btn {
          width: 36px;
          height: 36px;
          min-width: 36px;
          min-height: 36px;
        }
        #${CONTAINER_ID} .st-map-legend {
          bottom: 6px;
          left: 6px;
          padding: 4px 8px;
          font-size: 0.63rem;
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
        <span class="st-map-legend-item" data-st-legend-visitor hidden><span class="st-map-swatch st-map-swatch--visitor"></span>Your Country</span>
        <span class="st-map-legend-item"><span class="st-map-swatch st-map-swatch--upcoming"></span>Upcoming</span>
        <span class="st-map-legend-item"><span class="st-map-swatch st-map-swatch--trail"></span>Flight Path</span>
        <span class="st-map-legend-item"><span class="st-map-swatch st-map-swatch--next"></span>Next Country</span>
        <span class="st-map-legend-item" data-st-legend-planned hidden><span class="st-map-swatch st-map-swatch--planned"></span>Planned Route</span>
      </div>
    `;

    stageEl = rootEl.querySelector(`#${STAGE_ID}`);
    loadingEl = rootEl.querySelector('[data-st-loading]');
    followBtnEl = rootEl.querySelector('[data-st-follow]');
    badgeModeEl = rootEl.querySelector('[data-st-mode]');
    badgeCoordsEl = rootEl.querySelector('[data-st-coords]');
    legendVisitorEl = rootEl.querySelector('[data-st-legend-visitor]');
    legendPlannedEl = rootEl.querySelector('[data-st-legend-planned]');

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
      if (state.routePreviewActive) {
        badgeModeEl.textContent = 'Planned Route Preview';
      } else if (state.isLiveEve && !state.simMode) {
        badgeModeEl.textContent = 'Live Christmas Eve Radar';
      } else if (state.simMode) {
        badgeModeEl.textContent = 'Time-Travel Radar';
      } else {
        badgeModeEl.textContent = 'North Pole Test Radar';
      }
    }
    if (dotEl) {
      dotEl.classList.toggle('is-sim', Boolean(state.simMode || state.routePreviewActive));
      dotEl.classList.toggle('is-prep', !state.isLiveEve && !state.simMode && !state.routePreviewActive);
    }
    if (badgeCoordsEl) {
      const lat = state.lat ?? state.currentStop?.lat ?? 90;
      const lng = state.lng ?? state.currentStop?.lng ?? 0;
      badgeCoordsEl.textContent = formatCoords(lat, lng);
    }
    if (legendVisitorEl) {
      const visitorIso = getVisitorIso(state);
      const visitedSet = getVisitedIsoSet(state);
      const curIso = getCurrentIso(state);
      legendVisitorEl.hidden = !(visitorIso && visitorIso !== curIso && !visitedSet.has(visitorIso));
    }
    if (legendPlannedEl) {
      legendPlannedEl.hidden = !state.routePreviewActive;
    }
  }

  // ── AMCHARTS 5 DYNAMIC LOADER (matching igaming-compliance.js) ──────────────

  function loadScript(src, timeoutMs = 8500) {
    return new Promise((resolve, reject) => {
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

    // 2. Country polygons (country-only tooltips, zero city names)
    const polygonSeries = chart.series.push(
      am5map.MapPolygonSeries.new(root, {
        geoJSON: am5geodata_worldLow,
        exclude: ['AQ'],
      })
    );

    const countryTooltip = createFestiveTooltip(COLORS.gold);
    polygonSeries.set('tooltip', countryTooltip);

    polygonSeries.mapPolygons.template.setAll({
      tooltipHTML: '{name}',
      interactive: true,
      cursorOverStyle: 'pointer',
      fill: am5.color(COLORS.upcomingFill),
      stroke: am5.color(COLORS.upcomingStroke),
      strokeWidth: 0.6,
    });

    polygonSeries.mapPolygons.template.adapters.add('tooltipHTML', (html, target) => {
      const ctx = target.dataItem?.dataContext;
      if (!ctx) return html;
      const iso = normaliseIso(ctx.id);
      const curIso = getCurrentIso(currentState);
      const visitedSet = getVisitedIsoSet(currentState);
      const visitorIso = getVisitorIso(currentState);
      const matchedStop = findStopByIso(iso);
      const isHome = Boolean(iso && iso === visitorIso);

      let statusLine = isHome ? 'Your Country · Santa is approaching!' : 'Upcoming country';
      if (iso && iso === curIso) {
        statusLine = isHome ? 'Your Country · Delivering Now!' : 'Delivering Now!';
      } else if (iso && visitedSet.has(iso)) {
        statusLine = isHome ? 'Your Country · Visited by Santa!' : 'Visited by Santa';
      }

      const countryName = matchedStop?.country || ctx.name || iso;
      return buildCountryTooltipHtml(iso, countryName, statusLine, matchedStop?.greeting || '', matchedStop);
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

    // 3. Faint dotted upcoming planned route ahead (visible in Planned Route mode)
    const plannedRouteSeries = chart.series.push(am5map.MapLineSeries.new(root, {}));
    plannedRouteSeries.mapLines.template.setAll({
      stroke: am5.color(COLORS.plannedRoute),
      strokeWidth: 1.5,
      strokeOpacity: 0.36,
      strokeDasharray: [2, 5],
      interactive: false,
    });

    // 4. Visited golden flight path (soft aura + crisp golden core, antimeridian-safe)
    const visitedGlowSeries = chart.series.push(am5map.MapLineSeries.new(root, {}));
    visitedGlowSeries.mapLines.template.setAll({
      stroke: am5.color(COLORS.gold),
      strokeWidth: 6.0,
      strokeOpacity: 0.16,
      interactive: false,
    });

    const visitedLineSeries = chart.series.push(am5map.MapLineSeries.new(root, {}));
    visitedLineSeries.mapLines.template.setAll({
      stroke: am5.color(COLORS.gold),
      strokeWidth: 2.25,
      strokeOpacity: 0.92,
      interactive: false,
    });

    // 5. Dashed cyan preview arc to next country
    const previewLineSeries = chart.series.push(am5map.MapLineSeries.new(root, {}));
    previewLineSeries.mapLines.template.setAll({
      stroke: am5.color(COLORS.cyan),
      strokeWidth: 2.15,
      strokeOpacity: 0.88,
      strokeDasharray: [6, 5],
      interactive: false,
    });

    // 6. Subtle pulsing icy-cyan beacon on visitor's home country (while unvisited)
    const visitorPointSeries = chart.series.push(
      am5map.MapPointSeries.new(root, {
        longitudeField: 'longitude',
        latitudeField: 'latitude',
      })
    );
    visitorPointSeries.bullets.push((bulletRoot) => {
      const container = am5.Container.new(bulletRoot, {
        interactive: false,
        interactiveChildren: false,
      });

      const ring = container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 7,
          fill: am5.color(COLORS.cyan),
          fillOpacity: 0.16,
          stroke: am5.color(COLORS.cyan),
          strokeWidth: 1.5,
          strokeOpacity: 0.85,
          centerX: am5.p50,
          centerY: am5.p50,
        })
      );

      if (!REDUCED_MOTION) {
        ring.animate({
          key: 'scale',
          from: 1,
          to: 2.6,
          duration: 2400,
          easing: am5.ease.out(am5.ease.cubic),
          loops: Infinity,
        });
        ring.animate({
          key: 'opacity',
          from: 0.8,
          to: 0,
          duration: 2400,
          easing: am5.ease.out(am5.ease.cubic),
          loops: Infinity,
        });
      }

      return am5.Bullet.new(bulletRoot, { sprite: container });
    });

    // 7. Clickable country stop pins (scaled neatly for ~90 countries, zero city names)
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
        tooltipHTML: buildCountryTooltipHtml(ctx.iso, ctx.country || '', 'Upcoming country', ctx.greeting || 'Merry Christmas!', ctx),
      });

      // Balanced hit area so ~90 country pins stay easy to tap without overlapping
      container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 7.5,
          fill: am5.color(0x000000),
          fillOpacity: 0,
          centerX: am5.p50,
          centerY: am5.p50,
        })
      );

      const halo = container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 4.0,
          fill: am5.color(0x94a3b8),
          fillOpacity: 0.1,
          stroke: am5.color(0x64748b),
          strokeOpacity: 0.28,
          strokeWidth: 0.85,
          centerX: am5.p50,
          centerY: am5.p50,
        })
      );

      const dot = container.children.push(
        am5.Circle.new(bulletRoot, {
          radius: 2.2,
          fill: am5.color(0xcbd5f5),
          stroke: am5.color(0x0a0f22),
          strokeWidth: 0.85,
          centerX: am5.p50,
          centerY: am5.p50,
        })
      );

      container.events.on('click', () => {
        dispatchSelectStop(ctx.id, ctx.iso);
      });

      if (ctx.id) {
        stopBulletMap.set(ctx.id, { dot, halo, container, iso: ctx.iso, flag: ctx.flag, country: ctx.country, greeting: ctx.greeting });
      }

      return am5.Bullet.new(bulletRoot, {
        sprite: container,
      });
    });

    // 8. Animated Santa Sleigh marker (single persistent dataItem updated in-place)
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
        tooltipHTML: buildSantaTooltipHtml(currentState),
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

      // Rudolph bright nose beacon dot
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
    let lastVisitorBeaconKey = '';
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
          country: getStopCountryLabel(s),
          flag: s.flag || '',
          greeting: s.greeting || 'Merry Christmas!',
          longitude: wrapLng(s.lng),
          latitude: clampLat(s.lat, 84),
        }));
      stopPointSeries.data.setAll(pinData);
      lastPinStatusKey = '';
      lastVisitorBeaconKey = '';
    }

    function applyCountryColours(state, force) {
      if (!polygonsReady) return;
      const curIso = getCurrentIso(state);
      const visitorIso = getVisitorIso(state);
      const visitedSet = getVisitedIsoSet(state);
      const key = `${curIso}|${visitorIso}|${Array.from(visitedSet).sort().join(',')}`;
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
            strokeOpacity: 1,
          });
        } else if (visitedSet.has(iso)) {
          polygon.setAll({
            fill: am5.color(COLORS.visitedFill),
            stroke: am5.color(COLORS.visitedStroke),
            strokeWidth: 0.95,
            strokeOpacity: 0.95,
          });
        } else if (visitorIso && iso === visitorIso) {
          polygon.setAll({
            fill: am5.color(COLORS.visitorFill),
            stroke: am5.color(COLORS.visitorStroke),
            strokeWidth: 1.85,
            strokeOpacity: 0.95,
          });
        } else {
          polygon.setAll({
            fill: am5.color(COLORS.upcomingFill),
            stroke: am5.color(COLORS.upcomingStroke),
            strokeWidth: 0.6,
            strokeOpacity: 1,
          });
        }
      });
    }

    function applyVisitorBeacon(state, allStops) {
      const curIso = getCurrentIso(state);
      const visitorIso = getVisitorIso(state);
      const visitedSet = getVisitedIsoSet(state);
      const showBeacon = Boolean(visitorIso && visitorIso !== curIso && !visitedSet.has(visitorIso));
      const key = showBeacon ? visitorIso : 'off';
      if (key === lastVisitorBeaconKey) return;
      lastVisitorBeaconKey = key;

      if (!showBeacon) {
        visitorPointSeries.data.setAll([]);
        return;
      }
      const homeStop = allStops.find((s) => normaliseIso(s.iso, s) === visitorIso);
      if (homeStop && Number.isFinite(Number(homeStop.lat)) && Number.isFinite(Number(homeStop.lng))) {
        visitorPointSeries.data.setAll([
          {
            longitude: wrapLng(homeStop.lng),
            latitude: clampLat(homeStop.lat, 84),
          },
        ]);
      } else {
        visitorPointSeries.data.setAll([]);
      }
    }

    function applyStopPinColours(state, visitedStopIds) {
      const curId = state?.currentStop?.id || '';
      const nextId = state?.nextStop?.id || '';
      const visitorIso = getVisitorIso(state);
      const key = `${curId}|${nextId}|${visitorIso}|${visitedStopIds.size}`;
      if (key === lastPinStatusKey) return;
      lastPinStatusKey = key;

      stopBulletMap.forEach((refs, id) => {
        const isHome = Boolean(visitorIso && refs.iso === visitorIso);
        const isCurrent = id === curId;
        const isVisited = visitedStopIds.has(id);
        let statusLine = isHome ? 'Your Country · Santa is approaching!' : 'Upcoming country';
        if (isCurrent) {
          statusLine = isHome ? 'Your Country · Delivering Now!' : 'Delivering Now!';
        } else if (isVisited) {
          statusLine = isHome ? 'Your Country · Visited by Santa!' : 'Visited by Santa';
        }
        refs.container.set(
          'tooltipHTML',
          buildCountryTooltipHtml(refs.iso, refs.country || '', statusLine, refs.greeting || 'Merry Christmas!', {
            id,
            country: refs.country,
          })
        );

        if (id === curId) {
          refs.dot.setAll({
            radius: 4.5,
            fill: am5.color(COLORS.crimson),
            stroke: am5.color(COLORS.gold),
            strokeWidth: 1.6,
          });
          refs.halo.setAll({
            radius: 8.8,
            fill: am5.color(COLORS.crimson),
            fillOpacity: 0.28,
            stroke: am5.color(COLORS.gold),
            strokeOpacity: 0.85,
          });
        } else if (id === nextId) {
          refs.dot.setAll({
            radius: 3.6,
            fill: am5.color(COLORS.cyan),
            stroke: am5.color(0x0a0f22),
            strokeWidth: 1.2,
          });
          refs.halo.setAll({
            radius: 7.4,
            fill: am5.color(COLORS.cyan),
            fillOpacity: 0.22,
            stroke: am5.color(COLORS.cyan),
            strokeOpacity: 0.72,
          });
        } else if (visitedStopIds.has(id)) {
          refs.dot.setAll({
            radius: 2.8,
            fill: am5.color(COLORS.emerald),
            stroke: am5.color(COLORS.gold),
            strokeWidth: 0.95,
          });
          refs.halo.setAll({
            radius: 5.2,
            fill: am5.color(COLORS.emerald),
            fillOpacity: 0.16,
            stroke: am5.color(COLORS.gold),
            strokeOpacity: 0.4,
          });
        } else if (isHome) {
          refs.dot.setAll({
            radius: 3.6,
            fill: am5.color(COLORS.cyan),
            stroke: am5.color(0xffffff),
            strokeWidth: 1.2,
          });
          refs.halo.setAll({
            radius: 7.6,
            fill: am5.color(COLORS.cyan),
            fillOpacity: 0.2,
            stroke: am5.color(COLORS.cyan),
            strokeOpacity: 0.8,
          });
        } else {
          refs.dot.setAll({
            radius: 2.2,
            fill: am5.color(0xcbd5f5),
            stroke: am5.color(0x0a0f22),
            strokeWidth: 0.85,
          });
          refs.halo.setAll({
            radius: 4.0,
            fill: am5.color(0x94a3b8),
            fillOpacity: 0.1,
            stroke: am5.color(0x64748b),
            strokeOpacity: 0.28,
          });
        }
      });
    }

    function segmentsToGeoData(segments) {
      return segments.map((coords) => ({
        geometry: {
          type: 'LineString',
          coordinates: coords,
        },
      }));
    }

    function updateRouteLines(route, routePreviewActive) {
      const vSegs = route.visitedSegments;
      const pSegs = route.previewSegments;
      const uSegs = route.plannedSegments;
      const vLastSeg = vSegs.length ? vSegs[vSegs.length - 1] : null;
      const vLastPt = vLastSeg ? vLastSeg[vLastSeg.length - 1] : [0, 0];
      const pLastSeg = pSegs.length ? pSegs[pSegs.length - 1] : null;
      const pLastPt = pLastSeg ? pLastSeg[pLastSeg.length - 1] : [0, 0];
      const key = `${vSegs.length}:${vLastSeg ? vLastSeg.length : 0}:${vLastPt[0].toFixed(2)},${vLastPt[1].toFixed(2)}|${pSegs.length}:${pLastPt[0].toFixed(2)},${pLastPt[1].toFixed(2)}|${routePreviewActive ? uSegs.length : 0}:${route.curIdx}`;
      if (key === lastRouteKey) return;
      lastRouteKey = key;

      if (vSegs.length > 0) {
        const lineData = segmentsToGeoData(vSegs);
        visitedGlowSeries.data.setAll(lineData);
        visitedLineSeries.data.setAll(lineData);
      } else {
        visitedGlowSeries.data.setAll([]);
        visitedLineSeries.data.setAll([]);
      }

      if (pSegs.length > 0) {
        previewLineSeries.data.setAll(segmentsToGeoData(pSegs));
      } else {
        previewLineSeries.data.setAll([]);
      }

      if (routePreviewActive && uSegs.length > 0) {
        plannedRouteSeries.data.setAll(segmentsToGeoData(uSegs));
      } else {
        plannedRouteSeries.data.setAll([]);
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
        santaBadgeContainer.set('tooltipHTML', buildSantaTooltipHtml(state));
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

    if (stops.length) {
      syncStopsIfNeeded(stops);
    }

    function handleAmResize() {
      if (root.isDisposed()) return;
      try {
        if (typeof root.resize === 'function') {
          root.resize();
        }
      } catch (_) {}
      if (chart && typeof chart.markDirtySize === 'function') {
        chart.markDirtySize();
      }
      if (followSanta && currentState) {
        focusSanta(currentState, true);
      }
    }

    if (typeof ResizeObserver !== 'undefined') {
      let roRaf = 0;
      const ro = new ResizeObserver(() => {
        if (roRaf) window.cancelAnimationFrame(roRaf);
        roRaf = window.requestAnimationFrame(() => {
          roRaf = 0;
          handleAmResize();
        });
      });
      ro.observe(stageEl);
    }

    return {
      update(state, allStops) {
        if (root.isDisposed()) return;
        syncStopsIfNeeded(allStops);
        const route = computeRouteGeometry(state, allStops);
        applyCountryColours(state, false);
        applyVisitorBeacon(state, allStops);
        applyStopPinColours(state, route.visitedStopIds);
        updateRouteLines(route, Boolean(state?.routePreviewActive));
        updateSantaMarker(state, route);
        if (followSanta) {
          focusSanta(state, false);
        }
      },
      focusSanta,
      resize: handleAmResize,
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

    function project(lng, lat) {
      const dLng = deltaLng(centerLng, lng);
      const scaleX = (width / 360) * zoom;
      const scaleY = (height / 172) * zoom;
      const latRad = (clampLat(lat, 85) * Math.PI) / 180;
      const pinch = 0.72 + 0.28 * Math.cos(latRad);
      const x = width * 0.5 + dLng * scaleX * pinch;
      const y = height * 0.5 - (clampLat(lat, 85) - centerLat) * scaleY;
      return { x, y, dLng };
    }

    function drawSegments(segments, strokeStyle, lineWidth, dash) {
      if (!segments || !segments.length) return;
      ctx.save();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (dash) ctx.setLineDash(dash);
      segments.forEach((seg) => {
        if (seg.length < 2) return;
        ctx.beginPath();
        let prev = null;
        seg.forEach(([lng, lat]) => {
          const p = project(lng, lat);
          if (!prev || Math.abs(p.x - prev.x) > width * 0.45) {
            ctx.moveTo(p.x, p.y);
          } else {
            ctx.lineTo(p.x, p.y);
          }
          prev = p;
        });
        ctx.stroke();
      });
      ctx.restore();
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
      const visitorIso = getVisitorIso(state);
      const visitedIsoSet = getVisitedIsoSet(state);

      // 3. Soft emerald/crimson/cyan aura glow around visited, current & home stops
      stops.forEach((s) => {
        if (!Number.isFinite(Number(s.lat)) || !Number.isFinite(Number(s.lng))) return;
        const iso = normaliseIso(s.iso, s);
        const isCurrent = s.id === curId;
        const isVisited = route.visitedStopIds.has(s.id) || (iso && visitedIsoSet.has(iso));
        const isHomeUnvisited = Boolean(visitorIso && iso === visitorIso && !isCurrent && !isVisited);
        if (!isCurrent && !isVisited && !isHomeUnvisited) return;
        const p = project(s.lng, s.lat);
        const r = (isCurrent ? 26 : isHomeUnvisited ? 20 : 14) * Math.sqrt(zoom);
        const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
        if (isCurrent) {
          grad.addColorStop(0, 'rgba(255, 46, 99, 0.55)');
          grad.addColorStop(1, 'rgba(255, 46, 99, 0)');
        } else if (isHomeUnvisited) {
          grad.addColorStop(0, 'rgba(0, 238, 252, 0.42)');
          grad.addColorStop(1, 'rgba(0, 238, 252, 0)');
        } else {
          grad.addColorStop(0, 'rgba(34, 197, 94, 0.28)');
          grad.addColorStop(1, 'rgba(22, 101, 52, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 4. Faint dotted upcoming planned route (Planned Route mode)
      if (state?.routePreviewActive && route.plannedSegments.length > 0) {
        drawSegments(route.plannedSegments, 'rgba(56, 189, 248, 0.36)', 1.5, [2, 5]);
      }

      // 5. Antimeridian-safe golden visited flight path
      if (route.visitedSegments.length > 0) {
        drawSegments(route.visitedSegments, 'rgba(251, 191, 36, 0.22)', 6, null);
        drawSegments(route.visitedSegments, '#fbbf24', 2.2, null);
      }

      // 6. Antimeridian-safe dashed cyan preview arc to next country
      if (route.previewSegments.length > 0) {
        drawSegments(route.previewSegments, '#00eefc', 2.1, [6, 5]);
      }

      // 7. Clickable country pins (scaled neatly for ~90 countries)
      const homePulsePhase = REDUCED_MOTION ? 0.4 : (now % 2400) / 2400;
      stops.forEach((s) => {
        if (!Number.isFinite(Number(s.lat)) || !Number.isFinite(Number(s.lng))) return;
        const p = project(s.lng, s.lat);
        const iso = normaliseIso(s.iso, s);
        const isCurrent = s.id === curId;
        const isNext = s.id === nextId;
        const isVisited = route.visitedStopIds.has(s.id) || (iso && visitedIsoSet.has(iso));
        const isHomeUnvisited = Boolean(visitorIso && iso === visitorIso && !isCurrent && !isVisited);
        const isHover = hoveredStop && hoveredStop.id === s.id;

        if (isHomeUnvisited) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 7 + homePulsePhase * 13, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 238, 252, ${(1 - homePulsePhase) * 0.85})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(
          p.x,
          p.y,
          isHover ? 7.5 : isCurrent ? 7.2 : isHomeUnvisited || isNext ? 6.2 : isVisited ? 4.4 : 3.6,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = isCurrent
          ? 'rgba(255, 46, 99, 0.35)'
          : isHomeUnvisited || isNext
            ? 'rgba(0, 238, 252, 0.26)'
            : isVisited
              ? 'rgba(34, 197, 94, 0.22)'
              : 'rgba(148, 163, 184, 0.14)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(
          p.x,
          p.y,
          isHover ? 4.4 : isCurrent ? 4.2 : isHomeUnvisited || isNext ? 3.4 : isVisited ? 2.6 : 2.1,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = isCurrent
          ? '#ff2e63'
          : isHomeUnvisited || isNext
            ? '#00eefc'
            : isVisited
              ? '#22c55e'
              : '#cbd5f5';
        ctx.fill();
        ctx.strokeStyle = isHomeUnvisited ? '#ffffff' : isCurrent || isVisited ? '#fbbf24' : '#0a0f22';
        ctx.lineWidth = isHomeUnvisited || isCurrent ? 1.2 : 0.9;
        ctx.stroke();
      });

      // 8. Animated pulsing Santa sleigh marker
      const sp = project(route.santaLng, route.santaLat);
      const phase1 = REDUCED_MOTION ? 0.35 : (now % 2000) / 2000;
      const phase2 = REDUCED_MOTION ? 0.65 : ((now + 950) % 2000) / 2000;

      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 10 + phase1 * 26, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 46, 99, ${(1 - phase1) * 0.85})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 9 + phase2 * 20, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(251, 191, 36, ${(1 - phase2) * 0.85})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();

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

      ctx.beginPath();
      ctx.arc(sp.x + 11, sp.y - 8, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ff2e63';
      ctx.fill();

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
      let bestDist = 14;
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
        centerLng = wrapLng(dragStart.lng - dx / ((width / 360) * zoom));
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
        const visitorIso = getVisitorIso(currentState);
        const isHome = Boolean(visitorIso && normaliseIso(s.iso, s) === visitorIso);
        const homeTag = isHome ? '<span class="st-map-tt-home">Your Country</span>' : '';
        const flagHtml = getFlagImgHtml(s.iso, s);
        tooltipEl.innerHTML = `<strong style="display:flex;align-items:center;">${flagHtml}<span>${escapeHtml(getStopCountryLabel(s))}</span></strong><em>“${escapeHtml(s.greeting || 'Merry Christmas!')}”</em>${homeTag}`;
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
      resize() {
        resize();
        if (followSanta && currentState) {
          focusSanta(currentState);
        }
      },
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

    // Clean resize helper for fullscreen transitions, viewport resizes & orientation flips
    let resizeTimer1 = 0;
    let resizeTimer2 = 0;
    function scheduleResize() {
      if (!engineApi || typeof engineApi.resize !== 'function') return;
      engineApi.resize();
      window.requestAnimationFrame(() => {
        engineApi?.resize?.();
      });
      if (resizeTimer1) window.clearTimeout(resizeTimer1);
      if (resizeTimer2) window.clearTimeout(resizeTimer2);
      resizeTimer1 = window.setTimeout(() => {
        resizeTimer1 = 0;
        engineApi?.resize?.();
      }, 120);
      resizeTimer2 = window.setTimeout(() => {
        resizeTimer2 = 0;
        engineApi?.resize?.();
      }, 260);
    }

    // Subscribe to live state ticks and fullscreen/viewport layout events immediately
    window.addEventListener('santa:state', (e) => {
      if (e && e.detail) {
        applyState(e.detail);
      }
    });
    window.addEventListener('santa:fullscreen', () => {
      scheduleResize();
    });
    window.addEventListener('resize', () => {
      scheduleResize();
    }, { passive: true });
    window.addEventListener('orientationchange', () => {
      scheduleResize();
    }, { passive: true });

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
          visitedStopIds: [],
          visitorCountryIso: null,
          routePreviewActive: false,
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

    window.SantaTrackerMap = {
      getEngine: () => activeEngine,
      isFollowing: () => followSanta,
      setFollow: (on) => setFollowSanta(on, true),
      resize: () => scheduleResize(),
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
