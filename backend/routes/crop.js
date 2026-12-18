const express = require('express');
const router = express.Router();
const axios = require('axios');
const https = require('https');
const db = require('../models');
const { getSectionConfig } = require('../utils/siteConfigDefaults');

const ipv4Agent = new https.Agent({ family: 4 });
const GOV_RESOURCE_URL = 'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';

const DISTRICT_ALIASES = {
  gulbarga: 'Kalaburagi',
  kalaburagi: 'Kalaburagi',
  bangalore: 'Bengaluru',
  'bangalore urban': 'Bengaluru Urban',
  'bangalore rural': 'Bengaluru Rural',
  belgaum: 'Belagavi',
  mysore: 'Mysuru',
  bellary: 'Ballari',
  bijapur: 'Vijayapura',
  hubli: 'Dharwad',
  shimoga: 'Shivamogga',
  tumkur: 'Tumakuru',
  poona: 'Pune'
};

// Regional Agro-Climatic Crop Belts based on real Indian cultivation patterns
const REGIONAL_BELTS = [
  {
    districts: ['kalaburagi', 'gulbarga', 'yadgir', 'bidar'],
    zone: 'North-Eastern Dry Zone (Pulse Bowl of Karnataka)',
    dominant: 'Red Gram (Tur Dal), Bengal Gram (Chana) & Jowar',
    crops: {
      kharif: ['Red Gram (Tur Dal)', 'Green Gram', 'Black Gram (Urad)', 'Soybean', 'Cotton', 'Bajra'],
      rabi: ['Bengal Gram (Chana)', 'Jowar (Sorghum)', 'Safflower', 'Sunflower', 'Wheat'],
      zaid: ['Green Gram', 'Groundnut', 'Watermelon', 'Vegetables']
    }
  },
  {
    districts: ['raichur', 'koppal', 'ballari', 'bellary', 'vijayanagara'],
    zone: 'Tungabhadra Irrigated & Dryland Belt',
    dominant: 'Paddy (Rice), Cotton, Red Gram (Tur Dal) & Chilli',
    crops: {
      kharif: ['Paddy (Rice)', 'Cotton', 'Red Gram (Tur Dal)', 'Bajra', 'Groundnut', 'Sunflower'],
      rabi: ['Paddy (Rice)', 'Jowar (Sorghum)', 'Bengal Gram (Chana)', 'Dry Chilli', 'Sunflower'],
      zaid: ['Green Gram', 'Groundnut', 'Watermelon', 'Vegetables']
    }
  },
  {
    districts: ['bengaluru', 'bengaluru urban', 'bengaluru rural', 'kolar', 'chikkaballapur', 'ramanagara'],
    zone: 'Eastern Dry Zone (Ragi & Horticulture Belt)',
    dominant: 'Ragi, Tomato, Potato, Onion & Groundnut',
    crops: {
      kharif: ['Ragi (Finger Millet)', 'Maize', 'Groundnut', 'Tomato', 'Vegetables'],
      rabi: ['Tomato', 'Potato', 'Onion', 'Peas', 'Ragi (Finger Millet)'],
      zaid: ['Watermelon', 'Cucumber', 'Tomato', 'Vegetables']
    }
  },
  {
    districts: ['belagavi', 'belgaum', 'bagalkot', 'vijayapura', 'bijapur', 'dharwad', 'gadag', 'haveri'],
    zone: 'Northern Transition & Dry Zone',
    dominant: 'Soybean, Sugarcane, Maize, Cotton & Bengal Gram',
    crops: {
      kharif: ['Soybean', 'Maize', 'Cotton', 'Groundnut', 'Green Gram'],
      rabi: ['Bengal Gram (Chana)', 'Jowar (Sorghum)', 'Wheat', 'Onion', 'Sunflower'],
      zaid: ['Green Gram', 'Groundnut', 'Watermelon']
    }
  },
  {
    districts: ['mandya', 'mysuru', 'mysore', 'hassan', 'tumakuru', 'shivamogga', 'davangere'],
    zone: 'Cauvery & Central Transition Zone',
    dominant: 'Paddy (Rice), Sugarcane, Ragi & Maize',
    crops: {
      kharif: ['Paddy (Rice)', 'Sugarcane', 'Ragi (Finger Millet)', 'Maize', 'Groundnut'],
      rabi: ['Ragi (Finger Millet)', 'Potato', 'Peas', 'Vegetables'],
      zaid: ['Green Gram', 'Cucumber', 'Watermelon']
    }
  },
  {
    districts: ['nashik', 'pune', 'nagpur', 'yavatmal', 'latur', 'solapur', 'kolhapur', 'amravati'],
    zone: 'Maharashtra Deccan & Vidarbha Belt',
    dominant: 'Cotton, Soybean, Red Gram (Tur Dal) & Onion',
    crops: {
      kharif: ['Cotton', 'Soybean', 'Red Gram (Tur Dal)', 'Maize', 'Onion'],
      rabi: ['Onion', 'Bengal Gram (Chana)', 'Wheat', 'Jowar (Sorghum)'],
      zaid: ['Groundnut', 'Watermelon', 'Vegetables']
    }
  }
];

