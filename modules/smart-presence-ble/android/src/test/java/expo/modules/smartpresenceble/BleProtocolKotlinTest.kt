package expo.modules.smartpresenceble

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class BleProtocolKotlinTest {
  @Test fun `decoder rejects unsupported malformed and expired packets`() {
    val packet = BleProtocol.encode(1, 1, "ABC123")
    assertEquals("0D85", BleProtocol.decode(packet, 1).token())
    assertNull(BleProtocol.decode(packet.copyOf(9), 1))
    packet[0] = 2
    assertNull(BleProtocol.decode(packet, 1))
    assertNull(BleProtocol.decode(BleProtocol.encode(1, 1, "ABC123"), 17))
  }
}
