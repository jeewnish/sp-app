export type SmartPresenceBleModuleEvents = {
  onAdvertisement: (packet: BlePacket) => void;
  onBleError: (error: BleError) => void;
  onAdvertisingStateChanged: (state: AdvertisingState) => void;
};

export type BleCapabilities = {
  supported: boolean;
  bluetoothEnabled: boolean;
  advertiserSupported: boolean;
  scannerSupported: boolean;
  permissionsGranted: boolean;
  advertisingPermissionsGranted: boolean;
  notificationPermissionGranted: boolean;
  locationServicesEnabled: boolean;
};

export type BleRole = 'lecturer' | 'student';

export type AdvertisingOptions = {
  sessionId: number;
  sessionSecret: string;
};

export type BlePacket = {
  version: number;
  sessionId: number;
  timestamp: number;
  token: string;
  rssi: number;
  receivedAt: number;
};

export type BleError = {
  operation: 'advertise' | 'scan';
  code:
    | 'BLE_UNSUPPORTED'
    | 'ADVERTISING_UNSUPPORTED'
    | 'BLUETOOTH_DISABLED'
    | 'PERMISSION_DENIED'
    | 'LOCATION_DISABLED'
    | 'ADVERTISEMENT_TOO_LARGE'
    | 'ADVERTISING_FAILED'
    | 'SCANNING_FAILED'
    | 'INVALID_ROLE'
    | 'INVALID_SESSION_ID'
    | 'INVALID_SESSION_SECRET';
  nativeCode?: number;
  message: string;
};

export type AdvertisingState = {
  advertising: boolean;
  sessionId?: number;
  timestamp?: number;
};
