import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import BottomSheet, { BottomSheetScrollView, BottomSheetView } from '@gorhom/bottom-sheet';
import Icon from 'react-native-vector-icons/Feather';
import MapLibreGL from '@maplibre/maplibre-react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Screen from '@components/layout/Screen';
import Card from '@components/common/Card';
import Button from '@components/common/Button';
import Skeleton, { SkeletonRow } from '@components/common/Skeleton';
import { useAppSelector } from '@store/hooks';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';
import { formatDateDdMmYyyy } from '@utils/dateFormat';
import { searchPlaces } from '@api/nominatim';

const OSM_MAX_ZOOM = 17;

const OSM_RASTER_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
      maxzoom: OSM_MAX_ZOOM
    }
  },
  layers: [
  {
    id: 'osm',
    type: 'raster',
    source: 'osm'
  }]

};

function sanitizeCoordinate(lat, lon) {
  let la = Number(lat);
  let lo = Number(lon);
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return null;

  // Valid ranges: lat [-90..90], lon [-180..180]
  const latOk = Math.abs(la) <= 90;
  const lonOk = Math.abs(lo) <= 180;
  const swappedLatOk = Math.abs(lo) <= 90;
  const swappedLonOk = Math.abs(la) <= 180;
  if ((!latOk || !lonOk) && swappedLatOk && swappedLonOk) {
    const tmp = la;
    la = lo;
    lo = tmp;
  }

  if (Math.abs(la) > 90 || Math.abs(lo) > 180) return null;
  return [lo, la];
}

