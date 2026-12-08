const projects = [
  // ── TOP 6 (visible by default) ──────────────────────────────────────────
  {
    id: 'santa-tracker',
    title: 'Santa AI Tracker - Live Map & Festive Games',
    desc: 'Track Santa live across all 256 countries and territories on an interactive timezone radar with a Planned Route preview, North Pole mission stats, a Nice List certificate generator, feedable reindeer and 4 festive games: Snowman Builder, Wrap Presents, Pin the Tail on the Reindeer and Elf on the Shelf.',
    category: 'ai',
    badge: 'AI TOOL',
    color: 'cyan',
    icons: ['ac_unit', 'public'],
    href: 'https://johnb.io/santa-tracker',
    img: '/images/santa_tracker_og.webp',
    thumbIcon: 'ac_unit',
  },
  {
    id: 'air-strings',
    title: 'Air Strings — Hand-Tracking Beat Maker',
    desc: 'Turn your webcam into a neon musical studio. Track both hands in real time to strum glowing guitar strings, piano beams, laser harps, drum kits and bongos, layer quantised loops and download your beat as WAV. 100% private in your browser.',
    category: 'ai',
    badge: 'AI TOOL',
    color: 'cyan',
    icons: ['front_hand', 'music_note'],
    href: 'https://johnb.io/air-strings',
    img: '/images/air_strings_og.webp',
    thumbIcon: 'music_note',
  },
  {
    id: 'linkedin-analyser',
    title: 'LinkedIn Analytics Analyser',
    desc: 'Upload your LinkedIn Creator Analytics .xlsx export to get a health score, creator type, follower growth projections, post theme breakdown, audience vs reach comparison and practical advice on what to post next. 100% private in your browser.',
    category: 'dev',
    badge: 'DEV TOOL',
    color: 'pink',
    icons: ['monitoring', 'insights'],
    href: 'https://johnb.io/linkedin-analyser',
    img: '/images/linkedin_analyser_og.webp?v=2',
    thumbIcon: 'monitoring',
  },
  {
    id: 'search-radar',
    title: 'Search & Prompt Radar',
    desc: 'Type a topic and see what people search for on Google, YouTube and Reddit, plus live Hacker News threads, LinkedIn angles and the prompts they are likely asking ChatGPT and Claude. Copy any term or export to CSV.',
    category: 'ai',
    badge: 'AI TOOL',
    color: 'cyan',
    icons: ['radar', 'travel_explore'],
    href: 'https://johnb.io/search-radar',
    img: '/images/search_radar_og.webp',
    thumbIcon: 'radar',
  },
  {
    id: 'meditation',
    title: 'AI Meditation Generator',
    desc: 'Personalised guided meditations, generated on demand. Pick a goal, length and voice — Claude writes the script, an AI voice reads it, and your browser synthesises the soundscape.',
    category: 'ai',
    badge: 'AI TOOL',
    color: 'cyan',
    icons: ['self_improvement', 'graphic_eq'],
    href: 'https://johnb.io/meditation',
    img: '/images/meditation_og.webp',
    thumbIcon: 'self_improvement',
  },
  {
    id: 'live-poker-hand-replayer',
    title: 'Live Poker Hand Replayer',
    desc: 'Turn any live poker hand into an animated replay. Build it in a guided form or paste your notes and AI does the typing — then watch it play out, share a short link, or embed it anywhere.',
    category: 'ai',
    badge: 'AI TOOL',
    color: 'cyan',
    icons: ['playing_cards', 'replay'],
    href: 'https://johnb.io/live-poker-hand-replayer',
    img: '/images/live_poker_hand_replayer_og.webp',
    thumbIcon: 'playing_cards',
  },
  {
    id: 'ai-cv-enhancer',
    title: 'AI CV Enhancer',
    desc: 'Upload your CV and a job description to get a tailored CV, cover letter, match score and interview prep in nine languages, plus job boards for 10 countries.',
    category: 'ai',
    badge: 'AI TOOL',
    color: 'cyan',
    icons: ['badge', 'analytics'],
    href: 'https://johnb.io/aitocv',
    img: '/images/ai-cv-enhancer.webp',
    thumbIcon: 'badge',
  },
  {
    id: 'tcs-simplifier',
    title: 'T&Cs Simplifier',
    desc: 'Paste casino bonus terms and get a plain English summary, red flag list and key numbers — wagering, expiry, max bet, max win. Built for players, affiliates and compliance teams.',
    category: 'digital',
    badge: 'DIGITAL AI',
    color: 'green',
    icons: ['summarize', 'policy'],
    href: 'https://johnb.io/tcs-simplifier',
    img: '/images/tcs_simplifier_og.webp',
    thumbIcon: 'summarize',
  },
  {
    id: 'igaming-compliance',
    title: 'iGaming Compliance Map',
    desc: 'Interactive world map of 216 iGaming regulations across 50 jurisdictions. Browse gambling laws, AML directives, data protection rules and advertising codes by country.',
    category: 'dev',
    badge: 'DEV TOOL',
    color: 'pink',
    icons: ['public', 'gavel'],
    href: 'https://johnb.io/igaming-compliance',
    img: '/images/iGaming_regulatory_compliance_map.webp',
    thumbIcon: 'public',
  },
  {
    id: 'promo-copy',
    title: 'iGaming Promo Copy Generator',
    desc: 'Generate compliant promotional copy for 10 regulated iGaming markets. AI-written headlines, body copy, CTAs and market-specific disclaimers.',
    category: 'digital',
    badge: 'DIGITAL AI',
    color: 'green',
    icons: ['auto_awesome', 'casino'],
    href: 'https://johnb.io/promo-copy',
    img: '/images/promo-copy.webp',
    thumbIcon: 'auto_awesome',
  },
  {
    id: 'rg-generator',
    title: 'RG Message Generator',
    desc: 'Generate compliant responsible gambling disclaimers for 10 jurisdictions. Copy-paste disclaimer text, required logos, helpline details and channel-specific guidance.',
    category: 'dev',
    badge: 'DEV TOOL',
    color: 'pink',
    icons: ['shield', 'public'],
    href: 'https://johnb.io/rg-generator',
    img: '/images/rg-generator.webp',
    thumbIcon: 'shield',
  },
  {
    id: 'igaming-jargon',
    title: 'iGaming Jargon Translator',
    desc: 'Translate iGaming industry terms to plain English — or plain English to industry speak. AI-powered translation for operators, affiliates and new starters.',
    category: 'digital',
    badge: 'DIGITAL AI',
    color: 'green',
    icons: ['translate', 'casino'],
    href: 'https://johnb.io/igaming-jargon',
    img: '/images/igaming-jargon.webp',
    thumbIcon: 'translate',
  },
  {
    id: 'ai-copyeditor',
    title: 'AI Copyeditor',
    desc: 'Paste or upload text and Word documents for AI-powered copyediting with UK/US English, brand style guides and excluded word rules.',
    category: 'ai',
    badge: 'AI PROJECT',
    color: 'cyan',
    icons: ['edit_note', 'auto_fix'],
    href: 'https://johnb.io/editor',
    img: '/images/ai-copyeditor.webp',
    thumbIcon: 'edit_note',
  },
  {
    id: 'llm-chat',
    title: 'LLM Chat',
    desc: 'Compare Claude, OpenAI and Gemini responses side by side in real time. Broadcast one prompt to all three models or chat individually.',
    category: 'ai',
    badge: 'AI PROJECT',
    color: 'cyan',
    icons: ['forum', 'smart_toy'],
    href: 'https://johnb.io/lm-chat',
    img: '/images/llm-chat.webp',
    thumbIcon: 'forum',
  },
  // ── COLLAPSED (shown after "Show more") ─────────────────────────────────
  {
    id: 'recipe-shopping-list',
    title: 'Recipe to Shopping List',
    desc: 'Paste a recipe or weekly meal plan and get one consolidated UK supermarket shopping list, grouped by aisle with links to Tesco, Sainsbury\'s, Asda, Morrisons, Ocado, Waitrose, Iceland and Co-op.',
    category: 'ai',
    badge: 'AI TOOL',
    color: 'cyan',
    icons: ['shopping_basket', 'receipt_long'],
    href: 'https://johnb.io/recipe-shopping-list',
    img: '/images/recipe_shopping_list_og.webp',
    thumbIcon: 'shopping_basket',
  },
  {
    id: 'text-to-speech',
    title: 'Text to Speech Converter',
    desc: 'Convert text to natural-sounding audio and download as MP3. Six OpenAI TTS voices with adjustable speed. Free to use.',
    category: 'ai',
    badge: 'AI PROJECT',
    color: 'cyan',
    icons: ['graphic_eq', 'download'],
    href: 'https://johnb.io/text-to-speech',
    img: '/images/openai-tts.webp',
    thumbIcon: 'graphic_eq',
  },
  {
    id: 'llms-generator',
    title: 'LLMs.txt Generator',
    desc: 'Enter a URL or paste your content to generate a structured llms.txt file. Help AI assistants like ChatGPT, Claude and Perplexity understand and cite your site correctly.',
    category: 'digital',
    badge: 'DIGITAL AI',
    color: 'green',
    icons: ['robot_2', 'description'],
    href: 'https://johnb.io/llms-generator',
    img: '/images/llms-generator.webp',
    thumbIcon: 'robot_2',
  },
  {
    id: 'content-repurposer',
    title: 'Content Repurposer',
    desc: 'Paste any content and get it instantly rewritten for LinkedIn, X, Facebook, email newsletters, and 10 and 30-second video scripts.',
    category: 'digital',
    badge: 'DIGITAL AI',
    color: 'green',
    icons: ['recycling', 'campaign'],
    href: 'https://johnb.io/content-repurposer',
    img: '/images/content-repurposer.webp',
    thumbIcon: 'recycling',
  },
  {
    id: 'football-2026',
    title: 'Football 2026',
    desc: 'AI predictions for the Summer 2026 football tournament. Group stage results, full knockout bracket, squad ratings for all 48 teams. Click to change bracket winners.',
    category: 'ai',
    badge: 'AI TOOL',
    color: 'cyan',
    icons: ['sports_soccer', 'emoji_events'],
    href: 'https://johnb.io/football-2026',
    img: '/images/football2026_og.webp',
    thumbIcon: 'sports_soccer',
  },
  {
    id: 'yt-transcripts',
    title: 'YouTube Blog Post Generator',
    desc: 'Paste a YouTube video transcript or URL and turn it into a structured, SEO-optimised blog post with Claude AI.',
    category: 'ai',
    badge: 'AI PROJECT',
    color: 'cyan',
    icons: ['code', 'psychology'],
    href: 'https://johnb.io/transcripts',
    img: '/images/yt-transcripts.webp',
    thumbIcon: 'smart_display',
  },
  {
    id: 'governance-framework',
    title: 'Governance Framework',
    desc: 'Responsible AI framework for ethical model deployment, monitoring, and compliance tracking.',
    category: ['ai', 'rai'],
    badge: 'RESPONSIBLE AI',
    color: 'cyan',
    icons: ['account_balance', 'gavel'],
    href: 'https://johnb.io/rai',
    img: '/images/governance-framework.webp',
    thumbIcon: 'account_balance',
  },
  {
    id: 'bonus-calculator',
    title: 'Bonus Cost Calculator',
    desc: 'Model the true cost of casino bonus offers. Enter wagering requirement, house edge and completion rate to get net operator cost and breakeven analysis.',
    category: 'dev',
    badge: 'DEV TOOL',
    color: 'pink',
    icons: ['calculate', 'casino'],
    href: 'https://johnb.io/bonus-calculator',
    img: '/images/bonus-calculator.webp',
    thumbIcon: 'calculate',
  },
  {
    id: 'genz-translator',
    title: 'Gen Z Translator',
    desc: 'NLP model that maps formal professional language to current Gen Z slang and vice versa.',
    category: 'ai',
    badge: 'AI PROJECT',
    color: 'cyan',
    icons: ['translate', 'chat'],
    href: 'https://johnb.io/genz',
    img: '/images/genz-translator.webp',
    thumbIcon: 'translate',
  },
  {
    id: 'zig-zag-slot',
    title: 'Zig Zag Drop Slot',
    desc: 'Interactive browser pachinko and plinko slot drop game demo with configurable ball drops, multipliers and mystery prize mechanics.',
    category: 'dev',
    badge: 'DEV TOOL',
    color: 'pink',
    icons: ['grid_view', 'precision_manufacturing'],
    href: 'https://johnb.io/zzmystery',
    img: '/images/zig-zag-slot.webp',
    thumbIcon: 'grid_view',
  },
  {
    id: 'poker-bankroll',
    title: 'Poker Bankroll Planner',
    desc: 'Evaluate your poker experience level and calculate a recommended starting bankroll and stake strategy.',
    category: 'dev',
    badge: 'DEV TOOL',
    color: 'pink',
    icons: ['casino', 'monitoring'],
    href: 'https://johnb.io/bankroll',
    img: '/images/poker-bankroll.webp',
    thumbIcon: 'casino',
  },
  {
    id: 'bill-calculator',
    title: 'Bill Calculator',
    desc: 'Split restaurant bills and calculate tips per person in the browser, built with Python running client-side via Pyodide.',
    category: 'dev',
    badge: 'DEV TOOL',
    color: 'pink',
    icons: ['calculate', 'payments'],
    href: 'https://johnb.io/calculator',
    img: '/images/bill-calculator.webp',
    thumbIcon: 'calculate',
  },
  {
    id: 'ebay-tracker',
    title: 'eBay & Vinted Profit Calculator',
    desc: 'Calculate net profit and margins from eBay and Vinted sales after platform fees, postage and purchase costs.',
    category: 'dev',
    badge: 'DEV TOOL',
    color: 'pink',
    icons: ['shopping_cart', 'query_stats'],
    href: 'https://johnb.io/ebay',
    img: '/images/ebay-tracker.webp',
    thumbIcon: 'shopping_cart',
  },
  {
    id: 'text-to-voice',
    title: 'Text to Voice',
    desc: 'Browser-based text-to-speech with voice selection, speed control, reading time estimates and live word-by-word subtitle highlighting.',
    category: 'dev',
    badge: 'DEV TOOL',
    color: 'pink',
    icons: ['record_voice_over', 'javascript'],
    href: 'https://johnb.io/text-to-voice',
    img: '/images/text-to-voice.webp',
    thumbIcon: 'record_voice_over',
  },
  {
    id: 'prompt-improver',
    title: 'Prompt Improver',
    desc: 'Paste any AI prompt and get a stronger version with a short change log. Includes a starter library for common tasks. Works with ChatGPT, Claude, Gemini and any LLM.',
    category: 'digital',
    badge: 'DIGITAL AI',
    color: 'green',
    icons: ['tips_and_updates', 'auto_fix_high'],
    href: 'https://johnb.io/prompt-improver',
    img: '/images/prompt_improver_og.webp',
    thumbIcon: 'tips_and_updates',
  },
  {
    id: 'faq-schema',
    title: 'FAQ Schema Generator',
    desc: 'Turn question and answer pairs into valid FAQPage JSON-LD structured data. Manual builder plus AI draft mode. Ready to paste into your page head.',
    category: 'digital',
    badge: 'DIGITAL AI',
    color: 'green',
    icons: ['data_object', 'quiz'],
    href: 'https://johnb.io/faq-schema',
    img: '/images/faq_schema_og.webp',
    thumbIcon: 'data_object',
  },
  {
    id: 'pdf-merger',
    title: 'PDF Merger',
    desc: 'Merge multiple PDFs into one file instantly. Upload, preview, and download your combined PDF — no file size limits.',
    category: 'dev',
    badge: 'DEV TOOL',
    color: 'pink',
    icons: ['merge_type', 'description'],
    href: 'https://johnb.io/pdf-merger',
    img: '/images/pdf_merger_og.webp',
    thumbIcon: 'merge_type',
  },
];

