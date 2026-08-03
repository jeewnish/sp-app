import { formatLectureTime } from '../HomeScreen';

describe('lecturer course details', () => {
  it('formats the database time for the lecturer card', () => {
    expect(formatLectureTime('22:00:00')).toBe('10:00 PM');
  });
});
