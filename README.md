# AM_meuble — Gestion de stock et des commandes

Application web MERN (MongoDB, Express, React, Node.js) pour gérer les produits, les fournisseurs, le stock et les commandes d'une entreprise.

Projet réalisé dans le cadre du module **MERN Stack** — École Polytechnique de Sousse (Dr. Abdelweheb GUEDDES).

## Liens

| | Lien |
|---|---|
| Application (Vercel) | https://mern-rouge-nu.vercel.app/ |
| API (Render) | https://mern-3p4g.onrender.com/api |
| État de l'API | https://mern-3p4g.onrender.com/api/health |

> L'API est hébergée sur l'offre gratuite de Render : la première requête peut prendre quelques secondes (réveil du serveur).

## Fonctionnalités

- **Authentification** : inscription, connexion, mot de passe haché avec bcrypt, token JWT, déconnexion automatique si le token expire (401).
- **Deux rôles** : `admin` (gère le catalogue et valide les commandes) et `user` (consulte et commande).
- **Produits** : liste avec recherche, badge de stock (En stock / Stock faible / Rupture), création et modification (admin).
- **Fournisseurs** : liste, produits fournis par chaque fournisseur, création et modification (admin).
- **Panier** (Redux) : ajout limité au stock disponible, modification des quantités, total.
- **Commandes** : passer une commande depuis le panier, suivi du statut ; l'admin valide (le stock diminue) ou annule.
- **Profil** : informations professionnelles de l'utilisateur (téléphone, poste, adresse).
- **Tableau de bord** : statistiques, produits à réapprovisionner, dernières commandes.

## Technologies

| Partie | Technologies |
|---|---|
| Backend | Node.js, Express 5, Mongoose 9, bcryptjs, jsonwebtoken, dotenv, cors |
| Frontend | React 18, Vite, React Router 6, Redux Toolkit, Axios (intercepteurs) |
| Base de données | MongoDB Atlas (M0) |
| Déploiement | Render (API), Vercel (frontend) |

## Modèles et relations

| Modèle | Champs principaux | Relation |
|---|---|---|
| `User` | name, email, password (haché), role | — |
| `Profile` | user, phone, address, position | **1:1** avec `User` (`user` unique) |
| `Fournisseur` | nom, email, telephone, adresse | — |
| `Produit` | nom, reference (unique), categorie, prix, quantite, seuilAlerte, fournisseurs | **N:N** avec `Fournisseur` (tableau d'ObjectId `ref: 'Fournisseur'`) |
| `Commande` | client, lignes [{ produit, quantite, prixUnitaire }], statut, total | **1:N** `User` → `Commande`, chaque ligne référence un `Produit` |

Les relations sont chargées avec `.populate()` dans les contrôleurs (ex. `produit.fournisseurs`, `commande.client`, `commande.lignes.produit`).

Le modèle `Article` (blog des séances du cours) est conservé.

## Routes de l'API

Légende : 🔓 public — 🔒 connecté (`protect`) — 👑 admin (`protect` + `adminOnly`)

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/api/users/register` | 🔓 | Inscription |
| POST | `/api/users/login` | 🔓 | Connexion (renvoie le token) |
| GET | `/api/profiles/me` | 🔒 | Mon profil |
| POST | `/api/profiles` | 🔒 | Créer mon profil |
| PUT | `/api/profiles/me` | 🔒 | Modifier mon profil |
| DELETE | `/api/profiles/me` | 🔒 | Supprimer mon profil |
| GET | `/api/profiles` | 👑 | Tous les profils |
| GET | `/api/produits` | 🔒 | Liste des produits (avec fournisseurs) |
| GET | `/api/produits/:id` | 🔒 | Détail d'un produit |
| POST / PUT / DELETE | `/api/produits[/:id]` | 👑 | Créer / modifier / supprimer |
| GET | `/api/fournisseurs` | 🔒 | Liste des fournisseurs |
| GET | `/api/fournisseurs/:id` | 🔒 | Fournisseur + ses produits |
| POST / PUT / DELETE | `/api/fournisseurs[/:id]` | 👑 | Créer / modifier / supprimer |
| POST | `/api/commandes` | 🔒 | Passer une commande |
| GET | `/api/commandes/mes-commandes` | 🔒 | Mes commandes |
| GET | `/api/commandes/:id` | 🔒 | Détail (propriétaire ou admin) |
| DELETE | `/api/commandes/:id` | 🔒 | Supprimer (sauf commande validée) |
| GET | `/api/commandes` | 👑 | Toutes les commandes |
| PUT | `/api/commandes/:id/statut` | 👑 | Valider (diminue le stock) ou annuler |
| GET | `/api/health` | 🔓 | État du serveur et de la base |

Codes HTTP utilisés : `200`, `201`, `400` (données invalides, stock insuffisant), `401` (pas de token), `403` (rôle insuffisant), `404`, `409` (doublon), `500`.

## Structure du projet

```
MERN/
├── backend/
│   ├── config/         # connexion MongoDB
│   ├── controllers/    # logique métier
│   ├── middlewares/    # protect, adminOnly
│   ├── models/         # schémas Mongoose
│   ├── routes/         # routes Express
│   ├── services/       # service Gemini (articles)
│   ├── utils/          # fonctions utilitaires
│   └── server.js
└── frontend/
    └── src/
        ├── components/ # Sidebar, PageHeader, StatCard, badges, routes protégées
        ├── layouts/    # RootLayout
        ├── pages/      # Dashboard, Produits, Fournisseurs, Panier, Commandes, Profil...
        ├── redux/      # store, authSlice, panierSlice
        └── services/   # api.js (Axios + intercepteurs)
```

## Installation en local

Prérequis : Node.js 18+ et une base MongoDB (Atlas ou locale).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env   # puis remplir les valeurs
npm run dev            # http://localhost:3000

# 2. Frontend (autre terminal)
cd frontend
npm install
cp .env.example .env
npm run dev            # http://localhost:5173
```

Pour donner le rôle admin à un compte, modifier le champ `role` de l'utilisateur dans MongoDB (`"admin"`).

## Variables d'environnement

Les fichiers `.env` ne sont **jamais** envoyés sur GitHub (voir `.gitignore`). Les modèles sont dans `backend/.env.example` et `frontend/.env.example`.

| Variable | Où | Rôle |
|---|---|---|
| `PORT` | backend | Port du serveur (3000 par défaut) |
| `MONGODB_URI` | backend | Chaîne de connexion MongoDB Atlas |
| `JWT_SECRET` | backend | Clé de signature des tokens |
| `CORS_ORIGINS` | backend | Origines autorisées (ex. l'URL Vercel) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | backend | IA des articles (facultatif) |
| `VITE_API_URL` | frontend | URL de l'API |

## Déploiement

- **MongoDB Atlas** : cluster M0, utilisateur de base de données, accès réseau autorisé pour Render.
- **Render** (Web Service) : dossier `backend`, commande `npm start`, variables d'environnement ci-dessus.
- **Vercel** : dossier `frontend`, build `npm run build`, variable `VITE_API_URL=https://mern-3p4g.onrender.com/api`. Le fichier `vercel.json` redirige toutes les routes vers `index.html` (React Router).
