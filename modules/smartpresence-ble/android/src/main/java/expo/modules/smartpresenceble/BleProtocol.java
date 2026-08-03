package expo.modules.smartpresenceble;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

public final class BleProtocol {
  public static final int VERSION = 1;
  public static final int PACKET_SIZE = 10;
  public static final int MAX_SESSION_ID = 0xFFFFFF;

  private BleProtocol() {}

  public static void selfTest() {
    if (!"0F61".equals(token("secret", 1700000000L))
      || !"0D85".equals(token("ABC123", 1L))
      || !"621C".equals(token("smart-presence-secret", 4294967295L))) {
      throw new IllegalStateException("SmartPresence BLE CRC16 self-test failed");
    }
  }

  public static String token(String sessionSecret, long epochSeconds) {
    int crc = crc16((sessionSecret + epochSeconds).getBytes(StandardCharsets.UTF_8));
    return String.format(Locale.US, "%04X", crc);
  }

  public static byte[] encode(int sessionId, long epochSeconds, String sessionSecret) {
    if (sessionId < 1 || sessionId > MAX_SESSION_ID) {
      throw new IllegalArgumentException("sessionId must be from 1 to 16777215");
    }
    if (epochSeconds < 0 || epochSeconds > 0xFFFFFFFFL) {
      throw new IllegalArgumentException("epochSeconds must fit in an unsigned 32-bit field");
    }
    int token = Integer.parseInt(token(sessionSecret, epochSeconds), 16);
    return new byte[] {
      (byte) VERSION,
      (byte) (sessionId >>> 16), (byte) (sessionId >>> 8), (byte) sessionId,
      (byte) (epochSeconds >>> 24), (byte) (epochSeconds >>> 16),
      (byte) (epochSeconds >>> 8), (byte) epochSeconds,
      (byte) (token >>> 8), (byte) token
    };
  }

  public static DecodedPacket decode(byte[] data, long nowSeconds) {
    if (data == null || data.length != PACKET_SIZE || Byte.toUnsignedInt(data[0]) != VERSION) return null;
    int sessionId = (Byte.toUnsignedInt(data[1]) << 16)
      | (Byte.toUnsignedInt(data[2]) << 8) | Byte.toUnsignedInt(data[3]);
    if (sessionId < 1 || sessionId > MAX_SESSION_ID) return null;
    long timestamp = ((long) Byte.toUnsignedInt(data[4]) << 24)
      | ((long) Byte.toUnsignedInt(data[5]) << 16)
      | ((long) Byte.toUnsignedInt(data[6]) << 8) | Byte.toUnsignedInt(data[7]);
    long age = nowSeconds - timestamp;
    if (age < 0 || age > 15) return null;
    String token = String.format(Locale.US, "%02X%02X", Byte.toUnsignedInt(data[8]), Byte.toUnsignedInt(data[9]));
    return new DecodedPacket(sessionId, timestamp, token);
  }

  public static int crc16(byte[] data) {
    int crc = 0xFFFF;
    for (byte value : data) {
      crc ^= Byte.toUnsignedInt(value) << 8;
      for (int bit = 0; bit < 8; bit++) {
        crc = ((crc & 0x8000) != 0 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xFFFF;
      }
    }
    return crc;
  }

  public record DecodedPacket(int sessionId, long timestamp, String token) {}
}
