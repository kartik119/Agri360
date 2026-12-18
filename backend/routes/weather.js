const express = require('express');
const router = express.Router();
const axios = require('axios');
const https = require('https');

// Force IPv4 to avoid Windows/Node IPv6 DNS timeouts on Open-Meteo
const ipv4Agent = new https.Agent({ family: 4 });

const CITY_ALIASES = {
  banglore: 'Bengaluru',
  bangalore: 'Bengaluru',
  bombay: 'Mumbai',
  calcutta: 'Kolkata',
  madras: 'Chennai',
  poona: 'Pune',
  baroda: 'Vadodara',
  trivandrum: 'Thiruvananthapuram',
  mysore: 'Mysuru',
  mangalore: 'Mangaluru',
  cochin: 'Kochi',
  benares: 'Varanasi',
  cawnpore: 'Kanpur',
  gauhati: 'Guwahati',
  vizag: 'Visakhapatnam',
  pondicherry: 'Puducherry',
  simla: 'Shimla',
  gurgaon: 'Gurugram'
};

function normalizeCityQuery(raw) {
  const cleaned = String(raw || '').trim();
  const alias = CITY_ALIASES[cleaned.toLowerCase()];
  return alias || cleaned;
}

function describeWmoCode(code, isDay = 1) {
  const map = {
    0: { main: 'Clear', description: isDay ? 'clear sky' : 'clear night' },
    1: { main: 'Clear', description: 'mainly clear' },
    2: { main: 'Clouds', description: 'partly cloudy' },
    3: { main: 'Clouds', description: 'overcast clouds' },
    45: { main: 'Mist', description: 'foggy conditions' },
    48: { main: 'Mist', description: 'depositing rime fog' },
    51: { main: 'Drizzle', description: 'light drizzle' },
    53: { main: 'Drizzle', description: 'moderate drizzle' },
    55: { main: 'Drizzle', description: 'dense drizzle' },
    56: { main: 'Drizzle', description: 'light freezing drizzle' },
    57: { main: 'Drizzle', description: 'dense freezing drizzle' },
    61: { main: 'Rain', description: 'slight rain' },
    63: { main: 'Rain', description: 'moderate rain' },
    65: { main: 'Rain', description: 'heavy rain' },
    66: { main: 'Rain', description: 'light freezing rain' },
    67: { main: 'Rain', description: 'heavy freezing rain' },
    71: { main: 'Snow', description: 'slight snowfall' },
    73: { main: 'Snow', description: 'moderate snowfall' },
    75: { main: 'Snow', description: 'heavy snowfall' },
    77: { main: 'Snow', description: 'snow grains' },
    80: { main: 'Rain', description: 'slight rain showers' },
    81: { main: 'Rain', description: 'moderate rain showers' },
    82: { main: 'Rain', description: 'violent rain showers' },
    85: { main: 'Snow', description: 'slight snow showers' },
    86: { main: 'Snow', description: 'heavy snow showers' },
    95: { main: 'Thunderstorm', description: 'thunderstorm' },
    96: { main: 'Thunderstorm', description: 'thunderstorm with slight hail' },
    99: { main: 'Thunderstorm', description: 'thunderstorm with heavy hail' }
  };
  return map[code] || { main: 'Clear', description: 'fair weather' };
}

function buildFarmingAdvice(current, todayDaily) {
  const tips = [];
  const temp = current.temperature_2m;
  const humidity = current.relative_humidity_2m;
  const windKmh = current.wind_speed_10m;
  const rainProb = todayDaily?.precipitation_probability_max ?? 0;

  if (rainProb >= 60 || current.precipitation > 0) {
    tips.push('Rain expected — postpone pesticide/fertilizer spraying and ensure field drainage.');
  } else if (windKmh > 18) {
    tips.push('High wind speed — avoid foliar spraying to prevent chemical drift.');
  } else {
    tips.push('Calm wind & low rain risk — favorable window for spraying and field operations.');
  }

  if (temp >= 34) {
    tips.push('High heat — schedule irrigation in early morning or late evening to reduce evaporation.');
  } else if (humidity >= 82) {
    tips.push('High humidity — monitor crops closely for fungal diseases like blight or mildew.');
  } else {
    tips.push('Comfortable temperature and humidity for active crop growth.');
  }

  return tips;
}

