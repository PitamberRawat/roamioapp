import axios from 'axios';


const AIR_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality';

function aqiLabel(aqi) {
  if (aqi < 20) return 'Good';
  if (aqi < 40) return 'Moderate';
  if (aqi < 80) return 'Unhealthy';
  return 'Hazardous';
}









export async function fetchAirQuality(latitude, longitude) {
  try {
    const url =
    `${AIR_BASE}?latitude=${latitude}&longitude=${longitude}` +
    `&current=european_aqi,pm10,pm2_5`;

    const { data } = await axios.get(url, { timeout: 20000 });
    const c = data.current;
    if (!c?.european_aqi && c?.european_aqi !== 0) return null;

    const europeanAqi = Math.round(Number(c.european_aqi));
    return {
      europeanAqi,
      pm25: Number(c.pm2_5 ?? 0),
      pm10: Number(c.pm10 ?? 0),
      label: aqiLabel(europeanAqi)
    };
  } catch {
    return null;
  }
}