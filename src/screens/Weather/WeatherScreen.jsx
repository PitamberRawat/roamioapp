import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View } from
'react-native';

import { useStore } from 'react-redux';
import Icon from 'react-native-vector-icons/Feather';


import Screen from '@components/layout/Screen';
import Card from '@components/common/Card';
import Button from '@components/common/Button';
import Skeleton, { SkeletonRow } from '@components/common/Skeleton';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';

import { fetchWeatherForecast } from '@api/openMeteo';
import { fetchAirQuality } from '@api/openMeteoAir';
import { geocodeDestination } from '@api/nominatim';
import { formatDateDdMmYyyy } from '@utils/dateFormat';
import { useAppDispatch } from '@store/hooks';
import { updateTrip } from '@store/slices/tripSlice';
import { useAppSelector } from '@store/hooks';



function conditionLabel(c) {
  const map = {
    sunny: 'Clear',
    partly_cloudy: 'Partly cloudy',
    cloudy: 'Cloudy',
    rainy: 'Rain',
    stormy: 'Storms',
    snowy: 'Snow',
    foggy: 'Fog',
    windy: 'Windy'
  };
  return map[c] ?? c;
}

async function resolveCoordinates(params)





{
  const { lat, lng, tripId, destination, getState } = params;
  if (typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng)) {
    return { lat, lng };
  }

  if (tripId) {
    const trip = getState().trips.trips.find((t) => t.id === tripId);
    if (trip?.itinerary?.length) {
      for (const day of trip.itinerary) {
        for (const stop of day.stops ?? []) {
          const la = stop.coordinates?.latitude;
          const lo = stop.coordinates?.longitude;
          if (typeof la === 'number' && typeof lo === 'number' && Number.isFinite(la) && Number.isFinite(lo)) {
            return { lat: la, lng: lo };
          }
        }
      }
    }
  }

  const geo = await geocodeDestination(destination);
  return { lat: geo.latitude, lng: geo.longitude };
}

