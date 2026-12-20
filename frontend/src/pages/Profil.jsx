import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';
import PageHeader from '../components/PageHeader';

const VIDE = { phone: '', address: '', position: '' };

export default function Profil() {
  const user = useSelector((state) => state.auth.user);

  const [form, setForm] = useState(VIDE);
  const [existe, setExiste] = useState(false); // le profil existe-t-il déjà en base ?
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');

  // Chargement du profil : 404 = pas encore de profil (formulaire vide)
  useEffect(() => {
    const fetchProfil = async () => {
      try {
        const res = await api.get('/profiles/me');
        setForm({
          phone: res.data.phone || '',
          address: res.data.address || '',
          position: res.data.position || ''
        });
        setExiste(true);
      } catch (err) {
        if (err.response?.status !== 404) {
          setErreur(err.response?.data?.message || 'Erreur lors du chargement du profil');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfil();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // POST si pas de profil, PUT sinon
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setMessage('');
    try {
      if (existe) {
        await api.put('/profiles/me', form);
        setMessage('Profil mis à jour');
      } else {
        await api.post('/profiles', form);
        setExiste(true);
        setMessage('Profil créé');
      }
    } catch (err) {
      setErreur(err.response?.data?.message || "Erreur lors de l'enregistrement");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Supprimer votre profil ?')) return;
    setErreur('');
    setMessage('');
    try {
      await api.delete('/profiles/me');
      setForm(VIDE);
      setExiste(false);
      setMessage('Profil supprimé');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  if (loading) return <p>Chargement...</p>;

  return (
    <div>
      <PageHeader title="Mon profil" subtitle={existe ? 'Vos informations' : 'Complétez votre profil'} />

      {/* Infos du compte (viennent de Redux, pas du profil) */}
      <div className="panel">
        <h2>Compte</h2>
        <p><strong>Nom :</strong> {user.name}</p>
        <p><strong>Email :</strong> {user.email}</p>
        <p><strong>Rôle :</strong> {user.role === 'admin' ? 'Administrateur' : 'Utilisateur'}</p>
      </div>

      <div className="panel">
        <h2>Informations professionnelles</h2>
        {erreur && <p className="alert-error">{erreur}</p>}
        {message && <p className="alert-success">{message}</p>}

        <form className="form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Téléphone</label>
              <input className="form-control" name="phone" value={form.phone}
                onChange={handleChange} placeholder="8 chiffres" />
            </div>
            <div className="form-group">
              <label>Poste</label>
              <input className="form-control" name="position" value={form.position}
                onChange={handleChange} placeholder="Gestionnaire de stock" />
            </div>
          </div>
          <div className="form-group">
            <label>Adresse</label>
            <input className="form-control" name="address" value={form.address} onChange={handleChange} />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn">{existe ? 'Enregistrer' : 'Créer mon profil'}</button>
            {existe && (
              <button type="button" className="btn btn-danger" onClick={handleDelete}>Supprimer</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
