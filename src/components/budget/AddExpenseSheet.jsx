import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetScrollView, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import Icon from 'react-native-vector-icons/Feather';
import { colors } from '@theme/colors';
import Button from '@components/common/Button';


const CATEGORIES = [
{ key: 'food', label: 'Food', icon: 'coffee' },
{ key: 'transport', label: 'Transport', icon: 'navigation' },
{ key: 'activities', label: 'Activities', icon: 'map' },
{ key: 'accommodation', label: 'Stay', icon: 'home' },
{ key: 'shopping', label: 'Shopping', icon: 'shopping-bag' },
{ key: 'misc', label: 'Misc', icon: 'more-horizontal' }];

function normalizeCode(raw) {
  return raw.trim().toUpperCase().slice(0, 3);
}

/**
 * Title / amount / currency use refs + remount keys so each keystroke does not re-render
 * the whole BottomSheet (controlled TextInput + ScrollView was causing visible flicker).
 */
const AddExpenseSheet = forwardRef(function AddExpenseSheet(
{ tripId, defaultCurrency, onSave: onSaveProp },
handleRef)
{
  const ref = useRef(null);
  const snapPoints = useMemo(() => ['55%', '90%'], []);

  const titleDraft = useRef('');
  const amountDraft = useRef('');
  const currencyDraft = useRef('');
  const editingIdRef = useRef(null);
  const editingCreatedAtRef = useRef(null);

  /** Remount text inputs when sheet opens so defaultValue applies; do not bump on each keypress. */
  const [fieldSeed, setFieldSeed] = useState(0);
  const [initialInputs, setInitialInputs] = useState({ title: '', amount: '', currency: 'USD' });
  const [sheetMode, setSheetMode] = useState('add');
  const [category, setCategory] = useState('food');
  const [error, setError] = useState(null);

  const open = useCallback(
    (params) => {
      setError(null);
      const existing = params?.existing;
      const fallbackCur = normalizeCode(defaultCurrency || 'USD');

      if (existing) {
        editingIdRef.current = existing.id;
        editingCreatedAtRef.current = existing.createdAt;
        const ini = {
          title: existing.title ?? '',
          amount: String(existing.amount ?? ''),
          currency: normalizeCode(existing.currency || fallbackCur)
        };
        titleDraft.current = ini.title;
        amountDraft.current = ini.amount;
        currencyDraft.current = ini.currency;
        setInitialInputs(ini);
        setCategory(existing.category ?? 'food');
        setSheetMode('edit');
      } else {
        editingIdRef.current = null;
        editingCreatedAtRef.current = null;
        const ini = { title: '', amount: '', currency: fallbackCur };
        titleDraft.current = '';
        amountDraft.current = '';
        currencyDraft.current = fallbackCur;
        setInitialInputs(ini);
        setCategory('food');
        setSheetMode('add');
      }

      setFieldSeed((s) => s + 1);
      ref.current?.present();
    },
    [defaultCurrency]
  );

  const close = useCallback(() => {
    ref.current?.dismiss();
  }, []);

  useImperativeHandle(
    handleRef,
    () => ({
      open,
      close
    }),
    [close, open]
  );

  const onSave = useCallback(() => {
    const t = titleDraft.current.trim();
    const c = normalizeCode(currencyDraft.current || defaultCurrency || 'USD');
    const n = parseFloat(amountDraft.current.replace(/,/g, ''));
    if (!t) {
      setError('Add a short title (e.g. “Lunch”, “Taxi”, “Museum tickets”).');
      return;
    }
    if (!Number.isFinite(n) || n <= 0) {
      setError('Enter a valid amount greater than 0.');
      return;
    }
    if (!/^[A-Z]{3}$/.test(c)) {
      setError('Currency must be a 3-letter code like USD, EUR, INR.');
      return;
    }

    const editingId = editingIdRef.current;
    const id = editingId ?? `exp_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const item = {
      id,
      tripId,
      title: t,
      amount: Math.round(n * 100) / 100,
      currency: c,
      category,
      createdAt: editingCreatedAtRef.current ?? new Date().toISOString()
    };
    onSaveProp(item, editingId ? 'edit' : 'add');
    close();
  }, [category, close, defaultCurrency, onSaveProp, tripId]);

  const renderBackdrop = useCallback(
    (props) => <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />,
    []
  );

  return (
    <>
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        enablePanDownToClose
        enableOverDrag={false}
        keyboardBehavior="extend"
        keyboardBlurBehavior="none"
        android_keyboardInputMode="adjustResize"
        handleIndicatorStyle={{ backgroundColor: 'rgba(0,0,0,0.18)' }}
        backgroundStyle={{ backgroundColor: colors.surface }}>
        
        <BottomSheetScrollView
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews={false}
          contentContainerStyle={styles.sheetContent}>
          
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{sheetMode === 'edit' ? 'Edit expense' : 'Add expense'}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={styles.closeBtn}>
              <Icon name="x" size={18} color={colors.textSecondary} />
            </Pressable>
          </View>

          <Text style={styles.label}>Title</Text>
          <View collapsable={false}>
            <BottomSheetTextInput
              key={`title-${fieldSeed}`}
              defaultValue={initialInputs.title}
              onChangeText={(t) => {
                titleDraft.current = t;
              }}
              placeholder="e.g. Lunch, Taxi, Museum tickets"
              placeholderTextColor={colors.textTertiary}
              style={styles.input}
              returnKeyType="next"
              autoCorrect={false} />
            
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }} collapsable={false}>
              <Text style={styles.label}>Amount</Text>
              <BottomSheetTextInput
                key={`amount-${fieldSeed}`}
                defaultValue={initialInputs.amount}
                onChangeText={(t) => {
                  amountDraft.current = t;
                }}
                placeholder="0"
                placeholderTextColor={colors.textTertiary}
                keyboardType="decimal-pad"
                style={styles.input}
                returnKeyType="done" />
              
            </View>
            <View style={{ width: 110 }} collapsable={false}>
              <Text style={styles.label}>Currency</Text>
              <BottomSheetTextInput
                key={`currency-${fieldSeed}`}
                defaultValue={initialInputs.currency}
                onChangeText={(v) => {
                  const n = normalizeCode(v);
                  currencyDraft.current = n;
                }}
                placeholder={normalizeCode(defaultCurrency || 'USD')}
                placeholderTextColor={colors.textTertiary}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={3}
                style={styles.input}
                returnKeyType="done" />
              
            </View>
          </View>

          <Text style={styles.label}>Category</Text>
          <View style={styles.chips}>
            {CATEGORIES.map((c) => {
              const selected = c.key === category;
              return (
                <Pressable
                  key={c.key}
                  accessibilityRole="button"
                  accessibilityLabel={`Select category ${c.label}`}
                  onPress={() => setCategory(c.key)}
                  style={[styles.chip, selected && styles.chipOn]}>
                  
                  <Icon name={c.icon} size={14} color={selected ? colors.primary : colors.textTertiary} />
                  <Text style={[styles.chipText, selected && styles.chipTextOn]}>{c.label}</Text>
                </Pressable>);

            })}
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.actions}>
            <Button label={sheetMode === 'edit' ? 'Save changes' : 'Add expense'} onPress={onSave} />
            <Button label="Cancel" variant="secondary" onPress={close} />
          </View>
        </BottomSheetScrollView>
      </BottomSheetModal>
    </>);

});

export default AddExpenseSheet;

const styles = StyleSheet.create({
  sheetContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.textTertiary,
    marginBottom: 6,
    marginTop: 10
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    backgroundColor: '#F6F8FC'
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-end'
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  chipOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight
  },
  chipText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textSecondary
  },
  chipTextOn: {
    color: colors.primary
  },
  error: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
    lineHeight: 18
  },
  actions: {
    marginTop: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  }
});