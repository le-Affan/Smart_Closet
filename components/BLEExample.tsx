import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import { useBLEGarmentLinking } from '../hooks/useBLEGarmentLinking';

/**
 * Example component demonstrating how to use the BLE Garment Linking module
 */
export default function BLEExample() {
  const {
    discoveredDevices,
    isScanning,
    error,
    scanDevices,
    selectDevice,
    clearError,
    stopScanning,
  } = useBLEGarmentLinking();

  const handleScan = () => {
    clearError();
    scanDevices(10000); // Scan for 10 seconds
  };

  const handleSelectDevice = async (deviceId: string) => {
    const garmentId = 'example-garment-id';
    const success = await selectDevice(garmentId, deviceId);
    if (success) {
      console.log('Device linked successfully!');
    } else {
      console.log('Failed to link device:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineSmall" style={styles.title}>
            BLE Garment Linking Example
          </Text>
          
          <Text variant="bodyMedium" style={styles.status}>
            Status: {isScanning ? 'Scanning...' : 'Ready'}
          </Text>
          
          <Text variant="bodySmall" style={styles.deviceCount}>
            Devices found: {discoveredDevices.length}
          </Text>

          {error && (
            <Text variant="bodySmall" style={styles.error}>
              Error: {error}
            </Text>
          )}

          <View style={styles.buttonContainer}>
            <Button 
              mode="contained" 
              onPress={handleScan}
              disabled={isScanning}
              style={styles.button}
            >
              {isScanning ? 'Scanning...' : 'Start Scan'}
            </Button>
            
            <Button 
              mode="outlined" 
              onPress={stopScanning}
              disabled={!isScanning}
              style={styles.button}
            >
              Stop Scan
            </Button>
          </View>

          {discoveredDevices.length > 0 && (
            <View style={styles.deviceList}>
              <Text variant="titleMedium" style={styles.deviceListTitle}>
                Discovered Devices:
              </Text>
              {discoveredDevices.map((device) => (
                <Card key={device.id} style={styles.deviceCard}>
                  <Card.Content>
                    <Text variant="titleSmall">
                      {device.name || 'Unknown Device'}
                    </Text>
                    <Text variant="bodySmall" style={styles.deviceId}>
                      ID: {device.id}
                    </Text>
                    <Text variant="bodySmall">
                      RSSI: {device.rssi || 'N/A'} dBm
                    </Text>
                    <Button 
                      mode="outlined" 
                      onPress={() => handleSelectDevice(device.id)}
                      style={styles.linkButton}
                    >
                      Link Device
                    </Button>
                  </Card.Content>
                </Card>
              ))}
            </View>
          )}
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  card: {
    elevation: 4,
  },
  title: {
    marginBottom: 16,
    textAlign: 'center',
  },
  status: {
    marginBottom: 8,
    fontWeight: 'bold',
  },
  deviceCount: {
    marginBottom: 8,
    color: '#666',
  },
  error: {
    color: '#d32f2f',
    marginBottom: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  button: {
    flex: 1,
  },
  deviceList: {
    marginTop: 16,
  },
  deviceListTitle: {
    marginBottom: 12,
    fontWeight: 'bold',
  },
  deviceCard: {
    marginBottom: 8,
    elevation: 2,
  },
  deviceId: {
    fontFamily: 'monospace',
    color: '#666',
    marginVertical: 4,
  },
  linkButton: {
    marginTop: 8,
  },
});
