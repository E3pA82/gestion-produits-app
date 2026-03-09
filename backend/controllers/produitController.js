const pool = require('../config/db');

// ============================================
// GET /api/produits
// Récupérer tous les produits
// ============================================
const getAll = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT num_produit, design, prix, quantite FROM produits ORDER BY num_produit ASC'
    );

    // Ajouter le montant calculé pour chaque produit
    const produits = result.rows.map((produit) => ({
      ...produit,
      montant: parseFloat(produit.prix) * parseInt(produit.quantite),
    }));

    res.status(200).json({
      message: 'Liste des produits récupérée avec succès.',
      count: produits.length,
      produits,
    });
  } catch (error) {
    console.error('Erreur getAll produits :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la récupération des produits.',
    });
  }
};

// ============================================
// GET /api/produits/stats
// Récupérer les statistiques (min, max, total)
// ============================================
const getStats = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COALESCE(MIN(prix * quantite), 0) AS montant_min,
        COALESCE(MAX(prix * quantite), 0) AS montant_max,
        COALESCE(SUM(prix * quantite), 0) AS montant_total,
        COUNT(*) AS nombre_produits
      FROM produits
    `);

    const stats = result.rows[0];

    res.status(200).json({
      message: 'Statistiques récupérées avec succès.',
      stats: {
        montant_min: parseFloat(stats.montant_min),
        montant_max: parseFloat(stats.montant_max),
        montant_total: parseFloat(stats.montant_total),
        nombre_produits: parseInt(stats.nombre_produits),
      },
    });
  } catch (error) {
    console.error('Erreur getStats :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la récupération des statistiques.',
    });
  }
};

// ============================================
// GET /api/produits/:id
// Récupérer un produit par son ID
// ============================================
const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT num_produit, design, prix, quantite FROM produits WHERE num_produit = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Produit non trouvé.',
      });
    }

    const produit = result.rows[0];
    produit.montant = parseFloat(produit.prix) * parseInt(produit.quantite);

    res.status(200).json({
      message: 'Produit récupéré avec succès.',
      produit,
    });
  } catch (error) {
    console.error('Erreur getById :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la récupération du produit.',
    });
  }
};

// ============================================
// POST /api/produits
// Créer un nouveau produit
// ============================================
const create = async (req, res) => {
  try {
    const { design, prix, quantite } = req.body;

    // Validation des champs
    if (!design || design.trim() === '') {
      return res.status(400).json({
        message: 'La désignation est obligatoire.',
      });
    }

    if (prix === undefined || prix === null || isNaN(prix)) {
      return res.status(400).json({
        message: 'Le prix est obligatoire et doit être un nombre.',
      });
    }

    if (parseFloat(prix) < 0) {
      return res.status(400).json({
        message: 'Le prix ne peut pas être négatif.',
      });
    }

    if (quantite === undefined || quantite === null || isNaN(quantite)) {
      return res.status(400).json({
        message: 'La quantité est obligatoire et doit être un nombre.',
      });
    }

    if (parseInt(quantite) < 0) {
      return res.status(400).json({
        message: 'La quantité ne peut pas être négative.',
      });
    }

    // Insertion en base
    const result = await pool.query(
      `INSERT INTO produits (design, prix, quantite)
       VALUES ($1, $2, $3)
       RETURNING num_produit, design, prix, quantite`,
      [design.trim(), parseFloat(prix), parseInt(quantite)]
    );

    const produit = result.rows[0];
    produit.montant = parseFloat(produit.prix) * parseInt(produit.quantite);

    res.status(201).json({
      message: 'Produit créé avec succès.',
      produit,
    });
  } catch (error) {
    console.error('Erreur create produit :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la création du produit.',
    });
  }
};

// ============================================
// PUT /api/produits/:id
// Modifier un produit existant
// ============================================
const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { design, prix, quantite } = req.body;

    // Vérifier que le produit existe
    const existing = await pool.query(
      'SELECT num_produit FROM produits WHERE num_produit = $1',
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        message: 'Produit non trouvé.',
      });
    }

    // Validation des champs
    if (!design || design.trim() === '') {
      return res.status(400).json({
        message: 'La désignation est obligatoire.',
      });
    }

    if (prix === undefined || prix === null || isNaN(prix)) {
      return res.status(400).json({
        message: 'Le prix est obligatoire et doit être un nombre.',
      });
    }

    if (parseFloat(prix) < 0) {
      return res.status(400).json({
        message: 'Le prix ne peut pas être négatif.',
      });
    }

    if (quantite === undefined || quantite === null || isNaN(quantite)) {
      return res.status(400).json({
        message: 'La quantité est obligatoire et doit être un nombre.',
      });
    }

    if (parseInt(quantite) < 0) {
      return res.status(400).json({
        message: 'La quantité ne peut pas être négative.',
      });
    }

    // Mise à jour
    const result = await pool.query(
      `UPDATE produits
       SET design = $1, prix = $2, quantite = $3
       WHERE num_produit = $4
       RETURNING num_produit, design, prix, quantite`,
      [design.trim(), parseFloat(prix), parseInt(quantite), id]
    );

    const produit = result.rows[0];
    produit.montant = parseFloat(produit.prix) * parseInt(produit.quantite);

    res.status(200).json({
      message: 'Produit modifié avec succès.',
      produit,
    });
  } catch (error) {
    console.error('Erreur update produit :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la modification du produit.',
    });
  }
};

// ============================================
// DELETE /api/produits/:id
// Supprimer un produit
// ============================================
const remove = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que le produit existe
    const existing = await pool.query(
      'SELECT num_produit, design FROM produits WHERE num_produit = $1',
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        message: 'Produit non trouvé.',
      });
    }

    const produitSupprime = existing.rows[0];

    // Suppression
    await pool.query('DELETE FROM produits WHERE num_produit = $1', [id]);

    res.status(200).json({
      message: `Produit "${produitSupprime.design}" supprimé avec succès.`,
      num_produit: parseInt(id),
    });
  } catch (error) {
    console.error('Erreur remove produit :', error.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la suppression du produit.',
    });
  }
};

module.exports = {
  getAll,
  getById,
  getStats,
  create,
  update,
  remove,
};