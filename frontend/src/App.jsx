
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import Accueil from './pages/Accueil';
import ArticleList from './pages/ArticleList';
import ArticleDetail from './pages/ArticleDetail';
import ArticleCreate from './pages/ArticleCreate';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import Produits from './pages/Produits';
import ProduitForm from './pages/ProduitForm';
import Fournisseurs from './pages/Fournisseurs';
import FournisseurForm from './pages/FournisseurForm';
import Panier from './pages/Panier';
import Commandes from './pages/Commandes';
import Dashboard from './pages/Dashboard';
import Profil from './pages/Profil';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>

        <Route index element={<Accueil />} />

        <Route path="articles" element={<ArticleList />} />

        <Route path="articles/:id" element={<ArticleDetail />} />

        <Route path="login" element={<Login />} />

        <Route path="register" element={<Register />} />

        <Route
          path="nouveau"
          element={
            <ProtectedRoute>
              <ArticleCreate />
            </ProtectedRoute>
          }
        />

        <Route path="produits" element={<ProtectedRoute><Produits /></ProtectedRoute>} />
        <Route path="produits/nouveau" element={<AdminRoute><ProduitForm /></AdminRoute>} />
        <Route path="produits/:id/modifier" element={<AdminRoute><ProduitForm /></AdminRoute>} />

        <Route path="fournisseurs" element={<ProtectedRoute><Fournisseurs /></ProtectedRoute>} />
        <Route path="fournisseurs/nouveau" element={<AdminRoute><FournisseurForm /></AdminRoute>} />
        <Route path="fournisseurs/:id/modifier" element={<AdminRoute><FournisseurForm /></AdminRoute>} />

        <Route path="panier" element={<ProtectedRoute><Panier /></ProtectedRoute>} />
        <Route path="commandes" element={<ProtectedRoute><Commandes /></ProtectedRoute>} />

        <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="profil" element={<ProtectedRoute><Profil /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />

      </Route>
    </Routes>
  );
}
