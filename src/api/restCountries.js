import axios from 'axios';






function guessCountryQuery(destination) {
  const parts = destination.
  split(',').
  map((p) => p.trim()).
  filter(Boolean);
  if (parts.length >= 2) return parts[parts.length - 1];
  return destination.trim();
}

export async function fetchCountryInfoFromDestination(destination) {
  const q = guessCountryQuery(destination);
  if (!q) return null;

  try {
    const resp = await axios.get(`https://restcountries.com/v3.1/name/${encodeURIComponent(q)}`, {
      params: { fields: 'name,cca2', fullText: false },
      timeout: 9000
    });

    const data = resp.data;
    const first = Array.isArray(data) ? data[0] : undefined;
    const country = first?.name?.common?.trim();
    const countryCode = first?.cca2?.trim();
    if (!country || !countryCode) return null;
    return { country, countryCode };
  } catch {
    return null;
  }
}