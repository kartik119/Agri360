const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const db = require('../models');
const { getSectionConfig } = require('../utils/siteConfigDefaults');
const {
  classifyCommodity,
  normalizeGovRecord,
  fetchNaPantaDistrict,
  queryDataGov,
  upsertMandiRecords,
  syncDailyMandiPrices,
  getSyncStatus
} = require('../utils/mandiSync');

const COMMODITY_SYNONYMS = {
  toordal: ['Red gram split/Arhar dal/Tur dal', 'Red gram/Arhar/Tur(whole)', 'Arhar Dal(Tur Dal)', 'Arhar (Tur/Red Gram)(Whole)'],
  'toor dal': ['Red gram split/Arhar dal/Tur dal', 'Red gram/Arhar/Tur(whole)', 'Arhar Dal(Tur Dal)', 'Arhar (Tur/Red Gram)(Whole)'],
  'tur dal': ['Red gram split/Arhar dal/Tur dal', 'Red gram/Arhar/Tur(whole)', 'Arhar Dal(Tur Dal)', 'Arhar (Tur/Red Gram)(Whole)'],
  tur: ['Red gram/Arhar/Tur(whole)', 'Red gram split/Arhar dal/Tur dal', 'Arhar (Tur/Red Gram)(Whole)', 'Arhar Dal(Tur Dal)'],
  toor: ['Red gram/Arhar/Tur(whole)', 'Red gram split/Arhar dal/Tur dal', 'Arhar (Tur/Red Gram)(Whole)', 'Arhar Dal(Tur Dal)'],
  arhar: ['Red gram/Arhar/Tur(whole)', 'Red gram split/Arhar dal/Tur dal', 'Arhar (Tur/Red Gram)(Whole)', 'Arhar Dal(Tur Dal)'],
  'red gram': ['Red gram/Arhar/Tur(whole)', 'Red gram split/Arhar dal/Tur dal', 'Arhar (Tur/Red Gram)(Whole)'],
  rice: ['Rice', 'Paddy(Common)', 'Paddy(Dhan)(Common)', 'Paddy(Basmati)'],
  paddy: ['Paddy(Common)', 'Paddy(Dhan)(Common)', 'Rice'],
  wheat: ['Wheat'],
  maize: ['Maize'],
  corn: ['Maize'],
  cotton: ['Cotton'],
  soybean: ['Soyabean', 'Soybean'],
  soyabean: ['Soyabean'],
  onion: ['Onion'],
  tomato: ['Tomato'],
  potato: ['Potato'],
  chana: ['Bengal Gram(Gram)(Whole)', 'Bengal Gram Dal (Chana Dal)'],
  chickpea: ['Bengal Gram(Gram)(Whole)', 'Bengal Gram Dal (Chana Dal)'],
  moong: ['Green Gram(Moong)(Whole)', 'Green Gram Dal (Moong Dal)'],
  'green gram': ['Green Gram(Moong)(Whole)', 'Green Gram Dal (Moong Dal)'],
  urad: ['Black Gram(Urd Beans)(Whole)', 'Black Gram Dal (Urd Dal)'],
  'black gram': ['Black Gram(Urd Beans)(Whole)', 'Black Gram Dal (Urd Dal)'],
  groundnut: ['Groundnut'],
  peanut: ['Groundnut'],
  mustard: ['Mustard'],
  jowar: ['Jowar(Sorghum)'],
  sorghum: ['Jowar(Sorghum)'],
  bajra: ['Bajra(Pearl Millet/Cumbu)'],
  ragi: ['Ragi (Finger Millet)'],
  sugarcane: ['Sugarcane'],
  garlic: ['Garlic'],
  ginger: ['Ginger(Dry)', 'Ginger(Green)'],
  turmeric: ['Turmeric'],
  chilli: ['Dry Chillies', 'Green Chilli']
};

