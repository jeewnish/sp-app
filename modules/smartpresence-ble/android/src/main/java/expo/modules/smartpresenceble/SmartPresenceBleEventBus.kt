package expo.modules.smartpresenceble

internal object SmartPresenceBleEventBus {
  @Volatile var listener: ((String, Map<String, Any>) -> Unit)? = null

  fun emit(name: String, body: Map<String, Any>) {
    listener?.invoke(name, body)
  }
}
