# FleetTrackPRO - Frontend React

Application de gestion de flotte (Sprint 3). Frontend connecté à une API REST locale.

## Installation

1. Cloner le projet.
2. `npm install`
3. `npm run dev` (Frontend sur http://localhost:5173)
4. `node server.cjs` (Faux backend sur http://localhost:8080)

## Comptes de test
- Admin : `admin_test` / `admin123`
- Chauffeur : `driver_ali` / `driver123`
- Suspendu : `driver_suspended` / `driver123`

## Contrat API

### Authentification
| Méthode | URL | Rôle | Corps | Réponse 200 | Erreurs |
|---|---|---|---|---|---|
| POST | `/api/auth/login` | public | `{ "username": "...", "password": "..." }` | `{ "token", "role", "username" }` | 400, 401 |
| GET | `/api/auth/me` | JWT | — | `{ "user": { "_id", "nom", "role" } }` | 401 |
| POST | `/api/auth/users` | admin | `{ "nom", "email", "password", "role" }` | `{ "user": {...} }` | 400, 403 |

### Camions
| Méthode | URL | Rôle | Corps / Params | Réponse | Erreurs |
|---|---|---|---|---|---|
| GET | `/api/camions` | JWT | — | `{ "data": [...] }` | 401 |
| POST | `/api/camions` | admin | `{ "immatriculation", "marque", ... }` | `{ "camion": {...} }` | 400, 403 |
| PUT | `/api/camions/:id` | admin | idem | `{ "camion": {...} }` | 400, 403, 404 |
| DELETE | `/api/camions/:id` | admin | — | 200 | 403, 404 |

### Remorques
| Méthode | URL | Rôle | Corps / Params | Réponse | Erreurs |
|---|---|---|---|---|---|
| GET | `/api/remorques` | JWT | — | `{ "data": [...] }` | 401 |
| POST | `/api/remorques` | admin | `{ "immatriculation", "capacite", ... }` | `{ "remorque": {...} }` | 400, 403 |
| PUT | `/api/remorques/:id` | admin | idem | `{ "remorque": {...} }` | 400, 403, 404 |
| DELETE | `/api/remorques/:id` | admin | — | 200 | 403, 404 |

### Trajets
| Méthode | URL | Rôle | Corps | Réponse | Erreurs |
|---|---|---|---|---|---|
| GET | `/api/trajets` | JWT | — | `{ "data": [...] }` | 401 |
| GET | `/api/trajets/mes-trajets` | chauffeur | — | `{ "data": [...] }` | 401 |
| PUT | `/api/trajets/:id/assigner` | admin | `{ "chauffeurId": "..." }` | `{ "trajet": {...} }` | 400, 403, 404 |
| PATCH | `/api/trajets/:id/statut` | chauffeur assigné | `{ "statut": "en_cours" }` | `{ "trajet": {...} }` | 401, 403, 409 |

### Routes v2 (Sprint 3 — à confirmer avec le backend)
| Méthode | URL | Rôle | Notes |
|---|---|---|---|
| GET | `/api/v2/trips/:id/mission-order-url` | admin ou chauffeur assigné | Réponse attendue : `{ "url", "expiresAt" }` |
| GET | `/api/v2/analytics/drivers/eco-performance` | admin | Consommation + score |
| GET | `/api/v2/analytics/tires/health-matrix` | admin | Matrice usure |
| GET | `/api/v2/analytics/trips/financial-esg?startDate=&endDate=` | admin | Rentabilité + CO2 |
| GET | `/api/v2/analytics/fleet/utilization-trends` | admin | Taux utilisation |

### En-têtes communs
- `Authorization: Bearer <token>` sur toutes les routes privées
- `Content-Type: application/json` sur POST / PUT / PATCH
- `Retry-After` à lire sur réponse 429

## Architecture des composants
- `App.jsx` : Détient la session et la vue active.
- `LoginForm.jsx` : Formulaire contrôlé.
- `ProtectedView.jsx` : Vérifie le rôle avant d'afficher les enfants.
- `AdminLayout.jsx` / `DriverLayout.jsx` : Layouts par rôle.
- `UserList.jsx` / `TruckList.jsx` : Listes, filtres, formulaires.

## Écarts documentés
- La route "Mes trajets" n'est pas exposée par le backend. Un message l'indique dans l'espace Chauffeur.

## Preuves
- Capture 403 : à ajouter dans `/docs`.