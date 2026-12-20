import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';

const produitVide = {
  nom: '',
  reference: '',
  categorie: 'Général',
  prix: '',
  quantite: 0,
  seuilAlerte: 5,
  fournisseurs: []
};

export default function ProduitForm() {
  const { id } = useParams();        // existe seulement en modification
  const modeEdition = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(produitVide);
  const [listeFournisseurs, setListeFournisseurs] = useState([]);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    // Liste des fournisseurs pour les cases à cocher
    api.get('/fournisseurs')
      .then((res) => setListeFournisseurs(res.data))
      .catch(() => setErreur('Impossible de charger les fournisseurs'));

    // En modification : on remplit le formulaire avec le produit existant
    if (modeEdition) {
      api.get(`/produits/${id}`)
        .then((res) => {
          const p = res.data;
          // populate renvoie des objets : on garde seulement les ids
          setForm({ ...p, fournisseurs: p.fournisseurs.map((f) => f._id) });
        })
        .catch(() => setErreur('Produit introuvable'));
    }
  }, [id, modeEdition]);

  // Un seul handler pour tous les champs (grâce à l'attribut name)
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Cocher / décocher un fournisseur
  const toggleFournisseur = (fournisseurId) => {
    const dejaCoche = form.fournisseurs.includes(fournisseurId);

    setForm({
      ...form,
      fournisseurs: dejaCoche
        ? form.fournisseurs.filter((f) => f !== fournisseurId)
        : [...form.fournisseurs, fournisseurId]
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');

    const data = {
      nom: form.nom,
      reference: form.reference,
      categorie: form.categorie,
      prix: Number(form.prix),
      quantite: Number(form.quantite),
      seuilAlerte: Number(form.seuilAlerte),
      fournisseurs: form.fournisseurs
    };

    try {
      if (modeEdition) {
        await api.put(`/produits/${id}`, data);
      } else {
        await api.post('/produits', data);
      }
      navigate('/produits');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de l enregistrement');
    }
  };

  return (
    <div>
      <PageHeader
        title={modeEdition ? 'Modifier le produit' : 'Nouveau produit'}
        subtitle="Les champs marqués * sont obligatoires"
      />

      <div className="panel" style={{ maxWidth: '720px' }}>
        {erreur && <div className="alert alert-error">{erreur}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-row">
            <div className="form-group">
              <label>Nom *</label>
              <input name="nom" className="form-control" required
                value={form.nom} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Référence *</label>
              <input name="reference" className="form-control" required placeholder="REF-001"
                value={form.reference} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Catégorie</label>
              <input name="categorie" className="form-control"
                value={form.categorie} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Prix (DT) *</label>
              <input name="prix" type="number" min="0" step="0.01" className="form-control" required
                value={form.prix} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Quantité en stock</label>
              <input name="quantite" type="number" min="0" className="form-control"
                value={form.quantite} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Seuil d'alerte</label>
              <input name="seuilAlerte" type="number" min="0" className="form-control"
                value={form.seuilAlerte} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Fournisseurs</label>
            {listeFournisseurs.length === 0 ? (
              <p className="empty">Aucun fournisseur. Ajoutez-en d'abord dans la page Fournisseurs.</p>
            ) : (
              <div className="checkbox-list">
                {listeFournisseurs.map((f) => (
                  <label key={f._id} className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={form.fournisseurs.includes(f._id)}
                      onChange={() => toggleFournisseur(f._id)}
                    />
                    {f.nom}
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {modeEdition ? 'Enregistrer' : 'Créer le produit'}
            </button>
            <Link to="/produits" className="btn">Annuler</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