const DISTRICT_ALIASES = {
  bangalore: 'Bengaluru',
  banglore: 'Bengaluru',
  bengalore: 'Bengaluru',
  'bangalore urban': 'Bengaluru',
  'bangalore rural': 'Bengaluru Rural',
  gulbarga: 'Kalaburagi',
  gulburga: 'Kalaburagi',
  kalburgi: 'Kalaburagi',
  kalbaurgi: 'Kalaburagi',
  kalaburgi: 'Kalaburagi',
  kalaburagi: 'Kalaburagi',
  belgaum: 'Belagavi',
  belgavi: 'Belagavi',
  mysore: 'Mysuru',
  mangalore: 'Dakshina Kannada',
  hubli: 'Dharwad',
  hubballi: 'Dharwad',
  bellary: 'Ballari',
  bijapur: 'Vijayapura',
  shimoga: 'Shivamogga',
  tumkur: 'Tumakuru',
  chickmagalur: 'Chikkamagaluru',
  raichoor: 'Raichur',
  devanagere: 'Davangere',
  yadgiri: 'Yadgir',
  poona: 'Pune',
  baroda: 'Vadodara',
  bombay: 'Mumbai'
};

const KNOWN_DISTRICTS = [
  'Kalaburagi', 'Raichur', 'Bengaluru', 'Bengaluru Rural', 'Belagavi', 'Bagalkot',
  'Ballari', 'Bidar', 'Vijayapura', 'Chamarajanagar', 'Chikkaballapur', 'Chikkamagaluru',
  'Chitradurga', 'Dakshina Kannada', 'Davangere', 'Dharwad', 'Gadag', 'Hassan',
  'Haveri', 'Kodagu', 'Kolar', 'Koppal', 'Mandya', 'Mysuru', 'Ramanagara',
  'Shivamogga', 'Tumakuru', 'Udupi', 'Uttara Kannada', 'Yadgir',
  'Mumbai', 'Pune', 'Nashik', 'Nagpur', 'Solapur', 'Kolhapur', 'Latur', 'Yavatmal', 'Amravati',
  'Hyderabad', 'Warangal', 'Jogulamba Gadwal', 'Guntur', 'Kurnool', 'Prakasam',
  'Indore', 'Ujjain', 'Bhopal', 'Jaipur', 'Ludhiana', 'Amritsar', 'Agra', 'Kanpur', 'Kamrup'
];

function toTitleCase(str = '') {
  return String(str)
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ''))
    .join(' ');
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function resolveDistrictName(raw = '') {
  const clean = String(raw).trim();
  if (!clean) return '';
  const lower = clean.toLowerCase();
  if (DISTRICT_ALIASES[lower]) return DISTRICT_ALIASES[lower];

  let best = '';
  let bestDist = Infinity;
  for (const candidate of KNOWN_DISTRICTS) {
    const cLower = candidate.toLowerCase();
    if (cLower === lower) return candidate;
    const d = levenshtein(lower, cLower);
    const maxAllowed = lower.length >= 7 ? 3 : 2;
    if (d <= maxAllowed && d < bestDist) {
      bestDist = d;
      best = candidate;
    }
  }
  return best || toTitleCase(clean);
}

function matchesCommodityQuery(cropName, query) {
  const q = String(query || '').toLowerCase().trim();
  if (!q) return true;
  const nameLower = String(cropName || '').toLowerCase();
  if (nameLower.includes(q)) return true;

  const synList = COMMODITY_SYNONYMS[q];
  if (synList) {
    const hit = synList.some((syn) => {
      const sLower = syn.toLowerCase();
      return nameLower === sLower || nameLower.includes(sLower) || sLower.includes(nameLower);
    });
    if (hit) return true;
  }

  if (/toor|tur|arhar/.test(q) && /arhar|tur|red gram/.test(nameLower)) return true;
  if (/paddy|rice/.test(q) && /paddy|rice/.test(nameLower)) return true;
  if (/moong/.test(q) && /moong|green gram/.test(nameLower)) return true;
  if (/urad/.test(q) && /urad|urd|black gram/.test(nameLower)) return true;
  if (/chana/.test(q) && /chana|bengal gram/.test(nameLower)) return true;
  return false;
}

