import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import StockBadge from '../components/StockBadge';
import StatutBadge from '../components/StatutBadge';

export default function Dashboard() {
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user.role === 'admin';

  const [produits, setProduits] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  // 3 requêtes lancées en parallèle
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resProduits, resFournisseurs, resCommandes] = await Promise.all([
          api.get('/produits'),
          api.get('/fournisseurs'),
          api.get(isAdmin ? '/commandes' : '/commandes/mes-commandes')
        ]);
        setProduits(resProduits.data.produits);
        setFournisseurs(resFournisseurs.data);
        setCommandes(resCommandes.data.commandes);
      } catch (err) {
        setErreur(err.response?.data?.message || 'Erreur lors du chargement du tableau de bord');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAdmin]);

  // Statistiques calculées à partir des données
  const stockFaible = produits.filter((p) => p.quantite <= p.seuilAlerte);
  const enAttente = commandes.filter((c) => c.statut === 'en_attente').length;
  const valeurStock = produits.reduce((somme, p) => somme + p.prix * p.quantite, 0);
  const dernieres = commandes.slice(0, 5); // déjà triées par date décroissante côté API

  if (loading) return <p>Chargement...</p>;

  return (
    <div>
      <PageHeader title="Tableau de bord" subtitle={`Bonjour ${user.name}`} />

      {erreur && <p className="alert-error">{erreur}</p>}

      <div className="stats-grid">
        <StatCard label="Produits" value={produits.length} />
        <StatCard label="Fournisseurs" value={fournisseurs.length} />
        <StatCard label="Stock faible / rupture" value={stockFaible.length} color="var(--danger)" />
        <StatCard label="Commandes en attente" value={enAttente} color="var(--warning)" />
        <StatCard label="Valeur du stock" value={`${valeurStock.toFixed(2)} DT`} />
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <h2>Produits à réapprovisionner</h2>
          {stockFaible.length === 0 ? (
            <p className="empty">Aucun produit en alerte.</p>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Produit</th><th>Quantité</th><th>Statut</th></tr>
              </thead>
              <tbody>
                {stockFaible.map((p) => (
                  <tr key={p._id}>
                    <td>{p.nom}</td>
                    <td>{p.quantite} / seuil {p.seuilAlerte}</td>
                    <td><StockBadge quantite={p.quantite} seuilAlerte={p.seuilAlerte} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="panel">
          <div className="panel-title">
            <h2>Dernières commandes</h2>
            <Link to="/commandes" className="btn btn-sm">Tout voir</Link>
          </div>
          {dernieres.length === 0 ? (
            <p className="empty">Aucune commande.</p>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Date</th>{isAdmin && <th>Client</th>}<th>Total</th><th>Statut</th></tr>
              </thead>
              <tbody>
                {dernieres.map((c) => (
                  <tr key={c._id}>
                    <td>{new Date(c.createdAt).toLocaleDateString('fr-FR')}</td>
                    {isAdmin && <td>{c.client?.name}</td>}
                    <td>{c.total.toFixed(2)} DT</td>
                    <td><StatutBadge statut={c.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
