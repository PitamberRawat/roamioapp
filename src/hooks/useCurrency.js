import { useCallback, useEffect, useMemo } from 'react';
import { convertCurrency, formatCurrencyAmount } from '@api/frankfurter';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { fetchExchangeRatesThunk } from '@store/slices/currencySlice';

const STALE_MS = 6 * 60 * 60 * 1000;

export function useCurrency() {
  const dispatch = useAppDispatch();
  const homeCurrency = useAppSelector((s) => (s.user.defaultCurrency || 'USD').trim().toUpperCase() || 'USD');
  const { rates, status, error } = useAppSelector((s) => s.currency);

  useEffect(() => {
    const stale =
    !rates ||
    rates.base.toUpperCase() !== homeCurrency ||
    Date.now() - rates.lastFetched > STALE_MS;
    if (stale && status !== 'loading') {
      void dispatch(fetchExchangeRatesThunk(homeCurrency));
    }
  }, [dispatch, homeCurrency, rates, status]);

  const convert = useCallback(
    (amount, from, toCurrency) => {
      if (!rates) return null;
      const to = (toCurrency ?? homeCurrency).trim().toUpperCase() || homeCurrency;
      return convertCurrency(amount, from, to, rates);
    },
    [homeCurrency, rates]
  );

  const formatMoney = useCallback(
    (amount, currency) => formatCurrencyAmount(amount, currency ?? homeCurrency),
    [homeCurrency]
  );

  const refresh = useCallback(() => {
    void dispatch(fetchExchangeRatesThunk(homeCurrency));
  }, [dispatch, homeCurrency]);

  const ratesMeta = useMemo(() => {
    if (!rates) return null;
    return { base: rates.base, date: rates.date, lastFetched: rates.lastFetched };
  }, [rates]);

  return {
    homeCurrency,
    rates,
    ratesMeta,
    status,
    error,
    convert,
    formatMoney,
    refresh
  };
}