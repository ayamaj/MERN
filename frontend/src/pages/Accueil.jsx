import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function Accueil() {
  const user = useSelector((state) => state.auth.user);

  return (
    <div className="hero">
      <h1>Gérez votre stock et vos commandes <span>simplement</span></h1>
      <p>
        StockPro centralise vos produits, vos fournisseurs et vos commandes.
        Suivez les quantités et repérez les ruptures avant qu'elles n'arrivent.
      </p>

      <div className="hero-actions">
        {user ? (
          <Link to="/produits" className="btn-primary">Voir les produits</Link>
        ) : (
          <>
            <Link to="/login" className="btn-primary">Se connecter</Link>
            <Link to="/register" className="btn">Créer un compte</Link>
          </>
        )}
      </div>
    </div>
  );
}
