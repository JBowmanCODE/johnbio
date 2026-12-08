/* ============================================================================
   Santa AI Tracker - Core Engine, Telemetry, Counters, SFX & Certificate Canvas
   Exposes window.SantaTracker for santa-tracker-map.js and santa-tracker-snowman.js
   ============================================================================ */
(function () {
  'use strict';

  /* ── 36 Global Stops (Ordered East-to-West UTC+14 -> UTC-11 -> North Pole) ─ */
  const STOPS = [
    { id: 'kiribati', iso: 'KI', country: 'Kiribati', city: 'Kiritimati', flag: '\uD83C\uDDF0\uD83C\uDDEE', lat: 1.87, lng: -157.43, utcOffset: 14, eveHour: 0.0, greeting: 'Te Mauri, Te Raoi ao Te Tabomoa!', fact: 'Kiritimati (Christmas Island) in Kiribati sits in UTC+14, making it the very first inhabited island on Earth to reach midnight on Christmas Eve.' },
    { id: 'auckland', iso: 'NZ', country: 'New Zealand', city: 'Auckland', flag: '\uD83C\uDDF3\uD83C\uDDFF', lat: -36.85, lng: 174.76, utcOffset: 13, eveHour: 1.0, greeting: 'Meri Kirihimete!', fact: 'Christmas arrives in midsummer in New Zealand, where families decorate crimson-blossomed pohutukawa trees and enjoy festive barbecues.' },
    { id: 'fiji', iso: 'FJ', country: 'Fiji', city: 'Suva', flag: '\uD83C\uDDEB\uD83C\uDDEF', lat: -18.14, lng: 178.44, utcOffset: 12, eveHour: 2.0, greeting: 'Me Nomuni na Marau ni Siga ni Sucu!', fact: 'Fijian villages celebrate Christmas with choir harmonies and traditional lovo feasts cooked underground on hot stones.' },
    { id: 'sydney', iso: 'AU', country: 'Australia', city: 'Sydney', flag: '\uD83C\uDDE6\uD83C\uDDFA', lat: -33.87, lng: 151.21, utcOffset: 11, eveHour: 3.0, greeting: 'Merry Christmas, mate!', fact: 'Santa cruises past the Sydney Opera House in warm summer air, where kids often leave out cold drinks and carrots for the reindeer.' },
    { id: 'brisbane', iso: 'AU', country: 'Australia', city: 'Brisbane', flag: '\uD83C\uDDE6\uD83C\uDDFA', lat: -27.47, lng: 153.03, utcOffset: 10, eveHour: 4.0, greeting: 'Merry Christmas!', fact: 'Brisbane hosts riverside Carols by Candlelight under warm Queensland stars before children rush home to sleep.' },
    { id: 'tokyo', iso: 'JP', country: 'Japan', city: 'Tokyo', flag: '\uD83C\uDDEF\uD83C\uDDF5', lat: 35.68, lng: 139.69, utcOffset: 9, eveHour: 5.0, greeting: 'Meri Kurisumasu!', fact: 'Tokyo glows with millions of winter illuminations, and strawberry shortcake topped with whipped cream is the favourite Christmas Eve treat.' },
    { id: 'seoul', iso: 'KR', country: 'South Korea', city: 'Seoul', flag: '\uD83C\uDDF0\uD83C\uDDF7', lat: 37.57, lng: 126.98, utcOffset: 9, eveHour: 5.45, greeting: 'Meri Keuriseumaseu!', fact: 'In South Korea, Santa is affectionately called Santa Harabeoji (Grandfather Santa), and bakeries display colourful Christmas cakes.' },
    { id: 'beijing', iso: 'CN', country: 'China', city: 'Beijing', flag: '\uD83C\uDDE8\uD83C\uDDF3', lat: 39.9, lng: 116.41, utcOffset: 8, eveHour: 6.0, greeting: 'Shengdan Kuaile!', fact: 'On Christmas Eve in China, friends gift red "peace apples" wrapped in bright paper because the words for apple and peaceful night sound alike.' },
    { id: 'singapore', iso: 'SG', country: 'Singapore', flag: '\uD83C\uDDF8\uD83C\uDDEC', city: 'Singapore', lat: 1.35, lng: 103.82, utcOffset: 8, eveHour: 6.35, greeting: 'Merry Christmas!', fact: 'Orchard Road transforms into a tropical wonderland of sparkling arches, light projections and giant festive trees.' },
    { id: 'perth', iso: 'AU', country: 'Australia', city: 'Perth', flag: '\uD83C\uDDE6\uD83C\uDDFA', lat: -31.95, lng: 115.86, utcOffset: 8, eveHour: 6.7, greeting: 'Merry Christmas!', fact: 'Perth is one of the sunniest major cities on Earth, so Rudolph switches to sunglasses while flying along the Indian Ocean coast.' },
    { id: 'bangkok', iso: 'TH', country: 'Thailand', city: 'Bangkok', flag: '\uD83C\uDDF9\uD83C\uDDED', lat: 13.76, lng: 100.5, utcOffset: 7, eveHour: 7.25, greeting: 'Suksan Wan Christmas!', fact: 'Bangkok lights up towering riverside trees and night markets with lantern-lit festive music along the Chao Phraya.' },
    { id: 'mumbai', iso: 'IN', country: 'India', city: 'Mumbai', flag: '\uD83C\uDDEE\uD83C\uDDF3', lat: 19.08, lng: 72.88, utcOffset: 5.5, eveHour: 8.5, greeting: 'Shubh Krisamas!', fact: 'Homes across Mumbai hang glowing paper Christmas stars on balconies and share sweet Kuswar treats with neighbours.' },
    { id: 'dubai', iso: 'AE', country: 'United Arab Emirates', city: 'Dubai', flag: '\uD83C\uDDE6\uD83C\uDDEA', lat: 25.2, lng: 55.27, utcOffset: 4, eveHour: 10.0, greeting: 'Eid Milad Majid!', fact: 'Santa loops past the tip of the Burj Khalifa at 2,717 feet before gliding across the desert night sky.' },
    { id: 'moscow', iso: 'RU', country: 'Russia', city: 'Moscow', flag: '\uD83C\uDDF7\uD83C\uDDFA', lat: 55.76, lng: 37.62, utcOffset: 3, eveHour: 11.0, greeting: 'S Rozhdestvom!', fact: 'Snow blankets Red Square and glittering ice rinks stay open late beneath tall fir trees decorated with glass ornaments.' },
    { id: 'nairobi', iso: 'KE', country: 'Kenya', city: 'Nairobi', flag: '\uD83C\uDDF0\uD83C\uDDEA', lat: -1.29, lng: 36.82, utcOffset: 3, eveHour: 11.45, greeting: 'Krismasi Njema!', fact: 'Families across Kenya celebrate with joyful music, colourful cypress tree decorations and big community dinners.' },
    { id: 'rovaniemi', iso: 'FI', country: 'Finland', city: 'Rovaniemi, Lapland', flag: '\uD83C\uDDEB\uD83C\uDDEE', lat: 66.5, lng: 25.73, utcOffset: 2, eveHour: 12.0, greeting: 'Hyvaa Joulua!', fact: 'Right on the Arctic Circle, Rovaniemi is Santa\'s official hometown in Lapland, where real reindeer roam snowy pine forests.' },
    { id: 'cairo', iso: 'EG', country: 'Egypt', city: 'Cairo', flag: '\uD83C\uDDEA\uD83C\uDDEC', lat: 30.04, lng: 31.24, utcOffset: 2, eveHour: 12.3, greeting: 'Eid Milad Saeed!', fact: 'Santa flies silently over the Great Pyramids of Giza under crisp desert starlight on his sweep through North Africa.' },
    { id: 'cape-town', iso: 'ZA', country: 'South Africa', city: 'Cape Town', flag: '\uD83C\uDDFF\uD83C\uDDE6', lat: -33.92, lng: 18.42, utcOffset: 2, eveHour: 12.65, greeting: 'Geseende Kersfees!', fact: 'Table Mountain wears its famous cloud "tablecloth" as summer evening carols echo across Cape Town.' },
    { id: 'paris', iso: 'FR', country: 'France', city: 'Paris', flag: '\uD83C\uDDEB\uD83C\uDDF7', lat: 48.86, lng: 2.35, utcOffset: 1, eveHour: 13.0, greeting: 'Joyeux Noel!', fact: 'Children in France leave polished shoes by the fireplace for Pere Noel to fill with sweets, toys and tangerines.' },
    { id: 'berlin', iso: 'DE', country: 'Germany', city: 'Berlin', flag: '\uD83C\uDDE9\uD83C\uDDEA', lat: 52.52, lng: 13.4, utcOffset: 1, eveHour: 13.3, greeting: 'Frohe Weihnachten!', fact: 'Germany is home to classic Christmas markets, spiced lebkuchen gingerbread and the tradition of decorating indoor evergreen trees.' },
    { id: 'rome', iso: 'IT', country: 'Italy', city: 'Rome', flag: '\uD83C\uDDEE\uD83C\uDDF9', lat: 41.9, lng: 12.5, utcOffset: 1, eveHour: 13.65, greeting: 'Buon Natale!', fact: 'In Italy, Babbo Natale delivers gifts on Christmas Eve while families enjoy sweet panettone and pandoro cakes.' },
    { id: 'london', iso: 'GB', country: 'United Kingdom', city: 'London & Leeds', flag: '\uD83C\uDDEC\uD83C\uDDE7', lat: 53.8, lng: -1.55, utcOffset: 0, eveHour: 14.0, greeting: 'Happy Christmas!', fact: 'Across London, Leeds and the UK, children hang stockings by the chimney and leave out warm mince pies and carrots for Rudolph.' },
    { id: 'reykjavik', iso: 'IS', country: 'Iceland', city: 'Reykjavik', flag: '\uD83C\uDDEE\uD83C\uDDF8', lat: 64.15, lng: -21.94, utcOffset: 0, eveHour: 14.55, greeting: 'Gledileg Jol!', fact: 'In Iceland, families exchange books on Christmas Eve (Jolabokaflod) and spend the cosy night reading with hot chocolate.' },
    { id: 'rio', iso: 'BR', country: 'Brazil', city: 'Rio de Janeiro', flag: '\uD83C\uDDE7\uD83C\uDDF7', lat: -22.91, lng: -43.17, utcOffset: -3, eveHour: 17.0, greeting: 'Feliz Natal!', fact: 'Papai Noel glides past Christ the Redeemer above Rio\'s glowing lagoon tree and lively midnight family suppers.' },
    { id: 'buenos-aires', iso: 'AR', country: 'Argentina', city: 'Buenos Aires', flag: '\uD83C\uDDE6\uD83C\uDDF7', lat: -34.6, lng: -58.38, utcOffset: -3, eveHour: 17.45, greeting: 'Feliz Navidad!', fact: 'Families in Argentina gather outdoors for warm Nochebuena dinners and release glowing paper sky lanterns at midnight.' },
    { id: 'halifax', iso: 'CA', country: 'Canada', city: 'Halifax', flag: '\uD83C\uDDE8\uD83C\uDDE6', lat: 44.65, lng: -63.57, utcOffset: -4, eveHour: 18.0, greeting: 'Merry Christmas & Joyeux Noel!', fact: 'Nova Scotia grows some of the tallest Christmas spruces in the world, welcoming Santa onto the North American coast.' },
    { id: 'new-york', iso: 'US', country: 'United States', city: 'New York', flag: '\uD83C\uDDFA\uD83C\uDDF8', lat: 40.71, lng: -74.01, utcOffset: -5, eveHour: 19.0, greeting: 'Merry Christmas!', fact: 'The sleigh swoops over the glowing Rockefeller Center Christmas tree and snowy Central Park rooftops.' },
    { id: 'toronto', iso: 'CA', country: 'Canada', city: 'Toronto', flag: '\uD83C\uDDE8\uD83C\uDDE6', lat: 43.65, lng: -79.38, utcOffset: -5, eveHour: 19.45, greeting: 'Merry Christmas!', fact: 'Canadian postal elves answer millions of letters addressed to Santa Claus at postcode H0H 0H0 every December.' },
    { id: 'chicago', iso: 'US', country: 'United States', city: 'Chicago', flag: '\uD83C\uDDFA\uD83C\uDDF8', lat: 41.88, lng: -87.63, utcOffset: -6, eveHour: 20.0, greeting: 'Merry Christmas!', fact: 'Brisk winter winds off Lake Michigan give Santa\'s sleigh a frosty tailwind across the Midwest.' },
    { id: 'mexico-city', iso: 'MX', country: 'Mexico', city: 'Mexico City', flag: '\uD83C\uDDF2\uD83C\uDDFD', lat: 19.43, lng: -99.13, utcOffset: -6, eveHour: 20.5, greeting: 'Feliz Navidad!', fact: 'Las Posadas processions, star-shaped pinatas and bright red poinsettia flowers fill Mexican plazas with holiday cheer.' },
    { id: 'denver', iso: 'US', country: 'United States', city: 'Denver', flag: '\uD83C\uDDFA\uD83C\uDDF8', lat: 39.74, lng: -104.99, utcOffset: -7, eveHour: 21.0, greeting: 'Merry Christmas!', fact: 'Climbing over the snow-capped Rocky Mountains gives the reindeer crisp alpine air and clear night skies.' },
    { id: 'los-angeles', iso: 'US', country: 'United States', city: 'Los Angeles', flag: '\uD83C\uDDFA\uD83C\uDDF8', lat: 34.05, lng: -118.24, utcOffset: -8, eveHour: 22.0, greeting: 'Merry Christmas!', fact: 'Palm trees wrapped in twinkling fairy lights guide Santa along the California coastline before the long Pacific jump.' },
    { id: 'anchorage', iso: 'US', country: 'United States', city: 'Anchorage', flag: '\uD83C\uDDFA\uD83C\uDDF8', lat: 61.22, lng: -149.9, utcOffset: -9, eveHour: 23.0, greeting: 'Merry Christmas!', fact: 'Under shimmering green northern lights in Alaska, real caribou herds look up to cheer Rudolph and the sleigh team.' },
    { id: 'honolulu', iso: 'US', country: 'United States', city: 'Honolulu', flag: '\uD83C\uDDFA\uD83C\uDDF8', lat: 21.31, lng: -157.86, utcOffset: -10, eveHour: 24.0, greeting: 'Mele Kalikimaka!', fact: 'In Hawaii, Santa swaps his heavy coat for a breezy red shirt and visits beaches lined with festive flower leis.' },
    { id: 'pago-pago', iso: 'AS', country: 'American Samoa', city: 'Pago Pago', flag: '\uD83C\uDDE6\uD83C\uDDF8', lat: -14.28, lng: -170.7, utcOffset: -11, eveHour: 25.0, greeting: 'Manuia le Kerisimasi!', fact: 'Sitting in UTC-11, American Samoa is one of the very last places on Earth to welcome Christmas morning.' },
    { id: 'north-pole', iso: 'SJ', country: 'North Pole', city: 'North Pole Workshop', flag: '\u2744\uFE0F', lat: 84.5, lng: 0.0, utcOffset: 0, eveHour: 26.0, greeting: 'Ho Ho Ho! Mission Complete!', fact: 'After delivering over two billion gifts around the globe, Santa parks the sleigh for warm cocoa and well-earned rest.' }
  ];

  /* ── Prep Test-Flight Waypoints (indices in STOPS for smooth pre-Dec 24 loop) ─ */
  const PREP_CIRCUIT_IDS = ['north-pole', 'rovaniemi', 'london', 'reykjavik', 'toronto', 'anchorage', 'tokyo', 'sydney'];

  /* ── Mrs Claus Hourly Schedule (UTC 0..23) ─────────────────────────────── */
  const MRS_CLAUS_SCHEDULE = [
    { zone: 'Bakery & Cocoa Wing', temp: 'Oven: 190\u00B0C', activity: 'Baking cinnamon mince pies for the night shift', detail: 'Tucking warm spiced mince pies into Santa\'s thermos basket and checking the gingerbread house roof.' },
    { zone: 'Flight Desk', temp: 'Aurora: Strong', activity: 'Checking Arctic wind maps with Head Elf Bernard', detail: 'Reviewing snow-cloud radar over Lapland, the North Atlantic and the Pacific islands.' },
    { zone: 'Reindeer Barn', temp: 'Barn: Cosy 12\u00B0C', activity: 'Brushing Rudolph\'s harness and polishing sleigh bells', detail: 'Making sure every brass bell rings true and every reindeer blanket is freshly fluffed.' },
    { zone: 'Gift Wrap Hall', temp: 'Ribbon Stock: 99%', activity: 'Inspecting golden bows and velvet gift tags', detail: 'Spotting hand-written wishes from children around the world and double-checking fragile parcels.' },
    { zone: 'Cosy Kitchen', temp: 'Kettle: Boiling', activity: 'Stirring a giant cauldron of marshmallow hot cocoa', detail: 'Pouring steaming mugs for elves rotating off the midnight toy-assembly shift.' },
    { zone: 'Tailor Room', temp: 'Velvet: Ready', activity: 'Mending Santa\'s mittens and airing his red winter coat', detail: 'Adding an extra thermal lining so Father Christmas stays snug at 34,000 feet.' },
    { zone: 'North Pole Post Office', temp: 'Letters: Sorted', activity: 'Reading late wish-list letters from around the globe', detail: 'Logging last-minute kindness notes straight onto the Official Nice List ledger.' },
    { zone: 'Sleigh Hangar', temp: 'Runway: Clear', activity: 'Testing sleigh runners on fresh powder snow', detail: 'Watching the Sleigh Tech elves tune the stardust navigation compass for zero wobble.' }
  ];

  const MRS_DISPATCHES = [
    'Dispatch: Sleigh weather looks crisp and clear over the Arctic Circle. Extra blankets packed for Dasher and Rudolph.',
    'Dispatch: A fresh batch of 14,000 gingerbread stars just came out of the North Pole ovens.',
    'Dispatch: Rudolph\'s nose glow passed its pre-flight fog test at 99.8% brightness.',
    'Dispatch: Elf choir practice in the Main Square is currently singing Jingle Bells in four-part harmony.',
    'Dispatch: Head Elf Bernard reports zero tangled fairy lights in the entire Toy Assembly hall today.',
    'Dispatch: Mrs Claus just added extra carrots and magic oats to the emergency sleigh snack pouch.'
  ];

  const TOP_TOYS = [
    'Lego & Robot Pets',
    'Board Games & Art Kits',
    'Bikes & Scooters',
    'Plushies & Storybooks',
    'Science & Space Sets',
    'Musical Keyboards'
  ];

  /* ── 9 Reindeer Roster ─────────────────────────────────────────────────── */
  const REINDEER = [
    { id: 'dasher', name: 'Dasher', role: 'Sprint Leader', emoji: '\uD83E\uDD8C', energy: 86 },
    { id: 'dancer', name: 'Dancer', role: 'Cloud Acrobat', emoji: '\uD83E\uDD8C', energy: 82 },
    { id: 'prancer', name: 'Prancer', role: 'Rooftop Landing Pro', emoji: '\uD83E\uDD8C', energy: 79 },
    { id: 'vixen', name: 'Vixen', role: 'Stardust Navigator', emoji: '\uD83E\uDD8C', energy: 84 },
    { id: 'comet', name: 'Comet', role: 'Supersonic Booster', emoji: '\uD83E\uDD8C', energy: 77 },
    { id: 'cupid', name: 'Cupid', role: 'Kindness Scout', emoji: '\uD83E\uDD8C', energy: 88 },
    { id: 'donner', name: 'Donner', role: 'Heavy Cargo Hauler', emoji: '\uD83E\uDD8C', energy: 81 },
    { id: 'blitzen', name: 'Blitzen', role: 'Lightning Flier', emoji: '\uD83E\uDD8C', energy: 83 },
    { id: 'rudolph', name: 'Rudolph', role: 'Fog-Beacon Captain', emoji: '\uD83E\uDD8C', energy: 92, isRudolph: true }
  ];

  const TREATS = {
    carrot: { label: 'Crunchy Carrot', boost: 12, sfx: 'crunch', icon: '\uD83E\uDD55' },
    oats: { label: 'Magic Oats', boost: 18, sfx: 'sparkle', icon: '\u2728' },
    pie: { label: 'Mince Pie', boost: 15, sfx: 'pop', icon: '\uD83E\uDD67' }
  };

  /* ── Elf Name Tables ───────────────────────────────────────────────────── */
  const ELF_FIRST = [
    'Sparkle', 'Jingle', 'Tinsel', 'Frosty', 'Peppermint', 'Twinkle', 'Nutmeg', 'Snowdrop',
    'Bramble', 'Ginger', 'Holly', 'Icicle', 'Cinnamon', 'Pippin', 'Starlight', 'Clover',
    'Mistletoe', 'Crackle', 'Sugarplum', 'Pudding', 'Shimmer', 'Biscuit', 'Waffles', 'Flurry',
    'Yule', 'Zippy'
  ];

  const ELF_LAST = [
    'Snowball', 'Candy-Cane', 'Tinsel-Toes', 'Mince-Pie', 'Jingle-Bells', 'Frost-Bite',
    'Cocoa-Bean', 'Sleigh-Spark', 'Star-Gazer', 'Cookie-Crumb', 'Pine-Cone', 'North-Wind'
  ];

  const ELF_JOBS = [
    'Chief Mince Pie Quality Tester',
    'Senior Reindeer Carrot Wrangler',
    'Head of Shiny Wrapping Paper',
    'Captain of the Sleigh Bell Orchestra',
    'Official Snowflake Pattern Designer',
    'Turbo Toy-Train Track Inspector',
    'Lead Marshmallow Cocoa Stirrer',
    'Rudolph Nose-Polish Specialist',
    'Northern Lights Weather Watcher',
    'Master Chimney Sparkle Sweeper',
    'Express Wish-List Decoder',
    'Director of Midnight Giggles'
  ];

  /* ── Mutable Runtime State ─────────────────────────────────────────────── */
  let simMode = false;
  let simHour = 0.0; // 0..26 (hours since Dec 24 10:00 UTC)
  let simAutoPlay = false;
  let inspectedStopId = 'london';
  let userPinnedInspector = false;
  let selectedTreat = 'carrot';
  let snacksFed = 0;
  let mrsDispatchIdx = 0;
  let mrsCheckins = 0;
  let lastNiceProfile = null;
  let snowEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentState = null;

  /* ── Web Audio API Festive Soundboard (Zero External Audio Files) ──────── */
  let audioCtx = null;
  let fireplaceNodes = null;
  let fireplaceTimer = null;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function createNoiseBuffer(ctx, seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  function stopFireplace() {
    if (fireplaceTimer) {
      clearInterval(fireplaceTimer);
      fireplaceTimer = null;
    }
    if (fireplaceNodes) {
      try {
        fireplaceNodes.gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
        setTimeout(function () {
          try { fireplaceNodes && fireplaceNodes.src.stop(); } catch (e) {}
          fireplaceNodes = null;
        }, 280);
      } catch (e) {
        fireplaceNodes = null;
      }
    }
    const btn = document.getElementById('st-fireplace-btn');
    if (btn) {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    }
  }

  function playSfx(name) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (name === 'fireplace') {
      if (fireplaceNodes) {
        stopFireplace();
        showToast('Fireplace crackle paused');
        return;
      }
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, 2.5);
      src.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 340;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.35);

      src.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      fireplaceNodes = { src: src, gain: gain };

      const btn = document.getElementById('st-fireplace-btn');
      if (btn) {
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
      }
      showToast('Cosy North Pole fireplace crackling');

      let ticks = 0;
      fireplaceTimer = setInterval(function () {
        if (!fireplaceNodes || !audioCtx) return;
        ticks++;
        if (ticks > 90) {
          stopFireplace();
          return;
        }
        if (Math.random() < 0.65) {
          const t = audioCtx.currentTime;
          const popSrc = audioCtx.createBufferSource();
          popSrc.buffer = createNoiseBuffer(audioCtx, 0.03);
          const bp = audioCtx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1200 + Math.random() * 2400;
          bp.Q.value = 3.5;
          const g = audioCtx.createGain();
          g.gain.setValueAtTime(0.06 + Math.random() * 0.08, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
          popSrc.connect(bp);
          bp.connect(g);
          g.connect(audioCtx.destination);
          popSrc.start(t);
        }
      }, 220);
      return;
    }

    if (name === 'bell') {
      const hits = [0, 0.09, 0.19, 0.32];
      hits.forEach(function (offset, idx) {
        const t = now + offset;
        const nSrc = ctx.createBufferSource();
        nSrc.buffer = createNoiseBuffer(ctx, 0.09);
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 5400 + idx * 550;
        hp.Q.value = 5.5;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.14, t);
        nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        nSrc.connect(hp);
        hp.connect(nGain);
        nGain.connect(ctx.destination);
        nSrc.start(t);

        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(2637 + (idx % 2) * 520, t);
        const oGain = ctx.createGain();
        oGain.gain.setValueAtTime(0.075, t);
        oGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(oGain);
        oGain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.17);
      });
      return;
    }

    if (name === 'whoosh') {
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = createNoiseBuffer(ctx, 0.65);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(260, now);
      bp.frequency.exponentialRampToValueAtTime(2400, now + 0.25);
      bp.frequency.exponentialRampToValueAtTime(420, now + 0.62);
      bp.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.2, now + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.64);
      nSrc.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      nSrc.start(now);

      [880, 1174.66, 1567.98].forEach(function (freq, i) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + 0.08 * i);
        const og = ctx.createGain();
        og.gain.setValueAtTime(0.05, now + 0.08 * i);
        og.gain.exponentialRampToValueAtTime(0.0001, now + 0.08 * i + 0.28);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(now + 0.08 * i);
        osc.stop(now + 0.08 * i + 0.3);
      });
      return;
    }

    if (name === 'chime') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (freq, i) {
        const t = now + i * 0.095;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.4);
      });
      return;
    }

    if (name === 'crunch') {
      [0, 0.075, 0.14].forEach(function (off) {
        const t = now + off;
        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(ctx, 0.055);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1650 + Math.random() * 900;
        bp.Q.value = 2.2;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(t);
      });
      return;
    }

    if (name === 'pop') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
      return;
    }

    if (name === 'sparkle') {
      const freqs = [1046.5, 1318.5, 1567.98, 2093.0, 2637.02];
      freqs.forEach(function (freq, i) {
        const t = now + i * 0.055;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.08, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.27);
      });
    }
  }

  /* ── Helper Utilities ──────────────────────────────────────────────────── */
  let toastTimeout = null;
  function showToast(msg) {
    const el = document.getElementById('st-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () {
      el.classList.remove('show');
    }, 2700);
  }

  function formatInt(n) {
    return Math.round(n).toLocaleString('en-GB');
  }

  function pad2(n) {
    return String(Math.floor(n)).padStart(2, '0');
  }

  function formatUtcOffset(off) {
    if (off === 0) return 'UTC+0';
    const sign = off > 0 ? '+' : '-';
    const abs = Math.abs(off);
    const hrs = Math.floor(abs);
    const mins = Math.round((abs - hrs) * 60);
    return mins ? 'UTC' + sign + hrs + ':' + pad2(mins) : 'UTC' + sign + hrs;
  }

  function getLocalTimeForOffset(nowDate, utcOffset) {
    const utcMs = nowDate.getTime() + nowDate.getTimezoneOffset() * 60000;
    const target = new Date(utcMs + utcOffset * 3600000);
    return pad2(target.getHours()) + ':' + pad2(target.getMinutes());
  }

  function interpolateLng(lng1, lng2, t) {
    let delta = lng2 - lng1;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    let res = lng1 + delta * t;
    if (res > 180) res -= 360;
    if (res < -180) res += 360;
    return res;
  }

  function getStopById(id) {
    for (let i = 0; i < STOPS.length; i++) {
      if (STOPS[i].id === id) return STOPS[i];
    }
    return STOPS[0];
  }

  function getStopIndexById(id) {
    for (let i = 0; i < STOPS.length; i++) {
      if (STOPS[i].id === id) return i;
    }
    return 0;
  }

  /* ── Real Date / Timezone Engine ───────────────────────────────────────── */
  function computeState(now) {
    const year = now.getUTCFullYear();
    const eveStart = Date.UTC(year, 11, 24, 10, 0, 0); // Dec 24 10:00 UTC
    const eveEnd = Date.UTC(year, 11, 25, 12, 0, 0);   // Dec 25 12:00 UTC
    const nowMs = now.getTime();
    const isLiveEve = nowMs >= eveStart && nowMs <= eveEnd;

    let currentStop;
    let prevStop;
    let nextStop;
    let progressBetween = 0;
    let lat = 84.5;
    let lng = 0;
    let visitedIsos = [];
    let visitedStopIds = [];
    let activeHour = 0;
    let presents = 0;
    let mincePies = 0;
    let carrots = 0;

    if (simMode || isLiveEve) {
      activeHour = simMode ? simHour : (nowMs - eveStart) / 3600000;
      activeHour = Math.max(0, Math.min(26, activeHour));

      let curIdx = 0;
      for (let i = 0; i < STOPS.length; i++) {
        if (activeHour >= STOPS[i].eveHour) {
          curIdx = i;
        }
      }

      currentStop = STOPS[curIdx];
      prevStop = STOPS[Math.max(0, curIdx - 1)];
      nextStop = STOPS[Math.min(STOPS.length - 1, curIdx + 1)];

      const span = Math.max(0.01, nextStop.eveHour - currentStop.eveHour);
      progressBetween = curIdx === STOPS.length - 1 ? 1 : Math.max(0, Math.min(1, (activeHour - currentStop.eveHour) / span));

      lat = currentStop.lat + (nextStop.lat - currentStop.lat) * progressBetween;
      lng = interpolateLng(currentStop.lng, nextStop.lng, progressBetween);

      const isoSet = {};
      for (let j = 0; j <= curIdx; j++) {
        visitedStopIds.push(STOPS[j].id);
        if (STOPS[j].iso && !isoSet[STOPS[j].iso]) {
          isoSet[STOPS[j].iso] = true;
          visitedIsos.push(STOPS[j].iso);
        }
      }

      const frac = activeHour / 26;
      presents = Math.floor(frac * 2400000000);
      mincePies = Math.floor(frac * 18500000);
      carrots = Math.floor(frac * 42300000) + snacksFed;
    } else {
      // North Pole Prep & Reindeer Test Flight: smoothly loop Arctic & iconic waypoints
      const circuit = PREP_CIRCUIT_IDS.map(getStopById);
      const cycleSeconds = 240; // 4-minute full test loop
      const totalSec = (nowMs / 1000) % cycleSeconds;
      const segDur = cycleSeconds / circuit.length;
      const segIdx = Math.floor(totalSec / segDur);
      progressBetween = (totalSec % segDur) / segDur;

      currentStop = circuit[segIdx];
      prevStop = circuit[(segIdx - 1 + circuit.length) % circuit.length];
      nextStop = circuit[(segIdx + 1) % circuit.length];

      lat = currentStop.lat + (nextStop.lat - currentStop.lat) * progressBetween;
      lng = interpolateLng(currentStop.lng, nextStop.lng, progressBetween);

      // Mark test-flight checkpoints visited on this lap
      const isoSet = {};
      for (let k = 0; k <= segIdx; k++) {
        visitedStopIds.push(circuit[k].id);
        if (circuit[k].iso && !isoSet[circuit[k].iso]) {
          isoSet[circuit[k].iso] = true;
          visitedIsos.push(circuit[k].iso);
        }
      }

      // Presents wrapped & loaded toward 2.4B Christmas target
      const dec1 = Date.UTC(year, 11, 1, 0, 0, 0);
      let prepFrac = (nowMs - dec1) / (eveStart - dec1);
      if (prepFrac < 0 || prepFrac > 1) {
        prepFrac = 0.72 + ((nowMs / 1000) % 86400) / 86400 * 0.16;
      }
      prepFrac = Math.max(0.18, Math.min(0.992, prepFrac));
      presents = Math.floor(prepFrac * 2400000000);
      mincePies = 1420 + Math.floor(((nowMs / 1000) % 3600) * 0.4);
      carrots = 3850 + Math.floor(((nowMs / 1000) % 3600) * 0.9) + snacksFed;
    }

    const wave = Math.sin(nowMs / 2400);
    const baseSpeed = (simMode || isLiveEve) ? 2380 : 1120;
    const speedMph = Math.round(baseSpeed + wave * 115);
    const mach = (speedMph / 767.27).toFixed(1);
    const altitudeFt = Math.round(((simMode || isLiveEve) ? 34500 : 21400) + Math.cos(nowMs / 3100) * 950);
    const rudolph = REINDEER[8];
    const rudolphGlow = Math.min(100, Math.max(84, (rudolph.energy * 0.18 + 82.8 + wave * 0.6))).toFixed(1);

    return {
      currentStop: currentStop,
      nextStop: nextStop,
      prevStop: prevStop,
      progressBetween: progressBetween,
      lat: Number(lat.toFixed(4)),
      lng: Number(lng.toFixed(4)),
      visitedIsos: visitedIsos,
      visitedStopIds: visitedStopIds,
      isLiveEve: isLiveEve,
      simMode: simMode,
      simHour: activeHour,
      stops: STOPS,
      presents: presents,
      telemetry: {
        speedMph: speedMph,
        mach: mach,
        altitudeFt: altitudeFt,
        rudolphGlow: rudolphGlow,
        mincePies: mincePies,
        carrots: carrots
      }
    };
  }

  /* ── UI Updaters ───────────────────────────────────────────────────────── */
  function updateCountdown(now) {
    const year = now.getFullYear();
    let target = new Date(year, 11, 25, 0, 0, 0);
    const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;
    if (now > target && !isChristmasDay) {
      target = new Date(year + 1, 11, 25, 0, 0, 0);
    }

    const labelEl = document.getElementById('st-countdown-label');
    const dEl = document.getElementById('st-cd-days');
    const hEl = document.getElementById('st-cd-hours');
    const mEl = document.getElementById('st-cd-mins');
    const sEl = document.getElementById('st-cd-secs');
    if (!dEl) return;

    if (isChristmasDay) {
      if (labelEl) labelEl.textContent = 'Merry Christmas! Deliveries Underway';
      dEl.textContent = '00';
      hEl.textContent = '00';
      mEl.textContent = '00';
      sEl.textContent = '00';
      return;
    }

    const diff = Math.max(0, target.getTime() - now.getTime());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    if (labelEl) labelEl.textContent = 'Countdown to Christmas Morning';
    dEl.textContent = String(days).padStart(2, '0');
    hEl.textContent = pad2(hours);
    mEl.textContent = pad2(mins);
    sEl.textContent = pad2(secs);
  }

  function updateRadarUI(state, now) {
    const badge = document.getElementById('st-status-badge');
    const badgeText = document.getElementById('st-status-text');
    const modeTag = document.getElementById('st-radar-mode-tag');

    if (badge && badgeText) {
      badge.classList.remove('is-live', 'is-sim');
      if (state.simMode) {
        badge.classList.add('is-sim');
        badgeText.textContent = 'Time-Travel Simulator: Christmas Eve';
        if (modeTag) modeTag.textContent = 'Simulator Active';
      } else if (state.isLiveEve) {
        badge.classList.add('is-live');
        badgeText.textContent = 'LIVE CHRISTMAS EVE DELIVERY';
        if (modeTag) modeTag.textContent = 'LIVE DELIVERY';
      } else {
        badgeText.textContent = 'North Pole Prep & Reindeer Test Flight';
        if (modeTag) modeTag.textContent = 'Live Test Flight';
      }
    }

    const cur = state.currentStop;
    const next = state.nextStop;

    const setEl = function (id, txt) {
      const e = document.getElementById(id);
      if (e) e.textContent = txt;
    };

    setEl('st-cur-flag', cur.flag);
    setEl('st-cur-city', cur.city);
    setEl('st-cur-country', cur.country);
    setEl('st-cur-greeting', cur.greeting);
    setEl('st-cur-local-time', getLocalTimeForOffset(now, cur.utcOffset));
    setEl('st-next-stop', next.city + ', ' + next.country);

    if (state.simMode || state.isLiveEve) {
      const remHours = Math.max(0, next.eveHour - state.simHour);
      const remMins = Math.round(remHours * 60);
      setEl('st-next-eta', remMins <= 1 ? 'Arriving now!' : remMins + ' min');
    } else {
      const remSecs = Math.max(1, Math.round((1 - state.progressBetween) * 30));
      setEl('st-next-eta', remSecs + 's (test leg)');
    }

    // Simulator clock readout
    const simBase = Date.UTC(now.getUTCFullYear(), 11, 24, 10, 0, 0) + state.simHour * 3600000;
    const simDate = new Date(simBase);
    const dayStr = simDate.getUTCDate() === 24 ? 'Dec 24' : 'Dec 25';
    setEl('st-sim-clock', dayStr + ' \u00B7 ' + pad2(simDate.getUTCHours()) + ':' + pad2(simDate.getUTCMinutes()) + ' UTC');

    const slider = document.getElementById('st-sim-slider');
    if (slider && document.activeElement !== slider) {
      slider.value = state.simHour.toFixed(2);
    }

    const liveBtn = document.getElementById('st-live-btn');
    if (liveBtn) {
      liveBtn.classList.toggle('active', !state.simMode);
    }

    // Telemetry strip
    setEl('st-tel-speed', formatInt(state.telemetry.speedMph) + ' mph');
    setEl('st-tel-mach', 'Mach ' + state.telemetry.mach);
    setEl('st-tel-altitude', formatInt(state.telemetry.altitudeFt) + ' ft');
    setEl('st-tel-rudolph', state.telemetry.rudolphGlow + '%');
    setEl('st-tel-pies', formatInt(state.telemetry.mincePies));
    setEl('st-tel-carrots', formatInt(state.telemetry.carrots));

    if (!userPinnedInspector) {
      inspectedStopId = cur.id;
    }
    renderStopInspector(state);
  }

  function renderStopInspector(state) {
    const stop = getStopById(inspectedStopId);
    const setEl = function (id, txt) {
      const e = document.getElementById(id);
      if (e) e.textContent = txt;
    };

    setEl('st-insp-flag', stop.flag);
    setEl('st-insp-utc', formatUtcOffset(stop.utcOffset));
    setEl('st-insp-title', stop.city + ', ' + stop.country);
    setEl('st-insp-greeting', stop.greeting);
    setEl('st-insp-fact', stop.fact);

    const statusEl = document.getElementById('st-insp-status');
    if (statusEl && state) {
      if (state.currentStop.id === stop.id) {
        statusEl.textContent = (state.simMode || state.isLiveEve) ? 'Delivering Now' : 'Test Flight Active';
        statusEl.className = 'st-pill-tag st-pill-tag--crimson';
      } else if (state.visitedStopIds.indexOf(stop.id) !== -1) {
        statusEl.textContent = 'Visited';
        statusEl.className = 'st-pill-tag';
      } else {
        statusEl.textContent = 'Coming Up';
        statusEl.className = 'st-pill-tag st-pill-tag--cyan';
      }
    }
  }

  function updateMissionControl(state, now) {
    const setEl = function (id, txt) {
      const e = document.getElementById(id);
      if (e) e.textContent = txt;
    };

    // 1. Presents Odometer
    const totalTarget = 2400000000;
    const pct = Math.min(100, (state.presents / totalTarget) * 100);
    setEl('st-presents-heading', (state.simMode || state.isLiveEve) ? 'Presents Delivered Tonight' : 'Presents Wrapped & Loaded');
    setEl('st-presents-sub', (state.simMode || state.isLiveEve) ? 'Live chimney drop odometer across 36 global stops' : 'Sleigh cargo bay loading at the North Pole');
    setEl('st-presents-count', formatInt(state.presents));
    setEl('st-presents-pct', pct.toFixed(1) + '% of 2.4B Christmas target');
    const rate = (state.simMode || state.isLiveEve) ? Math.round(24800 + Math.sin(now.getTime() / 1300) * 1800) : Math.round(410 + Math.sin(now.getTime() / 1600) * 45);
    setEl('st-presents-rate', '+' + formatInt(rate) + ' / sec');

    const pBar = document.getElementById('st-presents-bar');
    const pTrack = document.getElementById('st-presents-track');
    if (pBar) pBar.style.width = pct.toFixed(1) + '%';
    if (pTrack) pTrack.setAttribute('aria-valuenow', String(Math.round(pct)));

    const toyIdx = Math.floor(now.getTime() / 12000) % TOP_TOYS.length;
    setEl('st-top-toy', TOP_TOYS[toyIdx]);
    setEl('st-paper-used', formatInt(state.presents * 0.00022) + ' km');

    // 2. Elves Working vs Sleeping (shift-driven by UTC hour)
    const utcHour = now.getUTCHours();
    const totalElves = 125000;
    const shiftWave = (state.simMode || state.isLiveEve)
      ? 0.88 + Math.sin((utcHour / 24) * Math.PI * 2) * 0.05
      : 0.68 + Math.sin(((utcHour - 4) / 24) * Math.PI * 2) * 0.14;
    const working = Math.round(totalElves * shiftWave);
    const sleeping = totalElves - working;
    const workPct = (working / totalElves) * 100;
    const sleepPct = 100 - workPct;

    setEl('st-elves-working-count', formatInt(working));
    setEl('st-elves-sleeping-count', formatInt(sleeping));
    const wBar = document.getElementById('st-elves-working-bar');
    const sBar = document.getElementById('st-elves-sleeping-bar');
    if (wBar) wBar.style.width = workPct.toFixed(1) + '%';
    if (sBar) sBar.style.width = sleepPct.toFixed(1) + '%';

    const toys = Math.round(working * 0.39);
    const wrap = Math.round(working * 0.28);
    const deer = Math.round(working * 0.15);
    const tech = working - toys - wrap - deer;
    setEl('st-dept-toys', formatInt(toys));
    setEl('st-dept-wrap', formatInt(wrap));
    setEl('st-dept-reindeer', formatInt(deer));
    setEl('st-dept-sleigh', formatInt(tech));
    setEl('st-dept-sleep', formatInt(sleeping));

    // 3. Mrs Claus Hourly Activity
    setEl('st-np-clock', pad2(now.getUTCHours()) + ':' + pad2(now.getUTCMinutes()) + ' UTC');
    const slot = MRS_CLAUS_SCHEDULE[(utcHour + mrsCheckins) % MRS_CLAUS_SCHEDULE.length];
    setEl('st-mrs-zone', slot.zone);
    setEl('st-mrs-temp', slot.temp);
    setEl('st-mrs-activity', slot.activity);
    setEl('st-mrs-detail', slot.detail);

    // 4. Nice vs Naughty live gentle pulse around 97.8%
    const niceVal = (97.8 + Math.sin(now.getTime() / 5000) * 0.15);
    const naughtyVal = 100 - niceVal;
    setEl('st-nice-pct', niceVal.toFixed(1) + '%');
    setEl('st-naughty-pct', naughtyVal.toFixed(1) + '%');
    const nBar = document.getElementById('st-nice-bar');
    const kBar = document.getElementById('st-naughty-bar');
    if (nBar) nBar.style.width = niceVal.toFixed(1) + '%';
    if (kBar) kBar.style.width = naughtyVal.toFixed(1) + '%';
  }

  /* ── Nice List Checker, Elf Name & Official Certificate PNG ────────────── */
  function generateElfProfile(rawName, monthIdx) {
    const clean = rawName.trim().slice(0, 28);
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
      hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
    }
    const firstCode = clean.toUpperCase().charCodeAt(0) - 65;
    const firstIdx = (firstCode >= 0 && firstCode < 26) ? firstCode : (hash % ELF_FIRST.length);
    const mIdx = Math.max(0, Math.min(11, parseInt(monthIdx, 10) || 0));
    const elfName = ELF_FIRST[firstIdx] + ' ' + ELF_LAST[mIdx];
    const elfJob = ELF_JOBS[(hash + mIdx) % ELF_JOBS.length];

    return {
      childName: clean,
      elfName: elfName,
      elfJob: elfJob,
      monthIdx: mIdx,
      year: new Date().getFullYear()
    };
  }

  function downloadNiceListCertificate(profile) {
    if (!profile) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 850;
    const ctx = canvas.getContext('2d');

    // Deep midnight festive gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, 1200, 850);
    bg.addColorStop(0, '#0f1224');
    bg.addColorStop(0.5, '#171933');
    bg.addColorStop(1, '#1c1022');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 850);

    // Subtle starry snow dots
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 64; i++) {
      const sx = (i * 197 + 43) % 1160 + 20;
      const sy = (i * 131 + 29) % 810 + 20;
      const r = (i % 3) + 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer Gold Frame & Inner Crimson Accent Border
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 8;
    ctx.strokeRect(32, 32, 1136, 786);

    ctx.strokeStyle = '#ff2e63';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, 1104, 754);

    // Corner golden stars
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    [[74, 86], [1126, 86], [74, 784], [1126, 784]].forEach(function (pt) {
      ctx.fillText('\u2605', pt[0], pt[1]);
    });

    // Header
    ctx.fillStyle = '#00eefc';
    ctx.font = '700 22px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('NORTH POLE WORKSHOP \u00B7 OFFICIAL DISPATCH', 600, 118);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 54px "Space Grotesk", Georgia, serif';
    ctx.fillText('OFFICIAL NICE LIST CERTIFICATE', 600, 186);

    // Decorative gold divider
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 214);
    ctx.lineTo(980, 214);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 26px Manrope, Arial, sans-serif';
    ctx.fillText('This proudly certifies that', 600, 274);

    // Child's Name
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 68px "Space Grotesk", Georgia, serif';
    ctx.fillText(profile.childName, 600, 358);

    // Green verified ribbon pill
    ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(330, 392, 540, 56, 28);
    } else {
      ctx.rect(330, 392, 540, 56);
    }
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#86efac';
    ctx.font = '800 24px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('\u2714  VERIFIED ON SANTA\'S ' + profile.year + ' NICE LIST', 600, 428);

    // Elf Name & Department Box
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(150, 482, 900, 146, 18);
    } else {
      ctx.rect(150, 482, 900, 146);
    }
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 20px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('OFFICIAL ELF NAME', 390, 524);
    ctx.fillText('NORTH POLE DEPARTMENT ROLE', 810, 524);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px "Space Grotesk", Arial, sans-serif';
    ctx.fillText(profile.elfName, 390, 574);

    ctx.font = '700 24px Manrope, Arial, sans-serif';
    ctx.fillText(profile.elfJob, 810, 572);

    // Wax Seal Emblem
    ctx.save();
    ctx.translate(600, 706);
    ctx.fillStyle = '#ff2e63';
    ctx.beginPath();
    ctx.arc(0, 0, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = '800 15px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('NORTH POLE', 0, -8);
    ctx.fillStyle = '#fde68a';
    ctx.font = '900 19px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('APPROVED', 0, 16);
    ctx.restore();

    // Signatures
    ctx.fillStyle = '#fde68a';
    ctx.font = 'italic 32px Georgia, serif';
    ctx.fillText('Father Christmas', 280, 712);
    ctx.fillText('Mrs Claus', 920, 712);

    ctx.strokeStyle = 'rgba(248,245,253,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(160, 728);
    ctx.lineTo(400, 728);
    ctx.moveTo(800, 728);
    ctx.lineTo(1040, 728);
    ctx.stroke();

    ctx.fillStyle = '#acaab1';
    ctx.font = '600 16px Manrope, Arial, sans-serif';
    ctx.fillText('Chief Sleigh Commander', 280, 752);
    ctx.fillText('Keeper of the Nice List', 920, 752);

    ctx.fillStyle = 'rgba(248,245,253,0.45)';
    ctx.font = '600 14px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('johnb.io/santa-tracker', 600, 790);

    const slug = profile.childName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'friend';
    const link = document.createElement('a');
    link.download = 'nice-list-certificate-' + slug + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();

    playSfx('sparkle');
    showToast('Downloaded Official Nice List Certificate for ' + profile.childName + '!');
  }

  /* ── Reindeer Stable Renderer & Feeding ────────────────────────────────── */
  function getReindeerMood(energy) {
    if (energy >= 95) return 'Supercharged!';
    if (energy >= 80) return 'Ready to fly';
    if (energy >= 60) return 'Happy & trotting';
    return 'Hungry for a snack';
  }

  function renderReindeerGrid() {
    const grid = document.getElementById('st-reindeer-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const treat = TREATS[selectedTreat];

    REINDEER.forEach(function (deer) {
      const card = document.createElement('div');
      card.className = 'st-reindeer-card' + (deer.isRudolph ? ' is-rudolph' : '');
      card.dataset.reindeer = deer.id;

      card.innerHTML =
        '<div class="st-reindeer-top">' +
          '<div class="st-reindeer-avatar" aria-hidden="true">' + deer.emoji + '</div>' +
          '<div>' +
            '<div class="st-reindeer-name">' + deer.name + '</div>' +
            '<div class="st-reindeer-role">' + deer.role + '</div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="st-energy-row"><span>Flight Energy</span><strong class="st-deer-pct">' + Math.round(deer.energy) + '%</strong></div>' +
          '<div class="st-energy-track"><div class="st-energy-fill" style="width:' + Math.round(deer.energy) + '%"></div></div>' +
        '</div>' +
        '<div class="st-reindeer-foot">' +
          '<span class="st-reindeer-mood">' + getReindeerMood(deer.energy) + '</span>' +
          '<button type="button" class="st-btn st-btn--sm st-feed-btn" data-feed="' + deer.id + '">' +
            treat.icon + ' Feed' +
          '</button>' +
        '</div>';

      grid.appendChild(card);
    });
  }

  function updateReindeerCardDOM(deer, boostedAmount) {
    const card = document.querySelector('.st-reindeer-card[data-reindeer="' + deer.id + '"]');
    if (!card) return;
    const pct = Math.round(deer.energy);
    const pctEl = card.querySelector('.st-deer-pct');
    const fillEl = card.querySelector('.st-energy-fill');
    const moodEl = card.querySelector('.st-reindeer-mood');
    if (pctEl) pctEl.textContent = pct + '%';
    if (fillEl) fillEl.style.width = pct + '%';
    if (moodEl) moodEl.textContent = getReindeerMood(deer.energy);

    if (boostedAmount) {
      card.classList.add('is-fed');
      setTimeout(function () { card.classList.remove('is-fed'); }, 550);

      const pop = document.createElement('span');
      pop.className = 'st-sparkle-pop';
      pop.textContent = TREATS[selectedTreat].icon + ' +' + boostedAmount + '%';
      card.appendChild(pop);
      setTimeout(function () { pop.remove(); }, 900);
    }
  }

  function feedReindeer(deerId, silent) {
    const treat = TREATS[selectedTreat];
    const deer = REINDEER.find(function (r) { return r.id === deerId; });
    if (!deer) return;

    deer.energy = Math.min(100, deer.energy + treat.boost);
    snacksFed += 1;

    const totalEl = document.getElementById('st-snacks-fed');
    if (totalEl) totalEl.textContent = formatInt(snacksFed);

    updateReindeerCardDOM(deer, treat.boost);
    if (!silent) {
      playSfx(treat.sfx);
      showToast(deer.name + ' munched a ' + treat.label + '! (' + Math.round(deer.energy) + '% energy)');
    }
  }

  /* ── Canvas Snowfall Overlay ───────────────────────────────────────────── */
  function initSnowfall() {
    const canvas = document.getElementById('st-snow-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = width < 640 ? 42 : 85;
      if (flakes.length !== count) {
        flakes = [];
        for (let i = 0; i < count; i++) {
          flakes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 1.1 + Math.random() * 2.6,
            vy: 0.45 + Math.random() * 1.1,
            vx: -0.35 + Math.random() * 0.7,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.3 + Math.random() * 0.55
          });
        }
      }
    }

    function draw() {
      if (!snowEnabled) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.015;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.35;
        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.fillStyle = 'rgba(248, 245, 253, ' + f.alpha.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    const toggleBtn = document.getElementById('st-snow-toggle');
    const toggleLbl = document.getElementById('st-snow-label');

    function syncSnowUI() {
      canvas.classList.toggle('st-snow-hidden', !snowEnabled);
      if (toggleBtn) {
        toggleBtn.classList.toggle('active', snowEnabled);
        toggleBtn.setAttribute('aria-pressed', String(snowEnabled));
      }
      if (toggleLbl) {
        toggleLbl.textContent = snowEnabled ? 'Snowfall: On' : 'Snowfall: Off';
      }
      if (snowEnabled && !rafId) {
        draw();
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        snowEnabled = !snowEnabled;
        syncSnowUI();
        playSfx('pop');
      });
    }

    syncSnowUI();
  }

  /* ── Broadcast State & Main Tick ───────────────────────────────────────── */
  function tick(emitNow) {
    const now = new Date();
    if (simMode && simAutoPlay) {
      simHour += 0.14;
      if (simHour > 26) simHour = 0;
    }

    // Gentle energy drain on reindeer every few ticks so kids can keep feeding
    if (!emitNow && Math.random() < 0.28) {
      const idx = Math.floor(Math.random() * REINDEER.length);
      if (REINDEER[idx].energy > 58) {
        REINDEER[idx].energy = Math.max(58, REINDEER[idx].energy - 1);
        updateReindeerCardDOM(REINDEER[idx], 0);
      }
    }

    currentState = computeState(now);
    updateCountdown(now);
    updateRadarUI(currentState, now);
    updateMissionControl(currentState, now);

    window.dispatchEvent(new CustomEvent('santa:state', { detail: currentState }));
  }

  function jumpToStop(stopId, playSound) {
    const stop = getStopById(stopId);
    simMode = true;
    simAutoPlay = false;
    simHour = stop.eveHour;
    inspectedStopId = stop.id;
    userPinnedInspector = true;

    const playBtn = document.getElementById('st-sim-play-btn');
    const playLbl = document.getElementById('st-sim-play-label');
    if (playBtn) {
      playBtn.classList.remove('active');
      playBtn.setAttribute('aria-pressed', 'false');
    }
    if (playLbl) playLbl.textContent = 'Auto-Fly 24h';

    document.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.jump === stop.id);
    });

    tick(true);
    if (playSound !== false) {
      playSfx('whoosh');
      showToast('Time-Travelled to ' + stop.city + ', ' + stop.country + '!');
    }
  }

  function returnToLive() {
    simMode = false;
    simAutoPlay = false;
    userPinnedInspector = false;

    document.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.classList.remove('active');
    });
    const playBtn = document.getElementById('st-sim-play-btn');
    const playLbl = document.getElementById('st-sim-play-label');
    if (playBtn) {
      playBtn.classList.remove('active');
      playBtn.setAttribute('aria-pressed', 'false');
    }
    if (playLbl) playLbl.textContent = 'Auto-Fly 24h';

    tick(true);
    playSfx('bell');
    showToast('Returned to Live North Pole Radar');
  }

  /* ── Hero Soundboard Audio Clips (/audio/santa/*.mp4, lazy preload="none") ─ */
  const SOUNDBOARD_CLIPS = {
    bell: { src: '/audio/santa/jingle-bells.mp4', label: 'Jingle Bells', loop: false, fallback: 'bell' },
    whoosh: { src: '/audio/santa/sleigh-whoosh.mp4', label: 'Sleigh Whoosh', loop: false, fallback: 'whoosh' },
    hohoho: { src: '/audio/santa/santa-ho-ho-ho.mp4', label: 'Ho Ho Ho!', loop: false, fallback: 'chime' },
    fireplace: { src: '/audio/santa/fireplace-crackle.mp4', label: 'Fireplace Crackle', loop: true, fallback: 'fireplace' }
  };

  const soundboardPlayers = {};

  function setSoundboardButtonState(key, isPlaying) {
    document.querySelectorAll('.st-soundboard [data-sfx="' + key + '"]').forEach(function (btn) {
      btn.classList.toggle('active', isPlaying);
      btn.classList.toggle('is-playing', isPlaying);
      btn.setAttribute('aria-pressed', String(isPlaying));
    });
  }

  function stopSoundboardClip(key) {
    const player = soundboardPlayers[key];
    if (player && !player.paused) {
      try {
        player.pause();
        player.currentTime = 0;
      } catch (e) {}
    }
    setSoundboardButtonState(key, false);
  }

  function getSoundboardPlayer(key) {
    const spec = SOUNDBOARD_CLIPS[key];
    if (!spec) return null;
    if (!soundboardPlayers[key]) {
      const audio = new Audio();
      audio.preload = 'none';
      audio.src = spec.src;
      audio.loop = Boolean(spec.loop);
      audio.volume = spec.loop ? 0.65 : 0.92;

      audio.addEventListener('ended', function () {
        if (!spec.loop) {
          setSoundboardButtonState(key, false);
        }
      });

      audio.addEventListener('error', function () {
        setSoundboardButtonState(key, false);
      });

      soundboardPlayers[key] = audio;
    }
    return soundboardPlayers[key];
  }

  function playSoundboard(key) {
    const spec = SOUNDBOARD_CLIPS[key];
    if (!spec) {
      playSfx(key);
      return;
    }

    // If Web Audio fireplace fallback is running, stop it cleanly when toggling fireplace
    if (key === 'fireplace' && fireplaceNodes) {
      stopFireplace();
      setSoundboardButtonState('fireplace', false);
      showToast('Fireplace crackle paused');
      return;
    }

    const audio = getSoundboardPlayer(key);
    if (!audio) {
      playSfx(spec.fallback);
      return;
    }

    // Clicking an already-playing clip stops it cleanly
    if (!audio.paused && !audio.ended) {
      stopSoundboardClip(key);
      if (spec.loop) {
        showToast('Fireplace crackle paused');
      }
      return;
    }

    // Stop any other one-shot clip so sounds do not clash, while keeping fireplace loop running
    if (!spec.loop) {
      Object.keys(SOUNDBOARD_CLIPS).forEach(function (otherKey) {
        if (otherKey !== key && !SOUNDBOARD_CLIPS[otherKey].loop) {
          stopSoundboardClip(otherKey);
        }
      });
    }

    try {
      audio.currentTime = 0;
    } catch (e) {}

    setSoundboardButtonState(key, true);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(function () {
        if (spec.loop) {
          showToast('Cosy North Pole fireplace crackling');
        }
      }).catch(function () {
        setSoundboardButtonState(key, false);
        playSfx(spec.fallback);
      });
    } else if (spec.loop) {
      showToast('Cosy North Pole fireplace crackling');
    }
  }

  /* ── Event Wiring ──────────────────────────────────────────────────────── */
  function bindEvents() {
    // Soundboard quick strip (real AAC MP4 clips with Web Audio synth fallback)
    document.querySelectorAll('.st-soundboard [data-sfx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        playSoundboard(btn.dataset.sfx);
      });
    });

    // Live Now button
    const liveBtn = document.getElementById('st-live-btn');
    if (liveBtn) liveBtn.addEventListener('click', returnToLive);

    // Auto-Fly 24h toggle
    const playBtn = document.getElementById('st-sim-play-btn');
    const playLbl = document.getElementById('st-sim-play-label');
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        simMode = true;
        simAutoPlay = !simAutoPlay;
        playBtn.classList.toggle('active', simAutoPlay);
        playBtn.setAttribute('aria-pressed', String(simAutoPlay));
        if (playLbl) playLbl.textContent = simAutoPlay ? 'Pause Flight' : 'Auto-Fly 24h';
        if (simAutoPlay) {
          userPinnedInspector = false;
          playSfx('bell');
          showToast('Auto-flying Santa across all 24 hours of Christmas Eve!');
        }
        tick(true);
      });
    }

    // 24-hour range scrubber
    const slider = document.getElementById('st-sim-slider');
    if (slider) {
      slider.addEventListener('input', function () {
        simMode = true;
        simAutoPlay = false;
        userPinnedInspector = false;
        simHour = parseFloat(slider.value) || 0;
        if (playBtn) {
          playBtn.classList.remove('active');
          playBtn.setAttribute('aria-pressed', 'false');
        }
        if (playLbl) playLbl.textContent = 'Auto-Fly 24h';
        document.querySelectorAll('[data-jump]').forEach(function (btn) {
          btn.classList.remove('active');
        });
        tick(true);
      });
    }

    // Quick jump pills
    document.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        jumpToStop(btn.dataset.jump, true);
      });
    });

    // Stop Inspector controls
    const prevBtn = document.getElementById('st-insp-prev');
    const nextBtn = document.getElementById('st-insp-next');
    const flyBtn = document.getElementById('st-insp-fly');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        const idx = (getStopIndexById(inspectedStopId) - 1 + STOPS.length) % STOPS.length;
        inspectedStopId = STOPS[idx].id;
        userPinnedInspector = true;
        renderStopInspector(currentState);
        playSfx('pop');
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        const idx = (getStopIndexById(inspectedStopId) + 1) % STOPS.length;
        inspectedStopId = STOPS[idx].id;
        userPinnedInspector = true;
        renderStopInspector(currentState);
        playSfx('pop');
      });
    }
    if (flyBtn) {
      flyBtn.addEventListener('click', function () {
        jumpToStop(inspectedStopId, true);
      });
    }

    // Map -> Inspector selection event
    window.addEventListener('santa:selectStop', function (ev) {
      const detail = (ev && ev.detail) || {};
      let match = null;
      if (detail.stopId) {
        match = STOPS.find(function (s) { return s.id === detail.stopId; });
      }
      if (!match && detail.iso) {
        match = STOPS.find(function (s) { return s.iso === detail.iso; });
      }
      if (match) {
        inspectedStopId = match.id;
        userPinnedInspector = true;
        renderStopInspector(currentState);
      }
    });

    // Mrs Claus Check-In button
    const mrsBtn = document.getElementById('st-mrs-checkin-btn');
    if (mrsBtn) {
      mrsBtn.addEventListener('click', function () {
        mrsCheckins += 1;
        mrsDispatchIdx = (mrsDispatchIdx + 1) % MRS_DISPATCHES.length;
        const dispatchEl = document.getElementById('st-mrs-dispatch');
        const noteEl = document.getElementById('st-mrs-check-note');
        if (dispatchEl) dispatchEl.textContent = MRS_DISPATCHES[mrsDispatchIdx];
        if (noteEl) noteEl.textContent = 'Checked in ' + mrsCheckins + (mrsCheckins === 1 ? ' time' : ' times') + ' today';
        updateMissionControl(currentState, new Date());
        playSfx('chime');
        showToast('Fresh North Pole dispatch from Mrs Claus!');
      });
    }

    // Nice List & Elf Name form
    const niceForm = document.getElementById('st-nice-form');
    if (niceForm) {
      niceForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const nameInput = document.getElementById('st-child-name');
        const monthSel = document.getElementById('st-birth-month');
        const raw = nameInput ? nameInput.value.trim() : '';
        if (!raw) {
          showToast('Enter a first name to check Santa\'s Nice List');
          if (nameInput) nameInput.focus();
          return;
        }
        lastNiceProfile = generateElfProfile(raw, monthSel ? monthSel.value : 11);

        const resBox = document.getElementById('st-nice-result');
        const elfOut = document.getElementById('st-elf-name-out');
        const jobOut = document.getElementById('st-elf-job-out');
        const noteOut = document.getElementById('st-nice-note-out');

        if (elfOut) elfOut.textContent = lastNiceProfile.elfName;
        if (jobOut) jobOut.textContent = lastNiceProfile.elfJob;
        if (noteOut) {
          noteOut.textContent = 'Great news, ' + lastNiceProfile.childName + '! Santa\'s elves checked the ledger twice and confirmed your golden star on the ' + lastNiceProfile.year + ' Nice List.';
        }
        if (resBox) resBox.hidden = false;

        playSfx('sparkle');
        showToast(lastNiceProfile.childName + ' is verified on the Nice List!');
      });
    }

    const certBtn = document.getElementById('st-download-cert-btn');
    if (certBtn) {
      certBtn.addEventListener('click', function () {
        if (!lastNiceProfile) return;
        downloadNiceListCertificate(lastNiceProfile);
      });
    }

    // Reindeer treat selector
    document.querySelectorAll('[data-treat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedTreat = btn.dataset.treat;
        document.querySelectorAll('[data-treat]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        const icon = TREATS[selectedTreat].icon;
        document.querySelectorAll('.st-feed-btn').forEach(function (fb) {
          fb.textContent = icon + ' Feed';
        });
        playSfx('pop');
      });
    });

    // Reindeer individual feed buttons (delegated)
    const rGrid = document.getElementById('st-reindeer-grid');
    if (rGrid) {
      rGrid.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-feed]');
        if (!btn) return;
        feedReindeer(btn.dataset.feed, false);
      });
    }

    // Feed all 9 reindeer
    const feedAllBtn = document.getElementById('st-feed-all-btn');
    if (feedAllBtn) {
      feedAllBtn.addEventListener('click', function () {
        REINDEER.forEach(function (d) { feedReindeer(d.id, true); });
        playSfx('sparkle');
        showToast('All 9 reindeer enjoyed ' + TREATS[selectedTreat].label + '!');
      });
    }
  }

  /* ── Public API (exposed immediately so companion modules never miss it) ─ */
  currentState = computeState(new Date());

  window.SantaTracker = {
    STOPS: STOPS,
    REINDEER: REINDEER,
    getState: function () {
      return currentState || computeState(new Date());
    },
    playSfx: playSfx,
    playSoundboard: playSoundboard,
    jumpToStop: jumpToStop,
    returnToLive: returnToLive,
    showToast: showToast,
    formatInt: formatInt
  };

  function init() {
    renderReindeerGrid();
    bindEvents();
    initSnowfall();
    tick(true);
    setInterval(function () { tick(false); }, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
