import React, { useCallback, useMemo, useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import Icon from 'react-native-vector-icons/Feather';

import Screen from '@components/layout/Screen';
import Card from '@components/common/Card';
import Button from '@components/common/Button';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { setStopVisited, updateStopNote } from '@store/slices/tripSlice';
import { useCurrency } from '../../hooks/useCurrency';
import { useToast } from '@components/common/ToastProvider';



export default function StopDetailScreen({ navigation, route }) {
  const c = useColors();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { tripId, stop } = route.params;

  const trip = useAppSelector((s) => s.trips.trips.find((t) => t.id === tripId) ?? null);
  const liveStop = useAppSelector((s) => {
    const t = s.trips.trips.find((tr) => tr.id === tripId);
    const day = t?.itinerary.find((d) => d.id === stop.dayId);
    return day?.stops.find((st) => st.id === stop.id) ?? null;
  });

  const { homeCurrency, convert, formatMoney } = useCurrency();

  const current = liveStop ?? stop;
  const [note, setNote] = useState(current.userNotes ?? '');
  const [imageOk, setImageOk] = useState(true);

  const visited = !!current.isVisited;
  const headerTitle = useMemo(() => current.name || 'Stop', [current.name]);

  const costLine = useMemo(() => {
    const raw = Number(current.estimatedCost);
    if (!trip || !Number.isFinite(raw) || raw <= 0) return null;
    const tripCurrency = trip.budgetCurrency || 'USD';
    const local = formatMoney(raw, tripCurrency);
    if (tripCurrency.toUpperCase() === homeCurrency.toUpperCase()) return local;
    const home = convert(raw, tripCurrency, homeCurrency);
    if (home == null) return `${local} (home est. unavailable)`;
    return `${local} (≈ ${formatMoney(home, homeCurrency)})`;
  }, [convert, current.estimatedCost, formatMoney, homeCurrency, trip]);

  const onToggleVisited = useCallback(() => {
    dispatch(
      setStopVisited({
        tripId,
        dayId: current.dayId,
        stopId: current.id,
        isVisited: !visited
      })
    );
  }, [current.dayId, current.id, dispatch, tripId, visited]);

  const onSaveNote = useCallback(() => {
    dispatch(updateStopNote({ stopId: current.id, note: note.trim() }));
    toast.show({ title: 'Saved', message: 'Your notes were updated.', tone: 'success' });
    navigation.goBack();
  }, [current.id, dispatch, navigation, note, toast]);

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
            style={[styles.back, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
            
            <Icon name="chevron-left" size={20} color={c.textPrimary} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: c.textPrimary }]} numberOfLines={1}>
              {headerTitle}
            </Text>
            <Text style={[styles.sub, { color: c.textSecondary }]} numberOfLines={1}>
              {current.category?.replace('_', ' ')} • {current.timeSlot}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visited ? 'Visited' : 'Mark visited'}
            onPress={onToggleVisited}
            style={[styles.visitChip, visited ? styles.visitChipOn : styles.visitChipOff]}>
            
            <Icon name={visited ? 'check' : 'circle'} size={14} color={visited ? colors.success : colors.textTertiary} />
            <Text style={[styles.visitText, visited ? { color: colors.success } : { color: colors.textTertiary }]}>
              {visited ? 'Visited' : 'Visit'}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none"
          showsVerticalScrollIndicator={false}>
            <View style={styles.body}>
              <Card>
                {current.imageUrl && imageOk ?
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Dismiss keyboard"
                    onPress={() => Keyboard.dismiss()}
                    style={styles.imageWrap}>
                    <Image
                      source={{
                        uri: current.imageUrl,
                        headers: {
                          'User-Agent': 'Roamio/0.0.1 (mobile)',
                          Referer: 'https://en.wikipedia.org/',
                          Accept: 'image/*'
                        }
                      }}
                      style={styles.image}
                      resizeMode="cover"
                      onError={() => setImageOk(false)}
                    />
                  </Pressable> :
                  null}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Dismiss keyboard"
                  onPress={() => Keyboard.dismiss()}>
                  <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>About</Text>
                  <Text style={[styles.desc, { color: c.textSecondary }]}>{current.description || '—'}</Text>

                  {current.address ?
                    <View style={styles.metaRow}>
                      <Icon name="map-pin" size={14} color={colors.textTertiary} />
                      <Text style={[styles.metaText, { color: c.textSecondary }]} numberOfLines={2}>
                        {current.address}
                      </Text>
                    </View> :
                    null}

                  <View style={styles.metaRow}>
                    <Icon name="clock" size={14} color={colors.textTertiary} />
                    <Text style={[styles.metaText, { color: c.textSecondary }]}>
                      {current.estimatedDuration ? `${current.estimatedDuration} min` : 'Duration: —'}
                    </Text>
                  </View>

                  {costLine ?
                    <View style={styles.metaRow}>
                      <Icon name="dollar-sign" size={14} color={colors.textTertiary} />
                      <Text style={[styles.metaText, { color: c.textSecondary }]}>Est. cost: {costLine}</Text>
                    </View> :
                    null}
                </Pressable>

                <View style={styles.divider} />

                <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>Your notes</Text>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="Add a quick note (tips, reminders, what to try)…"
                  placeholderTextColor={c.textTertiary}
                  multiline
                  scrollEnabled={false}
                  style={[styles.note, { backgroundColor: c.background, borderColor: c.border, color: c.textPrimary }]} />

                <View style={styles.actions}>
                  <Button label="Save" onPress={onSaveNote} />
                  <Button label="Cancel" variant="secondary" onPress={() => navigation.goBack()} />
                </View>
              </Card>
            </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>);

}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary
  },
  sub: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginTop: 2
  },
  visitChip: {
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  visitChipOn: {
    backgroundColor: 'rgba(0,182,122,0.10)',
    borderColor: 'rgba(0,182,122,0.20)'
  },
  visitChipOff: {
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderColor: colors.border
  },
  visitText: {
    fontSize: 12,
    fontWeight: '800'
  },
  body: {
    paddingHorizontal: 18,
    paddingTop: 6
  },
  scrollContent: {
    paddingBottom: 120
  },
  imageWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: 'rgba(0,0,0,0.04)'
  },
  image: {
    width: '100%',
    height: 180
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textTertiary,
    marginBottom: 10
  },
  desc: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    fontWeight: '600'
  },
  metaRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8
  },
  metaText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSecondary,
    fontWeight: '700'
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: 14
  },
  note: {
    minHeight: 110,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    textAlignVertical: 'top'
  },
  actions: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  }
});