const CROP_PROFILES = {
  'red gram (tur dal)': {
    name: 'Red Gram (Tur Dal)',
    category: 'Pulse / Main Regional Staple',
    group: 'legume',
    waterNeed: 'Low',
    duration: '150–175 days',
    profitTier: 'High',
    yieldEstimate: '6–9 quintals/acre',
    fertilizerTip: 'Apply basal DAP + sulfur + Rhizobium seed treatment; try wilt-resistant TS-3R or GRG-811.',
    intercropTip: 'Intercrop Tur + Green Gram (1:2) or Tur + Soybean (1:4) for mid-season cash flow.'
  },
  'bengal gram (chana)': {
    name: 'Bengal Gram (Chana)',
    category: 'Rabi Pulse (Nitrogen Fixer)',
    group: 'legume',
    waterNeed: 'Low',
    duration: '95–115 days',
    profitTier: 'High',
    yieldEstimate: '7–10 quintals/acre',
    fertilizerTip: 'Seed treatment with Trichoderma + Rhizobium; light pre-flowering irrigation boosts pod fill.',
    intercropTip: 'Pairs well with Safflower or Linseed in dryland black soils.'
  },
  'paddy (rice)': {
    name: 'Paddy (Rice)',
    category: 'Irrigated Cereal Staple',
    group: 'cereal',
    waterNeed: 'High',
    duration: '115–135 days',
    profitTier: 'High',
    yieldEstimate: '24–32 quintals/acre',
    fertilizerTip: 'Split Urea doses + Zinc Sulfate (10 kg/acre); maintain alternate wetting & drying to cut water use.',
    intercropTip: 'Grow 60-day Green Gram or Dhaincha green manure between Kharif & Rabi paddy.'
  },
  rice: {
    name: 'Paddy (Rice)',
    category: 'Irrigated Cereal Staple',
    group: 'cereal',
    waterNeed: 'High',
    duration: '115–135 days',
    profitTier: 'High',
    yieldEstimate: '24–32 quintals/acre',
    fertilizerTip: 'Split Urea doses + Zinc Sulfate (10 kg/acre); maintain alternate wetting & drying.',
    intercropTip: 'Follow with Green Gram or Black Gram to restore soil nitrogen.'
  },
  'jowar (sorghum)': {
    name: 'Jowar (Sorghum)',
    category: 'Drought-Resilient Cereal',
    group: 'cereal',
    waterNeed: 'Low',
    duration: '105–120 days',
    profitTier: 'Medium',
    yieldEstimate: '10–14 quintals/acre',
    fertilizerTip: 'Deep black-soil moisture + moderate NPK; Maldandi (M 35-1) excels in Rabi drylands.',
    intercropTip: 'Intercrop Jowar + Bengal Gram (2:1) in Rabi black soil.'
  },
  'green gram': {
    name: 'Green Gram',
    category: 'Short-Duration Pulse',
    group: 'legume',
    waterNeed: 'Low',
    duration: '60–70 days',
    profitTier: 'High',
    yieldEstimate: '4–6 quintals/acre',
    fertilizerTip: 'Minimal nitrogen needed; apply phosphorus + Rhizobium culture at sowing.',
    intercropTip: 'Ideal intercrop with Red Gram (Tur) or Cotton, or as a quick summer catch crop.'
  },
  'black gram (urad)': {
    name: 'Black Gram (Urad)',
    category: 'Pulse (Nitrogen Fixer)',
    group: 'legume',
    waterNeed: 'Low',
    duration: '70–85 days',
    profitTier: 'High',
    yieldEstimate: '4–6 quintals/acre',
    fertilizerTip: 'Treat seed with Rhizobium + Trichoderma; spray 2% DAP at pod initiation.',
    intercropTip: 'Rotates well before Rabi Jowar or Chana.'
  },
  soybean: {
    name: 'Soybean',
    category: 'Oilseed / Pulse',
    group: 'legume',
    waterNeed: 'Medium',
    duration: '90–105 days',
    profitTier: 'High',
    yieldEstimate: '8–12 quintals/acre',
    fertilizerTip: 'Add Sulfur + Rhizobium + PSB; avoid waterlogging in heavy black soils.',
    intercropTip: 'Great intercrop with Red Gram (4:2 rows) in Kalaburagi/Bidar/Belagavi.'
  },
  cotton: {
    name: 'Cotton',
    category: 'Major Cash Crop',
    group: 'cash',
    waterNeed: 'Medium',
    duration: '150–180 days',
    profitTier: 'High',
    yieldEstimate: '10–15 quintals/acre',
    fertilizerTip: 'Balanced NPK + Magnesium/Boron foliar spray at square/boll stage; install pheromone traps.',
    intercropTip: 'Intercrop Cotton + Green Gram or Soybean (1:1 or 1:2) to stabilize farm income.'
  },
  sunflower: {
    name: 'Sunflower',
    category: 'Oilseed',
    group: 'oilseed',
    waterNeed: 'Low',
    duration: '85–100 days',
    profitTier: 'High',
    yieldEstimate: '6–9 quintals/acre',
    fertilizerTip: 'Apply Boron (0.2% spray) at ray-floret stage for higher seed filling.',
    intercropTip: 'Works nicely with Groundnut or Red Gram.'
  },
  safflower: {
    name: 'Safflower',
    category: 'Dryland Rabi Oilseed',
    group: 'oilseed',
    waterNeed: 'Low',
    duration: '115–130 days',
    profitTier: 'Medium',
    yieldEstimate: '5–7 quintals/acre',
    fertilizerTip: 'Deep taproot pulls residual black-soil moisture; low fertilizer cost.',
    intercropTip: 'Traditional border/strip partner with Bengal Gram (Chana).'
  },
  groundnut: {
    name: 'Groundnut',
    category: 'Oilseed / Legume',
    group: 'legume',
    waterNeed: 'Low',
    duration: '100–120 days',
    profitTier: 'High',
    yieldEstimate: '9–13 quintals/acre',
    fertilizerTip: 'Apply Gypsum (200 kg/acre) at pegging stage for well-filled pods.',
    intercropTip: 'Intercrop Groundnut + Red Gram (6:1) in red soils.'
  },
  bajra: {
    name: 'Bajra',
    category: 'Dryland Millet',
    group: 'cereal',
    waterNeed: 'Low',
    duration: '75–90 days',
    profitTier: 'Medium',
    yieldEstimate: '9–13 quintals/acre',
    fertilizerTip: 'Thrives with compost + Azospirillum in low-rainfall belts.',
    intercropTip: 'Intercrop Bajra + Red Gram or Green Gram.'
  },
  'dry chilli': {
    name: 'Dry Chilli',
    category: 'High-Value Spice Crop',
    group: 'solanaceae',
    waterNeed: 'Medium',
    duration: '140–170 days',
    profitTier: 'High',
    yieldEstimate: '12–18 quintals/acre',
    fertilizerTip: 'Drip fertigation + neem/sticky traps for thrips & mites; avoid repeating after tomato/chilli.',
    intercropTip: 'Grow Maize/Sorghum border rows as windbreak and barrier crop.'
  },
  'ragi (finger millet)': {
    name: 'Ragi (Finger Millet)',
    category: 'Nutri-Cereal',
    group: 'cereal',
    waterNeed: 'Low',
    duration: '95–115 days',
    profitTier: 'Medium',
    yieldEstimate: '10–14 quintals/acre',
    fertilizerTip: 'FYM + moderate NPK; resilient to mid-season dry spells.',
    intercropTip: 'Traditional Akkadi (Ragi + Field Bean / Red Gram / Mustard) boosts total yield.'
  },
  wheat: {
    name: 'Wheat',
    category: 'Rabi Cereal',
    group: 'cereal',
    waterNeed: 'Medium',
    duration: '115–130 days',
    profitTier: 'Medium',
    yieldEstimate: '16–22 quintals/acre',
    fertilizerTip: 'Basal DAP + top-dress Urea at 21 days.',
    intercropTip: 'Rotate with Soybean or Green Gram in Kharif.'
  },
  maize: {
    name: 'Maize',
    category: 'Cereal / Feed',
    group: 'cereal',
    waterNeed: 'Medium',
    duration: '90–110 days',
    profitTier: 'Medium',
    yieldEstimate: '20–26 quintals/acre',
    fertilizerTip: 'Compost + split nitrogen + early fall-armyworm scouting.',
    intercropTip: 'Intercrop Maize + Soybean or Cowpea.'
  },
  sugarcane: {
    name: 'Sugarcane',
    category: 'Annual Cash Crop',
    group: 'cash',
    waterNeed: 'High',
    duration: '300–360 days',
    profitTier: 'High',
    yieldEstimate: '35–48 tonnes/acre',
    fertilizerTip: 'Drip fertigation + trash mulching cuts water by 35%.',
    intercropTip: 'Intercrop Onion, Potato, or Green Gram in wide-row paired planting.'
  },
  tomato: {
    name: 'Tomato',
    category: 'Commercial Vegetable',
    group: 'solanaceae',
    waterNeed: 'Medium',
    duration: '75–95 days',
    profitTier: 'High',
    yieldEstimate: '100–140 quintals/acre',
    fertilizerTip: 'Drip + calcium nitrate + mulching.',
    intercropTip: 'Plant Marigold border rows to reduce fruit borer & nematodes.'
  },
  potato: {
    name: 'Potato',
    category: 'Tuber Crop',
    group: 'tuber',
    waterNeed: 'Medium',
    duration: '85–105 days',
    profitTier: 'High',
    yieldEstimate: '80–110 quintals/acre',
    fertilizerTip: 'Potash + well-rotted FYM + earthing up at 30 days.',
    intercropTip: 'Avoid planting right after Tomato or Chilli.'
  },
  onion: {
    name: 'Onion',
    category: 'Commercial Vegetable',
    group: 'bulb',
    waterNeed: 'Medium',
    duration: '100–120 days',
    profitTier: 'High',
    yieldEstimate: '75–100 quintals/acre',
    fertilizerTip: 'Sulfur + potash improves bulb size and storage life.',
    intercropTip: 'Good rotation crop after Soybean or Maize.'
  },
  watermelon: {
    name: 'Watermelon',
    category: 'Summer Fruit',
    group: 'cucurbit',
    waterNeed: 'Low',
    duration: '75–90 days',
    profitTier: 'High',
    yieldEstimate: '110–150 quintals/acre',
    fertilizerTip: 'Plastic mulching + drip irrigation.',
    intercropTip: 'Ideal Zaid cash crop before Kharif sowing.'
  },
  cucumber: {
    name: 'Cucumber',
    category: 'Quick Vine Crop',
    group: 'cucurbit',
    waterNeed: 'Medium',
    duration: '50–65 days',
    profitTier: 'High',
    yieldEstimate: '60–85 quintals/acre',
    fertilizerTip: 'Trellis support + neem spray.',
    intercropTip: 'Fast turnaround between main seasons.'
  },
  vegetables: {
    name: 'Vegetables',
    category: 'Horticulture',
    group: 'horticulture',
    waterNeed: 'Medium',
    duration: '55–85 days',
    profitTier: 'High',
    yieldEstimate: '60–90 quintals/acre',
    fertilizerTip: 'Raised beds + vermicompost + drip.',
    intercropTip: 'Mix leafy greens with slower vegetables.'
  },
  peas: {
    name: 'Peas',
    category: 'Rabi Legume',
    group: 'legume',
    waterNeed: 'Low',
    duration: '65–85 days',
    profitTier: 'High',
    yieldEstimate: '35–45 quintals/acre',
    fertilizerTip: 'Phosphorus basal dose + Rhizobium.',
    intercropTip: 'Fixes nitrogen for summer crops.'
  }
};

