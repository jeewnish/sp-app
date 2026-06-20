import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import GreenHeader from '../../components/common/GreenHeader';
import AttendanceCard from '../../components/common/AttendanceCard';
import { useStudentProgress } from '../hooks/useStudentProgress';
import { Colors, Typography, Spacing } from '../../theme';

export default function CoursesScreen() {
  const progressQuery = useStudentProgress();
  const courses = progressQuery.data?.courses ?? [];
  const isLoading = progressQuery.isLoading;

  return (
    <View style={styles.screen}>
      <GreenHeader title="Attendance of lectures" />

      <FlatList
        data={courses}
        keyExtractor={(item) => String(item.courseId)}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={progressQuery.isRefetching}
            onRefresh={progressQuery.refetch}
            tintColor={Colors.primaryAccent}
          />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {isLoading ? 'Loading…' : 'No enrolled courses.'}
          </Text>
        }
        renderItem={({ item }) => (
          <AttendanceCard
            courseCode={item.courseCode}
            courseName={item.courseName}
            percentage={item.attendancePercentage}
          />
        )}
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
    paddingHorizontal: 20,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    gap: Spacing.sm,
    flexGrow: 1,
  },
  empty: {
    ...Typography.bodyMedium,
    color: Colors.secondaryText,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
});