// ── HERO NEWS PANEL ──────────────────────────────────────────────────────
(function renderHeroNews() {
  const panel = document.getElementById('heroNews');
  if (!panel || typeof NEWS_POSTS === 'undefined') return;

  const latest = NEWS_POSTS.slice(0, 3);
  const colors = ['pink', 'cyan', 'green'];
  let current = 0;
  let timer;

  // Reuse pre-rendered first slide if present so LCP image is never recreated
  const existingFirstSlide = panel.querySelector('.hn-slide.active');
  const fallbackList = panel.querySelector('.static-news-fallback');
  if (fallbackList) fallbackList.remove();

  let nav = panel.querySelector('#hnNav');
  if (!nav) {
    if (!panel.querySelector('.hn-topbar')) {
      const topbar = document.createElement('div');
      topbar.className = 'hn-topbar';
      topbar.innerHTML = `
        <span class="hn-label">Latest News</span>
        <a href="/news/" class="hn-view-all">View all <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></a>
      `;
      panel.insertBefore(topbar, panel.firstChild);
    }
    nav = document.createElement('div');
    nav.className = 'hn-nav';
    nav.id = 'hnNav';
    panel.appendChild(nav);
  }

  // Slides
  latest.forEach((post, i) => {
    const color = colors[i % colors.length];
    if (i === 0 && existingFirstSlide) {
      panel.insertBefore(existingFirstSlide, nav);
    } else {
      const slide = document.createElement('a');
      slide.href = post.slug;
      slide.className = 'hn-slide' + (i === 0 ? ' active' : '');
      slide.innerHTML = `
        <img class="hn-slide-img" src="${post.image}" alt="" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} width="690" height="385">
        <div class="hn-slide-overlay"></div>
        <div class="hn-slide-content">
          <span class="hn-cat hn-cat-${color}">${post.category}</span>
          <h2 class="hn-title">${post.title}</h2>
          <div class="hn-meta">${post.dateDisplay} &middot; ${post.readTime}</div>
          <span class="hn-read">Read article <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></span>
        </div>
      `;
      panel.insertBefore(slide, nav);
    }

    const dot = document.createElement('button');
    dot.className = 'hn-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'News story ' + (i + 1));
    dot.addEventListener('click', (e) => { e.preventDefault(); goTo(i); resetTimer(); });
    nav.appendChild(dot);
  });

  const slides = panel.querySelectorAll('.hn-slide');
  const dots   = nav.querySelectorAll('.hn-dot');

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = idx;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resetTimer() {
    clearInterval(timer);
    if (reduceMotion) return;
    timer = setInterval(() => goTo((current + 1) % slides.length), 5000);
  }

  panel.addEventListener('mouseenter', () => clearInterval(timer));
  panel.addEventListener('mouseleave', resetTimer);
  panel.addEventListener('focusin', () => clearInterval(timer));
  panel.addEventListener('focusout', (e) => {
    if (!panel.contains(e.relatedTarget)) resetTimer();
  });

  resetTimer();
})();

