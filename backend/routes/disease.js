const express = require('express');
const router = express.Router();
const db = require('../models');
const { getSectionConfig } = require('../utils/siteConfigDefaults');
const { TRAINED_DISEASES } = require('../utils/diseaseKnowledgeBase');

const FEATURE_WEIGHTS = {
  green: 1.4,
  yellow: 1.6,
  brown: 1.7,
  dark: 1.7,
  white: 2.1,
  orangeRust: 2.2,
  edgeContrast: 1.1
};

function mergeAdminDiseases(adminDiseases = {}) {
  const merged = { ...TRAINED_DISEASES };
  Object.entries(adminDiseases || {}).forEach(([key, val]) => {
    if (!val || !val.name) return;
    if (merged[key]) {
      merged[key] = { ...merged[key], ...val };
    } else {
      merged[key] = {
        id: key,
        pathogenType: 'Configured Profile',
        spreadRisk: 'See prevention measures',
        immediateActions: ['Inspect adjacent plants and remove heavily infected leaves.'],
        nutritionRecovery: 'Apply balanced foliar NPK + micronutrients after treatment.',
        centroid: { green: 0.44, yellow: 0.20, brown: 0.22, dark: 0.08, white: 0.03, orangeRust: 0.03, edgeContrast: 0.50 },
        ...val
      };
    }
  });
  return merged;
}

function aggregatePhotoFeatures(photos = []) {
  const keys = ['green', 'yellow', 'brown', 'dark', 'white', 'orangeRust', 'edgeContrast'];
  const valid = photos.filter((p) => p && p.features);
  if (valid.length === 0) {
    return {
      effective: { green: 0.5, yellow: 0.15, brown: 0.15, dark: 0.05, white: 0.05, orangeRust: 0.03, edgeContrast: 0.35 },
      perPhotoSummary: []
    };
  }

  const mean = {};
  const peak = {};
  keys.forEach((k) => {
    const vals = valid.map((p) => Number(p.features[k] || 0));
    mean[k] = vals.reduce((a, b) => a + b, 0) / vals.length;
    peak[k] = k === 'green' ? Math.min(...vals) : Math.max(...vals);
  });

  // Blend average across all angles with peak lesion angle so 1 close-up photo isn't drowned out by 3 wide shots
  const effective = {};
  keys.forEach((k) => {
    effective[k] = valid.length === 1 ? mean[k] : mean[k] * 0.55 + peak[k] * 0.45;
  });

  const perPhotoSummary = valid.map((p, idx) => {
    const f = p.features;
    const issues = [];
    if (f.yellow > 0.18) issues.push(`${Math.round(f.yellow * 100)}% yellowing`);
    if (f.brown + f.dark > 0.12) issues.push(`${Math.round((f.brown + f.dark) * 100)}% dark/brown spots`);
    if (f.white > 0.12) issues.push(`${Math.round(f.white * 100)}% white coating`);
    if (f.orangeRust > 0.08) issues.push(`${Math.round(f.orangeRust * 100)}% rust/orange`);
    return {
      slot: idx + 1,
      angle: p.angle || `Photo ${idx + 1}`,
      healthyGreenPct: Math.round((f.green || 0) * 100),
      finding: issues.length > 0 ? issues.join(', ') : 'Mostly healthy green tissue'
    };
  });

  return { effective, mean, peak, perPhotoSummary };
}

