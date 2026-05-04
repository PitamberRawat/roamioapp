import { fetchCountryInfoFromDestination } from '@api/restCountries';
import { fetchUnsplashCoverUrl } from '@api/unsplash';

export async function enrichTripDestination(destination) {
  const [countryRes, coverRes] = await Promise.allSettled([
  fetchCountryInfoFromDestination(destination),
  fetchUnsplashCoverUrl(destination)]
  );

  const out = {};

  if (countryRes.status === 'fulfilled' && countryRes.value) {
    out.country = countryRes.value.country;
    out.countryCode = countryRes.value.countryCode;
  }

  if (coverRes.status === 'fulfilled' && coverRes.value?.url) {
    out.coverImageUrl = coverRes.value.url;
    if (coverRes.value?.blurHash) out.coverImageBlurHash = coverRes.value.blurHash;
  }

  return out;
}