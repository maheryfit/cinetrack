# 🎬 CineTrack

**CineTrack** est une application web de journal de visionnage personnel. Elle permet de rechercher des films via l'API TMDB, de les ajouter à sa bibliothèque avec un statut (à voir, en cours, vu, abandonné), de les noter, de rédiger des avis, et de consulter ses statistiques de visionnage via un tableau de bord interactif.

## Stack technique

| Couche       | Technologies                                                                 |
|-------------|-----------------------------------------------------------------------------|
| **Frontend** | React 18, TypeScript strict, Vite, React Router v6, TanStack Query, SCSS    |
| **Backend**  | Node.js, Express, TypeScript, Zod (validation), JWT (authentification)       |
| **BDD**      | SQLite (`better-sqlite3`) — base unique pour users, library, cache TMDB      |
| **API**      | TMDB (The Movie Database) via proxy backend                                  |
| **Data Viz** | Recharts                                                                     |
| **CI/CD**    | GitHub Actions (lint + typecheck), Heroku (Docker)                           |
| **Build**    | tsup (backend), Vite (frontend)                                              |


## Variables d'environnement

Créer un fichier `backend/.env` :

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173

# SQLite
SQLITE_PATH=./data/cinetrack.db

# JWT
JWT_SECRET=<votre_secret_jwt>
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

# Server
CLIENT_URL=http://localhost:5173

# TMDB — Obtenez votre clé sur https://www.themoviedb.org/signup
TMDB_ACCESS_TOKEN=<votre_token_tmdb>
TMBD_URI=https://api.themoviedb.org/3
```

### Variables configurées sur Heroku (production)

| Variable                    | Description                                         |
|----------------------------|-----------------------------------------------------|
| `CLIENT_URL`                | URL du frontend en production                        |
| `CORS_ORIGIN`               | Origine autorisée pour les requêtes CORS             |
| `DELAY_MS`                  | Latence artificielle en ms (0 en production)         |
| `JWT_EXPIRES_IN`            | Durée de validité du token JWT (ex: `15m`)           |
| `JWT_SECRET`                | Clé secrète pour la signature des tokens JWT         |
| `MONGO_URI`                 | URI MongoDB (legacy, non utilisé après migration)    |
| `REFRESH_TOKEN_EXPIRES_IN`  | Durée de validité du refresh token (ex: `7d`)        |
| `SQLITE_PATH`               | Chemin vers la base SQLite (ex: `./data/cinetrack.db`) |
| `TMBD_URI`                  | URL de base de l'API TMDB                            |
| `TMDB_ACCESS_TOKEN`         | Token d'accès TMDB (Bearer token v4)                 |

### Secrets GitHub Actions (CI/CD)

Les secrets suivants sont configurés dans **Settings → Secrets and variables → Actions** du dépôt GitHub et utilisés par le workflow de déploiement (`.github/workflows/main-deploy.yml`) :

| Secret              | Description                                                  |
|---------------------|--------------------------------------------------------------|
| `HEROKU_API_KEY`    | Clé API Heroku pour l'authentification CLI et le déploiement |
| `HEROKU_APP_NAME`   | Nom de l'application Heroku cible (ex: `cinetrack-prod`)     |
| `HEROKU_EMAIL`      | Email du compte Heroku associé à la clé API                  |

## Lancement en local

```bash
# Terminal 1 — Backend (port 3000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

L'application est accessible sur **http://localhost:5173**.

## Comptes de démonstration

| Email              | Mot de passe  |
|-------------------|---------------|
| jules@example.com  | password123   |
| bob@example.com    | password123   |
| charlie@example.com| password123   |
| alice@example.com| password123   |

## URL déployée

> 🔗 **URL de production** : [Cinetrack](https://cinetrack-prod-3095507c7029.herokuapp.com/)

## Captures d'écran

<!-- TODO: Ajouter les captures d'écran avant la soutenance -->

### Page d'accueil
![Homepage](./screenshots/homepage.png)

### Recherche et fiche détaillée
![Browse](./screenshots/browse.png)
![Movie Detail](./screenshots/movie-details.png)

### Ma bibliothèque
![Library](./screenshots/library.png)

### Statistiques
![Stats](./screenshots/stats.png)

### Profil public
![Profile](./screenshots/profile.png)

## Architecture du projet

```
projet-final-mahery_nyavo_alpha/
├── backend/
│   ├── src/
│   │   ├── features/
│   │   │   ├── auth/          # Inscription, connexion, JWT
│   │   │   ├── library/       # CRUD bibliothèque + filtres
│   │   │   ├── stats/         # Agrégations statistiques
│   │   │   ├── tmdb/          # Proxy API TMDB
│   │   │   └── lists/         # Listes thématiques
│   │   ├── shared/
│   │   │   ├── config/        # SQLite, middlewares
│   │   │   └── middleware/     # Auth, validation, erreurs
│   │   └── server.ts
│   ├── postman/               # Collections Postman
│   ├── data/                  # Base SQLite (gitignored)
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/               # Clients API (fetch)
│   │   ├── components/        # Composants React réutilisables
│   │   ├── hooks/             # Hooks custom (useLibrary, useTmdbSearch...)
│   │   ├── pages/             # Pages routées
│   │   ├── types/             # Types TypeScript partagés
│   │   └── App.tsx
│   └── vite.config.ts
├── .github/workflows/         # CI/CD GitHub Actions
├── CONTRIBUTIONS.md
├── DECISIONS.md
└── README.md
```