// ── RENDER ────────────────────────────────────────────────────────────────
const INITIAL_SHOW = 6;
const grid = document.getElementById('projectsGrid');
const emptyState = document.getElementById('emptyState');
// drop the static crawler links — the card gallery replaces them
const staticProjects = document.getElementById('staticProjects');
if (staticProjects) staticProjects.remove();
const resultsMeta = document.getElementById('resultsMeta');
let showAll = false;


function buildCard(project, delay) {
  const colorMap = { cyan: 'cyan', pink: 'pink', green: 'green' };
  const colorClass = colorMap[project.color] || 'cyan';
  const badgeClass = `badge-${colorClass}`;
  const borderClass = `${colorClass}-card`;
  const iconColorClass = `icon-${colorClass}`;

  const card = document.createElement('div');
  card.className = `card ${borderClass}`;
  card.dataset.category = Array.isArray(project.category) ? project.category.join(' ') : project.category;
  card.dataset.title = project.title.toLowerCase();
  card.dataset.desc = project.desc.toLowerCase();
  card.style.animationDelay = `${delay}ms`;
  card.id = `card-${project.id}`;

  const iconsHtml = project.icons.map(icon =>
    `<span class="material-symbols-outlined ${iconColorClass}" aria-hidden="true">${icon}</span>`
  ).join('');

  card.innerHTML = `
    <a href="${project.href}" target="_self" class="card-thumb">
      <img src="${project.img}" alt="${project.title}" loading="lazy" width="640" height="360"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
      />
      <div class="card-thumb-fallback" style="display:none; color: var(--${colorClass === 'cyan' ? 'secondary' : colorClass === 'green' ? 'secondary' : 'primary'})">
        <span class="material-symbols-outlined" aria-hidden="true">${project.thumbIcon}</span>
        <span class="label">${project.title}</span>
      </div>
      <span class="card-badge ${badgeClass}">${project.badge}</span>
    </a>
    <div class="card-body">
      <h3 class="card-title ${colorClass}">${project.title}</h3>
      <p class="card-desc">${project.desc}</p>
      <div class="card-footer">
        <div class="card-icons">${iconsHtml}</div>
        <a class="card-link ${colorClass}" href="${project.href}" target="_self">
          View Project
          <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
        </a>
      </div>
    </div>
  `;
  return card;
}

