# SmartPresence BLE protocol

Android development builds register the local native module as `SmartPresenceBle`.
Expo Go does not contain this native code and the JavaScript wrapper returns a clear
`DEVELOPMENT_BUILD_REQUIRED` error instead of crashing during import.

The public API is `getCapabilities()`, `requestPermissions(role)`,
`startAdvertising({ sessionId, sessionSecret })`, `stopAdvertising()`,
`getAdvertisingState()`, `startScanning()`, and `stopScanning()`. It emits
`onAdvertisement` and `onAdvertisingStateChanged` (plus `onBleError` for
actionable native failures).

The service UUID is `7A3B7E10-4C2D-4F5A-9B61-2E7C91D8A401`. Service data is exactly
10 bytes and all numeric values use big-endian byte order:

| Byte | Value |
| --- | --- |
| 0 | Protocol version (`1`) |
| 1–3 | Unsigned 24-bit session ID (`1` through `16,777,215`) |
| 4–7 | Unsigned 32-bit Unix epoch seconds |
| 8–9 | CRC16/CCITT token |

The token input is the UTF-8 encoding of `sessionSecret + epochSeconds`, using
polynomial `0x1021` and initial value `0xFFFF`. It is represented in JavaScript as
four uppercase hexadecimal characters. Shared cross-language vectors live in
`protocol/test-vectors.json`; the same vectors run as a native startup self-test.

Stable native error codes are `BLE_UNSUPPORTED`, `ADVERTISING_UNSUPPORTED`,
`BLUETOOTH_DISABLED`, `PERMISSION_DENIED`, `LOCATION_DISABLED`,
`ADVERTISEMENT_TOO_LARGE`, `ADVERTISING_FAILED`, and `SCANNING_FAILED`.

The lecturer secret is handed directly to the foreground service through an
in-process memory holder. It is never written to preferences, files, logs,
advertisements, notifications, or analytics. The foreground notification uses ID
`4101`; opening it routes to the lecturer Broadcast tab, where the backend session
can be stopped safely before local advertising is cleaned up.
