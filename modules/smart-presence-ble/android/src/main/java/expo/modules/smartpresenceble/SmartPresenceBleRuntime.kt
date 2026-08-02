package expo.modules.smartpresenceble

internal object SmartPresenceBleRuntime {
  @Volatile private var pendingSecret: String? = null
  @Volatile var advertisingSessionId: Int? = null
    private set
  @Volatile var advertisingTimestamp: Long? = null
    private set

  fun stageSecret(secret: String) { pendingSecret = secret }
  fun takeSecret(): String? = pendingSecret.also { pendingSecret = null }
  fun advertisingStarted(sessionId: Int, timestamp: Long) {
    advertisingSessionId = sessionId
    advertisingTimestamp = timestamp
  }
  fun advertisingStopped() {
    pendingSecret = null
    advertisingSessionId = null
    advertisingTimestamp = null
  }
  fun state(): Map<String, Any> = advertisingSessionId?.let { id ->
    mapOf("advertising" to true, "sessionId" to id, "timestamp" to (advertisingTimestamp ?: 0L))
  } ?: mapOf("advertising" to false)
}
