import { Slot, useRouter } from 'expo-router';
import React from 'react';
// Import View, StyleSheet
import { DrawerLayoutAndroid, StyleSheet, View } from 'react-native';
import { Appbar, Avatar, Divider, Drawer, Text } from 'react-native-paper'; // Added Appbar back
import { SafeAreaView } from 'react-native-safe-area-context';

type DrawerRef = React.RefObject<DrawerLayoutAndroid | null>; 

export const DrawerContext = React.createContext<{ drawerRef: DrawerRef | null; openDrawer: () => void }>({
  drawerRef: null,
  openDrawer: () => {},
});

export default function TabsLayout() {
  const drawerRef = React.useRef<DrawerLayoutAndroid>(null); 
  const router = useRouter();
  const userName = 'Mehzin';

  const openDrawer = () => drawerRef.current?.openDrawer();

  const navigateAndClose = (path: string) => {
    router.push(path);
    drawerRef.current?.closeDrawer();
  };

  const renderDrawer = () => (
    <SafeAreaView style={styles.drawerContainer} edges={['right', 'bottom', 'left']}>
      <View style={styles.profileSection}>
        <Avatar.Text size={80} label={userName.charAt(0).toUpperCase()} style={styles.avatar} />
        <Text variant="headlineSmall" style={styles.userName}>{userName}</Text>
        <Text variant="bodyMedium" style={styles.userEmail}>{userName.toLowerCase()}@smartcloset.com</Text>
      </View>
      <Divider style={styles.divider} />
      <Drawer.Section style={styles.menuSection}>
        <Drawer.Item icon="account" label="Profile" onPress={() => navigateAndClose('/profile')} />
        <Drawer.Item icon="cog" label="Settings" onPress={() => navigateAndClose('/settings')} />
        <Drawer.Item icon="bell" label="Notifications" onPress={() => navigateAndClose('/notifications')} />
        <Drawer.Item icon="logout" label="Logout" onPress={() => { /* Logout logic */ drawerRef.current?.closeDrawer(); }} />
      </Drawer.Section>
    </SafeAreaView>
  );

  return (
    <DrawerContext.Provider value={{ drawerRef, openDrawer }}> 
      <DrawerLayoutAndroid
        ref={drawerRef}
        drawerWidth={250}
        drawerPosition="right"
        renderNavigationView={renderDrawer}
        style={styles.drawer}
      >
        {/* SafeAreaView wraps Appbar + Slot */}
        <SafeAreaView style={styles.safeArea}> 
          {/* Appbar moved back here */}
          <Appbar.Header style={styles.appbar} statusBarHeight={0}> 
            <Appbar.Content title={`${userName}'s Closet`} titleStyle={{ fontWeight: 'bold' }} />
            <Appbar.Action icon="account-circle" onPress={openDrawer} />
          </Appbar.Header>
          {/* Slot renders the active screen (index.tsx) */}
          <Slot /> 
        </SafeAreaView>
      </DrawerLayoutAndroid>
    </DrawerContext.Provider>
  );
}

const styles = StyleSheet.create({
  drawer: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: '#f5f5f5' }, // SafeAreaView takes full screen
  appbar: { // Style for Appbar
    elevation: 2, 
    backgroundColor: '#f5f5f5', 
    height: 50, // Keep it thin
  },
  drawerContainer: { flex: 1, backgroundColor: '#ffffff' },
  profileSection: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 16, backgroundColor: '#f8f9fa' },
  avatar: { backgroundColor: '#6200ee', marginBottom: 16 },
  userName: { fontWeight: 'bold', marginBottom: 4, color: '#333' },
  userEmail: { color: '#666', opacity: 0.8 },
  divider: { marginVertical: 8 },
  menuSection: { paddingTop: 8 },
});