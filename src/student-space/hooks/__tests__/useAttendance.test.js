import { act, renderHook } from '@testing-library/react-native';
import { attendanceApi } from '../../../config/api';
import { getDeviceIdentity } from '../../../services/deviceIdentity';
import { useAttendanceCheckIn } from '../useAttendance';

jest.mock('../../../config/api', () => ({
  attendanceApi: {
    challenge: jest.fn(),
    token: jest.fn(),
    checkIn: jest.fn(),
  },
}));
jest.mock('../../../services/deviceIdentity', () => ({ getDeviceIdentity: jest.fn() }));

describe('useAttendanceCheckIn', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getDeviceIdentity.mockResolvedValue({ deviceId: 'device-1' });
  });

  test('runs challenge, token exchange, and deterministic BLE check-in in order', async () => {
    attendanceApi.challenge.mockResolvedValue({ challenge: 'challenge-1' });
    attendanceApi.token.mockResolvedValue({ attendanceToken: 'attendance-token-1' });
    attendanceApi.checkIn.mockResolvedValue({ result: 'SUCCESS' });
    const { result } = renderHook(() => useAttendanceCheckIn());

    await act(async () => {
      await expect(result.current.checkIn({
        sessionId: 9,
        token: 'ble-token-1',
        rssi: -55,
        timestamp: 1720000000,
      })).resolves.toEqual({ result: 'SUCCESS' });
    });

    expect(attendanceApi.challenge).toHaveBeenCalledWith({ deviceId: 'device-1', sessionId: 9 });
    expect(attendanceApi.token).toHaveBeenCalledWith({ challenge: 'challenge-1' });
    expect(attendanceApi.checkIn).toHaveBeenCalledWith({
      sessionId: 9,
      timestamp: 1720000000,
      token: 'ble-token-1',
      rssi: -55,
      deviceId: 'device-1',
      attendanceToken: 'attendance-token-1',
    });
    expect(result.current.success).toEqual({ result: 'SUCCESS' });
    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  test.each([1720000000000, -1])(
    'rejects invalid BLE timestamp %s before making an API request',
    async (timestamp) => {
      const { result } = renderHook(() => useAttendanceCheckIn());
      await expect(result.current.checkIn({
        sessionId: 9, token: '0F61', rssi: -55, timestamp,
      })).rejects.toThrow('BLE timestamp is invalid');
      expect(attendanceApi.challenge).not.toHaveBeenCalled();
    }
  );

  test('prevents duplicate submissions while a check-in is running', async () => {
    let resolveChallenge;
    attendanceApi.challenge.mockReturnValue(new Promise((resolve) => { resolveChallenge = resolve; }));
    attendanceApi.token.mockResolvedValue({ attendanceToken: 'attendance-token-1' });
    attendanceApi.checkIn.mockResolvedValue({ result: 'SUCCESS' });
    const { result } = renderHook(() => useAttendanceCheckIn());
    const request = { sessionId: 9, token: '0F61', rssi: -55, timestamp: 1720000000 };
    let first;
    await act(async () => {
      first = result.current.checkIn(request);
      await expect(result.current.checkIn(request)).rejects.toThrow('already in progress');
      resolveChallenge({ challenge: 'challenge-1' });
      await first;
    });
    expect(attendanceApi.challenge).toHaveBeenCalledTimes(1);
  });

  test.each([
    [401, 'Authentication required'],
    [403, 'Student role required'],
    [409, 'Attendance already recorded'],
    [422, 'BLE signal is too weak'],
    [500, 'Service unavailable'],
  ])('surfaces HTTP %i check-in failures', async (status, message) => {
    attendanceApi.challenge.mockRejectedValue({ response: { status, data: { message } } });
    const { result } = renderHook(() => useAttendanceCheckIn());

    await act(async () => {
      await expect(result.current.checkIn({ sessionId: 9, timestamp: 1720000000 })).rejects.toThrow(message);
    });

    expect(result.current.error).toBe(message);
    expect(result.current.loading).toBe(false);
    expect(attendanceApi.token).not.toHaveBeenCalled();
    expect(attendanceApi.checkIn).not.toHaveBeenCalled();
  });

  test.each([
    [{ code: 'ECONNABORTED', message: 'timeout of 15000ms exceeded' }, 'Network unavailable. Your attendance was not submitted.'],
    [{ request: {}, message: 'Network Error' }, 'Network unavailable. Your attendance was not submitted.'],
  ])('surfaces timeout and offline errors', async (failure, message) => {
    attendanceApi.challenge.mockRejectedValue(failure);
    const { result } = renderHook(() => useAttendanceCheckIn());
    await act(async () => {
      await expect(result.current.checkIn({ sessionId: 9, timestamp: 1720000000 })).rejects.toThrow(message);
    });
    expect(result.current.error).toBe(message);
  });
});
