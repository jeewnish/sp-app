export function apiErrorMessage(error, fallbacks = {}) {
  const serverMessage = error?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (error?.code === 'DEVELOPMENT_BUILD_REQUIRED') return error.message;
  if (error?.code?.startsWith?.('BLE_') || [
    'ADVERTISING_UNSUPPORTED', 'BLUETOOTH_DISABLED', 'PERMISSION_DENIED',
    'LOCATION_DISABLED', 'ADVERTISEMENT_TOO_LARGE', 'ADVERTISING_FAILED', 'SCANNING_FAILED',
  ].includes(error?.code)) return error.message ?? fallbacks.bluetooth ?? 'Bluetooth operation failed.';
  if (error?.response?.status === 401 || error?.response?.status === 403) {
    return fallbacks.authentication ?? 'Your session is not authorized for this action.';
  }
  if (!error?.response) {
    const isNetworkFailure = Boolean(error?.request) || ['ECONNABORTED', 'ERR_NETWORK', 'ETIMEDOUT'].includes(error?.code);
    if (isNetworkFailure) return fallbacks.network ?? 'Network unavailable. Check your connection and try again.';
    return error?.message ?? fallbacks.server ?? 'The operation failed.';
  }
  return fallbacks.server ?? error?.message ?? 'The server could not complete the request.';
}
