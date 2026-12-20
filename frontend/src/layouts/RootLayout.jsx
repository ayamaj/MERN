import React from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Sidebar from '../components/Sidebar';

export default function RootLayout() {
  const user = useSelector((state) => state.auth.user);

  // Utilisateur connecté : barre latérale + contenu
  if (user) {
    return (
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    );
  }

  // Visiteur : barre du haut + contenu + pied de page (comme avant)
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="container" style={{ flex: 1, padding: '28px 16px' }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
