import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Alert, AppState, Linking, Pressable } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import * as LocalAuthentication from 'expo-local-authentication';

import GreenHeader from '../../components/common/GreenHeader';
import ScanningAnimation from '../components/ScanningAnimation';
import StandardCard from '../../components/common/StandardCard';
import SecondaryButton from '../../components/common/SecondaryButton';
import SvgIcon from '../../components/common/SvgIcon';
import { useAttendanceCheckIn } from '../hooks/useAttendance';
import { courseApi, sessionApi } from '../../config/api';
import {
  addAdvertisementListener,
  addBleErrorListener,
  ensureBleReady,
  startStudentScanning,
  stopStudentScanning,
} from '../../services/bleAttendance';
import { apiErrorMessage } from '../../services/errors';
import {
  BLE_MIN_CHECKIN_RSSI,
  isFreshBlePacket,
  rssiToPercent,
  selectStrongestFreshPacket,
} from '../../services/bleProtocol';
import { Colors, Typography, Spacing, Radii } from '../../theme';

export default function RadarScreen() {
  const isFocused = useIsFocused();
  const [detectedSession, setDetectedSession] = useState(null);
  const [scanError, setScanError] = useState(null);
  const [scanErrorCode, setScanErrorCode] = useState(null);
  const [checkingIn, setCheckingIn] = useState(false);
  const [done, setDone] = useState(false);
  const slideAnim = useRef(new Animated.Value(300)).current;
  const detailCache = useRef(new Map());
  const resolving = useRef(new Set());
  const latestPackets = useRef(new Map());
  const selection = useRef(null);
  const { checkIn, loading, error } = useAttendanceCheckIn();

  useEffect(() => {
    if (!isFocused || done) return undefined;
    let mounted = true;
    let scanning = false;

    const resolveDetails = async (packet) => {
      const cached = detailCache.current.get(packet.sessionId);
      if (cached) {
        if (mounted) setDetectedSession({ ...cached, ...packet, signalStrength: rssiToPercent(packet.rssi) });
        return;
      }
      if (resolving.current.has(packet.sessionId)) return;
      resolving.current.add(packet.sessionId);
      try {
        const session = await sessionApi.get(packet.sessionId);
        if (session.status !== 'ACTIVE') throw Object.assign(new Error('This attendance session has ended.'), { code: 'SESSION_ENDED' });
        const course = await courseApi.getById(session.courseId);
        const details = { ...session, lecturerName: course.lecturerName, venue: course.venue ?? null };
        detailCache.current.set(packet.sessionId, details);
        if (mounted && isFreshBlePacket(packet)) {
          setDetectedSession({ ...details, ...packet, signalStrength: rssiToPercent(packet.rssi) });
          setScanError(null); setScanErrorCode(null);
        }
      } catch (requestError) {
        detailCache.current.delete(packet.sessionId);
        latestPackets.current.delete(packet.sessionId);
        if (mounted) {
          setDetectedSession((current) => current?.id === packet.sessionId ? null : current);
          setScanError(apiErrorMessage(requestError, { server: 'The detected session ended or could not be loaded.' }));
          setScanErrorCode(requestError?.code ?? (requestError?.response?.status === 404 ? 'SESSION_ENDED' : null));
        }
      } finally {
        resolving.current.delete(packet.sessionId);
      }
    };

    const packetSubscription = addAdvertisementListener((packet) => {
      if (!mounted || !isFreshBlePacket(packet)) return;
      latestPackets.current.set(packet.sessionId, packet);
      const chosen = selectStrongestFreshPacket(latestPackets.current.values(), selection.current);
      selection.current = chosen.selection;
      const selectedPacket = chosen.packet;
      if (!selectedPacket) return;
      const cached = detailCache.current.get(selectedPacket.sessionId);
      if (cached) {
        setDetectedSession({ ...cached, ...selectedPacket, signalStrength: rssiToPercent(selectedPacket.rssi) });
        setScanError(null); setScanErrorCode(null);
      } else resolveDetails(selectedPacket);
    });
    const errorSubscription = addBleErrorListener((nativeError) => {
      if (nativeError.operation === 'scan' && mounted) {
        setScanError(nativeError.message); setScanErrorCode(nativeError.code);
      }
    });

    const start = async () => {
      if (scanning || !mounted) return;
      try {
        await ensureBleReady();
        await startStudentScanning();
        scanning = true;
        if (mounted) { setScanError(null); setScanErrorCode(null); }
      } catch (nativeError) {
        if (mounted) {
          setScanError(apiErrorMessage(nativeError, { bluetooth: 'Bluetooth scanning could not start.' }));
          setScanErrorCode(nativeError.code ?? null);
        }
      }
    };
    const stop = async () => {
      if (!scanning) return;
      scanning = false;
      await stopStudentScanning().catch(() => undefined);
    };

    start();
    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') start(); else stop();
    });
    const expiryTimer = setInterval(() => {
      setDetectedSession((current) => {
        if (!current || isFreshBlePacket(current)) return current;
        setScanError('The BLE packet expired. Looking for a fresh lecturer broadcast…');
        setScanErrorCode('PACKET_EXPIRED');
        return null;
      });
    }, 1000);
    return () => {
      mounted = false;
      latestPackets.current.clear(); selection.current = null;
      packetSubscription.remove(); errorSubscription.remove(); appStateSubscription.remove();
      clearInterval(expiryTimer);
      stop();
    };
  }, [done, isFocused]);

  useEffect(() => {
    if (detectedSession) {
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }).start();
    }
  }, [detectedSession, slideAnim]);

  const handleCheckAttendance = async () => {
    if (checkingIn || loading || !detectedSession) return;
    const frozenPacket = { ...detectedSession };
    if (!isFreshBlePacket(frozenPacket)) {
      setScanError('The BLE packet expired. Wait for a fresh broadcast.');
      return;
    }
    if (frozenPacket.rssi < BLE_MIN_CHECKIN_RSSI) {
      setScanError('The Bluetooth signal is too weak. Move closer to the lecturer and try again.');
      setScanErrorCode('LOW_RSSI');
      return;
    }
    setCheckingIn(true);
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !enrolled) {
        Alert.alert('Biometrics required', 'Set up fingerprint or face authentication before marking attendance.');
        return;
      }
      const biometric = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify your identity to mark attendance',
        fallbackLabel: 'Use Passcode',
        cancelLabel: 'Cancel',
      });
      if (!biometric.success) return;
      if (!isFreshBlePacket(frozenPacket)) {
        Alert.alert('Packet expired', 'Verification took too long. Wait for a fresh lecturer broadcast and try again.');
        return;
      }
      await checkIn({
        sessionId: frozenPacket.id,
        token: frozenPacket.token,
        rssi: frozenPacket.rssi,
        timestamp: frozenPacket.timestamp,
      });
      await stopStudentScanning().catch(() => undefined);
      setDone(true);
    } catch (failure) {
      Alert.alert('Check-in failed', failure.message ?? error ?? 'Please try again.');
    } finally {
      setCheckingIn(false);
    }
  };

  const sessionDetected = Boolean(detectedSession && isFreshBlePacket(detectedSession));
  const signalTooWeak = sessionDetected && detectedSession.rssi < BLE_MIN_CHECKIN_RSSI;
  return (
    <View style={styles.screen}>
      <GreenHeader title={sessionDetected ? 'Session detected' : 'Scanning…'} />
      <View style={styles.scanArea}>
        <ScanningAnimation size={180} />
        {sessionDetected ? (
          <>
            <Text selectable style={styles.pctLabel}>{detectedSession.signalStrength}%</Text>
            {signalTooWeak ? (
              <Text selectable style={styles.signalError}>Signal too weak. Move closer to check in.</Text>
            ) : null}
            <Text selectable style={styles.pctCaption}>Signal strength · {detectedSession.rssi} dBm</Text>
          </>
        ) : (
          <>
            <Text selectable style={styles.waitingTitle}>Looking for Session</Text>
            <Text selectable style={styles.pctCaption}>{scanError ?? 'Keep Bluetooth on and stay near your lecturer.'}</Text>
            {scanErrorCode === 'PERMISSION_DENIED' ? (
              <Pressable onPress={() => Linking.openSettings()} style={styles.settingsAction}>
                <Text style={styles.settingsActionText}>Open Settings</Text>
              </Pressable>
            ) : null}
          </>
        )}
      </View>

      {sessionDetected && (
        <Animated.View style={[styles.cardWrap, { transform: [{ translateY: slideAnim }] }]}>
          {done ? (
            <View style={styles.successWrap}>
              <SvgIcon name="checkCircle" size={48} color={Colors.present} />
              <Text style={styles.successTitle}>Attendance Marked!</Text>
              <Text style={styles.successSub}>Your attendance for {detectedSession.courseName} has been recorded.</Text>
            </View>
          ) : (
            <StandardCard style={styles.sessionCard}>
              <InfoRow icon="book" label={`${detectedSession.courseCode} ${detectedSession.courseName}`} />
              <InfoRow icon="professor" label={detectedSession.lecturerName ?? 'Lecturer details unavailable'} />
              {detectedSession.venue ? <InfoRow icon="hall" label={detectedSession.venue} /> : null}
              <SecondaryButton
                label={loading || checkingIn ? 'Verifying…' : 'Check Attendance'}
                onPress={handleCheckAttendance}
                loading={loading || checkingIn}
                disabled={!isFreshBlePacket(detectedSession) || signalTooWeak}
                style={styles.btn}
              />
            </StandardCard>
          )}
        </Animated.View>
      )}
    </View>
  );
}

