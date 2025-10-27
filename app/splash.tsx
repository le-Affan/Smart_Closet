import LottieView from 'lottie-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

export default function AnimatedSplashScreen() {
  return (
    <View style={styles.container}>
      <LottieView
        source={require('../assets/images/lottie/loading.json')} // We will add this file next
        autoPlay
        loop
        style={styles.lottie}
      />
      <Text variant="titleLarge" style={styles.text}>Loading Your Closet...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#6200ee', // Matches the purple theme
  },
  lottie: {
    width: 200,
    height: 200,
  },
  text: {
    marginTop: 20,
    color: '#fff',
  },
});