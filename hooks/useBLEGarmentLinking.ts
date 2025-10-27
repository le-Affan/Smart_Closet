import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { BleManager, State } from 'react-native-ble-plx';
import { BLEDevice, BLEGarmentLinkingState, Garment } from '../types/ble';

const GARMENTS_STORAGE_KEY = '@SmartCloset:garments_v4';

export function useBLEGarmentLinking() {
  const [state, setState] = useState<BLEGarmentLinkingState>({
    discoveredDevices: [],
    isScanning: false,
    error: null,
  });

  const bleManagerRef = useRef<BleManager | null>(null);
  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  // Initialize BLE Manager
  useEffect(() => {
    if (!bleManagerRef.current) {
      bleManagerRef.current = new BleManager();
    }

    return () => {
      isMountedRef.current = false;
      cleanup();
    };
  }, []);

  // Cleanup function
  const cleanup = () => {
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }
    
    if (bleManagerRef.current) {
      bleManagerRef.current.stopDeviceScan();
    }
  };

  // Check BLE state and permissions
  const checkBLEState = async (): Promise<boolean> => {
    if (!bleManagerRef.current) return false;

    try {
      const state = await bleManagerRef.current.state();
      if (state !== State.PoweredOn) {
        setState(prev => ({
          ...prev,
          error: `Bluetooth is not available. Current state: ${state}`,
        }));
        return false;
      }
      return true;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: `Failed to check Bluetooth state: ${error}`,
      }));
      return false;
    }
  };

  // Scan for BLE devices
  const scanDevices = async (duration: number = 10000): Promise<void> => {
    if (!bleManagerRef.current) {
      setState(prev => ({ ...prev, error: 'BLE Manager not initialized' }));
      return;
    }

    const isBLEAvailable = await checkBLEState();
    if (!isBLEAvailable) return;

    // Clear previous scan
    cleanup();

    setState(prev => ({
      ...prev,
      isScanning: true,
      error: null,
      discoveredDevices: [],
    }));

    try {
      bleManagerRef.current.startDeviceScan(
        null, // No service UUIDs filter
        { allowDuplicates: false }, // Don't allow duplicate devices
        (error, device) => {
          if (!isMountedRef.current) return;

          if (error) {
            console.error('BLE Scan Error:', error);
            setState(prev => ({
              ...prev,
              isScanning: false,
              error: `Scan error: ${error.message}`,
            }));
            return;
          }

          if (device) {
            const bleDevice: BLEDevice = {
              id: device.id,
              name: device.name,
              rssi: device.rssi,
              isConnectable: device.isConnectable,
              serviceUUIDs: device.serviceUUIDs,
              manufacturerData: device.manufacturerData ? 
                Array.from(device.manufacturerData).map(byte => byte.toString(16).padStart(2, '0')).join('') : null,
              serviceData: device.serviceData,
              txPowerLevel: device.txPowerLevel,
              solicitedServiceUUIDs: device.solicitedServiceUUIDs,
              overflowServiceUUIDs: device.overflowServiceUUIDs,
            };

            setState(prev => {
              // Check if device already exists
              const exists = prev.discoveredDevices.some(d => d.id === device.id);
              if (exists) {
                // Update existing device with latest info
                return {
                  ...prev,
                  discoveredDevices: prev.discoveredDevices.map(d => 
                    d.id === device.id ? bleDevice : d
                  ),
                };
              } else {
                // Add new device
                return {
                  ...prev,
                  discoveredDevices: [...prev.discoveredDevices, bleDevice],
                };
              }
            });
          }
        }
      );

      // Stop scanning after specified duration
      scanTimeoutRef.current = setTimeout(() => {
        if (bleManagerRef.current) {
          bleManagerRef.current.stopDeviceScan();
        }
        setState(prev => ({ ...prev, isScanning: false }));
      }, duration);

    } catch (error) {
      setState(prev => ({
        ...prev,
        isScanning: false,
        error: `Failed to start scan: ${error}`,
      }));
    }
  };

  // Select a device and link it to a garment
  const selectDevice = async (garmentId: string, deviceId: string): Promise<boolean> => {
    try {
      // Load current garments
      const garmentsJson = await AsyncStorage.getItem(GARMENTS_STORAGE_KEY);
      if (!garmentsJson) {
        setState(prev => ({ ...prev, error: 'No garments found' }));
        return false;
      }

      const garments: Garment[] = JSON.parse(garmentsJson);
      const garmentIndex = garments.findIndex(g => g.id === garmentId);
      
      if (garmentIndex === -1) {
        setState(prev => ({ ...prev, error: 'Garment not found' }));
        return false;
      }

      // Check if device is already linked to another garment
      const existingGarment = garments.find(g => g.deviceId === deviceId && g.id !== garmentId);
      if (existingGarment) {
        setState(prev => ({ 
          ...prev, 
          error: `Device is already linked to "${existingGarment.name}"` 
        }));
        return false;
      }

      // Update garment with device ID
      garments[garmentIndex] = {
        ...garments[garmentIndex],
        deviceId: deviceId,
      };

      // Save updated garments
      await AsyncStorage.setItem(GARMENTS_STORAGE_KEY, JSON.stringify(garments));

      setState(prev => ({ ...prev, error: null }));
      return true;

    } catch (error) {
      setState(prev => ({
        ...prev,
        error: `Failed to link device: ${error}`,
      }));
      return false;
    }
  };

  // Unlink device from garment
  const unlinkDevice = async (garmentId: string): Promise<boolean> => {
    try {
      const garmentsJson = await AsyncStorage.getItem(GARMENTS_STORAGE_KEY);
      if (!garmentsJson) return false;

      const garments: Garment[] = JSON.parse(garmentsJson);
      const garmentIndex = garments.findIndex(g => g.id === garmentId);
      
      if (garmentIndex === -1) return false;

      garments[garmentIndex] = {
        ...garments[garmentIndex],
        deviceId: null,
      };

      await AsyncStorage.setItem(GARMENTS_STORAGE_KEY, JSON.stringify(garments));
      return true;

    } catch (error) {
      setState(prev => ({
        ...prev,
        error: `Failed to unlink device: ${error}`,
      }));
      return false;
    }
  };

  // Get garment by ID
  const getGarment = async (garmentId: string): Promise<Garment | null> => {
    try {
      const garmentsJson = await AsyncStorage.getItem(GARMENTS_STORAGE_KEY);
      if (!garmentsJson) return null;

      const garments: Garment[] = JSON.parse(garmentsJson);
      return garments.find(g => g.id === garmentId) || null;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: `Failed to get garment: ${error}`,
      }));
      return null;
    }
  };

  // Clear error
  const clearError = () => {
    setState(prev => ({ ...prev, error: null }));
  };

  // Stop scanning
  const stopScanning = () => {
    cleanup();
    setState(prev => ({ ...prev, isScanning: false }));
  };

  return {
    // State
    discoveredDevices: state.discoveredDevices,
    isScanning: state.isScanning,
    error: state.error,
    
    // Actions
    scanDevices,
    selectDevice,
    unlinkDevice,
    getGarment,
    clearError,
    stopScanning,
  };
}
