import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import salon from '../assets/salon.jpg';

export default function Accueil() {
  const user = useSelector((state) => state.auth.user);

  return (
    <div className="hero">
      <img src={salon} alt="Salon avec un canapé bleu et une table en bois" className="hero-image" />

      <div className="hero-text">
        <h1>L'élégance <span>du mobilier</span> contemporain</h1>
        <p>
          Canapés, tables, chaises et luminaires : découvrez notre catalogue,
          vérifiez les disponibilités et passez vos commandes en toute simplicité.
        </p>

        <div className="hero-actions">
          {user ? (
            <Link to="/produits" className="btn-primary">Découvrir le catalogue</Link>
          ) : (
            <>
              <Link to="/login" className="btn-primary">Accéder au catalogue</Link>
              <Link to="/register" className="btn">Créer un compte</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
