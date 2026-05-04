import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View } from
'react-native';

import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DatePicker from 'react-native-date-picker';
import Icon from 'react-native-vector-icons/Feather';

import Screen from '@components/layout/Screen';
import Card from '@components/common/Card';
import Button from '@components/common/Button';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';
import { formatDateDdMmYyyy } from '@utils/dateFormat';


import { useAppSelector } from '@store/hooks';
import { useCurrency } from '../../hooks/useCurrency';
import { searchPlaces } from '@api/nominatim';




const TRAVEL_STYLE_OPTIONS = [
'adventure',
'culture',
'food',
'nature',
'luxury',
'budget',
'nightlife',
'relaxation'];


const GROUP_TYPE_OPTIONS = ['solo', 'couple', 'friends', 'family'];

const BUDGET_OPTIONS = ['budget', 'mid-range', 'luxury'];

const DEFAULT_DESTINATION_HINT =
'You can make the destination more accurate by typing a city, area, or exact place.';

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function TripBuilderScreen({ navigation, route }) {
  const c = useColors();
  const prefillDestination = route.params?.prefillDestination?.trim() ?? '';
  const prefillSubtitle = route.params?.prefillSubtitle?.trim() || DEFAULT_DESTINATION_HINT;
  const editTripId = route.params?.editTripId;
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const editingTrip = useAppSelector((s) =>
  editTripId ? s.trips.trips.find((trip) => trip.id === editTripId) ?? null : null
  );
  const defaultCurrency = useAppSelector((s) => (s.user.defaultCurrency || 'USD').trim().toUpperCase() || 'USD');
  const { convert, formatMoney, rates, status } = useCurrency();

  const [destination, setDestination] = useState(prefillDestination);
  const destinationInputRef = React.useRef(null);
  const [destFocused, setDestFocused] = useState(false);
  const [destLoading, setDestLoading] = useState(false);
  const [destSuggestions, setDestSuggestions] = useState([]);
  const [destQueryErr, setDestQueryErr] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [travelStyles, setTravelStyles] = useState(['food', 'relaxation']);
  const [groupType, setGroupType] = useState('couple');
  const [groupSize, setGroupSize] = useState('');
  const [budgetLevel, setBudgetLevel] = useState('mid-range');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [currency, setCurrency] = useState('');
  const [pickerTarget, setPickerTarget] = useState(null);
  const [errors, setErrors] = useState({});

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const suggestedStartDate = formatDateDdMmYyyy(today);
  const suggestedEndDate = formatDateDdMmYyyy(new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000));

  const resolvedStartDate = useMemo(() => startDate ?? today, [startDate, today]);
  const resolvedEndDate = useMemo(
    () => endDate ?? new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000),
    [endDate, today]
  );
  const displayedStartDate = startDate ? formatDateDdMmYyyy(startDate) : '';
  const displayedEndDate = endDate ? formatDateDdMmYyyy(endDate) : '';

  useEffect(() => {
    if (prefillDestination) {
      setDestination(prefillDestination);
    }
  }, [prefillDestination]);

  // Destination autocomplete (Nominatim).
  useEffect(() => {
    let cancelled = false;
    let timer = null;

    const q = destination.trim();
    if (!destFocused) {
      setDestLoading(false);
      setDestSuggestions([]);
      setDestQueryErr('');
      return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
      };
    }

    if (q.length < 2) {
      setDestLoading(false);
      setDestSuggestions([]);
      setDestQueryErr('');
      return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
      };
    }

    setDestLoading(true);
    setDestQueryErr('');
    timer = setTimeout(() => {
      void (async () => {
        try {
          const results = await searchPlaces(q, 5);
          if (cancelled) return;
          setDestSuggestions(results);
        } catch (e) {
          if (cancelled) return;
          setDestSuggestions([]);
          setDestQueryErr(e instanceof Error ? e.message : 'Could not fetch suggestions');
        } finally {
          if (!cancelled) setDestLoading(false);
        }
      })();
    }, 400);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [destFocused, destination]);

  useEffect(() => {
    if (!editingTrip) {
      return;
    }

    setDestination(editingTrip.destination ?? '');
    setStartDate(editingTrip.startDate ? new Date(editingTrip.startDate) : null);
    setEndDate(editingTrip.endDate ? new Date(editingTrip.endDate) : null);
    setTravelStyles(editingTrip.travelStyle ?? ['food', 'relaxation']);
    setGroupType(editingTrip.groupType);
    setGroupSize(String(editingTrip.groupSize ?? ''));
    setBudgetLevel(
      editingTrip.budgetTotal <= 15000 ?
      'budget' :
      editingTrip.budgetTotal >= 100000 ?
      'luxury' :
      'mid-range'
    );
    setBudgetAmount(String(editingTrip.budgetTotal ?? ''));
    setCurrency(editingTrip.budgetCurrency ?? '');
  }, [editingTrip]);

  useEffect(() => {
    if (startDate && endDate && endDate < startDate) {
      setEndDate(startDate);
    }
  }, [endDate, startDate]);

  const budgetFxHint = useMemo(() => {
    const trimmed = currency.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(trimmed)) return null;
    const amt = parseFloat(budgetAmount.replace(/,/g, ''));
    if (!Number.isFinite(amt) || amt <= 0) return null;
    const home = defaultCurrency;
    if (trimmed === home) return null;
    if (status === 'loading' && !rates) return 'Loading exchange rate…';
    const v = convert(amt, trimmed, home);
    if (v == null) {
      return rates ? 'Could not convert with current rates — check the currency code.' : null;
    }
    return `About ${formatMoney(v, home)} at ECB reference rates (home: ${home}).`;
  }, [budgetAmount, convert, currency, defaultCurrency, formatMoney, rates, status]);

  const toggleTravelStyle = useCallback((style) => {
    setTravelStyles((current) => {
      if (current.includes(style)) {
        return current.length === 1 ? current : current.filter((item) => item !== style);
      }

      return [...current, style];
    });
  }, []);

  const totalDays = useMemo(() => {
    const start = startDate ?? today;
    const end = endDate ?? start;
    const ms = end.getTime() - start.getTime();
    return Math.max(1, Math.round(ms / (24 * 60 * 60 * 1000)) + 1);
  }, [endDate, startDate, today]);

  const validateForm = useCallback(() => {
    const nextErrors = {};

    if (!destination.trim()) {
      nextErrors.destination = 'Please enter a destination.';
    }
    if (!startDate) {
      nextErrors.startDate = 'Please choose a start date.';
    }
    if (!endDate) {
      nextErrors.endDate = 'Please choose an end date.';
    }
    if (!groupSize.trim()) {
      nextErrors.groupSize = 'Please enter group size.';
    } else if (!Number.isFinite(Number(groupSize)) || Number(groupSize) < 1) {
      nextErrors.groupSize = 'Group size must be at least 1.';
    }
    if (!budgetAmount.trim()) {
      nextErrors.budgetAmount = 'Please enter the total budget.';
    } else if (!Number.isFinite(Number(budgetAmount)) || Number(budgetAmount) <= 0) {
      nextErrors.budgetAmount = 'Budget must be greater than 0.';
    }
    if (!currency.trim()) {
      nextErrors.currency = 'Please enter a currency code.';
    } else if (!/^[A-Za-z]{3}$/.test(currency.trim())) {
      nextErrors.currency = 'Use a 3-letter currency code like INR or USD.';
    }

    return nextErrors;
  }, [budgetAmount, currency, destination, endDate, groupSize, startDate]);

  const onGenerate = useCallback(() => {
    const nextErrors = validateForm();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const tripInput = {
      destination: destination.trim(),
      startDate: toIsoDate(resolvedStartDate),
      endDate: toIsoDate(resolvedEndDate),
      travelStyles,
      groupType,
      groupSize: Math.max(1, Number(groupSize) || 1),
      budgetLevel,
      budgetAmount: Math.max(0, Number(budgetAmount) || 0),
      currency: currency.trim().toUpperCase() || 'INR'
    };

    navigation.navigate('AIGenerating', { tripInput, existingTripId: editTripId });
  }, [
  editTripId,
  budgetAmount,
  budgetLevel,
  currency,
  destination,
  groupSize,
  groupType,
  navigation,
  resolvedStartDate,
  resolvedEndDate,
  travelStyles,
  validateForm]
  );

  const pickerDate = pickerTarget === 'end' ? resolvedEndDate : resolvedStartDate;
  const minPickerDate = pickerTarget === 'end' ? resolvedStartDate : today;
  const showDatePicker = pickerTarget !== null;

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: c.textPrimary }]}>{editingTrip ? 'Edit trip' : 'New trip'}</Text>
        <Text style={[styles.sub, { color: c.textSecondary }]}>
          {editingTrip ?
          'Update trip details and regenerate the itinerary.' :
          'Build a clearer trip plan with dates, style, group, and budget.'}
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}>
        
        <ScrollView
          contentContainerStyle={[
          styles.body,
          { paddingBottom: Math.max(tabBarHeight + insets.bottom, 120) }]
          }
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none"
          showsVerticalScrollIndicator={false}>
          
          <Card style={styles.heroCard}>
            <Text style={[styles.heroEyebrow, { color: colors.primary }]}>Smart itinerary</Text>
            <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>Tell Roamio where, when, and how you want to travel.</Text>
            <Text style={[styles.heroCopy, { color: colors.textSecondary }]}>
              The more specific your details are, the better the itinerary will match your budget, pace, and group.
            </Text>
          </Card>

          <Card style={styles.sectionCard}>
            <Text style={[styles.label, { color: c.textTertiary }]}>Destination</Text>
            <Text style={[styles.helperText, { color: c.textSecondary }]}>{prefillSubtitle}</Text>
            <View style={styles.inputWrap}>
              <TextInput
                ref={destinationInputRef}
                value={destination}
                onChangeText={(value) => {
                  setDestination(value);
                  if (errors.destination) {
                    setErrors((current) => ({ ...current, destination: undefined }));
                  }
                }}
                onFocus={() => setDestFocused(true)}
                onBlur={() => {
                  // Let suggestion taps run before hiding the dropdown.
                  setTimeout(() => setDestFocused(false), 80);
                }}
                placeholder="New Delhi, India"
                placeholderTextColor={c.textTertiary}
                style={[
                  styles.input,
                  { backgroundColor: c.background, borderColor: c.border, color: c.textPrimary },
                  styles.inputWithClear,
                  errors.destination && styles.inputError
                ]}
                autoCorrect={false}
                autoCapitalize="words"
                returnKeyType="next"
              />
              {destination.trim().length > 0 ?
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear destination"
                  onPress={() => {
                    setDestination('');
                    setDestSuggestions([]);
                    setDestQueryErr('');
                    setDestFocused(true);
                    destinationInputRef.current?.focus?.();
                  }}
                  style={({ pressed }) => [styles.clearBtn, pressed && { opacity: 0.85 }]}>
                  <Icon name="x" size={18} color={c.textSecondary} />
                </Pressable> :
                null}
            </View>
            
            {destFocused && (destLoading || destSuggestions.length > 0) ?
              <View style={styles.suggestionsWrap}>
                {destLoading ?
                  <Text style={[styles.suggestionHint, { color: c.textSecondary }]}>Searching…</Text> :
                  null}
                <ScrollView
                  style={styles.suggestionsScroll}
                  nestedScrollEnabled
                  scrollEnabled
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}>
                  {destSuggestions.map((s, idx) => (
                    <Pressable
                      key={`${s.latitude}_${s.longitude}_${idx}`}
                      accessibilityRole="button"
                      accessibilityLabel={`Select destination ${s.displayName}`}
                      onPress={() => {
                        setDestination(s.displayName);
                        setDestSuggestions([]);
                        setDestFocused(false);
                        destinationInputRef.current?.blur?.();
                        Keyboard.dismiss();
                      }}
                      style={({ pressed }) => [styles.suggestionRow, pressed && { opacity: 0.92 }]}>
                      <Text style={[styles.suggestionTitle, { color: colors.textPrimary }]} numberOfLines={2}>
                        {s.displayName}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View> :
              null}

            {destFocused && destQueryErr ?
              <Text style={styles.suggestionErr} numberOfLines={2}>
                {destQueryErr}
              </Text> :
              null}
            {errors.destination ? <Text style={styles.errorText}>{errors.destination}</Text> : null}
          </Card>

          <Card style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>Dates</Text>
              <Text style={styles.tripLengthBadge}>{totalDays} days</Text>
            </View>

            <View style={styles.grid}>
              <View style={styles.gridItem}>
                <Text style={[styles.meta, { color: c.textSecondary }]}>Start date</Text>
                <Pressable
                  style={[styles.dateField, { backgroundColor: c.background, borderColor: c.border }, errors.startDate && styles.inputError]}
                  onPress={() => setPickerTarget('start')}>
                  
                  <Text style={[displayedStartDate ? styles.dateValue : styles.datePlaceholder, { color: displayedStartDate ? c.textPrimary : c.textTertiary }]}>
                    {displayedStartDate || suggestedStartDate}
                  </Text>
                </Pressable>
                {errors.startDate ? <Text style={styles.errorText}>{errors.startDate}</Text> : null}
              </View>
              <View style={styles.gridItem}>
                <Text style={[styles.meta, { color: c.textSecondary }]}>End date</Text>
                <Pressable
                  style={[styles.dateField, { backgroundColor: c.background, borderColor: c.border }, errors.endDate && styles.inputError]}
                  onPress={() => setPickerTarget('end')}>
                  
                  <Text style={[displayedEndDate ? styles.dateValue : styles.datePlaceholder, { color: displayedEndDate ? c.textPrimary : c.textTertiary }]}>
                    {displayedEndDate || suggestedEndDate}
                  </Text>
                </Pressable>
                {errors.endDate ? <Text style={styles.errorText}>{errors.endDate}</Text> : null}
              </View>
            </View>
          </Card>

          <Card style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>Travel style</Text>
            <View style={styles.pills}>
              {TRAVEL_STYLE_OPTIONS.map((style) => {
                const selected = travelStyles.includes(style);
                return (
                  <Pressable
                    key={style}
                    onPress={() => toggleTravelStyle(style)}
                    style={[styles.pill, { borderColor: c.border, backgroundColor: c.surface }, selected && styles.pillSelected]}>
                    
                    <Text style={[styles.pillText, { color: c.textSecondary }, selected && styles.pillTextSelected]}>{style}</Text>
                  </Pressable>);

              })}
            </View>
          </Card>

          <Card style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>Group</Text>
            <View style={styles.pills}>
              {GROUP_TYPE_OPTIONS.map((option) => {
                const selected = option === groupType;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setGroupType(option)}
                    style={[styles.pill, { borderColor: c.border, backgroundColor: c.surface }, selected && styles.pillSelected]}>
                    
                    <Text style={[styles.pillText, { color: c.textSecondary }, selected && styles.pillTextSelected]}>{option}</Text>
                  </Pressable>);

              })}
            </View>

            <View style={styles.grid}>
              <View style={styles.gridItem}>
                <Text style={[styles.meta, { color: c.textSecondary }]}>Group size</Text>
                <TextInput
                  value={groupSize}
                  onChangeText={(value) => {
                    setGroupSize(value);
                    if (errors.groupSize) {
                      setErrors((current) => ({ ...current, groupSize: undefined }));
                    }
                  }}
                  placeholder="2"
                  placeholderTextColor={c.textTertiary}
                  style={[styles.input, { backgroundColor: c.background, borderColor: c.border, color: c.textPrimary }, errors.groupSize && styles.inputError]}
                  keyboardType="number-pad"
                  returnKeyType="done" />
                
                {errors.groupSize ? <Text style={styles.errorText}>{errors.groupSize}</Text> : null}
              </View>
            </View>
          </Card>

          <Card style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>Budget</Text>
            <View style={styles.pills}>
              {BUDGET_OPTIONS.map((option) => {
                const selected = option === budgetLevel;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setBudgetLevel(option)}
                    style={[styles.pill, { borderColor: c.border, backgroundColor: c.surface }, selected && styles.pillSelected]}>
                    
                    <Text style={[styles.pillText, { color: c.textSecondary }, selected && styles.pillTextSelected]}>{option}</Text>
                  </Pressable>);

              })}
            </View>

            <View style={styles.grid}>
              <View style={styles.gridItem}>
                <Text style={[styles.meta, { color: c.textSecondary }]}>Budget amount</Text>
                <TextInput
                  value={budgetAmount}
                  onChangeText={(value) => {
                    setBudgetAmount(value);
                    if (errors.budgetAmount) {
                      setErrors((current) => ({ ...current, budgetAmount: undefined }));
                    }
                  }}
                  placeholder="8000"
                  placeholderTextColor={c.textTertiary}
                  style={[styles.input, { backgroundColor: c.background, borderColor: c.border, color: c.textPrimary }, errors.budgetAmount && styles.inputError]}
                  keyboardType="number-pad"
                  returnKeyType="done" />
                
                {errors.budgetAmount ? <Text style={styles.errorText}>{errors.budgetAmount}</Text> : null}
              </View>
              <View style={styles.gridItem}>
                <Text style={[styles.meta, { color: c.textSecondary }]}>Currency</Text>
                <TextInput
                  value={currency}
                  onChangeText={(value) => {
                    setCurrency(value);
                    if (errors.currency) {
                      setErrors((current) => ({ ...current, currency: undefined }));
                    }
                  }}
                  placeholder="INR"
                  placeholderTextColor={c.textTertiary}
                  style={[styles.input, { backgroundColor: c.background, borderColor: c.border, color: c.textPrimary }, errors.currency && styles.inputError]}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={3}
                  returnKeyType="done" />
                
                {errors.currency ? <Text style={styles.errorText}>{errors.currency}</Text> : null}
              </View>
            </View>
            {budgetFxHint ? <Text style={[styles.fxHint, { color: c.textSecondary }]}>{budgetFxHint}</Text> : null}
          </Card>

          <View style={styles.actions}>
            <Button
              label={editingTrip ? 'Save and regenerate' : 'Generate itinerary'}
              onPress={onGenerate}
              style={styles.primaryAction} />
            
            <Button label="Back" variant="secondary" onPress={() => navigation.goBack()} style={styles.secondaryAction} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <DatePicker
        modal
        mode="date"
        open={showDatePicker}
        date={pickerDate}
        minimumDate={minPickerDate}
        onConfirm={(date) => {
          if (pickerTarget === 'start') {
            setStartDate(date);
            setErrors((current) => ({ ...current, startDate: undefined }));
          } else if (pickerTarget === 'end') {
            setEndDate(date);
            setErrors((current) => ({ ...current, endDate: undefined }));
          }
          setPickerTarget(null);
        }}
        onCancel={() => setPickerTarget(null)} />
      
    </Screen>);

}

