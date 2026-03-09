import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import API from '../../api/axios';
import AdminProduitList from '../../components/AdminProduitList';
import StatsBar from '../../components/StatsBar';
import Charts from '../../components/Charts';
import ErrorView from '../../components/ErrorView';

const ProduitsTab = () => {
  const [produits, setProduits] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCharts, setShowCharts] = useState(false);
  const [error, setError] = useState(null);

  const fetchProduits = async () => {
    try {
      const response = await API.get('/produits');
      setProduits(response.data.produits);
      return true;
    } catch (err) {
      console.log('Erreur chargement produits :', err);
      return false;
    }
  };

  const fetchStats = async () => {
    try {
      const response = await API.get('/produits/stats');
      setStats(response.data.stats);
      return true;
    } catch (err) {
      console.log('Erreur chargement stats :', err);
      return false;
    }
  };

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    
    const [produitsOk, statsOk] = await Promise.all([fetchProduits(), fetchStats()]);
    
    if (!produitsOk && !statsOk) {
      setError('Impossible de se connecter au serveur.');
    }
    
    setIsLoading(false);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    
    const [produitsOk, statsOk] = await Promise.all([fetchProduits(), fetchStats()]);
    
    if (!produitsOk && !statsOk) {
      setError('Impossible de se connecter au serveur.');
    }
    
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  if (error && !isLoading) {
    return <ErrorView message={error} onRetry={loadData} />;
  }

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
          <View>
            <Text style={styles.title}>Supervision des Produits</Text>
            <Text style={styles.subtitle}>Mode lecture seule</Text>
          </View>
          <TouchableOpacity
            style={styles.chartButton}
            onPress={() => setShowCharts(true)}
          >
            <Ionicons name="bar-chart" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <AdminProduitList produits={produits} isLoading={isLoading} />

        <StatsBar stats={stats} isLoading={isLoading} />

        <TouchableOpacity
          style={styles.chartsButton}
          onPress={() => setShowCharts(true)}
        >
          <Ionicons name="stats-chart" size={22} color="#fff" />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  chartButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 10,
    padding: 10,
  },
  chartsButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    borderRadius: 15,
    padding: 18,
    marginBottom: 30,
    gap: 10,
  },
  chartsButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProduitsTab;