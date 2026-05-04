import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import Icon from 'react-native-vector-icons/Feather';
import BackgroundScreen from '@components/layout/BackgroundScreen';
import GlassCard from '@components/common/GlassCard';
import Button from '@components/common/Button';
import EmptyState from '@components/common/EmptyState';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';

import { useAppDispatch, useAppSelector } from '@store/hooks';
import { deleteEntry, updateEntry } from '@store/slices/journalSlice';
import AddJournalEntrySheet from '@components/journal/AddJournalEntrySheet';
import { GROQ_API_KEY } from '@env';
import { generateTextWithGroq } from '@api/ai/groqText';
import { formatDateDdMmYyyy } from '@utils/dateFormat';
import { useDialog } from '@components/common/DialogProvider';
import { useToast } from '@components/common/ToastProvider';
import bg2 from '../../images/bg2.jpg';



export default function JournalEntryScreen({ navigation, route }) {
  const c = useColors();
  const dispatch = useAppDispatch();
  const dialog = useDialog();
  const toast = useToast();
  const trips = useAppSelector((s) => s.trips.trips);
  const entry = useAppSelector((s) => s.journal.entries.find((e) => e.id === route.params.entryId) ?? null);
  const sheetRef = useRef(null);
  const [regenStatus, setRegenStatus] = useState('idle');

  const tripDest = useMemo(() => {
    if (!entry?.tripId) return null;
    return trips.find((t) => t.id === entry.tripId)?.destination ?? null;
  }, [entry?.tripId, trips]);

  const onDelete = useCallback(() => {
    if (!entry) return;
    dialog.confirm({
      title: 'Delete entry?',
      message: 'This will remove it from your journal.',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      tone: 'danger',
      onConfirm: () => {
        dispatch(deleteEntry({ entryId: entry.id }));
        toast.show({ title: 'Deleted', message: 'Journal entry removed.', tone: 'success' });
        navigation.goBack();
      }
    });
  }, [dialog, dispatch, entry, navigation, toast]);

  const onEdit = useCallback(() => {
    if (!entry) return;
    sheetRef.current?.open({
      entryId: entry.id,
      existing: { title: entry.title, body: entry.body, tripId: entry.tripId }
    });
  }, [entry]);

  const onSave = useCallback(
    (payload, mode, entryId) => {
      if (mode !== 'edit' || !entryId) return;
      dispatch(
        updateEntry({
          entryId,
          updates: {
            title: payload.title,
            body: payload.body,
            tripId: payload.tripId,
            updatedAt: new Date().toISOString()
          }
        })
      );
      toast.show({ title: 'Updated', message: 'Journal entry updated.', tone: 'success' });
    },
    [dispatch, toast]
  );

  const onRegenerateSummary = useCallback(async () => {
    if (!entry) return;
    const key = (GROQ_API_KEY ?? '').trim();
    if (!key) {
      toast.show({ title: 'Groq key missing', message: 'Add GROQ_API_KEY in .env to generate AI summaries.', tone: 'danger' });
      return;
    }

    setRegenStatus('loading');
    try {
      const summary = await generateTextWithGroq({
        apiKey: key,
        systemPrompt: 'You write concise, warm travel journal summaries. Return plain text only (no markdown, no quotes).',
        prompt: `Summarize this journal entry in 2–3 sentences.\n\nTitle: ${entry.title}\n\nEntry: ${entry.body}`
      });
      if (summary) {
        dispatch(updateEntry({ entryId: entry.id, updates: { aiSummary: summary, updatedAt: new Date().toISOString() } }));
        toast.show({ title: 'Updated', message: 'AI summary regenerated.', tone: 'success' });
      }
    } catch {
      toast.show({ title: 'Couldn’t generate', message: 'Please try again in a moment.', tone: 'danger' });
    } finally {
      setRegenStatus('idle');
    }
  }, [dispatch, entry, toast]);

  if (!entry) {
    return (
      <BackgroundScreen source={bg2} safeAreaEdges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.topBar}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => navigation.goBack()} style={[styles.back, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
            <Icon name="chevron-left" size={20} color={c.textPrimary} />
          </Pressable>
          <Text style={[styles.topTitle, { color: c.textPrimary }]}>Journal</Text>
        </View>
        <View style={{ paddingHorizontal: 18, paddingTop: 18 }}>
          <EmptyState icon="book-open" title="Entry not found" description="It may have been deleted." />
        </View>
      </BackgroundScreen>);

  }

  return (
    <BackgroundScreen source={bg2} safeAreaEdges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => navigation.goBack()} style={[styles.back, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
          <Icon name="chevron-left" size={20} color={c.textPrimary} />
        </Pressable>
        <GlassCard style={styles.headerInfoGlass} innerStyle={styles.headerInfoInner}>
          <View style={styles.headerInfoRow}>
            <View style={styles.headerInfoText}>
              <Text style={[styles.topTitle, { color: c.textPrimary }]} numberOfLines={1}>
                {entry.title}
              </Text>
              <Text style={[styles.topSub, { color: c.textSecondary }]} numberOfLines={1}>
                {tripDest ? `${tripDest} · ` : ''}{formatDateDdMmYyyy(entry.createdAt)}
              </Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Delete" onPress={onDelete} style={styles.iconBtn}>
              <Icon name="trash-2" size={18} color={colors.danger} />
            </Pressable>
          </View>
        </GlassCard>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <GlassCard>
          {entry.aiSummary ?
          <View style={styles.aiBox}>
              <Icon name="zap" size={14} color={colors.primary} />
              <Text style={[styles.aiText, { color: c.textPrimary }]}>{entry.aiSummary}</Text>
            </View> :
          null}

          <Text style={[styles.body, { color: c.textSecondary }]}>{entry.body}</Text>

          <View style={styles.actions}>
            <Button label="Edit" variant="secondary" onPress={onEdit} />
            <Button label={regenStatus === 'loading' ? 'Generating…' : 'Regenerate summary'} onPress={onRegenerateSummary} />
          </View>
        </GlassCard>
      </ScrollView>

      <AddJournalEntrySheet
        ref={sheetRef}
        onSave={onSave}
        trips={trips.map((t) => ({ id: t.id, destination: t.destination }))} />
      
    </BackgroundScreen>);

}

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight:18
  },
  headerInfoGlass: {
    flex: 1
  },
  headerInfoInner: {
    paddingVertical: 8,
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
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239,68,68,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(239,68,68,0.25)'
  },
  topTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary
  },
  topSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textTertiary
  },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 120,
    gap: 12
  },
  aiBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(59,130,246,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(59,130,246,0.25)'
  },
  aiText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 18
  },
  body: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 20
  },
  actions: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  }
});