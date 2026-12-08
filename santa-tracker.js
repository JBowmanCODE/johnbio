/* ============================================================================
   Santa AI Tracker - Core Engine, 126-Country Proximity Route, Midnight Guard,
   Planned Route Preview, Telemetry, Counters, Soundboard & Certificate Canvas
   Exposes window.SantaTracker for santa-tracker-map.js and santa-tracker-snowman.js
   ============================================================================ */
(function () {
  'use strict';

  /* ── Helper: ISO-2 to Flag Emoji & Real Flag Image (flagcdn.com) ───────── */
  function isoToFlag(iso) {
    if (!iso || iso.length < 2) return '\u2744\uFE0F';
    const up = iso.slice(0, 2).toUpperCase();
    if (!/^[A-Z]{2}$/.test(up)) return '\u2744\uFE0F';
    return String.fromCodePoint(up.charCodeAt(0) + 127397, up.charCodeAt(1) + 127397);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeFlagCode(iso) {
    if (!iso) return '';
    const raw = String(iso).toUpperCase().trim();
    if (raw === 'UK') return 'gb';
    if (raw.indexOf('UM-') === 0) return 'us';
    if (raw === 'GO' || raw === 'JU') return 'fr';
    if (/^[A-Z]{2}$/.test(raw)) return raw.toLowerCase();
    return '';
  }

  function renderFlagImg(iso, countryName, sizeClass) {
    const code = normalizeFlagCode(iso);
    if (!code) {
      return '<span class="st-flag-snowflake" aria-hidden="true">\u2744\uFE0F</span>';
    }
    const cls = 'st-flag-img' + (sizeClass ? ' ' + sizeClass : '');
    return '<img class="' + cls + '" src="https://flagcdn.com/w40/' + code + '.png" srcset="https://flagcdn.com/w80/' + code + '.png 2x" alt="" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">';
  }

  function setFlagSlot(el, iso, countryName, sizeClass) {
    if (!el) return;
    const key = normalizeFlagCode(iso) || 'north-pole';
    if (el.dataset.flagKey === key) return;
    el.dataset.flagKey = key;
    el.innerHTML = renderFlagImg(iso, countryName, sizeClass);
  }

  /* ── Comprehensive 126-Country + North Pole Serpentine Proximity Route ────
     Strictly ordered East-to-West in smooth geographic neighbour bands so every
     hop moves to an adjacent country with zero north-south zig-zags.
     eveHour = hours elapsed since Dec 24 00:00 UTC.
     Every country satisfies: 00:10 <= local delivery time <= 04:45 on Dec 25! */
  const RAW_STOPS = [
    ["kiribati","KI","Kiribati",1.87,-157.43,14,10.7692,"Te Mauri, Te Raoi ao Te Tabomoa!","Sitting in UTC+14, Kiribati is the very first nation on Earth to welcome Christmas morning."],
    ["tokelau","TK","Tokelau",-8.57,-172.49,13,11.7671,"Manuia te Kilihimahi!","Coral atolls across Tokelau welcome the sleigh with warm ocean breezes and starry skies."],
    ["samoa","WS","Samoa",-13.76,-172.1,13,11.7696,"Manuia le Kerisimasi!","Samoan families celebrate Christmas with sunlit church choirs and traditional umu feasts."],
    ["tonga","TO","Tonga",-21.18,-175.2,13,11.7721,"Kilisimasi Fiefia!","Across Tonga's coral islands, festive singing and woven gifts brighten Christmas morning."],
    ["wallis-and-futuna","WF","Wallis and Futuna",-14.3,-178.1,12,12.6282,"Fakafetai ki te Kilisimasi!","Island families in Wallis and Futuna celebrate Christmas with lively dancing and festive feasts."],
    ["tuvalu","TV","Tuvalu",-8.52,179.22,12,12.6307,"Manuia te Kilisimasi!","Palm trees and calm turquoise lagoons shine beneath Rudolph's nose across Tuvalu."],
    ["fiji","FJ","Fiji",-18.14,178.44,12,12.6332,"Me Nomuni na Marau ni Siga ni Sucu!","Villages across Fiji gather for joyful harmonies and traditional lovo feasts cooked over hot stones."],
    ["new-zealand","NZ","New Zealand",-41.29,174.78,13,12.6357,"Meri Kirihimete!","Christmas arrives in midsummer in New Zealand beneath crimson-blossomed pohutukawa trees."],
    ["norfolk-island","NF","Norfolk Island",-29.05,167.94,11,13.6271,"Merry Christmas!","Towering Norfolk pines and warm summer air welcome Santa across Norfolk Island."],
    ["new-caledonia","NC","New Caledonia",-21.1,165.22,11,13.6296,"Joyeux Noel!","Families in New Caledonia celebrate summer Christmas with seafood feasts and twinkling tropical lights."],
    ["vanuatu","VU","Vanuatu",-17.73,168.32,11,13.6321,"Meri Krismas!","Island families in Vanuatu decorate tropical trees with shells, hibiscus flowers and handmade stars."],
    ["solomon-islands","SB","Solomon Islands",-9.53,160.07,11,13.6346,"Meri Krismas!","Warm island melodies and festive village gatherings greet Father Christmas across the Solomon Islands."],
    ["nauru","NR","Nauru",-0.52,166.94,12,13.6371,"Merry Christmas!","Gentle Pacific trade winds carry the sound of sleigh bells right over Nauru."],
    ["marshall-islands","MH","Marshall Islands",7.11,171.15,12,13.6396,"Monono ilo raan in Krijmoj!","Choirs and joyful island celebrations brighten Christmas morning across the Marshall Islands."],
    ["wake-island","UM-WQ","Wake Island",19.3,166.64,12,13.6421,"Merry Christmas!","Rudolph guides the sleigh smoothly over the tranquil Pacific reef of Wake Island."],
    ["micronesia","FM","Micronesia",6.86,158.25,11,13.7835,"Merry Christmas!","Hundreds of starry Pacific islands sparkle below the reindeer as Santa glides over Micronesia."],
    ["papua-new-guinea","PG","Papua New Guinea",-6.31,143.96,10,14.6289,"Meri Krismas!","Communities across Papua New Guinea celebrate Christmas with drumming, singing and shared feasts."],
    ["australia","AU","Australia",-25.27,133.78,11,14.6314,"Merry Christmas!","Santa glides across warm summer skies in Australia, where kids leave cool drinks and carrots for the reindeer."],
    ["guam","GU","Guam",13.37,144.73,10,14.7731,"Felis Pasgua!","Bright festive parades and island carols light up Christmas Eve across Guam."],
    ["northern-mariana-islands","MP","Northern Mariana Islands",15.16,145.74,10,14.7757,"Felis Pasgua!","Warm tropical breezes and glowing coastal trees greet Santa in the Northern Mariana Islands."],
    ["palau","PW","Palau",7.49,134.58,9,15.7664,"Ungil Kurismas!","Emerald rock islands shimmer in the moonlight as the sleigh sweeps over Palau."],
    ["timor-leste","TL","Timor-Leste",-8.87,125.73,9,15.7689,"Boas Festas!","Families in Timor-Leste gather for midnight carols and bright nativity scenes beneath tropical stars."],
    ["indonesia","ID","Indonesia",-2.55,118.01,8,16.6271,"Selamat Hari Natal!","Across thousands of islands in Indonesia, families share sweet spiced nastar biscuits and glowing lantern parades."],
    ["brunei","BN","Brunei",4.66,114.75,8,16.6296,"Selamat Hari Krismas!","Lush tropical rainforests and calm coastal skies welcome Santa across Brunei."],
    ["philippines","PH","Philippines",12.88,121.77,8,16.6321,"Maligayang Pasko!","The Philippines celebrates the world's longest Christmas season, glowing with hand-crafted parol star lanterns."],
    ["taiwan","TW","Taiwan",23.7,120.96,8,16.6346,"Shengdan Kuaile!","Sparkling light installations and winter night markets fill Taiwan with festive cheer each December."],
    ["japan","JP","Japan",36.2,138.25,9,16.6371,"Meri Kurisumasu!","Winter light displays dazzle across Japan, where strawberry shortcake with whipped cream is a Christmas Eve favourite."],
    ["south-korea","KR","South Korea",35.91,127.77,9,16.6396,"Meri Keuriseumaseu!","In South Korea, Santa is affectionately called Santa Harabeoji and bakeries display colourful Christmas cakes."],
    ["north-korea","KP","North Korea",40.42,127.61,9,16.6421,"Merry Christmas!","Snow-dusted mountain ridges guide the sleigh steadily west across the Korean Peninsula."],
    ["mongolia","MN","Mongolia",46.86,103.85,8,16.7811,"Zul Sariin Mend!","Crisp starry skies over the Mongolian steppe give Rudolph a clear high-altitude glide path."],
    ["china","CN","China",35.86,104.2,8,16.7836,"Shengdan Kuaile!","On Christmas Eve in China, friends often exchange red \"peace apples\" wrapped in bright festive paper."],
    ["hong-kong","HK","Hong Kong",22.46,114.14,8,16.7861,"Sing Daan Fai Lok!","Dazzling harbour light shows and festive winter displays sparkle brightly across Hong Kong."],
    ["macau","MO","Macau",22.21,113.5,8,16.7886,"Feliz Natal!","Festive street arches and warm egg tarts brighten winter evenings across Macau."],
    ["vietnam","VN","Vietnam",14.06,108.28,7,17.6274,"Chuc Mung Giang Sinh!","Busy streets in Vietnam light up with confetti, fairy lights and cheerful music on Christmas Eve."],
    ["cambodia","KH","Cambodia",12.57,104.99,7,17.63,"Rikreay Thngai Bon Noel!","Warm evening breezes and twinkling lights greet Santa as the sleigh sweeps smoothly across Cambodia."],
    ["laos","LA","Laos",19.86,102.5,7,17.6325,"Souksan Van Christmas!","Mountain valleys and riverfront lights sparkle below the reindeer as they cruise over Laos."],
    ["thailand","TH","Thailand",15.87,100.99,7,17.635,"Suksan Wan Christmas!","Towering illuminated trees and lantern-lit night markets welcome Father Christmas across Thailand."],
    ["malaysia","MY","Malaysia",4.21,101.98,8,17.6375,"Selamat Hari Krismas!","Families across Malaysia gather for festive open-house dinners and colourful holiday decorations."],
    ["singapore","SG","Singapore",1.35,103.82,8,17.64,"Merry Christmas!","Tropical boulevards in Singapore glow with sparkling arches, musical light shows and giant festive trees."],
    ["christmas-island","CX","Christmas Island",-10.5,105.69,7,17.7821,"Merry Christmas!","Named on Christmas Day in 1643, tropical Christmas Island gives Santa a warm island welcome."],
    ["cocos-keeling-islands","CC","Cocos (Keeling) Islands",-12.16,96.83,6.5,18.2689,"Merry Christmas!","Turquoise coral lagoons reflect Santa's golden sleigh trail over the Cocos (Keeling) Islands."],
    ["myanmar","MM","Myanmar",21.91,95.96,6.5,18.2714,"Merry Christmas!","Starry lanterns and carol singing brighten cool December evenings across Myanmar."],
    ["bangladesh","BD","Bangladesh",23.68,90.36,6,18.7664,"Shubho Boro Din!","In Bangladesh, Christmas is called Boro Din (\"The Great Day\") and families share sweet pitha cakes."],
    ["bhutan","BT","Bhutan",27.51,90.43,6,18.7689,"Merry Christmas!","High Himalayan peaks and clear alpine starlight guide the sleigh gently over Bhutan."],
    ["nepal","NP","Nepal",28.39,84.12,5.75,18.9821,"Christmas Ko Shubhakamana!","Santa climbs smoothly past the snowy summits of the Himalayas on his flight across Nepal."],
    ["india","IN","India",20.59,78.96,5.5,19.1974,"Shubh Krisamas!","Homes across India hang glowing paper Christmas stars, decorate mango or banana trees and share sweet treats."],
    ["sri-lanka","LK","Sri Lanka",7.87,80.77,5.5,19.2,"Subha Naththalak Wewa!","Festive fireworks and rich spiced Christmas cake fill warm coastal nights across Sri Lanka."],
    ["maldives","MV","Maldives",3.2,73.22,5,19.6282,"Merry Christmas!","Turquoise lagoons reflect the sleigh's golden stardust trail across the coral atolls of the Maldives."],
    ["british-indian-ocean-territory","IO","British Indian Ocean Territory",-7.32,72.48,6,19.6307,"Merry Christmas!","Clear Indian Ocean starlight guides the sleigh swiftly across the British Indian Ocean Territory."],
    ["pakistan","PK","Pakistan",30.38,69.35,5,19.6332,"Bara Din Mubarak!","Bright star lanterns and colourful fairy lights decorate homes and bakeries across Pakistan."],
    ["kyrgyzstan","KG","Kyrgyzstan",41.06,73.76,6,19.6357,"Jany Jylynyz Menen!","Snow-capped Tian Shan peaks glitter in crisp winter air as Santa glides over Kyrgyzstan."],
    ["kazakhstan","KZ","Kazakhstan",48.02,66.92,5,19.7578,"Zhana Zhyl Qutty Bolsyn!","Crisp snowy plains across Kazakhstan give the reindeer a swift winter tailwind."],
    ["tajikistan","TJ","Tajikistan",38.84,70.59,5,19.7603,"Soli Nav Muborak!","High Pamir mountain valleys sparkle beneath bright winter constellations across Tajikistan."],
    ["uzbekistan","UZ","Uzbekistan",41.38,64.59,5,19.7628,"Yangi Yilingiz Bilan!","Blue-tiled domes shimmer under winter moonlight as Santa's sleigh glides over Uzbekistan."],
    ["turkmenistan","TM","Turkmenistan",39.32,58.36,5,19.7653,"Taze Yylynyz Gutly Bolsun!","Clear starlit plains give the reindeer a swift, smooth run across Turkmenistan."],
    ["afghanistan","AF","Afghanistan",33.94,67.71,4.5,20.1806,"Merry Christmas!","Snow-dusted mountain ridges guide the sleigh westward across the high winter night sky."],
    ["iran","IR","Iran",32.43,53.69,3.5,21.041,"Christmas Mobarak!","Clear winter stars over the mountains illuminate the sleigh's path toward the Arabian Peninsula."],
    ["oman","OM","Oman",21.47,55.98,4,21.0435,"Eid Milad Majid!","Warm coastal winds and quiet desert dunes stretch out beneath Rudolph's glowing red nose in Oman."],
    ["uae","AE","United Arab Emirates",23.42,53.85,4,21.046,"Eid Milad Majid!","The sleigh swoops gracefully past glittering desert skyscrapers and festive winter markets in the UAE."],
    ["qatar","QA","Qatar",25.35,51.18,3,21.472,"Eid Milad Majid!","Golden waterfront lights sparkle along the coast as Santa sweeps over Qatar."],
    ["bahrain","BH","Bahrain",26.07,50.56,3,21.4745,"Eid Milad Majid!","Island bridges and festive lanterns light the calm night waters around Bahrain."],
    ["kuwait","KW","Kuwait",29.31,47.48,3,21.477,"Eid Milad Majid!","Cool winter breezes off the gulf carry sleigh-bell echoes across Kuwait."],
    ["saudi-arabia","SA","Saudi Arabia",23.89,45.08,3,21.4795,"Eid Milad Majid!","Wide starlit desert skies give the sleigh an effortless high-speed glide across Saudi Arabia."],
    ["yemen","YE","Yemen",15.7,46.91,3,21.482,"Eid Milad Majid!","Warm coastal winds and high desert plateaus stretch out below the sleigh across Yemen."],
    ["iraq","IQ","Iraq",33.22,43.68,3,21.4845,"Eid Milad Majid!","Ancient river valleys shimmer in quiet moonlight as Santa's sleigh heads north toward the Caucasus."],
    ["azerbaijan","AZ","Azerbaijan",40.14,47.58,4,21.487,"Yeni Iliniz Mubarek!","Festive winter fairs and glowing lights line the Caspian coast of Azerbaijan."],
    ["armenia","AM","Armenia",40.07,45.04,4,21.4896,"Shnorhavor Surb Tsnund!","Snowy mountain slopes and warm family feasts welcome the festive season across Armenia."],
    ["georgia","GE","Georgia",42.32,43.36,4,21.4921,"Gilotsavt Shobas!","In Georgia, families craft traditional chichilaki wooden Christmas trees curled from hazel branches."],
    ["russia","RU","Russia",61.52,60,3,21.4946,"S Rozhdestvom!","Sparkling snow blankets pine forests and glittering ice rinks across Russia as Santa enters Europe."],
    ["finland","FI","Finland",64.96,25.75,2,22.3355,"Hyvaa Joulua!","Finland's snowy Arctic Circle forests are home to real reindeer herds and flickering candlelit snow lanterns."],
    ["aland-islands","AX","Aland Islands",60.27,19.93,2,22.338,"God Jul!","Snowy archipelago islands and glowing window stars welcome Santa to the Aland Islands."],
    ["estonia","EE","Estonia",58.6,25.01,2,22.3405,"Haid Joula!","Medieval town squares in Estonia glow with wooden market stalls, spiced gingerbread and tall fir trees."],
    ["latvia","LV","Latvia",56.88,24.6,2,22.343,"Priecigus Ziemassvetkus!","Latvia proudly celebrates centuries of decorated evergreen Christmas trees and winter folk songs."],
    ["lithuania","LT","Lithuania",55.17,23.88,2,22.3455,"Linksmu Kaledu!","Families in Lithuania gather for a traditional twelve-dish Christmas Eve supper called Kucios."],
    ["belarus","BY","Belarus",53.71,27.95,3,22.3481,"Z Kalyadami!","Snow-frosted birch forests shimmer beneath the sleigh as Santa glides south over Belarus."],
    ["ukraine","UA","Ukraine",48.38,31.17,2,22.3506,"Z Rizdvom Khrystovym!","Traditional spider-web ornaments for good luck and joyful Koliadky carols brighten Christmas in Ukraine."],
    ["moldova","MD","Moldova",47.41,28.37,2,22.3531,"Craciun Fericit!","Groups of carollers carry glowing paper stars from house to house across Moldova."],
    ["romania","RO","Romania",45.94,24.97,2,22.3556,"Craciun Fericit!","Children in Romania sing Steaua (\"The Star\") carols and enjoy sweet walnut-swirled cozonac bread."],
    ["bulgaria","BG","Bulgaria",42.73,25.49,2,22.3581,"Vesela Koleda!","In Bulgaria, families bake a lucky coin inside festive Christmas Eve bread for the year ahead."],
    ["greece","GR","Greece",39.07,21.82,2,22.3606,"Kala Christougenna!","Alongside Christmas trees, Greek homes and harbours illuminate miniature wooden boats called karavakia."],
    ["turkey","TR","Turkey",38.96,35.24,3,22.3631,"Mutlu Yillar!","Winter snow dusts the valleys of Anatolia where the historical legend of Saint Nicholas began."],
    ["cyprus","CY","Cyprus",35.13,33.43,2,22.3656,"Kala Christougenna!","Sweet honey-dipped melomakarona biscuits scent warm coastal homes across Cyprus."],
    ["syria","SY","Syria",35.44,38.73,3,22.3681,"Eid Milad Majid!","Festive lights, sweet pastries and warm family gatherings mark Christmas Eve across Syria."],
    ["lebanon","LB","Lebanon",33.77,35.9,2,22.3706,"Eid Milad Majid!","Families in Lebanon plant tiny festive chickpeas and wheat sprouts alongside glowing Christmas trees."],
    ["israel","IL","Israel",31.8,35.17,2,22.3731,"Chag Sameach & Merry Christmas!","Festive lights and historic winter parades brighten starry December nights across Israel."],
    ["palestinian-territories","PS","Palestinian Territories",31.92,35.3,2,22.3756,"Eid Milad Majid!","Candlelit choirs, festive lanterns and warm family meals celebrate Christmas across the Palestinian Territories."],
    ["jordan","JO","Jordan",30.59,36.24,3,22.3781,"Eid Milad Majid!","Lanterns glow over rose-red sandstone canyons as Santa's sleigh sweeps smoothly south over Jordan."],
    ["egypt","EG","Egypt",26.82,30.8,2,22.3806,"Eid Milad Saeed!","Santa flies silently past the ancient pyramids under crystal-clear desert starlight in Egypt."],
    ["sudan","SD","Sudan",12.86,30.22,2,22.3831,"Eid Milad Saeed!","Following the silver ribbon of the Nile, the reindeer soar smoothly southward through warm night air."],
    ["eritrea","ER","Eritrea",15.05,39.44,3,22.3856,"Ruhus Beal Lidet!","Cool highland evenings and joyful songs welcome the festive season across Eritrea."],
    ["djibouti","DJ","Djibouti",11.76,42.77,3,22.3881,"Joyeux Noel!","Warm Red Sea breezes and clear coastal skies guide the reindeer over Djibouti."],
    ["ethiopia","ET","Ethiopia",9.15,40.49,3,22.3906,"Melkam Genna!","Highland candlelit processions and joyful songs fill festive evenings across Ethiopia."],
    ["somalia","SO","Somalia",6.91,45.7,3,22.3931,"Merry Christmas!","Long starlit Indian Ocean coastlines stretch beneath the sleigh as Santa sweeps across Somalia."],
    ["south-sudan","SS","South Sudan",7.76,30.17,2,22.3956,"Merry Christmas!","Joyful choir music and warm community feasts celebrate Christmas across South Sudan."],
    ["uganda","UG","Uganda",1.65,32.28,3,22.3981,"Sekukkulu Ennungi!","Families in Uganda gather for festive music, bright holiday clothes and big shared dinners."],
    ["kenya","KE","Kenya",-0.02,37.91,3,22.4006,"Krismasi Njema!","Families in Kenya decorate cypress trees with colourful ribbons and celebrate with big community feasts."],
    ["rwanda","RW","Rwanda",-2.02,29.87,2,22.4031,"Noheli Nziza!","Rolling green hills glow with cheerful festive gatherings and songs across Rwanda."],
    ["burundi","BI","Burundi",-3.22,29.91,2,22.4056,"Noheli Nziza!","Traditional drumming and joyful family meals celebrate Christmas morning across Burundi."],
    ["tanzania","TZ","Tanzania",-6.37,34.89,3,22.4081,"Krismasi Njema!","Under sparkling equatorial stars, Santa glides past snow-capped Kilimanjaro on his way across Tanzania."],
    ["seychelles","SC","Seychelles",-4.64,55.48,4,22.4106,"Zwaye Noel!","Granite beaches and tropical palm trees sparkle beneath Santa's sleigh in the Seychelles."],
    ["comoros","KM","Comoros",-11.79,43.38,3,22.4131,"Joyeux Noel!","Fragrant island breezes welcome Rudolph and the sleigh team across Comoros."],
    ["mayotte","YT","Mayotte",-12.86,45.16,3,22.4156,"Joyeux Noel!","Warm lagoon waters reflect the sleigh's starry trail as Santa glides over Mayotte."],
    ["glorioso-islands","GO","Glorioso Islands",-11.57,47.29,3,22.4181,"Joyeux Noel!","Quiet coral reefs shimmer under southern starlight across the Glorioso Islands."],
    ["juan-de-nova-island","JU","Juan de Nova Island",-17.07,42.75,3,22.4206,"Joyeux Noel!","Gentle ocean currents guide the sleigh smoothly over Juan de Nova Island."],
    ["madagascar","MG","Madagascar",-18.77,46.87,3,22.4231,"Tratra ny Krismasy!","Families in Madagascar celebrate summer Christmas with lively choir songs and colourful holiday outfits."],
    ["mauritius","MU","Mauritius",-20.28,57.61,4,22.4256,"Zwaye Noel!","Warm summer fireworks and family picnics light up festive nights across Mauritius."],
    ["reunion","RE","Reunion",-21.15,55.59,4,22.4281,"Zwaye Noel!","Bright scarlet flamboyant trees bloom just in time for Christmas across Reunion."],
    ["french-southern-lands","TF","French Southern Lands",-49.33,69.35,5,22.4306,"Joyeux Noel!","Crisp southern ocean winds give the reindeer a bracing boost over the French Southern Lands."],
    ["heard-mcdonald-islands","HM","Heard & McDonald Islands",-53.1,73.56,5,22.4331,"Merry Christmas!","Glacier-crowned volcanic peaks glow under sub-Antarctic starlight on Heard & McDonald Islands."],
    ["malawi","MW","Malawi",-13.02,34.15,2,22.5938,"Moni wa Khirisimasi!","Smiling children and lively festive choirs welcome Father Christmas across Malawi."],
    ["mozambique","MZ","Mozambique",-18.67,35.53,2,22.5963,"Feliz Natal!","Warm Indian Ocean breezes greet the sleigh along Mozambique's long starlit coastline."],
    ["eswatini","SZ","Eswatini",-26.52,31.47,2,22.5988,"Khisimusi Lomuhle!","Warm summer songs and joyful neighbourly feasts brighten Christmas across Eswatini."],
    ["lesotho","LS","Lesotho",-29.54,28.2,2,22.6013,"Keresemese e Monate!","High mountain breezes and cheerful family gatherings celebrate Christmas across Lesotho."],
    ["south-africa","ZA","South Africa",-30.56,22.94,2,22.6038,"Geseende Kersfees!","In South Africa's warm summer night, families enjoy open-air carols by candlelight and festive braais."],
    ["bouvet-island","BV","Bouvet Island",-54.43,3.42,1,23.3695,"God Jul!","Snowy glacial cliffs rise out of the South Atlantic as Santa loops past Bouvet Island."],
    ["namibia","NA","Namibia",-22.96,18.49,2,23.372,"Geseende Kersfees!","Vast starry desert skies above Namibia give Rudolph a dazzling view as the sleigh turns north."],
    ["botswana","BW","Botswana",-22.33,24.68,2,23.3745,"Masego a Keresemose!","Families across Botswana gather under summer stars for cheerful songs and festive feasts."],
    ["zimbabwe","ZW","Zimbabwe",-19.02,29.15,2,23.377,"Kisimusi Yakanaka!","Warm music and shared neighbourly dinners fill Christmas morning across Zimbabwe."],
    ["zambia","ZM","Zambia",-13.13,27.85,2,23.3795,"Kilisimasi Yabwino!","Joyful choirs and bright festive decorations light up towns and villages throughout Zambia."],
    ["angola","AO","Angola",-11.2,17.87,1,23.382,"Feliz Natal!","Coastal breezes and colourful family gatherings welcome Father Christmas across Angola."],
    ["saint-helena","SH","Saint Helena",-15.96,-5.72,0,24.2316,"Merry Christmas!","Warm mid-Atlantic breezes greet Santa on his island stopover at Saint Helena."],
    ["dr-congo","CD","DR Congo",-4.04,21.76,1,24.2341,"Joyeux Noel!","Lively music and midnight choir harmonies ring out across the heart of central Africa."],
    ["republic-of-congo","CG","Republic of Congo",-0.86,14.86,1,24.2366,"Joyeux Noel!","Festive music and lively midnight choir songs echo across the Republic of Congo."],
    ["gabon","GA","Gabon",-0.7,12.18,1,24.2391,"Joyeux Noel!","Warm equatorial skies and cheerful family celebrations welcome Santa across Gabon."],
    ["equatorial-guinea","GQ","Equatorial Guinea",1.6,10.1,1,24.2416,"Feliz Navidad!","Festive lights and joyful holiday dances brighten Christmas Eve across Equatorial Guinea."],
    ["sao-tome-and-principe","ST","Sao Tome and Principe",0.25,6.66,0,24.2441,"Feliz Natal!","Lush volcanic islands and gentle ocean breezes greet the reindeer in Sao Tome and Principe."],
    ["cameroon","CM","Cameroon",7.37,12.35,1,24.2466,"Joyeux Noel & Merry Christmas!","Children in Cameroon celebrate with bright holiday clothes, parades and sweet festive treats."],
    ["central-african-republic","CF","Central African Republic",6.45,20.8,1,24.2491,"Joyeux Noel!","Warm evening songs and neighbourly feasts celebrate Christmas across the Central African Republic."],
    ["chad","TD","Chad",13.57,18.42,1,24.2516,"Joyeux Noel!","Vast starry desert skies give Rudolph a clear flight path north across Chad."],
    ["niger","NE","Niger",15.85,7.86,1,24.2541,"Joyeux Noel!","Quiet golden dunes glow beneath twinkling winter constellations across Niger."],
    ["nigeria","NG","Nigeria",9.08,8.68,1,24.2566,"Merry Christmas!","Families across Nigeria celebrate with joyous music, vibrant fireworks and abundant jollof feasts."],
    ["benin","BJ","Benin",10.03,2.56,1,24.2591,"Joyeux Noel!","Colourful holiday outfits, music and joyful parades welcome Father Christmas across Benin."],
    ["togo","TG","Togo",8.93,0.76,0,24.2616,"Joyeux Noel!","Cheerful drumming and shared family dinners fill Christmas morning across Togo."],
    ["ghana","GH","Ghana",7.95,-1.02,0,24.2641,"Afehyia Pa!","Drumming, colourful parades and decorated palm trees make Christmas sparkle across Ghana."],
    ["burkina-faso","BF","Burkina Faso",12.33,-1.97,0,24.2666,"Joyeux Noel!","Warm hospitality and lively community celebrations brighten Christmas across Burkina Faso."],
    ["cote-divoire","CI","Cote d'Ivoire",7.54,-5.55,0,24.2691,"Joyeux Noel!","Illuminated avenues and cheerful family gatherings welcome Santa across Cote d'Ivoire."],
    ["liberia","LR","Liberia",6.74,-8.96,0,24.2716,"Merry Christmas!","Children across Liberia celebrate with festive music, parades and sweet holiday treats."],
    ["sierra-leone","SL","Sierra Leone",8.46,-11.75,0,24.2741,"Merry Christmas!","Lantern floats and joyful street music fill Christmas Eve across Sierra Leone."],
    ["guinea","GN","Guinea",10.1,-10.66,0,24.2766,"Joyeux Noel!","Warm coastal breezes and lively holiday gatherings welcome Santa across Guinea."],
    ["guinea-bissau","GW","Guinea-Bissau",11.83,-15.16,0,24.2791,"Feliz Natal!","Festive island rhythms and cheerful family feasts light up Guinea-Bissau."],
    ["gambia","GM","Gambia",13.28,-16.42,0,24.2816,"Merry Christmas!","Colourful paper fanal lanterns glow brightly during Christmas parades across Gambia."],
    ["senegal","SN","Senegal",14.5,-14.45,0,24.2841,"Joyeux Noel!","Lantern processions called fanals light up the Atlantic night skies of Senegal."],
    ["mali","ML","Mali",15.22,-4.63,0,24.2866,"Joyeux Noel!","Clear Sahel stars shine overhead as the sleigh glides smoothly across Mali."],
    ["mauritania","MR","Mauritania",19.06,-12.06,0,24.2891,"Joyeux Noel!","Cool desert night winds carry sleigh bells silently across Mauritania."],
    ["western-sahara","EH","Western Sahara",24.35,-13.38,1,24.2916,"Feliz Navidad!","Golden coastal dunes shimmer in crisp Atlantic starlight across Western Sahara."],
    ["morocco","MA","Morocco",31.79,-7.09,1,24.2941,"Joyeux Noel!","Santa glides over the snow-dusted Atlas Mountains as the sleigh crosses into Europe."],
    ["algeria","DZ","Algeria",29.74,2.93,1,24.2966,"Joyeux Noel!","Snow-dusted northern mountains and sparkling Mediterranean skies welcome Santa over Algeria."],
    ["tunisia","TN","Tunisia",34.12,9.81,1,24.2991,"Joyeux Noel!","Warm winter lanterns and gentle sea breezes greet the sleigh across Tunisia."],
    ["libya","LY","Libya",28.59,17.03,2,24.3016,"Eid Milad Majid!","Clear Mediterranean night air gives the reindeer an easy climb toward Europe from Libya."],
    ["malta","MT","Malta",35.94,14.38,1,24.3041,"Il-Milied it-Tajjeb!","Honey-ring qaghaq tal-ghasel pastries and intricate cribs brighten Malta's limestone streets."],
    ["italy","IT","Italy",41.87,12.57,1,24.3066,"Buon Natale!","Babbo Natale glides over terracotta rooftops while families enjoy sweet panettone and pandoro cakes."],
    ["vatican-city","VA","Vatican City",41.9,12.44,1,24.3091,"Buon Natale!","Choir bells and towering illuminated nativity displays shine brightly in Vatican City."],
    ["san-marino","SM","San Marino",43.93,12.46,1,24.3116,"Buon Natale!","Medieval mountaintop towers sparkle with winter market lights across San Marino."],
    ["albania","AL","Albania",41.35,20.09,1,24.3141,"Gezuar Krishtlindjet!","Festive squares and warm family feasts welcome Christmas Eve across Albania."],
    ["north-macedonia","MK","North Macedonia",41.63,21.87,1,24.3166,"Srekjen Bozik!","Snowy mountain towns and twinkling holiday lights brighten winter nights in North Macedonia."],
    ["kosovo","XK","Kosovo",42.47,20.98,1,24.3191,"Gezuar Krishtlindjet!","Glowing festive garlands and cheerful winter markets welcome Santa across Kosovo."],
    ["montenegro","ME","Montenegro",42.82,19.25,1,24.3216,"Srecan Bozic!","Adriatic bays and snow-capped peaks frame Santa's smooth flight over Montenegro."],
    ["serbia","RS","Serbia",44.2,20.76,1,24.3241,"Srecan Bozic!","Twinkling winter streets, warm pastries and joyful carols brighten festivities across Serbia."],
    ["bosnia-and-herzegovina","BA","Bosnia and Herzegovina",44.14,17.94,1,24.3266,"Sretan Bozic!","Snowy valleys and cosy candlelit dinners welcome Santa across Bosnia and Herzegovina."],
    ["croatia","HR","Croatia",45.1,15.2,1,24.3291,"Sretan Bozic!","Advent lanterns, spiced fritule doughnuts and snowy parks sparkle across Croatia."],
    ["slovenia","SI","Slovenia",46.15,14.99,1,24.3316,"Vesel Bozic!","Sweet walnut potica rolls and glowing alpine lights welcome Santa across Slovenia."],
    ["hungary","HU","Hungary",47.16,19.5,1,24.3341,"Boldog Karacsonyt!","Hungarian Christmas trees are decorated with foil-wrapped szaloncukor sweets and warm twinkling lights."],
    ["slovakia","SK","Slovakia",48.67,19.7,1,24.3366,"Vesele Vianoce!","Snowy mountain villages in Slovakia welcome Christmas Eve with honey wafers and carols."],
    ["austria","AT","Austria",47.52,14.55,1,24.3391,"Frohe Weihnachten!","Austria is the birthplace of Silent Night, with snow-blanketed Alps sparkling below the sleigh."],
    ["liechtenstein","LI","Liechtenstein",47.11,9.54,1,24.3416,"Frohe Weihnachten!","Alpine snow and glowing storybook castles shimmer below the sleigh in Liechtenstein."],
    ["switzerland","CH","Switzerland",46.82,8.23,1,24.3441,"Frohe Weihnachten!","Snowy alpine chalets and flickering real candles light up Christmas Eve across Switzerland."],
    ["monaco","MC","Monaco",43.75,7.42,1,24.3466,"Joyeux Noel!","Harbourside Christmas markets and sparkling festive lights dazzle across Monaco."],
    ["gibraltar","GI","Gibraltar",36.14,-5.34,1,24.3491,"Merry Christmas!","Glowing lights wrap the famous limestone rock as Santa sweeps across Gibraltar."],
    ["portugal","PT","Portugal",39.4,-8.22,0,24.3516,"Feliz Natal!","In Portugal, families enjoy Consoada supper and sweet golden rabanadas on Christmas Eve."],
    ["spain","ES","Spain",40.46,-3.75,1,24.3541,"Feliz Navidad!","Families across Spain share crispy turron nougat and polvorones after Nochebuena dinner."],
    ["andorra","AD","Andorra",42.51,1.58,1,24.3566,"Bon Nadal!","Snowy Pyrenean ski slopes glow under crisp mountain stars across Andorra."],
    ["france","FR","France",46.23,2.21,1,24.3591,"Joyeux Noel!","Children in France place polished shoes by the hearth for Pere Noel to fill with toys and treats."],
    ["luxembourg","LU","Luxembourg",49.83,6.1,1,24.3616,"Schéi Chreschtdeeg!","Winter markets, warm spiced waffles and fairy-lit bridges welcome Santa in Luxembourg."],
    ["belgium","BE","Belgium",50.5,4.47,1,24.3641,"Joyeux Noel & Vrolijk Kerstfeest!","Warm waffles, rich chocolate and winter carousels sparkle across Belgium on Christmas Eve."],
    ["netherlands","NL","Netherlands",52.13,5.29,1,24.3666,"Vrolijk Kerstfeest!","Canal bridges twinkle with winter fairy lights as Santa's sleigh sweeps cleanly across the Netherlands."],
    ["germany","DE","Germany",51.17,10.45,1,24.3691,"Frohe Weihnachten!","Germany gave the world classic Christmas markets, spiced lebkuchen gingerbread and indoor evergreen trees."],
    ["czech-republic","CZ","Czech Republic",49.82,15.47,1,24.3716,"Vesele Vanoce!","Families in the Czech Republic bake dozens of varieties of vanocni cukrovi festive biscuits."],
    ["poland","PL","Poland",51.92,19.15,1,24.3741,"Wesolych Swiat!","In Poland, Christmas Eve dinner begins the moment the very first star appears in the evening sky."],
    ["denmark","DK","Denmark",56.26,9.5,1,24.3766,"Glaedelig Jul!","Families in Denmark dance hand-in-hand around the Christmas tree and hunt for the lucky almond in risalamande."],
    ["sweden","SE","Sweden",60.13,18.64,1,24.3791,"God Jul!","Glowing window stars and saffron-scented Lussekatter buns fill snowy Sweden with cosy warmth."],
    ["norway","NO","Norway",60.47,8.47,1,24.3816,"God Jul!","In Norway, children leave a warm bowl of rice porridge for the friendly barn elf Julenissen."],
    ["svalbard-and-jan-mayen","SJ","Svalbard and Jan Mayen",78.83,16.21,1,24.3841,"God Jul!","Beneath dancing polar auroras, Svalbard sits just a quick sleigh hop from the North Pole."],
    ["jersey","JE","Jersey",49.23,-2.12,0,24.3866,"Merry Christmas!","Coastal fairy lights and warm mince pies greet Santa across Jersey."],
    ["guernsey","GG","Guernsey",49.47,-2.55,0,24.3891,"Merry Christmas!","Twinkling harbour garlands and cheerful island carols welcome Father Christmas in Guernsey."],
    ["united-kingdom","GB","United Kingdom",54.5,-2.5,0,25.028,"Happy Christmas!","Across the United Kingdom, stockings hang by the chimney and warm mince pies and carrots await Rudolph."],
    ["isle-of-man","IM","Isle of Man",54.22,-4.52,0,25.5443,"Nollick Ghennal!","Cosy Manx hearths and starry Irish Sea skies greet Rudolph across the Isle of Man."],
    ["ireland","IE","Ireland",53.41,-8.24,0,25.5468,"Nollaig Shona Duit!","Families in Ireland light a welcoming candle in the front window on Christmas Eve night."],
    ["faroe-islands","FO","Faroe Islands",62.21,-6.86,0,25.5493,"Gledilig Jol!","Candlelit windows glow warmly against dramatic winter cliffs across the Faroe Islands."],
    ["iceland","IS","Iceland",64.96,-19.02,0,25.5518,"Gledileg Jol!","Iceland's Jolabokaflod tradition sees families exchange books on Christmas Eve and read with hot chocolate."],
    ["cape-verde","CV","Cape Verde",15.06,-23.57,-1,25.7692,"Boas Festas!","Joyful island music and warm Atlantic breezes send Santa smoothly toward the Americas from Cape Verde."],
    ["greenland","GL","Greenland",71.71,-42.6,-2,26.7671,"Juullimi Pilluarit!","Shining orange star lamps hang in windows across Greenland beneath dancing Arctic northern lights."],
    ["french-guiana","GF","French Guiana",3.86,-53.33,-3,27.6274,"Joyeux Noel!","Tropical garlands and festive family suppers brighten Christmas Eve in French Guiana."],
    ["suriname","SR","Suriname",4.04,-55.86,-3,27.63,"Vrolijk Kerstfeest!","Warm coastal breezes and lively holiday parades light up Christmas across Suriname."],
    ["brazil","BR","Brazil",-14.24,-51.93,-3,27.6325,"Feliz Natal!","Papai Noel glides through warm summer night air over glittering trees and lively family suppers in Brazil."],
    ["uruguay","UY","Uruguay",-32.52,-55.77,-3,27.635,"Feliz Navidad!","Coastal skies over Uruguay burst with festive midnight fireworks as families celebrate outdoors."],
    ["argentina","AR","Argentina",-38.42,-63.62,-3,27.6375,"Feliz Navidad!","Families in Argentina enjoy warm Nochebuena dinners and release glowing paper globos sky lanterns."],
    ["south-georgia-south-sandwich-islands","GS","South Georgia & South Sandwich Islands",-54.4,-36.48,-2,27.64,"Merry Christmas!","Snowy peaks and friendly penguin colonies watch Santa soar past South Georgia & South Sandwich Islands."],
    ["falkland-islands","FK","Falkland Islands",-51.65,-58.71,-3,27.766,"Merry Christmas!","Crisp southern summer breezes welcome Santa's sleigh across the Falkland Islands."],
    ["chile","CL","Chile",-35.68,-71.54,-3,27.7685,"Feliz Navidad!","Viejito Pascuero swoops along the towering Andes mountains while families share spiced pan de pascua."],
    ["paraguay","PY","Paraguay",-23.44,-58.44,-3,27.771,"Feliz Navidad!","Sweet floral scents of coconut blossom fill festive Pesebre nativity displays across Paraguay."],
    ["bolivia","BO","Bolivia",-16.29,-63.59,-4,28.6141,"Feliz Navidad!","High Andean skies sparkle over colourful festive parades and warm picana stew in Bolivia."],
    ["peru","PE","Peru",-9.19,-75.02,-5,29.4745,"Feliz Navidad!","Families in Peru sip rich spiced hot chocolate with paneton cake as midnight bells ring out."],
    ["ecuador","EC","Ecuador",-1.83,-78.18,-5,29.477,"Feliz Navidad!","Colourful Pase del Nino parades and sweet pristiños pastries brighten Christmas across Ecuador."],
    ["colombia","CO","Colombia",4.57,-74.3,-5,29.4795,"Feliz Navidad!","Millions of glowing candles and paper lanterns turn Colombia into a magical wonderland every December."],
    ["guyana","GY","Guyana",4.62,-58.89,-4,29.482,"Merry Christmas!","Pepperpot stew, sweet black cake and cheerful masquerade bands fill Christmas across Guyana."],
    ["venezuela","VE","Venezuela",6.42,-66.59,-4,29.4845,"Feliz Navidad!","Cheerful gaita music and delicious wrapped hallacas bring families together across Venezuela."],
    ["panama","PA","Panama",8.54,-80.78,-5,29.487,"Feliz Navidad!","Twinkling festive floats and tropical breezes welcome Santa as the sleigh enters Central America."],
    ["costa-rica","CR","Costa Rica",9.75,-83.75,-6,30.3366,"Feliz Navidad!","Families in Costa Rica decorate cypress wreaths with bright red coffee berries and share homemade tamales."],
    ["nicaragua","NI","Nicaragua",12.87,-85.21,-6,30.3391,"Feliz Navidad!","Starlit volcanoes and cheerful family music greet the reindeer across Nicaragua."],
    ["honduras","HN","Honduras",15.2,-86.24,-6,30.3416,"Feliz Navidad!","Warm cinnamon torrejas and midnight fireworks light up Christmas Eve across Honduras."],
    ["el-salvador","SV","El Salvador",13.79,-88.9,-6,30.3441,"Feliz Navidad!","Families gather under starry skies with festive sparklers and cheerful holiday feasts in El Salvador."],
    ["guatemala","GT","Guatemala",15.78,-90.23,-6,30.3466,"Feliz Navidad!","Pine-needle carpets, lanterns and colourful holiday processions welcome Santa across Guatemala."],
    ["belize","BZ","Belize",17.19,-88.5,-6,30.3491,"Merry Christmas!","Joyful Bram street music and sweet black fruitcake celebrate Christmas across Belize."],
    ["mexico","MX","Mexico",23.63,-102.55,-6,30.3516,"Feliz Navidad!","Las Posadas processions, star-shaped pinatas and scarlet poinsettias fill plazas across Mexico."],
    ["cayman-islands","KY","Cayman Islands",19.33,-81.29,-5,30.3541,"Merry Christmas!","Sparkling coastal trees and sandy Christmas snowmen welcome Santa to the Cayman Islands."],
    ["jamaica","JM","Jamaica",18.11,-77.3,-5,30.3566,"Merry Christmas!","Lively Grand Market festivals, sorrel drinks and spiced fruitcake make Christmas shine in Jamaica."],
    ["cuba","CU","Cuba",21.52,-77.78,-5,30.3591,"Feliz Navidad!","Warm island breezes and bright festive parades light up Nochebuena across Cuba."],
    ["haiti","HT","Haiti",18.9,-72.78,-5,30.3616,"Jwaye Nwel!","Children in Haiti leave straw-filled shoes under the tree for Tonton Nwel on Christmas Eve."],
    ["turks-and-caicos-islands","TC","Turks and Caicos Islands",21.8,-71.73,-5,30.3641,"Merry Christmas!","Turquoise waters and joyful island carols greet Father Christmas across Turks and Caicos Islands."],
    ["dominican-republic","DO","Dominican Republic",18.74,-70.16,-4,30.3666,"Feliz Navidad!","Bright fairy lights and cheerful aguinaldo carols fill warm Caribbean nights in the Dominican Republic."],
    ["aruba","AW","Aruba",12.49,-69.96,-4,30.3691,"Bon Pasco!","Gaita holiday bands and dazzling neighbourhood light displays brighten Christmas across Aruba."],
    ["curacao","CW","Curacao",12.17,-68.92,-4,30.3716,"Bon Pasco!","Colourful waterfront gables glow with festive lights and music across Curacao."],
    ["caribbean-netherlands","BQ","Caribbean Netherlands",12.21,-68.28,-4,30.3741,"Bon Pasco!","Warm trade winds and cheerful island gatherings celebrate Christmas across the Caribbean Netherlands."],
    ["trinidad-and-tobago","TT","Trinidad and Tobago",10.31,-61.22,-4,30.3766,"Merry Christmas!","Lively parang music, sorrel drinks and festive pastelles fill Christmas across Trinidad and Tobago."],
    ["grenada","GD","Grenada",12.1,-61.68,-4,30.3791,"Merry Christmas!","Sweet scents of nutmeg and cinnamon spice up festive baking across Grenada."],
    ["saint-vincent-and-the-grenadines","VC","Saint Vincent and the Grenadines",13.24,-61.19,-4,30.3816,"Merry Christmas!","Nine Mornings festivals and joyful dawn carols celebrate Christmas in Saint Vincent and the Grenadines."],
    ["barbados","BB","Barbados",13.15,-59.52,-4,30.3841,"Merry Christmas!","Warm breezes, steel-pan carols and sweet great cake welcome Santa across Barbados."],
    ["saint-lucia","LC","Saint Lucia",13.89,-60.94,-4,30.3866,"Jwaye Nwel!","Lantern competitions and festive coastal music light up Christmas across Saint Lucia."],
    ["martinique","MQ","Martinique",14.6,-60.97,-4,30.3891,"Jwaye Nwel!","Chante Nwel carol gatherings and warm spiced treats brighten Christmas Eve in Martinique."],
    ["dominica","DM","Dominica",15.4,-61.34,-4,30.3916,"Jwaye Nwel!","Lush emerald peaks and joyful village carols welcome Santa across Dominica."],
    ["guadeloupe","GP","Guadeloupe",16.32,-61.42,-4,30.3941,"Jwaye Nwel!","Festive island choirs and twinkling palm trees greet the sleigh across Guadeloupe."],
    ["montserrat","MS","Montserrat",16.72,-62.18,-4,30.3966,"Merry Christmas!","Colourful masquerade dancers and festive calypso melodies fill December in Montserrat."],
    ["antigua-and-barbuda","AG","Antigua and Barbuda",17.06,-61.78,-4,30.3991,"Merry Christmas!","Sunny beaches, steel drums and cheerful festive parades greet Santa in Antigua and Barbuda."],
    ["saint-kitts-and-nevis","KN","Saint Kitts and Nevis",17.32,-62.72,-4,30.4016,"Merry Christmas!","Festive folklore parades and joyful island music welcome Christmas across Saint Kitts and Nevis."],
    ["saint-barthelemy","BL","Saint Barthelemy",17.9,-62.83,-4,30.4041,"Joyeux Noel!","Harbour yachts sparkle with festive fairy lights as Santa glides over Saint Barthelemy."],
    ["saint-martin","MF","Saint Martin",18.08,-63.05,-4,30.4066,"Joyeux Noel!","Warm Caribbean breezes and joyful Christmas Eve feasts light up Saint Martin."],
    ["sint-maarten","SX","Sint Maarten",18.06,-63.07,-4,30.4091,"Merry Christmas!","Cheerful island music and glowing coastal palms greet Rudolph across Sint Maarten."],
    ["anguilla","AI","Anguilla",18.23,-63.05,-4,30.4116,"Merry Christmas!","Soft coral sands and starry Caribbean skies welcome Father Christmas to Anguilla."],
    ["british-virgin-islands","VG","British Virgin Islands",18.49,-64.39,-4,30.4141,"Merry Christmas!","Twinkling marina lights and breezy island carols greet Santa across the British Virgin Islands."],
    ["us-virgin-islands","VI","US Virgin Islands",17.75,-64.8,-4,30.4166,"Merry Christmas!","Lively holiday parades and sweet tart treats brighten Christmas across the US Virgin Islands."],
    ["puerto-rico","PR","Puerto Rico",18.29,-66.37,-4,30.4191,"Feliz Navidad!","Festive parrandas carollers, coquito and bright garlands fill Christmas across Puerto Rico."],
    ["bahamas","BS","Bahamas",25.03,-77.4,-5,30.4216,"Merry Christmas!","Colourful Junkanoo costumes, cowbells and drums prepare to celebrate across the islands of the Bahamas."],
    ["bermuda","BM","Bermuda",32.31,-64.74,-4,30.4241,"Merry Christmas!","Colourful Gombey dancers and twinkling pink-sand coastlines welcome Santa to Bermuda."],
    ["saint-pierre-and-miquelon","PM","Saint Pierre and Miquelon",46.95,-56.3,-3,30.4266,"Joyeux Noel!","Snowy wooden cottages and cosy French holiday feasts greet the sleigh in Saint Pierre and Miquelon."],
    ["united-states","US","United States",39.83,-98.58,-5,32.3488,"Merry Christmas!","From snowy northern rooftops to palm-lined coasts, cookies and milk await Santa across the United States."],
    ["canada","CA","Canada",56.13,-106.35,-5,32.3513,"Merry Christmas & Joyeux Noel!","Canadian postal elves answer millions of children's letters addressed to Santa at postcode H0H 0H0."],
    ["pitcairn-islands","PN","Pitcairn Islands",-24.37,-128.31,-8,32.6262,"Merry Christmas!","Quiet Pacific starlight guides the sleigh gracefully across the remote Pitcairn Islands."],
    ["french-polynesia","PF","French Polynesia",-17.63,-149.44,-10,34.3422,"Ia Ora Na i te Noera!","Fragrant tiare blossoms and calm turquoise lagoons shine beneath the sleigh in French Polynesia."],
    ["cook-islands","CK","Cook Islands",-21.23,-159.78,-10,34.3447,"Meri Kirimiti!","Joyful island hymns and warm tropical skies welcome Father Christmas across the Cook Islands."],
    ["johnston-atoll","UM-JQ","Johnston Atoll",16.73,-169.53,-10,34.3472,"Merry Christmas!","Calm Pacific moonlight reflects Rudolph's glowing nose over Johnston Atoll."],
    ["jarvis-island","UM-DQ","Jarvis Island",-0.39,-160.03,-11,35.2033,"Merry Christmas!","Equatorial stars shine brightly as the sleigh swoops swiftly past Jarvis Island."],
    ["niue","NU","Niue",-19.07,-169.86,-11,35.2058,"Monuina e Kilisimasi!","Coral cliffs and cheerful island celebrations welcome Christmas morning across Niue."],
    ["american-samoa","AS","American Samoa",-14.27,-170.13,-11,35.2082,"Manuia le Kerisimasi!","Sitting in UTC-11, American Samoa is the very last country on Earth to welcome Christmas morning."],
    ["baker-island","UM-FQ","Baker Island",0.22,-176.46,-11,35.2107,"Merry Christmas!","Rudolph guides the final Pacific sweep smoothly across Baker Island before dawn."],
    ["howland-island","UM-HQ","Howland Island",0.8,-176.64,-11,35.2132,"Merry Christmas!","Crisp ocean breezes carry the sleigh swiftly over Howland Island on its final leg."],
    ["midway-islands","UM-MQ","Midway Islands",28.2,-177.38,-11,35.2157,"Merry Christmas!","Friendly seabirds look up as Santa completes his final Pacific delivery over Midway Islands."],
    ["north-pole","","North Pole",84.5,0,0,36,"Ho Ho Ho! Mission Complete!","After delivering over two billion gifts to all 256 countries and territories before 5:00 AM everywhere, Santa parks the sleigh for hot cocoa."]
  ];

  const STOPS = RAW_STOPS.map(function (r) {
    return {
      id: r[0],
      iso: r[1],
      country: r[2],
      flag: isoToFlag(r[1]),
      lat: r[3],
      lng: r[4],
      utcOffset: r[5],
      eveHour: r[6],
      greeting: r[7],
      fact: r[8]
    };
  });

  /* ── Prep Test-Flight Waypoints (country IDs for smooth pre-Dec 24 loop) ─ */
  const PREP_CIRCUIT_IDS = ['north-pole', 'finland', 'norway', 'united-kingdom', 'iceland', 'greenland', 'canada', 'japan', 'australia'];

  /* ── IANA Timezone -> Visitor Country ISO-2 Lookup ─────────────────────── */
  const IANA_TO_ISO = {
    'Europe/London': 'GB', 'Europe/Belfast': 'GB', 'Europe/Guernsey': 'GB', 'Europe/Jersey': 'GB', 'Europe/Isle_of_Man': 'GB',
    'Europe/Dublin': 'IE', 'Atlantic/Reykjavik': 'IS', 'America/Nuuk': 'GL', 'America/Godthab': 'GL',
    'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Rome': 'IT', 'Europe/Madrid': 'ES', 'Europe/Lisbon': 'PT',
    'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Zurich': 'CH', 'Europe/Vienna': 'AT',
    'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO', 'Europe/Copenhagen': 'DK', 'Europe/Helsinki': 'FI',
    'Europe/Warsaw': 'PL', 'Europe/Prague': 'CZ', 'Europe/Budapest': 'HU', 'Europe/Bratislava': 'SK',
    'Europe/Zagreb': 'HR', 'Europe/Ljubljana': 'SI', 'Europe/Malta': 'MT', 'Europe/Bucharest': 'RO',
    'Europe/Sofia': 'BG', 'Europe/Athens': 'GR', 'Europe/Istanbul': 'TR', 'Europe/Kyiv': 'UA', 'Europe/Kiev': 'UA',
    'Europe/Minsk': 'BY', 'Europe/Chisinau': 'MD', 'Europe/Tallinn': 'EE', 'Europe/Riga': 'LV', 'Europe/Vilnius': 'LT',
    'Europe/Moscow': 'RU', 'Asia/Yekaterinburg': 'RU', 'Asia/Novosibirsk': 'RU', 'Asia/Vladivostok': 'RU',
    'Asia/Nicosia': 'CY', 'Asia/Amman': 'JO', 'Africa/Cairo': 'EG', 'Africa/Johannesburg': 'ZA',
    'Africa/Nairobi': 'KE', 'Africa/Lagos': 'NG', 'Africa/Accra': 'GH', 'Africa/Casablanca': 'MA',
    'Africa/Addis_Ababa': 'ET', 'Africa/Dar_es_Salaam': 'TZ', 'Africa/Windhoek': 'NA', 'Africa/Maputo': 'MZ',
    'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH', 'Asia/Kuwait': 'KW',
    'Asia/Muscat': 'OM', 'Asia/Baghdad': 'IQ', 'Asia/Tehran': 'IR', 'Asia/Baku': 'AZ', 'Asia/Yerevan': 'AM', 'Asia/Tbilisi': 'GE',
    'Asia/Karachi': 'PK', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Colombo': 'LK', 'Asia/Kathmandu': 'NP',
    'Asia/Dhaka': 'BD', 'Asia/Thimphu': 'BT', 'Indian/Maldives': 'MV', 'Asia/Almaty': 'KZ', 'Asia/Tashkent': 'UZ', 'Asia/Kabul': 'AF',
    'Asia/Yangon': 'MM', 'Asia/Bangkok': 'TH', 'Asia/Ho_Chi_Minh': 'VN', 'Asia/Phnom_Penh': 'KH', 'Asia/Vientiane': 'LA',
    'Asia/Kuala_Lumpur': 'MY', 'Asia/Singapore': 'SG', 'Asia/Jakarta': 'ID', 'Asia/Makassar': 'ID', 'Asia/Jayapura': 'ID',
    'Asia/Dili': 'TL', 'Asia/Manila': 'PH', 'Asia/Taipei': 'TW', 'Asia/Shanghai': 'CN', 'Asia/Hong_Kong': 'HK', 'Asia/Macau': 'MO', 'Asia/Jerusalem': 'IL', 'Asia/Beirut': 'LB', 'Asia/Damascus': 'SY', 'Europe/Belgrade': 'RS', 'Europe/Sarajevo': 'BA', 'Europe/Podgorica': 'ME', 'Europe/Tirane': 'AL', 'Europe/Skopje': 'MK', 'Europe/Luxembourg': 'LU', 'Africa/Algiers': 'DZ', 'Africa/Tunis': 'TN', 'Africa/Tripoli': 'LY', 'America/Puerto_Rico': 'PR', 'America/Port-au-Prince': 'HT', 'America/Port_of_Spain': 'TT', 'America/Barbados': 'BB', 'America/Guyana': 'GY', 'America/Paramaribo': 'SR',
    'Asia/Ulaanbaatar': 'MN', 'Asia/Seoul': 'KR', 'Asia/Tokyo': 'JP',
    'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU', 'Australia/Adelaide': 'AU', 'Australia/Hobart': 'AU',
    'Pacific/Auckland': 'NZ', 'Pacific/Fiji': 'FJ', 'Pacific/Apia': 'WS', 'Pacific/Tongatapu': 'TO',
    'Pacific/Efate': 'VU', 'Pacific/Port_Moresby': 'PG', 'Pacific/Kiritimati': 'KI', 'Pacific/Tarawa': 'KI', 'Pacific/Pago_Pago': 'AS',
    'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US',
    'America/Phoenix': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US', 'America/Detroit': 'US',
    'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA', 'America/Halifax': 'CA', 'America/St_Johns': 'CA',
    'America/Mexico_City': 'MX', 'America/Cancun': 'MX', 'America/Tijuana': 'MX',
    'America/Sao_Paulo': 'BR', 'America/Manaus': 'BR', 'America/Fortaleza': 'BR', 'America/Recife': 'BR',
    'America/Argentina/Buenos_Aires': 'AR', 'America/Buenos_Aires': 'AR', 'America/Montevideo': 'UY',
    'America/Santiago': 'CL', 'America/Asuncion': 'PY', 'America/La_Paz': 'BO', 'America/Lima': 'PE',
    'America/Guayaquil': 'EC', 'America/Bogota': 'CO', 'America/Caracas': 'VE', 'America/Panama': 'PA',
    'America/Costa_Rica': 'CR', 'America/Managua': 'NI', 'America/Tegucigalpa': 'HN', 'America/El_Salvador': 'SV',
    'America/Guatemala': 'GT', 'America/Belize': 'BZ', 'America/Havana': 'CU', 'America/Jamaica': 'JM',
    'America/Santo_Domingo': 'DO', 'America/Nassau': 'BS'
  };

  /* ── Mrs Claus Hourly Operations & Engineering Schedule ────────────────── */
  const MRS_CLAUS_SCHEDULE = [
    { zone: 'Sleigh Garage', temp: 'Weld Torch: Active', activity: 'Welding reinforced titanium runners onto the sleigh', detail: 'Torque-checking heavy-duty cargo straps, tuning landing-gear suspension for steep icy roofs and signing off the chassis.' },
    { zone: 'Runway Operations', temp: 'Plough: Full Power', activity: 'Driving the North Pole heavy snowplough across Runway 1', detail: 'Clearing fresh Arctic drifts from the takeoff strip and inspecting high-beam runway beacon towers in freezing gales.' },
    { zone: 'Avionics & Tech Bay', temp: 'Radar: Locked', activity: 'Calibrating Rudolph\'s fog beacon and supersonic radar', detail: 'Fine-tuning the stardust navigation computer, testing wind-shear sensors and balancing the workshop conveyor turbines.' },
    { zone: 'Flight Command', temp: 'Corridors: Clear', activity: 'Plotting 256-country Mach-3 flight corridors', detail: 'Mapping polar jet streams, sequencing all 24 timezone windows and coordinating global air-traffic clearance with Head Elf Bernard.' },
    { zone: 'Reindeer Training Track', temp: 'Track: Fast Ice', activity: 'Leading Arctic sprint and heavy-lift harness drills', detail: 'Timing Donner, Blitzen and Rudolph through high-speed rooftop climb intervals and load-bearing cargo pulls.' },
    { zone: 'Workshop Floor', temp: 'Lines: 100% Output', activity: 'Running safety audits on the heavy timber toy-mills', detail: 'Inspecting all 125,000-elf production lines, upgrading hydraulic lift cranes and clearing bottlenecks in cargo loading.' },
    { zone: 'Sleigh Hangar', temp: 'Suspension: Tested', activity: 'Stress-testing titanium skids and winter brake flaps', detail: 'Running full-load weight simulations on the sleigh frame and locking down the insulated weather shields.' },
    { zone: 'Arctic Power Station', temp: 'Turbines: Nominal', activity: 'Overhauling the North Pole geothermal power grid', detail: 'Balancing aurora-collector voltage across the main hangar, beacon towers and automated present-sorting lines.' }
  ];

  const MRS_DISPATCHES = [
    'Dispatch: Heavy snowplough cleared the main Arctic runway. Titanium sleigh runners torqued to spec and cleared for Mach-3 takeoff.',
    'Dispatch: Supersonic radar array calibrated across all 256 countries with zero crosswind drift detected.',
    'Dispatch: Rudolph\'s high-beam fog beacon passed its freezing-gale visibility test at 99.8% output.',
    'Dispatch: Donner and Blitzen smashed their heavy-lift climb record on the Arctic training track.',
    'Dispatch: Heavy timber toy-mills and hydraulic cargo cranes passed Mrs Claus\'s full safety inspection.',
    'Dispatch: Global flight corridors locked in across all 24 timezones - landing gear suspension tuned for steep icy roofs.'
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
  const TOTAL_PRESENTS_TARGET = 2400000000;
  let testDateOffsetMs = null;
  let simMode = false;
  let simHour = 10.20; // hours since Dec 24 00:00 UTC (10.20 .. 36.00)
  let routePreviewActive = false;
  let routePreviewPaused = false;
  let routePreviewSpeed = 'calm'; // 'calm' (~1.4s/country) | 'brisk' (~0.55s/country)
  let previewCursor = 0; // fractional index into STOPS (0 .. STOPS.length - 1)
  let lastPreviewTs = 0;
  let previewTimerId = null;

  let inspectedStopId = 'united-kingdom';
  let userPinnedInspector = false;
  let selectedTreat = 'carrot';
  let snacksFed = 0;
  let mrsDispatchIdx = 0;
  let mrsCheckins = 0;
  let lastNiceProfile = null;
  let snowEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentState = null;

  /* ── Clock & Visitor Country Detection ─────────────────────────────────── */
  function getNow() {
    return testDateOffsetMs !== null ? new Date(Date.now() + testDateOffsetMs) : new Date();
  }

  function computePreFlightPresentsMade(nowMs, year) {
    const dec1 = Date.UTC(year, 11, 1, 0, 0, 0);
    const takeoff = Date.UTC(year, 11, 24, 9, 50, 0);
    const spanSec = (takeoff - dec1) / 1000;

    if (nowMs >= takeoff) {
      return { made: TOTAL_PRESENTS_TARGET, rate: 0 };
    }

    if (nowMs >= dec1) {
      const u = Math.max(0, Math.min(1, (nowMs - dec1) / (takeoff - dec1)));
      // Smoothly climbs from 1.2B on Dec 1 (~1.68B on Dec 8 at +600+/sec) to exact 2.4B at Dec 24 takeoff
      const p = Math.pow(u, 0.80);
      const made = Math.min(TOTAL_PRESENTS_TARGET, Math.floor(1200000000 + 1200000000 * p));
      const rate = Math.round((1200000000 * 0.80 * Math.pow(Math.max(0.015, u), -0.20)) / spanSec);
      return { made: made, rate: Math.max(600, Math.min(1400, rate)) };
    }

    // Earlier in the year (Jan-Nov): steady year-round workshop ramp up to 1.2B by Dec 1
    const jan1 = Date.UTC(year, 0, 1, 0, 0, 0);
    const yearFrac = Math.max(0, Math.min(1, (nowMs - jan1) / (dec1 - jan1)));
    const made = Math.floor(550000000 + yearFrac * 650000000);
    return { made: made, rate: 620 };
  }

  function detectVisitorLocation(now) {
    let tz = '';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch (e) {}
    const utcOffset = -now.getTimezoneOffset() / 60;
    let iso = IANA_TO_ISO[tz] || '';

    let stopIdx = -1;
    if (iso) {
      for (let i = 0; i < STOPS.length; i++) {
        if (STOPS[i].iso === iso) {
          stopIdx = i;
          break;
        }
      }
    }

    if (stopIdx === -1) {
      let bestDiff = Infinity;
      for (let j = 0; j < STOPS.length - 1; j++) {
        const diff = Math.abs(STOPS[j].utcOffset - utcOffset);
        if (diff < bestDiff) {
          bestDiff = diff;
          stopIdx = j;
        }
      }
      if (stopIdx >= 0) iso = STOPS[stopIdx].iso;
    }

    const stop = stopIdx >= 0 ? STOPS[stopIdx] : getStopById('united-kingdom');
    return {
      tz: tz || 'Local Time',
      iso: stop.iso || 'GB',
      country: stop.country,
      utcOffset: utcOffset,
      stopIndex: stopIdx >= 0 ? stopIdx : getStopIndexById('united-kingdom')
    };
  }

  /* ── Web Audio API UI SFX (Fallback + UI Chimes/Crunches) ──────────────── */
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
      btn.classList.remove('active', 'is-playing');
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
        btn.classList.add('active', 'is-playing');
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

  function formatLocalDeliveryWindow(stop) {
    if (!stop.iso) return 'Mission complete';
    const localH = stop.eveHour + stop.utcOffset - 24;
    const hrs = Math.max(0, Math.min(4, Math.floor(localH)));
    const mins = Math.max(0, Math.min(59, Math.round((localH - hrs) * 60)));
    return pad2(hrs) + ':' + pad2(mins) + ' local (Dec 25)';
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

  /* ── Real Date / Timezone Engine + Dec 24 Midnight Guard ───────────────── */
  function computeState(now) {
    const visitor = detectVisitorLocation(now);
    const year = now.getUTCFullYear();
    const dec24MidnightUtc = Date.UTC(year, 11, 24, 0, 0, 0);
    const nowMs = now.getTime();
    const rawEveHour = (nowMs - dec24MidnightUtc) / 3600000; // 0 = Dec 24 00:00 UTC, 36 = Dec 25 12:00 UTC

    const localMonth = now.getMonth();
    const localDate = now.getDate();
    const localHour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    const isVisitorDec24 = (localMonth === 11 && localDate === 24);
    const isVisitorDec25 = (localMonth === 11 && localDate === 25);
    const isLiveEve = isVisitorDec24 || isVisitorDec25 || (rawEveHour >= 0 && rawEveHour <= 36.5);

    let currentStop;
    let prevStop;
    let nextStop;
    let progressBetween = 0;
    let lat = 84.5;
    let lng = 0;
    let visitedIsos = [];
    let visitedStopIds = [];
    let activeHour = 10.20;
    let presentsMade = TOTAL_PRESENTS_TARGET;
    let presentsMadeRate = 0;
    let presentsDelivered = 0;
    let sleighDeparted = false;
    let mincePies = 0;
    let carrots = 0;
    let midnightGuardActive = false;

    if (routePreviewActive) {
      // Smooth country-by-country planned route tour (~0.95s/country Calm, ~0.35s/country Brisk)
      const maxIdx = STOPS.length - 1;
      const clampedCursor = Math.max(0, Math.min(maxIdx, previewCursor));
      const curIdx = Math.floor(clampedCursor);
      const nextIdx = Math.min(maxIdx, curIdx + 1);
      progressBetween = curIdx === maxIdx ? 1 : (clampedCursor - curIdx);

      currentStop = STOPS[curIdx];
      prevStop = STOPS[Math.max(0, curIdx - 1)];
      nextStop = STOPS[nextIdx];

      activeHour = currentStop.eveHour + (nextStop.eveHour - currentStop.eveHour) * progressBetween;
      simHour = activeHour;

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

      const frac = Math.max(0, Math.min(1, (activeHour - STOPS[0].eveHour) / (36.0 - STOPS[0].eveHour)));
      sleighDeparted = true;
      presentsMade = TOTAL_PRESENTS_TARGET;
      presentsMadeRate = 0;
      presentsDelivered = Math.floor(frac * TOTAL_PRESENTS_TARGET);
      mincePies = Math.floor(frac * 18500000);
      carrots = Math.floor(frac * 42300000) + snacksFed;
    } else if (simMode || isLiveEve) {
      if (simMode) {
        activeHour = Math.max(10.20, Math.min(36.00, simHour));
      } else {
        // LIVE Dec 24 / Dec 25 mode
        activeHour = rawEveHour;

        // LIVE DEC 24 MIDNIGHT SAFETY GUARD:
        // While visitor's local clock is STILL 24 December, guarantee Santa has NOT yet visited visitor's country!
        if (isVisitorDec24 && visitor.stopIndex >= 0) {
          const vStop = STOPS[visitor.stopIndex];
          const eastIdx = Math.max(0, visitor.stopIndex - 1);
          const eastStop = STOPS[eastIdx];
          const maxSafeHour = vStop.eveHour - 0.04;
          if (activeHour >= maxSafeHour) {
            const preApproachStart = eastStop.eveHour;
            const approachProgress = Math.max(0, Math.min(0.92, (localHour - 22) / 2));
            activeHour = Math.min(maxSafeHour, preApproachStart + (vStop.eveHour - preApproachStart) * Math.max(0.15, approachProgress));
            midnightGuardActive = true;
          }
        } else if (isVisitorDec25 && visitor.stopIndex >= 0) {
          // On Dec 25 local: guarantee delivery finishes before 5:00 AM local time
          const vStop = STOPS[visitor.stopIndex];
          if (localHour >= 4.5 && activeHour < vStop.eveHour + 0.05) {
            activeHour = vStop.eveHour + 0.08;
          }
        }
      }

      if (!simMode && activeHour < STOPS[0].eveHour) {
        // Early Dec 24 (before Kiribati launch): final workshop sprint up to 2.4B right before takeoff
        const northPole = STOPS[STOPS.length - 1];
        currentStop = northPole;
        prevStop = northPole;
        nextStop = STOPS[0];
        progressBetween = Math.max(0, Math.min(0.85, activeHour / STOPS[0].eveHour));
        lat = northPole.lat + (STOPS[0].lat - northPole.lat) * (progressBetween * 0.25);
        lng = interpolateLng(northPole.lng, STOPS[0].lng, progressBetween * 0.25);
        visitedStopIds = [];
        visitedIsos = [];
        const pre = computePreFlightPresentsMade(nowMs, year);
        sleighDeparted = pre.made >= TOTAL_PRESENTS_TARGET;
        presentsMade = pre.made;
        presentsMadeRate = pre.rate;
        presentsDelivered = 0;
        mincePies = 1850 + Math.floor(Math.max(0, activeHour) * 120);
        carrots = 4200 + Math.floor(Math.max(0, activeHour) * 240) + snacksFed;
      } else {
        activeHour = Math.max(STOPS[0].eveHour, Math.min(36.0, activeHour));
        let curIdx = 0;
        for (let i = 0; i < STOPS.length; i++) {
          if (activeHour >= STOPS[i].eveHour) {
            curIdx = i;
          }
        }

        // Extra hard guarantee for Dec 24 guard: never include visitorStopIndex itself
        if (!simMode && isVisitorDec24 && visitor.stopIndex > 0 && curIdx >= visitor.stopIndex) {
          curIdx = visitor.stopIndex - 1;
          midnightGuardActive = true;
        }

        currentStop = STOPS[curIdx];
        prevStop = STOPS[Math.max(0, curIdx - 1)];
        nextStop = STOPS[Math.min(STOPS.length - 1, curIdx + 1)];

        const span = Math.max(0.01, nextStop.eveHour - currentStop.eveHour);
        progressBetween = curIdx === STOPS.length - 1 ? 1 : Math.max(0, Math.min(0.95, (activeHour - currentStop.eveHour) / span));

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

        const frac = Math.max(0, Math.min(1, (activeHour - STOPS[0].eveHour) / (36.0 - STOPS[0].eveHour)));
        sleighDeparted = true;
        presentsMade = TOTAL_PRESENTS_TARGET;
        presentsMadeRate = 0;
        presentsDelivered = Math.floor(frac * TOTAL_PRESENTS_TARGET);
        mincePies = Math.floor(frac * 18500000);
        carrots = Math.floor(frac * 42300000) + snacksFed;
      }
    } else {
      // Pre-Christmas North Pole Prep & Reindeer Test Flight
      const circuit = PREP_CIRCUIT_IDS.map(getStopById);
      const cycleSeconds = 270;
      const totalSec = (nowMs / 1000) % cycleSeconds;
      const segDur = cycleSeconds / circuit.length;
      const segIdx = Math.floor(totalSec / segDur);
      progressBetween = (totalSec % segDur) / segDur;

      currentStop = circuit[segIdx];
      prevStop = circuit[(segIdx - 1 + circuit.length) % circuit.length];
      nextStop = circuit[(segIdx + 1) % circuit.length];

      lat = currentStop.lat + (nextStop.lat - currentStop.lat) * progressBetween;
      lng = interpolateLng(currentStop.lng, nextStop.lng, progressBetween);

      const isoSet = {};
      for (let k = 0; k <= segIdx; k++) {
        visitedStopIds.push(circuit[k].id);
        if (circuit[k].iso && !isoSet[circuit[k].iso]) {
          isoSet[circuit[k].iso] = true;
          visitedIsos.push(circuit[k].iso);
        }
      }

      const pre = computePreFlightPresentsMade(nowMs, year);
      sleighDeparted = false;
      presentsMade = pre.made;
      presentsMadeRate = pre.rate;
      presentsDelivered = 0;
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
      routePreviewActive: routePreviewActive,
      visitorCountryIso: visitor.iso,
      visitorCountryName: visitor.country,
      visitorUtcOffset: visitor.utcOffset,
      visitorTimezone: visitor.tz,
      midnightGuardActive: midnightGuardActive,
      sleighDeparted: sleighDeparted,
      stops: STOPS,
      presents: presentsMade,
      presentsMade: presentsMade,
      presentsMadeRate: presentsMadeRate,
      presentsDelivered: presentsDelivered,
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

  function updateVisitorBanner(state, now) {
    const banner = document.getElementById('st-visitor-banner');
    const textEl = document.getElementById('st-visitor-text');
    const etaEl = document.getElementById('st-visitor-eta');
    if (!banner || !textEl) return;

    const country = state.visitorCountryName;
    const safeCountry = escapeHtml(country);
    const flagHtml = renderFlagImg(state.visitorCountryIso, country, 'st-flag-img--xs');
    const localMonth = now.getMonth();
    const localDate = now.getDate();
    const localHour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;

    banner.classList.remove('is-approaching', 'is-delivering', 'is-delivered', 'is-preview');

    let nextHtml = '';
    if (state.routePreviewActive) {
      banner.classList.add('is-preview');
      const idx = getStopIndexById(state.currentStop.id) + 1;
      nextHtml = 'Planned Route Preview (' + idx + ' of ' + STOPS.length + '): Watching Santa sweep smoothly country by country toward ' + flagHtml + safeCountry + ' and beyond.';
      if (etaEl) etaEl.textContent = routePreviewPaused ? 'Paused' : (routePreviewSpeed === 'calm' ? 'Calm pace' : 'Brisk pace');
    } else if (localMonth === 11 && localDate === 24) {
      banner.classList.add('is-approaching');
      const minsToMidnight = Math.max(1, Math.round((24 - localHour) * 60));
      const hrsLeft = Math.floor(minsToMidnight / 60);
      const minsLeft = minsToMidnight % 60;
      nextHtml = 'Santa hasn\'t reached ' + flagHtml + safeCountry + ' yet - steadily approaching! All presents arrive after midnight and before 5:00 AM your time.';
      if (etaEl) etaEl.textContent = 'After midnight in ' + (hrsLeft > 0 ? hrsLeft + 'h ' : '') + pad2(minsLeft) + 'm';
    } else if (localMonth === 11 && localDate === 25 && localHour < 5.0) {
      banner.classList.add('is-delivering');
      const minsTo5am = Math.max(1, Math.round((5 - localHour) * 60));
      nextHtml = 'Santa is sweeping through ' + flagHtml + safeCountry + ' right now - all deliveries finish before 5:00 AM!';
      if (etaEl) etaEl.textContent = 'Finishes before 05:00 (' + minsTo5am + 'm window left)';
    } else if (localMonth === 11 && localDate === 25 && localHour >= 5.0) {
      banner.classList.add('is-delivered');
      nextHtml = 'Happy Christmas! Santa visited ' + flagHtml + safeCountry + ' overnight - all presents delivered before 5:00 AM!';
      if (etaEl) etaEl.textContent = 'Delivered before 05:00';
    } else {
      nextHtml = 'Tracking live for ' + flagHtml + safeCountry + ' - Santa launches on 24 December and delivers to ' + safeCountry + ' after midnight and before 5:00 AM your time.';
      if (etaEl) etaEl.textContent = '256 countries planned';
    }

    if (textEl.dataset.lastHtml !== nextHtml) {
      textEl.dataset.lastHtml = nextHtml;
      textEl.innerHTML = nextHtml;
    }
  }

  function updateRadarUI(state, now) {
    const badge = document.getElementById('st-status-badge');
    const badgeText = document.getElementById('st-status-text');
    const modeTag = document.getElementById('st-radar-mode-tag');

    if (badge && badgeText) {
      badge.classList.remove('is-live', 'is-sim');
      if (state.routePreviewActive) {
        badge.classList.add('is-sim');
        badgeText.textContent = 'Planned Route Preview: 256 Countries';
        if (modeTag) modeTag.textContent = 'Planned Route';
      } else if (state.simMode) {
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

    setFlagSlot(document.getElementById('st-cur-flag'), cur.iso, cur.country, 'st-flag-img--lg');
    setEl('st-cur-country', cur.country);
    setEl('st-cur-greeting', cur.greeting);
    setEl('st-cur-local-time', getLocalTimeForOffset(now, cur.utcOffset));

    const nextStopEl = document.getElementById('st-next-stop');
    if (nextStopEl && nextStopEl.dataset.stopKey !== next.id) {
      nextStopEl.dataset.stopKey = next.id;
      nextStopEl.innerHTML = renderFlagImg(next.iso, next.country, 'st-flag-img--sm') + '<span class="st-ellipsis">' + escapeHtml(next.country) + '</span>';
    }

    if (state.routePreviewActive) {
      setEl('st-next-eta', routePreviewPaused ? 'Paused' : (routePreviewSpeed === 'calm' ? '~1.0s' : '~0.4s'));
    } else if (state.simMode || state.isLiveEve) {
      const remHours = Math.max(0, next.eveHour - state.simHour);
      const remMins = Math.round(remHours * 60);
      setEl('st-next-eta', remMins <= 1 ? 'Arriving now!' : remMins + ' min');
    } else {
      const remSecs = Math.max(1, Math.round((1 - state.progressBetween) * 30));
      setEl('st-next-eta', remSecs + 's (test leg)');
    }

    // Simulator clock readout (hours since Dec 24 00:00 UTC)
    const simBase = Date.UTC(now.getUTCFullYear(), 11, 24, 0, 0, 0) + state.simHour * 3600000;
    const simDate = new Date(simBase);
    const dayStr = simDate.getUTCDate() === 24 ? 'Dec 24' : 'Dec 25';
    setEl('st-sim-clock', dayStr + ' \u00B7 ' + pad2(simDate.getUTCHours()) + ':' + pad2(simDate.getUTCMinutes()) + ' UTC');

    const slider = document.getElementById('st-sim-slider');
    if (slider && document.activeElement !== slider) {
      slider.value = Math.max(10.2, Math.min(36, state.simHour)).toFixed(2);
    }

    const liveBtn = document.getElementById('st-live-btn');
    if (liveBtn) {
      liveBtn.classList.toggle('active', !state.simMode && !state.routePreviewActive);
    }

    // Telemetry strip
    setEl('st-tel-speed', formatInt(state.telemetry.speedMph) + ' mph');
    setEl('st-tel-mach', 'Mach ' + state.telemetry.mach);
    setEl('st-tel-altitude', formatInt(state.telemetry.altitudeFt) + ' ft');
    setEl('st-tel-rudolph', state.telemetry.rudolphGlow + '%');
    setEl('st-tel-pies', formatInt(state.telemetry.mincePies));
    setEl('st-tel-carrots', formatInt(state.telemetry.carrots));

    updateVisitorBanner(state, now);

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

    setFlagSlot(document.getElementById('st-insp-flag'), stop.iso, stop.country, 'st-flag-img--md');
    setEl('st-insp-utc', formatUtcOffset(stop.utcOffset) + ' \u00B7 ' + formatLocalDeliveryWindow(stop));
    setEl('st-insp-title', stop.country);
    setEl('st-insp-greeting', stop.greeting);
    setEl('st-insp-fact', stop.fact);

    const statusEl = document.getElementById('st-insp-status');
    if (statusEl && state) {
      if (state.currentStop.id === stop.id) {
        statusEl.textContent = state.routePreviewActive
          ? 'Previewing Now'
          : ((state.simMode || state.isLiveEve) ? 'Delivering Now' : 'Test Flight Active');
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

    // 1. Presents Made by Elves (pauses at 2.4B when sleigh departs) + Delivered by Santa
    const made = state.presentsMade;
    const delivered = state.presentsDelivered;
    const departed = Boolean(state.sleighDeparted);
    const pct = Math.min(100, (made / TOTAL_PRESENTS_TARGET) * 100);

    setEl('st-presents-heading', 'Presents Made by Elves');
    setEl('st-presents-sub', departed
      ? 'All 2.4B gifts loaded - elves stopped making presents!'
      : 'North Pole toy workshop building gifts for 256 countries');
    setEl('st-presents-count', formatInt(made));
    setEl('st-presents-pct', pct.toFixed(1) + '% of 2.4B target');

    const pausedBadge = document.getElementById('st-presents-paused-badge');
    if (pausedBadge) pausedBadge.hidden = !departed;

    const rateEl = document.getElementById('st-presents-rate');
    if (rateEl) {
      rateEl.classList.toggle('is-paused', departed);
      rateEl.textContent = departed ? 'PAUSED (+0 / sec)' : ('+' + formatInt(state.presentsMadeRate) + ' / sec');
    }

    const pBar = document.getElementById('st-presents-bar');
    const pTrack = document.getElementById('st-presents-track');
    if (pBar) pBar.style.width = pct.toFixed(1) + '%';
    if (pTrack) pTrack.setAttribute('aria-valuenow', String(Math.round(pct)));

    setEl('st-delivered-count', departed ? formatInt(delivered) : '0 (launches Dec 24)');
    setEl('st-paper-used', formatInt(made * 0.00022) + ' km');

    // 2. Elves Working vs Sleeping (switches to Flight Support & Cocoa once Santa departs)
    const utcHour = now.getUTCHours();
    const totalElves = 125000;
    if (departed) {
      const supportElves = Math.round(totalElves * (0.28 + Math.sin((utcHour / 24) * Math.PI * 2) * 0.03));
      const cocoaElves = totalElves - supportElves;
      const workPct = (supportElves / totalElves) * 100;
      const sleepPct = 100 - workPct;

      setEl('st-elves-shift-label', 'Toy-making wrapped up - elves on Flight Support & Cocoa!');
      setEl('st-elves-working-label', 'Flight Support');
      setEl('st-elves-sleeping-label', 'Well-Earned Cocoa');
      setEl('st-elves-working-count', formatInt(supportElves));
      setEl('st-elves-sleeping-count', formatInt(cocoaElves));
      const wBar = document.getElementById('st-elves-working-bar');
      const sBar = document.getElementById('st-elves-sleeping-bar');
      if (wBar) wBar.style.width = workPct.toFixed(1) + '%';
      if (sBar) sBar.style.width = sleepPct.toFixed(1) + '%';

      const tracking = Math.round(supportElves * 0.56);
      const sleighSup = supportElves - tracking;
      setEl('st-dept-toys-lbl', 'Toy Assembly (Done)');
      setEl('st-dept-wrap-lbl', 'Gift Wrapping (Loaded)');
      setEl('st-dept-reindeer-lbl', 'Flight Tracking');
      setEl('st-dept-sleigh-lbl', 'Sleigh Support');
      setEl('st-dept-sleep-lbl', 'Well-Earned Cocoa');
      setEl('st-dept-toys', '0');
      setEl('st-dept-wrap', '0');
      setEl('st-dept-reindeer', formatInt(tracking));
      setEl('st-dept-sleigh', formatInt(sleighSup));
      setEl('st-dept-sleep', formatInt(cocoaElves));
    } else {
      const shiftWave = 0.68 + Math.sin(((utcHour - 4) / 24) * Math.PI * 2) * 0.14;
      const working = Math.round(totalElves * shiftWave);
      const sleeping = totalElves - working;
      const workPct = (working / totalElves) * 100;
      const sleepPct = 100 - workPct;

      setEl('st-elves-shift-label', '125,000 North Pole elves on rotating shifts');
      setEl('st-elves-working-label', 'On Duty');
      setEl('st-elves-sleeping-label', 'Cocoa & Sleep');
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
      setEl('st-dept-toys-lbl', 'Toy Assembly');
      setEl('st-dept-wrap-lbl', 'Gift Wrapping');
      setEl('st-dept-reindeer-lbl', 'Reindeer Care');
      setEl('st-dept-sleigh-lbl', 'Sleigh Tech');
      setEl('st-dept-sleep-lbl', 'Cocoa & Sleep');
      setEl('st-dept-toys', formatInt(toys));
      setEl('st-dept-wrap', formatInt(wrap));
      setEl('st-dept-reindeer', formatInt(deer));
      setEl('st-dept-sleigh', formatInt(tech));
      setEl('st-dept-sleep', formatInt(sleeping));
    }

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
      year: getNow().getFullYear()
    };
  }

  function downloadNiceListCertificate(profile) {
    if (!profile) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 850;
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 1200, 850);
    bg.addColorStop(0, '#0f1224');
    bg.addColorStop(0.5, '#171933');
    bg.addColorStop(1, '#1c1022');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 850);

    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 64; i++) {
      const sx = (i * 197 + 43) % 1160 + 20;
      const sy = (i * 131 + 29) % 810 + 20;
      const r = (i % 3) + 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 8;
    ctx.strokeRect(32, 32, 1136, 786);

    ctx.strokeStyle = '#ff2e63';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, 1104, 754);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    [[74, 86], [1126, 86], [74, 784], [1126, 784]].forEach(function (pt) {
      ctx.fillText('\u2605', pt[0], pt[1]);
    });

    ctx.fillStyle = '#00eefc';
    ctx.font = '700 22px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('NORTH POLE WORKSHOP \u00B7 OFFICIAL DISPATCH', 600, 118);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 54px "Space Grotesk", Georgia, serif';
    ctx.fillText('OFFICIAL NICE LIST CERTIFICATE', 600, 186);

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 214);
    ctx.lineTo(980, 214);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 26px Manrope, Arial, sans-serif';
    ctx.fillText('This proudly certifies that', 600, 274);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 68px "Space Grotesk", Georgia, serif';
    ctx.fillText(profile.childName, 600, 358);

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

  /* ── Canvas Snowfall Overlay + Festive Song Shower ─────────────────────── */
  let setFestiveShowerActive = function () {};

  function createFestiveSprites() {
    const sprites = [];
    const S = 64;
    const half = S / 2;

    function makeCanvas() {
      const c = document.createElement('canvas');
      c.width = S;
      c.height = S;
      return c;
    }

    // 1. Custom Mince Pie sprite (fluted golden pastry, spiced filling, pastry star on top)
    function makeMincePie() {
      const c = makeCanvas();
      const g = c.getContext('2d');
      g.save();
      g.translate(half, half + 4);
      g.shadowColor = 'rgba(251, 191, 36, 0.45)';
      g.shadowBlur = 8;

      // Pastry base cup
      const baseGrad = g.createLinearGradient(-20, 0, 20, 14);
      baseGrad.addColorStop(0, '#d97706');
      baseGrad.addColorStop(0.5, '#f59e0b');
      baseGrad.addColorStop(1, '#b45309');
      g.fillStyle = baseGrad;
      g.beginPath();
      g.moveTo(-21, -2);
      g.lineTo(-16, 14);
      g.quadraticCurveTo(0, 19, 16, 14);
      g.lineTo(21, -2);
      g.closePath();
      g.fill();

      // Fluted pastry rim
      g.fillStyle = '#fbbf24';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        g.beginPath();
        g.arc(Math.cos(a) * 19, -3 + Math.sin(a) * 8.5, 4.2, 0, Math.PI * 2);
        g.fill();
      }

      // Spiced dark fruit filling peeking out
      g.fillStyle = '#5c1f16';
      g.beginPath();
      g.ellipse(0, -3, 17, 7.5, 0, 0, Math.PI * 2);
      g.fill();

      // Golden pastry lid
      const topGrad = g.createRadialGradient(-4, -6, 2, 0, -4, 16);
      topGrad.addColorStop(0, '#fde68a');
      topGrad.addColorStop(1, '#d97706');
      g.fillStyle = topGrad;
      g.beginPath();
      g.ellipse(0, -4, 14, 6.2, 0, 0, Math.PI * 2);
      g.fill();

      // 5-point pastry star on top
      g.fillStyle = '#fef3c7';
      g.strokeStyle = '#b45309';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let p = 0; p < 10; p++) {
        const rad = p % 2 === 0 ? 9.5 : 4.2;
        const ang = (p * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(ang) * rad;
        const py = -6 + Math.sin(ang) * rad * 0.68;
        if (p === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
      g.stroke();

      // Powdered sugar speckles
      g.shadowBlur = 0;
      g.fillStyle = 'rgba(255,255,255,0.85)';
      [[-8, -7], [7, -8], [0, -10], [-3, -3], [9, -2]].forEach(function (pt) {
        g.beginPath();
        g.arc(pt[0], pt[1], 1.1, 0, Math.PI * 2);
        g.fill();
      });
      g.restore();
      return c;
    }

    // 2. Custom Candy Cane sprite
    function makeCandyCane() {
      const c = makeCanvas();
      const g = c.getContext('2d');
      g.save();
      g.translate(half, half);
      g.rotate(-0.18);
      g.lineCap = 'round';
      g.shadowColor = 'rgba(255, 46, 99, 0.38)';
      g.shadowBlur = 7;

      g.strokeStyle = '#ffffff';
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(4, 21);
      g.lineTo(4, -7);
      g.arc(-5, -7, 9, 0, Math.PI, true);
      g.stroke();

      g.strokeStyle = '#ff2e63';
      g.lineWidth = 5;
      g.setLineDash([5, 6]);
      g.beginPath();
      g.moveTo(4, 20);
      g.lineTo(4, -7);
      g.arc(-5, -7, 9, 0, Math.PI, true);
      g.stroke();
      g.restore();
      return c;
    }

    // 3. Custom Holly Berries sprite
    function makeHolly() {
      const c = makeCanvas();
      const g = c.getContext('2d');
      g.save();
      g.translate(half, half);
      g.shadowColor = 'rgba(34, 197, 94, 0.4)';
      g.shadowBlur = 7;

      function leaf(rot) {
        g.save();
        g.rotate(rot);
        g.fillStyle = '#16a34a';
        g.strokeStyle = '#86efac';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(10, -10, 22, -2);
        g.quadraticCurveTo(12, 10, 0, 0);
        g.fill();
        g.stroke();
        g.restore();
      }
      leaf(-0.45);
      leaf(Math.PI + 0.45);
      leaf(Math.PI * 0.55);

      g.fillStyle = '#ff2e63';
      [[-4, 1], [4, 1], [0, -4]].forEach(function (pt) {
        g.beginPath();
        g.arc(pt[0], pt[1], 4.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.6)';
        g.beginPath();
        g.arc(pt[0] - 1.2, pt[1] - 1.2, 1.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ff2e63';
      });
      g.restore();
      return c;
    }

    // 4. Custom Gingerbread Man sprite
    function makeGingerbread() {
      const c = makeCanvas();
      const g = c.getContext('2d');
      g.save();
      g.translate(half, half);
      g.shadowColor = 'rgba(251, 191, 36, 0.35)';
      g.shadowBlur = 6;

      g.fillStyle = '#b45309';
      g.strokeStyle = '#fde68a';
      g.lineWidth = 1.5;
      // Head
      g.beginPath();
      g.arc(0, -13, 9, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      // Body + arms + legs
      g.lineCap = 'round';
      g.strokeStyle = '#b45309';
      g.lineWidth = 10;
      g.beginPath();
      g.moveTo(-14, -1);
      g.lineTo(14, -1);
      g.moveTo(0, -4);
      g.lineTo(0, 10);
      g.moveTo(0, 8);
      g.lineTo(-9, 20);
      g.moveTo(0, 8);
      g.lineTo(9, 20);
      g.stroke();

      // Icing eyes, smile & buttons
      g.shadowBlur = 0;
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(-3, -15, 1.5, 0, Math.PI * 2);
      g.arc(3, -15, 1.5, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#fff';
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(0, -12, 3.5, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();

      g.fillStyle = '#ff2e63';
      g.beginPath();
      g.arc(0, 0, 2.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#22c55e';
      g.beginPath();
      g.arc(0, 6, 2.2, 0, Math.PI * 2);
      g.fill();
      g.restore();
      return c;
    }

    // 5. Custom Festive Bauble Ornament sprite
    function makeOrnament() {
      const c = makeCanvas();
      const g = c.getContext('2d');
      g.save();
      g.translate(half, half + 3);
      g.shadowColor = 'rgba(0, 238, 252, 0.4)';
      g.shadowBlur = 8;

      g.fillStyle = '#fbbf24';
      g.fillRect(-5, -21, 10, 6);
      g.strokeStyle = '#fde68a';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, -23, 4, 0, Math.PI * 2);
      g.stroke();

      const grad = g.createRadialGradient(-6, -6, 3, 0, 0, 18);
      grad.addColorStop(0, '#ff6b93');
      grad.addColorStop(0.6, '#ff2e63');
      grad.addColorStop(1, '#9f1239');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(0, 0, 17, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = '#fbbf24';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(-16, 0);
      g.quadraticCurveTo(0, 6, 16, 0);
      g.stroke();

      g.fillStyle = 'rgba(255,255,255,0.65)';
      g.beginPath();
      g.ellipse(-6, -7, 4, 2.2, -0.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      return c;
    }

    // Emoji sprite helper (pre-rendered once for locked 60 FPS)
    function makeEmojiSprite(emoji, gentleTiltOnly) {
      const c = makeCanvas();
      const g = c.getContext('2d');
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '44px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      g.shadowColor = 'rgba(251, 191, 36, 0.35)';
      g.shadowBlur = 8;
      g.fillText(emoji, half, half + 2);
      return { canvas: c, gentleTiltOnly: Boolean(gentleTiltOnly) };
    }

    const mincePieCanvas = makeMincePie();
    sprites.push({ canvas: mincePieCanvas, gentleTiltOnly: true });
    sprites.push({ canvas: mincePieCanvas, gentleTiltOnly: true }); // Extra mince pies!
    sprites.push({ canvas: makeCandyCane(), gentleTiltOnly: false });
    sprites.push({ canvas: makeHolly(), gentleTiltOnly: false });
    sprites.push({ canvas: makeGingerbread(), gentleTiltOnly: true });
    sprites.push({ canvas: makeOrnament(), gentleTiltOnly: true });

    // Presents, Trees, Santa, Elves, Snowmen, Reindeer, Bells, Stockings, Stars
    [
      ['\uD83C\uDF81', false], // Present
      ['\uD83C\uDF81', false], // Extra Present
      ['\uD83C\uDF84', true],  // Christmas Tree
      ['\uD83C\uDF85', true],  // Santa
      ['\uD83E\uDDDD', true],  // Elf
      ['\u26C4', true],        // Snowman
      ['\uD83E\uDD8C', true],  // Reindeer
      ['\uD83D\uDD14', true],  // Sleigh Bell
      ['\uD83E\uDDE6', true],  // Stocking
      ['\uD83C\uDF1F', false], // Glowing Star
      ['\u2B50', false]        // Golden Star
    ].forEach(function (entry) {
      sprites.push(makeEmojiSprite(entry[0], entry[1]));
    });

    return sprites;
  }

  function initSnowfall() {
    const canvas = document.getElementById('st-snow-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let flakes = [];
    let festiveItems = [];
    let festiveSprites = null;
    let showerActive = false;
    let spawnAccumulator = 0;
    let rafId = null;

    function buildFlake(randomY) {
      return {
        x: Math.random() * (width || window.innerWidth),
        y: randomY ? Math.random() * (height || window.innerHeight) : -6 - Math.random() * 40,
        r: 1.1 + Math.random() * 2.6,
        vy: 0.45 + Math.random() * 1.15,
        vx: -0.35 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.3 + Math.random() * 0.55
      };
    }

    function spawnFestiveItem(initialOffsetY) {
      if (!festiveSprites) festiveSprites = createFestiveSprites();
      const sprite = festiveSprites[Math.floor(Math.random() * festiveSprites.length)];
      const size = 20 + Math.random() * 22; // 20-42px
      const depthFactor = (size - 20) / 22; // 0..1
      return {
        sprite: sprite,
        x: 16 + Math.random() * Math.max(40, width - 32),
        y: typeof initialOffsetY === 'number' ? initialOffsetY : (-size - Math.random() * 90),
        size: size,
        vy: 1.05 + depthFactor * 1.15 + Math.random() * 0.35,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.014 + Math.random() * 0.018,
        swayAmp: 0.45 + Math.random() * 0.95,
        rot: (Math.random() - 0.5) * 0.45,
        rotSpeed: sprite.gentleTiltOnly ? (0.012 + Math.random() * 0.014) : ((Math.random() - 0.5) * 0.026),
        twinklePhase: Math.random() * Math.PI * 2,
        baseAlpha: 0.74 + depthFactor * 0.22
      };
    }

    function targetFlakeCount() {
      const base = width < 640 ? 42 : 85;
      return showerActive ? base + (width < 640 ? 20 : 38) : base;
    }

    function targetFestiveCount() {
      return width < 640 ? 40 : 52;
    }

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const desired = targetFlakeCount();
      while (flakes.length < desired) flakes.push(buildFlake(true));
      if (flakes.length > desired) flakes.length = desired;
    }

    function draw() {
      if (!snowEnabled && festiveItems.length === 0) {
        rafId = null;
        canvas.style.zIndex = '';
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Keep snowfall overlay lifted above cards while festive items are drifting
      canvas.style.zIndex = (showerActive || festiveItems.length > 0) ? '40' : '';

      // 1. Snowflakes
      if (snowEnabled) {
        const desiredFlakes = targetFlakeCount();
        if (flakes.length < desiredFlakes) {
          flakes.push(buildFlake(false));
        } else if (flakes.length > desiredFlakes && !showerActive) {
          flakes.pop();
        }

        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.phase += 0.015;
          f.y += showerActive ? f.vy * 1.18 : f.vy;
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
      }

      // 2. Festive Song Shower items (spawn while playing, gently drift off on pause/ended)
      if (showerActive && !reducedMotionQuery.matches) {
        const cap = targetFestiveCount();
        if (festiveItems.length < cap) {
          spawnAccumulator += 0.35;
          while (spawnAccumulator >= 1 && festiveItems.length < cap) {
            festiveItems.push(spawnFestiveItem());
            spawnAccumulator -= 1;
          }
        }
      }

      for (let j = festiveItems.length - 1; j >= 0; j--) {
        const item = festiveItems[j];
        item.swayPhase += item.swaySpeed;
        item.twinklePhase += 0.055;
        item.y += item.vy;
        item.x += Math.sin(item.swayPhase) * item.swayAmp;

        if (item.sprite.gentleTiltOnly) {
          item.rot = Math.sin(item.swayPhase * 1.1) * 0.24;
        } else {
          item.rot += item.rotSpeed;
        }

        if (item.y > height + item.size + 20) {
          if (showerActive && !reducedMotionQuery.matches) {
            festiveItems[j] = spawnFestiveItem();
          } else {
            festiveItems.splice(j, 1);
          }
          continue;
        }

        const twinkle = 0.88 + Math.sin(item.twinklePhase) * 0.12;
        ctx.save();
        ctx.globalAlpha = Math.min(1, item.baseAlpha * twinkle);
        ctx.translate(item.x, item.y);
        ctx.rotate(item.rot);
        ctx.drawImage(item.sprite.canvas, -item.size / 2, -item.size / 2, item.size, item.size);
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    const toggleBtn = document.getElementById('st-snow-toggle');
    const toggleLbl = document.getElementById('st-snow-label');

    function syncSnowUI() {
      const shouldShowCanvas = snowEnabled || festiveItems.length > 0;
      canvas.classList.toggle('st-snow-hidden', !shouldShowCanvas);
      if (toggleBtn) {
        toggleBtn.classList.toggle('active', snowEnabled);
        toggleBtn.setAttribute('aria-pressed', String(snowEnabled));
      }
      if (toggleLbl) {
        toggleLbl.textContent = snowEnabled ? 'Snowfall: On' : 'Snowfall: Off';
      }
      if (shouldShowCanvas && !rafId) {
        draw();
      }
    }

    setFestiveShowerActive = function (isActive) {
      if (reducedMotionQuery.matches) {
        showerActive = false;
        return;
      }
      showerActive = Boolean(isActive);
      if (showerActive) {
        if (!snowEnabled) {
          snowEnabled = true;
        }
        // Kick off an immediate joyful cascade across the top edge
        const cap = targetFestiveCount();
        const burst = Math.min(16, Math.max(0, cap - festiveItems.length));
        for (let b = 0; b < burst; b++) {
          festiveItems.push(spawnFestiveItem(-24 - b * 24 - Math.random() * 35));
        }
        syncSnowUI();
      }
      // On pause/ended: showerActive = false stops spawning; existing items drift smoothly off bottom!
    };

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        snowEnabled = !snowEnabled;
        syncSnowUI();
        playSfx('pop');
      });
    }

    syncSnowUI();
  }

  /* ── Planned Route Preview Controls (Calm ~1.4s/country, Brisk ~0.55s) ─── */
  function syncPreviewControlsUI() {
    const startBtn = document.getElementById('st-route-preview-btn');
    const startLbl = document.getElementById('st-route-preview-label');
    const pauseBtn = document.getElementById('st-route-pause-btn');
    const pauseLbl = document.getElementById('st-route-pause-label');
    const speedBtn = document.getElementById('st-route-speed-btn');

    if (startBtn) {
      startBtn.classList.toggle('active', routePreviewActive);
      startBtn.setAttribute('aria-pressed', String(routePreviewActive));
    }
    if (startLbl) {
      startLbl.textContent = routePreviewActive ? 'Restart Planned Route' : 'See Santa\'s Planned Route';
    }
    if (pauseBtn) {
      pauseBtn.hidden = !routePreviewActive;
      pauseBtn.setAttribute('aria-pressed', String(routePreviewPaused));
    }
    if (pauseLbl) {
      pauseLbl.textContent = routePreviewPaused ? 'Resume' : 'Pause';
    }
    if (speedBtn) {
      speedBtn.hidden = !routePreviewActive;
      speedBtn.textContent = routePreviewSpeed === 'calm' ? 'Speed: Calm' : 'Speed: Brisk';
    }
  }

  function stopPreviewTimer() {
    if (previewTimerId) {
      clearInterval(previewTimerId);
      previewTimerId = null;
    }
  }

  function startPlannedRoute(fromIndex) {
    routePreviewActive = true;
    routePreviewPaused = false;
    simMode = true;
    userPinnedInspector = false;
    previewCursor = typeof fromIndex === 'number' ? fromIndex : 0;
    lastPreviewTs = performance.now();

    document.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.classList.remove('active');
    });

    stopPreviewTimer();
    previewTimerId = setInterval(function () {
      if (!routePreviewActive || routePreviewPaused) {
        lastPreviewTs = performance.now();
        return;
      }
      const nowTs = performance.now();
      const dtSec = Math.min(0.4, Math.max(0.02, (nowTs - lastPreviewTs) / 1000));
      lastPreviewTs = nowTs;

      const secPerCountry = routePreviewSpeed === 'calm' ? 0.95 : 0.35;
      previewCursor += dtSec / secPerCountry;
      if (previewCursor >= STOPS.length - 1) {
        previewCursor = 0;
      }
      tick(true);
    }, 120);

    syncPreviewControlsUI();
    tick(true);
    playSfx('bell');
    showToast('Showing Santa\'s planned 256-country route!');
  }

  /* ── Broadcast State & Main Tick ───────────────────────────────────────── */
  function tick(emitNow) {
    const now = getNow();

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
    routePreviewActive = false;
    routePreviewPaused = false;
    stopPreviewTimer();
    simMode = true;
    simHour = stop.eveHour;
    previewCursor = getStopIndexById(stop.id);
    inspectedStopId = stop.id;
    userPinnedInspector = true;

    syncPreviewControlsUI();
    document.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.jump === stop.id);
    });

    tick(true);
    if (playSound !== false) {
      playSfx('whoosh');
      showToast('Time-Travelled to ' + stop.flag + ' ' + stop.country + '!');
    }
  }

  function returnToLive() {
    simMode = false;
    routePreviewActive = false;
    routePreviewPaused = false;
    stopPreviewTimer();
    userPinnedInspector = false;

    document.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.classList.remove('active');
    });
    syncPreviewControlsUI();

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

    if (!audio.paused && !audio.ended) {
      stopSoundboardClip(key);
      if (spec.loop) {
        showToast('Fireplace crackle paused');
      }
      return;
    }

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
    // Soundboard quick strip
    document.querySelectorAll('.st-soundboard [data-sfx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        playSoundboard(btn.dataset.sfx);
      });
    });

    // Live Now button
    const liveBtn = document.getElementById('st-live-btn');
    if (liveBtn) liveBtn.addEventListener('click', returnToLive);

    // See Santa's Planned Route button
    const routeBtn = document.getElementById('st-route-preview-btn');
    if (routeBtn) {
      routeBtn.addEventListener('click', function () {
        startPlannedRoute(0);
      });
    }

    // Pause / Resume Planned Route
    const pauseBtn = document.getElementById('st-route-pause-btn');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        if (!routePreviewActive) return;
        routePreviewPaused = !routePreviewPaused;
        lastPreviewTs = performance.now();
        syncPreviewControlsUI();
        tick(true);
        playSfx('pop');
      });
    }

    // Calm / Brisk Speed toggle
    const speedBtn = document.getElementById('st-route-speed-btn');
    if (speedBtn) {
      speedBtn.addEventListener('click', function () {
        routePreviewSpeed = routePreviewSpeed === 'calm' ? 'brisk' : 'calm';
        syncPreviewControlsUI();
        tick(true);
        playSfx('pop');
      });
    }

    // 24-hour range scrubber (Dec 24 10:12 UTC -> Dec 25 12:00 UTC)
    const slider = document.getElementById('st-sim-slider');
    if (slider) {
      slider.addEventListener('input', function () {
        routePreviewActive = false;
        routePreviewPaused = false;
        stopPreviewTimer();
        simMode = true;
        userPinnedInspector = false;
        simHour = parseFloat(slider.value) || 10.2;
        syncPreviewControlsUI();
        document.querySelectorAll('[data-jump]').forEach(function (btn) {
          btn.classList.remove('active');
        });
        tick(true);
      });
    }

    // Quick jump country pills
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
        const normIso = detail.iso === 'UK' ? 'GB' : detail.iso;
        match = STOPS.find(function (s) { return s.iso === normIso; });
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
        updateMissionControl(currentState, getNow());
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

    // Legacy reindeer static grid (replaced by interactive #st-reindeer-game in santa-tracker-games.js)
    const rGrid = document.getElementById('st-reindeer-grid');
    if (rGrid) {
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

      rGrid.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-feed]');
        if (!btn) return;
        feedReindeer(btn.dataset.feed, false);
      });

      const feedAllBtn = document.getElementById('st-feed-all-btn');
      if (feedAllBtn) {
        feedAllBtn.addEventListener('click', function () {
          REINDEER.forEach(function (d) { feedReindeer(d.id, true); });
          playSfx('sparkle');
          showToast('All 9 reindeer enjoyed ' + TREATS[selectedTreat].label + '!');
        });
      }
    }
  }

  /* ── iOS-Safe Viewport-Locked Fullscreen Manager ───────────────────────── */
  let activeFullscreenId = null;
  let savedFullscreenScrollY = 0;

  function fireFullscreenResize(targetId, active) {
    window.dispatchEvent(new CustomEvent('santa:fullscreen', { detail: { targetId: targetId, active: active } }));
    window.dispatchEvent(new Event('resize'));
    requestAnimationFrame(function () {
      window.dispatchEvent(new Event('resize'));
    });
    setTimeout(function () {
      window.dispatchEvent(new CustomEvent('santa:fullscreen', { detail: { targetId: targetId, active: active } }));
      window.dispatchEvent(new Event('resize'));
    }, 120);
  }

  function syncFullscreenButton(sectionId, isActive) {
    document.querySelectorAll('.st-fs-btn[data-fs-target="' + sectionId + '"]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(isActive));
      const icon = btn.querySelector('.material-symbols-outlined');
      const lbl = btn.querySelector('.st-fs-label');
      if (icon) icon.textContent = isActive ? 'fullscreen_exit' : 'fullscreen';
      if (lbl) lbl.textContent = isActive ? 'Exit Full Screen' : 'Full Screen';
    });
  }

  function exitFullscreen() {
    if (!activeFullscreenId) return false;
    const prevId = activeFullscreenId;
    const sec = document.getElementById(prevId);
    if (sec) sec.classList.remove('st-is-fullscreen');
    syncFullscreenButton(prevId, false);
    document.body.classList.remove('st-fs-lock');
    activeFullscreenId = null;

    const restoreY = savedFullscreenScrollY;
    try {
      window.scrollTo({ top: restoreY, behavior: 'instant' });
    } catch (e) {
      window.scrollTo(0, restoreY);
    }
    requestAnimationFrame(function () {
      try {
        window.scrollTo({ top: restoreY, behavior: 'instant' });
      } catch (e) {
        window.scrollTo(0, restoreY);
      }
    });

    fireFullscreenResize(prevId, false);
    return false;
  }

  function toggleFullscreen(sectionId) {
    const normId = sectionId === 'radar' ? 'radar-map' : sectionId;
    if (!normId) return exitFullscreen();

    if (activeFullscreenId === normId) {
      return exitFullscreen();
    }

    const sec = document.getElementById(normId);
    if (!sec) return false;

    if (activeFullscreenId) {
      const oldSec = document.getElementById(activeFullscreenId);
      if (oldSec) oldSec.classList.remove('st-is-fullscreen');
      syncFullscreenButton(activeFullscreenId, false);
    } else {
      savedFullscreenScrollY = window.scrollY || window.pageYOffset || 0;
    }

    activeFullscreenId = normId;
    document.body.classList.add('st-fs-lock');
    sec.classList.add('st-is-fullscreen');
    sec.scrollTop = 0;
    syncFullscreenButton(normId, true);

    fireFullscreenResize(normId, true);
    return true;
  }

  function initFullscreenManager() {
    document.querySelectorAll('.st-fs-btn[data-fs-target]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleFullscreen(btn.dataset.fsTarget);
        playSfx('pop');
      });
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activeFullscreenId) {
        e.preventDefault();
        exitFullscreen();
        playSfx('pop');
      }
    });
  }

  /* ── Deterministic Testing Helper ──────────────────────────────────────── */
  function _setTestDate(isoStringOrNull) {
    if (!isoStringOrNull) {
      testDateOffsetMs = null;
    } else {
      const parsed = new Date(isoStringOrNull);
      if (isNaN(parsed.getTime())) return null;
      testDateOffsetMs = parsed.getTime() - Date.now();
    }
    simMode = false;
    routePreviewActive = false;
    routePreviewPaused = false;
    stopPreviewTimer();
    syncPreviewControlsUI();
    tick(true);
    return currentState;
  }

  /* ── Public API (exposed immediately so companion modules never miss it) ─ */
  currentState = computeState(getNow());

  window.SantaTracker = {
    STOPS: STOPS,
    REINDEER: REINDEER,
    getState: function () {
      return currentState || computeState(getNow());
    },
    playSfx: playSfx,
    playSoundboard: playSoundboard,
    startPlannedRoute: startPlannedRoute,
    jumpToStop: jumpToStop,
    returnToLive: returnToLive,
    showToast: showToast,
    formatInt: formatInt,
    renderFlagImg: renderFlagImg,
    toggleFullscreen: toggleFullscreen,
    _setTestDate: _setTestDate
  };

  /* ── "Where's Santa?" Official Song Player ─────────────────────────────── */
  function initSongPlayer() {
    const wrap = document.getElementById('st-song-player');
    const audio = document.getElementById('st-song-audio');
    const playBtn = document.getElementById('st-song-play-btn');
    const playIcon = document.getElementById('st-song-play-icon');
    const playLabel = document.getElementById('st-song-play-label');
    const loopBtn = document.getElementById('st-song-loop-btn');
    const muteBtn = document.getElementById('st-song-mute-btn');
    const muteIcon = document.getElementById('st-song-mute-icon');
    const seekEl = document.getElementById('st-song-seek');
    const fillEl = document.getElementById('st-song-fill');
    const thumbEl = document.getElementById('st-song-thumb');
    const curEl = document.getElementById('st-song-cur');
    const durEl = document.getElementById('st-song-dur');

    if (!wrap || !audio || !playBtn) return;

    const DEFAULT_DUR = 153.2;
    let dragging = false;

    function fmtTime(sec) {
      const s = Math.max(0, Math.floor(sec || 0));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return m + ':' + String(r).padStart(2, '0');
    }

    function getDuration() {
      return isFinite(audio.duration) && audio.duration > 0 ? audio.duration : DEFAULT_DUR;
    }

    function syncProgress(overrideSec) {
      const dur = getDuration();
      const cur = typeof overrideSec === 'number' ? overrideSec : (audio.currentTime || 0);
      const pct = Math.max(0, Math.min(100, (cur / dur) * 100));
      if (fillEl) fillEl.style.width = pct.toFixed(2) + '%';
      if (thumbEl) thumbEl.style.left = pct.toFixed(2) + '%';
      if (curEl) curEl.textContent = fmtTime(cur);
      if (durEl) durEl.textContent = fmtTime(dur);
      if (seekEl) {
        seekEl.setAttribute('aria-valuemax', String(Math.round(dur)));
        seekEl.setAttribute('aria-valuenow', String(Math.round(cur)));
        seekEl.setAttribute('aria-valuetext', fmtTime(cur) + ' of ' + fmtTime(dur));
      }
    }

    function syncPlayState() {
      const playing = !audio.paused && !audio.ended;
      wrap.classList.toggle('is-playing', playing);
      playBtn.setAttribute('aria-pressed', String(playing));
      if (playIcon) playIcon.textContent = playing ? 'pause' : 'play_arrow';
      if (playLabel) playLabel.textContent = playing ? 'Pause Song' : 'Play "Where\'s Santa?" Song';
    }

    function seekFromClientX(clientX) {
      if (!seekEl) return;
      const rect = seekEl.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const target = ratio * getDuration();
      try {
        audio.currentTime = target;
      } catch (e) {}
      syncProgress(target);
    }

    playBtn.addEventListener('click', function () {
      if (!audio.paused && !audio.ended) {
        audio.pause();
        syncPlayState();
        return;
      }
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(syncPlayState).catch(function () {
          syncPlayState();
          showToast('Tap play again to start the "Where\'s Santa?" song');
        });
      } else {
        syncPlayState();
      }
    });

    if (loopBtn) {
      loopBtn.addEventListener('click', function () {
        audio.loop = !audio.loop;
        loopBtn.classList.toggle('active', audio.loop);
        loopBtn.setAttribute('aria-pressed', String(audio.loop));
        showToast(audio.loop ? 'Song loop on' : 'Song loop off');
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', function () {
        audio.muted = !audio.muted;
        muteBtn.classList.toggle('active', audio.muted);
        muteBtn.setAttribute('aria-pressed', String(audio.muted));
        if (muteIcon) muteIcon.textContent = audio.muted ? 'volume_off' : 'volume_up';
        muteBtn.setAttribute('aria-label', audio.muted ? 'Unmute song' : 'Mute song');
      });
    }

    if (seekEl) {
      seekEl.addEventListener('pointerdown', function (e) {
        dragging = true;
        if (seekEl.setPointerCapture) {
          try { seekEl.setPointerCapture(e.pointerId); } catch (err) {}
        }
        seekFromClientX(e.clientX);
      });
      seekEl.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        seekFromClientX(e.clientX);
      });
      const endDrag = function () { dragging = false; };
      seekEl.addEventListener('pointerup', endDrag);
      seekEl.addEventListener('pointercancel', endDrag);

      seekEl.addEventListener('keydown', function (e) {
        const dur = getDuration();
        let next = audio.currentTime || 0;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          next = Math.min(dur, next + 5);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          next = Math.max(0, next - 5);
        } else if (e.key === 'Home') {
          next = 0;
        } else if (e.key === 'End') {
          next = dur;
        } else {
          return;
        }
        e.preventDefault();
        try { audio.currentTime = next; } catch (err) {}
        syncProgress(next);
      });
    }

    audio.addEventListener('loadedmetadata', function () { syncProgress(); });
    audio.addEventListener('timeupdate', function () {
      if (!dragging) syncProgress();
    });
    audio.addEventListener('play', function () {
      syncPlayState();
      setFestiveShowerActive(true);
    });
    audio.addEventListener('playing', function () {
      syncPlayState();
      setFestiveShowerActive(true);
    });
    audio.addEventListener('pause', function () {
      syncPlayState();
      setFestiveShowerActive(false);
    });
    audio.addEventListener('ended', function () {
      syncPlayState();
      setFestiveShowerActive(false);
      syncProgress(0);
    });
    audio.addEventListener('error', function () {
      syncPlayState();
      setFestiveShowerActive(false);
      showToast('Could not load song audio - please try again');
    });

    syncProgress(0);
    syncPlayState();
  }

  function init() {
    renderReindeerGrid();
    bindEvents();
    initFullscreenManager();
    initSnowfall();
    initSongPlayer();
    syncPreviewControlsUI();
    tick(true);
    setInterval(function () { tick(false); }, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
