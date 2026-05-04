import axios from 'axios';


const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';

export function wmoToCondition(code) {
  if (code === 0) return 'sunny';
  if (code >= 1 && code <= 3) return 'partly_cloudy';
  if (code === 45 || code === 48) return 'foggy';
  if (code >= 51 && code <= 57) return 'rainy';
  if (code >= 61 && code <= 67) return 'rainy';
  if (code >= 71 && code <= 77) return 'snowy';
  if (code >= 80 && code <= 82) return 'rainy';
  if (code >= 95 && code <= 99) return 'stormy';
  if (code === 56 || code === 57 || code === 66 || code === 67) return 'snowy';
  if (code >= 40 && code <= 49) return 'cloudy';
  return 'cloudy';
}

function uniqueOrderedPhrases(phrases) {
  const seen = new Set();
  const out = [];
  for (const p of phrases) {
    const key = p.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
}

/** When daily rows are missing, fall back to “right now” only. */
function packingFallbackFromCurrent(condition) {
  const base = ['Comfortable walking shoes', 'Reusable water bottle', 'Light daypack'];
  if (condition === 'rainy' || condition === 'stormy') return [...base, 'Packable rain jacket or travel umbrella', 'Quick-dry layers'];
  if (condition === 'snowy') return [...base, 'Warm layers', 'Gloves and warm hat'];
  if (condition === 'sunny' || condition === 'partly_cloudy') return [...base, 'Sunscreen (SPF 30+)', 'Sunglasses'];
  return base;
}

/**
 * Builds packing ideas from the full outlook (conditions, temps, precip, UV, wind).
 * Only adds items when the 14-day pattern crosses sensible thresholds.
 */
function packingHintsFromOutlook(forecast, current) {
  if (!forecast.length) {
    return packingFallbackFromCurrent(current.condition);
  }

  const anyDay = (fn) => forecast.some(fn);
  const countDays = (fn) => forecast.filter(fn).length;
  const totalPrecip = forecast.reduce((a, d) => a + d.precipitationMm, 0);
  const minLow = Math.min(...forecast.map((d) => d.minTempC));
  const maxHigh = Math.max(...forecast.map((d) => d.maxTempC));
  const maxUv = Math.max(0, ...forecast.map((d) => d.uvIndexMax));
  const maxWind = Math.max(0, ...forecast.map((d) => d.windMaxKph));

  const rainOrStorm = (d) => d.condition === 'rainy' || d.condition === 'stormy';
  const wetLean = (d) => d.precipitationMm >= 1.5 || rainOrStorm(d);
  const clearish = (d) => d.condition === 'sunny' || d.condition === 'partly_cloudy';

  const out = [];

  out.push(
    'Comfortable walking shoes',
    'Reusable water bottle',
    'Light daypack or small crossbody for day trips'
  );

  if (forecast.some((d) => d.maxTempC - d.minTempC >= 14)) {
    out.push('Layering pieces for big day–night temperature swings');
  }

  if (minLow <= 14) {
    out.push('Light sweater, fleece, or cardigan for cooler mornings');
  }
  if (minLow <= 8) {
    out.push('Warm coat or insulated jacket for cold spells');
  }
  if (minLow <= 0) {
    out.push('Thermal base layer, gloves, scarf, and warm hat for freezing conditions');
  }

  if (maxHigh >= 27) {
    out.push('Breathable tops and loose bottoms for hot afternoons');
  }
  if (maxHigh >= 32) {
    out.push('Extra water and shade breaks — several days peak very warm');
  }
  if (anyDay((d) => d.maxTempC >= 26 && d.minTempC <= 16)) {
    out.push('Light wrap for cool evenings after warm days');
  }

  if (anyDay(rainOrStorm) || countDays((d) => d.precipitationMm >= 2) >= 2 || totalPrecip >= 8) {
    out.push('Packable rain jacket or compact travel umbrella');
    out.push('Quick-dry shirt or an extra top layer');
  }
  if (countDays(wetLean) >= 4 || totalPrecip >= 25 || countDays(rainOrStorm) >= 3) {
    out.push('Water-friendly shoes or a spare pair of dry socks');
  }
  if (anyDay((d) => d.condition === 'stormy')) {
    out.push('Keep outdoor plans flexible — thunderstorms possible on some days');
  }

  if (maxUv >= 5 || maxHigh >= 22 && countDays(clearish) >= 3) {
    out.push('Sunscreen (SPF 30+), sunglasses, and a brimmed hat');
  }
  if (maxUv >= 8) {
    out.push('Very high UV on some days — reapply sunscreen often outdoors');
  }

  if (anyDay((d) => d.condition === 'snowy')) {
    out.push('Insulated boots or shoes with grip for snow or slush');
    out.push('Wool or thermal socks');
  }

  if (anyDay((d) => d.condition === 'foggy')) {
    out.push('Small torch or phone light for low-visibility mornings');
  }

  if (maxWind >= 38) {
    out.push('Windproof or snug outer layer for gusty days');
  }

  if (countDays((d) => d.condition === 'cloudy') >= 10 && !anyDay(rainOrStorm) && totalPrecip < 6) {
    out.push('Light jacket — mostly grey skies with little rain expected');
  }

  return uniqueOrderedPhrases(out).slice(0, 15);
}

function activityScore(params) {
  const mid = (params.maxC + params.minC) / 2;
  let score = 100;
  score -= Math.min(45, params.precipMm * 12);
  if (mid < 2 || mid > 36) score -= 18;
  if (params.wmo >= 95) score -= 28;
  return Math.max(0, Math.min(100, Math.round(score)));
}






















export async function fetchWeatherForecast(params)



{
  const { latitude, longitude, destinationLabel } = params;

  const url =
  `${FORECAST_BASE}?latitude=${latitude}&longitude=${longitude}` +
  `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,uv_index` +
  `&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum,uv_index_max,wind_speed_10m_max` +
  `&timezone=auto&forecast_days=14`;

  const { data } = await axios.get(url, { timeout: 25000 });

  const cur = data.current ?? {};
  const wmo = Number(cur.weather_code ?? 0);
  const condition = wmoToCondition(wmo);

  const current = {
    temperatureC: Number(cur.temperature_2m ?? 0),
    feelsLikeC: Number(cur.apparent_temperature ?? cur.temperature_2m ?? 0),
    humidity: Math.round(Number(cur.relative_humidity_2m ?? 0)),
    windKph: Number(cur.wind_speed_10m ?? 0),
    condition,
    uvIndex: Number(cur.uv_index ?? 0)
  };

  const times = data.daily?.time ?? [];
  const tMax = data.daily?.temperature_2m_max ?? [];
  const tMin = data.daily?.temperature_2m_min ?? [];
  const codes = data.daily?.weather_code ?? [];
  const precips = data.daily?.precipitation_sum ?? [];
  const uvs = data.daily?.uv_index_max ?? [];
  const winds = data.daily?.wind_speed_10m_max ?? [];

  const forecast = times.map((date, i) => {
    const maxC = Number(tMax[i] ?? 0);
    const minC = Number(tMin[i] ?? 0);
    const code = Number(codes[i] ?? 0);
    const precipMm = Number(precips[i] ?? 0);
    const dayCondition = wmoToCondition(code);
    return {
      date,
      maxTempC: maxC,
      minTempC: minC,
      condition: dayCondition,
      precipitationMm: precipMm,
      activityScore: activityScore({ maxC, minC, precipMm, wmo: code }),
      uvIndexMax: Number(uvs[i] ?? 0),
      windMaxKph: Number(winds[i] ?? 0)
    };
  });

  return {
    destination: destinationLabel,
    latitude,
    longitude,
    timeZone: String(data?.timezone ?? 'UTC'),
    current,
    forecast,
    packingSuggestions: packingHintsFromOutlook(forecast, current)
  };
}