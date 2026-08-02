import { useCallback, useEffect, useRef, useState } from 'react';
import { sessionApi } from '../../config/api';
import {
  ensureBleReady,
  getAdvertisingState,
  startLecturerAdvertising,
  stopLecturerAdvertising,
} from '../../services/bleAttendance';
import { apiErrorMessage } from '../../services/errors';

export const SESSION_PHASES = {
  IDLE: 'idle',
  CHECKING_BLUETOOTH: 'checkingBluetooth',
  PERMISSION_REQUIRED: 'permissionRequired',
  BLUETOOTH_DISABLED: 'bluetoothDisabled',
  ADVERTISING_UNSUPPORTED: 'advertisingUnsupported',
  STARTING_BACKEND: 'startingBackend',
  STARTING_ADVERTISING: 'startingAdvertising',
  BROADCASTING: 'broadcasting',
  STOPPING: 'stopping',
  RECOVERY_REQUIRED: 'recoveryRequired',
};

function phaseForError(error) {
  if (error?.rollbackFailed) return SESSION_PHASES.RECOVERY_REQUIRED;
  if (error?.broadcastContinues) return SESSION_PHASES.BROADCASTING;
  if (error?.code === 'PERMISSION_DENIED') return SESSION_PHASES.PERMISSION_REQUIRED;
  if (error?.code === 'BLUETOOTH_DISABLED') return SESSION_PHASES.BLUETOOTH_DISABLED;
  if (error?.code === 'ADVERTISING_UNSUPPORTED' || error?.code === 'BLE_UNSUPPORTED') {
    return SESSION_PHASES.ADVERTISING_UNSUPPORTED;
  }
  return SESSION_PHASES.IDLE;
}

