import SmartPresenceBle from '../../modules/smartpresence-ble';

const ADVERTISING_START_TIMEOUT_MS = 5000;

export async function ensureBleReady({ advertising = false } = {}) {
  const role = advertising ? 'lecturer' : 'student';
  let capabilities = await SmartPresenceBle.getCapabilities();
  if (!capabilities.supported) throw bleError('BLE_UNSUPPORTED', 'Bluetooth LE is not supported on this device.');
  if (!capabilities.scannerSupported) throw bleError('SCANNING_FAILED', 'BLE scanning is unavailable on this device.');
  if (advertising && !capabilities.advertiserSupported) {
    throw bleError('ADVERTISING_UNSUPPORTED', 'This device cannot advertise Bluetooth LE attendance sessions.');
  }
  const hasRolePermissions = () => advertising
    ? capabilities.advertisingPermissionsGranted
    : capabilities.permissionsGranted;
  if (!hasRolePermissions()) {
    await SmartPresenceBle.requestPermissions(role);
    capabilities = await SmartPresenceBle.getCapabilities();
  }
  if (!hasRolePermissions()) throw bleError('PERMISSION_DENIED', 'Bluetooth, Nearby Devices, location, and notification permissions are required.');
  if (advertising && !capabilities.notificationPermissionGranted) {
    throw bleError('PERMISSION_DENIED', 'Allow notifications so broadcasting can continue in the background.');
  }
  if (!capabilities.bluetoothEnabled) throw bleError('BLUETOOTH_DISABLED', 'Turn on Bluetooth before continuing.');
  if (!advertising && !capabilities.locationServicesEnabled) throw bleError('LOCATION_DISABLED', 'Turn on Location Services before scanning.');
  return capabilities;
}

export async function startLecturerAdvertising(session) {
  if (!session?.id || !session?.sessionSecret) {
    throw bleError('ADVERTISING_FAILED', 'The owned active session is missing its BLE credentials.');
  }

  const existingState = await SmartPresenceBle.getAdvertisingState();
  if (existingState.advertising && existingState.sessionId === session.id) return existingState;

  await new Promise((resolve, reject) => {
    let settled = false;
    let timeoutId;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeoutId);
      stateSubscription.remove();
      errorSubscription.remove();
      callback(value);
    };
    const stateSubscription = SmartPresenceBle.addListener('onAdvertisingStateChanged', (state) => {
      if (state.advertising && state.sessionId === session.id) finish(resolve);
    });
    const errorSubscription = SmartPresenceBle.addListener('onBleError', (error) => {
      if (error.operation === 'advertise') finish(reject, bleError(error.code, error.message));
    });
    timeoutId = setTimeout(
      () => finish(reject, new Error('BLE advertising did not start in time.')),
      ADVERTISING_START_TIMEOUT_MS
    );
    SmartPresenceBle.startAdvertising({ sessionId: session.id, sessionSecret: session.sessionSecret })
      .catch((error) => finish(reject, error));
  });
}

export const stopLecturerAdvertising = () => SmartPresenceBle.stopAdvertising();
export const getAdvertisingState = () => SmartPresenceBle.getAdvertisingState();
export const startStudentScanning = () => SmartPresenceBle.startScanning();
export const stopStudentScanning = () => SmartPresenceBle.stopScanning();

export function addAdvertisementListener(listener) {
  return SmartPresenceBle.addListener('onAdvertisement', listener);
}

export const addBlePacketListener = addAdvertisementListener;

export function addBleErrorListener(listener) {
  return SmartPresenceBle.addListener('onBleError', listener);
}

export function bleError(code, message) {
  return Object.assign(new Error(message), { code });
}
