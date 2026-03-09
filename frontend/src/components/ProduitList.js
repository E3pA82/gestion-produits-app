import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import API from '../api/axios';

const ProduitList = ({
  produits,
  isLoading,
  onEdit,
  onRefresh,
}) => {

  const handleDelete = (produit) => {
    Alert.alert(
      'Confirmer la suppression',
      'Voulez-vous vraiment supprimer "' + produit.design + '" ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => deleteProduit(produit.num_produit),
        },
      ]
    );
  };

  const deleteProduit = async (id) => {
    try {
      await API.delete('/produits/' + id);
      Alert.alert('Succes', 'Produit supprime avec succes !');
      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      let message = 'Erreur lors de la suppression.';
      if (error.response) {
        message = error.response.data.message || message;
      }
      Alert.alert('Erreur', message);
    }
  };

  const formatPrix = (prix) => {
    return parseFloat(prix).toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatMontant = (montant) => {
    return montant.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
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
        <Text style={styles.title}>Liste des produits (0)</Text>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>BOX</Text>
          <Text style={styles.emptyText}>Aucun produit</Text>
          <Text style={styles.emptySubtext}>Ajoutez votre premier produit</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Liste des produits ({produits.length})</Text>

      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.headerCell, styles.cellNum]}>N</Text>
        <Text style={[styles.headerCell, styles.cellDesign]}>Designation</Text>
        <Text style={[styles.headerCell, styles.cellPrix]}>Prix</Text>
        <Text style={[styles.headerCell, styles.cellQte]}>Qte</Text>
        <Text style={[styles.headerCell, styles.cellMontant]}>Montant</Text>
        <Text style={[styles.headerCell, styles.cellActions]}>Act.</Text>
      </View>

      {/* Rows */}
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
            <Text style={[styles.cell, styles.cellPrix]}>{formatPrix(item.prix)}</Text>
            <Text style={[styles.cell, styles.cellQte]}>{item.quantite}</Text>
            <Text style={[styles.cell, styles.cellMontant, styles.montantText]}>
              {formatMontant(montant)}
            </Text>
            <View style={[styles.cell, styles.cellActions, styles.actionsContainer]}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => onEdit(item)}
              >
                <Text style={styles.actionIcon}>E</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDelete(item)}
              >
                <Text style={styles.actionIcon}>X</Text>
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
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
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
    fontSize: 11,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 10,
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
    fontSize: 11,
    textAlign: 'center',
  },
  cellNum: {
    width: 25,
  },
  cellDesign: {
    flex: 1,
    textAlign: 'left',
    paddingHorizontal: 5,
  },
  cellPrix: {
    width: 55,
  },
  cellQte: {
    width: 30,
  },
  cellMontant: {
    width: 65,
  },
  cellActions: {
    width: 55,
  },
  montantText: {
    color: '#4ade80',
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 3,
  },
  actionButton: {
    width: 22,
    height: 22,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#f59e0b',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  actionIcon: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 14,
    marginBottom: 10,
    color: '#a0a0b0',
    backgroundColor: '#0f3460',
    padding: 10,
    borderRadius: 10,
  },
  emptyText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptySubtext: {
    color: '#a0a0b0',
    fontSize: 13,
    marginTop: 5,
  },
});

export default ProduitList;