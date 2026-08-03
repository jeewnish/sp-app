import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import StandardCard from '../../components/common/StandardCard';
import SvgIcon from '../../components/common/SvgIcon';
import AttendanceRow from '../components/AttendanceRow';
import { useLecturerHistory, useMyCourses } from '../hooks/useLecturerHome';
import useAuthProfile from '../../auth-space/hooks/useAuthProfile';
import { Colors, Typography, Spacing } from '../../theme';

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const authSpaceUser = useAuthProfile();
  const coursesQuery = useMyCourses();
  const historyQuery = useLecturerHistory();
  const courses = coursesQuery.data ?? [];
  const sessions = historyQuery.data?.sessions ?? [];
  const isRefreshing = coursesQuery.isRefetching || historyQuery.isRefetching;

  const refresh = () => {
    coursesQuery.refetch();
    historyQuery.refetch();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={refresh}
          tintColor={Colors.primaryAccent}
        />
      }
    >
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <View style={styles.brandRow}>
          <Text selectable style={styles.institution}>SUSL • FOC</Text>
          <View style={styles.brandDivider} />
          <Text selectable style={styles.productLabel}>SMARTPRESENCE</Text>
        </View>

        <View style={styles.profileRow}>
          <View style={styles.greeting}>
            <Text selectable style={styles.hello}>Welcome Back,</Text>
            <Text selectable style={styles.name}>
              {authSpaceUser.firstName || 'Lecturer'}!
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open lecturer settings"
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
              <SvgIcon name="user" size={26} color={Colors.secondaryText} />
            )}
          </Pressable>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.section}>
          <Text selectable style={styles.sectionTitle}>Today's Lectures</Text>
          {coursesQuery.isLoading ? (
            <ActivityIndicator color={Colors.primaryAccent} />
          ) : courses.length === 0 ? (
            <Text selectable style={styles.empty}>No assigned courses.</Text>
          ) : (
            courses.slice(0, 4).map((course) => (
              <StandardCard key={course.id} style={styles.lectureCard}>
                <View style={styles.lectureTop}>
                  <View style={styles.lectureIdentity}>
                    <Text selectable style={styles.courseName}>{course.courseName}</Text>
                    <Text selectable style={styles.courseCode}>{course.courseCode}</Text>
                  </View>
                  <Text selectable style={styles.semester}>
                    {course.semester || 'Semester unavailable'}
                  </Text>
                </View>
                {course.lectureTime && course.venue && course.classSize ? (
                  <View style={styles.lectureDetails}>
                    <LectureDetail label="Time" value={formatLectureTime(course.lectureTime)} />
                    <LectureDetail label="Venue" value={course.venue} />
                    <LectureDetail
                      label="Class Size"
                      value={`${course.classSize} Students`}
                    />
                  </View>
                ) : (
                  <Text selectable style={styles.unavailable}>
                    Time, venue, and class size are not provided by the backend.
                  </Text>
                )}
              </StandardCard>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text selectable style={styles.sectionTitle}>Attendance Overview</Text>
          {historyQuery.isLoading ? (
            <ActivityIndicator color={Colors.primaryAccent} />
          ) : sessions.length === 0 ? (
            <Text selectable style={styles.empty}>No completed attendance sessions yet.</Text>
          ) : (
            sessions.slice(0, 4).map((session) => (
              <AttendanceRow
                key={session.sessionId}
                courseName={`${session.courseCode} ${session.courseName}`.toUpperCase()}
                percentage={session.attendanceRate}
              />
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

function LectureDetail({ label, value }) {
  return (
    <View style={styles.detailItem}>
      <Text selectable style={styles.detailLabel}>{label}</Text>
      <Text selectable style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export function formatLectureTime(value) {
  const [hours, minutes] = value.split(':').map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return value;

  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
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
  institution: {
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
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(230, 193, 139, 0.18)',
    borderWidth: 2,
    borderColor: Colors.secondaryAccent,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.97 }],
  },
  greeting: {
    flex: 1,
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
    paddingHorizontal: 20,
    paddingTop: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h2,
    marginBottom: Spacing.md,
  },
  lectureCard: {
    marginBottom: Spacing.sm,
  },
  lectureTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  lectureIdentity: {
    flex: 1,
  },
  courseName: {
    ...Typography.label,
  },
  courseCode: {
    ...Typography.bodyMedium,
    color: Colors.secondaryText,
    marginTop: Spacing.xs,
  },
  semester: {
    ...Typography.captionBold,
    color: Colors.primaryAccent,
    textAlign: 'right',
  },
  unavailable: {
    ...Typography.caption,
    marginTop: Spacing.md,
    lineHeight: 17,
  },
  lectureDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  detailItem: {
    minWidth: 72,
  },
  detailLabel: {
    ...Typography.caption,
    color: Colors.secondaryText,
    marginBottom: Spacing.xs,
  },
  detailValue: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
    fontFamily: 'Lato_700Bold',
  },
  empty: {
    ...Typography.bodyMedium,
    color: Colors.secondaryText,
    textAlign: 'center',
    paddingVertical: Spacing.lg,
  },
});
