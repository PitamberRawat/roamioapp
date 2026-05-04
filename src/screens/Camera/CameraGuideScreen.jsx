import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@theme/colors';

export default function CameraGuideScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Camera</Text>
    </View>);

}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  text: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' }
});