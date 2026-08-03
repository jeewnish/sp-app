import React from 'react';
import { render, screen } from '@testing-library/react-native';

import CoursesScreen from '../CoursesScreen';
import {
  useCourseCatalog,
  useEnrollInCourse,
  useMyEnrollments,
} from '../../hooks/useCourses';
import { useStudentProgress } from '../../hooks/useStudentProgress';

jest.mock('../../hooks/useCourses');
jest.mock('../../hooks/useStudentProgress');
jest.mock('../../../components/common/GreenHeader', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return function MockGreenHeader({ title }) {
    return <Text>{title}</Text>;
  };
});

describe('student courses screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useStudentProgress.mockReturnValue({
      data: { courses: [] },
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
    });
    useEnrollInCourse.mockReturnValue({
      isPending: false,
      variables: undefined,
      mutateAsync: jest.fn(),
    });
  });

  test('keeps enrolled department courses visible in the catalog', () => {
    useMyEnrollments.mockReturnValue({
      data: [{ courseId: 21 }],
      isLoading: false,
      isError: false,
      isRefetching: false,
      refetch: jest.fn(),
    });
    useCourseCatalog.mockReturnValue({
      data: [{
        id: 21,
        courseCode: 'IS2101',
        courseName: 'Object Oriented Programming',
        semester: 'Semester 2',
        lecturerName: 'Nimal Silva',
      }],
      isLoading: false,
      isError: false,
      isRefetching: false,
      refetch: jest.fn(),
    });

    render(<CoursesScreen />);

    expect(screen.getByText('Department courses')).toBeTruthy();
    expect(screen.getByText('IS2101')).toBeTruthy();
    expect(screen.getByText('Object Oriented Programming')).toBeTruthy();
    expect(screen.getByText('Enrolled')).toBeTruthy();
    expect(screen.queryByText('Enroll')).toBeNull();
  });
});
