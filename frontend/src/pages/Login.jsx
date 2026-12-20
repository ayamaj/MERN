
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setErreur('');

      const res = await api.post('/users/login', {
        email,
        password
      });

      const { token, _id, name, email: userEmail, role } = res.data;

      dispatch(loginSuccess({
        token,
        user: { _id, name, email: userEmail, role }
      }));

      navigate('/dashboard');

    } catch (err) {
      setErreur(
        err.response?.data?.message || 'Identifiants invalides.'
      );
    }
  };

  return (
    <div className="auth-card">
      <h1>Connexion</h1>
      <p className="subtitle">Accédez à votre espace de gestion de stock</p>

      {erreur && <div className="alert alert-error">{erreur}</div>}

      <form onSubmit={handleSubmit} className="form">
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

        <button type="submit" className="btn-primary">Se connecter</button>
      </form>

      <p className="auth-footer">
        Pas de compte ? <Link to="/register">Créer un compte</Link>
      </p>
    </div>
  );
}
