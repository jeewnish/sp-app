import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@clerk/expo';

import PrimaryButton from '../../components/common/PrimaryButton';
import StandardCard from '../../components/common/StandardCard';
import { Colors, Spacing, Typography } from '../../theme';

export default function RoleAccessScreen() {
  const { signOut } = useAuth();

  return (
    <View style={styles.container}>
      <StandardCard style={styles.card}>
        <Text style={styles.title}>Account role not configured</Text>
        <Text style={styles.message}>
          This account needs a student or lecturer role before it can access SmartPresence.
          Ask an administrator to update the account in Clerk, then sign in again.
        </Text>
        <PrimaryButton label="Sign out" onPress={() => signOut()} />
      </StandardCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.primaryBackground,
  },
  card: {
    width: '100%',
    maxWidth: 420,
  },
  title: {
    ...Typography.h2,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  message: {
    ...Typography.bodyMedium,
    marginBottom: Spacing.lg,
    color: Colors.secondaryText,
    textAlign: 'center',
  },
});
