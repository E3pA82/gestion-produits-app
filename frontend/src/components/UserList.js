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

const UserList = ({ users, isLoading, onRefresh, onEdit, onResetPassword, currentUserId }) => {

  const handleDelete = (user) => {
    if (user.id === currentUserId) {
      Alert.alert('Erreur', 'Vous ne pouvez pas supprimer votre propre compte.');
      return;
    }

    Alert.alert(
      'Confirmer la suppression',
      'Voulez-vous vraiment supprimer "' + user.username + '" ?',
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

    try {
      await API.put('/users/' + user.id, { is_active: !user.is_active });
      Alert.alert('Succes', 'Statut modifie avec succes !');
      if (onRefresh) onRefresh();
    } catch (error) {
      let message = 'Erreur lors de la modification.';
      if (error.response) {
        message = error.response.data.message || message;
      }
      Alert.alert('Erreur', message);
    }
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
        <Text style={styles.emptyText}>Aucun utilisateur</Text>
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
                <View style={[
                  styles.roleBadge,
                  user.role === 'admin' ? styles.adminBadge : styles.userBadge
                ]}>
                  <Text style={styles.roleText}>{user.role.toUpperCase()}</Text>
                </View>
              </View>
              <View style={styles.statusRow}>
                <View style={[
                  styles.statusDot,
                  user.is_active ? styles.activeDot : styles.inactiveDot
                ]} />
                <Text style={styles.statusText}>
                  {user.is_active ? 'Actif' : 'Inactif'}
                </Text>
                <Text style={styles.dateText}>
                  ID: {user.id}
                </Text>
              </View>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.toggleButton]}
                onPress={() => toggleActive(user)}
                disabled={isCurrentUser}
              >
                <Text style={styles.actionText}>{user.is_active ? 'OFF' : 'ON'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => onEdit(user)}
              >
                <Text style={styles.actionText}>E</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.passwordButton]}
                onPress={() => onResetPassword(user)}
              >
                <Text style={styles.actionText}>P</Text>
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
                <Text style={styles.actionText}>X</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  username: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 10,
  },
  youBadge: {
    color: '#ffd700',
    fontSize: 12,
    fontWeight: 'normal',
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
  },
  adminBadge: {
    backgroundColor: '#ffd700',
  },
  userBadge: {
    backgroundColor: '#3b82f6',
  },
  roleText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 5,
  },
  activeDot: {
    backgroundColor: '#4ade80',
  },
  inactiveDot: {
    backgroundColor: '#ef4444',
  },
  statusText: {
    color: '#a0a0b0',
    fontSize: 12,
    marginRight: 15,
  },
  dateText: {
    color: '#666',
    fontSize: 11,
  },
  actions: {
    flexDirection: 'row',
    gap: 5,
  },
  actionButton: {
    width: 30,
    height: 30,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleButton: {
    backgroundColor: '#8b5cf6',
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
  actionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#a0a0b0',
    textAlign: 'center',
    padding: 20,
  },
});

export default UserList;