export default function MapScreen() {
  const c = useColors();
  const navigation = useNavigation();
  const bottomSheetRef = useRef(null);
  const cameraRef = useRef(null);
  const searchInputRef = useRef(null);
  const snapPoints = useMemo(() => ['18%', '46%', '75%'], []);

  const activeTrip = useAppSelector((s) => {
    const id = s.trips.activeTripId;
    return id ? s.trips.trips.find((t) => t.id === id) ?? null : null;
  });

  const [selectedStopId, setSelectedStopId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  const [showRouteLine, setShowRouteLine] = useState(true);
  const [showStopDots, setShowStopDots] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      // When leaving the Map tab (switching tabs) reset search state.
      return () => {
        setSearchQuery('');
        setSearchResults([]);
        setSearchError(null);
        setSearchLoading(false);
        setShowSuggestions(false);
        setLayersOpen(false);
        Keyboard.dismiss();
      };
    }, [])
  );

  const stopPoints = useMemo(() => {
    const pts = [];
    if (!activeTrip?.itinerary?.length) return pts;
    for (const day of activeTrip.itinerary) {
      for (const stop of day.stops ?? []) {
        const la = stop.coordinates?.latitude;
        const lo = stop.coordinates?.longitude;
        const coord = sanitizeCoordinate(la, lo);
        if (!coord) continue;
        pts.push({
          id: stop.id,
          title: stop.name,
          dayLabel: `Day ${day.dayNumber} · ${formatDateDdMmYyyy(day.date)}`,
          coordinate: coord
        });
      }
    }
    return pts;
  }, [activeTrip?.itinerary]);

  const selectedStop = useMemo(() => {
    if (!selectedStopId) return null;
    return stopPoints.find((p) => p.id === selectedStopId) ?? null;
  }, [selectedStopId, stopPoints]);

  const stopListItems = useMemo(() => {
    if (!activeTrip?.itinerary?.length) return [];
    const out = [];
    for (const day of activeTrip.itinerary) {
      out.push({
        type: 'day',
        key: `day_${day.id}`,
        dayNumber: day.dayNumber,
        date: day.date,
        theme: day.theme
      });
      for (const stop of day.stops ?? []) {
        const coord = sanitizeCoordinate(stop.coordinates?.latitude, stop.coordinates?.longitude);
        out.push({
          type: 'stop',
          key: `stop_${stop.id}`,
          stopId: stop.id,
          title: stop.name,
          dayLabel: `Day ${day.dayNumber} · ${formatDateDdMmYyyy(day.date)}`,
          coordinate: coord
        });
      }
    }
    return out;
  }, [activeTrip?.itinerary]);

  const focusCoordinate = useMemo(() => {
    return (coord, zoomLevel = 14) => {
      if (!Array.isArray(coord) || coord.length < 2) return;
      cameraRef.current?.setCamera({
        centerCoordinate: coord,
        zoomLevel,
        animationDuration: 450
      });
    };
  }, []);

  useEffect(() => {
    // Keep selection valid when trip changes.
    if (selectedStopId && !stopPoints.some((p) => p.id === selectedStopId)) {
      setSelectedStopId(null);
    }
  }, [selectedStopId, stopPoints]);

  const initialCamera = useMemo(() => {
    const fallback = {
      centerCoordinate: [78.9629, 20.5937],
      zoomLevel: 3
    };
    if (!stopPoints.length) return fallback;
    if (stopPoints.length === 1) return { centerCoordinate: stopPoints[0].coordinate, zoomLevel: 11 };
    const lats = stopPoints.map((p) => p.coordinate[1]);
    const lons = stopPoints.map((p) => p.coordinate[0]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);
    const centerCoordinate = [(minLon + maxLon) / 2, (minLat + maxLat) / 2];
    return { centerCoordinate, zoomLevel: 5 };
  }, [stopPoints]);

  const bounds = useMemo(() => {
    if (stopPoints.length < 2) return null;
    const lats = stopPoints.map((p) => p.coordinate[1]);
    const lons = stopPoints.map((p) => p.coordinate[0]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);
    const sw = [minLon, minLat];
    const ne = [maxLon, maxLat];
    return { sw, ne };
  }, [stopPoints]);

  const routeGeoJson = useMemo(() => {
    if (stopPoints.length < 2) return null;
    return {
      type: 'FeatureCollection',
      features: [
      {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: stopPoints.map((p) => p.coordinate)
        }
      }]

    };
  }, [stopPoints]);

  const stopsGeoJson = useMemo(() => {
    if (!stopPoints.length) return null;
    return {
      type: 'FeatureCollection',
      features: stopPoints.map((p) => ({
        type: 'Feature',
        properties: { id: p.id, title: p.title, dayLabel: p.dayLabel },
        geometry: { type: 'Point', coordinates: p.coordinate }
      }))
    };
  }, [stopPoints]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 3) {
      setSearchResults([]);
      setSearchError(null);
      setSearchLoading(false);
      return;
    }

    let alive = true;
    setSearchLoading(true);
    setSearchError(null);

    const t = setTimeout(() => {
      searchPlaces(q, 8).
      then((r) => {
        if (!alive) return;
        setSearchResults(r);
      }).
      catch((e) => {
        if (!alive) return;
        setSearchResults([]);
        setSearchError(e instanceof Error ? e.message : String(e));
      }).
      finally(() => {
        if (!alive) return;
        setSearchLoading(false);
      });
    }, 320);

    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [searchQuery]);

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']}>
      <View style={styles.mapCanvas}>
        <MapLibreGL.MapView
          style={StyleSheet.absoluteFillObject}
          mapStyle={OSM_RASTER_STYLE}
          onPress={() => {
            // Tapping anywhere on the map should dismiss keyboard + hide suggestions.
            if (showSuggestions) setShowSuggestions(false);
            if (layersOpen) setLayersOpen(false);
            Keyboard.dismiss();
            searchInputRef.current?.blur();
          }}>
          
          <MapLibreGL.Camera
            ref={cameraRef}
            zoomLevel={initialCamera.zoomLevel}
            centerCoordinate={initialCamera.centerCoordinate}
            maxZoomLevel={OSM_MAX_ZOOM}
            animationDuration={0} />
          

          {showRouteLine && routeGeoJson ?
          <MapLibreGL.ShapeSource id="routeSource" shape={routeGeoJson}>
              <MapLibreGL.LineLayer
              id="routeLine"
              style={{
                lineColor: colors.primary,
                lineWidth: 3,
                lineOpacity: 0.9,
                lineJoin: 'round',
                lineCap: 'round'
              }} />
            
            </MapLibreGL.ShapeSource> :
          null}

          {showStopDots && stopsGeoJson ?
          <MapLibreGL.ShapeSource
            id="stopsSource"
            shape={stopsGeoJson}
            onPress={(e) => {
              const f = e?.features?.[0];
              const id = f?.properties?.id;
              if (!id) return;
              setSelectedStopId(String(id));
              const coord = f?.geometry?.coordinates;
              focusCoordinate(coord, 14);
              bottomSheetRef.current?.snapToIndex(1);
            }}>
            
              <MapLibreGL.CircleLayer
              id="stopsOuter"
              style={{
                circleColor: 'rgba(255,255,255,0.95)',
                circleRadius: 11,
                circleStrokeWidth: 2,
                circleStrokeColor: colors.primary,
                circlePitchAlignment: 'map'
              }} />
            
              <MapLibreGL.CircleLayer
              id="stopsInner"
              style={{
                circleColor: colors.primary,
                circleRadius: 4,
                circlePitchAlignment: 'map'
              }} />
            
              {selectedStopId ?
            <MapLibreGL.CircleLayer
              id="stopsSelectedOuter"
              filter={['==', ['get', 'id'], selectedStopId]}
              style={{
                circleColor: 'rgba(255,255,255,0.98)',
                circleRadius: 12,
                circleStrokeWidth: 2.5,
                circleStrokeColor: colors.danger,
                circlePitchAlignment: 'map'
              }} /> :

            null}
              {selectedStopId ?
            <MapLibreGL.CircleLayer
              id="stopsSelectedInner"
              filter={['==', ['get', 'id'], selectedStopId]}
              style={{
                circleColor: colors.danger,
                circleRadius: 4.5,
                circlePitchAlignment: 'map'
              }} /> :

            null}
            </MapLibreGL.ShapeSource> :
          null}
        </MapLibreGL.MapView>

        <View style={styles.topBar}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Explore</Text>
          <View
            style={[styles.searchPill, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}
            pointerEvents="box-none">
            <Icon name="search" size={16} color={c.textSecondary} />
            <TextInput
              ref={searchInputRef}
              placeholder="Search places"
              placeholderTextColor={c.textTertiary}
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              style={[styles.searchText, { color: c.textSecondary }]}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search" />
            
            {searchQuery.length ?
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => {
                setSearchQuery('');
                setSearchResults([]);
                setSearchError(null);
                setShowSuggestions(false);
                // Keyboard.dismiss();
                // searchInputRef.current?.blur();
              }}
              hitSlop={10}>
              
                <Icon name="x" size={16} color={c.textSecondary} />
              </Pressable> :
            null}
          </View>

          {showSuggestions ?
          <View style={styles.suggestionsWrap} pointerEvents="box-none">
              <View style={[styles.suggestionsCard, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
                {searchError ? <Text style={styles.searchError}>{searchError}</Text> : null}

                {searchLoading ? <Text style={[styles.searchMeta, { color: c.textSecondary }]}>Searching…</Text> : null}

                {searchResults.length ?
              <ScrollView
                  style={styles.resultsScroll}
                  nestedScrollEnabled
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}>
                  <View style={styles.resultsList}>
                    {searchResults.slice(0, 10).map((r, idx) => (
                      <Pressable
                        key={`${r.latitude}-${r.longitude}-${idx}`}
                        style={({ pressed }) => [
                          styles.resultRow,
                          { backgroundColor: c.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' },
                          pressed && { opacity: 0.9 }
                        ]}
                        onPress={() => {
                          const coord = [r.longitude, r.latitude];
                          cameraRef.current?.setCamera({
                            centerCoordinate: coord,
                            zoomLevel: 13,
                            animationDuration: 550
                          });
                          setSearchQuery(r.displayName);
                          setSelectedStopId(null);
                          setShowSuggestions(false);
                          Keyboard.dismiss();
                          searchInputRef.current?.blur();
                        }}>
                        <View style={styles.resultIcon}>
                          <Icon name="map-pin" size={16} color={colors.primary} />
                        </View>
                        <Text style={[styles.resultText, { color: c.textPrimary }]} numberOfLines={2}>
                          {r.displayName}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView> :
              searchLoading ?
              <View style={styles.resultsList}>
                    <View style={styles.resultRow}>
                      <View style={styles.resultIcon}>
                        <Skeleton width={32} height={32} radius={10} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <SkeletonRow lines={2} />
                      </View>
                    </View>
                    <View style={styles.resultRow}>
                      <View style={styles.resultIcon}>
                        <Skeleton width={32} height={32} radius={10} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <SkeletonRow lines={2} />
                      </View>
                    </View>
                  </View> :
              searchQuery.trim().length >= 3 && !searchLoading && !searchError ?
              <Text style={[styles.searchMeta, { color: c.textSecondary }]}>No results.</Text> :

              <Text style={[styles.searchMeta, { color: c.textSecondary }]}>Type at least 3 characters.</Text>
              }
              </View>
            </View> :
          null}
        </View>

        <View style={styles.fabRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Recenter"
            style={({ pressed }) => [
              styles.fab,
              { backgroundColor: c.surfaceElevated, borderColor: c.border },
              pressed && { opacity: 0.9 }
            ]}
            onPress={() => {
              if (!cameraRef.current) return;
              if (!stopPoints.length) return;

              if (bounds) {
                cameraRef.current.fitBounds(bounds.ne, bounds.sw, 70, 450);
                return;
              }

              cameraRef.current.setCamera({
                centerCoordinate: stopPoints[0].coordinate,
                zoomLevel: 11,
                animationDuration: 450
              });
            }}>
            
            <Icon name="crosshair" size={18} color={c.textPrimary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Layers"
            style={({ pressed }) => [
              styles.fab,
              { backgroundColor: c.surfaceElevated, borderColor: c.border },
              pressed && { opacity: 0.9 }
            ]}
            onPress={() => {
              setLayersOpen((v) => !v);
              if (!layersOpen) {
                Keyboard.dismiss();
                searchInputRef.current?.blur();
                setShowSuggestions(false);
              }
            }}>
            
            <Icon name="layers" size={18} color={c.textPrimary} />
          </Pressable>
        </View>

        {layersOpen ? (
          <View style={styles.layersPopover} pointerEvents="box-none">
            <View style={[styles.layersCard, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
              <Text style={[styles.layersTitle, { color: c.textPrimary }]}>Layers</Text>
              <View style={styles.layersRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Toggle route line"
                  onPress={() => setShowRouteLine((v) => !v)}
                  style={({ pressed }) => [
                    styles.layerChip,
                    { borderColor: c.border, backgroundColor: showRouteLine ? c.primaryLight : c.surface },
                    pressed && { opacity: 0.92 }
                  ]}>
                  <Text style={[styles.layerChipText, { color: showRouteLine ? colors.primary : c.textSecondary }]}>
                    Route
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Toggle stop dots"
                  onPress={() => setShowStopDots((v) => !v)}
                  style={({ pressed }) => [
                    styles.layerChip,
                    { borderColor: c.border, backgroundColor: showStopDots ? c.primaryLight : c.surface },
                    pressed && { opacity: 0.92 }
                  ]}>
                  <Text style={[styles.layerChipText, { color: showStopDots ? colors.primary : c.textSecondary }]}>
                    Stops
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}
      </View>

      <BottomSheet
        ref={bottomSheetRef}
        index={0}
        snapPoints={snapPoints}
        backgroundStyle={styles.sheetBg}
        handleIndicatorStyle={styles.handleIndicator}>
        
        <BottomSheetView style={styles.sheetContent}>
          {activeTrip ?
          <Card>
              <Text style={[styles.sheetTitle, { color: c.textPrimary }]} numberOfLines={1}>
                {activeTrip.destination}
              </Text>
              <Text style={[styles.sheetSub, { color: c.textSecondary }]}>
                {activeTrip.country} • {formatDateDdMmYyyy(activeTrip.startDate)} →{' '}
                {formatDateDdMmYyyy(activeTrip.endDate)}
              </Text>
              {selectedStop ?
            <View style={{ marginTop: 10 }}>
                  <Text style={[styles.stopTitle, { color: c.textPrimary }]} numberOfLines={1}>
                    {selectedStop.title}
                  </Text>
                  <Text style={[styles.stopSub, { color: c.textSecondary }]} numberOfLines={1}>
                    {selectedStop.dayLabel}
                  </Text>
                </View> :
            null}

              {stopPoints.length ? (
                <View style={{ marginTop: 12 }}>
                  <Text style={[styles.stopListLabel, { color: c.textTertiary }]}>Stops</Text>
                  <BottomSheetScrollView
                    style={styles.stopList}
                    contentContainerStyle={styles.stopListContent}
                    nestedScrollEnabled
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}>
                    {stopListItems.map((it) => {
                      if (it.type === 'day') {
                        return (
                          <View key={it.key} style={styles.dayGroupHeader}>
                            <Text style={[styles.dayGroupTitle, { color: c.textPrimary }]}>
                              Day {it.dayNumber}
                            </Text>
                            <Text style={[styles.dayGroupMeta, { color: c.textSecondary }]} numberOfLines={1}>
                              {formatDateDdMmYyyy(it.date)}{it.theme ? ` • ${it.theme}` : ''}
                            </Text>
                          </View>
                        );
                      }

                      const selected = String(it.stopId) === String(selectedStopId);
                      return (
                        <Pressable
                          key={it.key}
                          onPress={() => {
                            setSelectedStopId(String(it.stopId));
                            if (it.coordinate) focusCoordinate(it.coordinate, 14);
                          }}
                          style={({ pressed }) => [
                            styles.stopListRow,
                            {
                              backgroundColor: selected ? c.primaryLight : c.surface,
                              borderColor: selected ? 'rgba(26,107,255,0.30)' : c.border
                            },
                            pressed && { opacity: 0.92 }
                          ]}>
                          <View style={styles.stopDot} />
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <Text style={[styles.stopListTitle, { color: c.textPrimary }]} numberOfLines={1}>
                              {it.title}
                            </Text>
                            <Text style={[styles.stopListMeta, { color: c.textSecondary }]} numberOfLines={1}>
                              {it.dayLabel}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </BottomSheetScrollView>
                </View>
              ) : null}
              <View style={styles.sheetActions}>
                <Button
                  label="View itinerary"
                  onPress={() => {
                    navigation.navigate('HomeTab', {
                      screen: 'Itinerary',
                      params: { tripId: activeTrip.id }
                    });
                  }}
                />
                {selectedStopId ? (
                  <Button
                    label="Open stop"
                    variant="secondary"
                    onPress={() => {
                      const stop =
                        activeTrip.itinerary?.flatMap((d) => d.stops ?? []).find((s) => String(s.id) === String(selectedStopId)) ??
                        null;
                      if (!stop) return;
                      navigation.navigate('HomeTab', {
                        screen: 'StopDetail',
                        params: { stop, tripId: activeTrip.id }
                      });
                    }}
                  />
                ) : null}
                <Button
                  label="Add stop"
                  variant="secondary"
                  onPress={() => {
                    if (__DEV__) console.warn('[Map] Add stop not implemented yet');
                  }}
                />
              </View>
            </Card> :

          <Card>
              <Text style={[styles.sheetTitle, { color: c.textPrimary }]}>No active trip</Text>
              <Text style={[styles.sheetSub, { color: c.textSecondary }]}>Create a trip on Home to unlock map planning.</Text>
              <View style={styles.sheetActions}>
                <Button label="Go to Home" onPress={() => navigation.navigate('HomeTab')} />
              </View>
            </Card>
          }
        </BottomSheetView>
      </BottomSheet>
    </Screen>);

}

const styles = StyleSheet.create({
  mapCanvas: {
    flex: 1,
    backgroundColor: colors.background
  },
  topBar: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 10,
    gap: 12,
    zIndex: 50,
    elevation: 50
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary
  },
  searchPill: {
    minHeight: 44,
    borderRadius: 999,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  searchText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
    paddingVertical: 10
  },
  suggestionsWrap: {
    position: 'relative',
    zIndex: 60,
    elevation: 60
  },
  suggestionsCard: {
    marginTop: -8,
    borderRadius: 16,
    padding: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  resultsScroll: {
    maxHeight: 260
  },
  fabRow: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    gap: 10
  },
  fab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  layersPopover: {
    position: 'absolute',
    right: 16,
    bottom: 120,
    zIndex: 80,
    elevation: 80
  },
  layersCard: {
    borderRadius: 16,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth
  },
  layersTitle: {
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 10
  },
  layersRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap'
  },
  layerChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth
  },
  layerChipText: {
    fontSize: 12,
    fontWeight: '800'
  },
  sheetBg: {
    backgroundColor: colors.background
  },
  handleIndicator: {
    backgroundColor: 'rgba(0,0,0,0.18)',
    width: 46
  },
  sheetContent: {
    paddingHorizontal: 16,
    paddingTop: 8
  },
  searchMeta: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary
  },
  searchError: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
    color: colors.danger
  },
  resultsList: {
    marginTop: 10,
    gap: 8
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.03)'
  },
  resultIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  resultText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 16
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 6
  },
  sheetSub: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary
  },
  stopTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.textPrimary
  },
  stopSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary
  },
  stopListLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase'
  },
  stopList: {
    marginTop: 10,
    maxHeight: 220
  },
  stopListContent: {
    paddingBottom: 6
  },
  dayGroupHeader: {
    marginTop: 6,
    marginBottom: 8,
    paddingHorizontal: 2
  },
  dayGroupTitle: {
    fontSize: 12,
    fontWeight: '900'
  },
  dayGroupMeta: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '700'
  },
  stopListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8
  },
  stopDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary
  },
  stopListTitle: {
    fontSize: 12,
    fontWeight: '900'
  },
  stopListMeta: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '700'
  },
  sheetActions: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap'
  }
});