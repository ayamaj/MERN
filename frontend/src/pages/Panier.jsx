import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import { modifierQuantite, retirerDuPanier, viderPanier } from '../redux/panierSlice';

export default function Panier() {
  const lignes = useSelector((state) => state.panier.lignes);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  // Total = somme des (prix x quantité)
  const total = lignes.reduce((somme, l) => somme + l.prix * l.quantite, 0);

  const handleCommander = async () => {
    try {
      setErreur('');
      setEnvoi(true);

      // Le backend attend : { lignes: [{ produit, quantite }] }
      await api.post('/commandes', {
        lignes: lignes.map((l) => ({ produit: l._id, quantite: l.quantite }))
      });

      dispatch(viderPanier());
      navigate('/commandes');
    } catch (err) {
      // Ex : "Stock insuffisant pour Souris (disponible : 2)"
      setErreur(err.response?.data?.message || 'Erreur lors de la commande');
    } finally {
      setEnvoi(false);
    }
  };

  if (lignes.length === 0) {
    return (
      <div>
        <PageHeader title="Panier" />
        <div className="panel">
          <p className="empty">Votre panier est vide.</p>
          <Link to="/produits" className="btn-primary">Voir les produits</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Panier" subtitle={`${lignes.length} produit(s)`} />

      {erreur && <div className="alert alert-error">{erreur}</div>}

      <div className="panel">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Prix</th>
                <th>Quantité</th>
                <th>Sous-total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {lignes.map((l) => (
                <tr key={l._id}>
                  <td>
                    <strong>{l.nom}</strong>
                    <br />
                    <small>{l.reference} · stock : {l.stock}</small>
                  </td>
                  <td>{l.prix.toFixed(2)} DT</td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      max={l.stock}
                      className="form-control input-quantite"
                      value={l.quantite}
                      onChange={(e) =>
                        dispatch(modifierQuantite({ id: l._id, quantite: Number(e.target.value) }))
                      }
                    />
                  </td>
                  <td>{(l.prix * l.quantite).toFixed(2)} DT</td>
                  <td>
                    <button className="btn btn-sm btn-danger" onClick={() => dispatch(retirerDuPanier(l._id))}>
                      Retirer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panier-total">
          <span>Total : <strong>{total.toFixed(2)} DT</strong></span>
          <div className="form-actions">
            <button className="btn" onClick={() => dispatch(viderPanier())}>Vider</button>
            <button className="btn-primary" onClick={handleCommander} disabled={envoi}>
              {envoi ? 'Envoi...' : 'Passer la commande'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
