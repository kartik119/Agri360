import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';
import { diseaseAPI } from '../utils/api';

const PHOTO_SLOTS = [
  { id: 0, title: 'Upper Leaf', hint: 'Top surface in daylight', icon: '🍃' },
  { id: 1, title: 'Leaf Underside', hint: 'Reveals rust & mildew', icon: '🔍' },
  { id: 2, title: 'Close-Up Spot', hint: 'Zoom on lesion / stem', icon: '🔬' },
  { id: 3, title: 'Whole Plant', hint: 'Canopy & wilting view', icon: '🌿' }
];

const CROP_OPTIONS = [
  '',
  'Tomato',
  'Potato',
  'Paddy (Rice)',
  'Red Gram (Tur Dal)',
  'Cotton',
  'Chilli',
  'Soybean',
  'Groundnut',
  'Wheat',
  'Maize',
  'Onion',
  'Cucumber',
  'Banana',
  'Mango',
  'Bengal Gram (Chana)',
  'Other'
];

const CUE_OPTIONS = [
  { id: 'yellowing', label: 'Yellowing Leaves' },
  { id: 'brown_spots', label: 'Brown / Target Spots' },
  { id: 'white_powder', label: 'White Powdery Coating' },
  { id: 'orange_rust', label: 'Orange / Rust Pustules' },
  { id: 'water_soaked', label: 'Water-Soaked Dark Patches' },
  { id: 'black_soot', label: 'Black Sooty Film' },
  { id: 'curling_wilting', label: 'Leaf Curling / Wilting' }
];

const PLANT_KEYWORDS = [
  'plant', 'leaf', 'flower', 'tree', 'pot', 'fruit', 'vegetable', 'grass', 'garden',
  'daisy', 'rose', 'crop', 'agriculture', 'produce', 'greenhouse', 'strawberry', 'lemon',
  'orange', 'apple', 'banana', 'corn', 'wheat', 'bell pepper', 'cucumber', 'cabbage',
  'broccoli', 'mushroom', 'fig', 'pomegranate', 'ear', 'head cabbage', 'zucchini',
  'acorn squash', 'butternut', 'hay', 'rapeseed', 'vine', 'herb', 'fern', 'moss', 'shrub'
];

/**
 * Extracts normalized HSV/RGB & lesion-edge features from an image element on canvas.
 */
function extractLeafFeatureVector(imageElement) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const scale = Math.min(1, 220 / Math.max(imageElement.width, imageElement.height));
  const w = Math.max(1, Math.floor(imageElement.width * scale));
  const h = Math.max(1, Math.floor(imageElement.height * scale));
  canvas.width = w;
  canvas.height = h;
  ctx.drawImage(imageElement, 0, 0, w, h);

  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;

  let leafPixels = 0;
  let green = 0;
  let yellow = 0;
  let brown = 0;
  let dark = 0;
  let white = 0;
  let orangeRust = 0;
  let edgeTransitions = 0;
  let prevBucket = -1;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 50) continue;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    const sat = max === 0 ? 0 : delta / max;
    const val = max / 255;

    // Hue in degrees 0..360
    let hue = 0;
    if (delta > 0) {
      if (max === r) hue = 60 * (((g - b) / delta) % 6);
      else if (max === g) hue = 60 * ((b - r) / delta + 2);
      else hue = 60 * ((r - g) / delta + 4);
      if (hue < 0) hue += 360;
    }

    // Skip neutral bright background (> 0.90 value & low sat), keep powdery/black soot if on leaf
    if (val > 0.92 && sat < 0.12) continue;

    leafPixels++;
    let bucket = 0;

    if (val < 0.22) {
      // Dark necrotic / black soot / shadow lesions
      dark++;
      bucket = 1;
    } else if (sat < 0.18 && val >= 0.58 && val <= 0.92) {
      // Powdery white / pale gray mildew coating
      white++;
      bucket = 2;
    } else if (hue >= 70 && hue <= 165 && g >= r * 0.95 && g > b) {
      // Healthy chlorophyll green
      green++;
      bucket = 3;
    } else if (hue >= 42 && hue < 70 && sat >= 0.2) {
      // Yellowing / chlorosis
      yellow++;
      bucket = 4;
    } else if (hue >= 12 && hue < 42 && val >= 0.35 && sat >= 0.35) {
      // Orange / rusty pustules vs lighter brown
      if (r > g * 1.45 && b < 85) {
        orangeRust++;
        bucket = 5;
      } else {
        brown++;
        bucket = 6;
      }
    } else if (r > g && r > b) {
      brown++;
      bucket = 6;
    } else {
      green++;
      bucket = 3;
    }

    if (prevBucket !== -1 && bucket !== prevBucket) {
      edgeTransitions++;
    }
    prevBucket = bucket;
  }

  const denom = Math.max(1, leafPixels);
  const edgeContrast = Math.min(1, (edgeTransitions / denom) * 4.5);

  return {
    green: Number((green / denom).toFixed(3)),
    yellow: Number((yellow / denom).toFixed(3)),
    brown: Number((brown / denom).toFixed(3)),
    dark: Number((dark / denom).toFixed(3)),
    white: Number((white / denom).toFixed(3)),
    orangeRust: Number((orangeRust / denom).toFixed(3)),
    edgeContrast: Number(edgeContrast.toFixed(3))
  };
}

