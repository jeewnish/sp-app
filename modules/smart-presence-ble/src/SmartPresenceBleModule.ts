import { NativeModule, requireOptionalNativeModule } from 'expo';

import { BleCapabilities, SmartPresenceBleModuleEvents } from './SmartPresenceBle.types';

declare class SmartPresenceBleModule extends NativeModule<SmartPresenceBleModuleEvents> {
  SERVICE_UUID: string;
  getCapabilitiesAsync(): Promise<BleCapabilities>;
  getAdvertisingStateAsync(): Promise<AdvertisingState>;
  requestPermissionsAsync(): Promise<unknown>;
  startAdvertisingAsync(sessionId: number, sessionSecret: string): Promise<void>;
  stopAdvertisingAsync(): Promise<void>;
  startScanningAsync(): Promise<void>;
  stopScanningAsync(): Promise<void>;
}

function developmentBuildRequired(): never {
  const error = new Error('Bluetooth attendance requires the SmartPresence Android development build; it is unavailable in Expo Go.');
  Object.assign(error, { code: 'DEVELOPMENT_BUILD_REQUIRED' });
  throw error;
}

const nativeModule = requireOptionalNativeModule<SmartPresenceBleModule>('SmartPresenceBle');
const unavailableModule = {
  SERVICE_UUID: '7A3B7E10-4C2D-4F5A-9B61-2E7C91D8A401',
  addListener: () => ({ remove() {} }),
  getCapabilitiesAsync: async () => developmentBuildRequired(),
  getAdvertisingStateAsync: async () => developmentBuildRequired(),
  requestPermissionsAsync: async () => developmentBuildRequired(),
  startAdvertisingAsync: async () => developmentBuildRequired(),
  stopAdvertisingAsync: async () => developmentBuildRequired(),
  startScanningAsync: async () => developmentBuildRequired(),
  stopScanningAsync: async () => developmentBuildRequired(),
} as unknown as SmartPresenceBleModule;

export default nativeModule ?? unavailableModule;
