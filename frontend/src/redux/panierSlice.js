import { createSlice } from '@reduxjs/toolkit';

// Chaque ligne : { _id, nom, reference, prix, stock, quantite }
const initialState = {
  lignes: []
};

export const panierSlice = createSlice({
  name: 'panier',
  initialState,
  reducers: {
    ajouterAuPanier: (state, action) => {
      const produit = action.payload;
      const ligne = state.lignes.find((l) => l._id === produit._id);

      if (ligne) {
        // Déjà dans le panier : +1, sans dépasser le stock
        if (ligne.quantite < ligne.stock) ligne.quantite += 1;
      } else {
        state.lignes.push({
          _id: produit._id,
          nom: produit.nom,
          reference: produit.reference,
          prix: produit.prix,
          stock: produit.quantite,
          quantite: 1
        });
      }
    },

    modifierQuantite: (state, action) => {
      const { id, quantite } = action.payload;
      const ligne = state.lignes.find((l) => l._id === id);

      // On garde la quantité entre 1 et le stock disponible
      if (ligne) ligne.quantite = Math.max(1, Math.min(quantite, ligne.stock));
    },

    retirerDuPanier: (state, action) => {
      state.lignes = state.lignes.filter((l) => l._id !== action.payload);
    },

    viderPanier: (state) => {
      state.lignes = [];
    }
  }
});

export const { ajouterAuPanier, modifierQuantite, retirerDuPanier, viderPanier } = panierSlice.actions;

export default panierSlice.reducer;
