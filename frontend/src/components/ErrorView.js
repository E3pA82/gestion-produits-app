import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ErrorView = ({ message, onRetry }) => {
  return (
    <View style={styles.container}>
      <Ionicons name="cloud-offline-outline" size={60} color="#ef4444" />
      <Text style={styles.title}>Erreur de connexion</Text>
      <Text style={styles.message}>{message || 'Impossible de charger les donnees.'}</Text>
      {onRetry && (
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Ionicons name="refresh" size={20} color="#fff" />
          <Text style={styles.retryText}>Reessayer</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#1a1a2e',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ef4444',
    marginTop: 15,
    marginBottom: 10,
  },
  message: {
    fontSize: 14,
    color: '#a0a0b0',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
    gap: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
});

export default ErrorView;