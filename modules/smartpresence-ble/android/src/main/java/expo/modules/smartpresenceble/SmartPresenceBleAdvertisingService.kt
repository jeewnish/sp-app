package expo.modules.smartpresenceble

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.bluetooth.BluetoothManager
import android.bluetooth.le.AdvertiseCallback
import android.bluetooth.le.AdvertiseData
import android.bluetooth.le.AdvertiseSettings
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.ParcelUuid

class SmartPresenceBleAdvertisingService : Service() {
  private val handler = Handler(Looper.getMainLooper())
  private var sessionId: Int? = null
  private var sessionSecret: String? = null
  private var callback: AdvertiseCallback? = null

  private val rotate = object : Runnable {
    override fun run() {
      advertiseCurrentPacket()
      handler.postDelayed(this, ROTATION_MS)
    }
  }

  override fun onCreate() {
    super.onCreate()
    createNotificationChannel()
    startForeground(NOTIFICATION_ID, notification(null))
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (intent?.action == ACTION_START) {
      val id = intent.getIntExtra(EXTRA_SESSION_ID, -1)
      val secret = SmartPresenceBleRuntime.takeSecret()
      if (id !in 1..BleProtocol.MAX_SESSION_ID || secret.isNullOrBlank()) {
        emitError("ADVERTISING_FAILED", "Invalid or unavailable session advertising credentials.")
        stopSelf()
      } else {
        sessionId = id
        sessionSecret = secret
        getSystemService(NotificationManager::class.java).notify(NOTIFICATION_ID, notification(id))
        handler.removeCallbacks(rotate)
        rotate.run()
      }
    }
    return START_NOT_STICKY
  }

  override fun onDestroy() {
    handler.removeCallbacks(rotate)
    stopAdvertising()
    sessionSecret = null
    SmartPresenceBleRuntime.advertisingStopped()
    SmartPresenceBleEventBus.emit("onAdvertisingStateChanged", mapOf("advertising" to false))
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  private fun advertiseCurrentPacket() {
    val id = sessionId ?: return
    val secret = sessionSecret ?: return
    val advertiser = (getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager)
      .adapter?.bluetoothLeAdvertiser
    if (advertiser == null) {
      emitError("ADVERTISING_UNSUPPORTED", "Bluetooth LE advertising is unavailable.")
      stopSelf()
      return
    }
    stopAdvertising()
    val timestamp = System.currentTimeMillis() / 1000L
    val settings = AdvertiseSettings.Builder()
      .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_LOW_LATENCY)
      .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_HIGH)
      .setConnectable(false).setTimeout(0).build()
    val data = AdvertiseData.Builder().setIncludeDeviceName(false).setIncludeTxPowerLevel(false)
      .addServiceData(SERVICE_PARCEL_UUID, BleProtocol.encode(id, timestamp, secret)).build()
    callback = object : AdvertiseCallback() {
      override fun onStartSuccess(settingsInEffect: AdvertiseSettings?) {
        SmartPresenceBleRuntime.advertisingStarted(id, timestamp)
        SmartPresenceBleEventBus.emit("onAdvertisingStateChanged", SmartPresenceBleRuntime.state())
      }
      override fun onStartFailure(errorCode: Int) {
        val code = if (errorCode == AdvertiseCallback.ADVERTISE_FAILED_DATA_TOO_LARGE) "ADVERTISEMENT_TOO_LARGE" else "ADVERTISING_FAILED"
        emitError(code, if (code == "ADVERTISEMENT_TOO_LARGE") "The BLE advertisement is too large." else "Bluetooth advertising failed.", errorCode)
        stopSelf()
      }
    }
    try {
      advertiser.startAdvertising(settings, data, callback)
    } catch (error: SecurityException) {
      emitError("PERMISSION_DENIED", "Bluetooth advertising permission is required.")
      stopSelf()
    } catch (error: Exception) {
      emitError("ADVERTISING_FAILED", "Bluetooth advertising could not start.")
      stopSelf()
    }
  }

  private fun stopAdvertising() {
    val activeCallback = callback ?: return
    try {
      val manager = getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
      manager.adapter?.bluetoothLeAdvertiser?.stopAdvertising(activeCallback)
    } catch (_: Exception) { }
    callback = null
  }

  private fun emitError(code: String, message: String, nativeCode: Int? = null) {
    val body = mutableMapOf<String, Any>("operation" to "advertise", "code" to code, "message" to message)
    nativeCode?.let { body["nativeCode"] = it }
    SmartPresenceBleEventBus.emit("onBleError", body)
  }

  private fun createNotificationChannel() {
    getSystemService(NotificationManager::class.java).createNotificationChannel(
      NotificationChannel(CHANNEL_ID, "Attendance broadcast", NotificationManager.IMPORTANCE_LOW)
    )
  }

  private fun notification(id: Int?): Notification {
    val openIntent = (packageManager.getLaunchIntentForPackage(packageName) ?: Intent()).apply {
      action = Intent.ACTION_VIEW
      data = Uri.parse("smartpresence://broadcast")
      setPackage(packageName)
      addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    }
    val pendingIntent = PendingIntent.getActivity(this, 4101, openIntent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    return Notification.Builder(this, CHANNEL_ID)
      .setSmallIcon(android.R.drawable.stat_sys_data_bluetooth)
      .setContentTitle("SmartPresence attendance is broadcasting")
      .setContentText(id?.let { "Session #$it continues while the phone is locked. Open the app to stop." } ?: "Preparing attendance broadcast…")
      .setContentIntent(pendingIntent).setOngoing(true).build()
  }

  companion object {
    const val SERVICE_UUID = "7A3B7E10-4C2D-4F5A-9B61-2E7C91D8A401"
    val SERVICE_PARCEL_UUID = ParcelUuid.fromString(SERVICE_UUID)
    private const val ROTATION_MS = 10_000L
    private const val CHANNEL_ID = "smart_presence_ble_attendance"
    private const val NOTIFICATION_ID = 4101
    const val ACTION_START = "expo.modules.smartpresenceble.START"
    const val EXTRA_SESSION_ID = "sessionId"
  }
}
