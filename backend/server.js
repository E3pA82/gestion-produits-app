const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');
const authRoutes = require('./routes/auth');
const produitRoutes = require('./routes/produits');
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares globaux
app.use(cors());
app.use(express.json());

// Route de santé
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'OK',
      message: 'Serveur et base de données fonctionnels',
      time: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERREUR',
      message: 'Impossible de se connecter à la base de données',
      error: error.message,
    });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/produits', produitRoutes);
app.use('/api/users', userRoutes);

// Démarrage
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`🩺 Health check : http://localhost:${PORT}/api/health`);
  console.log(`🔐 Auth : POST http://localhost:${PORT}/api/auth/login`);
  console.log(`📝 Register : POST http://localhost:${PORT}/api/auth/register`);
});