const DiseaseDetection = () => {
  const navigate = useNavigate();

  const [slots, setSlots] = useState([null, null, null, null]); // each: { file, preview, name }
  const [cropName, setCropName] = useState('');
  const [observedCues, setObservedCues] = useState([]);
  const [catalog, setCatalog] = useState({ totalTrainedProfiles: 17, diseases: [] });
  const [result, setResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [model, setModel] = useState(null);
  const [modelLoading, setModelLoading] = useState(true);

  // Live Camera Studio State
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraTargetSlot, setCameraTargetSlot] = useState(null); // null = next empty slot
  const [facingMode, setFacingMode] = useState('environment');
  const [cameraError, setCameraError] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    diseaseAPI
      .getCatalog()
      .then((res) => {
        if (res.data) setCatalog(res.data);
      })
      .catch(() => {});

    const loadModel = async () => {
      try {
        await tf.ready();
        const loadedModel = await mobilenet.load();
        setModel(loadedModel);
      } catch (err) {
        console.warn('MobileNet model could not load, proceeding with pixel-feature classifier.', err);
      } finally {
        setModelLoading(false);
      }
    };
    loadModel();
  }, []);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
  }, []);

  const startCameraStream = useCallback(
    async (mode = facingMode) => {
      stopCameraStream();
      setCameraError('');
      setCameraReady(false);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Live camera is not supported in this browser context. Use HTTPS/localhost or upload photos from your device.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraReady(true);
        }
      } catch (err) {
        setCameraError(
          err?.name === 'NotAllowedError'
            ? 'Camera permission was blocked. Please allow camera access in your browser address bar and try again.'
            : 'Could not access your camera. Make sure no other app is using the webcam.'
        );
      }
    },
    [facingMode, stopCameraStream]
  );

  useEffect(() => {
    if (cameraOpen) {
      startCameraStream(facingMode);
    } else {
      stopCameraStream();
    }
    return () => stopCameraStream();
  }, [cameraOpen, facingMode, startCameraStream, stopCameraStream]);

  const openCameraForSlot = (slotIdx = null) => {
    setCameraTargetSlot(slotIdx);
    setCameraOpen(true);
  };

  const closeCamera = () => {
    setCameraOpen(false);
    setCameraTargetSlot(null);
    stopCameraStream();
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const targetIndex =
          cameraTargetSlot !== null
            ? cameraTargetSlot
            : slots.findIndex((s) => s === null);

        const finalIdx = targetIndex === -1 ? 3 : targetIndex;
        const file = new File([blob], `camera-leaf-${finalIdx + 1}-${Date.now()}.jpg`, {
          type: 'image/jpeg'
        });
        const preview = URL.createObjectURL(blob);

        setSlots((prev) => {
          const next = [...prev];
          next[finalIdx] = { file, preview, name: file.name };
          return next;
        });
        setResult(null);
        setError('');

        if (cameraTargetSlot !== null) {
          closeCamera();
        }
      },
      'image/jpeg',
      0.92
    );
  };

  const setSlotFile = (slotIndex, file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const preview = URL.createObjectURL(file);
    setSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = { file, preview, name: file.name };
      return next;
    });
    setResult(null);
    setError('');
  };

  const handleMultiFileSelect = (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    setSlots((prev) => {
      const next = [...prev];
      let fileIdx = 0;
      // Fill empty slots first, then overwrite from slot 0 if needed
      for (let i = 0; i < 4 && fileIdx < files.length; i++) {
        if (!next[i]) {
          next[i] = {
            file: files[fileIdx],
            preview: URL.createObjectURL(files[fileIdx]),
            name: files[fileIdx].name
          };
          fileIdx++;
        }
      }
      for (let i = 0; i < 4 && fileIdx < files.length; i++) {
        next[i] = {
          file: files[fileIdx],
          preview: URL.createObjectURL(files[fileIdx]),
          name: files[fileIdx].name
        };
        fileIdx++;
      }
      return next;
    });
    setResult(null);
    setError('');
  };

  const removeSlot = (slotIndex) => {
    setSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = null;
      return next;
    });
    setResult(null);
  };

  const toggleCue = (cueId) => {
    setObservedCues((prev) =>
      prev.includes(cueId) ? prev.filter((c) => c !== cueId) : [...prev, cueId]
    );
  };

  const uploadedCount = slots.filter(Boolean).length;
  const nextCameraIndex =
    cameraTargetSlot !== null
      ? cameraTargetSlot
      : slots.findIndex((s) => s === null) === -1
      ? 3
      : slots.findIndex((s) => s === null);

  const analyzeAllPhotos = async () => {
    if (uploadedCount === 0) {
      setError('Please upload at least 1 leaf photo (3–4 angles recommended for best accuracy).');
      return;
    }

    setAnalyzing(true);
    setError('');

    try {
      const photoPayloads = [];

      for (let idx = 0; idx < slots.length; idx++) {
        const slot = slots[idx];
        if (!slot) continue;

        const imgEl = document.createElement('img');
        imgEl.src = slot.preview;
        imgEl.crossOrigin = 'anonymous';
        await new Promise((resolve, reject) => {
          imgEl.onload = resolve;
          imgEl.onerror = reject;
        });

        let mobilenetLabels = [];
        if (model) {
          const preds = await model.classify(imgEl);
          mobilenetLabels = preds.map((p) => p.className);
          const isPlant = preds.some((p) =>
            PLANT_KEYWORDS.some((kw) => p.className.toLowerCase().includes(kw))
          );

          if (!isPlant) {
            // Also check if leaf green/yellow ratio is clearly foliage before rejecting
            const quickFeatures = extractLeafFeatureVector(imgEl);
            if (quickFeatures.green + quickFeatures.yellow < 0.35) {
              setError(
                `Photo ${idx + 1} (${PHOTO_SLOTS[idx].title}) does not look like a plant leaf or crop. Please replace it with a clear plant photo.`
              );
              setAnalyzing(false);
              return;
            }
          }
        }

        const features = extractLeafFeatureVector(imgEl);
        photoPayloads.push({
          angle: PHOTO_SLOTS[idx].title,
          features,
          mobilenetLabels
        });
      }

      const res = await diseaseAPI.analyzePhotos({
        photos: photoPayloads,
        cropName,
        observedCues
      });

      setResult(res.data);
    } catch (err) {
      console.error('Multi-photo analysis failed:', err);
      setError(
        err.response?.data?.msg ||
          'Analysis failed. Please check that images are clear plant photos and try again.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const resetAll = () => {
    setSlots([null, null, null, null]);
    setResult(null);
    setError('');
    setObservedCues([]);
  };

  return (
    <div className="container page-shell">
      {/* Header */}
      <div className="disease-page-header">
        <div className="header-content-disease">
          <div className="header-icon-disease">🔬</div>
          <div>
            <h1>Multi-Photo AI Crop Disease Diagnosis</h1>
            <p>
              Upload 3–4 angles of your affected crop for trained multi-feature diagnosis, immediate field actions, chemical &amp; organic treatments, and recovery plans.
            </p>
          </div>
        </div>
        <div className="stats-row">
          <div className="stat-item-disease">
            <span className="stat-number">{catalog.totalTrainedProfiles || 17}</span>
            <span className="stat-label">Trained Disease Profiles</span>
          </div>
          <div className="stat-item-disease">
            <span className="stat-number">Up to 4</span>
            <span className="stat-label">Multi-Angle Photos</span>
          </div>
          <div className="stat-item-disease">
            <span className="stat-number">Full Protocol</span>
            <span className="stat-label">Dosage, Organic &amp; Recovery</span>
          </div>
        </div>
      </div>

      <div className="disease-main-layout">
        {/* Left: 4-Slot Multi-Photo Upload + Crop Context */}
        <div className="disease-upload-section">
          <div className="upload-card-modern">
            <div className="upload-header-flex">
              <h3 className="upload-title" style={{ marginBottom: 0 }}>
                📸 Capture or Upload 3–4 Photos ({uploadedCount}/4)
              </h3>
              <div className="upload-action-pills">
                <button
                  type="button"
                  className="camera-open-pill"
                  onClick={() => openCameraForSlot(null)}
                >
                  📷 Open Camera
                </button>
                <label className="multi-upload-pill">
                  📁 Upload Files
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMultiFileSelect}
                    hidden
                  />
                </label>
              </div>
            </div>
            <p className="upload-subnote">
              Take 3–4 real photos with your camera (or upload files): upper leaf, underside, close-up spot, and whole plant.
            </p>

            {/* 2x2 Photo Slot Grid */}
            <div className="photo-slots-grid">
              {PHOTO_SLOTS.map((slotMeta, idx) => {
                const slot = slots[idx];
                return (
                  <div
                    key={slotMeta.id}
                    className={`photo-slot-card ${slot ? 'filled' : ''}`}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file) setSlotFile(idx, file);
                    }}
                  >
                    {!slot ? (
                      <div className="photo-slot-empty-wrap">
                        <span className="slot-num">Photo {idx + 1}</span>
                        <span className="slot-icon">{slotMeta.icon}</span>
                        <strong>{slotMeta.title}</strong>
                        <span className="slot-hint">{slotMeta.hint}</span>
                        <div className="slot-mini-actions">
                          <button
                            type="button"
                            className="slot-mini-btn cam"
                            onClick={() => openCameraForSlot(idx)}
                          >
                            📷 Camera
                          </button>
                          <label className="slot-mini-btn file">
                            📁 File
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => setSlotFile(idx, e.target.files?.[0])}
                              hidden
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <div className="slot-preview-box">
                        <img src={slot.preview} alt={slotMeta.title} />
                        <span className="slot-corner-label">{slotMeta.title}</span>
                        <button
                          type="button"
                          className="slot-remove-btn"
                          onClick={() => removeSlot(idx)}
                          aria-label={`Remove ${slotMeta.title}`}
                        >
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Crop Selection & Symptom Cues */}
            <div className="disease-context-form">
              <div className="admin-field" style={{ marginBottom: '12px' }}>
                <label htmlFor="disease-crop-select">🌱 Which Crop Is This? (Improves Accuracy)</label>
                <select
                  id="disease-crop-select"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                >
                  <option value="">Select Crop (Optional)</option>
                  {CROP_OPTIONS.filter(Boolean).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label>🔍 What Symptoms Do You See With Naked Eyes? (Optional)</label>
                <div className="cue-chips-grid">
                  {CUE_OPTIONS.map((cue) => (
                    <button
                      key={cue.id}
                      type="button"
                      className={`quick-chip ${observedCues.includes(cue.id) ? 'active' : ''}`}
                      onClick={() => toggleCue(cue.id)}
                    >
                      {observedCues.includes(cue.id) ? '✓ ' : ''}
                      {cue.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="error-message" style={{ marginTop: '14px', marginBottom: 0 }}>
                {error}
              </div>
            )}

            <div className="analyze-actions-row">
              <button
                type="button"
                onClick={analyzeAllPhotos}
                className="analyze-button-modern"
                disabled={analyzing || uploadedCount === 0}
              >
                {analyzing ? (
                  <>
                    <span className="spinner" />
                    Analyzing {uploadedCount} Photo{uploadedCount > 1 ? 's' : ''}...
                  </>
                ) : modelLoading ? (
                  <>
                    <span className="spinner" />
                    Loading Plant AI...
                  </>
                ) : (
                  <>🔬 Diagnose From {uploadedCount || '3–4'} Photo{uploadedCount === 1 ? '' : 's'}</>
                )}
              </button>

              {uploadedCount > 0 && (
                <button type="button" className="prices-reset-btn" onClick={resetAll}>
                  Clear
                </button>
              )}
            </div>

            {uploadedCount > 0 && uploadedCount < 3 && !result && (
              <p className="upload-tip-note">
                💡 Tip: Adding {3 - uploadedCount} more angle{3 - uploadedCount > 1 ? 's' : ''} (underside / close-up) increases multi-photo accuracy.
              </p>
            )}
          </div>
        </div>

        {/* Right: Before Analysis (Never Empty!) OR Full Multi-Photo Report */}
        <div className="disease-results-section">
          {!result ? (
            <div className="disease-empty-guide-card">
              <h3>🧠 Trained Multi-Angle Disease Classifier</h3>
              <p className="guide-intro">
                Unlike single-image guesswork, Agri 360 inspects <strong>all 3–4 uploaded angles</strong> together — measuring chlorophyll health, yellowing chlorosis, necrotic lesions, white mildew, orange rust pustules, and dark mold — then matches against <strong>{catalog.totalTrainedProfiles} trained crop disease &amp; nutrient disorder profiles</strong>.
              </p>

              <div className="guide-steps-grid">
                <div className="guide-step-box">
                  <span>1️⃣</span>
                  <strong>Capture 3–4 Angles</strong>
                  <p>Take clear photos of the leaf top, underside, close-up spot, and overall plant.</p>
                </div>
                <div className="guide-step-box">
                  <span>2️⃣</span>
                  <strong>Pick Crop &amp; Cues</strong>
                  <p>Select your crop name and visible signs (e.g., rust dust, white powder, curling).</p>
                </div>
                <div className="guide-step-box">
                  <span>3️⃣</span>
                  <strong>Get Full Field Protocol</strong>
                  <p>Receive immediate actions, exact chemical dosages, organic remedies, and recovery nutrition.</p>
                </div>
              </div>

              {catalog.diseases?.length > 0 && (
                <div className="trained-catalog-preview">
                  <h4>Trained Diseases &amp; Disorders Covered:</h4>
                  <div className="catalog-pills">
                    {catalog.diseases.map((d) => (
                      <span key={d.id} className="catalog-pill">
                        {d.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Header + Confidence */}
              <div className="results-header-card">
                <div className="results-title-row">
                  <div>
                    <span className="verdict-eyebrow">
                      Multi-Photo Analysis • {result.photosAnalyzed} Photo{result.photosAnalyzed > 1 ? 's' : ''} Analyzed
                    </span>
                    <h2 style={{ marginTop: '4px' }}>📊 Complete Agronomy Report</h2>
                  </div>
                  <div className="confidence-indicator">
                    <div
                      className="confidence-circle"
                      style={{
                        background: `conic-gradient(#15803d ${result.confidence * 3.6}deg, #e2ebe5 0deg)`
                      }}
                    >
                      <div className="confidence-inner">{result.confidence}%</div>
                    </div>
                    <span className="confidence-label">Match Score</span>
                  </div>
                </div>

                {/* Multi-Photo Tissue Metrics */}
                {result.multiPhotoMetrics && (
                  <div className="tissue-metrics-bar">
                    <div className="tissue-chip green">
                      🌿 Healthy Green: <strong>{result.multiPhotoMetrics.healthyGreenPct}%</strong>
                    </div>
                    <div className="tissue-chip yellow">
                      💛 Yellowing: <strong>{result.multiPhotoMetrics.chlorosisPct}%</strong>
                    </div>
                    <div className="tissue-chip brown">
                      🟫 Lesions/Spots: <strong>{result.multiPhotoMetrics.necrosisPct}%</strong>
                    </div>
                    <div className="tissue-chip white">
                      ⚪ White Coating: <strong>{result.multiPhotoMetrics.powderyPct}%</strong>
                    </div>
                    <div className="tissue-chip orange">
                      🟠 Rust/Orange: <strong>{result.multiPhotoMetrics.rustPct}%</strong>
                    </div>
                  </div>
                )}

                {result.multiPhotoMetrics?.perPhotoSummary?.length > 0 && (
                  <div className="per-photo-strip">
                    {result.multiPhotoMetrics.perPhotoSummary.map((p) => (
                      <div key={p.slot} className="per-photo-pill">
                        <strong>{p.angle}:</strong> {p.finding} ({p.healthyGreenPct}% green)
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Main Diagnosis Card */}
              <div className="disease-details-card">
                <div className="disease-header-modern">
                  <div className="disease-title-section">
                    <span className="pathogen-badge">{result.disease.pathogenType}</span>
                    <h2>{result.disease.name}</h2>
                    <span className="scientific-name">{result.disease.scientificName}</span>
                  </div>
                  <span className={`severity-tag ${(result.disease.severity || 'medium').toLowerCase()}`}>
                    {result.disease.severity} Risk
                  </span>
                </div>

                {/* Immediate Day 1-2 Actions */}
                {result.disease.immediateActions?.length > 0 && (
                  <div className="immediate-actions-box">
                    <h4>⚡ Immediate Action Plan (Do This Today — Day 1–2)</h4>
                    <ol>
                      {result.disease.immediateActions.map((act, i) => (
                        <li key={i}>{act}</li>
                      ))}
                    </ol>
                  </div>
                )}

                <div className="info-grid">
                  <div className="info-card-modern symptoms">
                    <div className="info-header-modern">
                      <span className="info-icon">🔍</span>
                      <h4>Observed Symptoms</h4>
                    </div>
                    <p>{result.disease.symptoms}</p>
                  </div>

                  <div className="info-card-modern causes">
                    <div className="info-header-modern">
                      <span className="info-icon">🦠</span>
                      <h4>Root Cause &amp; Spread</h4>
                    </div>
                    <p>
                      {result.disease.causes}
                      {result.disease.spreadRisk ? ` Spread risk: ${result.disease.spreadRisk}.` : ''}
                    </p>
                  </div>

                  <div className="info-card-modern affected-crops">
                    <div className="info-header-modern">
                      <span className="info-icon">🌾</span>
                      <h4>Commonly Affected</h4>
                    </div>
                    <div className="crop-tags">
                      {(result.disease.affectedCrops || []).map((crop, i) => (
                        <span key={i} className="crop-tag">
                          {crop}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="info-card-modern impact">
                    <div className="info-header-modern">
                      <span className="info-icon">📉</span>
                      <h4>Yield Impact</h4>
                    </div>
                    <p>{result.disease.yield_impact}</p>
                  </div>
                </div>

                {/* Chemical Treatments */}
                {result.disease.pesticides?.length > 0 && (
                  <div className="treatment-section">
                    <div className="treatment-header-row">
                      <h3 className="section-title" style={{ marginBottom: 0 }}>
                        💊 Recommended Chemical &amp; Dosage Protocol
                      </h3>
                      <button
                        type="button"
                        className="crop-order-btn"
                        style={{ width: 'auto' }}
                        onClick={() => navigate('/order')}
                      >
                        🛒 Order Treatment Inputs →
                      </button>
                    </div>
                    <div className="pesticides-grid" style={{ marginTop: '14px' }}>
                      {result.disease.pesticides.map((pesticide, index) => (
                        <div key={index} className="pesticide-card-modern">
                          <div className="pesticide-header">
                            <span className="pesticide-number">{index + 1}</span>
                            <h5>{pesticide.name}</h5>
                          </div>
                          <div className="pesticide-details">
                            <div className="detail-row">
                              <span className="detail-label">💧 Dosage:</span>
                              <span className="detail-value">{pesticide.dosage}</span>
                            </div>
                            <div className="detail-row">
                              <span className="detail-label">📋 Application:</span>
                              <span className="detail-value">{pesticide.application}</span>
                            </div>
                            <div className="detail-row">
                              <span className="detail-label">⏰ Timing:</span>
                              <span className="detail-value">{pesticide.timing}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="treatment-duration">
                      ⏱️ Expected Recovery Window: <strong>{result.disease.treatmentDuration}</strong>
                    </div>
                  </div>
                )}

                {/* Organic & Bio-Control */}
                {result.disease.organicSolutions?.length > 0 && (
                  <div className="organic-section">
                    <h3 className="section-title">🌿 Organic &amp; Bio-Control Remedies</h3>
                    <div className="organic-grid">
                      {result.disease.organicSolutions.map((solution, index) => (
                        <div key={index} className="organic-item">
                          <span className="organic-bullet">🌱</span>
                          <span>{solution}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Nutrition Recovery */}
                {result.disease.nutritionRecovery && (
                  <div className="nutrition-recovery-box">
                    <h4>🧪 Plant Recovery &amp; Nutrition Booster</h4>
                    <p>{result.disease.nutritionRecovery}</p>
                  </div>
                )}

                {/* Prevention */}
                <div className="prevention-section">
                  <h3 className="section-title">🛡️ Next-Cycle Prevention Plan</h3>
                  <p className="prevention-text">{result.disease.prevention}</p>
                </div>

                {/* Differential Diagnoses */}
                {result.differentialDiagnoses?.length > 0 && (
                  <div className="differential-section">
                    <h4>🔎 Other Possible Lookalikes (Double-Check These)</h4>
                    <div className="differential-grid">
                      {result.differentialDiagnoses.map((alt) => (
                        <div key={alt.id} className="differential-card">
                          <div className="diff-top">
                            <strong>{alt.name}</strong>
                            <span>{alt.confidence}%</span>
                          </div>
                          <p>{alt.symptoms}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="report-footer">
                  <div className="footer-info">
                    <span>⏰ {result.timestamp}</span>
                    <span>📸 {result.photosAnalyzed} angles analyzed</span>
                  </div>
                  <button type="button" onClick={resetAll} className="new-scan-btn">
                    🔄 Start New Multi-Photo Scan
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {/* Live Camera Capture Studio Modal */}
      {cameraOpen && (
        <div className="camera-modal-overlay" role="dialog" aria-modal="true" aria-label="Live Crop Camera">
          <div className="camera-studio-modal">
            <div className="camera-studio-header">
              <div>
                <h3>📷 Live Crop Camera Studio ({uploadedCount}/4 Captured)</h3>
                <p>
                  Next shot: <strong>Photo {nextCameraIndex + 1} — {PHOTO_SLOTS[nextCameraIndex].title}</strong> ({PHOTO_SLOTS[nextCameraIndex].hint})
                </p>
              </div>
              <button type="button" className="camera-close-btn" onClick={closeCamera} aria-label="Close camera">
                ✕
              </button>
            </div>

            {cameraError ? (
              <div className="error-message" style={{ margin: '16px 0' }}>
                {cameraError}
              </div>
            ) : (
              <div className="camera-viewfinder-wrap">
                <video ref={videoRef} autoPlay playsInline muted className="camera-video-feed" />
                {!cameraReady && <div className="camera-loading-overlay">Starting camera...</div>}
                <div className="camera-guide-frame" />
              </div>
            )}

            {/* Captured Strip Preview */}
            <div className="camera-captured-strip">
              {PHOTO_SLOTS.map((slotMeta, idx) => {
                const s = slots[idx];
                return (
                  <div
                    key={slotMeta.id}
                    className={`camera-thumb-pill ${s ? 'done' : ''} ${
                      nextCameraIndex === idx ? 'current' : ''
                    }`}
                  >
                    {s ? (
                      <>
                        <img src={s.preview} alt={slotMeta.title} />
                        <button
                          type="button"
                          className="thumb-retake-btn"
                          onClick={() => removeSlot(idx)}
                          title="Retake"
                        >
                          ×
                        </button>
                      </>
                    ) : (
                      <span>
                        {idx + 1}. {slotMeta.title}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="camera-studio-controls">
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() =>
                  setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                }
              >
                🔄 Flip Camera
              </button>

              <button
                type="button"
                className="camera-shutter-btn"
                onClick={captureFromCamera}
                disabled={!cameraReady}
              >
                📸 Capture Photo {nextCameraIndex + 1}
              </button>

              <button
                type="button"
                className="admin-btn-primary"
                onClick={closeCamera}
              >
                {uploadedCount >= 3
                  ? `✅ Use ${uploadedCount} Photos`
                  : uploadedCount > 0
                  ? `Done (${uploadedCount}/4)`
                  : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiseaseDetection;
