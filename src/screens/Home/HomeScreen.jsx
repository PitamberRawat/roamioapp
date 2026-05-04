import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import Button from '@components/common/Button';
import EmptyState from '@components/common/EmptyState';
import BackgroundScreen from '@components/layout/BackgroundScreen';
import GlassCard from '@components/common/GlassCard';
import TripCard from '@components/trips/TripCard';
import { useDialog } from '@components/common/DialogProvider';
import { useToast } from '@components/common/ToastProvider';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { addTrip, deleteTrip, setActiveTrip } from '@store/slices/tripSlice';

import { colors } from '@theme/colors';
import useColors from '@theme/useColors';
import { useNavigation } from '@react-navigation/native';

import bg1 from '../../images/bg1.jpg';



export default function HomeScreen() {
  const c = useColors();
  const dispatch = useAppDispatch();
  const dialog = useDialog();
  const toast = useToast();
  const navigation = useNavigation();
  const trips = useAppSelector((s) => s.trips.trips);
  const activeTripId = useAppSelector((s) => s.trips.activeTripId);

  const sortedTrips = useMemo(() => {
    return [...trips].sort((a, b) => a.createdAt < b.createdAt ? 1 : -1);
  }, [trips]);

  const onCreateDemoTrip = useCallback(() => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    const start = new Date(now);
    const end = new Date(now);
    end.setDate(end.getDate() + 4);

    const id = `trip_${Date.now()}_${Math.random().toString(16).slice(2)}`;

    const demo = {
      id,
      destination: 'Goa',
      country: 'India',
      countryCode: 'IN',
      coverImageUrl: '',
      startDate: fmt(start),
      endDate: fmt(end),
      status: 'planning',
      travelStyle: ['food', 'relaxation'],
      groupSize: 2,
      groupType: 'couple',
      budgetTotal: 45000,
      budgetCurrency: 'INR',
      createdAt: now.toISOString(),
      itinerary: []
    };

    dispatch(addTrip(demo));
    toast.show({ title: 'Demo trip added', message: 'Goa was added to your trips.', tone: 'success' });
  }, [dispatch, toast]);

  const onOpenTrip = useCallback(
    (tripId) => {
      dispatch(setActiveTrip({ tripId }));
    },
    [dispatch]
  );

  const onEditTrip = useCallback(
    (tripId) => {
      navigation.navigate('TripBuilder', { editTripId: tripId });
    },
    [navigation]
  );

  const onDeleteTrip = useCallback(
    (tripId, destination) => {
      dialog.confirm({
        title: 'Delete trip?',
        message: `Delete "${destination}"? This will remove the saved itinerary.`,
        confirmLabel: 'Delete',
        cancelLabel: 'Cancel',
        tone: 'danger',
        onConfirm: () => {
          dispatch(deleteTrip({ tripId }));
          toast.show({ title: 'Deleted', message: `Removed ${destination}.`, tone: 'success' });
        }
      });
    },
    [dispatch, dialog, toast]
  );

  return (
    <BackgroundScreen source={bg1} safeAreaEdges={['top', 'left', 'right', 'bottom']} contentStyle={styles.screen}>
      <GlassCard style={styles.headerCard} innerStyle={styles.headerInner}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: c.textPrimary }]}>Trips</Text>
          <View style={styles.headerRight}>
            {sortedTrips.length > 0 ? (
              <Button
                label="Weather"
                variant="secondary"
                onPress={() => {
                  const active = sortedTrips.find((t) => t.id === activeTripId) ?? sortedTrips[0];
                  navigation.navigate('Weather', { destination: active.destination, tripId: active.id });
                }}
              />
            ) : null}
            <Button label="New" onPress={() => navigation.navigate('TripBuilder')} accessibilityLabel="Create a new trip" />
          </View>
        </View>
      </GlassCard>

      {sortedTrips.length === 0 ? (
        <View style={styles.emptyWrap}>
          <GlassCard innerStyle={styles.emptyCardInner}>
            <Text style={[styles.sectionLabel, { color: c.textSecondary }]}>Getting started</Text>
            <EmptyState
              icon="compass"
              title="Plan your first trip"
              description="Create a trip to start building an itinerary, exploring the map, and saving journal moments."
              action={
                <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                  <Button label="Create demo trip" onPress={onCreateDemoTrip} />
                  <Button label="Build a trip" variant="secondary" onPress={() => navigation.navigate('TripBuilder')} />
                </View>
              }
            />
          </GlassCard>
        </View>
      ) : (
        <FlashList
          data={sortedTrips}
          keyExtractor={(item) => item.id}
          // FlashList v2 uses `estimatedItemSize` but some TS defs may lag; keep the runtime prop via cast.
          {...{ estimatedItemSize: 110 }}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
              <TripCard
                trip={item}
                variant="glass"
                onPress={() => {
                  onOpenTrip(item.id);
                  navigation.navigate('Itinerary', { tripId: item.id });
                }}
                onEdit={() => onEditTrip(item.id)}
                onDelete={() => onDeleteTrip(item.id, item.destination)}
              />
              {activeTripId === item.id ? <Text style={[styles.activeHint]}>Active</Text> : null}
            </View>
          )}
        />
      )}
    </BackgroundScreen>
  );

}

const styles = StyleSheet.create({
  screen: {
    paddingHorizontal: 18,
    paddingTop: 10
  },
  headerCard: {
    marginBottom: 10
  },
  headerInner: {
    padding: 12
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  headerRight: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    maxWidth: '62%'
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary
  },
  emptyWrap: {
    flex: 1,
    paddingTop: 18,
    gap: 10
  },
  emptyCardInner: {
    padding: 14
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textTertiary
  },
  listContent: {
    paddingTop: 6,
    paddingBottom: 120
  },
  cardWrap: {
    marginBottom: 12
  },
  activeHint: {
    marginTop: 8,
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '700',
    color: colors.success
  }
});