# Recette v0.9.0 — candidat à la publication

Statut : la version 0.9.0 est un candidat à valider ; pas une mise en production. Les résultats de CI sont la source des tests automatisés. Ne pas marquer une recette manuelle comme réussie sans preuve.

| Contrôle | Méthode |
|---|---|
| Compilation et tests unitaires | npm test, npm run build |
| Migrations et initialisation | scripts/smoke.mjs |
| Bibliothèque et fichiers protégés | scripts/smoke-resources.mjs |
| Horaires, TP, communiqués | scripts/smoke-information.mjs |
| Contributions, droits et purge | scripts/smoke-contributions.mjs |
| Administrateurs, modérateurs | scripts/smoke-admin.mjs |
| PWA et cache | scripts/smoke-pwa.mjs, tests/pwa.test.mjs |
| Navigation mobile et recherche, offline, connexion/reload | frontend/tests/browser-smoke.mjs (Chromium) |
| Configuration Compose production | docker compose -f docker-compose.production.yml config --quiet |

## Vérification documentaire réalisée
- Répartition des 128 créneaux relue sur les sept pages du PDF original ; anomalie de date du jeudi documentée. Voir INFORMATION.md.
- Logo institutionnel réextrait du PDF, sans cachet ni signature ; fichier original HD encore souhaitable.

## Avant ouverture publique (validation humaine obligatoire)
- [ ] Vérifier le logo extrait de l'horaire, obtenir idéalement la source institutionnelle HD et remplacer les icônes typographiques si autorisé.
- [ ] Vérifier auprès de l'ENF la transcription des horaires et enseignants. Importer uniquement les supports, TP et communiqués effectivement autorisés ; pas de données fictives.
- [ ] Tester Chrome Android et Safari iOS physiques : installation, PDF, partage, navigation, thèmes, largeur 360 px, clavier, contraste, erreurs et réseau dégradé.
- [ ] Tester le profil ClamAV sur VPS avec signatures à jour, fichier PDF sain et fichier de test EICAR officiel ; confirmer le refus en cas de scanner indisponible. Ne pas tester avec un malware réel.
- [ ] Vérifier les limites proxy (28 Mio), délai, quotas disque, alertes, authentification et configuration des IP de confiance.
- [ ] Restreindre la console technique /_/ au réseau d'administration. Créer des comptes nominatifs avec mots de passe forts. Vérifier les permissions des deux rôles.
- [ ] Effectuer sauvegarde, copie chiffrée hors VPS, restauration sur instance isolée ; vérifier la base et les pièces jointes.
- [ ] Fixer domaine HTTPS, vérifier healthcheck et tests de bout en bout sur préproduction.
- [ ] Vérifier package-lock.json versionné et npm ci ; analyser npm audit --omit=dev et les vulnérabilités de l'image ; aucun risque critique non traité.
- [ ] Ouvrir les contributions seulement après validation de l'antivirus et des protections anti-abus. Déployer une version taguée et conserver le backup avant migration.

Les tests automatisés ne prouvent pas la sécurité exhaustive ni la compatibilité de tous les navigateurs. La v1.0.0 nécessite validation de cette liste.
