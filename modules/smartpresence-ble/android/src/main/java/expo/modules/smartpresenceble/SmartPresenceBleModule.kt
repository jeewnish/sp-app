package expo.modules.smartpresenceble

import android.Manifest
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothManager
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanFilter
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.LocationManager
import android.os.Build
import androidx.core.content.ContextCompat
import expo.modules.interfaces.permissions.Permissions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class AdvertisingOptions : Record {
  @Field var sessionId: Int = 0
  @Field var sessionSecret: String = ""
}

class SmartPresenceBleModule : Module() {
  private var scanCallback: ScanCallback? = null
  private val recentPackets = mutableMapOf<Int, Candidate>()
  private var selectedSessionId: Int? = null
  private var selectedAtMillis = 0L

  override fun definition() = ModuleDefinition {
    Name("SmartPresenceBle")
    Constant("SERVICE_UUID") { SmartPresenceBleAdvertisingService.SERVICE_UUID }
    Events("onAdvertisement", "onBleError", "onAdvertisingStateChanged")

    OnCreate {
      BleProtocol.selfTest()
      SmartPresenceBleEventBus.listener = { name, body -> sendEvent(name, body) }
    }
    OnActivityEntersBackground { stopScanning() }
    OnDestroy { cleanup() }

    AsyncFunction("getCapabilities") { capabilities() }
    AsyncFunction("getAdvertisingState") { SmartPresenceBleRuntime.state() }

    AsyncFunction("requestPermissions") { role: String, promise: Promise ->
      Permissions.askForPermissionsWithPermissionsManager(
        appContext.permissions, promise, *runtimePermissions(role)
      )
    }

    AsyncFunction("startAdvertising") { options: AdvertisingOptions ->
      val sessionId = options.sessionId
      val sessionSecret = options.sessionSecret
      if (sessionId !in 1..BleProtocol.MAX_SESSION_ID) {
        throw SmartPresenceBleException("INVALID_SESSION_ID", "Session ID must be from 1 to 16777215.")
      }
      if (sessionSecret.isBlank()) throw SmartPresenceBleException("INVALID_SESSION_SECRET", "Session secret is required.")
      ensureReady(advertising = true)
      SmartPresenceBleRuntime.stageSecret(sessionSecret)
      val intent = Intent(requireContext(), SmartPresenceBleAdvertisingService::class.java).apply {
        action = SmartPresenceBleAdvertisingService.ACTION_START
        putExtra(SmartPresenceBleAdvertisingService.EXTRA_SESSION_ID, sessionId)
      }
      try {
        ContextCompat.startForegroundService(requireContext(), intent)
      } catch (error: Exception) {
        SmartPresenceBleRuntime.advertisingStopped()
        throw SmartPresenceBleException("ADVERTISING_FAILED", "Could not start background Bluetooth advertising.", error)
      }
    }

    AsyncFunction("stopAdvertising") {
      requireContext().stopService(Intent(requireContext(), SmartPresenceBleAdvertisingService::class.java))
      SmartPresenceBleRuntime.advertisingStopped()
    }

    AsyncFunction("startScanning") { startScanning() }
    AsyncFunction("stopScanning") { stopScanning() }
  }

  private fun requireContext(): Context = appContext.reactContext
    ?: throw SmartPresenceBleException("SCANNING_FAILED", "React context is unavailable.")

  private fun adapter(): BluetoothAdapter? =
    (requireContext().getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager).adapter

