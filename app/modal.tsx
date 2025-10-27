import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';

export default function AddGarmentScreen() {
  const router = useRouter();
  const [garmentName, setGarmentName] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);

  async function handlePickImage() {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) { Alert.alert("Permission Denied"); return; }
    const pickerResult = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images });
    if (pickerResult.canceled) return;
    const firstImage = pickerResult.assets[0];
    const croppedImage = await ImageManipulator.manipulateAsync(
      firstImage.uri,
      [{ crop: { originX: 0, originY: 0, width: Math.min(firstImage.width, firstImage.height), height: Math.min(firstImage.width, firstImage.height) } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
    );
    setImageUri(croppedImage.uri);
  }

  function handleSavePress() {
    if (garmentName.trim().length === 0) { Alert.alert('Invalid Name'); return; }

    console.log("Saving - Name:", garmentName, "URI:", imageUri);
    // Pass back name AND image URI
    router.push({ 
      pathname: '/', 
      params: { newGarmentName: garmentName, newImageUri: imageUri } 
    });
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Add New Garment' }} />
      <Text variant="headlineMedium" style={styles.title}>Add a New Garment</Text>
      {imageUri && <Image source={{ uri: imageUri }} style={styles.imagePreview} />}
      <Button mode="outlined" onPress={handlePickImage} style={styles.input} icon="image-plus">Add Photo</Button>
      <TextInput label="Garment Name" value={garmentName} onChangeText={setGarmentName} mode="outlined" style={styles.input} />
      <Button mode="contained" onPress={handleSavePress} style={styles.button} icon="content-save">Save Garment</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  title: { marginBottom: 20, textAlign: 'center' },
  imagePreview: { width: 150, height: 150, marginBottom: 20, alignSelf: 'center', borderRadius: 8, borderWidth: 1, borderColor: '#ccc' },
  input: { marginBottom: 20 },
  button: { paddingVertical: 8 },
});