// Lightweight cache for village resolution & district mandi arrivals
const districtMandiCache = new Map();

function normalizeDistrict(raw = '') {
  const clean = String(raw).trim();
  return DISTRICT_ALIASES[clean.toLowerCase()] || clean;
}

function normalizeSeason(season) {
  const s = String(season || '').toLowerCase().trim();
  if (s === 'monsoon') return 'kharif';
  if (s === 'winter') return 'rabi';
  if (s === 'summer') return 'zaid';
  return s;
}

async function resolveLocation(village, district, state) {
  let resolvedVillage = String(village || '').trim();
  let resolvedDistrict = normalizeDistrict(district);
  let resolvedState = String(state || '').trim();

  if (resolvedVillage) {
    try {
      const q = [resolvedVillage, resolvedDistrict, resolvedState, 'India']
        .filter(Boolean)
        .join(', ');
      const res = await axios.get('https://nominatim.openstreetmap.org/search', {
        httpsAgent: ipv4Agent,
        timeout: 5500,
        headers: { 'User-Agent': 'Agri360-App/1.0' },
        params: { q, format: 'jsonv2', addressdetails: 1, limit: 1 }
      });
      const hit = res.data?.[0];
      if (hit?.address) {
        const a = hit.address;
        resolvedVillage =
          hit.name ||
          a.village ||
          a.hamlet ||
          a.town ||
          a.suburb ||
          resolvedVillage;
        if (!resolvedDistrict) {
          resolvedDistrict = normalizeDistrict(
            a.state_district || a.city || a.county?.replace(/\s*taluku?/i, '') || ''
          );
        }
        if (!resolvedState) {
          resolvedState = a.state || '';
        }
      }
    } catch (err) {
      console.error('Village geocode warning:', err.message);
    }
  }

  return {
    village: resolvedVillage,
    district: resolvedDistrict,
    state: resolvedState
  };
}

