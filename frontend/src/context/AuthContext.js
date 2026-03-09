import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API, { setLogoutCallback } from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Fonction logout
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    } catch (error) {
      console.log('Erreur logout :', error);
    }

    setToken(null);
    setUser(null);
    setRole(null);
  };

  // Configurer le callback de logout pour l'intercepteur axios
  useEffect(() => {
    setLogoutCallback(() => {
      setSessionExpired(true);
      logout();
    });
  }, []);

  // Au demarrage : verifier si un token existe
  useEffect(() => {
    const loadStoredAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('token');
        const storedUser = await AsyncStorage.getItem('user');

        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);
          setRole(parsedUser.role);
        }
      } catch (error) {
        console.log('Erreur chargement auth :', error);
      } finally {
        setLoading(false);
      }
    };

    loadStoredAuth();
  }, []);

  // Fonction login
  const login = async (username, password) => {
    try {
      const response = await API.post('/auth/login', { username, password });

      const { token: newToken, user: newUser } = response.data;

      await AsyncStorage.setItem('token', newToken);
      await AsyncStorage.setItem('user', JSON.stringify(newUser));

      setToken(newToken);
      setUser(newUser);
      setRole(newUser.role);
      setSessionExpired(false);

      return { success: true, role: newUser.role };
    } catch (error) {
      let message = 'Impossible de se connecter au serveur.';

      if (error.response) {
        message = error.response.data.message || message;
      } else if (error.request) {
        message = 'Impossible de se connecter au serveur. Verifiez votre connexion.';
      }

      return { success: false, message };
    }
  };

  const clearSessionExpired = () => {
    setSessionExpired(false);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        role,
        loading,
        login,
        logout,
        isAuthenticated: !!token,
        sessionExpired,
        clearSessionExpired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit etre utilise dans un AuthProvider');
  }
  return context;
};

export default AuthContext;