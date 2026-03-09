import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import ProduitForm from '../components/ProduitForm';

const UserScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [produits, setProduits] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [produitToEdit, setProduitToEdit] = useState(null);

  // Charger les produits
  const fetchProduits = async () => {
    try {
      const response = await API.get('/produits');
      setProduits(response.data.produits);
    } catch (error) {
      console.log('Erreur chargement produits :', error);
    }
  };

  // Charger les statistiques
  const fetchStats = async () => {
    try {
      const response = await API.get('/produits/stats');
      setStats(response.data.stats);
    } catch (error) {
      console.log('Erreur chargement stats :', error);
    }
  };

  // Charger toutes les données
  const loadData = async () => {
    setIsLoading(true);
    await Promise.all([fetchProduits(), fetchStats()]);
    setIsLoading(false);
  };

  // Pull to refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchProduits(), fetchStats()]);
    setRefreshing(false);
  }, []);

  // Chargement initial
  useEffect(() => {
    loadData();
  }, []);

  // Callback après ajout/modification
  const handleFormSuccess = () => {
    setProduitToEdit(null);
    fetchProduits();
    fetchStats();
  };

  // Annuler l'édition
  const handleCancelEdit = () => {
    setProduitToEdit(null);
  };

  // Déconnexion
  const handleLogout = async () => {
    await logout();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>👤 Espace Utilisateur</Text>
          <Text style={styles.welcome}>Bienvenue, {user?.username} !</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>🚪</Text>
        </TouchableOpacity>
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
        {/* Formulaire */}
        <ProduitForm
          produitToEdit={produitToEdit}
          onSuccess={handleFormSuccess}
          onCancelEdit={handleCancelEdit}
        />

        {/* Liste des produits (placeholder pour le prochain commit) */}
        <View style={styles.listPlaceholder}>
          <Text style={styles.sectionTitle}>📦 Liste des produits</Text>

          {isLoading ? (
            <ActivityIndicator size="large" color="#e94560" />
          ) : produits.length === 0 ? (
            <Text style={styles.emptyText}>Aucun produit pour le moment.</Text>
          ) : (
            <View>
              <Text style={styles.countText}>
                {produits.length} produit(s) trouvé(s)
              </Text>

              {/* Aperçu simple des produits */}
              {produits.map((produit) => (
                <View key={produit.num_produit} style={styles.produitItem}>
                  <View style={styles.produitInfo}>
                    <Text style={styles.produitDesign}>{produit.design}</Text>
                    <Text style={styles.produitDetails}>
                      {parseFloat(produit.prix).toLocaleString('fr-FR')} DA × {produit.quantite}
                    </Text>
                  </View>
                  <Text style={styles.produitMontant}>
                    {produit.montant.toLocaleString('fr-FR')} DA
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Statistiques (placeholder) */}
        {stats && (
          <View style={styles.statsContainer}>
            <Text style={styles.sectionTitle}>📊 Statistiques</Text>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Minimum</Text>
                <Text style={[styles.statValue, { color: '#4ade80' }]}>
                  {stats.montant_min.toLocaleString('fr-FR')} DA
                </Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Maximum</Text>
                <Text style={[styles.statValue, { color: '#f59e0b' }]}>
                  {stats.montant_max.toLocaleString('fr-FR')} DA
                </Text>
              </View>
            </View>
            <View style={styles.totalBox}>
              <Text style={styles.statLabel}>Total</Text>
              <Text style={[styles.statValue, { color: '#e94560', fontSize: 22 }]}>
                {stats.montant_total.toLocaleString('fr-FR')} DA
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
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
  logoutButton: {
    backgroundColor: '#0f3460',
    borderRadius: 10,
    padding: 10,
  },
  logoutText: {
    fontSize: 20,
  },
  scrollView: {
    flex: 1,
    padding: 15,
  },
  listPlaceholder: {
    backgroundColor: '#16213e',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  emptyText: {
    color: '#a0a0b0',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  countText: {
    color: '#a0a0b0',
    fontSize: 13,
    marginBottom: 10,
  },
  produitItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0f3460',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  produitInfo: {
    flex: 1,
  },
  produitDesign: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  produitDetails: {
    color: '#a0a0b0',
    fontSize: 12,
    marginTop: 2,
  },
  produitMontant: {
    color: '#4ade80',
    fontSize: 14,
    fontWeight: 'bold',
  },
  statsContainer: {
    backgroundColor: '#16213e',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#0f3460',
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  totalBox: {
    backgroundColor: '#0f3460',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
  },
  statLabel: {
    color: '#a0a0b0',
    fontSize: 12,
    marginBottom: 5,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default UserScreen;