async function fetchDistrictMandiArrivals(districtName) {
  if (!districtName) return [];
  const key = districtName.toLowerCase();
  const cached = districtMandiCache.get(key);
  if (cached && Date.now() - cached.ts < 10 * 60 * 1000) {
    return cached.data;
  }

  try {
    const apiKey =
      process.env.DATA_GOV_API_KEY ||
      '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b';
    const res = await axios.get(GOV_RESOURCE_URL, {
      httpsAgent: ipv4Agent,
      timeout: 7000,
      params: {
        'api-key': apiKey,
        format: 'json',
        limit: 50,
        'filters[district]': districtName
      }
    });
    const records = (res.data?.records || []).map((r) => ({
      commodity: r.commodity,
      market: r.market,
      modalPrice: Math.round(parseFloat(r.modal_price || 0)),
      arrivalDate: r.arrival_date
    }));
    if (records.length > 0) {
      districtMandiCache.set(key, { ts: Date.now(), data: records });
    }
    return records;
  } catch {
    return [];
  }
}

function getProfile(cropName) {
  const key = String(cropName || '').toLowerCase().trim();
  if (CROP_PROFILES[key]) return CROP_PROFILES[key];
  if (/arhar|tur|red gram/.test(key)) return CROP_PROFILES['red gram (tur dal)'];
  if (/bengal gram|chana/.test(key)) return CROP_PROFILES['bengal gram (chana)'];
  if (/paddy/.test(key)) return CROP_PROFILES['paddy (rice)'];
  if (/soyabean|soybean/.test(key)) return CROP_PROFILES['soybean'];
  if (/moong|green gram/.test(key)) return CROP_PROFILES['green gram'];
  if (/urad|urd|black gram/.test(key)) return CROP_PROFILES['black gram (urad)'];
  const fuzzy = Object.keys(CROP_PROFILES).find(
    (k) => key.includes(k) || k.includes(key)
  );
  if (fuzzy) return CROP_PROFILES[fuzzy];

  return {
    name: cropName,
    category: 'Regional Crop',
    group: 'general',
    waterNeed: 'Medium',
    duration: '90–120 days',
    profitTier: 'Medium',
    yieldEstimate: 'Varies locally',
    fertilizerTip: 'Apply basal compost + soil-test balanced NPK.',
    intercropTip: 'Pair with short-duration pulses where moisture permits.'
  };
}

