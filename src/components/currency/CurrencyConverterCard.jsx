import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import Card from '@components/common/Card';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';
import { convertCurrency, fetchExchangeRates, formatCurrencyAmount } from '@api/frankfurter';

import { QUICK_CURRENCY_CODES } from '../../constants/currencies';
import { formatDateDdMmYyyy } from '@utils/dateFormat';








function normalizeCode(raw) {
  return raw.trim().toUpperCase().slice(0, 3);
}

export default function CurrencyConverterCard({ initialFrom = 'EUR', initialTo = 'INR' }) {
  const c = useColors();
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState(() => normalizeCode(initialFrom));
  const [to, setTo] = useState(() => normalizeCode(initialTo));
  const [localRates, setLocalRates] = useState(null);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    setFrom(normalizeCode(initialFrom));
  }, [initialFrom]);

  useEffect(() => {
    setTo(normalizeCode(initialTo));
  }, [initialTo]);

  const loadRates = useCallback(async () => {
    const f = normalizeCode(from);
    if (!/^[A-Z]{3}$/.test(f)) {
      setLocalRates(null);
      setLocalError('Enter a valid 3-letter “from” currency (e.g. EUR).');
      return;
    }
    setLoading(true);
    setLocalError(null);
    try {
      const r = await fetchExchangeRates(f);
      setLocalRates(r);
    } catch (e) {
      setLocalRates(null);
      setLocalError(e instanceof Error ? e.message : 'Could not load rates.');
    } finally {
      setLoading(false);
    }
  }, [from]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadRates();
    }, 450);
    return () => clearTimeout(t);
  }, [loadRates]);

  const converted = useMemo(() => {
    const t = normalizeCode(to);
    if (!localRates || !/^[A-Z]{3}$/.test(t)) return null;
    const amt = parseFloat(amount.replace(/,/g, '').replace(/^\s+|\s+$/g, ''));
    if (!Number.isFinite(amt)) return null;
    return convertCurrency(amt, normalizeCode(from), t, localRates);
  }, [amount, from, localRates, to]);

  const swap = useCallback(() => {
    const f = normalizeCode(from);
    const t = normalizeCode(to);
    setFrom(t);
    setTo(f);
  }, [from, to]);

  const fromValid = /^[A-Z]{3}$/.test(normalizeCode(from));
  const toValid = /^[A-Z]{3}$/.test(normalizeCode(to));

  return (
    <Card style={styles.card}>
      <Text style={[styles.title, { color: c.textPrimary }]}>Convert any pair</Text>
      <Text style={[styles.sub, { color: c.textSecondary }]}>
        Pick <Text style={[styles.em, { color: c.textPrimary }]}>from</Text> and <Text style={[styles.em, { color: c.textPrimary }]}>to</Text>. Rates load with your “from” currency
        as the base so pairs like EUR → INR work. This does not change your home-currency rates used elsewhere.
      </Text>

      <Text style={[styles.label, { color: c.textTertiary }]}>Amount</Text>
      <TextInput
        value={amount}
        onChangeText={setAmount}
        placeholder="100"
        placeholderTextColor={c.textTertiary}
        keyboardType="decimal-pad"
        style={[styles.input, { borderColor: c.border, color: c.textPrimary, backgroundColor: c.background }]} />
      

      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: c.textTertiary }]}>From</Text>
          <TextInput
            value={from}
            onChangeText={(v) => setFrom(normalizeCode(v))}
            placeholder="EUR"
            placeholderTextColor={c.textTertiary}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={3}
            style={[styles.inputCode, { borderColor: c.border, color: c.textPrimary, backgroundColor: c.background }]} />
          
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Swap from and to"
          onPress={swap}
          style={[styles.swap, { backgroundColor: c.primaryLight }]}>
          <Icon name="repeat" size={20} color={colors.primary} />
        </Pressable>

        <View style={styles.field}>
          <Text style={[styles.label, { color: c.textTertiary }]}>To</Text>
          <TextInput
            value={to}
            onChangeText={(v) => setTo(normalizeCode(v))}
            placeholder="INR"
            placeholderTextColor={c.textTertiary}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={3}
            style={[styles.inputCode, { borderColor: c.border, color: c.textPrimary, backgroundColor: c.background }]} />
          
        </View>
      </View>

      <Text style={[styles.label, { color: c.textTertiary }]}>Quick codes (Tap = “from” · long-press = “to”)</Text>
      <View style={styles.chips}>
        {QUICK_CURRENCY_CODES.map((code) =>
        <Pressable
          key={code}
          accessibilityRole="button"
          accessibilityLabel={`Set from to ${code}`}
          onPress={() => setFrom(code)}
          onLongPress={() => setTo(code)}
          style={[
          styles.chip,
          { borderColor: c.border, backgroundColor: c.surface },
          from === code && styles.chipFrom,
          to === code && from !== code && styles.chipTo]
          }>
          
            <Text
              style={[
                styles.chipText,
                from === code ? { color: colors.textPrimary } : null,
                to === code && from !== code ? { color: c.textPrimary } : null,
                from !== code && to !== code ? { color: c.textPrimary } : null
              ]}>
              {code}
            </Text>
          </Pressable>
        )}
      </View>

      <View style={styles.resultBlock}>
        {loading ?
        <View style={styles.loadingRow}>
            <ActivityIndicator color={colors.primary} />
            <Text style={[styles.meta, { color: c.textTertiary }]}>Loading rates for {normalizeCode(from) || '…'}…</Text>
          </View> :
        null}
        {localError ? <Text style={styles.error}>{localError}</Text> : null}
        {!loading && localRates && fromValid && toValid && converted != null ?
        <>
            <Text style={[styles.resultLabel, { color: c.textTertiary }]}>Result</Text>
            <Text style={styles.resultValue}>{formatCurrencyAmount(converted, normalizeCode(to))}</Text>
            <Text style={[styles.meta, { color: c.textTertiary }]}>
              ECB via Frankfurter · base {localRates.base} · {formatDateDdMmYyyy(localRates.date)}
            </Text>
          </> :
        null}
        {!loading && localRates && fromValid && toValid && converted == null && amount.trim() !== '' ?
        <Text style={styles.error}>This pair is not available in the current rate set. Try another “to” code.</Text> :
        null}
      </View>
    </Card>);

}

const styles = StyleSheet.create({
  card: {
    gap: 0
  },
  title: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 6
  },
  sub: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 17,
    marginBottom: 14
  },
  em: {
    fontWeight: '800',
    color: colors.textPrimary
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.textTertiary,
    marginBottom: 6
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginBottom: 12
  },
  field: {
    flex: 1
  },
  inputCode: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1
  },
  swap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(26,107,255,0.2)',
    marginBottom: 2
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  chipFrom: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight
  },
  chipTo: {
    borderColor: 'rgba(0,182,122,0.45)',
    backgroundColor: 'rgba(0,182,122,0.10)'
  },
  chipText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textPrimary
  },
  chipHint: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textTertiary,
    marginBottom: 12
  },
  resultBlock: {
    minHeight: 24
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  resultLabel: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: colors.textTertiary,
    marginBottom: 4
  },
  resultValue: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.primary
  },
  meta: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textTertiary
  },
  error: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
    lineHeight: 18
  }
});