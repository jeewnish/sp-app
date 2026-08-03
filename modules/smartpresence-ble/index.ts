import SmartPresenceBle from './src/SmartPresenceBleModule';

export default SmartPresenceBle;
export const getCapabilities = () => SmartPresenceBle.getCapabilities();
export const requestPermissions = (role: 'lecturer' | 'student') => SmartPresenceBle.requestPermissions(role);
export const startAdvertising = (options: { sessionId: number; sessionSecret: string }) =>
  SmartPresenceBle.startAdvertising(options);
export const stopAdvertising = () => SmartPresenceBle.stopAdvertising();
export const getAdvertisingState = () => SmartPresenceBle.getAdvertisingState();
export const startScanning = () => SmartPresenceBle.startScanning();
export const stopScanning = () => SmartPresenceBle.stopScanning();
export * from './src/SmartPresenceBle.types';
