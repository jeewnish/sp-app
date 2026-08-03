import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useAuthProfile from '../../auth-space/hooks/useAuthProfile';
import { useStudentProgress } from '../hooks/useStudentProgress';
import AttendanceCard from '../../components/common/AttendanceCard';
import StandardCard from '../../components/common/StandardCard';
import SvgIcon from '../../components/common/SvgIcon';
import { Colors, Typography, Spacing, Radii } from '../../theme';

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const authSpaceUser = useAuthProfile();
  const progressQuery = useStudentProgress();
  const courses = progressQuery.data?.courses ?? [];
  const formattedDate = new Date().toLocaleDateString('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl
          refreshing={progressQuery.isRefetching}
          onRefresh={progressQuery.refetch}
          tintColor={Colors.primaryAccent}
        />
      }
    >
      {/* Academic Gold elevated header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <View style={styles.brandRow}>
          <Text selectable style={styles.instLabel}>SUSL • FOC</Text>
          <View style={styles.brandDivider} />
          <Text selectable style={styles.productLabel}>SMARTPRESENCE</Text>
        </View>

        <View style={styles.headerContent}>
          <View style={styles.greetingStack}>
            <Text selectable style={styles.hello}>Welcome Back,</Text>
            <Text selectable style={styles.name}>
              {authSpaceUser.firstName || 'Student'}!
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile settings"
            onPress={() => navigation.navigate('Settings')}
            style={({ pressed }) => [styles.avatar, pressed && styles.avatarPressed]}
          >
            {authSpaceUser.imageUrl ? (
              <Image
                source={authSpaceUser.imageUrl}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
            ) : (
              <SvgIcon name="user" size={24} color={Colors.secondaryText} />
            )}
          </Pressable>
        </View>
      </View>

      <View style={styles.body}>
        {/* ── Today's Lectures ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's lectures</Text>
            <Text style={styles.dateLabel}>{formattedDate}</Text>
          </View>

          <StandardCard style={styles.cardNoPad}>
            <Text selectable style={styles.emptyTitle}>Schedule unavailable</Text>
            <Text selectable style={styles.emptyMsg}>
              Today’s lecture times are not exposed by the current backend.
            </Text>
          </StandardCard>
        </View>

        {/* ── Attendance of Today's Lectures ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Attendence of Today's lectures</Text>
          {progressQuery.isLoading ? (
            <ActivityIndicator color={Colors.primaryAccent} />
          ) : progressQuery.isError ? (
            <Text selectable style={styles.errorMsg}>
              Attendance could not be loaded. Pull down to try again.
            </Text>
          ) : courses.length === 0 ? (
            <Text selectable style={styles.emptyMsg}>No attendance records yet.</Text>
          ) : (
            courses.slice(0, 4).map((course) => (
              <AttendanceCard
                key={course.courseId}
                courseCode={course.courseCode}
                courseName={course.courseName}
                percentage={course.attendancePercentage}
              />
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.primaryBackground,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  header: {
    backgroundColor: Colors.elevatedSurface,
    paddingHorizontal: 20,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 3,
    borderBottomColor: Colors.present,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  instLabel: {
    fontFamily: 'Lato_700Bold',
    fontSize: 12,
    color: Colors.primaryAccent,
  },
  brandDivider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.border,
  },
  productLabel: {
    fontFamily: 'Lato_700Bold',
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#595E5C',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  greetingStack: {
    flex: 1,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(230, 193, 139, 0.18)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.secondaryAccent,
  },
  avatarPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.97 }],
  },
  hello: {
    ...Typography.h1,
    color: Colors.primaryText,
    lineHeight: 42,
  },
  name: {
    ...Typography.h1,
    color: Colors.primaryAccent,
    lineHeight: 42,
  },
  body: {
    padding: Spacing.md,
    paddingTop: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h2,
  },
  dateLabel: {
    ...Typography.bodyMedium,
    color: Colors.secondaryText,
  },
  cardNoPad: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  emptyTitle: {
    ...Typography.label,
    marginBottom: Spacing.xs,
  },
  emptyMsg: {
    ...Typography.bodyMedium,
    color: Colors.secondaryText,
    paddingVertical: Spacing.md,
    textAlign: 'center',
    lineHeight: 20,
  },
  errorMsg: {
    ...Typography.bodyMedium,
    color: Colors.absent,
    lineHeight: 20,
  },
});
