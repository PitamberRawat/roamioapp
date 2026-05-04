import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { FlashList } from '@shopify/flash-list';
import Icon from 'react-native-vector-icons/Feather';

import BackgroundScreen from '@components/layout/BackgroundScreen';
import Card from '@components/common/Card';
import GlassCard from '@components/common/GlassCard';
import EmptyState from '@components/common/EmptyState';
import Button from '@components/common/Button';
import Skeleton, { SkeletonRow } from '@components/common/Skeleton';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { reorderDays, reorderStops, setStopVisited } from '@store/slices/tripSlice';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';

import { useCurrency } from '../../hooks/useCurrency';
import { formatDateDdMmYyyy } from '@utils/dateFormat';
import bg1 from '../../images/bg1.jpg';

function StopThumbnail({ uri }) {
  const [ok, setOk] = useState(true);
  if (!uri || !ok) return null;
  return (
    <View style={styles.thumbWrap}>
      <Image
        source={{
          uri,
          headers: {
            'User-Agent': 'Roamio/0.0.1 (mobile)',
            Referer: 'https://en.wikipedia.org/',
            Accept: 'image/*'
          }
        }}
        style={styles.thumb}
        resizeMode="cover"
        onError={() => setOk(false)}
      />
    </View>
  );
}

export default function ItineraryScreen({ navigation, route }) {
  const dispatch = useAppDispatch();
  const tripId = route.params.tripId;
  const c = useColors();

  const trip = useAppSelector((s) => s.trips.trips.find((t) => t.id === tripId) ?? null);
  const { homeCurrency, convert, formatMoney, rates } = useCurrency();
  const [skeletonVisible, setSkeletonVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setSkeletonVisible(false), 550);
    return () => clearTimeout(t);
  }, []);

  const rows = useMemo(() => {
    if (!trip) return [];
    const out = [];
    let dayIndex = 0;
    for (const day of trip.itinerary ?? []) {
      out.push({ type: 'header', day, dayIndex });
      let stopIndex = 0;
      for (const stop of day.stops ?? []) {
        out.push({ type: 'stop', day, dayIndex, stop, stopIndex });
        stopIndex++;
      }
      dayIndex++;
    }
    return out;
  }, [trip]);

  const onToggleVisited = useCallback(
    (dayId, stopId) => {
      if (!trip) return;
      const day = trip.itinerary.find((d) => d.id === dayId);
      const stop = day?.stops.find((s) => s.id === stopId);
      const next = !(stop?.isVisited ?? false);
      dispatch(setStopVisited({ tripId: trip.id, dayId, stopId, isVisited: next }));
    },
    [dispatch, trip]
  );

  if (!trip) {
    return (
      <BackgroundScreen source={bg1}>
        <View style={styles.header}>
          <Text style={styles.title}>Itinerary</Text>
        </View>
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="alert-circle"
            title="Trip not found"
            description="Go back and select a trip again."
            action={<Button label="Back" onPress={() => navigation.goBack()} />} />
          
        </View>
      </BackgroundScreen>);

  }

  const itineraryMissing = trip.itinerary == null;
  if (itineraryMissing || (skeletonVisible && !trip.itinerary?.length)) {
    return (
      <BackgroundScreen source={bg1} safeAreaEdges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
            style={[styles.back, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
            <Icon name="chevron-left" size={20} color={c.textPrimary} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: c.textPrimary }]} numberOfLines={1}>{trip.destination}</Text>
            <Text style={[styles.sub, { color: c.textSecondary }]} numberOfLines={1}>
              {formatDateDdMmYyyy(trip.startDate)} → {formatDateDdMmYyyy(trip.endDate)}
            </Text>
          </View>
        </View>

        <View style={styles.skeletonWrap}>
          <View style={styles.dayHeader}>
            <Skeleton height={16} width={90} radius={10} />
            <View style={{ height: 8 }} />
            <Skeleton height={12} width="75%" radius={10} />
          </View>
          <Card style={styles.stopCard}>
            <View style={styles.stopRow}>
              <View style={styles.thumbWrap}>
                <Skeleton width="100%" height="100%" radius={14} />
              </View>
              <View style={styles.stopMain}>
                <Skeleton height={14} width="82%" radius={10} />
                <View style={{ height: 10 }} />
                <SkeletonRow lines={2} />
              </View>
            </View>
          </Card>
          <Card style={styles.stopCard}>
            <View style={styles.stopRow}>
              <View style={styles.thumbWrap}>
                <Skeleton width="100%" height="100%" radius={14} />
              </View>
              <View style={styles.stopMain}>
                <Skeleton height={14} width="76%" radius={10} />
                <View style={{ height: 10 }} />
                <SkeletonRow lines={2} />
              </View>
            </View>
          </Card>
          <Card style={styles.stopCard}>
            <View style={styles.stopRow}>
              <View style={styles.thumbWrap}>
                <Skeleton width="100%" height="100%" radius={14} />
              </View>
              <View style={styles.stopMain}>
                <Skeleton height={14} width="74%" radius={10} />
                <View style={{ height: 10 }} />
                <SkeletonRow lines={2} />
              </View>
            </View>
          </Card>
          <View style={{ flex: 1 }} />
        </View>
      </BackgroundScreen>
    );
  }

  if (!trip.itinerary?.length) {
    return (
      <BackgroundScreen source={bg1}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: c.textPrimary }]}>{trip.destination}</Text>
          <Text style={[styles.sub, { color: c.textSecondary }]}>No itinerary yet.</Text>
        </View>
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="calendar"
            title="No stops generated"
            description="Generate an itinerary to start exploring day-by-day plans."
            action={
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                <Button label="Generate" onPress={() => navigation.navigate('TripBuilder')} />
                <Button label="Back" variant="secondary" onPress={() => navigation.goBack()} />
              </View>
            } />
          
        </View>
      </BackgroundScreen>);

  }

  return (
    <BackgroundScreen source={bg1} safeAreaEdges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={[styles.back, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
          
          <Icon name="chevron-left" size={20} color={c.textPrimary} />
        </Pressable>
        <GlassCard style={styles.headerInfoGlass} innerStyle={styles.headerInfoInner}>
          <View style={styles.headerInfoRow}>
            <View style={styles.headerInfoText}>
              <Text style={[styles.title, { color: c.textPrimary }]} numberOfLines={1}>
                {trip.destination}
              </Text>
              <Text style={[styles.sub, { color: c.textSecondary }]} numberOfLines={1}>
                {formatDateDdMmYyyy(trip.startDate)} → {formatDateDdMmYyyy(trip.endDate)}
              </Text>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Trip budget"
                onPress={() => navigation.navigate('Budget', { tripId: trip.id })}
                style={[styles.headerSideBtn, { backgroundColor: c.primaryLight, borderColor: c.border }]}>
                <Icon name="credit-card" size={19} color={colors.primary} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Weather forecast"
                onPress={() =>
                  navigation.navigate('Weather', {
                    destination: trip.destination,
                    tripId: trip.id
                  })
                }
                style={[styles.headerSideBtn, { backgroundColor: c.primaryLight, borderColor: c.border }]}>
                <Icon name="cloud" size={20} color={colors.primary} />
              </Pressable>
            </View>
          </View>
        </GlassCard>
      </View>

      <FlashList
        data={rows}
        keyExtractor={(item, idx) =>
        item.type === 'header' ? `h_${item.day.id}` : `s_${item.stop.id}`
        }
        {...{ estimatedItemSize: 90 }}
        extraData={{ fx: rates?.lastFetched, bc: trip.budgetCurrency, hc: homeCurrency }}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          if (item.type === 'header') {
            const total = trip.itinerary?.length ?? 0;
            const canUp = item.dayIndex > 0;
            const canDown = item.dayIndex < total - 1;
            return (
              <GlassCard style={styles.dayHeaderGlass} innerStyle={styles.dayHeaderInner}>
                <View style={styles.dayHeaderRow}>
                  <View style={styles.dayHeaderText}>
                    <Text style={[styles.dayTitle, { color: c.textPrimary }]}>Day {item.day.dayNumber}</Text>
                    <Text style={[styles.dayMeta, { color: c.textSecondary }]} numberOfLines={1}>
                      {formatDateDdMmYyyy(item.day.date)} • {item.day.theme}
                    </Text>
                  </View>

                  <View style={styles.reorderBtns}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Move day up"
                      disabled={!canUp}
                      onPress={() => {
                        if (!canUp) return;
                        const next = [...(trip.itinerary ?? [])];
                        const a = item.dayIndex - 1;
                        const b = item.dayIndex;
                        [next[a], next[b]] = [next[b], next[a]];
                        dispatch(reorderDays({ tripId: trip.id, newOrder: next }));
                      }}
                      style={({ pressed }) => [
                        styles.reorderBtn,
                        !canUp && styles.reorderBtnDisabled,
                        pressed && canUp && { opacity: 0.92 }
                      ]}>
                      <Icon name="chevron-up" size={16} color={c.textPrimary} />
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Move day down"
                      disabled={!canDown}
                      onPress={() => {
                        if (!canDown) return;
                        const next = [...(trip.itinerary ?? [])];
                        const a = item.dayIndex;
                        const b = item.dayIndex + 1;
                        [next[a], next[b]] = [next[b], next[a]];
                        dispatch(reorderDays({ tripId: trip.id, newOrder: next }));
                      }}
                      style={({ pressed }) => [
                        styles.reorderBtn,
                        !canDown && styles.reorderBtnDisabled,
                        pressed && canDown && { opacity: 0.92 }
                      ]}>
                      <Icon name="chevron-down" size={16} color={c.textPrimary} />
                    </Pressable>
                  </View>
                </View>
              </GlassCard>);

          }

          const visited = !!item.stop.isVisited;
          const tripCurrency = trip.budgetCurrency || 'USD';
          const rawCost = Number(item.stop.estimatedCost);
          const costLine =
          rawCost > 0 ?
          (() => {
            const local = formatMoney(rawCost, tripCurrency);
            if (tripCurrency.toUpperCase() === homeCurrency.toUpperCase()) return `Est. ${local}`;
            const home = convert(rawCost, tripCurrency, homeCurrency);
            if (home == null) return `Est. ${local}`;
            return `Est. ${local} (≈ ${formatMoney(home, homeCurrency)})`;
          })() :
          null;

          return (
            <Card style={[styles.stopCard, styles.stopCardRel]}>
              {/* Reorder controls float above the stop content.
                  They are outside the navigation pressable so tapping them doesn't open StopDetail. */}
              <View style={styles.stopReorderFloat} pointerEvents="box-none">
                {(() => {
                  const stops = item.day.stops ?? [];
                  const canUp = item.stopIndex > 0;
                  const canDown = item.stopIndex < stops.length - 1;
                  const iconColor = c.textPrimary;

                  return (
                    <>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Move stop up"
                        disabled={!canUp}
                        onPress={() => {
                          if (!canUp) return;
                          const next = [...stops];
                          const a = item.stopIndex - 1;
                          const b = item.stopIndex;
                          [next[a], next[b]] = [next[b], next[a]];
                          dispatch(reorderStops({ tripId: trip.id, dayId: item.day.id, newOrder: next }));
                        }}
                        style={({ pressed }) => [
                          styles.reorderBtn,
                          !canUp && styles.reorderBtnDisabled,
                          pressed && canUp && { opacity: 0.92 }
                        ]}>
                        <Icon name="chevron-up" size={16} color={iconColor} />
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Move stop down"
                        disabled={!canDown}
                        onPress={() => {
                          if (!canDown) return;
                          const next = [...stops];
                          const a = item.stopIndex;
                          const b = item.stopIndex + 1;
                          [next[a], next[b]] = [next[b], next[a]];
                          dispatch(reorderStops({ tripId: trip.id, dayId: item.day.id, newOrder: next }));
                        }}
                        style={({ pressed }) => [
                          styles.reorderBtn,
                          !canDown && styles.reorderBtnDisabled,
                          pressed && canDown && { opacity: 0.92 }
                        ]}>
                        <Icon name="chevron-down" size={16} color={iconColor} />
                      </Pressable>
                    </>
                  );
                })()}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open stop ${item.stop.name}`}
                onPress={() => navigation.navigate('StopDetail', { stop: item.stop, tripId })}
                style={styles.stopPressable}>

                <View style={styles.stopRow}>
                  <StopThumbnail uri={item.stop.imageUrl} />
                  <View style={styles.stopMain}>
                    <View style={styles.stopTop}>
                      <Text style={[styles.stopName, { color: c.textPrimary }]} numberOfLines={1}>
                        {item.stop.order}. {item.stop.name}
                      </Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={visited ? 'Visited' : 'Mark visited'}
                        onPress={() => onToggleVisited(item.day.id, item.stop.id)}
                        style={[styles.visitedPill, visited ? styles.visitedOn : styles.visitedOff]}>
                        <Icon name={visited ? 'check' : 'circle'} size={14} color={visited ? colors.success : colors.textTertiary} />
                        <Text style={[styles.visitedText, visited ? { color: colors.success } : { color: colors.textTertiary }]}>
                          {visited ? 'Visited' : 'Visit'}
                        </Text>
                      </Pressable>
                    </View>
                    <Text style={[styles.stopDesc, { color: c.textSecondary }]} numberOfLines={3}>
                      {item.stop.description}
                    </Text>
                  </View>
                </View>
                <View style={styles.stopFooter}>
                  <Text style={[styles.stopMeta, { color: c.textTertiary }]} numberOfLines={1}>
                    {item.stop.timeSlot.toUpperCase()} • {item.stop.category.replace('_', ' ')}
                  </Text>
                  {item.stop.transportFromPrevious ?
                    <Text style={[styles.stopMeta, { color: c.textTertiary }]} numberOfLines={1}>
                      {item.stop.transportFromPrevious.mode} • {item.stop.transportFromPrevious.durationMinutes} min
                    </Text> :
                    null}
                </View>
                {costLine ?
                  <Text style={[styles.stopCost, { color: c.textSecondary }]} numberOfLines={2}>
                    {costLine}
                  </Text> :
                  null}
              </Pressable>
            </Card>
          );

        }} />
      
    </BackgroundScreen>);

}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight:18
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  headerInfoGlass: {
    flex: 1
  },
  headerInfoInner: {
    paddingVertical: 4,
    paddingHorizontal: 10
  },
  headerInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  headerInfoText: {
    flex: 1,
    minWidth: 0
  },
  headerSideBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(26,107,255,0.2)'
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.textPrimary
  },
  sub: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginTop: 2
  },
  emptyWrap: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18
  },
  skeletonWrap: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 24
  },
  listContent: {
    paddingHorizontal: 18,
    // paddingTop: 6,
    paddingBottom: 130
  },
  dayHeader: {
    gap: 2
  },
  dayHeaderGlass: {
    marginTop: 10,
    marginBottom: 10
  },
  dayHeaderInner: {
    paddingVertical: 2,
    paddingHorizontal: 12
  },
  dayHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  dayHeaderText: {
    flex: 1,
    minWidth: 0
  },
  reorderBtns: {
    flexDirection: 'column',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center'
  },
  reorderBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.28)'
  },
  reorderBtnDisabled: {
    opacity: 0.35
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.textPrimary
  },
  dayMeta: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600'
  },
  stopCard: {
    marginBottom: 12
  },
  stopCardRel: {
    position: 'relative'
  },
  stopRow: {
    flexDirection: 'row',
    gap: 12
  },
  stopPressable: {
    flex: 1,
    paddingRight: 44
  },
  stopReorderFloat: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 3,
    flexDirection: 'column',
    gap: 6
  },
  thumbWrap: {
    width: 72,
    height: 72,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  thumb: {
    width: '100%',
    height: '100%'
  },
  stopMain: {
    flex: 1,
    minWidth: 0
  },
  stopTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  stopName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '900',
    color: colors.textPrimary
  },
  visitedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth
  },
  visitedOn: {
    backgroundColor: 'rgba(0,182,122,0.10)',
    borderColor: 'rgba(0,182,122,0.20)'
  },
  visitedOff: {
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderColor: colors.border
  },
  visitedText: {
    fontSize: 12,
    fontWeight: '800'
  },
  stopDesc: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    fontWeight: '600'
  },
  stopFooter: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  stopMeta: {
    fontSize: 11,
    color: colors.textTertiary,
    fontWeight: '800'
  },
  stopCost: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary
  }
});