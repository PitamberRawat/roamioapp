import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '@components/layout/Screen';
import Card from '@components/common/Card';
import Skeleton, { SkeletonRow } from '@components/common/Skeleton';
import { colors } from '@theme/colors';

export default function AppBootSkeleton() {
  return (
    <Screen safeAreaEdges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.title}>Trips</Text>
        <View style={styles.headerRight}>
          <Skeleton height={40} width={92} radius={999} />
          <Skeleton height={40} width={72} radius={999} />
        </View>
      </View>

      <View style={styles.list}>
        <Card>
          <Skeleton height={120} width="100%" radius={14} />
          <View style={{ height: 12 }} />
          <Skeleton height={16} width="70%" radius={10} />
          <View style={{ height: 8 }} />
          <Skeleton height={12} width="52%" radius={10} />
          <View style={{ height: 12 }} />
          <SkeletonRow lines={1} />
        </Card>
        <Card>
          <Skeleton height={120} width="100%" radius={14} />
          <View style={{ height: 12 }} />
          <Skeleton height={16} width="62%" radius={10} />
          <View style={{ height: 8 }} />
          <Skeleton height={12} width="46%" radius={10} />
          <View style={{ height: 12 }} />
          <SkeletonRow lines={1} />
        </Card>
        <Card>
          <Skeleton height={120} width="100%" radius={14} />
          <View style={{ height: 12 }} />
          <Skeleton height={16} width="66%" radius={10} />
          <View style={{ height: 8 }} />
          <Skeleton height={12} width="50%" radius={10} />
          <View style={{ height: 12 }} />
          <SkeletonRow lines={1} />
        </Card>
        <View style={{ flex: 1 }} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 12,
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  list: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 24,
    gap: 12
  }
});

