import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import Icon from 'react-native-vector-icons/Feather';

import Screen from '@components/layout/Screen';
import Card from '@components/common/Card';
import Button from '@components/common/Button';
import EmptyState from '@components/common/EmptyState';
import CurrencyConverterCard from '@components/currency/CurrencyConverterCard';
import AddExpenseSheet from '@components/budget/AddExpenseSheet';
import BudgetDonut from '@components/budget/BudgetDonut';
import BudgetExpenseSwipeRow from '@components/budget/BudgetExpenseSwipeRow';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { addItem, deleteItem, updateItem } from '@store/slices/budgetSlice';
import { useCurrency } from '../../hooks/useCurrency';
import { formatCurrencyAmount } from '@api/frankfurter';
import { formatDateDdMmYyyy } from '@utils/dateFormat';

import { useDialog } from '@components/common/DialogProvider';
import { useToast } from '@components/common/ToastProvider';



export default function BudgetScreen({ navigation, route }) {
  const c = useColors();
  const dispatch = useAppDispatch();
  const dialog = useDialog();
  const toast = useToast();
  const tripId = route.params.tripId;
  const trip = useAppSelector((s) => s.trips.trips.find((t) => t.id === tripId) ?? null);
  const items = useAppSelector((s) => s.budget.items.filter((i) => i.tripId === tripId));
  const { homeCurrency, ratesMeta, status, error, convert, formatMoney, refresh } = useCurrency();
  const addSheetRef = useRef(null);

  const spentHome = useMemo(() => {
    return items.reduce((sum, i) => {
      const c = convert(i.amount, i.currency, homeCurrency);
      return sum + (c ?? 0);
    }, 0);
  }, [convert, homeCurrency, items]);

  const budgetHome = useMemo(() => {
    if (!trip) return null;
    return convert(trip.budgetTotal, trip.budgetCurrency, homeCurrency);
  }, [convert, homeCurrency, trip]);

  const [displayMode, setDisplayMode] = useState('home');

  const spendLocal = useMemo(() => {
    if (!trip) return null;
    return items.reduce((sum, i) => {
      const c = convert(i.amount, i.currency, trip.budgetCurrency);
      return sum + (c ?? 0);
    }, 0);
  }, [convert, items, trip]);

  /** spent ÷ budget for current display mode (can exceed 1). */
  const spentRatio = useMemo(() => {
    if (displayMode === 'home') {
      if (budgetHome == null || budgetHome <= 0) return 0;
      return spentHome / budgetHome;
    }
    if (!trip || !trip.budgetTotal || spendLocal == null || trip.budgetTotal <= 0) return 0;
    return spendLocal / trip.budgetTotal;
  }, [budgetHome, displayMode, spendLocal, spentHome, trip]);

  const hasComparableBudget = useMemo(() => {
    if (displayMode === 'home') return budgetHome != null && budgetHome > 0;
    return !!(trip && trip.budgetTotal > 0 && spendLocal != null);
  }, [budgetHome, displayMode, spendLocal, trip]);

  const budgetPctDisplay = useMemo(() => {
    if (!hasComparableBudget) return null;
    return Math.min(999, Math.round(spentRatio * 100));
  }, [hasComparableBudget, spentRatio]);

  const isOverBudget = useMemo(() => spentRatio > 1, [spentRatio]);

  const overByHome = useMemo(() => {
    if (budgetHome == null || budgetHome <= 0) return null;
    const o = spentHome - budgetHome;
    return o > 0 ? o : null;
  }, [budgetHome, spentHome]);

  const overByLocal = useMemo(() => {
    if (!trip || !trip.budgetTotal || spendLocal == null || trip.budgetTotal <= 0) return null;
    const o = spendLocal - trip.budgetTotal;
    return o > 0 ? o : null;
  }, [spendLocal, trip]);

  const overBudgetLabel = useMemo(() => {
    if (!isOverBudget) return null;
    if (displayMode === 'home') {
      if (overByHome == null) return 'Over budget';
      return `Over budget by ${formatMoney(overByHome)}`;
    }
    if (overByLocal == null || !trip) return 'Over budget';
    return `Over budget by ${formatCurrencyAmount(overByLocal, trip.budgetCurrency)}`;
  }, [displayMode, formatMoney, isOverBudget, overByHome, overByLocal, trip]);

  const start = useMemo(() => trip ? new Date(trip.startDate) : null, [trip]);
  const end = useMemo(() => trip ? new Date(trip.endDate) : null, [trip]);
  const durationDays = useMemo(() => {
    if (!start || !end) return null;
    const ms = end.getTime() - start.getTime();
    if (!Number.isFinite(ms) || ms < 0) return null;
    return Math.max(1, Math.round(ms / (24 * 60 * 60 * 1000)) + 1);
  }, [end, start]);

  const spendPerDayHome = useMemo(() => {
    if (!durationDays) return null;
    return spentHome / durationDays;
  }, [durationDays, spentHome]);

  const budgetPerDayHome = useMemo(() => {
    if (!durationDays || budgetHome == null || budgetHome <= 0) return null;
    return budgetHome / durationDays;
  }, [budgetHome, durationDays]);

  const burnLabel = useMemo(() => {
    if (spendPerDayHome == null || budgetPerDayHome == null) return null;
    const delta = spendPerDayHome - budgetPerDayHome;
    const abs = Math.abs(delta);
    const absText = formatMoney(abs);
    let line;
    if (abs < 0.005) line = 'On track for your daily budget.';else
    if (delta > 0) line = `Over budget pace by about ${absText}/day.`;else
    line = `Under budget pace by about ${absText}/day.`;
    if (overByHome != null) {
      line += ` Total spend is over budget by ${formatMoney(overByHome)}.`;
    } else if (displayMode === 'local' && overByLocal != null && trip) {
      line += ` Total spend is over budget by ${formatCurrencyAmount(overByLocal, trip.budgetCurrency)}.`;
    }
    return line;
  }, [budgetPerDayHome, displayMode, formatMoney, overByHome, overByLocal, spendPerDayHome, trip]);

  const onRefresh = useCallback(() => {
    refresh();
  }, [refresh]);

  const onOpenAdd = useCallback(() => {
    addSheetRef.current?.open();
  }, []);

  const onEditExpense = useCallback((item) => {
    addSheetRef.current?.open({ existing: item });
  }, []);

  const onDeleteExpense = useCallback((itemId) => {
    dialog.confirm({
      title: 'Delete expense?',
      message: 'This will remove it from your logged spend.',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      tone: 'danger',
      onConfirm: () => {
        dispatch(deleteItem({ itemId }));
        toast.show({ title: 'Deleted', message: 'Expense removed.', tone: 'success' });
      }
    });
  }, [dispatch, dialog, toast]);

  const onExpenseSave = useCallback(
    (item, mode) => {
      if (mode === 'add') {
        dispatch(addItem(item));
        toast.show({ title: 'Added', message: 'Expense saved.', tone: 'success' });
        return;
      }
      dispatch(
        updateItem({
          itemId: item.id,
          updates: { title: item.title, amount: item.amount, currency: item.currency, category: item.category }
        })
      );
      toast.show({ title: 'Updated', message: 'Expense updated.', tone: 'success' });
    },
    [dispatch, toast]
  );

  if (!trip) {
    return (
      <Screen safeAreaEdges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
            style={[styles.back, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
            <Icon name="chevron-left" size={20} color={c.textPrimary} />
          </Pressable>
          <Text style={[styles.title, { color: c.textPrimary }]}>Budget</Text>
        </View>
        <EmptyState icon="alert-circle" title="Trip not found" description="Go back and open budget from a trip." />
      </Screen>);

  }

  const refreshing = status === 'loading';

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={[styles.back, { backgroundColor: c.surfaceElevated, borderColor: c.border }]}>
          <Icon name="chevron-left" size={20} color={c.textPrimary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: c.textPrimary }]} numberOfLines={1}>
            Budget
          </Text>
          <Text style={[styles.sub, { color: c.textSecondary }]} numberOfLines={1}>
            {trip.destination}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        keyboardShouldPersistTaps="handled">
        
        <Card style={styles.hero}>
          <Text style={[styles.heroLabel, { color: c.textTertiary }]}>Trip budget</Text>
          <View style={styles.heroTop}>
            <BudgetDonut spentRatio={spentRatio} size={122} labelTop="Spent" />
            <View style={{ flex: 1 }}>
          <View style={styles.modeRow}>
            <Text style={[styles.heroMain, { color: c.textPrimary }]}>
              {displayMode === 'local' ?
                  formatCurrencyAmount(trip.budgetTotal, trip.budgetCurrency) :
                  formatMoney(budgetHome ?? trip.budgetTotal)}
            </Text>
            <View style={styles.modePills}>
              <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Show home currency"
                    onPress={() => setDisplayMode('home')}
                    style={[styles.modePill, { borderColor: c.border, backgroundColor: c.surface }, displayMode === 'home' && styles.modePillOn]}>
                    
                <Text style={[styles.modePillText, { color: c.textSecondary }, displayMode === 'home' && styles.modePillTextOn]}>
                  Home ({homeCurrency})
                </Text>
              </Pressable>
              <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Show trip currency"
                    onPress={() => setDisplayMode('local')}
                    style={[styles.modePill, { borderColor: c.border, backgroundColor: c.surface }, displayMode === 'local' && styles.modePillOn]}>
                    
                <Text style={[styles.modePillText, { color: c.textSecondary }, displayMode === 'local' && styles.modePillTextOn]}>
                  Trip ({trip.budgetCurrency})
                </Text>
              </Pressable>
            </View>
          </View>
          {displayMode === 'local' ?
              budgetHome != null && trip.budgetCurrency.toUpperCase() !== homeCurrency ?
              <Text style={[styles.heroHint, { color: c.textSecondary }]}>≈ {formatMoney(budgetHome)} · home ({homeCurrency})</Text> :

              <Text style={[styles.heroHint, { color: c.textSecondary }]}>Home currency: {homeCurrency}</Text> :

              trip.budgetCurrency.toUpperCase() !== homeCurrency ?
              <Text style={[styles.heroHint, { color: c.textSecondary }]}>Trip budget: {formatCurrencyAmount(trip.budgetTotal, trip.budgetCurrency)}</Text> :

              <Text style={[styles.heroHint, { color: c.textSecondary }]}>Home currency: {homeCurrency}</Text>
              }
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={[styles.heroLabel, { color: c.textTertiary }]}>Logged spend</Text>
          <Text style={[styles.heroMain, { color: c.textPrimary }]}>
            {displayMode === 'local' ?
            formatCurrencyAmount(spendLocal ?? 0, trip.budgetCurrency) :
            formatMoney(spentHome)}
          </Text>
          {overBudgetLabel ?
          <View style={styles.overBanner}>
              <Icon name="alert-circle" size={16} color={colors.danger} />
              <Text style={styles.overBannerText}>{overBudgetLabel}</Text>
            </View> :
          null}
          {items.length > 0 && budgetPctDisplay != null ?
          <Text style={[styles.heroHint, { color: c.textSecondary }, isOverBudget && styles.heroHintWarn]}>
              {budgetPctDisplay}% of trip budget (
              {displayMode === 'home' ? `in ${homeCurrency}` : trip.budgetCurrency}){error ? ` · ${error}` : ''}
            </Text> :

          <Text style={[styles.heroHint, { color: c.textSecondary }]}>Add expenses to see totals here.{error ? ` ${error}` : ''}</Text>
          }
          {burnLabel && budgetPerDayHome != null && spendPerDayHome != null ?
          <Text style={[styles.heroBurn, { color: c.textSecondary }]}>
              Avg spend: {formatMoney(spendPerDayHome)}/day · Budget pace: {formatMoney(budgetPerDayHome)}/day. {burnLabel}
            </Text> :
          null}
        </Card>

        <CurrencyConverterCard initialFrom={trip.budgetCurrency} initialTo={homeCurrency} />

        <Text style={[styles.sectionLabel, { color: c.textTertiary }]}>Expenses</Text>
        {items.length === 0 ?
        <EmptyState
          icon="credit-card"
          title="No expenses yet"
          description="Tap “+ Add” to log your first expense. Converted totals update automatically." /> :


        items.map((item) => {
          const home = convert(item.amount, item.currency, homeCurrency);
          return (
            <BudgetExpenseSwipeRow
              key={item.id}
              item={item}
              homeApprox={home}
              homeCurrency={homeCurrency}
              formatMoney={formatMoney}
              onEdit={() => onEditExpense(item)}
              onDelete={() => onDeleteExpense(item.id)} />);


        })
        }

        <Card style={styles.fxCard}>
          <Text style={[styles.fxTitle, { color: c.textPrimary }]}>Exchange rates</Text>
          <Text style={[styles.fxBody, { color: c.textSecondary }]}>
            Numbers here use the European Central Bank’s daily reference exchange rates. Frankfurter is a free service that
            republishes that data over the internet — no API key or account.{'\n\n'}
            <Text style={[styles.fxBold, { color: c.textPrimary }]}>Base {ratesMeta?.base ?? homeCurrency}</Text> means the table is built with one unit of
            that currency as the anchor (for example, how many euros or rupees equal one US dollar when the base is USD).
            {ratesMeta?.date ?
            <>
                {'\n\n'}
                Rate snapshot date: <Text style={[styles.fxBold, { color: c.textPrimary }]}>{formatDateDdMmYyyy(ratesMeta.date)}</Text>.
              </> :
            null}
          </Text>
          <Button label="Refresh rates" variant="secondary" onPress={onRefresh} />
        </Card>
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add expense"
        onPress={onOpenAdd}
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.92 }]}>
        
        <Icon name="plus" size={18} color="white" />
        <Text style={styles.fabText}>Add</Text>
      </Pressable>

      <AddExpenseSheet
        ref={addSheetRef}
        tripId={trip.id}
        defaultCurrency={trip.budgetCurrency || homeCurrency}
        onSave={onExpenseSave} />
      
    </Screen>);

}

const styles = StyleSheet.create({
  header: {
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
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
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
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 120,
    gap: 12
  },
  hero: {
    paddingVertical: 16
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 8
  },
  modeRow: {
    gap: 10
  },
  modePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  modePill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  modePillOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight
  },
  modePillText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textSecondary
  },
  modePillTextOn: {
    color: colors.primary
  },
  heroLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.textTertiary
  },
  heroMain: {
    marginTop: 6,
    fontSize: 26,
    fontWeight: '900',
    color: colors.textPrimary
  },
  heroHint: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 18
  },
  heroHintWarn: {
    color: colors.danger,
    fontWeight: '800'
  },
  overBanner: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(239, 68, 68, 0.35)'
  },
  overBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    color: colors.danger,
    lineHeight: 18
  },
  heroBurn: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    lineHeight: 18
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: 14
  },
  sectionLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textTertiary,
    marginLeft: 2
  },
  fxCard: {
    marginTop: 8,
    gap: 10
  },
  fxTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.textPrimary
  },
  fxBody: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 18
  },
  fxBold: {
    fontWeight: '800',
    color: colors.textPrimary
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 92,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6
  },
  fabText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.2
  }
});