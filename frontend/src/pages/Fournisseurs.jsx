import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import PageHeader from '../components/PageHeader';

export default function Fournisseurs() {
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user.role === 'admin';

  const [fournisseurs, setFournisseurs] = useState([]);
  const [selection, setSelection] = useState(null); // { fournisseur, produits }
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  // Chargement des fournisseurs au premier affichage
  useEffect(() => {
    const fetchFournisseurs = async () => {
      try {
        const res = await api.get('/fournisseurs');
        setFournisseurs(res.data);
      } catch (err) {
        setErreur(err.response?.data?.message || 'Erreur lors du chargement des fournisseurs');
      } finally {
        setLoading(false);
      }
    };

    fetchFournisseurs();
  }, []);

  // Affiche les produits d'un fournisseur (côté inverse du N:N)
  const handleVoirProduits = async (id) => {
    try {
      setErreur('');
      const res = await api.get(`/fournisseurs/${id}`);
      setSelection(res.data);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors du chargement des produits');
    }
  };

  const handleDelete = async (id, nom) => {
    if (!window.confirm(`Supprimer le fournisseur "${nom}" ?`)) return;

    try {
      setErreur('');
      await api.delete(`/fournisseurs/${id}`);
      setFournisseurs((prev) => prev.filter((f) => f._id !== id));

      // Si ses produits étaient affichés, on ferme le panneau
      if (selection?.fournisseur._id === id) setSelection(null);
    } catch (err) {
      // Ex : "Impossible de supprimer un fournisseur lié à des produits"
      setErreur(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  if (loading) return <p>Chargement des fournisseurs...</p>;

  return (
    <div>
      <PageHeader title="Fournisseurs" subtitle={`${fournisseurs.length} fournisseur(s)`}>
        {isAdmin && (
          <Link to="/fournisseurs/nouveau" className="btn-primary">+ Nouveau fournisseur</Link>
        )}
      </PageHeader>

      {erreur && <div className="alert alert-error">{erreur}</div>}

      <div className="panel">
        {fournisseurs.length === 0 ? (
          <p className="empty">Aucun fournisseur pour le moment.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>Adresse</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {fournisseurs.map((f) => (
                  <tr key={f._id}>
                    <td><strong>{f.nom}</strong></td>
                    <td>{f.email || '—'}</td>
                    <td>{f.telephone || '—'}</td>
                    <td>{f.adresse || '—'}</td>
                    <td className="actions">
                      <button className="btn btn-sm" onClick={() => handleVoirProduits(f._id)}>
                        Produits
                      </button>
                      {isAdmin && (
                        <>
                          <Link to={`/fournisseurs/${f._id}/modifier`} className="btn btn-sm">Modifier</Link>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(f._id, f.nom)}>
                            Supprimer
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selection && (
        <div className="panel">
          <div className="panel-title">
            <h2>Produits fournis par {selection.fournisseur.nom}</h2>
            <button className="btn btn-sm" onClick={() => setSelection(null)}>Fermer</button>
          </div>

          {selection.produits.length === 0 ? (
            <p className="empty">Ce fournisseur ne fournit encore aucun produit.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Nom</th>
                  <th>Quantité</th>
                </tr>
              </thead>
              <tbody>
                {selection.produits.map((p) => (
                  <tr key={p._id}>
                    <td>{p.reference}</td>
                    <td>{p.nom}</td>
                    <td>{p.quantite}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
