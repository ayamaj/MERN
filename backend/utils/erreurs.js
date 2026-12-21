// Transforme une erreur Mongoose en message lisible pour l'utilisateur
const messageErreur = (err) => {
  if (err.name === 'ValidationError') {
    // ex : "Fournisseur validation failed: telephone: ..." -> "Numéro de 8 chiffres requis"
    return Object.values(err.errors).map((e) => e.message).join(', ');
  }

  if (err.name === 'CastError') {
    return `Valeur invalide pour le champ ${err.path}`;
  }

  return err.message;
};

module.exports = { messageErreur };
