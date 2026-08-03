import vectors from '../../../modules/smartpresence-ble/protocol/test-vectors.json';
import {
  BLE_MAX_SESSION_ID,
  BLE_SELECTION_STABILITY_MS,
  crc16Ccitt,
  decodeBlePacket,
  encodeBlePacket,
  rssiToPercent,
  selectStrongestFreshPacket,
  tokenFor,
} from '../bleProtocol';

describe('SmartPresence BLE protocol', () => {
  test.each(vectors)('matches CRC16/CCITT vector %#', ({ sessionSecret, epochSeconds, token }) => {
    expect(tokenFor(sessionSecret, epochSeconds)).toBe(token);
    expect(crc16Ccitt(`${sessionSecret}${epochSeconds}`)).toBe(token);
  });

  test.each([1, BLE_MAX_SESSION_ID])('encodes and decodes session id %i in big-endian order', (sessionId) => {
    const bytes = encodeBlePacket(sessionId, 1700000000, '0F61');
    expect(bytes).toHaveLength(10);
    expect(decodeBlePacket(bytes, 1700000005)).toEqual({
      version: 1, sessionId, timestamp: 1700000000, token: '0F61',
    });
  });

  test('rejects invalid ids, malformed versions, lengths, and expired packets', () => {
    expect(() => encodeBlePacket(0, 1, '0D85')).toThrow(RangeError);
    expect(() => encodeBlePacket(BLE_MAX_SESSION_ID + 1, 1, '0D85')).toThrow(RangeError);
    expect(decodeBlePacket(new Uint8Array(9), 1)).toBeNull();
    const bytes = encodeBlePacket(1, 1, '0D85');
    bytes[0] = 2;
    expect(decodeBlePacket(bytes, 1)).toBeNull();
    expect(decodeBlePacket(encodeBlePacket(1, 1, '0D85'), 17)).toBeNull();
  });

  test('maps RSSI linearly from -100..-40 dBm', () => {
    expect(rssiToPercent(-110)).toBe(0);
    expect(rssiToPercent(-70)).toBe(50);
    expect(rssiToPercent(-30)).toBe(100);
  });

  test('selects the strongest fresh session and keeps it stable for five seconds', () => {
    const now = 1700000000;
    const first = { sessionId: 1, timestamp: now, token: 'AAAA', rssi: -60 };
    const stronger = { sessionId: 2, timestamp: now, token: 'BBBB', rssi: -40 };
    const initial = selectStrongestFreshPacket([first], null, now, now * 1000);
    expect(initial.packet).toBe(first);

    const held = selectStrongestFreshPacket(
      [first, stronger], initial.selection, now + 4, now * 1000 + BLE_SELECTION_STABILITY_MS - 1
    );
    expect(held.packet.sessionId).toBe(1);

    const switched = selectStrongestFreshPacket(
      [first, stronger], held.selection, now + 5, now * 1000 + BLE_SELECTION_STABILITY_MS
    );
    expect(switched.packet.sessionId).toBe(2);
  });

  test('discards expired packets during scanner selection', () => {
    const result = selectStrongestFreshPacket([
      { sessionId: 1, timestamp: 100, token: 'AAAA', rssi: -20 },
      { sessionId: 2, timestamp: 116, token: 'BBBB', rssi: -70 },
    ], null, 116, 116000);
    expect(result.packet.sessionId).toBe(2);
  });
});
