# Audit parties 1 & 2 — J1

## Authentification
- [ ] Login fonctionne (admin_test/admin123)
- [ ] Login avec mauvais mot de passe → message d'erreur
- [ ] Session restaurée après refresh (getMe)
- [ ] Logout efface le token
- [ ] Redirection /403 si mauvais rôle

## Espace Admin
- [ ] Liste utilisateurs + filtre par rôle
- [ ] Création utilisateur
- [ ] Liste camions
- [ ] Liste remorques
- [ ] Liste trajets
- [ ] Création camion
- [ ] Édition camion
- [ ] Archivage camion
- [ ] Assignation d'un trajet à un chauffeur

## Espace Chauffeur
- [ ] Liste "Mes trajets"
- [ ] Détail trajet
- [ ] Bouton "Démarrer le trajet" (planifie → en_cours)
- [ ] Bouton "Terminer le trajet" (en_cours → termine)

## Backend
- [ ] Le serveur démarre (commande : __________)
- [ ] Port backend : __________
- [ ] Port frontend : __________
- [ ] Swagger accessible à : __________
- [ ] BASE_URL dans api.js : __________

## Tests
- [ ] npm run build passe
- [ ] npm run lint passe (warnings OK)
- [ ] npm run test:integration passe (2 tests)

## Notes / bugs observés
(écris ici tout ce qui casse)