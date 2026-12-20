import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';

const fournisseurVide = { nom: '', email: '', telephone: '', adresse: '' };

export default function FournisseurForm() {
  const { id } = useParams();        // existe seulement en modification
  const modeEdition = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(fournisseurVide);
  const [erreur, setErreur] = useState('');

  // En modification : on remplit le formulaire avec le fournisseur existant
  useEffect(() => {
    if (!modeEdition) return;

    api.get(`/fournisseurs/${id}`)
      .then((res) => {
        const f = res.data.fournisseur;
        // || '' : un champ vide en base ne doit pas rendre l'input "non contrôlé"
        setForm({
          nom: f.nom,
          email: f.email || '',
          telephone: f.telephone || '',
          adresse: f.adresse || ''
        });
      })
      .catch(() => setErreur('Fournisseur introuvable'));
  }, [id, modeEdition]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');

    try {
      if (modeEdition) {
        await api.put(`/fournisseurs/${id}`, form);
      } else {
        await api.post('/fournisseurs', form);
      }
      navigate('/fournisseurs');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de l enregistrement');
    }
  };

  return (
    <div>
      <PageHeader
        title={modeEdition ? 'Modifier le fournisseur' : 'Nouveau fournisseur'}
        subtitle="Les champs marqués * sont obligatoires"
      />

      <div className="panel" style={{ maxWidth: '720px' }}>
        {erreur && <div className="alert alert-error">{erreur}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Nom *</label>
            <input name="nom" className="form-control" required
              value={form.nom} onChange={handleChange} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" className="form-control" placeholder="contact@fournisseur.tn"
                value={form.email} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Téléphone</label>
              <input name="telephone" className="form-control" placeholder="8 chiffres"
                value={form.telephone} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Adresse</label>
            <input name="adresse" className="form-control"
              value={form.adresse} onChange={handleChange} />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {modeEdition ? 'Enregistrer' : 'Créer le fournisseur'}
            </button>
            <Link to="/fournisseurs" className="btn">Annuler</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