const styles = StyleSheet.create({
  flex: {
    flex: 1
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
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 14
  },
  heroCard: {
    backgroundColor: colors.primaryLight,
    borderColor: 'rgba(26,107,255,0.14)'
  },
  heroEyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 6
  },
  heroTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    color: colors.textPrimary
  },
  heroCopy: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary
  },
  sectionCard: {
    padding: 16,
    gap: 6
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textTertiary,
    marginBottom: 10
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 10,
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary
  },
  helperText: {
    marginBottom: 12,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary
  },
  input: {
    minHeight: 50,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#F6F8FC',
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600'
  },
  inputWrap: {
    position: 'relative'
  },
  inputWithClear: {
    paddingRight: 44
  },
  clearBtn: {
    position: 'absolute',
    right: 10,
    top: 0,
    bottom: 0,
    width: 36,
    alignItems: 'center',
    justifyContent: 'center'
  },
  inputError: {
    borderColor: colors.danger
  },
  suggestionsWrap: {
    marginTop: 10,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden'
  },
  suggestionsScroll: {
    maxHeight: 220
  },
  suggestionRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border
  },
  suggestionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary
  },
  suggestionHint: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary
  },
  suggestionErr: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '700',
    color: colors.danger
  },
  meta: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '700',
    marginBottom: 8
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  tripLengthBadge: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primaryDark,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  gridItem: {
    flex: 1,
    minWidth: 120
  },
  dateField: {
    minHeight: 50,
    borderRadius: 14,
    paddingHorizontal: 14,
    alignItems: 'flex-start',
    justifyContent: 'center',
    backgroundColor: '#F6F8FC',
    borderWidth: 1,
    borderColor: colors.border
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 16,
    color: colors.danger,
    fontWeight: '600'
  },
  fxHint: {
    marginTop: 12,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textSecondary
  },
  dateValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary
  },
  datePlaceholder: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textTertiary
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  pillSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight
  },
  pillText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'capitalize'
  },
  pillTextSelected: {
    color: colors.primary
  },
  actions: {
    marginTop: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  primaryAction: {
    flex: 1,
    minWidth: 160
  },
  secondaryAction: {
    flex: 1,
    minWidth: 120
  }
});