  private fun runtimePermissions(role: String): Array<String> {
    if (role != "lecturer" && role != "student") {
      throw SmartPresenceBleException("INVALID_ROLE", "BLE role must be lecturer or student.")
    }
    val permissions = mutableListOf<String>()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      permissions += Manifest.permission.BLUETOOTH_SCAN
      permissions += Manifest.permission.BLUETOOTH_CONNECT
      if (role == "lecturer") permissions += Manifest.permission.BLUETOOTH_ADVERTISE
    }
    permissions += Manifest.permission.ACCESS_FINE_LOCATION
    if (role == "lecturer" && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      permissions += Manifest.permission.POST_NOTIFICATIONS
    }
    return permissions.toTypedArray()
  }

  private fun permissionGranted(permission: String) =
    ContextCompat.checkSelfPermission(requireContext(), permission) == PackageManager.PERMISSION_GRANTED

  private fun permissionsGranted(role: String) = runtimePermissions(role).all(::permissionGranted)

  private fun locationServicesEnabled(): Boolean {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) return true
    val manager = requireContext().getSystemService(Context.LOCATION_SERVICE) as LocationManager
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) manager.isLocationEnabled
    else manager.isProviderEnabled(LocationManager.GPS_PROVIDER) || manager.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
  }

  private fun capabilities(): Map<String, Any> {
    val context = requireContext()
    val supported = context.packageManager.hasSystemFeature(PackageManager.FEATURE_BLUETOOTH_LE)
    val currentAdapter = adapter()
    val notificationGranted = Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU || permissionGranted(Manifest.permission.POST_NOTIFICATIONS)
    return mapOf(
      "supported" to supported,
      "bluetoothEnabled" to (currentAdapter?.isEnabled == true),
      "advertiserSupported" to (currentAdapter?.isMultipleAdvertisementSupported == true),
      "scannerSupported" to (supported && currentAdapter != null),
      "permissionsGranted" to permissionsGranted("student"),
      "advertisingPermissionsGranted" to permissionsGranted("lecturer"),
      "notificationPermissionGranted" to notificationGranted,
      "locationServicesEnabled" to locationServicesEnabled()
    )
  }

  private fun ensureReady(advertising: Boolean) {
    val value = capabilities()
    if (value["supported"] != true) throw SmartPresenceBleException("BLE_UNSUPPORTED", "Bluetooth LE is not supported on this device.")
    val permissionKey = if (advertising) "advertisingPermissionsGranted" else "permissionsGranted"
    if (value[permissionKey] != true) throw SmartPresenceBleException("PERMISSION_DENIED", "Bluetooth, nearby-device, location, and notification permissions are required.")
    if (advertising && value["notificationPermissionGranted"] != true) throw SmartPresenceBleException("PERMISSION_DENIED", "Notification permission is required for background broadcasting.")
    if (value["bluetoothEnabled"] != true) throw SmartPresenceBleException("BLUETOOTH_DISABLED", "Turn on Bluetooth before continuing.")
    if (!advertising && value["locationServicesEnabled"] != true) throw SmartPresenceBleException("LOCATION_DISABLED", "Turn on Location Services before scanning.")
    if (advertising && value["advertiserSupported"] != true) throw SmartPresenceBleException("ADVERTISING_UNSUPPORTED", "This device cannot advertise Bluetooth LE sessions.")
  }

  private fun startScanning() {
    ensureReady(advertising = false)
    if (scanCallback != null) return
    val scanner = adapter()?.bluetoothLeScanner
      ?: throw SmartPresenceBleException("SCANNING_FAILED", "Bluetooth LE scanner is unavailable.")
    val callback = object : ScanCallback() {
      override fun onScanResult(callbackType: Int, result: ScanResult) { handleResult(result) }
      override fun onScanFailed(errorCode: Int) {
        scanCallback = null
        emitError("scan", "SCANNING_FAILED", "BLE scanning failed.", errorCode)
      }
    }
    try {
      scanner.startScan(
        listOf(ScanFilter.Builder().setServiceUuid(SmartPresenceBleAdvertisingService.SERVICE_PARCEL_UUID).build()),
        ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), callback
      )
      scanCallback = callback
    } catch (error: SecurityException) {
      throw SmartPresenceBleException("PERMISSION_DENIED", "Bluetooth scan permission is required.", error)
    } catch (error: Exception) {
      throw SmartPresenceBleException("SCANNING_FAILED", "Bluetooth scanning could not start.", error)
    }
  }

  private fun handleResult(result: ScanResult) {
    val data = result.scanRecord?.getServiceData(SmartPresenceBleAdvertisingService.SERVICE_PARCEL_UUID) ?: return
    val nowSeconds = System.currentTimeMillis() / 1000L
    val parsed = BleProtocol.decode(data, nowSeconds) ?: return
    val nowMillis = System.currentTimeMillis()
    recentPackets[parsed.sessionId()] = Candidate(parsed, result.rssi, nowMillis)
    recentPackets.entries.removeAll { nowMillis - it.value.receivedAtMillis > 15_000L }

    val selected = selectedSessionId?.let(recentPackets::get)
    val strongest = recentPackets.values.maxByOrNull { it.rssi } ?: return
    if (selected == null || nowMillis - selectedAtMillis >= 5_000L) {
      if (selectedSessionId != strongest.packet.sessionId()) selectedAtMillis = nowMillis
      selectedSessionId = strongest.packet.sessionId()
    }
    val emitted = recentPackets[selectedSessionId] ?: strongest
    sendEvent("onAdvertisement", mapOf(
      "version" to BleProtocol.VERSION,
      "sessionId" to emitted.packet.sessionId(),
      "timestamp" to emitted.packet.timestamp(),
      "token" to emitted.packet.token(),
      "rssi" to emitted.rssi,
      "receivedAt" to emitted.receivedAtMillis
    ))
  }

  private fun emitError(operation: String, code: String, message: String, nativeCode: Int? = null) {
    val body = mutableMapOf<String, Any>("operation" to operation, "code" to code, "message" to message)
    nativeCode?.let { body["nativeCode"] = it }
    sendEvent("onBleError", body)
  }

  private fun stopScanning() {
    val callback = scanCallback ?: return
    try { adapter()?.bluetoothLeScanner?.stopScan(callback) } catch (_: Exception) { }
    scanCallback = null
    recentPackets.clear()
    selectedSessionId = null
  }

  private fun cleanup() {
    stopScanning()
    if (SmartPresenceBleEventBus.listener != null) SmartPresenceBleEventBus.listener = null
  }

  private data class Candidate(val packet: BleProtocol.DecodedPacket, val rssi: Int, val receivedAtMillis: Long)
}
