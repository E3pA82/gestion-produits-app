const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

// Générer un token JWT
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// ============================================
// POST /api/auth/register
// ============================================
const register = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // 1. Validation des champs
    if (!username || !password) {
      return res.status(400).json({
        message: 'Username et password sont obligatoires.',
      });
    }

    if (username.length < 3) {
      return res.status(400).json({
        message: 'Le username doit contenir au moins 3 caractères.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Le mot de passe doit contenir au moins 6 caractères.',
      });
    }

    // 2. Vérifier si le username existe déjà
    const existingUser = await pool.query(
      'SELECT id FROM utilisateurs WHERE username = $1',
      [username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: 'Ce username est déjà pris.',
      });
    }

    // 3. Hasher le mot de passe
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 4. Déterminer le rôle (par défaut "user")
    const userRole = role === 'admin' ? 'admin' : 'user';

    // 5. Insérer en base
    const result = await pool.query(
      `INSERT INTO utilisateurs (username, password, role, is_active)
       VALUES ($1, $2, $3, true)
       RETURNING id, username, role, is_active, created_at`,
      [username, hashedPassword, userRole]
    );

    const newUser = result.rows[0];

    // 6. Générer le token
    const token = generateToken(newUser);

    // 7. Réponse
    res.status(201).json({
      message: 'Utilisateur créé avec succès.',
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error('Erreur register :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de l\'inscription.',
    });
  }
};

// ============================================
// POST /api/auth/login
// ============================================
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // 1. Validation des champs
    if (!username || !password) {
      return res.status(400).json({
        message: 'Username et password sont obligatoires.',
      });
    }

    // 2. Chercher l'utilisateur en base
    const result = await pool.query(
      'SELECT * FROM utilisateurs WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: 'Username ou mot de passe incorrect.',
      });
    }

    const user = result.rows[0];

    // 3. Vérifier si le compte est actif
    if (!user.is_active) {
      return res.status(403).json({
        message: 'Compte désactivé. Contactez l\'administrateur.',
      });
    }

    // 4. Comparer le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Username ou mot de passe incorrect.',
      });
    }

    // 5. Générer le token
    const token = generateToken(user);

    // 6. Réponse
    res.status(200).json({
      message: 'Connexion réussie.',
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Erreur login :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la connexion.',
    });
  }
};

module.exports = { register, login };