import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import useColors from '@theme/useColors';

export default function AuthTextField({
  label,
  icon,
  error,
  containerStyle,
  style,
  ...inputProps
}) {
  const c = useColors();

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? <Text style={[styles.label, { color: c.textTertiary }]}>{label}</Text> : null}
      <View
        style={[
          styles.field,
          {
            borderColor: error ? c.danger : c.border,
            backgroundColor: c.surface
          }
        ]}>
        {icon ? <Icon name={icon} size={18} color={c.textTertiary} style={styles.icon} /> : null}
        <TextInput
          placeholderTextColor={c.textTertiary}
          style={[styles.input, { color: c.textPrimary }, style]}
          {...inputProps}
        />
      </View>
      {error ? <Text style={[styles.error, { color: c.danger }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { fontSize: 13, fontWeight: '700' },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 14,
    minHeight: 52
  },
  icon: { marginRight: 10 },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    paddingVertical: 12
  },
  error: { fontSize: 12, fontWeight: '600' }
});
