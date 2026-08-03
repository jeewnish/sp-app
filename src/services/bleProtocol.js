export const BLE_PROTOCOL_VERSION = 1;
export const BLE_PACKET_SIZE = 10;
export const BLE_MIN_SESSION_ID = 1;
export const BLE_MAX_SESSION_ID = 0xffffff;
export const BLE_PACKET_MAX_AGE_SECONDS = 15;
export const BLE_SELECTION_STABILITY_MS = 5000;
export const BLE_MIN_CHECKIN_RSSI = -80;

export function crc16Ccitt(value) {
  const bytes = new TextEncoder().encode(value);
  let crc = 0xffff;
  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = ((crc & 0x8000) !== 0 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).padStart(4, '0').toUpperCase();
}

export function tokenFor(sessionSecret, epochSeconds) {
  return crc16Ccitt(`${sessionSecret}${epochSeconds}`);
}

export function encodeBlePacket(sessionId, epochSeconds, token) {
  if (!Number.isInteger(sessionId) || sessionId < BLE_MIN_SESSION_ID || sessionId > BLE_MAX_SESSION_ID) {
    throw new RangeError('sessionId must be an unsigned 24-bit value from 1 to 16777215');
  }
  if (!Number.isInteger(epochSeconds) || epochSeconds < 0 || epochSeconds > 0xffffffff) {
    throw new RangeError('epochSeconds must be an unsigned 32-bit value');
  }
  if (!/^[0-9A-F]{4}$/.test(token)) throw new TypeError('token must be four uppercase hexadecimal characters');
  const tokenValue = Number.parseInt(token, 16);
  return Uint8Array.from([
    BLE_PROTOCOL_VERSION,
    (sessionId >>> 16) & 0xff,
    (sessionId >>> 8) & 0xff,
    sessionId & 0xff,
    (epochSeconds >>> 24) & 0xff,
    (epochSeconds >>> 16) & 0xff,
    (epochSeconds >>> 8) & 0xff,
    epochSeconds & 0xff,
    (tokenValue >>> 8) & 0xff,
    tokenValue & 0xff,
  ]);
}

export function decodeBlePacket(bytes, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!bytes || bytes.length !== BLE_PACKET_SIZE) return null;
  if (bytes[0] !== BLE_PROTOCOL_VERSION) return null;
  const sessionId = (bytes[1] << 16) | (bytes[2] << 8) | bytes[3];
  if (sessionId < BLE_MIN_SESSION_ID || sessionId > BLE_MAX_SESSION_ID) return null;
  const timestamp = (((bytes[4] << 24) >>> 0) + (bytes[5] << 16) + (bytes[6] << 8) + bytes[7]) >>> 0;
  const age = nowSeconds - timestamp;
  if (age < 0 || age > BLE_PACKET_MAX_AGE_SECONDS) return null;
  const token = ((bytes[8] << 8) | bytes[9]).toString(16).padStart(4, '0').toUpperCase();
  return { version: BLE_PROTOCOL_VERSION, sessionId, timestamp, token };
}

export function rssiToPercent(rssi) {
  return Math.round(Math.max(0, Math.min(100, ((rssi + 100) / 60) * 100)));
}

export function isFreshBlePacket(packet, nowSeconds = Math.floor(Date.now() / 1000)) {
  const age = nowSeconds - packet.timestamp;
  return age >= 0 && age <= BLE_PACKET_MAX_AGE_SECONDS;
}

export function selectStrongestFreshPacket(
  packets,
  currentSelection = null,
  nowSeconds = Math.floor(Date.now() / 1000),
  nowMillis = nowSeconds * 1000
) {
  const fresh = [...packets].filter((packet) => isFreshBlePacket(packet, nowSeconds));
  if (!fresh.length) return { packet: null, selection: null };

  const selected = currentSelection
    ? fresh.find((packet) => packet.sessionId === currentSelection.sessionId)
    : null;
  if (selected && nowMillis - currentSelection.selectedAtMillis < BLE_SELECTION_STABILITY_MS) {
    return { packet: selected, selection: currentSelection };
  }

  const strongest = fresh.reduce((best, packet) => packet.rssi > best.rssi ? packet : best);
  return {
    packet: strongest,
    selection: { sessionId: strongest.sessionId, selectedAtMillis: nowMillis },
  };
}
