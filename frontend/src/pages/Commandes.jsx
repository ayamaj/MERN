import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import StatutBadge from '../components/StatutBadge';

export default function Commandes() {
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user.role === 'admin';

  const [commandes, setCommandes] = useState([]);
  const [filtre, setFiltre] = useState('tous');
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    const fetchCommandes = async () => {
      try {
        // L'admin voit toutes les commandes, l'utilisateur seulement les siennes
        const url = isAdmin ? '/commandes' : '/commandes/mes-commandes';
        const res = await api.get(url);
        setCommandes(res.data.commandes);
      } catch (err) {
        setErreur(err.response?.data?.message || 'Erreur lors du chargement des commandes');
      } finally {
        setLoading(false);
      }
    };

    fetchCommandes();
  }, [isAdmin]);

  // Valider ou annuler (admin)
  const changerStatut = async (id, statut) => {
    try {
      setErreur('');
      const res = await api.put(`/commandes/${id}/statut`, { statut });
      // On remplace la commande modifiée dans la liste
      setCommandes((prev) => prev.map((c) => (c._id === id ? res.data : c)));
    } catch (err) {
      // Ex : "Stock insuffisant pour Souris"
      setErreur(err.response?.data?.message || 'Erreur lors du changement de statut');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette commande ?')) return;

    try {
      setErreur('');
      await api.delete(`/commandes/${id}`);
      setCommandes((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const commandesFiltrees = filtre === 'tous'
    ? commandes
    : commandes.filter((c) => c.statut === filtre);

  if (loading) return <p>Chargement des commandes...</p>;

  return (
    <div>
      <PageHeader
        title={isAdmin ? 'Toutes les commandes' : 'Mes commandes'}
        subtitle={`${commandes.length} commande(s)`}
      >
        <select className="form-control" value={filtre} onChange={(e) => setFiltre(e.target.value)}>
          <option value="tous">Tous les statuts</option>
          <option value="en_attente">En attente</option>
          <option value="validee">Validées</option>
          <option value="annulee">Annulées</option>
        </select>
      </PageHeader>

      {erreur && <div className="alert alert-error">{erreur}</div>}

      <div className="panel">
        {commandesFiltrees.length === 0 ? (
          <p className="empty">Aucune commande.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  {isAdmin && <th>Client</th>}
                  <th>Produits</th>
                  <th>Total</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {commandesFiltrees.map((c) => (
                  <tr key={c._id}>
                    <td>{new Date(c.createdAt).toLocaleDateString('fr-FR')}</td>
                    {isAdmin && <td>{c.client?.name}</td>}
                    <td>
                      {c.lignes
                        .map((l) => `${l.produit?.nom || 'Produit supprimé'} x${l.quantite}`)
                        .join(', ')}
                    </td>
                    <td><strong>{c.total.toFixed(2)} DT</strong></td>
                    <td><StatutBadge statut={c.statut} /></td>
                    <td className="actions">
                      {isAdmin && c.statut === 'en_attente' && (
                        <>
                          <button className="btn btn-sm btn-success" onClick={() => changerStatut(c._id, 'validee')}>
                            Valider
                          </button>
                          <button className="btn btn-sm" onClick={() => changerStatut(c._id, 'annulee')}>
                            Annuler
                          </button>
                        </>
                      )}
                      {c.statut !== 'validee' && (
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c._id)}>
                          Supprimer
                        </button>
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