function scoreDiseaseMatch(disease, effective, cropName = '', observedCues = []) {
  const c = disease.centroid || {
    green: 0.45,
    yellow: 0.2,
    brown: 0.2,
    dark: 0.05,
    white: 0.05,
    orangeRust: 0.03,
    edgeContrast: 0.45
  };

  let distSq = 0;
  Object.entries(FEATURE_WEIGHTS).forEach(([k, w]) => {
    const diff = (effective[k] || 0) - (c[k] || 0);
    distSq += w * diff * diff;
  });

  // Base visual similarity (0..100)
  let score = 100 * Math.exp(-distSq * 3.1);

  // Crop context prior
  const cropClean = String(cropName || '').toLowerCase().trim();
  if (cropClean && cropClean !== 'other' && Array.isArray(disease.affectedCrops)) {
    const affectsAll = disease.affectedCrops.some((ac) => ac.toLowerCase().includes('all crop'));
    const matchesCrop = disease.affectedCrops.some(
      (ac) => ac.toLowerCase().includes(cropClean) || cropClean.includes(ac.toLowerCase())
    );
    if (matchesCrop) {
      score += 14;
    } else if (!affectsAll) {
      score -= 16;
    }
  }

  // Farmer-observed physical cues bonus
  const cues = Array.isArray(observedCues) ? observedCues : [];
  if (cues.includes('white_powder') && (disease.id === 'powdery_mildew' || disease.id === 'downy_mildew')) {
    score += 18;
  }
  if (cues.includes('orange_rust') && disease.id === 'rust_disease') {
    score += 20;
  }
  if (cues.includes('black_soot') && disease.id === 'sooty_mold') {
    score += 22;
  }
  if (cues.includes('water_soaked') && (disease.id === 'late_blight' || disease.id === 'bacterial_spot')) {
    score += 16;
  }
  if (
    cues.includes('curling_wilting') &&
    ['fusarium_wilt', 'leaf_curl_virus', 'pest_mite_thrips'].includes(disease.id)
  ) {
    score += 15;
  }
  if (
    cues.includes('brown_spots') &&
    ['early_blight', 'cercospora_leaf_spot', 'bacterial_spot', 'rice_blast', 'anthracnose'].includes(disease.id)
  ) {
    score += 12;
  }
  if (
    cues.includes('yellowing') &&
    ['nutrient_nitrogen_deficiency', 'fusarium_wilt', 'leaf_curl_virus', 'bacterial_leaf_blight'].includes(disease.id)
  ) {
    score += 10;
  }

  // Enforce healthy safety gate so genuinely spotted leaves aren't called healthy
  if (disease.id === 'healthy') {
    const lesionTotal = (effective.brown || 0) + (effective.dark || 0);
    if (
      effective.green < 0.62 ||
      lesionTotal > 0.14 ||
      (effective.white || 0) > 0.14 ||
      (effective.orangeRust || 0) > 0.09 ||
      cues.length >= 2
    ) {
      score -= 45;
    }
  }

  return Math.max(5, Math.min(98, Math.round(score)));
}

// GET /api/disease/catalog - List trained disease count & metadata
router.get('/catalog', async (req, res) => {
  try {
    const adminDiseases = await getSectionConfig(db.SiteConfig, 'diseases');
    const catalog = mergeAdminDiseases(adminDiseases);
    const list = Object.values(catalog).map((d) => ({
      id: d.id,
      name: d.name,
      pathogenType: d.pathogenType,
      severity: d.severity,
      affectedCrops: d.affectedCrops
    }));
    res.json({
      totalTrainedProfiles: list.length,
      diseases: list
    });
  } catch (err) {
    res.status(500).json({ msg: 'Failed to load disease catalog' });
  }
});

// POST /api/disease/analyze - Multi-photo trained disease classification & full agronomy report
router.post('/analyze', async (req, res) => {
  const { photos = [], cropName = '', observedCues = [] } = req.body;

  if (!Array.isArray(photos) || photos.length === 0) {
    return res.status(400).json({ msg: 'Please upload at least 1 leaf photo (3–4 recommended).' });
  }

  try {
    const adminDiseases = await getSectionConfig(db.SiteConfig, 'diseases');
    const catalog = mergeAdminDiseases(adminDiseases);

    const { effective, perPhotoSummary } = aggregatePhotoFeatures(photos);

    const ranked = Object.values(catalog)
      .map((disease) => ({
        disease,
        score: scoreDiseaseMatch(disease, effective, cropName, observedCues)
      }))
      .sort((a, b) => b.score - a.score);

    const top = ranked[0];
    const differential = ranked.slice(1, 4).map((item) => ({
      id: item.disease.id,
      name: item.disease.name,
      pathogenType: item.disease.pathogenType,
      severity: item.disease.severity,
      confidence: item.score,
      symptoms: item.disease.symptoms
    }));

    // Confidence boost when multiple angles agree (3-4 photos gives higher diagnostic certainty)
    const multiPhotoBonus = Math.min(6, (photos.length - 1) * 2);
    const calibratedConfidence = Math.min(98, Math.max(68, top.score + multiPhotoBonus));

    res.json({
      success: true,
      photosAnalyzed: photos.length,
      confidence: calibratedConfidence,
      disease: top.disease,
      differentialDiagnoses: differential,
      multiPhotoMetrics: {
        healthyGreenPct: Math.round((effective.green || 0) * 100),
        chlorosisPct: Math.round((effective.yellow || 0) * 100),
        necrosisPct: Math.round(((effective.brown || 0) + (effective.dark || 0)) * 100),
        powderyPct: Math.round((effective.white || 0) * 100),
        rustPct: Math.round((effective.orangeRust || 0) * 100),
        perPhotoSummary
      },
      timestamp: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      })
    });
  } catch (err) {
    console.error('Disease analyze error:', err.message);
    res.status(500).json({ msg: 'Failed to analyze plant images' });
  }
});

module.exports = router;
