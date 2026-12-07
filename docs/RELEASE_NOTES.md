# ENF pour apprenants V1.0.1

Première livraison fonctionnelle : portail public, catalogue par promotion, bibliothèque, horaires, TP, communiqués, contributions et modération, administration, recherche et PWA. Socle React/TypeScript + PocketBase/SQLite, un conteneur applicatif.

Installation locale : docker compose up --build -d. Portail http://localhost:8090 ; administration /#/admin.

Déploiement : docker-compose.production.yml et docs/DEPLOYMENT.md. Les contributions publiques sont fermées par défaut ; une analyse antivirus valide est obligatoire pour les fichiers en production. La recette CI ne remplace pas la validation opérationnelle du VPS (HTTPS, signatures antivirus, accès console, quotas, sauvegarde et restauration) ni les tests sur appareils physiques. Aucun document pédagogique réel n'est livré hormis les métadonnées du catalogue et des horaires ; le logo extrait du PDF est conservé, les icônes PWA typographiques sont provisoires. Les contenus autorisés sont à importer depuis le backoffice.

Voir docs/USER_GUIDE.md, docs/ADMIN.md et docs/RELEASE_CHECKLIST.md.

Correctif 1.0.1 : actualisation de Vite et tar, sans changement fonctionnel.