function matchMandiPriceForCrop(cropName, mandiRecords) {
  if (!mandiRecords?.length) return null;
  const cLower = cropName.toLowerCase();
  return mandiRecords.find((m) => {
    const mLower = (m.commodity || '').toLowerCase();
    if (mLower.includes(cLower) || cLower.includes(mLower)) return true;
    if ((cLower.includes('tur') || cLower.includes('red gram')) && /arhar|tur|red gram/.test(mLower)) return true;
    if (cLower.includes('paddy') && /paddy|rice/.test(mLower)) return true;
    if (cLower.includes('chana') && /bengal gram|chana/.test(mLower)) return true;
    if (cLower.includes('green gram') && /moong|green gram/.test(mLower)) return true;
    if (cLower.includes('black gram') && /urad|urd|black gram/.test(mLower)) return true;
    if (cLower.includes('soybean') && /soyabean|soybean/.test(mLower)) return true;
    if (cLower.includes('jowar') && /jowar|sorghum/.test(mLower)) return true;
    if (cLower.includes('bajra') && /bajra|pearl millet/.test(mLower)) return true;
    if (cLower.includes('chilli') && /chilli/.test(mLower)) return true;
    return false;
  });
}

router.get('/options', async (req, res) => {
  try {
    const recommendations = await getSectionConfig(db.SiteConfig, 'cropRules');
    const soilTypes = new Set();
    const seasons = new Set();
    Object.keys(recommendations).forEach((key) => {
      const [soil, season] = key.split('-');
      if (soil) soilTypes.add(soil);
      if (season) seasons.add(season);
    });
    res.json({
      soilTypes: Array.from(soilTypes),
      seasons: Array.from(seasons),
      regionalBelts: REGIONAL_BELTS.map((b) => ({
        zone: b.zone,
        dominant: b.dominant,
        sampleDistrict: b.districts[0]
      })),
      rules: recommendations
    });
  } catch (err) {
    console.error('Crop options error:', err.message);
    res.status(500).json({ msg: 'Failed to fetch crop options' });
  }
});

