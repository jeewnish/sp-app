import vectors from '../../../modules/smart-presence-ble/protocol/test-vectors.json';
import {
  BLE_MAX_SESSION_ID,
  crc16Ccitt,
  decodeBlePacket,
  encodeBlePacket,
  rssiToPercent,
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
});
