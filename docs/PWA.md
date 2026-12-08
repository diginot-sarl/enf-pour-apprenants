# PWA et recherche — v0.8.0

La PWA utilise le manifest et un service worker natif, généré après Vite sans nouvelle dépendance npm. Le shell est précaché avec ses imports statiques ; les modules séparés sont mémorisés à leur premier chargement. Le bouton d’installation n’est plus affiché dans le portail ; la capacité PWA reste disponible via les fonctions natives du navigateur, lorsque compatibles. HTTPS (ou localhost) est nécessaire. Le service worker est enregistré uniquement dans les builds de production. Les icônes typographiques ENF provisoires ne constituent pas le logo officiel : le fichier raster du logo dans le dépôt doit être vérifié/remplacé avec une source autorisée.

## Hors connexion
Les requêtes GET JSON anonymes sur une liste explicite de collections publiques sont réseau d'abord. Le cache de secours est limité à 80 réponses de 512 Kio maximum, pendant 24 heures. Le cache est invalidé lors d'un changement de version ; une réponse 401/403/404 invalide le cache public. Une copie hors ligne peut néanmoins contenir une publication retirée depuis la dernière connexion : un avertissement indique la date de consultation. Aucun fichier PDF, pièce jointe, token, contribution, signalement, journal ou réponse authentifiée n'est mis en cache par le service worker. Aucune soumission en arrière-plan. L'API publique utilise un client PocketBase sans persistance de jeton. Les administrateurs doivent disposer d'une connexion. Le mode hors connexion suppose le même domaine API et frontend, comme le déploiement Docker prévu. Les pages jamais chargées peuvent être indisponibles. L'actualisation de la PWA est proposée lorsqu'un nouveau worker attend ; sauvegarder son travail avant de recharger.

## Recherche
Recherche accessible depuis l'en-tête et le menu. Cours et enseignants, métadonnées des supports, consignes des TP, communiqués. Filtrage par promotion, sauf communiqués généraux. Jusqu'à 12 résultats par catégorie ; la recherche n'indexe pas le texte interne des PDF. Les cours/enseignants, TP et annonces réutilisent les listes existantes ; les supports utilisent une recherche serveur paginée. En mode hors ligne seuls les résultats déjà mémorisés sont accessibles.

## SEO
Métadonnées générales et titres des modules, liens hash partageables. Pas de SSR, sitemap de fiches ni aperçu social individuel : ces fonctionnalités dépassent le MVP.

## Recette manuelle
Tester Chrome Android et Safari iOS sur HTTPS : installation, icônes, navigation, thème, recherche, coupure réseau après consultation, cache expiré, rétablissement de connexion et actualisation de version. Vérifier les comptes staff en ligne et les erreurs hors connexion. Les tests Node simulent le service worker ; ils ne remplacent pas les tests sur appareils réels.

Les fiches de cours, supports, TP et communiqués disposent de boutons de partage, de copie du lien et de partage WhatsApp. Le test d'intégration smoke-pwa vérifie les fichiers effectivement servis par Docker.
