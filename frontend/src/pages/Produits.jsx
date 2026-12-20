import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import api from '../services/api';
import { ajouterAuPanier } from '../redux/panierSlice';
import PageHeader from '../components/PageHeader';
import StockBadge from '../components/StockBadge';

export default function Produits() {
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user.role === 'admin';
  const dispatch = useDispatch();

  const [produits, setProduits] = useState([]);
  const [message, setMessage] = useState('');
  const [recherche, setRecherche] = useState('');
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  // Chargement des produits au premier affichage
  useEffect(() => {
    const fetchProduits = async () => {
      try {
        const res = await api.get('/produits');
        setProduits(res.data.produits);
      } catch (err) {
        setErreur(err.response?.data?.message || 'Erreur lors du chargement des produits');
      } finally {
        setLoading(false);
      }
    };

    fetchProduits();
  }, []);

  const handleDelete = async (id, nom) => {
    if (!window.confirm(`Supprimer le produit "${nom}" ?`)) return;

    try {
      await api.delete(`/produits/${id}`);
      // On retire le produit de la liste sans recharger la page
      setProduits((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const handleAjouter = (produit) => {
    dispatch(ajouterAuPanier(produit));
    setMessage(`${produit.nom} ajouté au panier`);
  };

  // Filtre par nom, référence ou catégorie
  const texte = recherche.toLowerCase();
  const produitsFiltres = produits.filter((p) =>
    p.nom.toLowerCase().includes(texte) ||
    p.reference.toLowerCase().includes(texte) ||
    p.categorie.toLowerCase().includes(texte)
  );

  if (loading) return <p>Chargement des produits...</p>;

  return (
    <div>
      <PageHeader title="Produits" subtitle={`${produits.length} produit(s) en catalogue`}>
        {isAdmin && (
          <Link to="/produits/nouveau" className="btn-primary">+ Nouveau produit</Link>
        )}
      </PageHeader>

      {erreur && <div className="alert alert-error">{erreur}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="panel">
        <input
          type="text"
          className="form-control"
          placeholder="Rechercher par nom, référence ou catégorie..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          style={{ marginBottom: '16px' }}
        />

        {produitsFiltres.length === 0 ? (
          <p className="empty">Aucun produit trouvé.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Nom</th>
                  <th>Catégorie</th>
                  <th>Prix</th>
                  <th>Quantité</th>
                  <th>État</th>
                  <th>Fournisseurs</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {produitsFiltres.map((p) => (
                  <tr key={p._id}>
                    <td>{p.reference}</td>
                    <td><strong>{p.nom}</strong></td>
                    <td>{p.categorie}</td>
                    <td>{p.prix.toFixed(2)} DT</td>
                    <td>{p.quantite}</td>
                    <td><StockBadge quantite={p.quantite} seuilAlerte={p.seuilAlerte} /></td>
                    <td>{p.fournisseurs.map((f) => f.nom).join(', ') || '—'}</td>
                    <td className="actions">
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => handleAjouter(p)}
                        disabled={p.quantite === 0}
                      >
                        + Panier
                      </button>
                      {isAdmin && (
                        <>
                          <Link to={`/produits/${p._id}/modifier`} className="btn btn-sm">Modifier</Link>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p._id, p.nom)}>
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
    </div>
  );
}
