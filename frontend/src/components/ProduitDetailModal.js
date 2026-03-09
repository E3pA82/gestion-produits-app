import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ProduitDetailModal = ({ visible, onClose, produit }) => {
  if (!produit) return null;

  const montant = parseFloat(produit.prix) * parseInt(produit.quantite);

  const formatNumber = (num) => {
    return num.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Details du produit</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.row}>
              <View style={styles.iconBox}>
                <Ionicons name="pricetag" size={24} color="#e94560" />
              </View>
              <View style={styles.info}>
                <Text style={styles.label}>Numero</Text>
                <Text style={styles.value}>#{produit.num_produit}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.iconBox}>
                <Ionicons name="cube" size={24} color="#3b82f6" />
              </View>
              <View style={styles.info}>
                <Text style={styles.label}>Designation</Text>
                <Text style={styles.value}>{produit.design}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.iconBox}>
                <Ionicons name="cash" size={24} color="#4ade80" />
              </View>
              <View style={styles.info}>
                <Text style={styles.label}>Prix unitaire</Text>
                <Text style={styles.value}>{formatNumber(parseFloat(produit.prix))} MGA</Text>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.iconBox}>
                <Ionicons name="layers" size={24} color="#f59e0b" />
              </View>
              <View style={styles.info}>
                <Text style={styles.label}>Quantite en stock</Text>
                <Text style={styles.value}>{produit.quantite} unites</Text>
              </View>
            </View>

            <View style={styles.montantContainer}>
              <Text style={styles.montantLabel}>Montant total</Text>
              <Text style={styles.montantValue}>{formatNumber(montant)} MGA</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.okButton} onPress={onClose}>
            <Text style={styles.okButtonText}>Fermer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#16213e',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e94560',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0f3460',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: '#0f3460',
    borderRadius: 12,
    padding: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  label: {
    color: '#a0a0b0',
    fontSize: 12,
    marginBottom: 2,
  },
  value: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  montantContainer: {
    backgroundColor: '#0f3460',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e94560',
  },
  montantLabel: {
    color: '#a0a0b0',
    fontSize: 14,
    marginBottom: 5,
  },
  montantValue: {
    color: '#e94560',
    fontSize: 26,
    fontWeight: 'bold',
  },
  okButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  okButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProduitDetailModal;