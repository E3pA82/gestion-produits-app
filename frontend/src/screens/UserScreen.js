import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import ProduitForm from '../components/ProduitForm';
import ProduitList from '../components/ProduitList';
import StatsBar from '../components/StatsBar';
import Charts from '../components/Charts';

const UserScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [produits, setProduits] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [produitToEdit, setProduitToEdit] = useState(null);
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
    setStatsLoading(true);
    try {
      const response = await API.get('/produits/stats');
      setStats(response.data.stats);
    } catch (error) {
      console.log('Erreur chargement stats :', error);
    } finally {
      setStatsLoading(false);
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

  const handleFormSuccess = () => {
    setProduitToEdit(null);
    fetchProduits();
    fetchStats();
  };

  const handleCancelEdit = () => {
    setProduitToEdit(null);
  };

  const handleEdit = (produit) => {
    setProduitToEdit(produit);
  };

  const handleRefreshList = () => {
    fetchProduits();
    fetchStats();
  };

  const handleLogout = async () => {
    await logout();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Espace Utilisateur</Text>
          <Text style={styles.welcome}>Bienvenue, {user?.username} !</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.chartButton} 
            onPress={() => setShowCharts(true)}
          >
            <Text style={styles.chartButtonText}>Stats</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Sortir</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#e94560"
            colors={['#e94560']}
          />
        }
      >
        <ProduitForm
          produitToEdit={produitToEdit}
          onSuccess={handleFormSuccess}
          onCancelEdit={handleCancelEdit}
        />

        <ProduitList
          produits={produits}
          isLoading={isLoading}
          onEdit={handleEdit}
          onRefresh={handleRefreshList}
          refreshing={refreshing}
        />

        <StatsBar
          stats={stats}
          isLoading={statsLoading}
        />

        {/* Bouton pour ouvrir les graphiques */}
        <TouchableOpacity 
          style={styles.openChartsButton}
          onPress={() => setShowCharts(true)}
        >
          <Text style={styles.openChartsIcon}>BAR</Text>
          <Text style={styles.openChartsText}>Voir les graphiques</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal des graphiques */}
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
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#16213e',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e94560',
  },
  welcome: {
    fontSize: 14,
    color: '#a0a0b0',
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  chartButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  chartButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: '#e94560',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 15,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
    padding: 15,
  },
  openChartsButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 15,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  openChartsIcon: {
    fontSize: 12,
    marginRight: 10,
    color: '#fff',
    fontWeight: 'bold',
    backgroundColor: '#1e40af',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 5,
  },
  openChartsText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default UserScreen;