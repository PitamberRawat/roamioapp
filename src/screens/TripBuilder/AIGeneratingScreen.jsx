import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';

import Icon from 'react-native-vector-icons/Feather';

import Screen from '@components/layout/Screen';
import Card from '@components/common/Card';
import Button from '@components/common/Button';
import Skeleton, { SkeletonRow } from '@components/common/Skeleton';
import { useToast } from '@components/common/ToastProvider';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';
import { addTrip, updateTrip } from '@store/slices/tripSlice';
import { useAppDispatch } from '@store/hooks';
import { useStore } from 'react-redux';


import { generateItineraryV3 } from '@api/ai/aiItinerary';
import { enrichTripDestination } from '@api/tripEnrichment';



/** Stable string so the effect does not re-fire on unrelated object identity churn. */
function serializeTripInput(input) {
  return JSON.stringify({
    d: input.destination,
    s: input.startDate,
    e: input.endDate,
    ts: input.travelStyles,
    gt: input.groupType,
    gs: input.groupSize,
    bl: input.budgetLevel,
    ba: input.budgetAmount,
    c: input.currency
  });
}

export default function AIGeneratingScreen({ navigation, route }) {
  const c = useColors();
  const dispatch = useAppDispatch();
  const store = useStore();
  const toast = useToast();
  const { tripInput, existingTripId } = route.params;

  const tripInputSignature = useMemo(() => serializeTripInput(tripInput), [tripInput]);

  const tripInputRef = useRef(tripInput);
  tripInputRef.current = tripInput;

  const [status, setStatus] = useState('loading');
  const [phase, setPhase] = useState('Preparing…');
  const [errorMsg, setErrorMsg] = useState('');
  const [errorDebug, setErrorDebug] = useState('');
  /** Trip id to open after success (stable for navigation). */
  const [resultTripId, setResultTripId] = useState(null);

  const generationIdRef = useRef(0);

  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1400,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  const spinStyle = useMemo(() => {
    const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['-12deg', '12deg'] });
    return { transform: [{ rotate }] };
  }, [spin]);

  const fact = useMemo(() => {
    // Keep this deterministic and offline-friendly. We rotate copy only while loading.
    const d = String(tripInput?.destination ?? '').trim();
    const short = d ? d.split(',')[0] : 'your destination';
    return [
      `Clustering stops to minimize travel time in ${short}.`,
      `Balancing must-see sights with local gems in ${short}.`,
      `Optimizing your day flow: mornings → afternoons → evenings.`,
      `Adding short tips so you spend less time planning.`
    ];
  }, [tripInput?.destination]);

  const [factIdx, setFactIdx] = useState(0);
  useEffect(() => {
    if (status !== 'loading') return;
    const t = setInterval(() => setFactIdx((i) => (i + 1) % fact.length), 2600);
    return () => clearInterval(t);
  }, [fact.length, status]);

  const onCancel = useCallback(() => {
    // Invalidate any in-flight async work. We intentionally don't try to hard-abort network calls here;
    // the stale-run guard prevents state updates and trip persistence.
    generationIdRef.current += 1;
    setStatus('cancelled');
    setPhase('Cancelled');
    navigation.goBack();
  }, [navigation]);

  const runGeneration = useCallback(async () => {
    const input = tripInputRef.current;
    const myGeneration = ++generationIdRef.current;

    setStatus('loading');
    setPhase('Preparing…');
    setErrorMsg('');
    setErrorDebug('');
    setResultTripId(null);

    const tripId = existingTripId ?? `trip_${Date.now()}_${Math.random().toString(16).slice(2)}`;

    try {
      const enrichmentPromise = enrichTripDestination(input.destination);

      const itinerary = await generateItineraryV3({
        tripId,
        input,
        onProgress: (msg) => {
          if (generationIdRef.current === myGeneration) {
            setPhase(msg);
          }
        }
      });

      if (generationIdRef.current !== myGeneration) {
        return;
      }

      if (generationIdRef.current === myGeneration) {
        setPhase('Finalizing trip…');
      }

      const enrichment = await enrichmentPromise.catch(() => null);

      const prior =
      existingTripId != null ? store.getState().trips.trips.find((t) => t.id === existingTripId) : undefined;

      const trip = {
        id: tripId,
        destination: input.destination,
        country: enrichment?.country ?? prior?.country ?? '',
        countryCode: enrichment?.countryCode ?? prior?.countryCode ?? '',
        coverImageUrl: enrichment?.coverImageUrl ?? prior?.coverImageUrl ?? '',
        coverImageBlurHash: enrichment?.coverImageBlurHash ?? prior?.coverImageBlurHash ?? '',
        startDate: input.startDate,
        endDate: input.endDate,
        status: prior?.status ?? 'planning',
        travelStyle: input.travelStyles ?? [],
        groupSize: input.groupSize,
        groupType: input.groupType,
        budgetTotal: input.budgetAmount,
        budgetCurrency: input.currency,
        createdAt: prior?.createdAt ?? new Date().toISOString(),
        itinerary
      };

      if (existingTripId) {
        dispatch(updateTrip({ tripId: existingTripId, updates: trip }));
        toast.show({ title: 'Updated', message: 'Trip itinerary regenerated.', tone: 'success' });
      } else {
        dispatch(addTrip(trip));
        toast.show({ title: 'Saved', message: 'Trip created locally.', tone: 'success' });
      }

      // If enrichment came back empty, try a late update (best-effort) so covers still appear even if
      // the network was briefly unavailable during the initial fetch.
      const needsLateEnrichment =
      (!trip.coverImageUrl || !trip.country || !trip.countryCode) && generationIdRef.current === myGeneration;

      if (needsLateEnrichment) {
        void enrichTripDestination(input.destination).then((late) => {
          if (!late || generationIdRef.current !== myGeneration) return;
          const updates = {};
          if (late.coverImageUrl && !trip.coverImageUrl) updates.coverImageUrl = late.coverImageUrl;
          if (late.coverImageBlurHash && !trip.coverImageBlurHash) updates.coverImageBlurHash = late.coverImageBlurHash;
          if (late.country && !trip.country) updates.country = late.country;
          if (late.countryCode && !trip.countryCode) updates.countryCode = late.countryCode;
          if (Object.keys(updates).length === 0) return;
          dispatch(updateTrip({ tripId, updates }));
        });
      }

      if (generationIdRef.current !== myGeneration) {
        return;
      }

      setResultTripId(tripId);
      setStatus('success');
    } catch (e) {
      if (generationIdRef.current !== myGeneration) {
        return;
      }

      const err = e;
      const msgCandidate =
      (typeof err?.message === 'string' ? err.message : undefined) ?? (
      typeof e === 'string' ? e : undefined) ?? (
      e instanceof Error ? e.toString() : undefined) ??
      undefined;

      const msg = msgCandidate && msgCandidate.trim().length > 0 ? msgCandidate : 'Failed to generate itinerary';

      let dbg = '';
      try {
        dbg = JSON.stringify(
          {
            name: err?.name,
            message: err?.message,
            stack: err?.stack,
            response: err?.response
          },
          null,
          2
        );
      } catch {
        dbg = String(e);
      }

      setStatus('error');
      setErrorMsg(msg);
      setErrorDebug(dbg);
    }
  }, [dispatch, existingTripId, store]);

  const progressSteps = useMemo(() => {
    const raw = String(phase ?? '');
    const steps = [
      { key: 'prep', label: 'Preparing' },
      { key: 'gen', label: 'Generating' },
      { key: 'enrich', label: 'Enriching' },
      { key: 'final', label: 'Finalizing' }
    ];

    let idx = 0;
    if (/cancel/i.test(raw)) idx = 0; else
    if (/final/i.test(raw)) idx = 3; else
    if (/enrich/i.test(raw) || /wikipedia/i.test(raw)) idx = 2; else
    if (/generat/i.test(raw) || /cloud ai/i.test(raw) || /fallback ai/i.test(raw) || /osm/i.test(raw)) idx = 1;

    return { steps, activeIdx: idx };
  }, [phase]);

  useEffect(() => {
    void runGeneration();

    return () => {
      generationIdRef.current += 1;
    };
  }, [tripInputSignature, existingTripId, runGeneration]);

  const openItineraryTripId = resultTripId ?? existingTripId ?? null;

  return (
    <Screen safeAreaEdges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.heroBg}>
        <View style={[styles.heroOverlay, { backgroundColor: c.background === colors.background ? 'rgba(26,107,255,0.06)' : 'rgba(26,107,255,0.10)' }]} />
      </View>

      <View style={styles.header}>
        <Text style={[styles.title, { color: c.textPrimary }]}>Generating</Text>
        <Text style={[styles.sub, { color: c.textSecondary }]} numberOfLines={2}>Free AI with fallback (Groq/OpenRouter → OSM)</Text>
      </View>

      <View style={styles.body}>
        <Card style={styles.card}>
          {status === 'loading' ?
          <View style={styles.loadingBlock}>
              <View style={styles.hero}>
                <Animated.View style={[styles.heroIconWrap, spinStyle]}>
                  <Icon name="compass" size={22} color={colors.primary} />
                </Animated.View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.heroTitle, { color: c.textPrimary }]}>Building your itinerary</Text>
                  <Text style={[styles.heroSub, { color: c.textSecondary }]} numberOfLines={2}>
                    {phase || 'Working…'}
                  </Text>
                </View>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${Math.round((progressSteps.activeIdx / 3) * 100)}%` }
                  ]}
                />
              </View>

              <View style={styles.row}>
                <Skeleton width={18} height={18} radius={9} />
                <Text style={[styles.msg, { color: c.textSecondary }]}>This can take a few seconds…</Text>
              </View>
            <View style={styles.stepRow}>
              {progressSteps.steps.map((s, i) => {
                const on = i <= progressSteps.activeIdx;
                return (
                  <View key={s.key} style={[styles.stepPill, on && styles.stepPillOn]}>
                    <Text style={[styles.stepText, { color: c.textTertiary }, on && styles.stepTextOn]}>{s.label}</Text>
                  </View>
                );
              })}
            </View>
            <View style={{ marginTop: 10 }}>
              <SkeletonRow lines={2} />
            </View>

            <View style={[styles.factPill, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
              <Icon name="zap" size={14} color={colors.primary} />
              <Text style={[styles.factText, { color: c.textSecondary }]} numberOfLines={2}>
                {fact[factIdx]}
              </Text>
            </View>

            <View style={styles.actions}>
              <Button label="Cancel" variant="secondary" onPress={onCancel} />
            </View>
          </View> :
          status === 'success' ?
          <>
              <Text style={[styles.successTitle, { color: c.textPrimary }]}>{existingTripId ? 'Trip updated' : 'Trip created'}</Text>
              <Text style={[styles.msg, { color: c.textSecondary }]}>
                {existingTripId ? 'Your trip has been updated locally.' : 'Your trip is saved locally.'}
              </Text>
              <View style={styles.actions}>
                <Button
                label="Open itinerary"
                onPress={() => {
                  if (!openItineraryTripId) {
                    return;
                  }
                  // Reset stack so Back from Itinerary goes to Home (not TripBuilder / this screen).
                  navigation.dispatch(
                    CommonActions.reset({
                      index: 1,
                      routes: [{ name: 'Home' }, { name: 'Itinerary', params: { tripId: openItineraryTripId } }]
                    })
                  );
                }} />
              
                <Button label="Back to Home" variant="secondary" onPress={() => navigation.popToTop()} />
              </View>
            </> :
          status === 'cancelled' ?
          <>
              <Text style={[styles.successTitle, { color: c.textPrimary }]}>Cancelled</Text>
              <Text style={[styles.msg, { color: c.textSecondary }]}>No changes were saved.</Text>
              <View style={styles.actions}>
                <Button label="Back" variant="secondary" onPress={() => navigation.goBack()} />
              </View>
            </> :

          <>
              <Text style={styles.errorTitle}>Couldn’t generate</Text>
              <Text style={[styles.msg, { color: c.textSecondary }]}>{errorMsg}</Text>
              {errorDebug ? <Text style={[styles.debugBox, { color: c.textTertiary }]}>{errorDebug}</Text> : null}
              <View style={styles.actions}>
                <Button label="Retry" onPress={() => void runGeneration()} />
                <Button label="Back" variant="secondary" onPress={() => navigation.goBack()} />
              </View>
              <Text style={[styles.hint, { color: c.textTertiary }]}>
                Tip: if generation fails, try a simpler destination (e.g. "Goa", "Delhi", "Mumbai") and ensure the device has internet.
              </Text>
            </>
          }
        </Card>
      </View>
    </Screen>);

}

const styles = StyleSheet.create({
  heroBg: {
    ...StyleSheet.absoluteFillObject
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(26,107,255,0.06)'
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 6
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary
  },
  sub: {
    fontSize: 13,
    color: colors.textSecondary
  },
  body: {
    paddingHorizontal: 18,
    paddingTop: 8
  },
  card: {
    paddingVertical: 16
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  heroIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(26,107,255,0.18)'
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.textPrimary
  },
  heroSub: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    lineHeight: 16
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.06)',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: colors.primary
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  loadingBlock: {
    gap: 14
  },
  msg: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    fontWeight: '600',
    flex: 1
  },
  stepRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  stepPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: 'rgba(0,0,0,0.03)'
  },
  stepPillOn: {
    borderColor: 'rgba(26,107,255,0.25)',
    backgroundColor: colors.primaryLight
  },
  stepText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textTertiary
  },
  stepTextOn: {
    color: colors.primary
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 6
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.danger,
    marginBottom: 6
  },
  actions: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  factPill: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.08)'
  },
  factText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    color: colors.textSecondary
  },
  hint: {
    marginTop: 10,
    fontSize: 11,
    lineHeight: 16,
    color: colors.textTertiary
  },
  debugBox: {
    marginTop: 10,
    fontSize: 10,
    lineHeight: 14,
    color: colors.textTertiary,
    fontWeight: '600'
  }
});