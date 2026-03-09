import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import UserList from '../../components/UserList';
import UserFormModal from '../../components/UserFormModal';
import PasswordResetModal from '../../components/PasswordResetModal';
import ErrorView from '../../components/ErrorView';

const UsersTab = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [userStats, setUserStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [showUserForm, setShowUserForm] = useState(false);
  const [userToEdit, setUserToEdit] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [userForPassword, setUserForPassword] = useState(null);

  const fetchUsers = async () => {
    try {
      const response = await API.get('/users');
      setUsers(response.data.users);
      return true;
    } catch (err) {
      console.log('Erreur chargement users :', err);
      return false;
    }
  };

  const fetchUserStats = async () => {
    try {
      const response = await API.get('/users/stats');
      setUserStats(response.data.stats);
      return true;
    } catch (err) {
      console.log('Erreur chargement stats users :', err);
      return false;
    }
  };

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    
    const [usersOk, statsOk] = await Promise.all([fetchUsers(), fetchUserStats()]);
    
    if (!usersOk && !statsOk) {
      setError('Impossible de se connecter au serveur.');
    }
    
    setIsLoading(false);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    
    const [usersOk, statsOk] = await Promise.all([fetchUsers(), fetchUserStats()]);
    
    if (!usersOk && !statsOk) {
      setError('Impossible de se connecter au serveur.');
    }
    
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const handleAddUser = () => {
    setUserToEdit(null);
    setShowUserForm(true);
  };

  const handleEditUser = (user) => {
    setUserToEdit(user);
    setShowUserForm(true);
  };

  const handleResetPassword = (user) => {
    setUserForPassword(user);
    setShowPasswordModal(true);
  };

  const handleFormSuccess = () => {
    fetchUsers();
    fetchUserStats();
  };

  if (error && !isLoading) {
    return <ErrorView message={error} onRetry={loadData} />;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#ffd700"
            colors={['#ffd700']}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Gestion des Utilisateurs</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleAddUser}>
            <Ionicons name="person-add" size={18} color="#fff" />
            <Text style={styles.addButtonText}>Ajouter</Text>
          </TouchableOpacity>
        </View>

        {userStats && (
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Ionicons name="people" size={20} color="#fff" />
              <Text style={styles.statValue}>{userStats.total}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="shield" size={20} color="#ffd700" />
              <Text style={[styles.statValue, { color: '#ffd700' }]}>{userStats.admins}</Text>
              <Text style={styles.statLabel}>Admins</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="person" size={20} color="#3b82f6" />
              <Text style={[styles.statValue, { color: '#3b82f6' }]}>{userStats.users}</Text>
              <Text style={styles.statLabel}>Users</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="checkmark-circle" size={20} color="#4ade80" />
              <Text style={[styles.statValue, { color: '#4ade80' }]}>{userStats.actifs}</Text>
              <Text style={styles.statLabel}>Actifs</Text>
            </View>
          </View>
        )}

        <Text style={styles.listTitle}>Liste des utilisateurs ({users.length})</Text>

        <UserList
          users={users}
          isLoading={isLoading}
          onRefresh={onRefresh}
          onEdit={handleEditUser}
          onResetPassword={handleResetPassword}
          currentUserId={currentUser?.id}
        />
      </ScrollView>

      <UserFormModal
        visible={showUserForm}
        onClose={() => setShowUserForm(false)}
        onSuccess={handleFormSuccess}
        userToEdit={userToEdit}
      />

      <PasswordResetModal
        visible={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        user={userForPassword}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  scrollView: {
    flex: 1,
    padding: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffd700',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4ade80',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    gap: 6,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#1a1a3e',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 3,
    alignItems: 'center',
  },
  statValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },
  statLabel: {
    color: '#a0a0b0',
    fontSize: 10,
    marginTop: 3,
  },
  listTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});

export default UsersTab;