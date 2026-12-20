import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';

// Ajoute la classe "active" sur le lien de la page courante
const linkClass = ({ isActive }) =>
  isActive ? 'sidebar-link active' : 'sidebar-link';

export default function Sidebar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">Stock<span>Pro</span></div>

      <NavLink to="/dashboard" className={linkClass}>Tableau de bord</NavLink>
      <NavLink to="/produits" className={linkClass}>Produits</NavLink>
      <NavLink to="/fournisseurs" className={linkClass}>Fournisseurs</NavLink>
      <NavLink to="/commandes" className={linkClass}>Commandes</NavLink>
      <NavLink to="/panier" className={linkClass}>Panier</NavLink>
      <NavLink to="/profil" className={linkClass}>Mon profil</NavLink>

      <p className="sidebar-title">Autres</p>
      <NavLink to="/articles" className={linkClass}>Articles</NavLink>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <strong>{user.name}</strong>
          {user.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
        </div>
        <button className="btn-logout" onClick={handleLogout}>
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
