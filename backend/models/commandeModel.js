const mongoose = require('mongoose');

// Une ligne = un produit + sa quantité + son prix au moment de la commande
const ligneSchema = new mongoose.Schema(
  {
    produit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Produit',
      required: [true, 'Produit obligatoire']
    },
    quantite: {
      type: Number,
      required: [true, 'Quantité obligatoire'],
      min: [1, 'La quantité minimale est 1']
    },
    prixUnitaire: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { _id: false } // pas besoin d'un id pour chaque ligne
);

const commandeSchema = new mongoose.Schema(
  {
    // Relation 1:N : un utilisateur peut avoir plusieurs commandes
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Client obligatoire']
    },
    lignes: {
      type: [ligneSchema],
      validate: [
        (lignes) => lignes.length > 0,
        'La commande doit contenir au moins un produit'
      ]
    },
    statut: {
      type: String,
      enum: {
        values: ['en_attente', 'validee', 'annulee'],
        message: '{VALUE} n est pas un statut valide'
      },
      default: 'en_attente'
    },
    total: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Commande', commandeSchema);
