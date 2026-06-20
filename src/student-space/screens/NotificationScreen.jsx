import React from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import GreenHeader from '../../components/common/GreenHeader';
import { Colors, Typography, Spacing } from '../../theme';

export default function NotificationScreen() {
  return (
    <View style={styles.screen}>
      <GreenHeader title="Notification" />

      <FlatList
        data={[]}
        keyExtractor={(item) => item.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.list}
        renderItem={() => null}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyDot} />
            <Text selectable style={styles.emptyTitle}>No notification history</Text>
            <Text selectable style={styles.empty}>
              The current backend does not expose student attendance events yet.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.primaryBackground,
  },
  list: {
    padding: Spacing.md,
    paddingTop: Spacing.lg,
  },
  empty: {
    ...Typography.bodyMedium,
    color: Colors.secondaryText,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  emptyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.present,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
});
