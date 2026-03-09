import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';

const LoadingScreen = () => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>P</Text>
        </View>
        <Text style={styles.title}>Gestion des Produits</Text>
        <ActivityIndicator size="large" color="#e94560" style={styles.loader} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#16213e',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#e94560',
  },
  icon: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#e94560',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 30,
  },
  loader: {
    marginBottom: 15,
  },
  loadingText: {
    color: '#a0a0b0',
    fontSize: 14,
  },
});

export default LoadingScreen;