router.post('/recommend', async (req, res) => {
  const {
    village = '',
    district = '',
    state = '',
    soilType = 'black',
    season = 'kharif',
    previousCrop = '',
    desiredCrop = '',
    continueSame = false,
    goal = 'balanced',
    waterAvailability = 'medium'
  } = req.body;

  try {
    const [loc, recommendations] = await Promise.all([
      resolveLocation(village, district, state),
      getSectionConfig(db.SiteConfig, 'cropRules')
    ]);

    const soilLower = String(soilType || 'black').toLowerCase().trim();
    const seasonLower = String(season || 'kharif').toLowerCase().trim();
    const normSeason = normalizeSeason(seasonLower);
    const distLower = (loc.district || '').toLowerCase();

    // Fetch live mandi arrivals for this district in parallel
    const mandiArrivals = await fetchDistrictMandiArrivals(loc.district);

    // Match regional belt (e.g., Kalaburagi / Raichur / Bengaluru / Belagavi)
    const belt = REGIONAL_BELTS.find((b) =>
      b.districts.some((d) => distLower.includes(d) || d.includes(distLower))
    );

    let candidateCrops = [];
    if (belt && belt.crops[normSeason]) {
      candidateCrops = [...belt.crops[normSeason]];
    } else {
      const legacyAlias =
        normSeason === 'kharif' || normSeason === 'zaid' ? 'summer' : 'winter';
      candidateCrops = [
        ...(recommendations[`${soilLower}-${seasonLower}`] ||
          recommendations[`${soilLower}-${normSeason}`] ||
          recommendations[`${soilLower}-${legacyAlias}`] ||
          ['Red Gram (Tur Dal)', 'Paddy (Rice)', 'Soybean', 'Bengal Gram (Chana)'])
      ];
    }

    // Also include live district mandi crops that fit the water profile if not already listed
    mandiArrivals.forEach((m) => {
      const prof = getProfile(m.commodity);
      if (
        prof &&
        !candidateCrops.some((c) => c.toLowerCase() === prof.name.toLowerCase()) &&
        candidateCrops.length < 7
      ) {
        candidateCrops.push(prof.name);
      }
    });

    const prevClean = String(previousCrop || '').trim();
    const prevCleanLower = prevClean.toLowerCase();
    const targetCrop = continueSame && prevClean ? prevClean : String(desiredCrop || '').trim();

    // If farmer plans to continue or cultivate a specific crop, ensure it's scored & guided
    const detailedRecommendations = candidateCrops
      .map((cropName) => {
        const profile = getProfile(cropName);
        const mandiHit = matchMandiPriceForCrop(profile.name, mandiArrivals);
        let score = belt ? 84 : 78;
        const reasons = [];

        if (belt) {
          reasons.push(`Proven regional crop in ${loc.district || belt.zone}.`);
        } else {
          reasons.push(`Fits ${soilLower} soil in ${seasonLower} season.`);
        }

        if (mandiHit) {
          score += 6;
          reasons.push(
            `Actively traded at ${mandiHit.market} (₹${mandiHit.modalPrice.toLocaleString('en-IN')}/qtl).`
          );
        }

        if (waterAvailability === 'low') {
          if (profile.waterNeed === 'Low') {
            score += 8;
            reasons.push('Low water demand suits rainfed/dryland farms.');
          } else if (profile.waterNeed === 'High') {
            score -= 22;
            reasons.push('Needs canal/high irrigation — avoid under low water.');
          }
        } else if (waterAvailability === 'high' && profile.waterNeed === 'High') {
          score += 8;
        }

        if (prevCleanLower && prevCleanLower !== 'none') {
          const isSame =
            profile.name.toLowerCase().includes(prevCleanLower) ||
            prevCleanLower.includes(profile.name.toLowerCase());
          if (isSame) {
            if (continueSame) {
              reasons.push(`Continuous cultivation tip: ${profile.intercropTip}`);
            } else {
              score -= 8;
              reasons.push(`Same as previous crop — use intercropping (${profile.intercropTip}).`);
            }
          } else {
            score += 6;
            reasons.push(`Clean rotation after ${prevClean}.`);
          }
        }

        if (goal === 'high_profit' && profile.profitTier === 'High') score += 6;
        if (goal === 'soil_recovery' && profile.group === 'legume') score += 8;
        if (goal === 'low_water' && profile.waterNeed === 'Low') score += 8;

        return {
          ...profile,
          suitabilityScore: Math.max(48, Math.min(99, score)),
          liveMandiPrice: mandiHit ? mandiHit.modalPrice : null,
          liveMandiMarket: mandiHit ? mandiHit.market : null,
          whyRecommended: reasons.join(' ')
        };
      })
      .sort((a, b) => b.suitabilityScore - a.suitabilityScore);

    // Build practical Continuous / Planned Crop guidance
    let plannedGuidance = null;
    if (targetCrop) {
      const targetProf = getProfile(targetCrop);
      const isRegionalCore = candidateCrops.some(
        (c) =>
          c.toLowerCase().includes(targetCrop.toLowerCase()) ||
          targetCrop.toLowerCase().includes(c.toLowerCase())
      );
      const isContinuous =
        prevCleanLower &&
        prevCleanLower !== 'none' &&
        (targetCrop.toLowerCase().includes(prevCleanLower) ||
          prevCleanLower.includes(targetCrop.toLowerCase()));

      if (waterAvailability === 'low' && targetProf.waterNeed === 'High') {
        plannedGuidance = {
          crop: targetProf.name,
          verdict: 'High Water Risk Under Rainfed Supply',
          tone: 'amber',
          reason: `${targetProf.name} requires high irrigation, while water supply is marked Low.`,
          actionSteps: [
            'Switch to drip irrigation + mulching if continuing, or pick a regional low-water crop below.',
            targetProf.intercropTip,
            targetProf.fertilizerTip
          ]
        };
      } else if (isContinuous) {
        plannedGuidance = {
          crop: targetProf.name,
          verdict: isRegionalCore
            ? `Continuous Local Staple Plan (${loc.district || 'Your Belt'})`
            : 'Continuous Cultivation — Use Intercropping & Soil Care',
          tone: 'success',
          reason: `Many farmers in ${loc.district || 'your region'} continue growing ${targetProf.name} every year. To keep yield high and prevent wilt/pest buildup:`,
          actionSteps: [
            `Intercropping: ${targetProf.intercropTip}`,
            `Variety & Soil Care: ${targetProf.fertilizerTip}`,
            'Apply 2–3 tonnes/acre compost + Trichoderma viride before sowing to protect roots.'
          ]
        };
      } else {
        plannedGuidance = {
          crop: targetProf.name,
          verdict: isRegionalCore
            ? `Strong Regional Match for ${loc.district || loc.village || 'Your Area'}`
            : 'Suitable With Standard Soil Prep',
          tone: 'success',
          reason: `${targetProf.name} fits ${soilLower} soil in ${seasonLower} season${prevClean && prevCleanLower !== 'none' ? ` after ${prevClean}` : ''}.`,
          actionSteps: [
            `Intercrop option: ${targetProf.intercropTip}`,
            targetProf.fertilizerTip
          ]
        };
      }
    }

    const soilCareChecklist = [
      belt
        ? `${loc.district || belt.zone}: ${belt.dominant} are the proven commercial crops here.`
        : `Prepare ${soilLower} soil with deep ploughing and organic compost before sowing.`,
      prevClean && prevCleanLower !== 'none'
        ? `After ${prevClean}: incorporate crop residue with Trichoderma instead of burning to keep soil microbes active.`
        : 'Test topsoil pH (6.0–7.5) and apply farmyard manure 15 days before sowing.',
      waterAvailability === 'low'
        ? 'Use bunding / ridges & furrows to conserve every drop of monsoon or borewell moisture.'
        : 'Avoid waterlogging during early seedling stage by maintaining field drainage channels.'
    ];

    res.json({
      location: {
        village: loc.village || '',
        district: loc.district || '',
        state: loc.state || '',
        zone: belt?.zone || `${soilLower.toUpperCase()} Soil Agro-Zone`,
        dominantCrops: belt?.dominant || ''
      },
      mandiArrivals: mandiArrivals.slice(0, 8),
      crops: detailedRecommendations.map((c) => c.name),
      detailedRecommendations,
      plannedGuidance,
      soilCareChecklist
    });
  } catch (err) {
    console.error('Crop recommendation error:', err.message);
    res.status(500).json({ msg: 'Failed to generate local crop recommendations' });
  }
});

module.exports = router;
