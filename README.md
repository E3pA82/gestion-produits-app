#  Application Gestion des Produits

Application mobile hybride React Native permettant la gestion complète de produits avec authentification, rôles utilisateurs et visualisation statistique.

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)



##  Table des matières

- [Fonctionnalités](#-fonctionnalités)
- [Stack technique](#-stack-technique)
- [Prérequis](#-prérequis)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Variables d'environnement](#variables-denvironnement)
- [Lancement](#-lancement)
- [Structure du projet](#-structure-du-projet)
- [API Endpoints](#-api-endpoints)
- [Captures d'écran](#-captures-décran)
- [Comptes de test](#-comptes-de-test)
- [Auteur](#-me)


##  Fonctionnalités

###  Espace Utilisateur
-  Authentification sécurisée (JWT)
-  CRUD complet des produits (Créer, Lire, Modifier, Supprimer)
-  Calcul automatique des montants (prix × quantité)
-  Affichage des statistiques (min, max, total)
-  Visualisation graphique (histogramme + camembert)
-  Pull-to-refresh pour actualiser les données

###  Espace Administrateur
-  Supervision des produits en lecture seule
-  Gestion complète des utilisateurs (CRUD)
-  Activation/désactivation des comptes
-  Changement de rôle (user ↔ admin)
-  Réinitialisation des mots de passe
-  Statistiques des utilisateurs

###  Sécurité
-  Mots de passe hashés avec bcrypt
-  Tokens JWT avec expiration 24h
-  Protection des routes par rôle
-  Blocage des comptes désactivés



##  Stack technique

| Composant             | Technologie                            |
|-----------------------|----------------------------------------|
| **Frontend**          | React Native (Expo SDK 52)             |
| **Navigation**        | React Navigation (Stack + Bottom Tabs) |
| **État global**       | Context API                            |
| **Requêtes HTTP**     | Axios                                  |
| **Stockage local**    | AsyncStorage                           |
| **Graphiques**        | react-native-chart-kit                 |
| **Icônes**            | @expo/vector-icons (Ionicons)          |
| **Backend**           | Node.js + Express.js                   |
| **Base de données**   | PostgreSQL                             |
| **Authentification**  | JWT + bcrypt                           |



##  Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- **Node.js** (v18 ou supérieur) → [nodejs.org](https://nodejs.org/)
- **PostgreSQL** (v14 ou supérieur) → [postgresql.org](https://www.postgresql.org/)
- **Expo Go** sur votre téléphone → [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent) / [App Store](https://apps.apple.com/app/expo-go/id982107779)
- **Git** → [git-scm.com](https://git-scm.com/)



##  Installation

### 1. Cloner le projet

bash
git clone https://github.com/E3pA82/gestion-produits-app.git
cd produit-app

### 2. Installer les dépendances Backend
cd backend
npm install

### 3. Installer les dépendances Frontend
cd ../frontend
npm install

### 4. Créer la base de données PostgreSQL
 **Connectez-vous à PostgreSQL et exécutez :**

CREATE DATABASE produit_db;

 **Puis créez les tables :**

\c produit_db

CREATE TABLE utilisateurs (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(10) CHECK (role IN ('admin', 'user')) DEFAULT 'user',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE produits (
  num_produit SERIAL PRIMARY KEY,
  design VARCHAR(100) NOT NULL,
  prix NUMERIC(10,2) NOT NULL CHECK (prix >= 0),
  quantite INTEGER NOT NULL CHECK (quantite >= 0)
);

##  Configuration
### Backend
 **Créez le fichier backend/.env :**
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
DB_NAME=produit_db
JWT_SECRET=votre_secret_jwt_tres_long_et_securise
PORT=3001

### Frontend
 **Modifiez l'adresse IP dans frontend/src/api/axios.js :**
// Remplacez par votre IP locale (ipconfig sur Windows / Mac/Linux : ifconfig ou ip addr)
const API_URL = 'http://192.168.1.XXX:3001/api';

## Variables d'environnement

### Variables d'environnement

**Backend** : Copiez `.env.example` vers `.env` et remplissez les valeurs :

bash
cd backend
cp .env.example .env
 
 **Editez .env avec vos valeurs**

**Frontend** : Copiez .env.example vers .env et mettez votre IP locale :

cd frontend
cp .env.example .env
 **Editez .env avec votre IP locale**

**Vérifier que les .env sont ignorés**

Avant de commit, vérifie que tes fichiers sensibles ne seront pas envoyés :

powershell
git status

Tu ne dois PAS voir :

backend/.env
frontend/.env
Si tu les vois, c'est qu'ils ont été ajoutés avant le .gitignore. Dans ce cas :

git rm --cached backend/.env
git rm --cached frontend/.env

## Lancement
### 1. Initialiser la base de données

cd backend
npm run seed

Cela crée un compte admin par défaut et quelques produits de test.

### 2. Démarrer le backend

cd backend
npm run dev

Le serveur démarre sur http://localhost:3001

### 3. Démarrer le frontend

Dans un nouveau terminal :

cd frontend
npx expo start

### 4. Scanner le QR Code

Ouvrez Expo Go sur votre téléphone
Scannez le QR Code affiché dans le terminal
L'application se charge sur votre appareil
⚠️ Important : Votre téléphone doit être sur le même réseau Wi-Fi que votre ordinateur.

## Structure du projet

produit-app/
├── backend/
│   ├── config/
│   │   └── db.js                 # Configuration PostgreSQL
│   ├── controllers/
│   │   ├── authController.js     # Login/Register
│   │   ├── produitController.js  # CRUD Produits
│   │   └── userController.js     # CRUD Utilisateurs
│   ├── middlewares/
│   │   └── auth.js               # Vérification JWT
│   ├── routes/
│   │   ├── auth.js
│   │   ├── produits.js
│   │   └── users.js
│   ├── .env
│   ├── package.json
│   ├── seed.js                   # Script initialisation
│   └── server.js                 # Point d'entrée
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js          # Configuration Axios
│   │   ├── components/
│   │   │   ├── Charts.js
│   │   │   ├── ErrorView.js
│   │   │   ├── LoadingScreen.js
│   │   │   ├── ProduitDetailModal.js
│   │   │   ├── ProduitFormModal.js
│   │   │   ├── ProduitList.js
│   │   │   ├── StatsBar.js
│   │   │   ├── UserFormModal.js
│   │   │   ├── UserList.js
│   │   │   └── ...
│   │   ├── context/
│   │   │   └── AuthContext.js    # Gestion auth globale
│   │   ├── navigation/
│   │   │   └── AppNavigator.js
│   │   └── screens/
│   │       ├── admin/
│   │       │   ├── ProduitsTab.js
│   │       │   └── UsersTab.js
│   │       ├── AdminScreen.js
│   │       ├── LoginScreen.js
│   │       └── UserScreen.js
│   ├── App.js
│   ├── app.json
│   └── package.json
│
└── README.md

## API Endpoints

### Authentification 
Méthode	        Endpoint	            Description
POST	        /api/auth/login	        Connexion
POST	        /api/auth/register	    Inscription

### Produits (authentifié)
Méthode	            Endpoint	            Description	Accès
GET	                /api/produits	        Liste des produits	user, admin
GET	                /api/produits/stats	    Statistiques	user, admin
GET	                /api/produits/:id	    Détail d'un produit	user, admin
POST	            /api/produits	        Créer un produit	user
PUT	                /api/produits/:id	    Modifier un produit	user
DELETE	            /api/produits/:id	    Supprimer un produit	user

### Utilisateurs (admin uniquement)
Méthode	        Endpoint	                Description
GET	            /api/users	                Liste des utilisateurs
GET	            /api/users/stats	        Statistiques utilisateurs
POST	        /api/users	                Créer un utilisateur
PUT	            /api/users/:id	            Modifier un utilisateur
PATCH	        /api/users/:id/password	    Réinitialiser mot de passe
DELETE	        /api/users/:id	            Supprimer un utilisateur

## Captures d'écran

### Ecran de connexion

![Interface de login avec validation des champs](frontend/assets/Login-page.jpeg)

### Espace Utilisateur
![Liste des produits avec actions CRUD, statistiques et graphiques](frontend/assets/user%201.jpeg)
![Liste des produits avec actions CRUD, statistiques et graphiques](frontend/assets/user%202.jpeg)
![Liste des produits avec actions CRUD, statistiques et graphiques](frontend/assets/user-add-prud.jpeg)
![Liste des produits avec actions CRUD, statistiques et graphiques](frontend/assets/user-add-prud.jpeg)
![Liste des produits avec actions CRUD, statistiques et graphiques](frontend/assets/user-detail-prod.jpeg)
![Liste des produits avec actions CRUD, statistiques et graphiques](frontend/assets/user-modif-prod.jpeg)


### Espace Administrateur
![Gestion des utilisateurs avec activation/désactivation et changement de rôles](frontend/assets/Admin1.jpeg)
![Gestion des utilisateurs avec activation/désactivation et changement de rôles](frontend/assets/Admin%202.jpeg)
![Gestion des utilisateurs avec activation/désactivation et changement de rôles](frontend/assets/Admin%203-%20User.jpeg)
![Gestion des utilisateurs avec activation/désactivation et changement de rôles](frontend/assets/Admin%20pass.jpeg)
![Gestion des utilisateurs avec activation/désactivation et changement de rôles](frontend/assets/Admin-add-user.jpeg)
![Gestion des utilisateurs avec activation/désactivation et changement de rôles](frontend/assets/Admin-modif.jpeg)

### Graphiques
![Histogramme et camembert des montants](frontend/assets/Graph-histogram.jpeg)
![Histogramme et camembert des montants](frontend/assets/graph-camember.jpeg)
![Histogramme et camembert des montants](frontend/assets/graph%20resume.jpeg)

## Comptes de test

Après avoir exécuté npm run seed :

Rôle	Username	Password
Admin	admin	    admin123
User	user1	    user123456

## Tests

### Vérifier le backend

curl http://localhost:3001/api/health

 **Réponse attendue :**

 {
  "status": "OK",
  "message": "Serveur et base de donnees fonctionnels"
}

### Tests manuels recommandés

1.  Login/Logout
2.  CRUD Produits complet
3.  Affichage graphiques
4.  Gestion utilisateurs (admin)
5.  Activation/désactivation comptes
6.  Gestion erreurs réseau

## Résolution de problèmes

 **"Network Error" ou "Impossible de se connecter"**

1. Vérifiez que le backend est démarré
2. Vérifiez votre IP locale dans axios.js
3. Vérifiez que téléphone et PC sont sur le même Wi-Fi

 **"Invalid token" ou redirection vers login**

Le token a expiré (24h). Reconnectez-vous.

 **Expo Go incompatible**

Vérifiez que vous utilisez SDK 52 :

npx expo install expo@^52.0.0 --fix

## Licence

Ce projet est sous licence MIT.

## Auteur

FENOFITIAVANA Patricia

GitHub: @E3pA82

## Remerciements

Expo pour le framework React Native
React Navigation pour la navigation
react-native-chart-kit pour les graphiques

⭐ Si ce projet vous a été utile, n'hésitez pas à lui donner une étoile !






