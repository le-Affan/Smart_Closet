// --- DEBUG MARKER ---
console.log('✅ LOADED file: app/notifications.tsx —', new Date().toISOString());

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Alert, Dimensions, FlatList, StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';

type Garment = {
  id: string;
  name: string;
  hangerId: string | null;
  imageUri: string | null;
};

const GARMENTS_STORAGE_KEY = '@SmartCloset:garments_v4';

export default function NotificationsScreen() {
  const [garments, setGarments] = useState<Garment[]>([]);

  useEffect(() => {
    async function loadGarments() {
      try {
        const json = await AsyncStorage.getItem(GARMENTS_STORAGE_KEY);
        setGarments(json ? JSON.parse(json) : []);
      } catch (e) {
        console.error(e);
      }
    }
    loadGarments();
  }, []);

  const handleMarkWashed = (id: string) => {
    Alert.alert('Marked as Washed', 'This garment will reset its washing reminder.');
  };

  const renderItem = ({ item }: { item: Garment }) => (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="titleMedium">{item.name}</Text>
        <Text variant="bodySmall">Last Worn: -- / -- / ----</Text>
        <Text variant="bodySmall">Washing Reminder: -- / -- / ----</Text>
      </Card.Content>
      <Card.Actions>
        <Button onPress={() => handleMarkWashed(item.id)}>Mark as Washed</Button>
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      {garments.length === 0 ? (
        <View style={styles.empty}>
          <Text>No garments yet. Add some to see notifications.</Text>
        </View>
      ) : (
        <FlatList
          data={garments}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  list: { paddingBottom: 100 },
  card: { marginBottom: 12 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
