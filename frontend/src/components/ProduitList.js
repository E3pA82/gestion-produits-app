import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import API from '../api/axios';

const ProduitList = ({
  produits,
  isLoading,
  onEdit,
  onViewDetail,
  onRefresh,
}) => {

  const handleDelete = (produit) => {
    Alert.alert(
      'Confirmer la suppression',
      'Voulez-vous vraiment supprimer "' + produit.design + '" ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => deleteProduit(produit.num_produit) },
      ]
    );
  };

  const deleteProduit = async (id) => {
    try {
      await API.delete('/produits/' + id);
      Alert.alert('Succes', 'Produit supprime avec succes !');
      if (onRefresh) onRefresh();
    } catch (error) {
      let message = 'Erreur lors de la suppression.';
      if (error.response) {
        message = error.response.data.message || message;
      }
      Alert.alert('Erreur', message);
    }
  };

  const formatNumber = (num) => {
    return parseFloat(num).toLocaleString('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#e94560" />
        <Text style={styles.loadingText}>Chargement des produits...</Text>
      </View>
    );
  }

  if (produits.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="cube-outline" size={60} color="#a0a0b0" />
          <Text style={styles.emptyText}>Aucun produit</Text>
          <Text style={styles.emptySubtext}>Ajoutez votre premier produit</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerCell, styles.cellNum]}>N</Text>
        <Text style={[styles.headerCell, styles.cellDesign]}>Designation</Text>
        <Text style={[styles.headerCell, styles.cellPrix]}>Prix</Text>
        <Text style={[styles.headerCell, styles.cellQte]}>Qte</Text>
        <Text style={[styles.headerCell, styles.cellMontant]}>Montant</Text>
        <Text style={[styles.headerCell, styles.cellActions]}>Actions</Text>
      </View>

      {produits.map((item, index) => {
        const montant = parseFloat(item.prix) * parseInt(item.quantite);
        const isEven = index % 2 === 0;

        return (
          <View 
            key={item.num_produit} 
            style={[styles.row, isEven ? styles.rowEven : styles.rowOdd]}
          >
            <Text style={[styles.cell, styles.cellNum]}>{item.num_produit}</Text>
            <Text style={[styles.cell, styles.cellDesign]} numberOfLines={1}>
              {item.design}
            </Text>
            <Text style={[styles.cell, styles.cellPrix]}>{formatNumber(item.prix)}</Text>
            <Text style={[styles.cell, styles.cellQte]}>{item.quantite}</Text>
            <Text style={[styles.cell, styles.cellMontant, styles.montantText]}>
              {formatNumber(montant)}
            </Text>
            <View style={[styles.cellActions, styles.actionsContainer]}>
              <TouchableOpacity
                style={[styles.actionButton, styles.viewButton]}
                onPress={() => onViewDetail(item)}
              >
                <Ionicons name="eye" size={14} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => onEdit(item)}
              >
                <Ionicons name="pencil" size={14} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDelete(item)}
              >
                <Ionicons name="trash" size={14} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#16213e',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },
  loadingContainer: {
    backgroundColor: '#16213e',
    borderRadius: 15,
    padding: 40,
    alignItems: 'center',
    marginBottom: 15,
  },
  loadingText: {
    color: '#a0a0b0',
    marginTop: 10,
    fontSize: 14,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#e94560',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 5,
    marginBottom: 5,
  },
  headerCell: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 10,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 5,
    borderRadius: 6,
    marginBottom: 3,
    alignItems: 'center',
  },
  rowEven: {
    backgroundColor: '#0f3460',
  },
  rowOdd: {
    backgroundColor: '#1a1a4e',
  },
  cell: {
    color: '#fff',
    fontSize: 10,
    textAlign: 'center',
  },
  cellNum: {
    width: 22,
  },
  cellDesign: {
    flex: 1,
    textAlign: 'left',
    paddingHorizontal: 5,
  },
  cellPrix: {
    width: 45,
  },
  cellQte: {
    width: 25,
  },
  cellMontant: {
    width: 50,
  },
  cellActions: {
    width: 75,
  },
  montantText: {
    color: '#4ade80',
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 3,
  },
  actionButton: {
    width: 22,
    height: 22,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewButton: {
    backgroundColor: '#3b82f6',
  },
  editButton: {
    backgroundColor: '#f59e0b',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
  emptySubtext: {
    color: '#a0a0b0',
    fontSize: 13,
    marginTop: 5,
  },
});

export default ProduitList;