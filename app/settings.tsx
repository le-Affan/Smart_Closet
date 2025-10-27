// --- DEBUG MARKER ---
console.log('✅ LOADED file: app/settings.tsx —', new Date().toISOString());

import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Button, Divider, Switch, Text } from 'react-native-paper';

export default function SettingsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const userName = 'Mehzin';

  const toggleNotifications = () => setNotificationsEnabled(!notificationsEnabled);
  const toggleDarkMode = () => setDarkMode(!darkMode);

  const handleLogout = () => {
    Alert.alert('Logout', 'You have been logged out.');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.profileSection}>
        <Avatar.Text 
          size={80} 
          label={userName.charAt(0).toUpperCase()} 
          style={styles.avatar} 
        />
        <Text variant="headlineSmall" style={styles.userName}>{userName}</Text>
        <Text variant="bodyMedium" style={styles.userEmail}>{userName.toLowerCase()}@smartcloset.com</Text>
      </View>

      <Divider style={styles.divider} />

      <View style={styles.option}>
        <Text variant="titleMedium">Notifications</Text>
        <Switch value={notificationsEnabled} onValueChange={toggleNotifications} />
      </View>

      <View style={styles.option}>
        <Text variant="titleMedium">Dark Mode</Text>
        <Switch value={darkMode} onValueChange={toggleDarkMode} />
      </View>

      <Divider style={styles.divider} />

      <Button mode="contained" onPress={handleLogout} style={styles.logoutButton}>
        Logout
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f5f5f5',
    flexGrow: 1,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    backgroundColor: '#6200ee',
    marginBottom: 12,
  },
  userName: {
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#333',
  },
  userEmail: {
    color: '#666',
    opacity: 0.8,
  },
  divider: {
    marginVertical: 16,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  logoutButton: {
    marginTop: 24,
  },
});
