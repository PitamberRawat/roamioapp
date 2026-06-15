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

export default function RegisterScreen({ navigation }) {
  const c = useColors();
  const { onGuest, onRegister } = useAuthActions(navigation);
  const status = useAppSelector((s) => s.auth.status);
  const error = useAppSelector((s) => s.auth.error);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loading = status === 'loading';
  const passwordHint = password.length > 0 && password.length < 8 ? 'Use at least 8 characters' : null;

  return (
    <AuthLayout
      title="Create account"
      subtitle="Free cloud backup for trips, journal entries, and budget."
      showBrand={false}
      footer={
        <>
          <Pressable onPress={() => navigation.replace('Login')} hitSlop={8}>
            <Text style={[styles.footerText, { color: c.textSecondary }]}>
              Already have an account?{' '}
              <Text style={[styles.footerLink, { color: c.primary }]}>Sign in</Text>
            </Text>
          </Pressable>
          <AuthGuestButton onPress={onGuest} />
        </>
      }>
      <AuthTextField
        label="Name (optional)"
        icon="user"
        value={name}
        onChangeText={setName}
        autoComplete="name"
        placeholder="Your name"
      />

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
        autoComplete="new-password"
        placeholder="At least 8 characters"
        error={passwordHint}
      />

      {error ? <Text style={[styles.errorBanner, { color: c.danger, backgroundColor: c.dangerLight }]}>{error}</Text> : null}

      <View style={styles.actions}>
        <Button
          label={loading ? 'Creating account…' : 'Create account'}
          onPress={() => onRegister({ email, password, name })}
          disabled={loading || !email.trim() || password.length < 8}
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
