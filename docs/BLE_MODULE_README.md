# BLE Garment Linking Module

A comprehensive React Native module for scanning BLE devices and linking them to garments in your smart closet app.

## Features

- 🔍 **BLE Device Scanning**: Scan for nearby Bluetooth Low Energy devices
- 📱 **Device Selection**: Interactive modal for selecting devices
- 🔗 **Garment Linking**: Link devices to specific garments
- 💾 **Persistent Storage**: Store device-garment relationships in AsyncStorage
- 🧹 **Proper Cleanup**: Automatic cleanup when components unmount
- ⚡ **Real-time Updates**: Live device discovery with RSSI information
- 🎨 **Modern UI**: Beautiful Material Design interface

## Files Structure

```
├── types/ble.ts                    # TypeScript type definitions
├── hooks/useBLEGarmentLinking.ts   # Main BLE hook
├── components/BLEDeviceModal.tsx   # Device selection modal
├── components/BLEExample.tsx       # Usage example
└── docs/BLE_MODULE_README.md       # This documentation
```

## Installation

The module uses `react-native-ble-plx` which is already included in your project dependencies.

## Usage

### 1. Basic Hook Usage

```typescript
import { useBLEGarmentLinking } from '../hooks/useBLEGarmentLinking';

function MyComponent() {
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
    scanDevices(10000); // Scan for 10 seconds
  };

  const handleLinkDevice = async (garmentId: string, deviceId: string) => {
    const success = await selectDevice(garmentId, deviceId);
    if (success) {
      console.log('Device linked successfully!');
    }
  };

  return (
    // Your UI components
  );
}
```

### 2. Using the Device Selection Modal

```typescript
import BLEDeviceModal from '../components/BLEDeviceModal';

function GarmentCard({ garment }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <Button onPress={() => setShowModal(true)}>
        Link Device
      </Button>
      
      <BLEDeviceModal
        visible={showModal}
        onDismiss={() => setShowModal(false)}
        garmentId={garment.id}
        garmentName={garment.name}
        onDeviceSelected={(deviceId) => {
          console.log('Device selected:', deviceId);
          setShowModal(false);
        }}
      />
    </>
  );
}
```

## API Reference

### useBLEGarmentLinking Hook

#### State Properties

| Property | Type | Description |
|----------|------|-------------|
| `discoveredDevices` | `BLEDevice[]` | Array of discovered BLE devices |
| `isScanning` | `boolean` | Whether currently scanning for devices |
| `error` | `string \| null` | Current error message, if any |

#### Methods

| Method | Parameters | Return Type | Description |
|--------|------------|-------------|-------------|
| `scanDevices` | `duration?: number` | `Promise<void>` | Start scanning for BLE devices |
| `selectDevice` | `garmentId: string, deviceId: string` | `Promise<boolean>` | Link a device to a garment |
| `unlinkDevice` | `garmentId: string` | `Promise<boolean>` | Unlink device from garment |
| `getGarment` | `garmentId: string` | `Promise<Garment \| null>` | Get garment by ID |
| `clearError` | - | `void` | Clear current error |
| `stopScanning` | - | `void` | Stop current scan |

### BLEDevice Type

```typescript
interface BLEDevice {
  id: string;                    // Device unique identifier
  name: string | null;           // Device name (if available)
  rssi: number | null;           // Signal strength
  isConnectable: boolean | null; // Whether device is connectable
  serviceUUIDs: string[] | null; // Available service UUIDs
  manufacturerData: string | null; // Manufacturer data
  serviceData: { [uuid: string]: string } | null; // Service data
  txPowerLevel: number | null;   // Transmission power level
  solicitedServiceUUIDs: string[] | null; // Solicited service UUIDs
  overflowServiceUUIDs: string[] | null;  // Overflow service UUIDs
}
```

### Garment Type

```typescript
interface Garment {
  id: string;                    // Garment unique identifier
  name: string;                  // Garment name
  hangerId: string | null;       // Physical hanger ID (legacy)
  deviceId: string | null;       // Linked BLE device ID
  imageUri: string | null;       // Garment image URI
}
```

## BLEDeviceModal Component

### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `visible` | `boolean` | ✅ | Whether modal is visible |
| `onDismiss` | `() => void` | ✅ | Called when modal is dismissed |
| `garmentId` | `string` | ✅ | ID of garment to link device to |
| `garmentName` | `string` | ✅ | Name of garment (for display) |
| `onDeviceSelected` | `(deviceId: string) => void` | ❌ | Called when device is selected |

### Features

- **Auto-scanning**: Automatically starts scanning when modal opens
- **Real-time updates**: Shows devices as they're discovered
- **Device information**: Displays RSSI, connectability, and service info
- **Pull-to-refresh**: Swipe down to refresh device list
- **Error handling**: Shows errors and allows retry
- **Responsive design**: Adapts to different screen sizes

## Error Handling

The module includes comprehensive error handling:

- **Bluetooth state checking**: Verifies Bluetooth is enabled
- **Permission handling**: Handles missing permissions gracefully
- **Scan errors**: Displays scan errors with retry options
- **Linking errors**: Prevents duplicate device linking
- **Storage errors**: Handles AsyncStorage failures

## Permissions

Make sure your `app.json` includes the required BLE permissions:

```json
{
  "expo": {
    "android": {
      "permissions": [
        "android.permission.BLUETOOTH_SCAN",
        "android.permission.BLUETOOTH_CONNECT",
        "android.permission.ACCESS_FINE_LOCATION"
      ]
    }
  }
}
```

## Best Practices

1. **Always cleanup**: The hook automatically cleans up when unmounted
2. **Handle errors**: Check the `error` state and provide user feedback
3. **Limit scan duration**: Don't scan indefinitely to save battery
4. **Check device state**: Verify Bluetooth is enabled before scanning
5. **Provide feedback**: Show scanning status and device count to users

## Troubleshooting

### Common Issues

1. **No devices found**: Ensure BLE devices are powered on and in range
2. **Scan fails**: Check Bluetooth permissions and state
3. **Linking fails**: Verify garment exists and device isn't already linked
4. **Modal doesn't show**: Check that `visible` prop is true

### Debug Tips

- Check console logs for BLE scan results
- Verify device names and IDs in the discovered devices list
- Test with known BLE devices (phones, smartwatches, etc.)
- Check AsyncStorage for stored garment data

## Example Integration

See `components/BLEExample.tsx` for a complete working example of how to integrate the BLE module into your app.

## License

This module is part of the Smart Closet App project.
