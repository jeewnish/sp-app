package expo.modules.smartpresenceble

import expo.modules.kotlin.exception.CodedException

internal class SmartPresenceBleException(code: String, message: String, cause: Throwable? = null) :
  CodedException(code, message, cause)