export function useSession() {
  const [activeSession, setActiveSession] = useState(null);
  const [advertisingState, setAdvertisingState] = useState({ advertising: false });
  const [recoverableSessions, setRecoverableSessions] = useState([]);
  const [recovering, setRecovering] = useState(true);
  const [phase, setPhase] = useState(SESSION_PHASES.IDLE);
  const [error, setError] = useState(null);
  const [errorCode, setErrorCode] = useState(null);
  const [rollbackError, setRollbackError] = useState(null);
  const operationRef = useRef(false);

  const recordError = useCallback((failure, fallbacks) => {
    const message = apiErrorMessage(failure, fallbacks);
    setError(message);
    setErrorCode(failure?.code ?? null);
    setPhase(phaseForError(failure));
    return new Error(message);
  }, []);

  const refreshActiveSessions = useCallback(async () => {
    setRecovering(true);
    setError(null);
    try {
      const [sessions, nativeState] = await Promise.all([
        sessionApi.getActiveMine(),
        getAdvertisingState().catch(() => ({ advertising: false })),
      ]);
      setRecoverableSessions(sessions);
      setAdvertisingState(nativeState);
      if (nativeState.advertising) {
        const matching = sessions.find((session) => session.id === nativeState.sessionId);
        if (matching) {
          setActiveSession(matching);
          setPhase(SESSION_PHASES.BROADCASTING);
          return sessions;
        }
        await stopLecturerAdvertising().catch(() => undefined);
        setAdvertisingState({ advertising: false });
      }
      setActiveSession(null);
      setPhase(sessions.length ? SESSION_PHASES.RECOVERY_REQUIRED : SESSION_PHASES.IDLE);
      return sessions;
    } catch (failure) {
      throw recordError(failure, { server: 'Failed to recover active sessions.' });
    } finally {
      setRecovering(false);
    }
  }, [recordError]);

  useEffect(() => { refreshActiveSessions().catch(() => undefined); }, [refreshActiveSessions]);

  const startSession = useCallback(async (courseId) => {
    if (operationRef.current) throw new Error('A session operation is already in progress.');
    if (!courseId) throw new Error('Select a course before starting a broadcast.');
    operationRef.current = true;
    setError(null); setErrorCode(null); setRollbackError(null);
    let backendSession = null;
    try {
      setPhase(SESSION_PHASES.CHECKING_BLUETOOTH);
      await ensureBleReady({ advertising: true });
      setPhase(SESSION_PHASES.STARTING_BACKEND);
      backendSession = await sessionApi.start({ courseId });
      setRecoverableSessions((current) => [backendSession, ...current.filter((item) => item.id !== backendSession.id)]);
      setPhase(SESSION_PHASES.STARTING_ADVERTISING);
      try {
        await startLecturerAdvertising(backendSession);
      } catch (nativeFailure) {
        await stopLecturerAdvertising().catch(() => undefined);
        try {
          await sessionApi.end(backendSession.id);
          setRecoverableSessions((current) => current.filter((item) => item.id !== backendSession.id));
        } catch (rollbackFailure) {
          const rollbackMessage = apiErrorMessage(rollbackFailure, {
            network: 'The backend session may still be active. Reconnect and choose End Session.',
            server: 'The backend session may still be active. Choose End Session.',
          });
          setRollbackError(rollbackMessage);
          nativeFailure.rollbackFailed = true;
          setPhase(SESSION_PHASES.RECOVERY_REQUIRED);
        }
        throw nativeFailure;
      }
      const nativeState = { advertising: true, sessionId: backendSession.id };
      setAdvertisingState(nativeState);
      setActiveSession(backendSession);
      setPhase(SESSION_PHASES.BROADCASTING);
      return backendSession;
    } catch (failure) {
      throw recordError(failure, { server: 'Failed to start the attendance session.' });
    } finally {
      operationRef.current = false;
    }
  }, [recordError]);

  const stopSession = useCallback(async (session = activeSession) => {
    if (!session?.id) return undefined;
    if (operationRef.current) return undefined;
    operationRef.current = true;
    setError(null); setErrorCode(null); setPhase(SESSION_PHASES.STOPPING);
    try {
      const ended = await sessionApi.end(session.id);
      let cleanupWarning = null;
      try {
        await stopLecturerAdvertising();
      } catch (firstFailure) {
        try { await stopLecturerAdvertising(); }
        catch (secondFailure) { cleanupWarning = apiErrorMessage(secondFailure, { bluetooth: 'The backend session ended, but this phone may still be advertising. Restart Bluetooth or the app.' }); }
      }
      setError(cleanupWarning);
      setAdvertisingState({ advertising: false });
      setActiveSession(null);
      setRecoverableSessions((current) => current.filter((item) => item.id !== session.id));
      setPhase(SESSION_PHASES.IDLE);
      await refreshActiveSessions().catch(() => undefined);
      return ended;
    } catch (failure) {
      failure.broadcastContinues = true;
      throw recordError(failure, { network: 'Could not reach the backend. Broadcasting is still active.', server: 'The backend did not end the session. Broadcasting is still active.' });
    } finally {
      operationRef.current = false;
    }
  }, [activeSession, recordError, refreshActiveSessions]);

  const resumeSession = useCallback(async (session) => {
    if (operationRef.current) throw new Error('A session operation is already in progress.');
    operationRef.current = true;
    setError(null); setErrorCode(null);
    try {
      setPhase(SESSION_PHASES.CHECKING_BLUETOOTH);
      await ensureBleReady({ advertising: true });
      const current = await getAdvertisingState();
      if (current.advertising && current.sessionId !== session.id) await stopLecturerAdvertising();
      setPhase(SESSION_PHASES.STARTING_ADVERTISING);
      await startLecturerAdvertising(session);
      setActiveSession(session);
      setAdvertisingState({ advertising: true, sessionId: session.id });
      setPhase(SESSION_PHASES.BROADCASTING);
      return session;
    } catch (failure) {
      throw recordError(failure, { bluetooth: 'Failed to resume Bluetooth advertising.' });
    } finally {
      operationRef.current = false;
    }
  }, [recordError]);

  const endRecoveredSession = useCallback(async (session) => {
    if (advertisingState.sessionId === session.id) return stopSession(session);
    setError(null);
    try {
      const ended = await sessionApi.end(session.id);
      setRecoverableSessions((current) => current.filter((item) => item.id !== session.id));
      return ended;
    } catch (failure) {
      throw recordError(failure, { server: 'Failed to end the recovered session.' });
    }
  }, [advertisingState.sessionId, recordError, stopSession]);

  const busy = [SESSION_PHASES.CHECKING_BLUETOOTH, SESSION_PHASES.STARTING_BACKEND,
    SESSION_PHASES.STARTING_ADVERTISING, SESSION_PHASES.STOPPING].includes(phase);

  return {
    activeSession, activeSessions: recoverableSessions, advertisingState,
    isBroadcasting: phase === SESSION_PHASES.BROADCASTING,
    startSession, stopSession, resumeSession, endRecoveredSession,
    loading: busy, recovering, phase, error, errorCode, rollbackError,
    recoverableSessions, refreshActiveSessions,
  };
}
