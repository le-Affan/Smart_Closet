export interface BLEDevice {
  id: string;
  name: string | null;
  rssi: number | null;
  isConnectable: boolean | null;
  serviceUUIDs: string[] | null;
  manufacturerData: string | null;
  serviceData: { [uuid: string]: string } | null;
  txPowerLevel: number | null;
  solicitedServiceUUIDs: string[] | null;
  overflowServiceUUIDs: string[] | null;
}

export interface Garment {
  id: string;
  name: string;
  hangerId: string | null;
  deviceId: string | null;
  imageUri: string | null;
}

export interface BLEGarmentLinkingState {
  discoveredDevices: BLEDevice[];
  isScanning: boolean;
  error: string | null;
}
