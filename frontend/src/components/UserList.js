import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import API from '../api/axios';

const UserList = ({ users, isLoading, onRefresh, onEdit, onResetPassword, currentUserId }) => {

  const handleDelete = (user) => {
    if (user.id === currentUserId) {
      Alert.alert('Erreur', 'Vous ne pouvez pas supprimer votre propre compte.');
      return;
    }

    Alert.alert(
      'Confirmer la suppression',
      'Voulez-vous vraiment supprimer "' + user.username + '" ?\n\nCette action est irreversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => deleteUser(user.id) },
      ]
    );
  };

  const deleteUser = async (id) => {
    try {
      await API.delete('/users/' + id);
      Alert.alert('Succes', 'Utilisateur supprime avec succes !');
      if (onRefresh) onRefresh();
    } catch (error) {
      let message = 'Erreur lors de la suppression.';
      if (error.response) {
        message = error.response.data.message || message;
      }
      Alert.alert('Erreur', message);
    }
  };

  const toggleActive = async (user) => {
    if (user.id === currentUserId) {
      Alert.alert('Erreur', 'Vous ne pouvez pas desactiver votre propre compte.');
      return;
    }

    const newStatus = !user.is_active;
    const action = newStatus ? 'activer' : 'desactiver';

    Alert.alert(
      'Confirmer',
      'Voulez-vous ' + action + ' le compte de "' + user.username + '" ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: async () => {
            try {
              await API.put('/users/' + user.id, { is_active: newStatus });
              Alert.alert('Succes', 'Compte ' + (newStatus ? 'active' : 'desactive') + ' !');
              if (onRefresh) onRefresh();
            } catch (error) {
              let message = 'Erreur lors de la modification.';
              if (error.response) {
                message = error.response.data.message || message;
              }
              Alert.alert('Erreur', message);
            }
          },
        },
      ]
    );
  };

  const toggleRole = async (user) => {
    if (user.id === currentUserId) {
      Alert.alert('Erreur', 'Vous ne pouvez pas modifier votre propre role.');
      return;
    }

    const newRole = user.role === 'admin' ? 'user' : 'admin';

    Alert.alert(
      'Changer le role',
      'Voulez-vous changer le role de "' + user.username + '" en ' + newRole.toUpperCase() + ' ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: async () => {
            try {
              await API.put('/users/' + user.id, { role: newRole });
              Alert.alert('Succes', 'Role modifie en ' + newRole.toUpperCase() + ' !');
              if (onRefresh) onRefresh();
            } catch (error) {
              let message = 'Erreur lors de la modification.';
              if (error.response) {
                message = error.response.data.message || message;
              }
              Alert.alert('Erreur', message);
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ffd700" />
        <Text style={styles.loadingText}>Chargement des utilisateurs...</Text>
      </View>
    );
  }

  if (users.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="people-outline" size={60} color="#a0a0b0" />
          <Text style={styles.emptyText}>Aucun utilisateur</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {users.map((user, index) => {
        const isCurrentUser = user.id === currentUserId;
        const isEven = index % 2 === 0;

        return (
          <View 
            key={user.id} 
            style={[
              styles.userCard, 
              isEven ? styles.cardEven : styles.cardOdd,
              isCurrentUser && styles.currentUserCard
            ]}
          >
            <View style={styles.userInfo}>
              <View style={styles.userHeader}>
                <Text style={styles.username}>
                  {user.username}
                  {isCurrentUser && <Text style={styles.youBadge}> (vous)</Text>}
                </Text>
              </View>

              <View style={styles.badgesRow}>
                <TouchableOpacity
                  style={[
                    styles.roleBadge,
                    user.role === 'admin' ? styles.adminBadge : styles.userBadge
                  ]}
                  onPress={() => toggleRole(user)}
                  disabled={isCurrentUser}
                >
                  <Ionicons 
                    name={user.role === 'admin' ? 'shield' : 'person'} 
                    size={12} 
                    color="#000" 
                  />
                  <Text style={styles.roleText}>
                    {user.role.toUpperCase()}
                  </Text>
                </TouchableOpacity>

                <View style={styles.statusContainer}>
                  <Text style={[
                    styles.statusLabel,
                    { color: user.is_active ? '#4ade80' : '#ef4444' }
                  ]}>
                    {user.is_active ? 'Actif' : 'Inactif'}
                  </Text>
                  <Switch
                    value={user.is_active}
                    onValueChange={() => toggleActive(user)}
                    disabled={isCurrentUser}
                    trackColor={{ false: '#ef4444', true: '#4ade80' }}
                    thumbColor="#fff"
                    style={styles.switch}
                  />
                </View>
              </View>

              <Text style={styles.dateText}>ID: {user.id}</Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => onEdit(user)}
              >
                <Ionicons name="pencil" size={16} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.passwordButton]}
                onPress={() => onResetPassword(user)}
              >
                <Ionicons name="key" size={16} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.actionButton, 
                  styles.deleteButton,
                  isCurrentUser && styles.disabledButton
                ]}
                onPress={() => handleDelete(user)}
                disabled={isCurrentUser}
              >
                <Ionicons name="trash" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      <View style={styles.legendContainer}>
        <Text style={styles.legendTitle}>Legende des actions :</Text>
        <View style={styles.legendRow}>
          <Ionicons name="pencil" size={14} color="#f59e0b" />
          <Text style={styles.legendItem}>Editer le username</Text>
        </View>
        <View style={styles.legendRow}>
          <Ionicons name="key" size={14} color="#3b82f6" />
          <Text style={styles.legendItem}>Reinitialiser mot de passe</Text>
        </View>
        <View style={styles.legendRow}>
          <Ionicons name="trash" size={14} color="#ef4444" />
          <Text style={styles.legendItem}>Supprimer l'utilisateur</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
  },
  loadingContainer: {
    backgroundColor: '#1a1a3e',
    borderRadius: 15,
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    color: '#a0a0b0',
    marginTop: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#a0a0b0',
    fontSize: 16,
    marginTop: 10,
  },
  userCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    marginBottom: 8,
  },
  cardEven: {
    backgroundColor: '#1a1a3e',
  },
  cardOdd: {
    backgroundColor: '#0f0f23',
  },
  currentUserCard: {
    borderWidth: 2,
    borderColor: '#ffd700',
  },
  userInfo: {
    flex: 1,
  },
  userHeader: {
    marginBottom: 8,
  },
  username: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  youBadge: {
    color: '#ffd700',
    fontSize: 12,
    fontWeight: 'normal',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
    gap: 10,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    gap: 4,
  },
  adminBadge: {
    backgroundColor: '#ffd700',
  },
  userBadge: {
    backgroundColor: '#3b82f6',
  },
  roleText: {
    color: '#000',
    fontSize: 11,
    fontWeight: 'bold',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 12,
    marginRight: 8,
    fontWeight: '600',
  },
  switch: {
    transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
  },
  dateText: {
    color: '#666',
    fontSize: 11,
  },
  actions: {
    flexDirection: 'column',
    gap: 5,
  },
  actionButton: {
    width: 36,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#f59e0b',
  },
  passwordButton: {
    backgroundColor: '#3b82f6',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  disabledButton: {
    backgroundColor: '#444',
    opacity: 0.5,
  },
  legendContainer: {
    backgroundColor: '#16213e',
    borderRadius: 10,
    padding: 15,
    marginTop: 10,
  },
  legendTitle: {
    color: '#ffd700',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
    gap: 8,
  },
  legendItem: {
    color: '#a0a0b0',
    fontSize: 12,
  },
});

export default UserList;