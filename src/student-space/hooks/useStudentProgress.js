import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../../config/api';

export function useStudentProgress() {
  return useQuery({
    queryKey: ['students', 'me', 'progress'],
    queryFn: analyticsApi.getMyProgress,
    staleTime: 1000 * 60 * 2,
  });
}
