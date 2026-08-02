export type SmartPresenceBleModuleEvents = {
  onAdvertisement: (packet: BlePacket) => void;
  onBleError: (error: BleError) => void;
  onAdvertisingState: (state: AdvertisingState) => void;
};

export type BleCapabilities = {
  supported: boolean;
  bluetoothEnabled: boolean;
  advertiserSupported: boolean;
  scannerSupported: boolean;
  permissionsGranted: boolean;
  notificationPermissionGranted: boolean;
  locationServicesEnabled: boolean;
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
    | 'SCANNING_FAILED';
  nativeCode?: number;
  message: string;
};

export type AdvertisingState = {
  advertising: boolean;
  sessionId?: number;
  timestamp?: number;
};
