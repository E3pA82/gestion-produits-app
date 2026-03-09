const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  resetPassword,
  deleteUser,
  getUserStats,
} = require('../controllers/userController');
const { verifyToken, requireAdmin } = require('../middlewares/auth');

// ============================================
// Toutes les routes necessitent une authentification admin
// ============================================

// Statistiques des utilisateurs
router.get('/stats', verifyToken, requireAdmin, getUserStats);

// Liste de tous les utilisateurs
router.get('/', verifyToken, requireAdmin, getAllUsers);

// Recuperer un utilisateur par ID
router.get('/:id', verifyToken, requireAdmin, getUserById);

// Creer un nouvel utilisateur
router.post('/', verifyToken, requireAdmin, createUser);

// Modifier un utilisateur
router.put('/:id', verifyToken, requireAdmin, updateUser);

// Reinitialiser le mot de passe
router.patch('/:id/password', verifyToken, requireAdmin, resetPassword);

// Supprimer un utilisateur
router.delete('/:id', verifyToken, requireAdmin, deleteUser);

module.exports = router;