async function fetchOpenMeteoWeather(lat, lon, meta) {
  const url = 'https://api.open-meteo.com/v1/forecast';
  const response = await axios.get(url, {
    httpsAgent: ipv4Agent,
    timeout: 9000,
    params: {
      latitude: lat,
      longitude: lon,
      current:
        'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m',
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,uv_index_max',
      timezone: 'auto',
      forecast_days: 5
    }
  });

  const data = response.data;
  const current = data.current || {};
  const daily = data.daily || {};
  const wmo = describeWmoCode(current.weather_code, current.is_day);

  const forecastDays = (daily.time || []).map((date, idx) => {
    const codeInfo = describeWmoCode(daily.weather_code?.[idx], 1);
    return {
      date,
      tempMax: Math.round(daily.temperature_2m_max?.[idx] ?? 0),
      tempMin: Math.round(daily.temperature_2m_min?.[idx] ?? 0),
      precipSum: daily.precipitation_sum?.[idx] ?? 0,
      precipProb: daily.precipitation_probability_max?.[idx] ?? 0,
      uvMax: daily.uv_index_max?.[idx] ?? 0,
      sunrise: daily.sunrise?.[idx] || null,
      sunset: daily.sunset?.[idx] || null,
      condition: codeInfo.description,
      main: codeInfo.main
    };
  });

  const windMs = Math.round(((current.wind_speed_10m ?? 0) / 3.6) * 10) / 10;

  return {
    name: meta.name,
    location: {
      name: meta.name,
      region: meta.region || '',
      country: meta.country || '',
      latitude: Number(lat),
      longitude: Number(lon),
      timezone: data.timezone || '',
      sourceType: meta.sourceType || 'search'
    },
    main: {
      temp: Math.round((current.temperature_2m ?? 0) * 10) / 10,
      feels_like: Math.round((current.apparent_temperature ?? current.temperature_2m ?? 0) * 10) / 10,
      humidity: Math.round(current.relative_humidity_2m ?? 0),
      pressure: Math.round(current.surface_pressure ?? 1013),
      temp_min: forecastDays[0]?.tempMin ?? null,
      temp_max: forecastDays[0]?.tempMax ?? null
    },
    weather: [
      {
        main: wmo.main,
        description: wmo.description,
        code: current.weather_code ?? 0,
        isDay: current.is_day ?? 1
      }
    ],
    wind: {
      speed: windMs,
      speedKmh: Math.round((current.wind_speed_10m ?? 0) * 10) / 10,
      deg: current.wind_direction_10m ?? 0
    },
    extra: {
      precipitation: current.precipitation ?? 0,
      cloudCover: current.cloud_cover ?? 0,
      uvIndex: forecastDays[0]?.uvMax ?? 0,
      rainProbability: forecastDays[0]?.precipProb ?? 0,
      sunrise: forecastDays[0]?.sunrise || null,
      sunset: forecastDays[0]?.sunset || null
    },
    daily: forecastDays,
    farmingAdvice: buildFarmingAdvice(current, forecastDays[0]),
    source: 'Open-Meteo Live Weather',
    fetchedAt: current.time || new Date().toISOString()
  };
}

async function geocodeCity(query) {
  const normalized = normalizeCityQuery(query);
  const results = [];
  const seen = new Set();

  // 1) Nominatim (supports exact Indian localities, crosses, villages, pin codes)
  try {
    const nomRes = await axios.get('https://nominatim.openstreetmap.org/search', {
      httpsAgent: ipv4Agent,
      timeout: 7000,
      headers: { 'User-Agent': 'Agri360-App/1.0' },
      params: {
        q: normalized,
        format: 'jsonv2',
        addressdetails: 1,
        limit: 5
      }
    });

    (nomRes.data || []).forEach((item) => {
      const a = item.address || {};
      const primaryName =
        item.name ||
        a.junction ||
        a.neighbourhood ||
        a.suburb ||
        a.village ||
        a.town ||
        a.city ||
        item.display_name?.split(',')[0]?.trim();
      const regionParts = [
        a.city || a.town || a.state_district || a.county,
        a.state
      ].filter((v, idx, arr) => v && v !== primaryName && arr.indexOf(v) === idx);

      const lat = parseFloat(item.lat);
      const lon = parseFloat(item.lon);
      const dedupeKey = `${primaryName?.toLowerCase()}-${lat.toFixed(2)}-${lon.toFixed(2)}`;
      if (primaryName && !seen.has(dedupeKey)) {
        seen.add(dedupeKey);
        results.push({
          id: `nom-${item.place_id}`,
          name: primaryName,
          admin1: regionParts.join(', '),
          country: a.country || '',
          postcode: a.postcode || '',
          latitude: lat,
          longitude: lon
        });
      }
    });
  } catch (err) {
    console.error('Nominatim forward geocode warning:', err.message);
  }

  // 2) Open-Meteo Geocoding (fast city-level fallback/supplement)
  try {
    const res = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      httpsAgent: ipv4Agent,
      timeout: 6000,
      params: {
        name: normalized,
        count: 5,
        language: 'en',
        format: 'json'
      }
    });
    (res.data?.results || []).forEach((r) => {
      const dedupeKey = `${r.name?.toLowerCase()}-${Number(r.latitude).toFixed(2)}-${Number(r.longitude).toFixed(2)}`;
      if (!seen.has(dedupeKey)) {
        seen.add(dedupeKey);
        results.push(r);
      }
    });
  } catch (err) {
    console.error('Open-Meteo geocode warning:', err.message);
  }

  return results;
}

