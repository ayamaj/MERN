const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    // Relation 1:1 : un profil appartient à un seul utilisateur
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Utilisateur obligatoire'],
      unique: true // empêche un 2e profil pour le même utilisateur
    },
    phone: {
      type: String,
      match: [/^\d{8}$/, 'Numéro de 8 chiffres requis']
    },
    address: {
      type: String,
      trim: true
    },
    position: {
      type: String,
      trim: true,
      default: 'Gestionnaire de stock'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);