// Initial render — all as cards, cards beyond INITIAL_SHOW start collapsed
let cardDelay = 600;
projects.forEach((project, i) => {
  const card = buildCard(project, cardDelay);
  if (i >= INITIAL_SHOW) card.classList.add('card-collapsed');
  grid.appendChild(card);
  cardDelay += 80;
});
grid.appendChild(emptyState);

// ── FILTER & SEARCH ───────────────────────────────────────────────────────
let activeFilter = 'all';
let searchTerm = '';

function applyFilters() {
  const cards = Array.from(grid.querySelectorAll('.card:not(#emptyState)'));
  const filterActive = activeFilter !== 'all' || searchTerm;
  let visibleCount = 0;
  let collapsedCount = 0;

  cards.forEach((card, i) => {
    const cats = card.dataset.category.split(' ');
    const matchesFilter = activeFilter === 'all' || cats.includes(activeFilter);
    const matchesSearch = !searchTerm || card.dataset.title.includes(searchTerm) || card.dataset.desc.includes(searchTerm);
    const matches = matchesFilter && matchesSearch;
    const beyondInitial = i >= INITIAL_SHOW;

    if (!matches) {
      card.classList.add('card-hidden');
      card.classList.remove('card-collapsed');
    } else if (beyondInitial && !showAll && !filterActive) {
      card.classList.remove('card-hidden');
      card.classList.add('card-collapsed');
      collapsedCount++;
    } else {
      card.classList.remove('card-hidden');
      card.classList.remove('card-collapsed');
      visibleCount++;
    }
  });

  // Show-more button
  const showMoreWrap = document.getElementById('showMoreWrap');
  const showMoreLabel = document.getElementById('showMoreLabel');
  if (!showAll && !filterActive && collapsedCount > 0) {
    showMoreWrap.style.display = '';
    showMoreLabel.textContent = `Show ${collapsedCount} more`;
  } else {
    showMoreWrap.style.display = 'none';
  }

  emptyState.style.display = (visibleCount === 0 && collapsedCount === 0) ? 'block' : 'none';

  const total = projects.length;
  resultsMeta.textContent = filterActive
    ? `${visibleCount} of ${total} projects`
    : `Showing all ${total} projects`;
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    activeFilter = btn.dataset.filter;
    applyFilters();
  });
});

document.getElementById('showMoreBtn').addEventListener('click', () => {
  showAll = true;
  applyFilters();
});

document.getElementById('searchInput').addEventListener('input', e => {
  searchTerm = e.target.value.toLowerCase().trim();
  applyFilters();
});

applyFilters();
