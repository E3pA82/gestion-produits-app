const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware 1 : Vérifier que le token JWT est valide
const verifyToken = (req, res, next) => {
  // Récupérer le header Authorization
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({
      message: 'Accès refusé. Aucun token fourni.',
    });
  }

  // Le format attendu : "Bearer <token>"
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      message: 'Accès refusé. Format de token invalide.',
    });
  }

  try {
    // Décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attacher les infos de l'utilisateur à la requête
    req.user = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Token invalide ou expiré.',
    });
  }
};

// Middleware 2 : Vérifier que l'utilisateur est admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Accès interdit. Réservé aux administrateurs.',
    });
  }
  next();
};

// Middleware 3 : Vérifier que l'utilisateur est un user standard
const requireUser = (req, res, next) => {
  if (req.user.role !== 'user') {
    return res.status(403).json({
      message: 'Accès interdit. Action réservée aux utilisateurs.',
    });
  }
  next();
};

module.exports = { verifyToken, requireAdmin, requireUser };