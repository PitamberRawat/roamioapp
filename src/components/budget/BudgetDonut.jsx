import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg - 90) * Math.PI / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx, cy, r, startDeg, endDeg) {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const sweep = endDeg - startDeg;
  const largeArcFlag = Math.abs(sweep) > 180 ? 1 : 0;
  const sweepFlag = sweep >= 0 ? 1 : 0;
  const d = `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} ${sweepFlag} ${end.x} ${end.y}`;
  return Skia.Path.MakeFromSVGString(d);
}









export default function BudgetDonut({
  spentRatio,
  size = 120,
  strokeWidth = 14,
  labelTop = 'Spent'
}) {
  const c = useColors();
  const ratio = Number.isFinite(spentRatio) && spentRatio >= 0 ? spentRatio : 0;
  const arcP = clamp01(ratio);
  const center = size / 2;
  const r = center - strokeWidth / 2;

  const startDeg = 210;
  const endDeg = -30;
  const totalSweep = endDeg - startDeg;
  const progEnd = startDeg + totalSweep * arcP;

  const color = useMemo(() => {
    if (ratio > 1) return colors.danger;
    if (arcP >= 0.9) return colors.danger;
    if (arcP >= 0.7) return '#F59E0B';
    return colors.success;
  }, [arcP, ratio]);

  const track = useMemo(() => arcPath(center, center, r, startDeg, endDeg), [center, endDeg, r, startDeg]);
  const fill = useMemo(() => arcPath(center, center, r, startDeg, progEnd), [center, progEnd, r, startDeg]);

  const displayPct = Math.min(999, Math.round(ratio * 100));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Canvas style={{ width: size, height: size }}>
        <Path path={track} color={c.borderStrong} style="stroke" strokeWidth={strokeWidth} strokeCap="round" />
        <Path path={fill} color={color} style="stroke" strokeWidth={strokeWidth} strokeCap="round" />
      </Canvas>
      <View pointerEvents="none" style={styles.centerText}>
        <Text style={[styles.top, { color: c.textTertiary }]}>{labelTop}</Text>
        <Text style={[styles.pct, { color: c.textPrimary }, ratio > 1 && styles.pctOver]}>{displayPct}%</Text>
        {ratio > 1 ?
        <Text style={styles.overLabel} numberOfLines={1}>
            Over budget
          </Text> :
        null}
      </View>
    </View>);

}

const styles = StyleSheet.create({
  centerText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    width: '72%'
  },
  top: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.textTertiary
  },
  pct: {
    marginTop: 2,
    fontSize: 20,
    fontWeight: '900',
    color: colors.textPrimary
  },
  pctOver: {
    color: colors.danger
  },
  overLabel: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: '800',
    color: colors.danger,
    textTransform: 'uppercase',
    letterSpacing: 0.3
  }
});