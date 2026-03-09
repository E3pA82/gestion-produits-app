const bcrypt = require('bcrypt');
const pool = require('./config/db');
require('dotenv').config();

const seed = async () => {
  try {
    console.log('🌱 Début du seed...');

    // 1. Vérifier si un admin existe déjà
    const existing = await pool.query(
      "SELECT id FROM utilisateurs WHERE role = 'admin' LIMIT 1"
    );

    if (existing.rows.length > 0) {
      console.log('⚠️  Un admin existe déjà (id:', existing.rows[0].id, '). Seed annulé.');
      process.exit(0);
    }

    // 2. Hasher le mot de passe
    const plainPassword = 'admin123';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

    console.log('🔐 Mot de passe hashé généré');

    // 3. Insérer l'admin par défaut
    const result = await pool.query(
      `INSERT INTO utilisateurs (username, password, role, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, role`,
      ['admin', hashedPassword, 'admin', true]
    );

    console.log('✅ Admin créé avec succès :');
    console.log('   ID       :', result.rows[0].id);
    console.log('   Username : admin');
    console.log('   Password : admin123');
    console.log('   Role     : admin');

    // 4. Insérer quelques produits de test (optionnel)
    await pool.query(
      `INSERT INTO produits (design, prix, quantite) VALUES
        ('Clavier mécanique', 4500.00, 10),
        ('Souris sans fil', 2300.00, 25),
        ('Écran 27 pouces', 35000.00, 5),
        ('Câble HDMI 2m', 800.00, 50),
        ('Casque audio', 6200.00, 15)
      `
    );

    console.log('✅ 5 produits de test insérés');

  } catch (error) {
    console.error('❌ Erreur lors du seed :', error.message);
  } finally {
    await pool.end();
    console.log('🔌 Connexion fermée');
    process.exit(0);
  }
};

seed();