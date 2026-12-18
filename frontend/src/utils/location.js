/**
 * Acquires the most accurate browser geolocation available within maxWaitMs.
 * Uses watchPosition so laptops/phones that emit a coarse initial Wi-Fi fix
 * can refine to a tighter GPS/high-accuracy fix before resolving.
 */
export function getBestCurrentPosition({ maxWaitMs = 3500, targetAccuracyM = 80 } = {}) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }

    let bestPos = null;
    let settled = false;
    let watchId = null;
    let timer = null;

    const finish = (err) => {
      if (settled) return;
      settled = true;
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      if (timer) clearTimeout(timer);
      if (bestPos) {
        resolve(bestPos);
      } else {
        reject(err || new Error('Unable to obtain location'));
      }
    };

    timer = setTimeout(() => {
      finish(new Error('Location timeout'));
    }, maxWaitMs);

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (!bestPos || pos.coords.accuracy < bestPos.coords.accuracy) {
          bestPos = pos;
        }
        if (pos.coords.accuracy <= targetAccuracyM) {
          finish();
        }
      },
      (err) => {
        if (!bestPos) {
          finish(err);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: maxWaitMs,
        maximumAge: 0
      }
    );
  });
}

export function formatAccuracyBadge(accuracyMeters) {
  if (typeof accuracyMeters !== 'number' || Number.isNaN(accuracyMeters)) {
    return null;
  }
  if (accuracyMeters <= 120) {
    return `±${Math.round(accuracyMeters)} m (High Accuracy)`;
  }
  if (accuracyMeters < 1000) {
    return `±${Math.round(accuracyMeters)} m (Wi-Fi/Network)`;
  }
  return `±${(accuracyMeters / 1000).toFixed(1)} km (Coarse Network)`;
}
