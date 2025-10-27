// --- DEBUG MARKER ---
console.log('✅ LOADED file: app/(tabs)/index.tsx — FINAL LAYOUT FIX v3 —', new Date().toISOString());

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react'; // Removed useContext
import { Alert, Dimensions, FlatList, PermissionsAndroid, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, Button, Card, FAB, Text } from 'react-native-paper'; // Removed Appbar
import Animated, { FadeInUp } from 'react-native-reanimated';
// Removed SafeAreaView import
import { BleManager, Device } from 'react-native-ble-plx';
// Removed DrawerContext import

type Garment = { id: string; name: string; hangerId: string | null; imageUri: string | null; };
const GARMENTS_STORAGE_KEY = '@SmartCloset:garments_v4';

interface AnimatedCardProps { item: Garment & { index: number }; onSelect: (g: Garment) => void; onFind: (g: Garment) => void; }
const AnimatedCard: React.FC<AnimatedCardProps> = ({ item, onSelect, onFind }) => ( /* ... Same Card Component ... */
 <Animated.View entering={FadeInUp.delay(item.index * 100).duration(400)}>
   <Card style={styles.garmentCard} onPress={() => onSelect(item)}>
     {item.imageUri?(<Card.Cover source={{ uri: item.imageUri }} style={styles.garmentImage} />):(<View style={styles.garmentImagePlaceholder} />)}
     <Card.Content style={styles.cardContent}><Text variant="titleMedium" style={styles.garmentName} numberOfLines={1}>{item.name}</Text>{item.hangerId && <Text style={styles.linkedText}>Linked</Text>}</Card.Content>
     {item.hangerId && (<Card.Actions><Button onPress={() => onFind(item)}>Find</Button></Card.Actions>)}
   </Card>
 </Animated.View>
);

