import { act, renderHook } from '@testing-library/react-native';
import { sessionApi } from '../../../config/api';
import { useSession } from '../useSession';

jest.mock('../../../config/api', () => ({
  sessionApi: { start: jest.fn(), end: jest.fn(), getActiveMine: jest.fn() },
}));
jest.mock('../../../services/bleAttendance', () => ({
  ensureBleReady: jest.fn(),
  getAdvertisingState: jest.fn(),
  startLecturerAdvertising: jest.fn(),
  stopLecturerAdvertising: jest.fn(),
}));

import {
  ensureBleReady,
  getAdvertisingState,
  startLecturerAdvertising,
  stopLecturerAdvertising,
} from '../../../services/bleAttendance';

describe('useSession', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionApi.getActiveMine.mockResolvedValue([]);
    ensureBleReady.mockResolvedValue({});
    getAdvertisingState.mockResolvedValue({ advertising: false });
    startLecturerAdvertising.mockResolvedValue(undefined);
    stopLecturerAdvertising.mockResolvedValue(undefined);
  });

  test('starts and ends a lecturer session', async () => {
    sessionApi.start.mockResolvedValue({ id: 9, status: 'ACTIVE' });
    sessionApi.end.mockResolvedValue({ id: 9, status: 'ENDED' });
    const { result } = renderHook(() => useSession());

    await act(async () => {
      await result.current.startSession(7);
    });
    expect(sessionApi.start).toHaveBeenCalledWith({ courseId: 7 });
    expect(ensureBleReady).toHaveBeenCalledWith({ advertising: true });
    expect(startLecturerAdvertising).toHaveBeenCalledWith({ id: 9, status: 'ACTIVE' });
    expect(result.current.activeSession).toEqual({ id: 9, status: 'ACTIVE' });
    expect(result.current.isBroadcasting).toBe(true);

    await act(async () => {
      await result.current.stopSession();
    });
    expect(sessionApi.end).toHaveBeenCalledWith(9);
    expect(stopLecturerAdvertising).toHaveBeenCalled();
    expect(result.current.activeSession).toBeNull();
    expect(result.current.isBroadcasting).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  test('rolls back the backend session when native advertising fails', async () => {
    sessionApi.start.mockResolvedValue({ id: 12, status: 'ACTIVE', sessionSecret: 'secret' });
    sessionApi.end.mockResolvedValue({ id: 12, status: 'ENDED' });
    startLecturerAdvertising.mockRejectedValueOnce(new Error('Advertiser failed'));
    const { result } = renderHook(() => useSession());

    await act(async () => {
      await expect(result.current.startSession(7)).rejects.toThrow('Advertiser failed');
    });

    expect(sessionApi.end).toHaveBeenCalledWith(12);
    expect(result.current.isBroadcasting).toBe(false);
  });

  test.each([
    ['BLE_UNSUPPORTED', 'Bluetooth LE is unsupported'],
    ['PERMISSION_DENIED', 'Nearby Devices permission denied'],
  ])('does not create a backend session after readiness failure %s', async (code, message) => {
    ensureBleReady.mockRejectedValueOnce(Object.assign(new Error(message), { code }));
    const { result } = renderHook(() => useSession());
    await act(async () => {
      await expect(result.current.startSession(7)).rejects.toThrow(message);
    });
    expect(sessionApi.start).not.toHaveBeenCalled();
    expect(startLecturerAdvertising).not.toHaveBeenCalled();
  });

  test('keeps a recoverable backend session when advertising rollback fails', async () => {
    const active = { id: 12, courseId: 7, sessionSecret: 'secret' };
    sessionApi.start.mockResolvedValue(active);
    sessionApi.end.mockRejectedValue(new Error('offline'));
    startLecturerAdvertising.mockRejectedValueOnce(Object.assign(
      new Error('Advertiser failed'), { code: 'ADVERTISING_FAILED' }
    ));
    const { result } = renderHook(() => useSession());
    await act(async () => {});
    await act(async () => {
      await expect(result.current.startSession(7)).rejects.toThrow('Advertiser failed');
    });
    expect(result.current.recoverableSessions).toContainEqual(active);
    expect(result.current.rollbackError).toContain('offline');
    expect(result.current.phase).toBe('recoveryRequired');
  });

  test('backend stop failure keeps native advertising active', async () => {
    sessionApi.start.mockResolvedValue({ id: 9, status: 'ACTIVE', sessionSecret: 'secret' });
    sessionApi.end.mockRejectedValueOnce({ request: {}, message: 'Network Error' });
    const { result } = renderHook(() => useSession());
    await act(async () => {});
    await act(async () => { await result.current.startSession(7); });
    await act(async () => {
      await expect(result.current.stopSession()).rejects.toThrow('Broadcasting is still active');
    });
    expect(stopLecturerAdvertising).not.toHaveBeenCalled();
    expect(result.current.activeSession.id).toBe(9);
    expect(result.current.isBroadcasting).toBe(true);
  });

  test('restores an already advertised recovered session without restarting native advertising', async () => {
    const active = { id: 12, courseId: 7, sessionSecret: 'secret' };
    sessionApi.getActiveMine.mockResolvedValue([active]);
    getAdvertisingState.mockResolvedValue({ advertising: true, sessionId: 12 });
    const { result } = renderHook(() => useSession());
    await act(async () => {});
    expect(result.current.activeSession).toEqual(active);
    expect(result.current.isBroadcasting).toBe(true);
    expect(startLecturerAdvertising).not.toHaveBeenCalled();
  });

  test('recovers multiple sessions without silently selecting one', async () => {
    const active = [
      { id: 12, courseId: 7, sessionSecret: 'a' },
      { id: 11, courseId: 8, sessionSecret: 'b' },
    ];
    sessionApi.getActiveMine.mockResolvedValue(active);
    const { result } = renderHook(() => useSession());

    await act(async () => {});

    expect(result.current.recoverableSessions).toEqual(active);
    expect(result.current.activeSession).toBeNull();
    expect(result.current.isBroadcasting).toBe(false);
  });

  test.each([
    [403, 'You are not assigned to this course'],
    [409, 'This course already has an active session'],
    [500, 'Failed to start session'],
  ])('surfaces session start failure %i', async (status, message) => {
    sessionApi.start.mockRejectedValue({ response: { status, data: { message } } });
    const { result } = renderHook(() => useSession());
    await act(async () => {
      await expect(result.current.startSession(7)).rejects.toThrow(message);
    });
    expect(result.current.error).toBe(message);
    expect(result.current.isBroadcasting).toBe(false);
    expect(result.current.loading).toBe(false);
  });
});
