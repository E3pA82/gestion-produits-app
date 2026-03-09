import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import ProduitList from '../components/ProduitList';
import StatsBar from '../components/StatsBar';
import Charts from '../components/Charts';
import ProduitFormModal from '../components/ProduitFormModal';
import ProduitDetailModal from '../components/ProduitDetailModal';
import ErrorView from '../components/ErrorView';

const UserScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [produits, setProduits] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [showCharts, setShowCharts] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [produitToEdit, setProduitToEdit] = useState(null);
  const [produitToView, setProduitToView] = useState(null);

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
      setError('Impossible de se connecter au serveur. Verifiez votre connexion.');
    }
    
    setIsLoading(false);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    
    const [produitsOk, statsOk] = await Promise.all([fetchProduits(), fetchStats()]);
    
    if (!produitsOk && !statsOk) {
      setError('Impossible de se connecter au serveur. Verifiez votre connexion.');
    }
    
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const handleAdd = () => {
    setProduitToEdit(null);
    setShowFormModal(true);
  };

  const handleEdit = (produit) => {
    setProduitToEdit(produit);
    setShowFormModal(true);
  };

  const handleViewDetail = (produit) => {
    setProduitToView(produit);
    setShowDetailModal(true);
  };

  const handleFormSuccess = () => {
    fetchProduits();
    fetchStats();
  };

  const handleLogout = async () => {
    await logout();
    navigation.replace('Login');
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
            <Ionicons name="bar-chart" size={18} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {error && !isLoading ? (
        <ErrorView message={error} onRetry={loadData} />
      ) : (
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
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>
              Produits ({produits.length})
            </Text>
            <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.addButtonText}>Ajouter</Text>
            </TouchableOpacity>
          </View>

          <ProduitList
            produits={produits}
            isLoading={isLoading}
            onEdit={handleEdit}
            onViewDetail={handleViewDetail}
            onRefresh={onRefresh}
          />

          <StatsBar stats={stats} isLoading={isLoading} />

          <TouchableOpacity
            style={styles.openChartsButton}
            onPress={() => setShowCharts(true)}
          >
            <Ionicons name="stats-chart" size={22} color="#fff" />
            <Text style={styles.openChartsText}>Voir les graphiques</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      <ProduitFormModal
        visible={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSuccess={handleFormSuccess}
        produitToEdit={produitToEdit}
      />

      <ProduitDetailModal
        visible={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        produit={produitToView}
      />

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
    fontSize: 13,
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
    padding: 10,
  },
  logoutButton: {
    backgroundColor: '#e94560',
    borderRadius: 10,
    padding: 10,
  },
  scrollView: {
    flex: 1,
    padding: 15,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4ade80',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 5,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  openChartsButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    borderRadius: 15,
    padding: 18,
    marginBottom: 30,
    gap: 10,
  },
  openChartsText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default UserScreen;