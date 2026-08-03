import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  Pressable,
  Linking,
  AppState,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import GreenHeader from '../../components/common/GreenHeader';
import PrimaryButton from '../../components/common/PrimaryButton';
import { useMyCourses } from '../hooks/useLecturerHome';
import { useRoster } from '../hooks/useRoster';
import { SESSION_PHASES, useSession } from '../hooks/useSession';
import { Colors, Typography, Spacing, Radii } from '../../theme';

export default function BroadcastScreen() {
  const coursesQuery = useMyCourses();
  const courses = coursesQuery.data ?? [];
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const {
    activeSession,
    isBroadcasting,
    startSession,
    stopSession,
    loading,
    recoverableSessions,
    recovering,
    resumeSession,
    endRecoveredSession,
    refreshActiveSessions,
    phase,
    error,
    errorCode,
    rollbackError,
  } = useSession();
  const rosterQuery = useRoster(activeSession?.id ?? null, isBroadcasting);
  const [appState, setAppState] = useState(AppState.currentState);

  useFocusEffect(useCallback(() => {
    refreshActiveSessions().catch(() => undefined);
  }, [refreshActiveSessions]));

  useEffect(() => {
    const subscription = AppState.addEventListener('change', setAppState);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!selectedCourseId && courses[0]?.id) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses, selectedCourseId]);

  const displayedCourseId = activeSession?.courseId ?? selectedCourseId;
  const course = courses.find((item) => item.id === displayedCourseId) ?? null;

  const handleBroadcast = async () => {
    if (!course) {
      Alert.alert('No course', 'No lecturer course is available to broadcast.');
      return;
    }

    try {
      if (isBroadcasting) {
        await stopSession();
        await rosterQuery.refetch();
        Alert.alert('Session ended', 'The attendance broadcast has stopped.');
      } else {
        await startSession(course.id);
      }
    } catch (error) {
      Alert.alert('Broadcast failed', error.message);
    }
  };

  const handleRecovered = async (session, action) => {
    try {
      if (action === 'resume') {
        setSelectedCourseId(session.courseId);
        await resumeSession(session);
      } else {
        await endRecoveredSession(session);
      }
    } catch (error) {
      Alert.alert('Session recovery failed', error.message);
    }
  };

  return (
    <View style={styles.screen}>
      <GreenHeader title={isBroadcasting ? 'Broadcasting…' : 'Broadcasting'} />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {!isBroadcasting ? (
          <>
            {recoverableSessions.length > 0 ? (
              <View style={styles.recoveryPanel}>
                <Text style={styles.recoveryTitle}>Existing active sessions</Text>
                <Text style={styles.recoveryHint}>
                  Select the session you want to resume or end. No session is chosen automatically.
                </Text>
                {recoverableSessions.map((session) => (
                  <View key={session.id} style={styles.recoveryRow}>
                    <View style={styles.recoveryDescription}>
                      <Text style={styles.recoveryLabel}>
                        {session.courseCode} · {session.courseName} · #{session.id}
                      </Text>
                      <Text style={styles.recoveryTime}>
                        {session.startedAt
                          ? new Date(session.startedAt).toLocaleString()
                          : 'Start time unavailable'}
                      </Text>
                    </View>
                    <Pressable onPress={() => handleRecovered(session, 'resume')} style={styles.recoveryAction}>
                      <Text style={styles.recoveryActionText}>Resume</Text>
                    </Pressable>
                    <Pressable onPress={() => handleRecovered(session, 'end')} style={styles.endAction}>
                      <Text style={styles.endActionText}>End</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.courseOptions}
            >
              {courses.map((item) => {
                const selected = item.id === selectedCourseId;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setSelectedCourseId(item.id)}
                    style={[styles.courseChip, selected && styles.courseChipSelected]}
                  >
                    <Text
                      selectable
                      style={[styles.courseChipText, selected && styles.courseChipTextSelected]}
                    >
                      {item.courseCode}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </>
        ) : null}

        <View style={styles.radarArea}>
          <Image
            source={require('../../../assets/animated-icons/radar.gif')}
            style={[styles.radar, !isBroadcasting && styles.radarInactive]}
            resizeMode="contain"
          />
          <Text selectable style={styles.metricLabel}>Connected Students</Text>
          <Text selectable style={styles.metricValue}>
            {rosterQuery.data?.presentCount ?? 0}
          </Text>
          <Text style={styles.phaseText}>
            {phaseLabel(phase, isBroadcasting && appState !== 'active')}
          </Text>
          {isBroadcasting ? (
            <Text style={styles.backgroundHint}>
              Broadcasting continues while minimized or locked. Keep the persistent notification enabled.
            </Text>
          ) : null}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {rollbackError ? <Text style={styles.errorText}>{rollbackError}</Text> : null}
          {errorCode === 'PERMISSION_DENIED' ? (
            <Pressable onPress={() => Linking.openSettings()} style={styles.settingsAction}>
              <Text style={styles.settingsActionText}>Open Settings</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.sheet}>
          <InfoField label="Course" value={course?.courseName ?? 'No course available'} />
          <InfoField label="Course Code" value={course?.courseCode ?? '—'} />
          <InfoField
            label="Session"
            value={activeSession?.id ? `#${activeSession.id}` : 'Not started'}
          />
          <InfoField
            label="Started"
            value={
              activeSession?.startedAt
                ? new Date(activeSession.startedAt).toLocaleString()
                : 'Not started'
            }
          />
          <InfoField
            label="Current Attendance"
            value={`${rosterQuery.data?.presentCount ?? 0} Students`}
            isLast
          />

          <PrimaryButton
            label={isBroadcasting ? 'Stop Broadcast' : 'Start Broadcast'}
            onPress={handleBroadcast}
            loading={loading || recovering}
            disabled={!course || loading || recovering}
            style={[styles.action, isBroadcasting && styles.stopAction]}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function InfoField({ label, value, isLast }) {
  return (
    <View style={[styles.infoField, !isLast && styles.infoBorder]}>
      <Text selectable style={styles.infoLabel}>{label}</Text>
      <Text selectable style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.primaryBackground,
  },
  content: {
    flexGrow: 1,
    paddingTop: Spacing.md,
  },
  courseOptions: {
    gap: Spacing.sm,
    paddingHorizontal: 20,
  },
  recoveryPanel: {
    marginHorizontal: 20,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderRadius: Radii.card,
    backgroundColor: Colors.elevatedSurface,
  },
  recoveryTitle: { ...Typography.h3 },
  recoveryHint: { ...Typography.caption },
  recoveryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  recoveryDescription: { flex: 1 },
  recoveryLabel: { ...Typography.bodyMedium },
  recoveryTime: { ...Typography.caption, marginTop: 2 },
  recoveryAction: { padding: Spacing.sm, borderRadius: Radii.full, backgroundColor: Colors.primaryAccent },
  recoveryActionText: { ...Typography.caption, color: Colors.elevatedSurface },
  endAction: { padding: Spacing.sm },
  endActionText: { ...Typography.caption, color: Colors.absent },
  courseChip: {
    backgroundColor: Colors.elevatedSurface,
    borderWidth: 1,
    borderColor: Colors.secondarySurface,
    borderRadius: Radii.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  courseChipSelected: {
    borderColor: Colors.primaryAccent,
    backgroundColor: Colors.highlightCardBg,
  },
  courseChipText: {
    ...Typography.bodyMedium,
  },
  courseChipTextSelected: {
    color: Colors.primaryAccent,
    fontFamily: 'Lato_700Bold',
  },
  radarArea: {
    minHeight: 330,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
  },
  radar: {
    width: 220,
    height: 220,
  },
  radarInactive: {
    opacity: 0.35,
  },
  metricLabel: {
    ...Typography.bodyMedium,
    color: Colors.secondaryText,
    marginTop: Spacing.sm,
  },
  metricValue: {
    ...Typography.metricValue,
    fontSize: 48,
    fontVariant: ['tabular-nums'],
  },
  phaseText: {
    ...Typography.bodyMedium,
    color: Colors.primaryAccent,
    marginTop: Spacing.sm,
  },
  backgroundHint: {
    ...Typography.caption,
    textAlign: 'center',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.absent,
    textAlign: 'center',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  settingsAction: { marginTop: Spacing.sm, padding: Spacing.sm },
  settingsActionText: {
    ...Typography.bodyMedium,
    color: Colors.primaryAccent,
    fontFamily: 'Lato_700Bold',
  },
  sheet: {
    backgroundColor: Colors.elevatedSurface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: Colors.secondarySurface,
    padding: Spacing.lg,
  },
  infoField: {
    paddingVertical: Spacing.md,
  },
  infoBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.secondarySurface,
  },
  infoLabel: {
    ...Typography.caption,
    marginBottom: Spacing.xs,
  },
  infoValue: {
    ...Typography.bodyLarge,
    fontFamily: 'Lato_700Bold',
  },
  action: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  stopAction: {
    backgroundColor: Colors.absent,
  },
});

function phaseLabel(phase, background) {
  if (background) return 'Background broadcasting';
  return {
    [SESSION_PHASES.IDLE]: 'Ready to broadcast',
    [SESSION_PHASES.CHECKING_BLUETOOTH]: 'Checking Bluetooth',
    [SESSION_PHASES.PERMISSION_REQUIRED]: 'Permission required',
    [SESSION_PHASES.BLUETOOTH_DISABLED]: 'Bluetooth disabled — turn it on to continue',
    [SESSION_PHASES.ADVERTISING_UNSUPPORTED]: 'Advertising unsupported',
    [SESSION_PHASES.STARTING_BACKEND]: 'Starting backend session',
    [SESSION_PHASES.STARTING_ADVERTISING]: 'Starting Bluetooth advertising',
    [SESSION_PHASES.BROADCASTING]: 'Broadcasting',
    [SESSION_PHASES.STOPPING]: 'Stopping',
    [SESSION_PHASES.RECOVERY_REQUIRED]: 'Recovery required',
  }[phase] ?? 'Ready';
}
