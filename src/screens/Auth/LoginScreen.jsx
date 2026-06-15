import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Button from '@components/common/Button';
import AuthLayout from '@components/auth/AuthLayout';
import AuthTextField from '@components/auth/AuthTextField';
import useColors from '@theme/useColors';
import { useAppSelector } from '@store/hooks';
import { useAuthActions } from '../../hooks/useAuthActions';

function AuthGuestButton({ onPress }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} style={styles.guestBtn} hitSlop={8}>
      <Text style={[styles.guestLabel, { color: c.textTertiary }]}>Continue as guest</Text>
    </Pressable>
  );
}

export default function LoginScreen({ navigation }) {
  const c = useColors();
  const { onGuest, onLogin } = useAuthActions(navigation);
  const status = useAppSelector((s) => s.auth.status);
  const error = useAppSelector((s) => s.auth.error);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loading = status === 'loading';

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to sync your trips, journal, and budget across devices."
      footer={
        <>
          <Pressable onPress={() => navigation.navigate('Register')} hitSlop={8}>
            <Text style={[styles.footerText, { color: c.textSecondary }]}>
              Don&apos;t have an account?{' '}
              <Text style={[styles.footerLink, { color: c.primary }]}>Create new account</Text>
            </Text>
          </Pressable>
          <AuthGuestButton onPress={onGuest} />
        </>
      }>
      <AuthTextField
        label="Email"
        icon="mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        placeholder="you@example.com"
      />

      <AuthTextField
        label="Password"
        icon="lock"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        placeholder="Your password"
      />

      {error ? <Text style={[styles.errorBanner, { color: c.danger, backgroundColor: c.dangerLight }]}>{error}</Text> : null}

      <View style={styles.actions}>
        <Button
          label={loading ? 'Signing in…' : 'Sign in'}
          onPress={() => onLogin({ email, password })}
          disabled={loading || !email.trim() || !password}
        />
        {loading ? <ActivityIndicator color={c.primary} style={styles.spinner} /> : null}
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  actions: { marginTop: 4, gap: 8 },
  spinner: { marginTop: 4 },
  errorBanner: {
    padding: 12,
    borderRadius: 12,
    fontSize: 13,
    fontWeight: '600',
    overflow: 'hidden'
  },
  footerText: { fontSize: 14, fontWeight: '500', textAlign: 'center' },
  footerLink: { fontWeight: '800' },
  guestBtn: { paddingVertical: 8 },
  guestLabel: { fontSize: 14, fontWeight: '700' }
});
