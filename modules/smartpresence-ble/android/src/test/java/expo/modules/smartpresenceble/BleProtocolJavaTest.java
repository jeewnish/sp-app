package expo.modules.smartpresenceble;

import static org.junit.Assert.*;
import org.junit.Test;

public class BleProtocolJavaTest {
  @Test public void crcVectorsAndBoundaryPacketsMatch() {
    BleProtocol.selfTest();
    assertEquals("0F61", BleProtocol.token("secret", 1700000000L));
    assertEquals("0D85", BleProtocol.token("ABC123", 1L));
    assertEquals("621C", BleProtocol.token("smart-presence-secret", 4294967295L));
    for (int id : new int[] { 1, BleProtocol.MAX_SESSION_ID }) {
      byte[] encoded = BleProtocol.encode(id, 1700000000L, "secret");
      assertEquals(10, encoded.length);
      assertEquals(id, BleProtocol.decode(encoded, 1700000005L).sessionId());
    }
  }
}
