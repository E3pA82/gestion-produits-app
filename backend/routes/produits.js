const express = require('express');
const router = express.Router();
const {
  getAll,
  getById,
  getStats,
  create,
  update,
  remove,
} = require('../controllers/produitController');
const { verifyToken, requireUser } = require('../middlewares/auth');

// ============================================
// Toutes les routes nécessitent une authentification
// ============================================

// Routes accessibles par tous les utilisateurs connectés (user + admin)
router.get('/', verifyToken, getAll);
router.get('/stats', verifyToken, getStats);
router.get('/:id', verifyToken, getById);

// Routes réservées aux utilisateurs (pas les admins)
// L'admin ne peut que lire, pas modifier
router.post('/', verifyToken, requireUser, create);
router.put('/:id', verifyToken, requireUser, update);
router.delete('/:id', verifyToken, requireUser, remove);

module.exports = router;