import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/register', { name, email, password });
      navigate('/login');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de l inscription.');
    }
  };

  return (
    <div className="auth-card">
      <h1>Créer un compte</h1>
      <p className="subtitle">Créez votre compte pour consulter le catalogue et commander</p>

      {erreur && <div className="alert alert-error">{erreur}</div>}

      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label>Nom complet</label>
          <input
            type="text"
            className="form-control"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            className="form-control"
            placeholder="nom@entreprise.tn"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Mot de passe</label>
          <input
            type="password"
            className="form-control"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-primary">S'inscrire</button>
      </form>

      <p className="auth-footer">
        Déjà inscrit ? <Link to="/login">Se connecter</Link>
      </p>
    </div>
  );
}
