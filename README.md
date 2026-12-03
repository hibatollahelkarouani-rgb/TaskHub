# TaskHub — Gestion de projets et de tâches en équipe

Application web Full Stack (Laravel API REST + React + MySQL) permettant à des équipes de créer des projets, gérer des tâches, les assigner à des membres et suivre leur avancement.

## Stack technique

- **Backend** : Laravel 11+, PHP 8.2+, MySQL 8, Laravel Sanctum
- **Frontend** : React 18+ (Vite), React Router, Axios, Tailwind CSS, Recharts, Lucide React, React Hot Toast

## Structure du projet

```text
TaskHub/
├── backend/    # API REST Laravel (Migrations, Seeders, Policies, Form Requests, Resources)
├── frontend/   # Interface SPA React (Vite + Tailwind CSS)
└── docs/       # Collection Postman et Schéma MCD
```

## Installation pas à pas

### 1. Cloner le dépôt
```bash
git clone https://github.com/hibatollahelkarouani-rgb/TaskHub
cd TaskHub
```

### 2. Configurer et lancer le Backend
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```
Configurer les accès MySQL dans `backend/.env` (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`), puis exécuter les migrations et seeders :
```bash
php artisan migrate --seed
php artisan serve
```
L'API sera disponible sur `http://127.0.0.1:8000`.

### 3. Configurer et lancer le Frontend
```bash
cd ../frontend
npm install
cp .env.example .env
npm run dev
```
L'application React sera accessible sur `http://localhost:5173`.

## Comptes de test (Seeders)

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| **Admin** | `admin@taskhub.test` | `password` |
| **Amine** | `amine@taskhub.test` | `password` |
| **Sara** | `sara@taskhub.test` | `password` |

## Choix techniques et sécurité

- **Authentification (Laravel Sanctum)** : Utilisation de tokens API Bearer adaptés à une architecture découplée (`backend/` et `frontend/` séparés), avec révocation du token en base lors de la déconnexion (`/api/logout`).
- **Stockage du token côté React** : Le token est conservé dans `localStorage` et injecté automatiquement via un intercepteur Axios. Un intercepteur de réponse gère les erreurs `401` en déconnectant l'utilisateur automatiquement. Le risque XSS est limité grâce à l'échappement natif de React (aucune utilisation de `dangerouslySetInnerHTML`).
- **Autorisations** : Mise en place de **Laravel Policies** pour restreindre l'accès aux projets et tâches aux seuls propriétaires/membres, et d'un middleware dédié pour les routes `/api/admin/*`.
- **Validation & Qualité API** : Utilisation des **Form Requests** (validation stricte + protection `$fillable` contre le mass assignment), **API Resources** (formatage JSON propre sans fuite de mots de passe), **Eager Loading** (`with`) pour éviter le problème N+1, pagination, rate limiting sur `/api/login` et configuration CORS dédiée.

## Fonctionnalités réalisées & Bonus

- Authentification complète (`/register`, `/login`, `/logout`, `/me`) avec gestion des erreurs `422` et `429`
- Dashboard avec statistiques temps réel et **graphiques interactifs** (`Recharts` : Donut & Bar charts) *(Bonus)*
- CRUD Projets avec recherche (debounce), pagination et gestion des membres
- Détail Projet : filtres (statut, priorité, assigné), tri par échéance, changement rapide de statut et **vue Kanban avec Drag & Drop** *(Bonus)*
- Détail Tâche et espace commentaires
- Espace Administrateur (liste des utilisateurs et modification des rôles)

## Priorisation (non implémenté dans le délai de 3 jours)

- Upload de pièces jointes, notifications par email en queue et conteneurisation Docker (priorisation faite sur la sécurité, les fonctionnalités cœur et l'UX Kanban/Graphiques).

## Livrables associés

- **Collection Postman** : `docs/TaskHub.postman_collection.json`
- **Schéma de base de données (MCD)** : `docs/mcd.png`