import React, { useCallback, useMemo, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

import BackgroundScreen from '@components/layout/BackgroundScreen';
import EmptyState from '@components/common/EmptyState';
import GlassCard from '@components/common/GlassCard';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';
import SwipeActionsRow, { swipeActionPresets } from '@components/common/SwipeActionsRow';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { deleteEntry, updateEntry, upsertEntry } from '@store/slices/journalSlice';
import AddJournalEntrySheet from '@components/journal/AddJournalEntrySheet';

import { GROQ_API_KEY } from '@env';
import { generateTextWithGroq } from '@api/ai/groqText';
import { formatDateDdMmYyyy } from '@utils/dateFormat';

import { useDialog } from '@components/common/DialogProvider';
import { useToast } from '@components/common/ToastProvider';

import bg2 from '../../images/bg2.jpg';

export default function JournalScreen() {
  const c = useColors();
  const dispatch = useAppDispatch();
  const dialog = useDialog();
  const toast = useToast();
  const navigation = useNavigation();
  const entries = useAppSelector((s) => s.journal.entries);
  const trips = useAppSelector((s) => s.trips.trips);
  const activeTripId = useAppSelector((s) => s.trips.activeTripId);
  const sheetRef = useRef(null);

  const [filter, setFilter] = React.useState('all');
  const [filterTripId, setFilterTripId] = React.useState(null);

  const filteredEntries = useMemo(() => {
    if (filter === 'all') return entries;
    if (filter === 'active') {
      if (!activeTripId) return entries.filter((e) => !e.tripId);
      return entries.filter((e) => e.tripId === activeTripId);
    }
    if (filter === 'trip') {
      if (!filterTripId) return entries;
      return entries.filter((e) => e.tripId === filterTripId);
    }
    return entries;
  }, [activeTripId, entries, filter, filterTripId]);

  const sorted = useMemo(() => {
    return [...filteredEntries].sort((a, b) => a.createdAt < b.createdAt ? 1 : -1);
  }, [filteredEntries]);

  const tripLabel = useCallback(
    (tripId) => {
      if (!tripId) return null;
      const t = trips.find((x) => x.id === tripId);
      return t ? t.destination : null;
    },
    [trips]
  );

  const onDelete = useCallback(
    (entryId) => {
      dialog.confirm({
        title: 'Delete entry?',
        message: 'This will remove it from your journal.',
        confirmLabel: 'Delete',
        cancelLabel: 'Cancel',
        tone: 'danger',
        onConfirm: () => {
          dispatch(deleteEntry({ entryId }));
          toast.show({ title: 'Deleted', message: 'Journal entry removed.', tone: 'success' });
        }
      });
    },
    [dispatch, dialog, toast]
  );

  const onEdit = useCallback((entry) => {
    sheetRef.current?.open({ existing: { title: entry.title, body: entry.body, tripId: entry.tripId }, entryId: entry.id });
  }, []);

  const onSave = useCallback(
    async (payload, mode, entryId) => {
      const now = new Date().toISOString();
      const id = mode === 'edit' && entryId ? entryId : `jrnl_${Date.now()}_${Math.random().toString(16).slice(2)}`;
      const existing = mode === 'edit' ? entries.find((e) => e.id === id) : undefined;
      const entry = {
        id,
        tripId: payload.tripId ?? existing?.tripId ?? activeTripId ?? undefined,
        title: payload.title,
        body: payload.body,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        aiSummary: existing?.aiSummary
      };
      dispatch(upsertEntry(entry));
      toast.show({ title: mode === 'edit' ? 'Updated' : 'Saved', message: 'Journal entry saved.', tone: 'success' });

      const key = (GROQ_API_KEY ?? '').trim();
      if (!key) return;

      try {
        const summary = await generateTextWithGroq({
          apiKey: key,
          systemPrompt:
          'You write concise, warm travel journal summaries. Return plain text only (no markdown, no quotes).',
          prompt: `Summarize this journal entry in 2–3 sentences.\n\nTitle: ${payload.title}\n\nEntry: ${payload.body}`
        });
        if (summary) {
          dispatch(updateEntry({ entryId: id, updates: { aiSummary: summary, updatedAt: new Date().toISOString() } }));
        }
      } catch {

        // Best-effort; ignore.
      }},
    [activeTripId, dispatch, entries, toast]
  );

  return (
    <BackgroundScreen source={bg2} safeAreaEdges={['top', 'left', 'right', 'bottom']} contentStyle={styles.screen}>
      <GlassCard style={styles.headerCard} innerStyle={styles.headerInner}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: c.textPrimary }]}>Journal</Text>
          <Pressable onPress={() => sheetRef.current?.open()} style={({ pressed }) => [styles.newBtn, pressed && { opacity: 0.92 }]}>
            <Icon name="plus" size={18} color="white" />
            <Text style={styles.newBtnText}>New</Text>
          </Pressable>
        </View>
      </GlassCard>

      {trips.length > 0 ? (
        <GlassCard style={styles.filtersCard} innerStyle={styles.filtersInner}>
          <View style={styles.filterRow}>
          <Pressable
          accessibilityRole="button"
          accessibilityLabel="Show all entries"
          onPress={() => {
            setFilter('all');
            setFilterTripId(null);
          }}
          style={[
            styles.filterPill,
            { borderColor: 'rgba(255,255,255,0.18)', backgroundColor: c.isDark ? 'rgba(10,12,16,0.22)' : 'rgba(255,255,255,0.20)' },
            filter === 'all' && styles.filterPillOn
          ]}>
          
            <Text style={[styles.filterPillText, { color: c.textSecondary }, filter === 'all' && styles.filterPillTextOn]}>All</Text>
          </Pressable>
          <Pressable
          accessibilityRole="button"
          accessibilityLabel="Show active trip entries"
          onPress={() => {
            setFilter('active');
            setFilterTripId(null);
          }}
          style={[
            styles.filterPill,
            { borderColor: 'rgba(255,255,255,0.18)', backgroundColor: c.isDark ? 'rgba(10,12,16,0.22)' : 'rgba(255,255,255,0.20)' },
            filter === 'active' && styles.filterPillOn
          ]}>
          
            <Text style={[styles.filterPillText, { color: c.textSecondary }, filter === 'active' && styles.filterPillTextOn]}>Active</Text>
          </Pressable>
          {trips.slice(0, 6).map((t) =>
        <Pressable
          key={t.id}
          accessibilityRole="button"
          accessibilityLabel={`Filter ${t.destination}`}
          onPress={() => {
            setFilter('trip');
            setFilterTripId(t.id);
          }}
          style={[
            styles.filterPill,
            { borderColor: 'rgba(255,255,255,0.18)', backgroundColor: c.isDark ? 'rgba(10,12,16,0.22)' : 'rgba(255,255,255,0.20)' },
            filter === 'trip' && filterTripId === t.id && styles.filterPillOn
          ]}>
          
              <Text
            style={[styles.filterPillText, { color: c.textSecondary }, filter === 'trip' && filterTripId === t.id && styles.filterPillTextOn]}
            numberOfLines={1}>
            
                {t.destination}
              </Text>
            </Pressable>
        )}
          </View>
        </GlassCard>
      ) : null}

      {sorted.length === 0 ?
      <View style={styles.emptyWrap}>
          <GlassCard innerStyle={styles.emptyCardInner}>
          <EmptyState
          icon="book-open"
          title="No journal entries yet"
          description="Capture memories, notes, and highlights from your trip. Add your first entry to get started." />
          </GlassCard>
        </View> :

      <FlashList
        data={sorted}
        keyExtractor={(item) => item.id}
        {...{ estimatedItemSize: 150 }}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const dest = tripLabel(item.tripId);
          return (
            <View style={styles.rowWrap}>
                <SwipeActionsRow
                leftAction={swipeActionPresets.edit(() => onEdit(item))}
                rightAction={swipeActionPresets.delete(() => onDelete(item.id))}
                containerStyle={{ flex: 1 }}>
                
                  <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open journal entry"
                  onPress={() => navigation.navigate('JournalEntry', { entryId: item.id })}
                  style={({ pressed }) => [
                    styles.card,
                    {
                      backgroundColor: c.isDark ? 'rgba(10,12,16,0.26)' : 'rgba(255,255,255,0.20)',
                      borderColor: c.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.26)'
                    },
                    pressed && { opacity: 0.96 }
                  ]}>
                  
                  <View style={styles.cardTopRow}>
                    <Text style={[styles.cardTitle, { color: c.textPrimary }]} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={[styles.cardDate, { color: c.textSecondary }]} numberOfLines={1}>
                      {formatDateDdMmYyyy(item.createdAt)}
                    </Text>
                  </View>
                  {dest ?
                  <Text style={[styles.cardMeta, { color: c.textSecondary }]} numberOfLines={1}>
                      {dest}
                    </Text> :
                  null}
                  <Text style={[styles.cardBody, { color: c.textPrimary }]} numberOfLines={3}>
                    {item.body}
                  </Text>
                  {item.aiSummary ?
                  <View style={styles.aiBox}>
                      <Icon name="zap" size={14} color={colors.primary} />
                      <Text style={[styles.aiText, { color: c.textPrimary }]} numberOfLines={3}>
                        {item.aiSummary}
                      </Text>
                    </View> :
                  null}
                  </Pressable>
                </SwipeActionsRow>
              </View>);

        }} />

      }

      <AddJournalEntrySheet ref={sheetRef} onSave={onSave} trips={trips.map((t) => ({ id: t.id, destination: t.destination }))} />
    </BackgroundScreen>);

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
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999
  },
  newBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '900'
  },
  emptyWrap: {
    flex: 1,
    paddingTop: 18
  },
  emptyCardInner: {
    padding: 14
  },
  listContent: {
    paddingTop: 6,
    paddingBottom: 120
  },
  filtersCard: {
    marginBottom: 6
  },
  filtersInner: {
    padding: 12
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  filterPill: {
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  filterPillOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textSecondary
  },
  filterPillTextOn: {
    color: colors.primary
  },
  rowWrap: {
    marginBottom: 12
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 14
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  cardTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 16,
    fontWeight: '900',
    color: colors.textPrimary
  },
  cardDate: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textTertiary
  },
  cardMeta: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textTertiary
  },
  cardBody: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 18
  },
  aiBox: {
    marginTop: 12,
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
  }
});