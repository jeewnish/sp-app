import { NativeModule, requireOptionalNativeModule } from 'expo';

import {
  AdvertisingOptions,
  AdvertisingState,
  BleCapabilities,
  BleRole,
  SmartPresenceBleModuleEvents,
} from './SmartPresenceBle.types';

declare class SmartPresenceBleModule extends NativeModule<SmartPresenceBleModuleEvents> {
  SERVICE_UUID: string;
  getCapabilities(): Promise<BleCapabilities>;
  getAdvertisingState(): Promise<AdvertisingState>;
  requestPermissions(role: BleRole): Promise<unknown>;
  startAdvertising(options: AdvertisingOptions): Promise<void>;
  stopAdvertising(): Promise<void>;
  startScanning(): Promise<void>;
  stopScanning(): Promise<void>;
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
  getCapabilities: async () => developmentBuildRequired(),
  getAdvertisingState: async () => developmentBuildRequired(),
  requestPermissions: async () => developmentBuildRequired(),
  startAdvertising: async () => developmentBuildRequired(),
  stopAdvertising: async () => developmentBuildRequired(),
  startScanning: async () => developmentBuildRequired(),
  stopScanning: async () => developmentBuildRequired(),
} as unknown as SmartPresenceBleModule;

export default nativeModule ?? unavailableModule;
