import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import API from '../../api/axios';
import AdminProduitList from '../../components/AdminProduitList';
import StatsBar from '../../components/StatsBar';
import Charts from '../../components/Charts';

const ProduitsTab = () => {
  const [produits, setProduits] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCharts, setShowCharts] = useState(false);

  const fetchProduits = async () => {
    try {
      const response = await API.get('/produits');
      setProduits(response.data.produits);
    } catch (error) {
      console.log('Erreur chargement produits :', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await API.get('/produits/stats');
      setStats(response.data.stats);
    } catch (error) {
      console.log('Erreur chargement stats :', error);
    }
  };

  const loadData = async () => {
    setIsLoading(true);
    await Promise.all([fetchProduits(), fetchStats()]);
    setIsLoading(false);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchProduits(), fetchStats()]);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#ffd700"
            colors={['#ffd700']}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Supervision des Produits</Text>
          <Text style={styles.subtitle}>Mode lecture seule</Text>
        </View>

        <AdminProduitList produits={produits} isLoading={isLoading} />

        <StatsBar stats={stats} isLoading={isLoading} />

        <TouchableOpacity
          style={styles.chartsButton}
          onPress={() => setShowCharts(true)}
        >
          <Text style={styles.chartsButtonText}>Voir les graphiques</Text>
        </TouchableOpacity>
      </ScrollView>

      <Charts
        stats={stats}
        visible={showCharts}
        onClose={() => setShowCharts(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  scrollView: {
    flex: 1,
    padding: 15,
  },
  header: {
    marginBottom: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffd700',
  },
  subtitle: {
    fontSize: 12,
    color: '#a0a0b0',
    marginTop: 2,
  },
  chartsButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
    marginBottom: 30,
  },
  chartsButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProduitsTab;