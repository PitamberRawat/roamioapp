import React, { forwardRef, useCallback, useMemo, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import Icon from 'react-native-vector-icons/Feather';
import { colors } from '@theme/colors';
import Button from '@components/common/Button';

















const AddJournalEntrySheet = forwardRef(({ onSave, trips }, ref) => {
  const sheetRef = useRef(null);
  const snapPoints = useMemo(() => ['78%'], []);

  const [mode, setMode] = useState('add');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [editingId, setEditingId] = useState(undefined);
  const [tripId, setTripId] = useState(undefined);

  const open = useCallback((params) => {
    const existing = params?.existing;
    setEditingId(params?.entryId);
    if (existing) {
      setMode('edit');
      setTitle(existing.title ?? '');
      setBody(existing.body ?? '');
      setTripId(existing.tripId);
    } else {
      setMode('add');
      setTitle('');
      setBody('');
      setTripId(undefined);
    }
    sheetRef.current?.snapToIndex(0);
  }, []);

  const close = useCallback(() => {
    sheetRef.current?.close();
  }, []);

  React.useImperativeHandle(ref, () => ({ open, close }), [close, open]);

  const onPressSave = useCallback(() => {
    const t = title.trim();
    const b = body.trim();
    if (!t || !b) return;
    Keyboard.dismiss();
    onSave({ title: t, body: b, tripId }, mode, editingId);
    close();
  }, [body, close, editingId, mode, onSave, title, tripId]);

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
      keyboardBehavior={Platform.OS === 'ios' ? 'interactive' : 'extend'}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
      backdropComponent={(props) => <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.35} />}>
      
      <BottomSheetScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <Text style={styles.title}>{mode === 'add' ? 'New journal entry' : 'Edit journal entry'}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={styles.closeBtn}>
            <Icon name="x" size={18} color={colors.textPrimary} />
          </Pressable>
        </View>

        <Text style={styles.label}>Title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="A small moment, a big memory…"
          placeholderTextColor={colors.textTertiary}
          style={styles.input}
          returnKeyType="next" />
        

        <Text style={styles.label}>Entry</Text>
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="What happened today?"
          placeholderTextColor={colors.textTertiary}
          style={[styles.input, styles.body]}
          multiline
          textAlignVertical="top" />
        

        {trips.length > 0 ?
        <>
            <Text style={styles.label}>Trip</Text>
            <View style={styles.tripRow}>
              <Pressable
              accessibilityRole="button"
              accessibilityLabel="No trip"
              onPress={() => setTripId(undefined)}
              style={[styles.tripPill, tripId == null && styles.tripPillOn]}>
              
                <Text style={[styles.tripPillText, tripId == null && styles.tripPillTextOn]}>None</Text>
              </Pressable>
              {trips.slice(0, 6).map((t) =>
            <Pressable
              key={t.id}
              accessibilityRole="button"
              accessibilityLabel={`Trip ${t.destination}`}
              onPress={() => setTripId(t.id)}
              style={[styles.tripPill, tripId === t.id && styles.tripPillOn]}>
              
                  <Text style={[styles.tripPillText, tripId === t.id && styles.tripPillTextOn]} numberOfLines={1}>
                    {t.destination}
                  </Text>
                </Pressable>
            )}
            </View>
            <Text style={styles.tripHint}>Tip: Pick a trip to keep entries organized.</Text>
          </> :
        null}

        <Button label={mode === 'add' ? 'Save entry' : 'Save changes'} onPress={onPressSave} disabled={!title.trim() || !body.trim()} />
        <Text style={styles.hint}>Tip: After saving, a short summary is added automatically by AI.</Text>
      </BottomSheetScrollView>
    </BottomSheet>);

});

export default AddJournalEntrySheet;

const styles = StyleSheet.create({
  sheetBg: {
    backgroundColor: colors.surface
  },
  handle: {
    backgroundColor: 'rgba(0,0,0,0.18)'
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 80,
    gap: 10
  },
  headerRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.03)'
  },
  label: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.textTertiary
  },
  input: {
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
  body: {
    minHeight: 140,
    fontWeight: '600',
    lineHeight: 20
  },
  hint: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 18
  },
  tripRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  tripPill: {
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  tripPillOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight
  },
  tripPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textSecondary
  },
  tripPillTextOn: {
    color: colors.primary
  },
  tripHint: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 18
  }
});