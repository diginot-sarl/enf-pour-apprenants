# ENF pour apprenants

Portail communautaire de consultation des supports de cours de l’École Nationale des Finances. Version 1.0.1 — première livraison fonctionnelle. Ouverture publique conditionnée à la recette opérationnelle.

## Stack
React, TypeScript, Vite, Redux Toolkit, RTK Query, Tailwind CSS, shadcn/ui, PocketBase (SQLite et fichiers), Docker/Dokploy. Version PocketBase épinglée : 0.43.0. DM Sans auto-hébergée, thèmes clair/sombre/système, navigation publique et structure d’administration. Le logo est un extrait du document ENF fourni ; remplacer par le fichier source haute définition autorisé avant la publication. Promotions, catalogue, bibliothèque, horaires, TP et communiqués sont connectés à PocketBase. Les contributions, signalements et le backoffice sont disponibles. Voir [docs/ADMIN.md](docs/ADMIN.md) pour créer un compte staff.

## Démarrer avec Docker
Prérequis : Docker Engine et Compose v2. Depuis la racine :
```sh
docker compose up --build -d
docker compose logs -f enf
```
Portail : http://localhost:8090 ; console technique : http://localhost:8090/_/ ; API santé : http://localhost:8090/api/health. Les données sont conservées dans le volume enf_data. Suivre les instructions de première configuration PocketBase pour créer un superutilisateur ; ne jamais enregistrer ses identifiants dans Git.

## Développement local sans Docker
1. Installer Node.js 22.12+ et télécharger PocketBase 0.43.0 depuis https://pocketbase.io/docs/ ; extraire le binaire dans backend/.
2. Dans backend/, lancer `./pocketbase serve --http=127.0.0.1:8090` (Windows : `pocketbase.exe serve --http=127.0.0.1:8090`).
3. Dans un autre terminal :
```sh
cd frontend
npm ci
npm run dev
```
Ouvrir http://localhost:5173. Vite relaie /api vers PocketBase. Pour un backend distinct, copier frontend/.env.example vers frontend/.env.local et définir VITE_POCKETBASE_URL.

## Vérifications
```sh
cd frontend
npm test
npm run build
cd ..
node scripts/smoke.mjs
```
Le smoke test nécessite l'image Docker démarrée (API et frontend compilé sur le même port). Le package-lock.json est versionné ; npm ci est obligatoire pour les builds. Les workflows vérifient également la PWA, les permissions, la navigation Chromium et le profil Docker de production.

## Données et permissions
Les migrations initiales créent les années, cycles, promotions, enseignants et cours. Un cours a une seule promotion obligatoire ; Tronc commun est une promotion. Les lectures du catalogue sont publiques, les écritures sont verrouillées au lot 1. Les comptes utilisateurs sont créés par le superutilisateur, sans inscription publique ni auto-attribution de rôle. Un référentiel initial Cycle A / Tronc commun / 2026-2027 est créé par migration, à vérifier avant publication officielle. La gestion des années, cycles, promotions, enseignants et cours est accessible dans le backoffice. Les supports originaux ne sont pas publiés.

La bibliothèque gère les supports protégés, les téléchargements et la prévisualisation PDF native. Pour importer un fichier avec son empreinte SHA-256, voir [docs/RESOURCES.md](docs/RESOURCES.md). Les horaires, TP et communiqués sont consultables. Le référentiel initial comprend sept horaires et 128 créneaux de cours, issus du PDF transmis. Voir [docs/INFORMATION.md](docs/INFORMATION.md). Les contributions publiques sont traitées par les routes métier sécurisées, avec modération automatique ou manuelle. Voir [docs/CONTRIBUTIONS.md](docs/CONTRIBUTIONS.md). Le backoffice est accessible via /#/admin. Les soumissions publiques ne sont pas activées avant la mise en place des contrôles et de la modération.

## Dokploy (préparation)
Construire depuis le Dockerfile, exposer le port interne 8090 via le proxy HTTPS et monter un volume persistant sur /pb/pb_data. Ne pas ouvrir le port 8090 directement à Internet. La console technique doit être restreinte, et des sauvegardes externalisées, une politique de sécurité et les tests de recette sont requis avant une mise en production.

## Dépôt public
Ne pas publier de données personnelles, de supports réservés, de secrets, de sauvegardes ou de contenu non autorisé. Les migrations et les hooks sont versionnés ; pb_data et les fichiers téléversés restent locaux.

## PWA et recherche globale
Voir [docs/PWA.md](docs/PWA.md). L'installation et le mode hors connexion sont disponibles dans le build de production sur HTTPS ou localhost, avec API de même origine.

## Recette et déploiement
Voir [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) et [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Le profil de production installe ClamAV et ferme par défaut les soumissions publiques jusqu'à la validation du scanner.

## Guide utilisateur
Voir [docs/USER_GUIDE.md](docs/USER_GUIDE.md), [notes de livraison](docs/RELEASE_NOTES.md) et la [recette de production](docs/RELEASE_CHECKLIST.md).