function normalizeCustomItem(item) {
  const isQuintal = String(item.unit || '').toLowerCase().includes('quintal');
  const rawPrice = parseFloat(item.price || 0);
  const pricePerKg = isQuintal ? Math.round((rawPrice / 100) * 10) / 10 : rawPrice;
  const pricePerQuintal = isQuintal ? Math.round(rawPrice) : Math.round(rawPrice * 100);

  return {
    crop: item.crop,
    category: classifyCommodity(item.crop),
    variety: item.variety || 'Standard',
    grade: 'Admin Listed',
    price: pricePerKg,
    pricePerKg,
    pricePerQuintal,
    minPricePerQuintal: pricePerQuintal,
    maxPricePerQuintal: pricePerQuintal,
    minPricePerKg: pricePerKg,
    maxPricePerKg: pricePerKg,
    unit: item.unit || 'kg',
    market: item.market || 'Local Mandi',
    district: item.district || item.market || '',
    state: item.state || 'India',
    arrivalDate: 'Configured',
    source: 'Admin Rate'
  };
}

function formatDbRow(row) {
  return {
    crop: row.crop,
    category: row.category || classifyCommodity(row.crop),
    variety: row.variety,
    grade: row.grade,
    price: row.pricePerKg,
    pricePerKg: row.pricePerKg,
    pricePerQuintal: row.pricePerQuintal,
    minPricePerQuintal: row.minPricePerQuintal,
    maxPricePerQuintal: row.maxPricePerQuintal,
    minPricePerKg: row.minPricePerKg,
    maxPricePerKg: row.maxPricePerKg,
    unit: 'kg',
    market: row.market,
    district: row.district,
    state: row.state,
    arrivalDate: row.arrivalDate,
    source: row.source,
    syncedAt: row.syncedAt
  };
}

function dedupeRecords(records) {
  const map = new Map();
  records.forEach((rec) => {
    const key = `${rec.crop}|${rec.variety}|${rec.market}|${rec.district}|${rec.state}`.toLowerCase();
    if (!map.has(key)) {
      map.set(key, rec);
    }
  });
  return Array.from(map.values());
}

// GET /api/market/status - Sync status & count
router.get('/status', async (req, res) => {
  try {
    const count = await db.MandiPrice.count();
    const latest = await db.MandiPrice.findOne({ order: [['syncedAt', 'DESC']] });
    const status = getSyncStatus();
    res.json({
      count,
      isSyncing: status.isSyncing,
      lastSyncTime: latest?.syncedAt || status.lastSyncTime
    });
  } catch (err) {
    res.status(500).json({ msg: 'Failed to get market sync status' });
  }
});

// POST /api/market/sync - Trigger live daily refresh
router.post('/sync', async (req, res) => {
  try {
    const result = await syncDailyMandiPrices(db.MandiPrice);
    const count = await db.MandiPrice.count();
    res.json({ success: true, count, ...result });
  } catch (err) {
    res.status(500).json({ msg: 'Sync failed: ' + err.message });
  }
});

