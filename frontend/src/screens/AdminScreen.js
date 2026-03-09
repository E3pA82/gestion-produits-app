import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import ProduitsTab from './admin/ProduitsTab';
import UsersTab from './admin/UsersTab';

const Tab = createBottomTabNavigator();

const AdminScreen = ({ navigation }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigation.replace('Login');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Administration</Text>
          <Text style={styles.welcome}>Connecte : {user?.username}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sortir</Text>
        </TouchableOpacity>
      </View>

      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#16213e',
            borderTopColor: '#1a1a4e',
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarActiveTintColor: '#ffd700',
          tabBarInactiveTintColor: '#a0a0b0',
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: 'bold',
          },
        }}
      >
        <Tab.Screen
          name="Produits"
          component={ProduitsTab}
          options={{
            tabBarLabel: 'Produits',
            tabBarIcon: () => <Text style={styles.tabIcon}>P</Text>,
          }}
        />
        <Tab.Screen
          name="Utilisateurs"
          component={UsersTab}
          options={{
            tabBarLabel: 'Users',
            tabBarIcon: () => <Text style={styles.tabIcon}>U</Text>,
          }}
        />
      </Tab.Navigator>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#16213e',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffd700',
  },
  welcome: {
    fontSize: 13,
    color: '#a0a0b0',
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: '#e94560',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 15,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  tabIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffd700',
  },
});

export default AdminScreen;