import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@theme/colors';
import { radius } from '@theme/spacing';
import Button from '@components/common/Button';




























const Ctx = createContext(null);

export function useDialog() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useDialog must be used within DialogProvider');
  return v;
}

export default function DialogProvider({ children }) {
  const [dialog, setDialog] = useState(null);

  const close = useCallback(() => {
    setDialog(null);
  }, []);

  const api = useMemo(
    () => ({
      alert: ({ title, message, buttonLabel }) => {
        setDialog({
          title,
          message,
          tone: 'default',
          buttons: [
          {
            label: buttonLabel ?? 'OK',
            variant: 'primary',
            onPress: close
          }]

        });
      },
      confirm: ({ title, message, confirmLabel, cancelLabel, tone, onConfirm }) => {
        setDialog({
          title,
          message,
          tone: tone ?? 'default',
          buttons: [
          {
            label: cancelLabel ?? 'Cancel',
            variant: 'secondary',
            onPress: close
          },
          {
            label: confirmLabel ?? 'Confirm',
            variant: tone === 'danger' ? 'primary' : 'primary',
            onPress: () => {
              close();
              onConfirm?.();
            }
          }]

        });
      }
    }),
    [close]
  );

  return (
    <Ctx.Provider value={api}>
      {children}
      {/* In-tree overlay (no Modal/Portal) for Android reliability */}
      <View
        pointerEvents={dialog ? 'auto' : 'none'}
        style={[styles.overlay, dialog ? styles.overlayOn : styles.overlayOff]}>
        
        <Pressable style={StyleSheet.absoluteFillObject} onPress={close} />
        {dialog ?
        <View style={styles.card}>
            <Text style={styles.title}>{dialog.title}</Text>
            {dialog.message ? <Text style={styles.message}>{dialog.message}</Text> : null}
            <View style={styles.actions}>
              {dialog.buttons.map((b, idx) =>
            <View key={`${b.label}_${idx}`} style={{ width: '100%' }}>
                  <Button label={b.label} variant={b.variant ?? 'primary'} onPress={b.onPress ?? close} />
                </View>
            )}
            </View>
            {dialog.tone === 'danger' ? <View style={styles.dangerHint} /> : null}
          </View> :
        null}
      </View>
    </Ctx.Provider>);

}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    zIndex: 9999,
    elevation: 9999
  },
  overlayOn: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    opacity: 1
  },
  overlayOff: {
    backgroundColor: 'transparent',
    opacity: 0
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary
  },
  message: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 20
  },
  actions: {
    marginTop: 14,
    gap: 10
  },
  dangerHint: {
    marginTop: 10,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(239,68,68,0.35)'
  }
});