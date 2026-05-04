import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';
import Card from '@components/common/Card';








export default function EmptyState({ icon = 'map', title, description, action }) {
  const c = useColors();
  return (
    <Card style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: c.primaryLight }]}>
        <Icon name={icon} size={20} color={colors.primary} />
      </View>
      <Text style={[styles.title, { color: c.textPrimary }]}>{title}</Text>
      {description ? <Text style={[styles.description, { color: c.textSecondary }]}>{description}</Text> : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </Card>);

}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch'
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 6
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary
  },
  action: {
    marginTop: 14,
    alignSelf: 'flex-start'
  }
});