export default function HomeScreen() {
 const router = useRouter();
 // const { openDrawer } = useContext(DrawerContext); // Removed drawer context usage here
 const bleManager = useMemo(() => new BleManager(), []);
 const [garments, setGarments] = useState<Garment[]>([]);
 const [isAppReady, setIsAppReady] = useState(false);
 const params = useLocalSearchParams<{ newGarmentName?: string; newImageUri?: string }>();
 const [discoveredDevices, setDiscoveredDevices] = useState<Device[]>([]);
 const [selectedHanger, setSelectedHanger] = useState<Device | null>(null);

 // Load/Save/Add Garment useEffects remain the same
 useEffect(() => { async function load() { try { const json = await AsyncStorage.getItem(GARMENTS_STORAGE_KEY); setGarments(json ? JSON.parse(json) : []); } catch (e) { console.error(e); } finally { setIsAppReady(true); } } load(); }, []);
 useEffect(() => { if (!isAppReady) return; async function save() { try { await AsyncStorage.setItem(GARMENTS_STORAGE_KEY, JSON.stringify(garments)); } catch (e) { console.error(e); } } save(); }, [garments, isAppReady]);
 useEffect(() => { if (params.newGarmentName && isAppReady) { const newGarment: Garment = { id: Math.random().toString(), name: params.newGarmentName, hangerId: null, imageUri: params.newImageUri ?? null, }; setGarments((current) => { if (current.some((g) => g.name === newGarment.name && g.imageUri === newGarment.imageUri)) { return current; } return [...current, newGarment]; }); } }, [params.newGarmentName, params.newImageUri, isAppReady]);

 // BLE/Linking functions remain the same
 async function handleScanPress() { /* ... */ try { const granted = await PermissionsAndroid.requestMultiple([ PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN, PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT, PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION ]); if (granted['android.permission.BLUETOOTH_SCAN'] === 'granted' && granted['android.permission.BLUETOOTH_CONNECT'] === 'granted' && granted['android.permission.ACCESS_FINE_LOCATION'] === 'granted') { console.log('Scanning...'); setDiscoveredDevices([]); bleManager.startDeviceScan(null, null, (error, device) => { if (error) { console.error('Scan Error:', error); return; } if (device) setDiscoveredDevices(prevState => !prevState.find(d => d.id === device.id) ? [...prevState, device] : prevState); }); setTimeout(() => { bleManager.stopDeviceScan(); console.log('Scan stopped.'); }, 5000); } else { Alert.alert('Permissions Denied', 'All permissions are required.'); } } catch (e) { console.error("Permission error: ", e); } }
 function handleHangerSelect(h: Device) { setSelectedHanger(h); Alert.alert('Hanger Selected', `Tap a garment to link it.`); }
 function handleGarmentSelect(g: Garment) { if(!selectedHanger){ router.push({ pathname: `/garment/${g.id}`, params: { name: g.name, imageUri: g.imageUri } }); return; } setGarments(c=>c.map(i=>i.id===g.id?{...i,hangerId:selectedHanger.id}:i)); Alert.alert('Link Successful!'); setSelectedHanger(null); }
 function handleFindGarment(g: Garment) { if(g.hangerId){Alert.alert(`Finding ${g.name}`,`Simulating: Flashing LED.`)}else{Alert.alert('Not Linked')} }

 if (!isAppReady) { return <ActivityIndicator animating size="large" style={styles.loadingIndicator} />; }

 return (
   // Removed SafeAreaView wrapper from here
   <View style={styles.container}>
     <FlatList
       data={garments.map((g, index) => ({ ...g, index }))}
       keyExtractor={(item) => item.id}
       numColumns={2}
       renderItem={({ item }) => (
         <AnimatedCard item={item} onSelect={handleGarmentSelect} onFind={handleFindGarment} />
       )}
       contentContainerStyle={styles.list} // PaddingBottom handles overlap
       ListHeaderComponent={
         <View style={styles.headerContent}>
           <Button icon="qrcode-scan" mode="contained" onPress={handleScanPress} style={styles.scanButton}>
             Scan for Hangers
           </Button>
           {discoveredDevices.length > 0 && ( /* ... Device List JSX ... */
             <>
               <Text style={styles.subtitle}>Nearby Hangers (Tap to Select):</Text>
               <View style={styles.deviceListContainer}>
                 <FlatList data={discoveredDevices} renderItem={({ item }) => (<TouchableOpacity onPress={() => handleHangerSelect(item)}><Text style={[styles.deviceText, selectedHanger?.id === item.id && styles.selectedDeviceText]}>{item.name || `Hanger ...${item.id.slice(-6)}`}</Text></TouchableOpacity>)} keyExtractor={item => item.id} style={styles.deviceList}/>
               </View>
             </>
           )}
         </View>
       }
       style={{ flex: 1 }} // Make FlatList fill space below Appbar
     />
     <FAB icon="plus" style={styles.fab} onPress={() => router.push('/modal')} />
   </View>
 );
}

// Styles
const { width } = Dimensions.get('window');
const cardWidth = width / 2 - 20;
const styles = StyleSheet.create({
 container: { flex: 1, backgroundColor: '#f5f5f5' }, // Just a regular View
 loadingIndicator: { flex: 1, justifyContent: 'center', alignItems: 'center' },
 headerContent: { paddingHorizontal: 10 },
 scanButton: { marginVertical: 15 },
 list: {
    paddingBottom: 80, // Keep padding for FAB overlap
    paddingHorizontal: 5
 },
 garmentCard: { width: cardWidth, margin: 5, justifyContent: 'space-between' },
 garmentImage: { height: cardWidth - 20, borderTopLeftRadius: 12, borderTopRightRadius: 12 },
 garmentImagePlaceholder: { width: '100%', height: cardWidth - 20, backgroundColor: '#e0e0e0', borderTopLeftRadius: 12, borderTopRightRadius: 12 },
 cardContent: { paddingTop: 10, alignItems: 'center', minHeight: 60 },
 garmentName: { textAlign: 'center' },
 linkedText: { fontSize: 12, color: 'green', fontWeight: 'bold', marginTop: 4 },
 fab: { position: 'absolute', margin: 16, right: 0, bottom: 0 },
 // Device list styles
 subtitle: { fontSize: 16, fontWeight: '600', marginBottom: 5, color: '#555' },
 deviceListContainer: { maxHeight: 100, marginBottom: 15, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#eee'},
 deviceList: { flexGrow: 0 },
 deviceText: { padding: 10, fontSize: 14, borderBottomWidth: 1, borderBottomColor: '#eee' },
 selectedDeviceText: { backgroundColor: '#e8eaf6', color: '#3f51b5', fontWeight: 'bold' },
});