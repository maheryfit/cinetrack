# Décisions d'architecture backend

Ce document explique l'architecture backend par feature dans le projet. Le modèle utilisé est celui de la feature `library`.

## Organisation par feature

Chaque feature backend est structurée en petits dossiers ou fichiers qui séparent les responsabilités :

- `model` : définition des données persistées et export du modèle Mongoose
- `schema` : validation des données entrantes
- `types` : typage TypeScript pour les DTOs et payloads
- `repository` : accès direct à la base de données
- `service` : logique métier et orchestration
- `middleware` : traitement transversaux Express (auth, validation, erreurs)
- `routes` : endpoints HTTP exposés

Cette séparation rend le code plus maintenable, testable et évolutif.

---

## Exemple concret : feature `library`

### 1. `model`

Fichier : `src/features/library/libraryEntry.model.ts`

Rôle :

- définir le schéma Mongoose des entrées de bibliothèque
- typer les documents MongoDB avec `ILibraryEntry`
- exporter le modèle `LibraryEntry`

Dans la feature `library`, le `model` contient :

- `LibraryEntrySchema` avec les champs `user_id`, `tmdb_id`, `status`, `rating`, `review`, `is_public`, `tmdb_data`
- un sous-schéma `TmdbSnapshotSchema` pour stocker les métadonnées TMDB
- des index Mongo optimisés pour `user_id + tmdb_id` et `user_id + status`

### 2. `schema`

Fichier : `src/features/library/library.schema.ts`

Rôle :

- valider les données reçues dans les requêtes HTTP
- garantir que les payloads respectent les formes attendues

Dans `library`, on trouve :

- `AddEntrySchema` pour l'ajout d'un film
- `UpdateEntrySchema` pour la mise à jour de l'entrée

Ces schémas sont définis avec `zod`.

### 3. `types`

Fichier : `src/features/library/library.types.ts`

Rôle :

- définir les interfaces TypeScript utilisées dans les services et repository
- documenter les DTOs attendus par les API

Dans `library`, on a :

- `LibraryFilters` pour les filtres de requête
- `AddEntryDTO` pour l'ajout d'une entrée
- `UpdateEntryDTO` pour la mise à jour

### 4. `repository`

Fichier : `src/features/library/library.repository.ts`

Rôle :

- concentrer les requêtes directes à MongoDB
- encapsuler les opérations CRUD et les agrégations

Dans `library`, le repository propose :

- `findByUser` pour récupérer une bibliothèque filtrée
- `findOne` pour trouver une entrée par `tmdb_id`
- `upsert` pour ajouter ou mettre à jour une entrée
- `delete` pour supprimer une entrée
- `watchedByMonth` et `totalWatchTime` pour les statistiques

Le repository ne prend pas de décisions métiers au-delà des requêtes et conditions de base.

### 5. `service`

Fichier : `src/features/library/library.service.ts`

Rôle :

- orchestrer la logique métier
- appeler le repository et enrichir les règles métier
- gérer les cas d'erreur spécifiques à l'application

Dans `library`, le service gère :

- `getLibrary` : récupération de la bibliothèque avec filtres
- `addEntry` : vérifie si le film existe déjà avant insertion
- `updateEntry` : met à jour une entrée existante
- `deleteEntry` : supprime une entrée

### 6. `middleware`

Fichier : `src/features/auth/auth.middleware.ts`

Rôle :

- traiter des fonctions transverses réutilisables dans plusieurs routes
- appliquer l'authentification, la validation ou des transformations avant d'atteindre les routes

Dans le backend, `verifyJWT` :

- lit le header `Authorization`
- vérifie le token JWT
- renseigne `req.user`
- refuse la requête si le token est invalide

### 7. `routes`

Fichier : `src/features/library/library.routes.ts`

Rôle :

- exposer les endpoints HTTP Express
- récupérer les paramètres et le corps des requêtes
- appeler le service correspondant
- renvoyer la réponse JSON au client

Dans `library`, les routes disponibles sont :

- `GET /` pour récupérer la bibliothèque
- `POST /` pour ajouter un film
- `PUT /:tmdbId` pour mettre à jour une entrée
- `DELETE /:tmdbId` pour supprimer une entrée

Chaque route utilise `verifyJWT` pour protéger l'accès.

---

## Flux d'une requête `library`

1. Le client appelle une route (`library.routes.ts`).
2. Le middleware `verifyJWT` authentifie l'utilisateur.
3. La route appelle un service (`library.service.ts`).
4. Le service applique la logique métier.
5. Le service utilise le repository (`library.repository.ts`) pour lire/écrire en base.
6. Le repository utilise le modèle Mongoose (`libraryEntry.model.ts`).
7. La route renvoie le résultat au client.

---

## Pourquoi cette architecture ?

- chaque responsabilité est isolée
- le code est plus simple à maintenir
- il est plus facile de tester une couche indépendamment
- le backend reste évolutif lorsque de nouvelles fonctionnalités apparaissent
