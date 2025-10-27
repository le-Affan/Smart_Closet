import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    FlatList,
    RefreshControl,
    StyleSheet,
    View
} from 'react-native';
import {
    ActivityIndicator,
    Appbar,
    Button,
    Card,
    Chip,
    IconButton,
    Surface,
    Text
} from 'react-native-paper';
import { useBLEGarmentLinking } from '../hooks/useBLEGarmentLinking';
import { BLEDevice } from '../types/ble';

interface BLEDeviceModalProps {
  visible: boolean;
  onDismiss: () => void;
  garmentId: string;
  garmentName: string;
  onDeviceSelected?: (deviceId: string) => void;
}

const { width } = Dimensions.get('window');

export default function BLEDeviceModal({ 
  visible, 
  onDismiss, 
  garmentId, 
  garmentName,
  onDeviceSelected 
}: BLEDeviceModalProps) {
  const {
    discoveredDevices,
    isScanning,
    error,
    scanDevices,
    selectDevice,
    clearError,
    stopScanning,
  } = useBLEGarmentLinking();

  const [refreshing, setRefreshing] = useState(false);

  // Start scanning when modal opens
  useEffect(() => {
    if (visible) {
      clearError();
      scanDevices(15000); // Scan for 15 seconds
    } else {
      stopScanning();
    }
  }, [visible]);

  // Cleanup when modal unmounts
  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    clearError();
    await scanDevices(10000); // Scan for 10 seconds
    setRefreshing(false);
  };

  const handleDeviceSelect = async (device: BLEDevice) => {
    try {
      const success = await selectDevice(garmentId, device.id);
      if (success) {
        Alert.alert(
          'Success',
          `Device "${device.name || device.id}" has been linked to "${garmentName}"`,
          [
            {
              text: 'OK',
              onPress: () => {
                onDeviceSelected?.(device.id);
                onDismiss();
              },
            },
          ]
        );
      } else {
        Alert.alert('Error', error || 'Failed to link device');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to link device');
    }
  };

  const renderDeviceItem = ({ item }: { item: BLEDevice }) => (
    <Card style={styles.deviceCard} onPress={() => handleDeviceSelect(item)}>
      <Card.Content>
        <View style={styles.deviceHeader}>
          <Text variant="titleMedium" style={styles.deviceName}>
            {item.name || 'Unknown Device'}
          </Text>
          <Chip 
            mode="outlined" 
            compact 
            style={styles.rssiChip}
          >
            {item.rssi ? `${item.rssi} dBm` : 'N/A'}
          </Chip>
        </View>
        
        <Text variant="bodySmall" style={styles.deviceId}>
          ID: {item.id}
        </Text>

        <View style={styles.deviceInfo}>
          {item.isConnectable !== null && (
            <Chip 
              mode="outlined" 
              compact 
              icon={item.isConnectable ? 'check' : 'close'}
              style={[
                styles.infoChip,
                { backgroundColor: item.isConnectable ? '#e8f5e8' : '#ffe8e8' }
              ]}
            >
              {item.isConnectable ? 'Connectable' : 'Not Connectable'}
            </Chip>
          )}
          
          {item.serviceUUIDs && item.serviceUUIDs.length > 0 && (
            <Chip mode="outlined" compact style={styles.infoChip}>
              {item.serviceUUIDs.length} Services
            </Chip>
          )}
        </View>

        {item.manufacturerData && (
          <Text variant="bodySmall" style={styles.manufacturerData}>
            Manufacturer: {item.manufacturerData}
          </Text>
        )}
      </Card.Content>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text variant="headlineSmall" style={styles.emptyTitle}>
        No Devices Found
      </Text>
      <Text variant="bodyMedium" style={styles.emptyDescription}>
        {isScanning 
          ? 'Scanning for BLE devices...' 
          : 'Make sure your BLE devices are powered on and in range.'
        }
      </Text>
      <Button 
        mode="contained" 
        onPress={handleRefresh}
        style={styles.refreshButton}
        icon="refresh"
      >
        Scan Again
      </Button>
    </View>
  );

  if (!visible) return null;

  return (
    <View style={styles.modalOverlay}>
      <Surface style={styles.modalContainer}>
        <Appbar.Header>
          <Appbar.Content 
            title={`Link Device to ${garmentName}`}
            subtitle={isScanning ? 'Scanning...' : `${discoveredDevices.length} devices found`}
          />
          <Appbar.Action icon="close" onPress={onDismiss} />
        </Appbar.Header>

        {error && (
          <View style={styles.errorContainer}>
            <Text variant="bodyMedium" style={styles.errorText}>
              {error}
            </Text>
            <IconButton 
              icon="close" 
              size={20} 
              onPress={clearError}
            />
          </View>
        )}

        <View style={styles.scanStatus}>
          {isScanning && (
            <View style={styles.scanningIndicator}>
              <ActivityIndicator size="small" />
              <Text variant="bodySmall" style={styles.scanningText}>
                Scanning for devices...
              </Text>
            </View>
          )}
        </View>

        <FlatList
          data={discoveredDevices}
          keyExtractor={(item) => item.id}
          renderItem={renderDeviceItem}
          contentContainerStyle={styles.deviceList}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#6200ee']}
            />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />

        <View style={styles.modalActions}>
          <Button 
            mode="outlined" 
            onPress={onDismiss}
            style={styles.actionButton}
          >
            Cancel
          </Button>
          <Button 
            mode="contained" 
            onPress={handleRefresh}
            icon="refresh"
            style={styles.actionButton}
            disabled={isScanning}
          >
            {isScanning ? 'Scanning...' : 'Scan Again'}
          </Button>
        </View>
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    height: '80%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffebee',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ffcdd2',
  },
  errorText: {
    flex: 1,
    color: '#c62828',
  },
  scanStatus: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  scanningIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanningText: {
    marginLeft: 8,
    color: '#666',
  },
  deviceList: {
    flexGrow: 1,
    paddingHorizontal: 16,
  },
  deviceCard: {
    marginVertical: 4,
    elevation: 2,
  },
  deviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  deviceName: {
    flex: 1,
    fontWeight: 'bold',
  },
  deviceId: {
    color: '#666',
    fontFamily: 'monospace',
    marginBottom: 8,
  },
  deviceInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 4,
  },
  infoChip: {
    marginRight: 4,
    marginBottom: 4,
  },
  rssiChip: {
    backgroundColor: '#e3f2fd',
  },
  manufacturerData: {
    color: '#666',
    fontFamily: 'monospace',
    fontSize: 12,
  },
  separator: {
    height: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    textAlign: 'center',
    marginBottom: 16,
    color: '#666',
  },
  emptyDescription: {
    textAlign: 'center',
    marginBottom: 24,
    color: '#888',
  },
  refreshButton: {
    marginTop: 16,
  },
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
});
