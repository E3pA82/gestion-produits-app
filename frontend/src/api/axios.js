import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// REMPLACE par ton IP locale (ipconfig)
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api';

const API = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Variable pour stocker la fonction de logout (definie par AuthContext)
let logoutCallback = null;

export const setLogoutCallback = (callback) => {
  logoutCallback = callback;
};

// Intercepteur requete : ajouter le token
API.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = 'Bearer ' + token;
      }
    } catch (error) {
      console.log('Erreur lecture token :', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur reponse : gerer les erreurs globales
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response) {
      // Token expire ou invalide
      if (error.response.status === 401) {
        console.log('Token expire ou invalide');
        if (logoutCallback) {
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('user');
          logoutCallback();
        }
      }
      console.log('Erreur API :', error.response.status, error.response.data);
    } else if (error.request) {
      console.log('Erreur reseau : impossible de joindre le serveur');
      error.message = 'Impossible de se connecter au serveur. Verifiez votre connexion.';
    }
    return Promise.reject(error);
  }
);

export default API;