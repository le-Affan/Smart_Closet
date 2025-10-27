// --- DEBUG MARKER ---
console.log('✅ LOADED file: app/garment/[id].tsx —', new Date().toISOString());

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, FAB, Text } from 'react-native-paper';
import Animated, { FadeInUp } from 'react-native-reanimated';

type Garment = {
  id: string;
  name: string;
  hangerId: string | null;
  imageUri: string | null;
};

const GARMENTS_STORAGE_KEY = '@SmartCloset:garments_v4';

export default function GarmentDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ name?: string; imageUri?: string; id?: string }>();
  const [garment, setGarment] = useState<Garment | null>(null);

  useEffect(() => {
    async function loadGarment() {
      try {
        const json = await AsyncStorage.getItem(GARMENTS_STORAGE_KEY);
        const allGarments: Garment[] = json ? JSON.parse(json) : [];
        const found = allGarments.find((g) => g.id === params.id);
        setGarment(found ?? null);
      } catch (e) {
        console.error(e);
      }
    }
    loadGarment();
  }, [params.id]);

  if (!garment) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading garment details...</Text>
      </View>
    );
  }

  const handleFindGarment = () => {
    Alert.alert('Coming Soon', 'Finder functionality will work when hardware is connected.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Animated.View entering={FadeInUp.duration(400)}>
        <Card style={styles.card}>
          {garment.imageUri ? (
            <Card.Cover source={{ uri: garment.imageUri }} style={styles.image} />
          ) : (
            <View style={styles.placeholderImage} />
          )}
          <Card.Content>
            <Text variant="headlineSmall" style={styles.name}>
              {garment.name}
            </Text>
            <Text variant="bodyMedium" style={styles.label}>
              Hanger: {garment.hangerId ?? 'Not Linked'}
            </Text>
            <Text variant="bodyMedium" style={styles.label}>
              Last Worn: -- / -- / ----
            </Text>
            <Text variant="bodyMedium" style={styles.label}>
              Washing Reminder: -- / -- / ----
            </Text>
          </Card.Content>
          <Card.Actions>
            <Button
              icon="flash"
              mode="contained-tonal"
              onPress={handleFindGarment}
            >
              Find Garment
            </Button>
          </Card.Actions>
        </Card>
      </Animated.View>

      <FAB
        icon="pencil"
        style={styles.fab}
        onPress={() => Alert.alert('Coming Soon', 'Edit garment functionality will be implemented later.')}
      />
    </ScrollView>
  );
}

const { width } = Dimensions.get('window');
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  contentContainer: { padding: 16, paddingBottom: 100 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { marginBottom: 16 },
  image: { height: width - 40, borderRadius: 12 },
  placeholderImage: { height: width - 40, backgroundColor: '#e0e0e0', borderRadius: 12 },
  name: { fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
  label: { marginBottom: 4 },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    elevation: 8,
  },
});
