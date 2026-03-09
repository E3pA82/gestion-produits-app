import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

const AdminProduitList = ({ produits, isLoading }) => {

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
        <ActivityIndicator size="large" color="#ffd700" />
        <Text style={styles.loadingText}>Chargement des produits...</Text>
      </View>
    );
  }

  if (produits.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Produits (0)</Text>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Aucun produit en base</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Produits ({produits.length})</Text>
      <Text style={styles.subtitle}>Lecture seule - Supervision</Text>

      <View style={styles.headerRow}>
        <Text style={[styles.headerCell, styles.cellNum]}>N</Text>
        <Text style={[styles.headerCell, styles.cellDesign]}>Designation</Text>
        <Text style={[styles.headerCell, styles.cellPrix]}>Prix</Text>
        <Text style={[styles.headerCell, styles.cellQte]}>Qte</Text>
        <Text style={[styles.headerCell, styles.cellMontant]}>Montant</Text>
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
            <Text style={[styles.cell, styles.cellPrix]}>{formatPrix(item.prix)}</Text>
            <Text style={[styles.cell, styles.cellQte]}>{item.quantite}</Text>
            <Text style={[styles.cell, styles.cellMontant, styles.montantText]}>
              {formatMontant(montant)}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a3e',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffd700',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: '#a0a0b0',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  loadingContainer: {
    backgroundColor: '#1a1a3e',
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
    backgroundColor: '#ffd700',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 5,
    marginBottom: 5,
  },
  headerCell: {
    color: '#000',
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
    backgroundColor: '#0f0f23',
  },
  rowOdd: {
    backgroundColor: '#16163a',
  },
  cell: {
    color: '#fff',
    fontSize: 11,
    textAlign: 'center',
  },
  cellNum: {
    width: 30,
  },
  cellDesign: {
    flex: 1,
    textAlign: 'left',
    paddingHorizontal: 5,
  },
  cellPrix: {
    width: 60,
  },
  cellQte: {
    width: 35,
  },
  cellMontant: {
    width: 70,
  },
  montantText: {
    color: '#4ade80',
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    color: '#a0a0b0',
    fontSize: 14,
  },
});

export default AdminProduitList;