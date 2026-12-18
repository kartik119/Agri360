const axios = require('axios');
const cheerio = require('cheerio');
const https = require('https');

const ipv4Agent = new https.Agent({ family: 4 });
const GOV_RESOURCE_URL = 'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';

const NAPANTA_DIST_SLUG = {
  bengaluru: 'bangalore',
  'bengaluru rural': 'bangalore-rural',
  kalaburagi: 'gulbarga',
  belagavi: 'belgaum',
  mysuru: 'mysore',
  dharwad: 'dharwad',
  ballari: 'bellary',
  vijayapura: 'bijapur',
  shivamogga: 'shimoga',
  tumakuru: 'tumkur'
};

let isSyncing = false;
let lastSyncTime = null;

function classifyCommodity(crop = '') {
  const c = crop.toLowerCase();
  if (/\b(arhar|tur|toor|red gram|bengal gram|chana|green gram|moong|black gram|urad|urd|masoor|masur|lentil|rajma|peas|pulses|horse gram|cowpea|alasande|avare)\b/.test(c)) {
    return 'Pulses';
  }
  if (/\b(rice|paddy|wheat|maize|jowar|sorghum|bajra|millet|ragi|barley)\b/.test(c)) {
    return 'Cereals & Millets';
  }
  if (/(onion|tomato|potato|cabbage|cauliflower|brinjal|okra|bhindi|ladies finger|carrot|raddish|radish|beans|gourd|cucumbar|cucumber|spinach|vegetable|capsicum|drumstick|beetroot|yam|pumpkin|knool khol|ridgeguard|seemebadanekai|thondekai|thogarikai)/.test(c)) {
    return 'Vegetables';
  }
  if (/(mango|banana|apple|grapes|orange|pomegranate|pomogranate|papaya|watermelon|guava|coconut|pineapple|pine apple|lime|mousambi|karbuja|karbhuja|melon)/.test(c)) {
    return 'Fruits';
  }
  if (/(soyabean|soybean|groundnut|mustard|sunflower|sesame|sesamum|safflower|castor|linseed)/.test(c)) {
    return 'Oilseeds';
  }
  if (/(cotton|sugarcane|jute|coffee|tea|rubber)/.test(c)) {
    return 'Cash Crops';
  }
  if (/(turmeric|chilli|chilly|coriander|cumin|ginger|garlic|pepper|cardamom|jeera)/.test(c)) {
    return 'Spices';
  }
  return 'Other';
}

function makeUniqueKey(rec) {
  return `${rec.crop}|${rec.variety}|${rec.market}|${rec.district}|${rec.state}`
    .toLowerCase()
    .slice(0, 240);
}

function toTitleCase(str = '') {
  return String(str)
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ''))
    .join(' ');
}

function parseRupeeNum(val) {
  const num = parseFloat(String(val || '').replace(/[^0-9.]/g, ''));
  return Number.isNaN(num) ? 0 : num;
}

function normalizeGovRecord(item) {
  const modalQ = parseFloat(item.modal_price || item.Modal_Price || 0);
  const minQ = parseFloat(item.min_price || item.Min_Price || modalQ || 0);
  const maxQ = parseFloat(item.max_price || item.Max_Price || modalQ || 0);
  const modalKg = Math.round((modalQ / 100) * 10) / 10;
  const crop = item.commodity || item.Commodity || 'Commodity';

  const rec = {
    crop,
    category: classifyCommodity(crop),
    variety: item.variety || item.Variety || 'FAQ',
    grade: item.grade || item.Grade || 'FAQ',
    pricePerKg: modalKg,
    pricePerQuintal: Math.round(modalQ),
    minPricePerQuintal: Math.round(minQ),
    maxPricePerQuintal: Math.round(maxQ),
    minPricePerKg: Math.round((minQ / 100) * 10) / 10,
    maxPricePerKg: Math.round((maxQ / 100) * 10) / 10,
    market: item.market || item.Market || 'APMC Mandi',
    district: item.district || item.District || '',
    state: item.state || item.State || 'India',
    arrivalDate: item.arrival_date || item.Arrival_Date || '',
    source: 'Agmarknet (data.gov.in)',
    syncedAt: new Date()
  };
  rec.uniqueKey = makeUniqueKey(rec);
  return rec;
}

