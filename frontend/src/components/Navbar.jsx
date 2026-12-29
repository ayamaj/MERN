
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <header className="topbar">

      {/* Barre bleue arrondie : nom du site + liens */}
      <div className="topbar-bar">
        <div>
          <h1 className="topbar-logo">AM_meuble</h1>
          <p className="topbar-slogan">Mobilier & décoration</p>
        </div>

        <nav className="topbar-nav">

          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Accueil
          </NavLink>

          <NavLink
            to="/articles"
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Articles
          </NavLink>

          <NavLink
            to="/nouveau"
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            + Publier
          </NavLink>

        </nav>
      </div>

      {/* À droite : connexion et icône de profil */}
      <div className="topbar-compte">
        {user ? (
          <button
            onClick={() => {
              dispatch(logout());
              navigate('/login');
            }}
            style={{
              background: '#dc2626',
              color: 'white',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Deconnexion ({user.name})
          </button>
        ) : (
          <NavLink
            to="/login"
            className={({ isActive }) =>
              isActive ? 'topbar-login active' : 'topbar-login'
            }
          >
            Connexion
          </NavLink>
        )}

        <svg className="topbar-icone" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="20" cy="15" r="6" fill="currentColor" />
          <path d="M9 31 C9 20 31 20 31 31 Z" fill="currentColor" />
        </svg>
      </div>
    </header>
  );
}
