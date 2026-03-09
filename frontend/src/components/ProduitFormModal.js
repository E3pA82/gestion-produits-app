import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import API from '../api/axios';

const ProduitFormModal = ({ visible, onClose, onSuccess, produitToEdit }) => {
  const [design, setDesign] = useState('');
  const [prix, setPrix] = useState('');
  const [quantite, setQuantite] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    if (produitToEdit) {
      setDesign(produitToEdit.design);
      setPrix(produitToEdit.prix.toString());
      setQuantite(produitToEdit.quantite.toString());
      setIsEditMode(true);
    } else {
      resetForm();
      setIsEditMode(false);
    }
  }, [produitToEdit, visible]);

  const resetForm = () => {
    setDesign('');
    setPrix('');
    setQuantite('');
  };

  const validateForm = () => {
    if (!design.trim()) {
      Alert.alert('Erreur', 'La designation est obligatoire.');
      return false;
    }

    if (!prix.trim()) {
      Alert.alert('Erreur', 'Le prix est obligatoire.');
      return false;
    }

    const prixNum = parseFloat(prix);
    if (isNaN(prixNum) || prixNum < 0) {
      Alert.alert('Erreur', 'Le prix doit etre un nombre positif.');
      return false;
    }

    if (!quantite.trim()) {
      Alert.alert('Erreur', 'La quantite est obligatoire.');
      return false;
    }

    const qteNum = parseInt(quantite);
    if (isNaN(qteNum) || qteNum < 0) {
      Alert.alert('Erreur', 'La quantite doit etre un nombre entier positif.');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const data = {
        design: design.trim(),
        prix: parseFloat(prix),
        quantite: parseInt(quantite),
      };

      if (isEditMode && produitToEdit) {
        await API.put('/produits/' + produitToEdit.num_produit, data);
        Alert.alert('Succes', 'Produit modifie avec succes !');
      } else {
        await API.post('/produits', data);
        Alert.alert('Succes', 'Produit ajoute avec succes !');
      }

      resetForm();
      onSuccess();
      onClose();
    } catch (error) {
      let message = 'Une erreur est survenue.';
      if (error.response) {
        message = error.response.data.message || message;
      }
      Alert.alert('Erreur', message);
    } finally {
      setIsLoading(false);
    }
  };

  const montant = prix && quantite && !isNaN(parseFloat(prix)) && !isNaN(parseInt(quantite))
    ? (parseFloat(prix) * parseInt(quantite)).toLocaleString('fr-FR')
    : '0';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {isEditMode ? 'Modifier le produit' : 'Nouveau produit'}
            </Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Designation</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Clavier mecanique"
                placeholderTextColor="#666"
                value={design}
                onChangeText={setDesign}
                editable={!isLoading}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                <Text style={styles.label}>Prix (MGA)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: 45000"
                  placeholderTextColor="#666"
                  value={prix}
                  onChangeText={setPrix}
                  keyboardType="decimal-pad"
                  editable={!isLoading}
                />
              </View>

              <View style={[styles.inputContainer, { flex: 1 }]}>
                <Text style={styles.label}>Quantite</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: 10"
                  placeholderTextColor="#666"
                  value={quantite}
                  onChangeText={setQuantite}
                  keyboardType="number-pad"
                  editable={!isLoading}
                />
              </View>
            </View>

            <View style={styles.montantContainer}>
              <Text style={styles.montantLabel}>Montant total :</Text>
              <Text style={styles.montantValue}>{montant} MGA</Text>
            </View>
          </ScrollView>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                isEditMode ? styles.editButton : styles.submitButton,
                isLoading && styles.disabledButton
              ]}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons
                    name={isEditMode ? 'checkmark' : 'add'}
                    size={20}
                    color="#fff"
                  />
                  <Text style={styles.submitButtonText}>
                    {isEditMode ? 'Modifier' : 'Ajouter'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#16213e',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    maxHeight: '80%',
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
  form: {
    marginBottom: 15,
  },
  inputContainer: {
    marginBottom: 15,
  },
  label: {
    color: '#a0a0b0',
    fontSize: 13,
    marginBottom: 5,
    marginLeft: 5,
  },
  input: {
    backgroundColor: '#0f3460',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#1a1a4e',
  },
  row: {
    flexDirection: 'row',
  },
  montantContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0f3460',
    borderRadius: 12,
    padding: 15,
    marginTop: 5,
    borderWidth: 2,
    borderColor: '#4ade80',
  },
  montantLabel: {
    color: '#a0a0b0',
    fontSize: 14,
  },
  montantValue: {
    color: '#4ade80',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    gap: 8,
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  cancelButtonText: {
    color: '#ef4444',
    fontWeight: 'bold',
    fontSize: 15,
  },
  submitButton: {
    backgroundColor: '#4ade80',
  },
  editButton: {
    backgroundColor: '#f59e0b',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  disabledButton: {
    backgroundColor: '#666',
  },
});

export default ProduitFormModal;