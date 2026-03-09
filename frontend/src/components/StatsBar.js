import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const StatsBar = ({ stats, isLoading }) => {

  const formatMontant = (montant) => {
    if (montant === null || montant === undefined) return '0';
    return montant.toLocaleString('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color="#e94560" />
        <Text style={styles.loadingText}>Chargement des statistiques...</Text>
      </View>
    );
  }

  if (!stats) {
    return (
      <View style={styles.container}>
        <Text style={styles.noDataText}>Aucune statistique disponible</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Statistiques des montants</Text>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, styles.minCard]}>
          <Ionicons name="trending-down" size={24} color="#4ade80" />
          <Text style={styles.statLabel}>Minimum</Text>
          <Text style={[styles.statValue, styles.minValue]}>
            {formatMontant(stats.montant_min)}
          </Text>
          <Text style={styles.currency}>MGA</Text>
        </View>

        <View style={[styles.statCard, styles.maxCard]}>
          <Ionicons name="trending-up" size={24} color="#f59e0b" />
          <Text style={styles.statLabel}>Maximum</Text>
          <Text style={[styles.statValue, styles.maxValue]}>
            {formatMontant(stats.montant_max)}
          </Text>
          <Text style={styles.currency}>MGA</Text>
        </View>
      </View>

      <View style={styles.totalCard}>
        <Ionicons name="calculator" size={28} color="#e94560" />
        <Text style={styles.totalLabel}>Montant Total</Text>
        <Text style={styles.totalValue}>
          {formatMontant(stats.montant_total)} MGA
        </Text>
        <Text style={styles.productCount}>
          {stats.nombre_produits} produit(s)
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#16213e',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
    textAlign: 'center',
  },
  loadingText: {
    color: '#a0a0b0',
    textAlign: 'center',
    marginTop: 10,
  },
  noDataText: {
    color: '#a0a0b0',
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#0f3460',
    borderRadius: 12,
    padding: 15,
    marginHorizontal: 5,
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  minCard: {
    borderLeftColor: '#4ade80',
  },
  maxCard: {
    borderLeftColor: '#f59e0b',
  },
  statLabel: {
    color: '#a0a0b0',
    fontSize: 12,
    marginTop: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
  },
  minValue: {
    color: '#4ade80',
  },
  maxValue: {
    color: '#f59e0b',
  },
  currency: {
    color: '#666',
    fontSize: 10,
    marginTop: 2,
  },
  totalCard: {
    backgroundColor: '#0f3460',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e94560',
  },
  totalLabel: {
    color: '#a0a0b0',
    fontSize: 14,
    marginTop: 8,
  },
  totalValue: {
    color: '#e94560',
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 5,
  },
  productCount: {
    color: '#666',
    fontSize: 12,
    marginTop: 5,
  },
});

export default StatsBar;