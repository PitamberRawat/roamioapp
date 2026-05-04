import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '@components/common/Button';
import { colors } from '@theme/colors';

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    const msg = error instanceof Error ? error.message : String(error ?? 'Unexpected error');
    return { hasError: true, message: msg };
  }

  componentDidCatch(error) {
    // Keep minimal; logging can be added later.
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.warn('[AppErrorBoundary]', error);
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <View style={styles.wrap}>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.body} numberOfLines={6}>
          {this.state.message}
        </Text>
        <View style={styles.actions}>
          <Button
            label="Try again"
            onPress={() => this.setState({ hasError: false, message: '' })}
          />
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    paddingHorizontal: 18,
    justifyContent: 'center'
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.textPrimary
  },
  body: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: colors.textSecondary
  },
  actions: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  }
});