function parseNaPantaPriceTable(html, meta) {
  const $ = cheerio.load(html);
  const items = [];
  const subMarketLinks = [];

  $('table').each((_, table) => {
    const headers = $(table)
      .find('tr')
      .first()
      .find('th,td')
      .map((__, el) => $(el).text().trim().toLowerCase())
      .get();

    const isPriceTable =
      headers.some((h) => h.includes('commodity')) && headers.some((h) => h.includes('modal'));
    const isMarketListTable =
      headers.some((h) => h === 'market') && headers.some((h) => h.includes('updated'));

    if (isPriceTable) {
      let currentCrop = '';

      $(table)
        .find('tr')
        .slice(1)
        .each((__, tr) => {
          const cells = $(tr)
            .find('td')
            .map((___, td) => $(td).text().trim().replace(/\s+/g, ' '))
            .get();
          if (cells.length < 4 || cells[0].toLowerCase().includes('commodity')) return;

          let crop = '';
          let variety = 'FAQ';
          let minQ = 0;
          let modalQ = 0;
          let maxQ = 0;

          // Continuation row: Commodity cell was omitted so cells[1] is already Min (₹/qtl)
          if (/^₹/.test(cells[1] || '') && currentCrop) {
            crop = currentCrop;
            variety = cells[0] || 'FAQ';
            minQ = parseRupeeNum(cells[1]);
            modalQ = parseRupeeNum(cells[2]);
            maxQ = parseRupeeNum(cells[3]);
          } else if (cells.length >= 5 && !/^₹/.test(cells[1] || '')) {
            crop = cells[0];
            currentCrop = crop;
            variety = cells[1] || 'FAQ';
            minQ = parseRupeeNum(cells[2]);
            modalQ = parseRupeeNum(cells[3]);
            maxQ = parseRupeeNum(cells[4]);
          }

          if (crop && modalQ > 0) {
            const modalKg = Math.round((modalQ / 100) * 10) / 10;
            const rec = {
              crop,
              category: classifyCommodity(crop),
              variety,
              grade: 'FAQ',
              pricePerKg: modalKg,
              pricePerQuintal: Math.round(modalQ),
              minPricePerQuintal: Math.round(minQ || modalQ),
              maxPricePerQuintal: Math.round(maxQ || modalQ),
              minPricePerKg: Math.round(((minQ || modalQ) / 100) * 10) / 10,
              maxPricePerKg: Math.round(((maxQ || modalQ) / 100) * 10) / 10,
              market: meta.market || `${meta.district} APMC`,
              district: meta.district || '',
              state: meta.state || 'India',
              arrivalDate: new Date().toLocaleDateString('en-GB'),
              source: 'NaPanta Live Mandi',
              syncedAt: new Date()
            };
            rec.uniqueKey = makeUniqueKey(rec);
            items.push(rec);
          }
        });
    } else if (isMarketListTable) {
      $(table)
        .find('tr')
        .slice(1)
        .each((__, tr) => {
          const link = $(tr).find('a').first();
          const href = link.attr('href');
          const mName = link.text().trim();
          const updated = $(tr).find('td').eq(1).text().trim();
          if (href && mName && !/no recent data/i.test(updated)) {
            subMarketLinks.push({ href, mName, updated });
          }
        });
    }
  });

  return { items, subMarketLinks };
}

