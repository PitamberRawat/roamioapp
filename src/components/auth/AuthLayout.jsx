import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';
import Screen from '@components/layout/Screen';
import ThemeToggleButton from '@components/common/ThemeToggleButton';
import useColors from '@theme/useColors';
import { colors } from '@theme/colors';

export default function AuthLayout({ title, subtitle, children, footer, showBrand = true }) {
  const c = useColors();

  return (
    <Screen safeAreaEdges={['top', 'left', 'right', 'bottom']}>
      <LinearGradient
        colors={c.isDark ? [c.background, c.surface] : ['#F0F5FF', c.background]}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.topBar}>
          <View style={styles.topBarSide} />
          <ThemeToggleButton />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {showBrand ? (
            <View style={styles.brandRow}>
              <View style={[styles.logo, { backgroundColor: colors.primary }]}>
                <Icon name="compass" size={26} color={colors.textInverse} />
              </View>
              <Text style={[styles.brandName, { color: c.textPrimary }]}>Roamio</Text>
            </View>
          ) : null}

          <Text style={[styles.title, { color: c.textPrimary }]}>{title}</Text>
          {subtitle ? <Text style={[styles.subtitle, { color: c.textSecondary }]}>{subtitle}</Text> : null}

          <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>{children}</View>

          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 4
  },
  topBarSide: { width: 40 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 32
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 28,
    marginTop: 8
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  brandName: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.3
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginBottom: 8
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
    marginBottom: 24
  },
  card: {
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
    gap: 16
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
    gap: 16
  }
});
