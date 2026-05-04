import axios from 'axios';


const BASE_URL = 'https://api.frankfurter.app';








export async function fetchExchangeRates(baseCurrency) {
  const base = baseCurrency.trim().toUpperCase() || 'USD';
  const { data } = await axios.get(`${BASE_URL}/latest`, {
    params: { from: base },
    timeout: 20000
  });
  return {
    base: data.base,
    date: data.date,
    rates: { ...data.rates, [data.base]: 1 },
    lastFetched: Date.now()
  };
}

/**
 * Convert `amount` expressed in `from` into `to`, using a Frankfurter-shaped snapshot
 * where each `rates[c]` is how many units of `c` equal one unit of `base`.
 */
export function convertCurrency(amount, from, to, rates) {
  if (!Number.isFinite(amount)) return null;
  const f = from.trim().toUpperCase();
  const t = to.trim().toUpperCase();
  if (f === t) return amount;

  const base = rates.base.toUpperCase();
  const r = rates.rates;
  const rateFrom = f === base ? 1 : r[f];
  const rateTo = t === base ? 1 : r[t];
  if (rateFrom == null || rateTo == null || rateFrom === 0) return null;

  const inBase = f === base ? amount : amount / rateFrom;
  const out = t === base ? inBase : inBase * rateTo;
  return Math.round(out * 100) / 100;
}

export function formatCurrencyAmount(amount, currency) {
  const code = currency.trim().toUpperCase() || 'USD';
  try {
    const abs = Math.abs(amount);
    const showCents = abs > 0 && abs < 1;
    const hasDecimals = Math.round(abs) !== abs;
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: showCents || hasDecimals ? 2 : 0,
      maximumFractionDigits: showCents || hasDecimals ? 2 : 0
    }).format(amount);
  } catch {
    const abs = Math.abs(amount);
    const showDecimals = abs > 0 && abs < 1;
    return `${showDecimals ? amount.toFixed(2) : Math.round(amount)} ${code}`;
  }
}