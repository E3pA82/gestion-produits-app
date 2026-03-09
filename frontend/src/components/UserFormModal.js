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
} from 'react-native';
import API from '../api/axios';

const UserFormModal = ({ visible, onClose, onSuccess, userToEdit }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [isLoading, setIsLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    if (userToEdit) {
      setUsername(userToEdit.username);
      setRole(userToEdit.role);
      setPassword('');
      setIsEditMode(true);
    } else {
      resetForm();
      setIsEditMode(false);
    }
  }, [userToEdit, visible]);

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setRole('user');
  };

  const handleSubmit = async () => {
    if (!username.trim()) {
      Alert.alert('Erreur', 'Le nom d\'utilisateur est obligatoire.');
      return;
    }

    if (username.trim().length < 3) {
      Alert.alert('Erreur', 'Le nom d\'utilisateur doit avoir au moins 3 caracteres.');
      return;
    }

    if (!isEditMode && (!password || password.length < 6)) {
      Alert.alert('Erreur', 'Le mot de passe doit avoir au moins 6 caracteres.');
      return;
    }

    setIsLoading(true);

    try {
      if (isEditMode) {
        await API.put('/users/' + userToEdit.id, {
          username: username.trim(),
          role: role,
        });
        Alert.alert('Succes', 'Utilisateur modifie avec succes !');
      } else {
        await API.post('/users', {
          username: username.trim(),
          password: password,
          role: role,
        });
        Alert.alert('Succes', 'Utilisateur cree avec succes !');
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

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>
            {isEditMode ? 'Modifier utilisateur' : 'Nouvel utilisateur'}
          </Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Nom d'utilisateur</Text>
            <TextInput
              style={styles.input}
              placeholder="Minimum 3 caracteres"
              placeholderTextColor="#666"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              editable={!isLoading}
            />
          </View>

          {!isEditMode && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Mot de passe</Text>
              <TextInput
                style={styles.input}
                placeholder="Minimum 6 caracteres"
                placeholderTextColor="#666"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                editable={!isLoading}
              />
            </View>
          )}

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Role</Text>
            <View style={styles.roleContainer}>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  role === 'user' && styles.roleButtonActive
                ]}
                onPress={() => setRole('user')}
                disabled={isLoading}
              >
                <Text style={[
                  styles.roleButtonText,
                  role === 'user' && styles.roleButtonTextActive
                ]}>USER</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  role === 'admin' && styles.roleButtonActiveAdmin
                ]}
                onPress={() => setRole('admin')}
                disabled={isLoading}
              >
                <Text style={[
                  styles.roleButtonText,
                  role === 'admin' && styles.roleButtonTextActive
                ]}>ADMIN</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.submitButton, isLoading && styles.disabledButton]}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {isEditMode ? 'Modifier' : 'Creer'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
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
    padding: 25,
    width: '100%',
    maxWidth: 400,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffd700',
    textAlign: 'center',
    marginBottom: 20,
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
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#1a1a4e',
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  roleButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#0f3460',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0f3460',
  },
  roleButtonActive: {
    borderColor: '#3b82f6',
    backgroundColor: '#1e40af',
  },
  roleButtonActiveAdmin: {
    borderColor: '#ffd700',
    backgroundColor: '#854d0e',
  },
  roleButtonText: {
    color: '#a0a0b0',
    fontWeight: 'bold',
  },
  roleButtonTextActive: {
    color: '#fff',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  cancelButtonText: {
    color: '#ef4444',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#4ade80',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#666',
  },
});

export default UserFormModal;