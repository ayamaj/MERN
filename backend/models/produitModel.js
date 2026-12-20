const mongoose = require('mongoose');

const produitSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du produit est obligatoire'],
      trim: true
    },
    reference: {
      type: String,
      required: [true, 'La référence est obligatoire'],
      unique: true,
      uppercase: true,
      trim: true
    },
    categorie: {
      type: String,
      trim: true,
      default: 'Général'
    },
    prix: {
      type: Number,
      required: [true, 'Le prix est obligatoire'],
      min: [0, 'Le prix ne peut pas être négatif']
    },
    quantite: {
      type: Number,
      default: 0,
      min: [0, 'La quantité ne peut pas être négative']
    },
    seuilAlerte: {
      type: Number,
      default: 5,
      min: [0, 'Le seuil ne peut pas être négatif']
    },
    // Relation N:N : un produit a plusieurs fournisseurs,
    // un fournisseur fournit plusieurs produits
    fournisseurs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Fournisseur'
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Produit', produitSchema);