// GET /api/market - Fast SQLite read + on-demand live backfill when filtering an uncached district/crop
router.get('/', async (req, res) => {
  const { commodity = '', district = '', state = '', category = '' } = req.query;
  const apiKey =
    process.env.DATA_GOV_API_KEY ||
    '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b';

  let marketConfig = { mode: 'merge', items: [] };
  try {
    marketConfig = await getSectionConfig(db.SiteConfig, 'marketConfig');
  } catch (err) {
    console.error('Error loading marketConfig:', err.message);
  }

  const customItems = (Array.isArray(marketConfig?.items) ? marketConfig.items : []).map(
    normalizeCustomItem
  );

  const cleanState = state ? toTitleCase(state) : '';
  const cleanDistrictRaw = String(district || '').trim();
  const cleanDistrict = cleanDistrictRaw ? resolveDistrictName(cleanDistrictRaw) : '';
  const cleanCommodity = String(commodity || '').trim();
  const cleanCategory = String(category || '').trim();

  const filterList = (list) =>
    list.filter((item) => {
      if (cleanCommodity && !matchesCommodityQuery(item.crop, cleanCommodity)) return false;
      if (cleanCategory && cleanCategory !== 'All' && item.category !== cleanCategory) return false;
      if (cleanDistrict) {
        const dLower = (item.district || '').toLowerCase();
        const mLower = (item.market || '').toLowerCase();
        const qDist = cleanDistrict.toLowerCase();
        const qRaw = cleanDistrictRaw.toLowerCase();
        const afzMatch = qDist === 'kalaburagi' && mLower.includes('afzalpur');
        if (!dLower.includes(qDist) && !dLower.includes(qRaw) && !mLower.includes(qDist) && !mLower.includes(qRaw) && !afzMatch) {
          return false;
        }
      }
      if (cleanState && !(item.state || '').toLowerCase().includes(cleanState.toLowerCase())) {
        return false;
      }
      return true;
    });

  if (marketConfig?.mode === 'custom_only') {
    return res.json(filterList(customItems));
  }

  try {
    // 1) Read from local synced SQLite MandiPrices immediately (<20ms)
    const whereClause = {};
    if (cleanState) {
      whereClause.state = { [Op.like]: `%${cleanState}%` };
    }
    const dbRows = await db.MandiPrice.findAll({
      where: whereClause,
      order: [['syncedAt', 'DESC']],
      limit: 500
    });

    let results = filterList(dbRows.map(formatDbRow));

    // 2) If user specifically searched a commodity or district and DB has < 2 results, do a quick live fetch & cache into SQLite
    if ((cleanCommodity || cleanDistrict) && results.length < 2) {
      const liveTasks = [];
      if (cleanDistrict) {
        liveTasks.push(
          fetchNaPantaDistrict(cleanState, cleanDistrict).catch(() => [])
        );
      }

      const baseFilter = {};
      if (cleanState) baseFilter['filters[state]'] = cleanState;
      if (cleanDistrict) baseFilter['filters[district]'] = cleanDistrict;
      if (cleanCommodity) {
        const synKey = cleanCommodity.toLowerCase();
        const officialName =
          (COMMODITY_SYNONYMS[synKey] && COMMODITY_SYNONYMS[synKey][0]) ||
          toTitleCase(cleanCommodity);
        liveTasks.push(
          queryDataGov(apiKey, { ...baseFilter, 'filters[commodity]': officialName, offset: 0 })
            .then((raw) => raw.filter((r) => parseFloat(r.modal_price || 0) > 0).map(normalizeGovRecord))
            .catch(() => [])
        );
      } else if (cleanDistrict) {
        liveTasks.push(
          queryDataGov(apiKey, { ...baseFilter, offset: 0 })
            .then((raw) => raw.filter((r) => parseFloat(r.modal_price || 0) > 0).map(normalizeGovRecord))
            .catch(() => [])
        );
      }

      const fetchedGroups = await Promise.all(liveTasks);
      const freshRows = fetchedGroups.flat();
      if (freshRows.length > 0) {
        await upsertMandiRecords(db.MandiPrice, freshRows);
        results = dedupeRecords([...results, ...filterList(freshRows)]);
      }
    }

    const matchingCustom = filterList(customItems);
    const finalList = dedupeRecords([...results, ...matchingCustom]);
    return res.json(finalList);
  } catch (err) {
    console.error('❌ Error reading market prices:', err.message);
    return res.json(filterList(customItems));
  }
});

module.exports = router;
