import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@theme/colors';
import { radius } from '@theme/spacing';
import { formatCurrencyAmount } from '@api/frankfurter';

import SwipeActionsRow, { swipeActionPresets } from '@components/common/SwipeActionsRow';










export default function BudgetExpenseSwipeRow({
  item,
  homeApprox,
  homeCurrency,
  formatMoney,
  onEdit,
  onDelete
}) {
  return (
    <SwipeActionsRow
      leftAction={swipeActionPresets.edit(onEdit)}
      rightAction={swipeActionPresets.delete(onDelete)}
      containerStyle={styles.swipeWrap}>
      
      <View style={styles.rowCard}>
        <View style={styles.rowTop}>
          <Text style={styles.rowTitle}>
            {item.title}
          </Text>
          <Text style={styles.rowCat}> • {item.category.replace(/_/g, ' ')}</Text>
        </View>
        <Text style={styles.rowAmt}>
          {formatCurrencyAmount(item.amount, item.currency)}
          {homeApprox != null && item.currency.toUpperCase() !== homeCurrency ?
          <Text style={styles.rowHint}> ≈ {formatMoney(homeApprox)}</Text> :
          null}
        </Text>
      </View>
    </SwipeActionsRow>);

}

const styles = StyleSheet.create({
  swipeWrap: {
    flex: 1
  },
  rowCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 14,
    paddingVertical: 12
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start'
  },
  rowTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 21
  },
  rowCat: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    lineHeight: 21
  },
  rowAmt: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '900',
    color: colors.primary
  },
  rowHint: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary
  }
});