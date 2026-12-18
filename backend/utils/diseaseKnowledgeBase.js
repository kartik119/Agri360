/**
 * Comprehensive Crop Disease & Disorder Knowledge Base + Feature Centroids.
 * Feature vector keys (0..1 normalized across leaf pixels):
 *  - green: healthy chlorophyll green ratio
 *  - yellow: chlorosis / yellowing ratio
 *  - brown: necrotic brown / lesion ratio
 *  - dark: very dark / black necrotic / sooty ratio
 *  - white: powdery white / pale mildew coating ratio
 *  - orangeRust: orange / rusty-red pustule ratio
 *  - edgeContrast: lesion border sharpness / spotting density
 */

const TRAINED_DISEASES = {
  early_blight: {
    id: 'early_blight',
    name: 'Early Blight',
    pathogenType: 'Fungal',
    scientificName: 'Alternaria solani',
    severity: 'High',
    spreadRisk: 'High (Rain splash, wind, infected crop debris)',
    affectedCrops: ['Tomato', 'Potato', 'Brinjal', 'Chilli'],
    centroid: { green: 0.42, yellow: 0.24, brown: 0.26, dark: 0.06, white: 0.01, orangeRust: 0.04, edgeContrast: 0.55 },
    symptoms: 'Dark brown circular spots with concentric target-like rings on older lower leaves, surrounded by a distinct yellow halo; premature leaf drop.',
    causes: 'Alternaria fungus thriving in warm temperatures (24–29°C) with alternating wet/humid and dry spells.',
    immediateActions: [
      'Remove and burn/bury heavily infected lower leaves immediately to stop spore spread.',
      'Avoid overhead sprinkler irrigation; water strictly at the root zone in the morning.',
      'Disinfect pruning tools with 10% bleach or Dettol between plants.'
    ],
    pesticides: [
      {
        name: 'Mancozeb 75% WP',
        dosage: '2.5 g / liter of water (500 g / acre in 200L)',
        application: 'Thorough foliar spray covering both upper & lower leaf surfaces',
        timing: 'Repeat every 7–10 days (max 3 sprays); PHI 7 days'
      },
      {
        name: 'Azoxystrobin + Difenoconazole (Amistar Top)',
        dosage: '1 ml / liter of water (200 ml / acre)',
        application: 'Systemic preventive & curative foliar spray during early lesion stage',
        timing: 'Spray in cool morning or evening; rotate mode of action'
      }
    ],
    organicSolutions: [
      'Trichoderma viride / Bacillus subtilis bio-fungicide spray (5 g / liter)',
      'Neem oil 1500 ppm (5 ml / liter) + mild soap emulsifier every 7 days',
      'Baking soda + neem emulsion (5 g baking soda + 3 ml neem oil per liter)'
    ],
    nutritionRecovery: 'Apply foliar Potassium Nitrate (13:0:45 at 5 g/L) to strengthen cell walls and boost new leaf growth.',
    prevention: 'Follow 3-year rotation away from Tomato/Potato/Brinjal; mulch soil with straw to block soil splash; use resistant hybrids.',
    treatmentDuration: '2–3 weeks (2–3 spray cycles)',
    yield_impact: '30–50% yield loss if lower canopy defoliates early'
  },

  late_blight: {
    id: 'late_blight',
    name: 'Late Blight',
    pathogenType: 'Oomycete (Water Mold)',
    scientificName: 'Phytophthora infestans',
    severity: 'Critical',
    spreadRisk: 'Very High (Spreads rapidly across entire fields in cool, wet weather)',
    affectedCrops: ['Potato', 'Tomato'],
    centroid: { green: 0.30, yellow: 0.12, brown: 0.30, dark: 0.22, white: 0.08, orangeRust: 0.01, edgeContrast: 0.65 },
    symptoms: 'Large irregular water-soaked dark green to purplish-black lesions on leaves and stems; white cottony mold ring on leaf undersides in humid mornings.',
    causes: 'Cool nights (12–18°C), fog, dew, or continuous overcast rain.',
    immediateActions: [
      'Act within 24–48 hours — Late Blight can destroy a field within a week.',
      'Uproot and bag severely blighted plants away from the field (do not compost).',
      'Stop nitrogen top-dressing temporarily as soft lush foliage spreads blight faster.'
    ],
    pesticides: [
      {
        name: 'Cymoxanil 8% + Mancozeb 64% WP',
        dosage: '2.5 g / liter of water (500 g / acre)',
        application: 'Full-canopy protective & curative spray',
        timing: 'Every 5–7 days during cloudy/rainy weather'
      },
      {
        name: 'Metalaxyl-M 4% + Mancozeb 64% WP (Ridomil Gold)',
        dosage: '2.5 g / liter of water',
        application: 'Systemic spray before heavy rain forecast',
        timing: 'Alternate with Copper Oxychloride (3 g/L) to avoid resistance'
      }
    ],
    organicSolutions: [
      'Copper Hydroxide 77% WP / Bordeaux mixture (1%) preventive spray',
      'Pseudomonas fluorescens (10 g / liter) weekly bio-shield',
      'Improve field drainage channels immediately'
    ],
    nutritionRecovery: 'After halting lesions, apply Calcium + Boron foliar spray to stabilize new shoots.',
    prevention: 'Use certified blight-free tubers/seedlings; wider ridge spacing for airflow; prophylactic copper spray before monsoon.',
    treatmentDuration: '2–4 weeks with strict 5–7 day monitoring',
    yield_impact: 'Can cause 60–100% crop loss if untreated in wet weather'
  },

  powdery_mildew: {
    id: 'powdery_mildew',
    name: 'Powdery Mildew',
    pathogenType: 'Fungal',
    scientificName: 'Erysiphe / Leveillula / Podosphaera spp.',
    severity: 'Medium',
    spreadRisk: 'High (Airborne dry spores)',
    affectedCrops: ['Cucumber', 'Peas', 'Green Gram', 'Black Gram', 'Chilli', 'Grapes', 'Mango', 'Sunflower'],
    centroid: { green: 0.45, yellow: 0.14, brown: 0.06, dark: 0.02, white: 0.34, orangeRust: 0.01, edgeContrast: 0.40 },
    symptoms: 'Talcum-like white or grayish powdery patches on upper and lower leaf surfaces, buds, and stems; leaves curl and dry prematurely.',
    causes: 'Warm dry days (25–32°C) paired with cool humid nights and crowded shade.',
    immediateActions: [
      'Prune dense overlapping inner leaves to improve sunlight penetration and airflow.',
      'Avoid spraying in peak midday heat if using sulfur.'
    ],
    pesticides: [
      {
        name: 'Wettable Sulfur 80% WP',
        dosage: '2.5 g / liter of water (500 g / acre)',
        application: 'Foliar spray covering powdery patches thoroughly',
        timing: 'Morning or late afternoon; do not mix with oils; avoid above 35°C'
      },
      {
        name: 'Hexaconazole 5% EC or Myclobutanil 10% WP',
        dosage: '1 ml or 0.5 g / liter of water',
        application: 'Systemic foliar spray at first white spots',
        timing: 'Repeat once after 12–14 days if needed'
      }
    ],
    organicSolutions: [
      'Potassium Bicarbonate (5 g / liter) + 2 ml neem oil',
      'Diluted buttermilk / raw milk spray (100 ml per 1 liter water)',
      'Ampelomyces quisqualis bio-fungicide'
    ],
    nutritionRecovery: 'Apply balanced NPK 19:19:19 (4 g/L) after disease subsides to restore photosynthesis.',
    prevention: 'Avoid excessive nitrogen; maintain proper plant spacing; grow mildew-tolerant varieties.',
    treatmentDuration: '10–14 days',
    yield_impact: '20–40% yield reduction and poor pod/fruit quality'
  },

  downy_mildew: {
    id: 'downy_mildew',
    name: 'Downy Mildew',
    pathogenType: 'Oomycete',
    scientificName: 'Pseudoperonospora / Peronospora spp.',
    severity: 'High',
    spreadRisk: 'High in morning dew and cool damp weather',
    affectedCrops: ['Cucumber', 'Watermelon', 'Onion', 'Grapes', 'Maize', 'Bajra'],
    centroid: { green: 0.44, yellow: 0.28, brown: 0.14, dark: 0.04, white: 0.12, orangeRust: 0.02, edgeContrast: 0.50 },
    symptoms: 'Angular yellow patches bounded by leaf veins on the upper leaf surface, with grayish-purple fuzzy growth on the underside.',
    causes: 'Prolonged leaf wetness (>4 hours), morning fog, and cool nights.',
    immediateActions: [
      'Inspect leaf undersides early in the morning for gray-violet sporulation.',
      'Switch to drip irrigation and avoid evening watering.'
    ],
    pesticides: [
      {
        name: 'Fosetyl-Al 80% WP or Dimethomorph 50% WP',
        dosage: '2 g / liter or 1 g / liter + Mancozeb 2 g / liter',
        application: 'Spray targeting leaf undersides thoroughly',
        timing: 'Every 7–10 days during humid periods'
      },
      {
        name: 'Copper Oxychloride 50% WP',
        dosage: '3 g / liter of water',
        application: 'Protective cover spray',
        timing: 'Before fog/dew onset'
      }
    ],
    organicSolutions: [
      'Trichoderma harzianum + Pseudomonas fluorescens foliar mix (5 g/L)',
      'Garlic-ginger botanical extract spray'
    ],
    nutritionRecovery: 'Foliar Potassium + Zinc spray helps new leaves resist infection.',
    prevention: 'Trellis vine crops for ventilation; orient rows along wind direction; sanitize crop residues.',
    treatmentDuration: '2–3 weeks',
    yield_impact: '30–60% yield loss in cucurbits and onions'
  },

  rust_disease: {
    id: 'rust_disease',
    name: 'Rust Disease',
    pathogenType: 'Fungal',
    scientificName: 'Puccinia / Phakopsora / Uromyces spp.',
    severity: 'Medium',
    spreadRisk: 'High (Long-distance wind-borne urediniospores)',
    affectedCrops: ['Wheat', 'Soybean', 'Groundnut', 'Maize', 'Red Gram (Tur Dal)', 'Beans', 'Coffee'],
    centroid: { green: 0.44, yellow: 0.18, brown: 0.14, dark: 0.03, white: 0.01, orangeRust: 0.28, edgeContrast: 0.60 },
    symptoms: 'Raised powdery orange, rust-red, or cinnamon-brown pustules (mostly on leaf undersides) that rub off as orange dust on fingers.',
    causes: 'Wind-borne rust spores germinating in morning dew at 20–28°C.',
    immediateActions: [
      'Check leaf undersides across the field; rust starts in small pockets before spreading.',
      'Remove heavily rusted volunteer weeds around field bunds.'
    ],
    pesticides: [
      {
        name: 'Propiconazole 25% EC (Tilt)',
        dosage: '1 ml / liter of water (200 ml / acre)',
        application: 'Fine mist spray covering leaf undersides',
        timing: 'At first pustules; repeat after 14 days if humidity persists'
      },
      {
        name: 'Tebuconazole 25.9% EC',
        dosage: '1 ml / liter of water',
        application: 'Curative systemic spray for Soybean/Groundnut/Wheat rust',
        timing: '1–2 applications at 15-day interval'
      }
    ],
    organicSolutions: [
      'Wettable Sulfur (2.5 g / liter) at early symptom onset',
      'Neem oil + garlic-chilli decoction spray',
      'Remove and destroy first infected pocket leaves'
    ],
    nutritionRecovery: 'Ensure adequate Potassium (MOP) so foliage stays firm and less prone to spore penetration.',
    prevention: 'Sow rust-resistant varieties; avoid late sowing; balanced fertilization without excess nitrogen.',
    treatmentDuration: '2–3 weeks',
    yield_impact: '20–45% loss in grain/pod filling if upper canopy rusts'
  },

  bacterial_leaf_blight: {
    id: 'bacterial_leaf_blight',
    name: 'Bacterial Leaf Blight (BLB)',
    pathogenType: 'Bacterial',
    scientificName: 'Xanthomonas oryzae pv. oryzae',
    severity: 'High',
    spreadRisk: 'Very High in flooded paddy with heavy wind/rain',
    affectedCrops: ['Paddy (Rice)'],
    centroid: { green: 0.42, yellow: 0.30, brown: 0.16, dark: 0.04, white: 0.02, orangeRust: 0.10, edgeContrast: 0.42 },
    symptoms: 'Water-soaked yellow-orange wavy stripes starting from leaf tips and margins, drying to straw-white; milky bacterial ooze on morning dew.',
    causes: 'Floodwater overflow between plots, high nitrogen fertilization, and stormy winds damaging leaves.',
    immediateActions: [
      'Drain standing water from affected paddy plots for 3–4 days to slow bacterial spread.',
      'STOP Urea/nitrogen top-dressing immediately until blight is controlled.'
    ],
    pesticides: [
      {
        name: 'Copper Hydroxide 77% WP + Streptocycline',
        dosage: '2 g Copper Hydroxide + 0.1 g Streptocycline per liter',
        application: 'Foliar spray immediately on noticing tip yellowing',
        timing: 'Repeat after 10 days if rain continues'
      },
      {
        name: 'Kasugamycin 3% SL',
        dosage: '2 ml / liter of water',
        application: 'Targeted bactericide spray',
        timing: 'Early stage application'
      }
    ],
    organicSolutions: [
      'Fresh cow dung slurry filtrate (20 g cow dung in 1L water, strained) spray — proven natural bacteriophage/antagonist boost',
      'Pseudomonas fluorescens (10 g / liter) foliar spray',
      'Apply 15 kg/acre extra Muriate of Potash (MOP) to harden leaf tissue'
    ],
    nutritionRecovery: 'Top-dress Potash (MOP) instead of Urea; add Zinc Sulfate if stunted.',
    prevention: 'Do not clip seedling tips while transplanting; avoid plot-to-plot flood runoff; use resistant varieties.',
    treatmentDuration: '2 weeks',
    yield_impact: '25–50% grain weight reduction (chaffy grains)'
  },

  rice_blast: {
    id: 'rice_blast',
    name: 'Rice Blast (Leaf / Neck Blast)',
    pathogenType: 'Fungal',
    scientificName: 'Magnaporthe oryzae',
    severity: 'Critical',
    spreadRisk: 'High in cool nights and heavy dew',
    affectedCrops: ['Paddy (Rice)', 'Ragi (Finger Millet)'],
    centroid: { green: 0.46, yellow: 0.15, brown: 0.22, dark: 0.08, white: 0.09, orangeRust: 0.02, edgeContrast: 0.72 },
    symptoms: 'Spindle/diamond-shaped lesions with grayish-white centers and dark reddish-brown pointed borders on leaves; blackening at panicle neck.',
    causes: 'High nitrogen + cool misty nights + intermittent drizzle.',
    immediateActions: [
      'Maintain shallow standing water (do not stress paddy dry) and pause Urea.',
      'Check panicle base (neck) at heading stage — neck blast needs immediate fungicide.'
    ],
    pesticides: [
      {
        name: 'Tricyclazole 75% WP (Beam)',
        dosage: '0.6 g / liter of water (120 g / acre)',
        application: 'Uniform foliar & panicle spray',
        timing: 'Once at leaf blast and once at 50% panicle emergence'
      },
      {
        name: 'Isoprothiolane 40% EC or Azoxystrobin',
        dosage: '1.5 ml / liter of water',
        application: 'Systemic blast spray',
        timing: 'Evening spray for best absorption'
      }
    ],
    organicSolutions: [
      'Pseudomonas fluorescens (10 g / liter) seed treatment + foliar spray',
      'Silicon-rich rice hull ash incorporation in nursery'
    ],
    nutritionRecovery: 'Apply Potassium + Silicon foliar tonic to strengthen stem/neck.',
    prevention: 'Seed treatment with Carbendazim/Tricyclazole or Trichoderma; split nitrogen doses.',
    treatmentDuration: '2–3 weeks',
    yield_impact: 'Up to 60–75% loss if neck blast strikes during flowering'
  },

  bacterial_spot: {
    id: 'bacterial_spot',
    name: 'Bacterial Leaf Spot',
    pathogenType: 'Bacterial',
    scientificName: 'Xanthomonas campestris / vesicatoria',
    severity: 'High',
    spreadRisk: 'High via rain splash, overhead water, and contaminated tools',
    affectedCrops: ['Tomato', 'Chilli', 'Capsicum', 'Cotton', 'Mango'],
    centroid: { green: 0.44, yellow: 0.22, brown: 0.16, dark: 0.16, white: 0.01, orangeRust: 0.02, edgeContrast: 0.70 },
    symptoms: 'Small dark brown-to-black greasy spots with bright yellow halos; spots dry and tear leaving shot-holes on leaves and scabs on fruit.',
    causes: 'Warm humid weather (25–30°C) + wind-driven rain or working in wet fields.',
    immediateActions: [
      'Do NOT touch or prune plants while foliage is wet with dew or rain.',
      'Remove severely spotted leaves and switch to drip/furrow watering.'
    ],
    pesticides: [
      {
        name: 'Copper Oxychloride 50% WP + Streptocycline',
        dosage: '2.5 g Copper + 0.1 g Streptocycline per liter',
        application: 'Protective spray covering foliage and stems',
        timing: 'Every 7 days during wet spells'
      },
      {
        name: 'Kasugamycin 3% SL',
        dosage: '2 ml / liter of water',
        application: 'Bactericidal spray rotated with copper',
        timing: 'Weekly during active spread'
      }
    ],
    organicSolutions: [
      'Copper Hydroxide organic formulation (2 g / liter)',
      'Bacillus amyloliquefaciens / Pseudomonas spray',
      'Sanitize stakes and tools with 10% bleach solution'
    ],
    nutritionRecovery: 'Calcium + Boron spray helps heal minor tissue stress and protects fruit set.',
    prevention: 'Hot-water seed treatment (50°C for 25 min); disease-free nursery seedlings; 2-year rotation.',
    treatmentDuration: '2–3 weeks',
    yield_impact: '35–60% marketable fruit/crop loss'
  },

  anthracnose: {
    id: 'anthracnose',
    name: 'Anthracnose (Die-back / Fruit Rot)',
    pathogenType: 'Fungal',
    scientificName: 'Colletotrichum capsici / gloeosporioides',
    severity: 'High',
    spreadRisk: 'High in warm rainy weather',
    affectedCrops: ['Chilli', 'Mango', 'Beans', 'Cotton', 'Pomegranate', 'Papaya'],
    centroid: { green: 0.40, yellow: 0.16, brown: 0.24, dark: 0.18, white: 0.01, orangeRust: 0.04, edgeContrast: 0.68 },
    symptoms: 'Sunken circular dark brown-to-black lesions on leaves, twigs (die-back from tips), pods, or ripe fruits with pinkish spore rings.',
    causes: 'Splashing rain, high humidity, and infected seed/crop residue.',
    immediateActions: [
      'Clip and burn affected fruit/pods and die-back twig tips immediately.',
      'Harvest ripe pods/fruits promptly to avoid secondary rot.'
    ],
    pesticides: [
      {
        name: 'Carbendazim 12% + Mancozeb 63% WP (Saaf)',
        dosage: '2 g / liter of water',
        application: 'Foliar & fruit protective spray',
        timing: 'Every 10 days during fruiting/rain'
      },
      {
        name: 'Azoxystrobin 23% SC or Difenoconazole 25% EC',
        dosage: '1 ml / liter of water',
        application: 'Systemic spray at flowering and pod/fruit set',
        timing: '14-day interval'
      }
    ],
    organicSolutions: [
      'Trichoderma viride (5 g / liter) + Neem oil (3 ml / liter)',
      'Seed treatment with Trichoderma before next sowing'
    ],
    nutritionRecovery: 'Potash + Calcium foliar feed improves fruit skin thickness.',
    prevention: 'Use clean seeds; avoid dense spacing; collect fallen diseased pods.',
    treatmentDuration: '2–3 weeks',
    yield_impact: '30–50% pod/fruit rot loss'
  },

  fusarium_wilt: {
    id: 'fusarium_wilt',
    name: 'Fusarium Wilt / Root Rot',
    pathogenType: 'Soil-Borne Fungal',
    scientificName: 'Fusarium oxysporum / udum',
    severity: 'Critical',
    spreadRisk: 'Persists in soil for 3–5 years',
    affectedCrops: ['Red Gram (Tur Dal)', 'Bengal Gram (Chana)', 'Cotton', 'Tomato', 'Banana'],
    centroid: { green: 0.34, yellow: 0.38, brown: 0.22, dark: 0.04, white: 0.01, orangeRust: 0.04, edgeContrast: 0.25 },
    symptoms: 'Leaves turn yellow from the bottom up (often on one side of the plant first), droop/wilt even when soil is moist; splitting lower stem reveals brown streaks inside.',
    causes: 'Soil-borne Fusarium fungus entering through roots in warm compacted soil or continuous monocropping.',
    immediateActions: [
      'Foliar sprays alone cannot cure root wilt — drench the soil around affected and neighboring healthy plant roots immediately.',
      'Uproot completely wilted dead plants with roots and burn them (do not leave in field).'
    ],
    pesticides: [
      {
        name: 'Carbendazim 50% WP or Thiophanate Methyl 70% WP (Root Drench)',
        dosage: '2 g / liter of water',
        application: 'Pour 150–200 ml solution directly onto root zone of affected & nearby plants',
        timing: 'Drench once immediately and repeat after 15 days'
      },
      {
        name: 'Tebuconazole + Trifloxystrobin (Nativo) or Copper Oxychloride Drench',
        dosage: '3 g Copper Oxychloride / liter root drench',
        application: 'Soil drench to contain patch spread',
        timing: 'In moist (not flooded) soil'
      }
    ],
    organicSolutions: [
      'Enrich 100 kg well-rotted FYM/compost with 2 kg Trichoderma viride + 1 kg Pseudomonas fluorescens, incubate 7 days in shade, and apply around plant bases',
      'Neem cake (100 kg / acre) mixed into root zone suppresses soil nematodes that open entry wounds for Fusarium'
    ],
    nutritionRecovery: 'Apply Humic Acid + Potash drench to stimulate fresh feeder roots on surviving plants.',
    prevention: 'Grow wilt-resistant varieties (e.g., TS-3R / GRG-811 for Tur Dal); intercrop Tur with Sorghum/Soybean; deep summer ploughing.',
    treatmentDuration: '3–4 weeks (soil containment)',
    yield_impact: '20–70% plant stand loss in wilt patches'
  },

  leaf_curl_virus: {
    id: 'leaf_curl_virus',
    name: 'Leaf Curl / Yellow Mosaic Virus',
    pathogenType: 'Viral (Vector: Whitefly / Thrips / Aphids)',
    scientificName: 'Begomovirus / Geminivirus',
    severity: 'High',
    spreadRisk: 'Rapidly spread by Whiteflies and Aphids',
    affectedCrops: ['Chilli', 'Tomato', 'Cotton', 'Okra (Bhindi)', 'Green Gram', 'Black Gram', 'Soybean'],
    centroid: { green: 0.40, yellow: 0.42, brown: 0.08, dark: 0.02, white: 0.04, orangeRust: 0.02, edgeContrast: 0.35 },
    symptoms: 'Bright yellow-green mosaic mottling, upward or downward leaf curling/cupping, thickened veins, and stunted bushy shoots with poor flowering.',
    causes: 'Viruses transmitted by sap-sucking Whiteflies (Bemisia tabaci) or Thrips; no direct chemical kills viruses once inside a plant.',
    immediateActions: [
      'Uproot and destroy the first 1–2% severely curled plants in a bag so whiteflies do not carry virus to healthy plants.',
      'Install 10–15 Yellow Sticky Traps per acre immediately to trap adult whiteflies.'
    ],
    pesticides: [
      {
        name: 'Imidacloprid 17.8% SL or Thiamethoxam 25% WG (Vector Control)',
        dosage: '0.5 ml / liter or 0.4 g / liter of water',
        application: 'Spray targeting leaf undersides to stop whitefly/aphid vectors',
        timing: 'Rotate with Spiromesifen (1 ml/L) or Diafenthiuron (1 g/L) after 10 days'
      },
      {
        name: 'Flonicamid 50% WG or Acetamiprid 20% SP',
        dosage: '0.4 g / liter of water',
        application: 'Sucking pest control spray',
        timing: 'Evening spray; avoid spraying during peak bee activity'
      }
    ],
    organicSolutions: [
      'Yellow & Blue Sticky Traps (15 traps / acre) — essential!',
      'Neem oil 3000 ppm (3 ml / liter) + Verticillium lecanii bio-insecticide (5 g / liter)',
      'Buttermilk/whey + micronutrients spray boosts plant tolerance'
    ],
    nutritionRecovery: 'Spray Zinc + Boron + Seaweed extract + NPK 19:19:19 (4 g/L) to support healthy side-shoots.',
    prevention: 'Grow 2 border rows of Maize/Sorghum around Chilli/Tomato fields as vector barriers; use insect-proof nursery nets.',
    treatmentDuration: '2–3 weeks vector suppression',
    yield_impact: '40–80% yield drop if early infection is unchecked'
  },

  cercospora_leaf_spot: {
    id: 'cercospora_leaf_spot',
    name: 'Cercospora / Tikka Leaf Spot',
    pathogenType: 'Fungal',
    scientificName: 'Cercospora arachidicola / personata',
    severity: 'Medium',
    spreadRisk: 'Moderate to High in humid monsoon',
    affectedCrops: ['Groundnut', 'Soybean', 'Green Gram', 'Chilli', 'Maize'],
    centroid: { green: 0.46, yellow: 0.18, brown: 0.24, dark: 0.10, white: 0.01, orangeRust: 0.02, edgeContrast: 0.68 },
    symptoms: 'Distinct circular dark-brown to black spots (2–8 mm) scattered across older leaves, often with narrow yellow rings; severe cases cause defoliation.',
    causes: 'Warm humid weather (25–30°C) during mid-season pod development.',
    immediateActions: [
      'Inspect lower leaves 30–40 days after sowing; spray before spots reach the upper canopy.',
      'Ensure weed-free rows to lower canopy humidity.'
    ],
    pesticides: [
      {
        name: 'Chlorothalonil 75% WP or Mancozeb 75% WP',
        dosage: '2 g / liter of water',
        application: 'Protective foliar spray',
        timing: 'At first spots, repeat after 14 days'
      },
      {
        name: 'Carbendazim 50% WP + Mancozeb (1:2 mix)',
        dosage: '2 g / liter of water',
        application: 'Curative & protective spray',
        timing: '1–2 sprays at 15-day interval'
      }
    ],
    organicSolutions: [
      'Neem seed kernel extract (5%) spray',
      'Trichoderma viride foliar spray (5 g / liter)'
    ],
    nutritionRecovery: 'Apply Gypsum (for Groundnut) + foliar Boron/Sulfur to protect pod filling.',
    prevention: 'Destroy previous crop haulms; intercrop Groundnut with Pigeon Pea/Pearl Millet.',
    treatmentDuration: '2 weeks',
    yield_impact: '20–40% pod yield reduction'
  },

  nutrient_nitrogen_deficiency: {
    id: 'nutrient_nitrogen_deficiency',
    name: 'Nitrogen / Iron Chlorosis (Nutrient Deficiency)',
    pathogenType: 'Non-Infectious Nutrient Disorder',
    scientificName: 'Abiotic Nutritional Stress',
    severity: 'Medium',
    spreadRisk: 'Non-contagious (field/soil fertility issue)',
    affectedCrops: ['All Crops (Rice, Wheat, Maize, Cotton, Vegetables, Pulses)'],
    centroid: { green: 0.35, yellow: 0.56, brown: 0.04, dark: 0.01, white: 0.03, orangeRust: 0.01, edgeContrast: 0.14 },
    symptoms: 'Uniform pale green to bright yellow discoloration across entire leaves WITHOUT distinct spots, rings, or mold powder. Older leaves yellow first (Nitrogen) or newest leaves with green veins (Iron).',
    causes: 'Leached nitrogen after heavy rain, waterlogged roots, alkaline soil pH (>7.8 locking Iron), or skipped basal fertilizer.',
    immediateActions: [
      'Do NOT waste money on fungicides — there is no fungal/bacterial spot pattern.',
      'Check soil drainage first: waterlogged roots turn leaves yellow even when nutrients exist.'
    ],
    pesticides: [],
    organicSolutions: [
      'Foliar spray of 2% Urea (20 g/L) OR Nano Urea (4 ml/L) for quick green-up within 5 days',
      'If young top leaves are yellow with green veins: spray Chelated Iron (Fe-EDTA 1 g/L) + Zinc Sulfate (2 g/L)',
      'Drench diluted vermiwash or Jeevamrutha (1:10) with irrigation water'
    ],
    nutritionRecovery: 'Apply balanced NPK 19:19:19 (5 g/L foliar) + compost/vermicompost side-dressing.',
    prevention: 'Split nitrogen doses across growth stages; add organic manure to buffer soil pH; treat pulse seeds with Rhizobium.',
    treatmentDuration: '7–10 days for visible green recovery',
    yield_impact: '15–35% reduced biomass if uncorrected before flowering'
  },

  nutrient_potassium_burn: {
    id: 'nutrient_potassium_burn',
    name: 'Potassium Deficiency / Leaf Margin Scorch',
    pathogenType: 'Non-Infectious Nutrient / Salt Stress',
    scientificName: 'Abiotic K-Deficiency / Tip Burn',
    severity: 'Medium',
    spreadRisk: 'Non-contagious',
    affectedCrops: ['Banana', 'Potato', 'Cotton', 'Maize', 'Tomato', 'Rice'],
    centroid: { green: 0.48, yellow: 0.22, brown: 0.24, dark: 0.04, white: 0.01, orangeRust: 0.03, edgeContrast: 0.35 },
    symptoms: 'Yellowing followed by dry brown scorching strictly along leaf tips and outer margins, while inner leaf center remains green.',
    causes: 'Potassium deficiency in light/sandy or heavily cropped soil, moisture stress, or excess fertilizer salt near roots.',
    immediateActions: [
      'Check irrigation schedule and flush out excess salt if fertigating heavily.',
      'Supplement Potassium immediately during flowering/fruiting when K demand peaks.'
    ],
    pesticides: [],
    organicSolutions: [
      'Foliar spray of Potassium Sulfate (SOP 0:0:50 at 5 g/L) or Potassium Nitrate (13:0:45 at 5 g/L)',
      'Apply wood ash or banana pseudostem compost around base',
      'Seaweed bio-stimulant (2 ml/L) improves root nutrient uptake'
    ],
    nutritionRecovery: 'Soil apply Muriate of Potash (MOP 15–20 kg/acre) followed by light irrigation.',
    prevention: 'Include Potash in basal dose; never skip K on tuber, cotton, or fruit crops.',
    treatmentDuration: '10–14 days',
    yield_impact: '15–30% drop in fruit/grain size and weight'
  },

  pest_mite_thrips: {
    id: 'pest_mite_thrips',
    name: 'Thrips / Mite / Sap-Sucking Pest Damage',
    pathogenType: 'Insect / Mite Pest',
    scientificName: 'Scirtothrips / Tetranychus spp.',
    severity: 'High',
    spreadRisk: 'High in hot, dry weather',
    affectedCrops: ['Chilli', 'Cotton', 'Onion', 'Tomato', 'Okra', 'Beans'],
    centroid: { green: 0.48, yellow: 0.20, brown: 0.16, dark: 0.03, white: 0.06, orangeRust: 0.07, edgeContrast: 0.45 },
    symptoms: 'Upward boat-like curling (thrips) or downward curling with silvery/bronzed undersides and fine webbing (mites); tiny pale stippling dots.',
    causes: 'Hot dry spells, dusty field edges, and overuse of broad-spectrum pyrethroids killing natural predators.',
    immediateActions: [
      'Check leaf undersides with a phone macro camera for tiny moving mites or slender thrips.',
      'Install Blue Sticky Traps (for Thrips) + Yellow Sticky Traps (15/acre).'
    ],
    pesticides: [
      {
        name: 'Spiromesifen 22.9% SC (Oberon) or Abamectin 1.9% EC',
        dosage: '1 ml / liter of water',
        application: 'Spray targeting leaf undersides for mites',
        timing: 'Evening spray; repeat after 10 days if eggs hatch'
      },
      {
        name: 'Spinosad 45% SC or Fipronil 5% SC',
        dosage: '0.4 ml or 1.5 ml / liter of water',
        application: 'Targeted spray for Thrips inside curled shoots',
        timing: 'Do not overuse same chemical twice in a row'
      }
    ],
    organicSolutions: [
      'Wettable Sulfur (2 g/L) + Neem oil (3 ml/L) suppresses mites naturally',
      'Beauveria bassiana or Lecanicillium lecanii bio-pesticide (5 g/L)',
      'Overhead water misting in small vegetable plots disrupts dry-loving spider mites'
    ],
    nutritionRecovery: 'Spray Seaweed + Micronutrient mix to help curled shoots unfurl cleanly.',
    prevention: 'Avoid continuous pyrethroid sprays; keep field borders weed-free.',
    treatmentDuration: '10–14 days',
    yield_impact: '30–55% flower/fruit drop if unchecked'
  },

  sooty_mold: {
    id: 'sooty_mold',
    name: 'Sooty Mold (Black Coating)',
    pathogenType: 'Superficial Fungal (Triggered by Aphids / Mealybugs / Whiteflies)',
    scientificName: 'Capnodium spp.',
    severity: 'Medium',
    spreadRisk: 'Follows honeydew-secreting insects',
    affectedCrops: ['Mango', 'Citrus', 'Cotton', 'Okra', 'Guava', 'Tomato'],
    centroid: { green: 0.36, yellow: 0.10, brown: 0.10, dark: 0.42, white: 0.02, orangeRust: 0.01, edgeContrast: 0.48 },
    symptoms: 'Black, soot-like powdery film coating the upper surface of leaves and fruits (wipes off with wet finger), blocking sunlight.',
    causes: 'Aphids, mealybugs, whiteflies, or scale insects secreting sticky honeydew on leaves.',
    immediateActions: [
      'First eliminate the underlying sap-sucking insects (mealybugs/aphids/whiteflies) — once honeydew stops, sooty mold flakes off.',
      'Check ants climbing stems (ants protect mealybugs!).'
    ],
    pesticides: [
      {
        name: 'Buprofezin 25% SC or Imidacloprid 17.8% SL (for Mealybugs/Aphids)',
        dosage: '1.5 ml or 0.5 ml / liter of water',
        application: 'Spray onto insect colonies on stems & leaf undersides',
        timing: 'Single thorough spray + repeat after 12 days if needed'
      }
    ],
    organicSolutions: [
      'Starch wash + Neem oil (20 g boiled starch cooled + 5 ml neem oil + 2 ml soap in 1L water) peels off black soot cleanly as it dries',
      'Verticillium lecanii (5 g / liter) controls aphids/mealybugs',
      'Sticky grease band on fruit tree trunks stops ants'
    ],
    nutritionRecovery: 'Wash foliage gently and apply foliar NPK 19:19:19 (4 g/L) to restore photosynthesis.',
    prevention: 'Early sticky traps and pruning dense inner branches.',
    treatmentDuration: '2 weeks',
    yield_impact: '15–30% loss due to reduced photosynthesis & fruit staining'
  },

  healthy: {
    id: 'healthy',
    name: 'Healthy Plant',
    pathogenType: 'None (Healthy Foliage)',
    scientificName: 'Vigorous Crop Canopy',
    severity: 'None',
    spreadRisk: 'None',
    affectedCrops: ['All Crops'],
    centroid: { green: 0.80, yellow: 0.08, brown: 0.03, dark: 0.02, white: 0.03, orangeRust: 0.01, edgeContrast: 0.15 },
    symptoms: 'Rich uniform chlorophyll-green foliage across uploaded photos with negligible spotting, powder, or chlorosis.',
    causes: 'Balanced nutrition, proper watering, and effective preventive field hygiene.',
    immediateActions: [
      'No chemical pesticide or fungicide needed right now!',
      'Continue weekly scouting of lower leaves and leaf undersides.'
    ],
    pesticides: [],
    organicSolutions: [
      'Preventive Neem oil 1500 ppm (3 ml / liter) once every 15 days keeps pests away',
      'Maintain sticky traps (5–8/acre) for early pest warning'
    ],
    nutritionRecovery: 'Follow standard stage-wise NPK and micronutrient schedule.',
    prevention: 'Keep proper spacing, morning irrigation, and clean field borders.',
    treatmentDuration: 'No treatment required',
    yield_impact: 'Optimal healthy yield expected'
  }
};

module.exports = {
  TRAINED_DISEASES
};
