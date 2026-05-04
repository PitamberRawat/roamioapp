import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@theme/colors';
import { formatDateDdMmYyyy } from '@utils/dateFormat';
import { radius } from '@theme/spacing';
import Icon from 'react-native-vector-icons/Feather';
import SwipeActionsRow, { swipeActionPresets } from '@components/common/SwipeActionsRow';
import useColors from '@theme/useColors';
import BlurHashImage from '@components/common/BlurHashImage';

function TripCard({ trip, onPress, onEdit, onDelete, variant = 'default' }) {
  const c = useColors();
  const isGlass = variant === 'glass';
  const cardBg = isGlass ? (c.isDark ?  'rgba(10,12,16,0.28)' : 'rgba(255,255,255,0.49)') : c.surface;
  const cardBorder = isGlass ? (c.isDark ? 'rgba(255,255,255,0.32)' : 'rgba(255,255,255,0.78)') : c.border;
  const placeholderBg = c.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';

  return (
    <SwipeActionsRow
      leftAction={onEdit ? swipeActionPresets.edit(onEdit) : undefined}
      rightAction={onDelete ? swipeActionPresets.delete(onDelete) : undefined}
      containerStyle={styles.swipeWrap}>
      
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open trip ${trip.destination}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: cardBg, borderColor: cardBorder },
          pressed && styles.pressed
        ]}>
        
        {trip.coverImageUrl ?
        <BlurHashImage
          uri={trip.coverImageUrl}
          blurHash={trip.coverImageBlurHash}
          placeholderColor={placeholderBg}
          resizeMode="cover"
          style={styles.cover}
          imageProps={{
            onError: () => {
              if (__DEV__) console.warn('[TripCard] cover image failed to load', trip.coverImageUrl);
            }
          }}
        /> :


        <View style={[styles.coverPlaceholder, { backgroundColor: placeholderBg, borderColor: cardBorder }]}>
            <Icon name="image" size={18} color={c.textTertiary} />
            <Text style={[styles.coverPlaceholderText, { color: c.textTertiary }]}>No cover</Text>
          </View>
        }
        <View style={styles.header}>
          <Text style={[styles.destination, { color: c.textPrimary }]} numberOfLines={1}>
            {trip.destination}
          </Text>

          <View style={styles.headerRight}>
            <View style={[styles.badge, trip.status === 'active' ? styles.badgeActive : styles.badgePlanning]}>
              <Text style={styles.badgeText}>{trip.status.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        <Text style={[styles.meta, { color: c.textSecondary }]} numberOfLines={1}>
          {trip.country} • {trip.groupType} • {trip.groupSize} {trip.groupSize === 1 ? 'person' : 'people'}
        </Text>

        <View style={styles.footer}>
          <Text style={[styles.dates, { color: c.textTertiary }]} numberOfLines={1}>
            {formatDateDdMmYyyy(trip.startDate)} → {formatDateDdMmYyyy(trip.endDate)}
          </Text>
          <Text style={[styles.budget, { color: c.isDark ? colors.primary : colors.primaryDark }]} numberOfLines={1}>
            {trip.budgetCurrency} {Math.round(trip.budgetTotal).toLocaleString()}
          </Text>
        </View>
      </Pressable>
    </SwipeActionsRow>);

}

export default memo(TripCard);

const styles = StyleSheet.create({
  swipeWrap: {
    flex: 1
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border
  },
  cover: {
    width: '100%',
    height: 120,
    borderRadius: radius.md,
    marginBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.06)'
  },
  coverPlaceholder: {
    width: '100%',
    height: 120,
    borderRadius: radius.md,
    marginBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6
  },
  coverPlaceholderText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textTertiary
  },
  pressed: {
    opacity: 0.92
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  destination: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth
  },
  badgePlanning: {
    backgroundColor: 'rgba(255, 107, 53, 0.12)',
    borderColor: 'rgba(255, 107, 53, 0.25)'
  },
  badgeActive: {
    backgroundColor: 'rgba(0, 182, 122, 0.12)',
    borderColor: 'rgba(0, 182, 122, 0.25)'
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.4
  },
  meta: {
    marginTop: 8,
    fontSize: 13,
    color: colors.textSecondary
  },
  footer: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  dates: {
    flex: 1,
    fontSize: 12,
    color: colors.textTertiary
  },
  budget: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark
  }
});