function InfoRow({ icon, label }) {
  return <View style={styles.infoRow}><SvgIcon name={icon} size={18} color={Colors.secondaryText} /><Text style={styles.infoLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.primaryBackground },
  scanArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: Spacing.xl, paddingHorizontal: Spacing.lg },
  pctLabel: { ...Typography.metricValue, fontSize: 28, marginTop: Spacing.xl },
  pctCaption: { ...Typography.caption, marginTop: 4, textAlign: 'center' },
  signalError: { ...Typography.captionBold, color: Colors.absent, marginTop: Spacing.sm, textAlign: 'center' },
  waitingTitle: { ...Typography.h3, marginTop: Spacing.xl },
  settingsAction: { marginTop: Spacing.sm, padding: Spacing.sm },
  settingsActionText: { ...Typography.bodyMedium, color: Colors.primaryAccent, fontFamily: 'Lato_700Bold' },
  cardWrap: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl },
  sessionCard: { gap: Spacing.md },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xs },
  infoLabel: { ...Typography.bodyMedium, flex: 1 },
  btn: { marginTop: Spacing.sm },
  successWrap: { alignItems: 'center', padding: Spacing.xl, gap: Spacing.md, backgroundColor: Colors.presentLight, borderRadius: Radii.card, borderWidth: 1, borderColor: Colors.present },
  successTitle: { ...Typography.h3, color: Colors.present },
  successSub: { ...Typography.bodyMedium, color: Colors.present, textAlign: 'center' },
});