export default function WeatherScreen({ navigation, route }) {
  const store = useStore();
  const dispatch = useAppDispatch();
  const { destination, lat, lng, tripId } = route.params;
  const temperatureUnit = useAppSelector((s) => s.user.temperatureUnit);
  const c = useColors();

  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [weather, setWeather] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setErrorMsg('');
    try {
      const { lat: resolvedLat, lng: resolvedLng } = await resolveCoordinates({
        destination,
        lat,
        lng,
        tripId,
        getState: () => store.getState()
      });

      const [wx, air] = await Promise.all([
      fetchWeatherForecast({
        latitude: resolvedLat,
        longitude: resolvedLng,
        destinationLabel: destination
      }),
      fetchAirQuality(resolvedLat, resolvedLng)]
      );

      setWeather({ ...wx, airQuality: air });
      if (tripId && wx.timeZone) {
        dispatch(updateTrip({ tripId, updates: { timeZone: wx.timeZone } }));
      }
      setStatus('ready');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not load weather';
      setErrorMsg(msg);
      setStatus('error');
    }
  }, [destination, dispatch, lat, lng, tripId, store]);

  useEffect(() => {
    void load();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  const heroTint = useMemo(() => {
    if (!weather) return colors.primaryLight;
    switch (weather.current.condition) {
      case 'sunny':
      case 'partly_cloudy':
        return '#E8F4FF';
      case 'rainy':
      case 'stormy':
        return '#E8EEFF';
      case 'snowy':
        return '#F0F4FF';
      default:
        return colors.primaryLight;
    }
  }, [weather]);

  const localTimeLabel = useMemo(() => {
    const tz = (weather?.timeZone ?? '').trim();
    if (!tz) return null;
    try {
      const now = new Date();
      const time = now.toLocaleString(undefined, {
        timeZone: tz,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
      return `Local time: ${time} (${tz})`;
    } catch {
      return `Timezone: ${tz}`;
    }
  }, [weather?.timeZone]);

  const isF = temperatureUnit === 'fahrenheit';
  const toDisplayTemp = (c) => isF ? c * (9 / 5) + 32 : c;
  const unitSuffix = isF ? '°F' : '°C';

  if (status === 'loading' && !weather) {
    return (
      <Screen safeAreaEdges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
            style={[styles.back, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
            <Icon name="chevron-left" size={20} color={c.textPrimary} />
          </Pressable>
          <Text style={[styles.topTitle, { color: c.textPrimary }]} numberOfLines={1}>
            Weather
          </Text>
        </View>
        <View style={styles.skelWrap}>
          <Card style={[styles.heroCard, { backgroundColor: colors.primaryLight }]}>
            <Skeleton height={14} width={120} radius={10} />
            <View style={{ height: 12 }} />
            <Skeleton height={56} width={140} radius={16} />
            <View style={{ height: 10 }} />
            <SkeletonRow lines={2} />
          </Card>
          <Card style={styles.card}>
            <Skeleton height={12} width={120} radius={10} />
            <View style={{ height: 12 }} />
            <Skeleton height={14} width="92%" radius={10} />
            <View style={{ height: 10 }} />
            <Skeleton height={14} width="76%" radius={10} />
          </Card>
          <Card style={styles.card}>
            <Skeleton height={12} width={160} radius={10} />
            <View style={{ height: 12 }} />
            <SkeletonRow lines={3} />
          </Card>
          <View style={{ flex: 1 }} />
        </View>
      </Screen>);

  }

  if (status === 'error' && !weather) {
    return (
      <Screen safeAreaEdges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
            style={[styles.back, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
            <Icon name="chevron-left" size={20} color={c.textPrimary} />
          </Pressable>
          <Text style={[styles.topTitle, { color: c.textPrimary }]} numberOfLines={1}>
            Weather
          </Text>
        </View>
        <View style={styles.centered}>
          <Text style={[styles.errorTitle, { color: c.textPrimary }]}>Something went wrong</Text>
          <Text style={[styles.errorBody, { color: c.textSecondary }]}>{errorMsg}</Text>
          <Button label="Try again" onPress={() => {setStatus('loading');void load();}} />
        </View>
      </Screen>);

  }

  if (!weather) {
    return null;
  }

  const { current, forecast, airQuality, packingSuggestions } = weather;

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={[styles.back, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
          <Icon name="chevron-left" size={20} color={c.textPrimary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.topTitle, { color: c.textPrimary }]} numberOfLines={1}>
            {destination}
          </Text>
          <Text style={[styles.topSub, { color: c.textSecondary }]} numberOfLines={1}>
            {localTimeLabel ? `${localTimeLabel} · ` : ''}14-day forecast
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        keyboardShouldPersistTaps="handled">
        
        <Card style={[styles.heroCard, { backgroundColor: heroTint }]}>
          <Text style={[styles.heroEyebrow, { color: colors.primary }]}>Right now</Text>

          <View style={styles.grid}>
            <Text style={[styles.gridItem, styles.heroTemp, { color: colors.textPrimary }]}>
              {Math.round(toDisplayTemp(current.temperatureC))}
              {unitSuffix}
            </Text>

            <Text style={[styles.gridItem, styles.heroCondition, { color: colors.textPrimary }]}>
              {conditionLabel(current.condition)}
            </Text>

            <Text style={[styles.gridItem, styles.heroFeels, { color: colors.textSecondary }]}>
              Feels like {Math.round(toDisplayTemp(current.feelsLikeC))}
              {unitSuffix}
            </Text>

            <Text style={[styles.gridItem, styles.heroFeels, { color: colors.textSecondary }]}>
              UV {current.uvIndex.toFixed(1)}
            </Text>
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>Details</Text>
          <View style={styles.detailRow}>
            <View style={styles.detailCell}>
              <Icon name="droplet" size={16} color={c.textTertiary} />
              <Text style={[styles.detailValue, { color: c.textPrimary }]}>{current.humidity}%</Text>
              <Text style={[styles.detailHint, { color: c.textTertiary }]}>Humidity</Text>
            </View>
            <View style={styles.detailCell}>
              <Icon name="wind" size={16} color={c.textTertiary} />
              <Text style={[styles.detailValue, { color: c.textPrimary }]}>{Math.round(current.windKph)} km/h</Text>
              <Text style={[styles.detailHint, { color: c.textTertiary }]}>Wind</Text>
            </View>
            <View style={styles.detailCell}>
              <Icon name="sun" size={16} color={c.textTertiary} />
              <Text style={[styles.detailValue, { color: c.textPrimary }]}>{current.uvIndex.toFixed(1)}</Text>
              <Text style={[styles.detailHint, { color: c.textTertiary }]}>UV index</Text>
            </View>
          </View>
        </Card>

        {airQuality ?
        <Card style={styles.card}>
            <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>Air quality</Text>
            <View style={styles.aqiRow}>
              <Text style={[styles.aqiIndex, { color: colors.primaryDark }]}>{airQuality.europeanAqi}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.aqiLabel, { color: c.textPrimary }]}>{airQuality.label}</Text>
                <Text style={[styles.aqiMeta, { color: c.textSecondary }]}>
                  PM2.5 {airQuality.pm25.toFixed(1)} · PM10 {airQuality.pm10.toFixed(1)}
                </Text>
              </View>
            </View>
          </Card> :
        null}

        <Card style={styles.card}>
          <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>14-day outlook</Text>
          {forecast.map((day) =>
          <View key={day.date} style={styles.forecastRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.forecastDate, { color: c.textPrimary }]}>{formatDateDdMmYyyy(day.date)}</Text>
                <Text style={[styles.forecastCond, { color: c.textSecondary }]}>{conditionLabel(day.condition)}</Text>
              </View>
              <Text style={[styles.forecastTemps, { color: c.textPrimary }]}>
                {Math.round(toDisplayTemp(day.maxTempC))}
                {unitSuffix} / {Math.round(toDisplayTemp(day.minTempC))}
                {unitSuffix}
              </Text>
              <View style={styles.activityPill}>
                <Text style={styles.activityText}>{day.activityScore}</Text>
              </View>
            </View>
          )}
        </Card>

        {packingSuggestions.length ?
        <Card style={styles.card}>
            <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>Quick packing ideas</Text>
            <Text style={[styles.sectionHint, { color: c.textSecondary }]}>Based on your full 14-day outlook — temps, rain, UV, and wind — not a fixed list.</Text>
            <View style={styles.chips}>
              {packingSuggestions.map((item) =>
            <View key={item} style={styles.chip}>
                  <Text style={[styles.chipText, { color: c.textSecondary }]}>{item}</Text>
                </View>
            )}
            </View>
          </Card> :
        null}

        {/* <View style={{ height: 100 }} /> */}
      </ScrollView>
    </Screen>);

}

const styles = StyleSheet.create({
  topBar: {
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
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  topTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.textPrimary
  },
  topSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 120,
    gap: 14
  },
  centered: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12
  },
  skelWrap: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 14,
    gap: 14
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary
  },
  errorBody: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18
  },
  heroCard: {
    borderColor: 'rgba(26,107,255,0.12)',
    paddingVertical: 18
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },

  gridItem: {
    width: '48%'
  },
  heroEyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.primary
  },
  heroTemp: {
    fontSize: 56,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: -1
  },
  heroCondition: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 40
  },
  heroFeels: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary
  },
  card: {
    paddingVertical: 14
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textTertiary,
    marginBottom: 12
  },
  sectionHint: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 17,
    marginTop: -12,
    marginBottom: 12
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12
  },
  detailCell: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 6
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary
  },
  detailHint: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textTertiary
  },
  aqiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14
  },
  aqiIndex: {
    fontSize: 36,
    fontWeight: '900',
    color: colors.primaryDark
  },
  aqiLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary
  },
  aqiMeta: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary
  },
  forecastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: 12
  },
  forecastDate: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary
  },
  forecastCond: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary
  },
  forecastTemps: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary
  },
  activityPill: {
    minWidth: 40,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.successLight,
    alignItems: 'center'
  },
  activityText: {
    fontSize: 12,
    fontWeight: '900',
    color: colors.success
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary
  }
});