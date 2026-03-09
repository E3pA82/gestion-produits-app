import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚠️ REMPLACE par ton IP locale (ipconfig → Adresse IPv4)
const API_URL = 'http://192.168.88.174:3001/api';

const API = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.log('Erreur API :', error.response.status, error.response.data);
    } else if (error.request) {
      console.log('Erreur réseau : impossible de joindre le serveur');
    }
    return Promise.reject(error);
  }
);

export default API;