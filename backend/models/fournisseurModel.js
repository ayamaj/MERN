const mongoose = require('mongoose');

const fournisseurSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du fournisseur est obligatoire'],
      trim: true
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Format email invalide']
    },
    telephone: {
      type: String,
      match: [/^\d{8}$/, 'Numéro de 8 chiffres requis']
    },
    adresse: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Fournisseur', fournisseurSchema);
