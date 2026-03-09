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
                  <Text style={styles.roleText}>
                    {user.role.toUpperCase()}
                    {!isCurrentUser && ' ↔'}
                  </Text>
                </TouchableOpacity>

                <View style={styles.statusContainer}>
                  <Text style={styles.statusLabel}>
                    {user.is_active ? 'Actif' : 'Inactif'}
                  </Text>
                  <Switch
                    value={user.is_active}
                    onValueChange={() => toggleActive(user)}
                    disabled={isCurrentUser}
                    trackColor={{ false: '#ef4444', true: '#4ade80' }}
                    thumbColor={user.is_active ? '#fff' : '#fff'}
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

      <View style={styles.legendContainer}>
        <Text style={styles.legendTitle}>Legende des actions :</Text>
        <Text style={styles.legendItem}>E = Editer le username</Text>
        <Text style={styles.legendItem}>P = Reinitialiser mot de passe</Text>
        <Text style={styles.legendItem}>X = Supprimer l'utilisateur</Text>
        <Text style={styles.legendItem}>Role = Cliquer pour changer (user/admin)</Text>
        <Text style={styles.legendItem}>Switch = Activer/Desactiver le compte</Text>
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
    paddingHorizontal: 10,
    paddingVertical: 5,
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
    fontSize: 11,
    fontWeight: 'bold',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusLabel: {
    color: '#a0a0b0',
    fontSize: 12,
    marginRight: 8,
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
    width: 35,
    height: 30,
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
    marginBottom: 8,
  },
  legendItem: {
    color: '#a0a0b0',
    fontSize: 11,
    marginBottom: 3,
  },
});

export default UserList;