async function reverseGeocode(lat, lon) {
  // 1) Nominatim high-detail reverse geocoding for exact neighborhood/village/cross
  try {
    const nomRes = await axios.get('https://nominatim.openstreetmap.org/reverse', {
      httpsAgent: ipv4Agent,
      timeout: 7000,
      headers: { 'User-Agent': 'Agri360-App/1.0' },
      params: {
        lat,
        lon,
        format: 'jsonv2',
        addressdetails: 1,
        zoom: 18
      }
    });
    const d = nomRes.data || {};
    const a = d.address || {};
    const exactLocal =
      a.village ||
      a.town ||
      a.suburb ||
      a.neighbourhood ||
      a.quarter ||
      a.hamlet ||
      a.city_district ||
      a.city ||
      d.name;

    if (exactLocal) {
      const regionParts = [
        a.village && a.village !== exactLocal ? a.village : null,
        a.city || a.town || a.state_district || a.county,
        a.state
      ].filter((v, idx, arr) => v && v !== exactLocal && arr.indexOf(v) === idx);

      return {
        name: exactLocal,
        region: regionParts.join(', '),
        country: a.country || ''
      };
    }
  } catch (err) {
    console.error('Nominatim reverse geocode warning:', err.message);
  }

  // 2) Fallback to BigDataCloud
  try {
    const res = await axios.get('https://api.bigdatacloud.net/data/reverse-geocode-client', {
      httpsAgent: ipv4Agent,
      timeout: 6000,
      params: {
        latitude: lat,
        longitude: lon,
        localityLanguage: 'en'
      }
    });
    const d = res.data || {};
    return {
      name: d.locality || d.city || d.principalSubdivision || 'Your Location',
      region: d.principalSubdivision || '',
      country: d.countryName || ''
    };
  } catch {
    return { name: 'Current Location', region: '', country: '' };
  }
}

// GET /api/weather/suggest?q=ben - City autocomplete suggestions
router.get('/suggest', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    return res.json({ suggestions: [] });
  }
  try {
    const results = await geocodeCity(q);
    const suggestions = results.map((r) => ({
      id: r.id,
      name: r.name,
      region: r.admin1 || '',
      country: r.country || '',
      latitude: r.latitude,
      longitude: r.longitude
    }));
    res.json({ suggestions });
  } catch (err) {
    console.error('Weather suggest error:', err.message);
    res.json({ suggestions: [] });
  }
});

// GET /api/weather/coords?lat=..&lon=.. - Exact GPS coordinates weather
router.get('/coords', async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lon = parseFloat(req.query.lon);
  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return res.status(400).json({ msg: 'Valid latitude and longitude are required' });
  }

  try {
    const customName = req.query.label ? String(req.query.label).trim() : '';
    const place = customName
      ? {
          name: customName,
          region: String(req.query.region || ''),
          country: String(req.query.country || ''),
          sourceType: 'search'
        }
      : { ...(await reverseGeocode(lat, lon)), sourceType: 'gps' };

    const weather = await fetchOpenMeteoWeather(lat, lon, place);
    res.json(weather);
  } catch (err) {
    console.error('Weather coords error:', err.message);
    res.status(500).json({ msg: 'Failed to fetch live weather for your coordinates' });
  }
});

// GET /api/weather/auto - IP-based automatic location weather (fallback when GPS not yet granted)
router.get('/auto', async (req, res) => {
  try {
    const ipRes = await axios.get('https://ipwho.is/', {
      httpsAgent: ipv4Agent,
      timeout: 6000
    });
    const d = ipRes.data || {};
    const lat = d.latitude || 12.9719;
    const lon = d.longitude || 77.5937;
    const weather = await fetchOpenMeteoWeather(lat, lon, {
      name: d.city || 'Bengaluru',
      region: d.region || '',
      country: d.country || '',
      sourceType: 'ip'
    });
    res.json(weather);
  } catch (err) {
    console.error('Weather auto-location error:', err.message);
    res.status(500).json({ msg: 'Failed to auto-detect regional weather' });
  }
});

// GET /api/weather/:city - Accurate city search weather
router.get('/:city', async (req, res) => {
  try {
    const city = String(req.params.city || '').trim();
    if (!city) {
      return res.status(400).json({ msg: 'Please enter a city name' });
    }

    const matches = await geocodeCity(city);
    if (!matches || matches.length === 0) {
      return res.status(404).json({
        msg: `Could not find "${city}". Please check the spelling or pick a city from suggestions.`
      });
    }

    const best = matches[0];
    const weather = await fetchOpenMeteoWeather(best.latitude, best.longitude, {
      name: best.name,
      region: best.admin1 || '',
      country: best.country || '',
      sourceType: 'search'
    });
    res.json(weather);
  } catch (err) {
    console.error('Weather search error:', err.message);
    res.status(500).json({ msg: 'Error fetching live weather data. Please try again.' });
  }
});

module.exports = router;
