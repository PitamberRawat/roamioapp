import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import Screen from '@components/layout/Screen';
import Card from '@components/common/Card';
import Button from '@components/common/Button';
import ThemeToggleButton from '@components/common/ThemeToggleButton';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';
import { QUICK_CURRENCY_CODES } from '../../constants/currencies';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { resetPreferences, updatePreferences } from '@store/slices/userSlice';
import { clearRates, fetchExchangeRatesThunk } from '@store/slices/currencySlice';
import { useDialog } from '@components/common/DialogProvider';
import { useToast } from '@components/common/ToastProvider';
import { useOfflineSync } from '../../hooks/useOfflineSync';
import { logoutThunk } from '@store/slices/authSlice';
import { navigateToLogin } from '@navigation/rootNavigationRef';


export default function SettingsScreen({ navigation }) {
  const c = useColors();
  const dispatch = useAppDispatch();
  const dialog = useDialog();
  const toast = useToast();
  const homeCurrency = useAppSelector((s) => (s.user.defaultCurrency || 'USD').trim().toUpperCase() || 'USD');
  const fxStatus = useAppSelector((s) => s.currency.status);
  const fxError = useAppSelector((s) => s.currency.error);
  const temperatureUnit = useAppSelector((s) => s.user.temperatureUnit);
  const notificationsEnabled = useAppSelector((s) => s.user.notificationsEnabled);
  const { syncNow } = useOfflineSync();
  const authUser = useAppSelector((s) => s.auth.user);
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const syncStatus = useAppSelector((s) => s.auth.syncStatus);
  const lastSyncedAt = useAppSelector((s) => s.auth.lastSyncedAt);
  const syncError = useAppSelector((s) => s.auth.syncError);


  const [query, setQuery] = useState('');

  const filteredCodes = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return QUICK_CURRENCY_CODES;
    return QUICK_CURRENCY_CODES.filter((c) => c.includes(q));
  }, [query]);

  const setHomeCurrency = useCallback(
    (code) => {
      const next = code.trim().toUpperCase();
      if (!/^[A-Z]{3}$/.test(next)) return;
      if (next !== homeCurrency) {
        toast.show({ title: 'Updated', message: `Home currency set to ${next}.`, tone: 'success' });
      }
      dispatch(updatePreferences({ defaultCurrency: next }));
    },
    [dispatch, homeCurrency, toast]
  );

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: c.textPrimary }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>

        <Card>
          <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>Account</Text>
          <Text style={[styles.sectionHint, { color: c.textSecondary }]}>
            {isAuthenticated
              ? 'Your trips sync automatically when you make changes.'
              : 'Sign in to back up trips, journal, and budget to the cloud.'}
          </Text>

          {isAuthenticated ? (
            <View style={{ marginTop: 12, gap: 10 }}>
              <Text style={[styles.sectionHint, { color: c.textPrimary }]}>
                Signed in as <Text style={styles.bold}>{authUser?.email}</Text>
              </Text>
              {lastSyncedAt ? (
                <Text style={[styles.sectionHint, { color: c.textSecondary }]}>
                  Last synced: {new Date(lastSyncedAt).toLocaleString()}
                </Text>
              ) : null}
              {syncError ? <Text style={styles.warnText}>{syncError}</Text> : null}
              <Button
                label={syncStatus === 'syncing' ? 'Syncing…' : 'Backup & sync now'}
                onPress={() => {
                  void syncNow()
                    .then(() => toast.show({ title: 'Synced', message: 'Your data is backed up.', tone: 'success' }))
                    .catch((err) => toast.show({ title: 'Sync failed', message: err.message, tone: 'error' }));
                }}
                disabled={syncStatus === 'syncing'}
              />
              <Button
                label="Sign out"
                variant="secondary"
                onPress={() => {
                  dialog.confirm({
                    title: 'Sign out?',
                    message: 'Local trips stay on this device. Cloud backup remains on your account.',
                    confirmLabel: 'Sign out',
                    cancelLabel: 'Cancel',
                    onConfirm: () => {
                      void dispatch(logoutThunk()).then(() => {
                        navigateToLogin();
                        toast.show({
                          title: 'Signed out',
                          message: 'Sign in again to access your cloud backup.',
                          tone: 'info'
                        });
                      });
                    }
                  });
                }}
              />
            </View>
          ) : (
            <View style={{ marginTop: 12, gap: 10 }}>
              <Button label="Sign in" onPress={() => navigation.navigate('Login')} />
              <Button label="Create account" variant="secondary" onPress={() => navigation.navigate('Register')} />
            </View>
          )}
        </Card>

        <Card>
          <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>Home currency</Text>
          <Text style={[styles.sectionHint, { color: c.textSecondary }]}>
            Used for conversions across the app (Budget totals, itinerary cost hints, currency cards).
          </Text>

          <View style={styles.currencyRow}>
            <View style={[styles.currencyChip, { borderColor: c.border, backgroundColor: c.primaryLight }]}>
              <Icon name="dollar-sign" size={16} color={colors.primary} />
              <Text style={[styles.currencyChipText, { color: c.textPrimary }]}>{homeCurrency}</Text>
            </View>
            <Button
              label={fxStatus === 'loading' ? 'Refreshing…' : 'Refresh rates'}
              variant="secondary"
              onPress={() => {
                toast.show({ title: 'Refreshing', message: 'Fetching latest exchange rates…', tone: 'info' });
                void dispatch(fetchExchangeRatesThunk(homeCurrency));
              }} />
            
          </View>

          {fxError ? <Text style={styles.warnText}>{fxError}</Text> : null}

          <Text style={[styles.sectionLabel, { marginTop: 14, color: c.textTertiary }]}>Pick currency</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search (e.g. INR, USD, EUR)…"
            placeholderTextColor={c.textTertiary}
            autoCapitalize="characters"
            style={[styles.input, { borderColor: c.border, color: c.textPrimary, backgroundColor: c.background }]} />
          

          <View style={styles.pills}>
            {filteredCodes.map((code) => {
              const on = code === homeCurrency;
              return (
                <Pressable
                  key={code}
                  accessibilityRole="button"
                  accessibilityLabel={`Set home currency to ${code}`}
                  onPress={() => setHomeCurrency(code)}
                  style={[
                    styles.pill,
                    { borderColor: c.border, backgroundColor: c.surface },
                    on && [styles.pillOn, { backgroundColor: c.primaryLight }]
                  ]}>
                  
                  <Text style={[styles.pillText, { color: c.textSecondary }, on && styles.pillTextOn]}>{code}</Text>
                </Pressable>);

            })}
          </View>

          <Text style={[styles.sectionHint, { color: c.textSecondary }]}>
            Rates are fetched in the background when needed. You can manually refresh if conversions look stale.
          </Text>
        </Card>

        <Card>
          <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>Preferences</Text>
          <Text style={[styles.sectionHint, { color: c.textSecondary }]}>Personalize units and notifications.</Text>

          {isAuthenticated ? (
            <>
              <Text style={[styles.sectionLabel, { marginTop: 14, color: c.textTertiary }]}>Theme</Text>
              <View style={styles.themeRow}>
                <Text style={[styles.sectionHint, { color: c.textSecondary, marginTop: 0, flex: 1 }]}>
                  {c.isDark ? 'Dark mode' : 'Light mode'}
                </Text>
                <ThemeToggleButton />
              </View>
            </>
          ) : null}

          <Text style={[styles.sectionLabel, { marginTop: 14, color: c.textTertiary }]}>Temperature</Text>
          <View style={styles.pills}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Use Celsius"
              onPress={() => dispatch(updatePreferences({ temperatureUnit: 'celsius' }))}
              style={[styles.pill, { borderColor: c.border, backgroundColor: c.surface }, temperatureUnit === 'celsius' && [styles.pillOn, { backgroundColor: c.primaryLight }]]}>
              
              <Text style={[styles.pillText, { color: c.textSecondary }, temperatureUnit === 'celsius' && styles.pillTextOn]}>Celsius (°C)</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Use Fahrenheit"
              onPress={() => dispatch(updatePreferences({ temperatureUnit: 'fahrenheit' }))}
              style={[styles.pill, { borderColor: c.border, backgroundColor: c.surface }, temperatureUnit === 'fahrenheit' && [styles.pillOn, { backgroundColor: c.primaryLight }]]}>
              
              <Text style={[styles.pillText, { color: c.textSecondary }, temperatureUnit === 'fahrenheit' && styles.pillTextOn]}>Fahrenheit (°F)</Text>
            </Pressable>
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 14, color: c.textTertiary }]}>Notifications</Text>
          <Text style={[styles.sectionHint, { color: c.textSecondary }]}>
            Coming soon: trip reminders, weather alerts, and budget nudges. For now this just saves your preference.
          </Text>
          <View style={styles.pills}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Enable notifications"
              onPress={() => dispatch(updatePreferences({ notificationsEnabled: true }))}
              style={[styles.pill, { borderColor: c.border, backgroundColor: c.surface }, notificationsEnabled === true && [styles.pillOn, { backgroundColor: c.primaryLight }]]}>
              
              <Text style={[styles.pillText, { color: c.textSecondary }, notificationsEnabled === true && styles.pillTextOn]}>On</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Disable notifications"
              onPress={() => dispatch(updatePreferences({ notificationsEnabled: false }))}
              style={[styles.pill, { borderColor: c.border, backgroundColor: c.surface }, notificationsEnabled === false && [styles.pillOn, { backgroundColor: c.primaryLight }]]}>
              
              <Text style={[styles.pillText, { color: c.textSecondary }, notificationsEnabled === false && styles.pillTextOn]}>Off</Text>
            </Pressable>
          </View>
        </Card>

        <Card>
          <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>Data</Text>
          <Text style={[styles.sectionHint, { color: c.textSecondary }]}>Reset local preferences and cached rates.</Text>

          <View style={{ marginTop: 12, gap: 10 }}>
            <Button
              label="Clear cached exchange rates"
              variant="secondary"
              onPress={() => {
                dispatch(clearRates());
                toast.show({ title: 'Cleared', message: 'Exchange rates cache cleared.', tone: 'success' });
              }} />
            
            <Button
              label="Reset preferences"
              variant="secondary"
              onPress={() => {
                dialog.confirm({
                  title: 'Reset preferences?',
                  message: 'This will reset home currency, units, and notification preferences to defaults.',
                  confirmLabel: 'Reset',
                  cancelLabel: 'Cancel',
                  tone: 'danger',
                  onConfirm: () => {
                    dispatch(resetPreferences());
                    dispatch(clearRates());
                    toast.show({ title: 'Reset', message: 'Preferences reset to defaults.', tone: 'success' });
                  }
                });
              }} />
            
          </View>
        </Card>
      </ScrollView>
    </Screen>);

}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 10
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary
  },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 120,
    gap: 12
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textTertiary
  },
  sectionHint: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 18
  },
  currencyRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  currencyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: 'rgba(59,130,246,0.08)'
  },
  currencyChipText: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.textPrimary
  },
  warnText: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: '700',
    color: colors.danger,
    lineHeight: 18
  },
  input: {
    marginTop: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    backgroundColor: colors.background
  },
  pills: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  pillOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight
  },
  pillText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textSecondary
  },
  pillTextOn: {
    color: colors.primary
  },
  bold: {
    fontWeight: '900',
    color: colors.textPrimary
  },
  themeRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  }
});