function inferStateForDistrict(distLower) {
  const ka = [
    'bangalore', 'bengaluru', 'kalaburagi', 'gulbarga', 'belagavi', 'belgaum',
    'mysuru', 'mysore', 'dharwad', 'hubli', 'ballari', 'bellary', 'davangere',
    'vijayapura', 'bijapur', 'shivamogga', 'shimoga', 'tumakuru', 'tumkur',
    'kolar', 'mandya', 'hassan', 'raichur', 'bidar', 'bagalkot', 'udupi', 'gadag'
  ];
  const mh = ['mumbai', 'pune', 'nashik', 'nagpur', 'lasalgaon', 'solapur', 'kolhapur'];
  if (ka.some((k) => distLower.includes(k))) return 'karnataka';
  if (mh.some((k) => distLower.includes(k))) return 'maharashtra';
  return '';
}

async function fetchNaPantaDistrict(stateName, districtName) {
  if (!districtName) return [];
  const distClean = districtName.trim();
  const distLower = distClean.toLowerCase();
  const distSlug = (NAPANTA_DIST_SLUG[distLower] || distLower).replace(/\s+/g, '-');
  const stateGuess = (stateName || inferStateForDistrict(distLower) || 'karnataka')
    .toLowerCase()
    .replace(/\s+/g, '-');

  const url = `https://www.napanta.com/market-price/${stateGuess}/${distSlug}/${distSlug}`;
  try {
    const res = await axios.get(url, {
      httpsAgent: ipv4Agent,
      timeout: 7000,
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const parsed = parseNaPantaPriceTable(res.data, {
      district: toTitleCase(distClean),
      state: toTitleCase(stateGuess.replace(/-/g, ' ')),
      market: `${toTitleCase(distClean)} APMC`
    });
    if (parsed.items.length > 0) return parsed.items;

    if (parsed.subMarketLinks.length > 0) {
      const targetLink = parsed.subMarketLinks[0];
      const fullUrl = targetLink.href.startsWith('http')
        ? targetLink.href
        : `https://www.napanta.com${targetLink.href}`;
      const subRes = await axios.get(fullUrl, {
        httpsAgent: ipv4Agent,
        timeout: 7000,
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      const subParsed = parseNaPantaPriceTable(subRes.data, {
        district: toTitleCase(distClean),
        state: toTitleCase(stateGuess.replace(/-/g, ' ')),
        market: `${targetLink.mName} APMC`
      });
      return subParsed.items;
    }
  } catch (err) {
    console.error(`NaPanta sync warning (${districtName}):`, err.message);
  }
  return [];
}

async function queryDataGov(apiKey, params) {
  const res = await axios.get(GOV_RESOURCE_URL, {
    httpsAgent: ipv4Agent,
    timeout: 9000,
    params: {
      'api-key': apiKey,
      format: 'json',
      limit: 100,
      ...params
    }
  });
  return res.data?.records || [];
}

async function upsertMandiRecords(MandiPrice, records) {
  if (!records || records.length === 0) return 0;
  let saved = 0;
  for (const rec of records) {
    if (!rec.crop || !(rec.pricePerQuintal > 0)) continue;
    try {
      await MandiPrice.upsert(rec);
      saved++;
    } catch {
      // ignore individual constraint conflicts
    }
  }
  return saved;
}

async function syncDailyMandiPrices(MandiPrice) {
  if (isSyncing) return { skipped: true };
  isSyncing = true;
  const apiKey =
    process.env.DATA_GOV_API_KEY ||
    '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b';

  console.log('📊 Starting background Mandi Price daily sync...');
  let totalUpserted = 0;

  try {
    // 1) Sync major NaPanta districts quickly (no rate limit, rich multi-crop tables!)
    const napantaTargets = [
      ['karnataka', 'Bengaluru'],
      ['karnataka', 'Kalaburagi'],
      ['karnataka', 'Raichur'],
      ['karnataka', 'Belagavi'],
      ['karnataka', 'Mysuru'],
      ['karnataka', 'Davangere'],
      ['maharashtra', 'Pune'],
      ['maharashtra', 'Nashik']
    ];

    for (const [st, dist] of napantaTargets) {
      const rows = await fetchNaPantaDistrict(st, dist);
      totalUpserted += await upsertMandiRecords(MandiPrice, rows);
      await new Promise((r) => setTimeout(r, 250));
    }

    // 2) Gently pull key commodities & pages from official data.gov.in (700ms gap prevents 429)
    const govQueries = [
      { offset: 0 },
      { offset: 10 },
      { 'filters[commodity]': 'Arhar Dal(Tur Dal)', offset: 0 },
      { 'filters[commodity]': 'Arhar (Tur/Red Gram)(Whole)', offset: 0 },
      { 'filters[commodity]': 'Onion', offset: 0 },
      { 'filters[commodity]': 'Tomato', offset: 0 },
      { 'filters[commodity]': 'Potato', offset: 0 },
      { 'filters[commodity]': 'Rice', offset: 0 },
      { 'filters[commodity]': 'Wheat', offset: 0 },
      { 'filters[commodity]': 'Maize', offset: 0 },
      { 'filters[commodity]': 'Cotton', offset: 0 },
      { 'filters[commodity]': 'Soyabean', offset: 0 },
      { 'filters[commodity]': 'Groundnut', offset: 0 },
      { 'filters[commodity]': 'Bengal Gram(Gram)(Whole)', offset: 0 },
      { 'filters[district]': 'Kalaburagi', offset: 0 },
      { 'filters[district]': 'Raichur', offset: 0 },
      { 'filters[district]': 'Bengaluru', offset: 0 }
    ];

    for (const params of govQueries) {
      try {
        const raw = await queryDataGov(apiKey, params);
        const normalized = raw
          .filter((r) => parseFloat(r.modal_price || 0) > 0)
          .map(normalizeGovRecord);
        totalUpserted += await upsertMandiRecords(MandiPrice, normalized);
      } catch (err) {
        if (err.response?.status === 429) {
          console.warn('⚠️ data.gov.in rate limit hit during sync; pausing briefly...');
          await new Promise((r) => setTimeout(r, 2500));
        }
      }
      await new Promise((r) => setTimeout(r, 700));
    }

    lastSyncTime = new Date();
    console.log(`✅ Mandi Price daily sync finished (${totalUpserted} entries updated)`);
    return { skipped: false, totalUpserted, lastSyncTime };
  } finally {
    isSyncing = false;
  }
}

function startDailySyncScheduler(MandiPrice) {
  // Run initial check 1s after boot if DB is empty or older than 6 hours
  setTimeout(async () => {
    try {
      const count = await MandiPrice.count();
      const latest = await MandiPrice.findOne({ order: [['syncedAt', 'DESC']] });
      const ageMs = latest?.syncedAt ? Date.now() - new Date(latest.syncedAt).getTime() : Infinity;
      if (count < 25 || ageMs > 6 * 60 * 60 * 1000) {
        await syncDailyMandiPrices(MandiPrice);
      } else {
        lastSyncTime = latest.syncedAt;
        console.log(`📊 Loaded ${count} cached daily mandi prices (last synced ${new Date(lastSyncTime).toLocaleTimeString()})`);
      }
    } catch (err) {
      console.error('Initial mandi sync check error:', err.message);
    }
  }, 1000);

  // Re-sync every 6 hours automatically
  setInterval(() => {
    syncDailyMandiPrices(MandiPrice).catch((e) => console.error('Scheduled mandi sync err:', e.message));
  }, 6 * 60 * 60 * 1000);
}

function getSyncStatus() {
  return { isSyncing, lastSyncTime };
}

module.exports = {
  classifyCommodity,
  normalizeGovRecord,
  fetchNaPantaDistrict,
  queryDataGov,
  upsertMandiRecords,
  syncDailyMandiPrices,
  startDailySyncScheduler,
  getSyncStatus
};
