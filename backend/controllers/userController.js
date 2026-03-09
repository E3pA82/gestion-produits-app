const bcrypt = require('bcrypt');
const pool = require('../config/db');

// ============================================
// GET /api/users
// Recuperer tous les utilisateurs
// ============================================
const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username, role, is_active, created_at 
       FROM utilisateurs 
       ORDER BY id ASC`
    );

    res.status(200).json({
      message: 'Liste des utilisateurs recuperee avec succes.',
      count: result.rows.length,
      users: result.rows,
    });
  } catch (error) {
    console.error('Erreur getAllUsers :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la recuperation des utilisateurs.',
    });
  }
};

// ============================================
// GET /api/users/:id
// Recuperer un utilisateur par son ID
// ============================================
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT id, username, role, is_active, created_at 
       FROM utilisateurs 
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Utilisateur non trouve.',
      });
    }

    res.status(200).json({
      message: 'Utilisateur recupere avec succes.',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Erreur getUserById :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la recuperation de l\'utilisateur.',
    });
  }
};

// ============================================
// POST /api/users
// Creer un nouvel utilisateur
// ============================================
const createUser = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // Validation des champs
    if (!username || username.trim() === '') {
      return res.status(400).json({
        message: 'Le nom d\'utilisateur est obligatoire.',
      });
    }

    if (username.trim().length < 3) {
      return res.status(400).json({
        message: 'Le nom d\'utilisateur doit contenir au moins 3 caracteres.',
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        message: 'Le mot de passe doit contenir au moins 6 caracteres.',
      });
    }

    // Verifier si le username existe deja
    const existing = await pool.query(
      'SELECT id FROM utilisateurs WHERE username = $1',
      [username.trim()]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        message: 'Ce nom d\'utilisateur est deja pris.',
      });
    }

    // Hasher le mot de passe
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Determiner le role (par defaut "user")
    const userRole = role === 'admin' ? 'admin' : 'user';

    // Inserer en base
    const result = await pool.query(
      `INSERT INTO utilisateurs (username, password, role, is_active)
       VALUES ($1, $2, $3, true)
       RETURNING id, username, role, is_active, created_at`,
      [username.trim(), hashedPassword, userRole]
    );

    res.status(201).json({
      message: 'Utilisateur cree avec succes.',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Erreur createUser :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la creation de l\'utilisateur.',
    });
  }
};

// ============================================
// PUT /api/users/:id
// Modifier un utilisateur (username, role, is_active)
// ============================================
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, role, is_active } = req.body;
    const currentUserId = req.user.id;

    // Verifier que l'utilisateur existe
    const existing = await pool.query(
      'SELECT id, username, role FROM utilisateurs WHERE id = $1',
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        message: 'Utilisateur non trouve.',
      });
    }

    // Empecher l'admin de se desactiver lui-meme
    if (parseInt(id) === currentUserId && is_active === false) {
      return res.status(400).json({
        message: 'Vous ne pouvez pas desactiver votre propre compte.',
      });
    }

    // Empecher l'admin de changer son propre role
    if (parseInt(id) === currentUserId && role && role !== 'admin') {
      return res.status(400).json({
        message: 'Vous ne pouvez pas modifier votre propre role.',
      });
    }

    // Validation du username si fourni
    if (username !== undefined) {
      if (username.trim() === '') {
        return res.status(400).json({
          message: 'Le nom d\'utilisateur ne peut pas etre vide.',
        });
      }

      if (username.trim().length < 3) {
        return res.status(400).json({
          message: 'Le nom d\'utilisateur doit contenir au moins 3 caracteres.',
        });
      }

      // Verifier si le nouveau username est deja pris par un autre utilisateur
      const usernameCheck = await pool.query(
        'SELECT id FROM utilisateurs WHERE username = $1 AND id != $2',
        [username.trim(), id]
      );

      if (usernameCheck.rows.length > 0) {
        return res.status(409).json({
          message: 'Ce nom d\'utilisateur est deja pris.',
        });
      }
    }

    // Construire la requete de mise a jour dynamiquement
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (username !== undefined) {
      updates.push(`username = $${paramIndex}`);
      values.push(username.trim());
      paramIndex++;
    }

    if (role !== undefined) {
      const validRole = role === 'admin' ? 'admin' : 'user';
      updates.push(`role = $${paramIndex}`);
      values.push(validRole);
      paramIndex++;
    }

    if (is_active !== undefined) {
      updates.push(`is_active = $${paramIndex}`);
      values.push(is_active);
      paramIndex++;
    }

    if (updates.length === 0) {
      return res.status(400).json({
        message: 'Aucune modification fournie.',
      });
    }

    values.push(id);

    const result = await pool.query(
      `UPDATE utilisateurs 
       SET ${updates.join(', ')} 
       WHERE id = $${paramIndex}
       RETURNING id, username, role, is_active, created_at`,
      values
    );

    res.status(200).json({
      message: 'Utilisateur modifie avec succes.',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Erreur updateUser :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la modification de l\'utilisateur.',
    });
  }
};

// ============================================
// PATCH /api/users/:id/password
// Reinitialiser le mot de passe d'un utilisateur
// ============================================
const resetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    // Verifier que l'utilisateur existe
    const existing = await pool.query(
      'SELECT id, username FROM utilisateurs WHERE id = $1',
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        message: 'Utilisateur non trouve.',
      });
    }

    // Validation du nouveau mot de passe
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        message: 'Le nouveau mot de passe doit contenir au moins 6 caracteres.',
      });
    }

    // Hasher le nouveau mot de passe
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Mettre a jour le mot de passe
    await pool.query(
      'UPDATE utilisateurs SET password = $1 WHERE id = $2',
      [hashedPassword, id]
    );

    res.status(200).json({
      message: 'Mot de passe reinitialise avec succes pour ' + existing.rows[0].username + '.',
    });
  } catch (error) {
    console.error('Erreur resetPassword :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la reinitialisation du mot de passe.',
    });
  }
};

// ============================================
// DELETE /api/users/:id
// Supprimer un utilisateur
// ============================================
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user.id;

    // Empecher l'admin de se supprimer lui-meme
    if (parseInt(id) === currentUserId) {
      return res.status(400).json({
        message: 'Vous ne pouvez pas supprimer votre propre compte.',
      });
    }

    // Verifier que l'utilisateur existe
    const existing = await pool.query(
      'SELECT id, username FROM utilisateurs WHERE id = $1',
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        message: 'Utilisateur non trouve.',
      });
    }

    const deletedUser = existing.rows[0];

    // Supprimer l'utilisateur
    await pool.query('DELETE FROM utilisateurs WHERE id = $1', [id]);

    res.status(200).json({
      message: 'Utilisateur "' + deletedUser.username + '" supprime avec succes.',
      id: parseInt(id),
    });
  } catch (error) {
    console.error('Erreur deleteUser :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la suppression de l\'utilisateur.',
    });
  }
};

// ============================================
// GET /api/users/stats
// Statistiques des utilisateurs
// ============================================
const getUserStats = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE role = 'admin') as admins,
        COUNT(*) FILTER (WHERE role = 'user') as users,
        COUNT(*) FILTER (WHERE is_active = true) as actifs,
        COUNT(*) FILTER (WHERE is_active = false) as inactifs
      FROM utilisateurs
    `);

    const stats = result.rows[0];

    res.status(200).json({
      message: 'Statistiques des utilisateurs recuperees avec succes.',
      stats: {
        total: parseInt(stats.total),
        admins: parseInt(stats.admins),
        users: parseInt(stats.users),
        actifs: parseInt(stats.actifs),
        inactifs: parseInt(stats.inactifs),
      },
    });
  } catch (error) {
    console.error('Erreur getUserStats :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la recuperation des statistiques.',
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  resetPassword,
  deleteUser,
  getUserStats,
};