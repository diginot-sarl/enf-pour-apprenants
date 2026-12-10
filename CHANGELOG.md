# Historique

## 1.4.4 — Informations légales
- Retrait de la carte de consentement Analytics de l’accueil et de la sélection de promotion.
- Page Conditions d’utilisation et politique de confidentialité, accessible sans promotion depuis les liens existants et le guide.
- Statistiques internes par défaut inchangées ; choix Google Analytics uniquement dans la page juridique, refus antérieurs et signaux de confidentialité conservés.

## 1.4.3 — Accueil illustré
- Carte de bienvenue avec photo réelle ENF fournie, titre, promotion et recherche regroupés.
- Image WebP locale optimisée (640 × 427, 11 050 octets), voile contrasté et cadrage responsive ; raccourcis conservés sous la carte.

## 1.4.2 — Backoffice responsive
- Header administratif fixe, déconnexion accessible et menu burger mobile avec panneau latéral modal.
- Navigation regroupée, menu indépendant du défilement sur ordinateur, contenu accessible immédiatement.
- Fermeture du menu par navigation, bouton, clic extérieur, Échap et passage en mode desktop ; focus géré par le dialogue natif.

## 1.4.1 — Instrument Sans
- Nouvelle police variable Instrument Sans, hébergée localement, pour le portail, le backoffice et les pages statiques de production.
- Correction du test navigateur de transferts après la migration shadcn Select.

## 1.4.0 — Navigation et formulaires
- Promotion affichée sous le titre d’accueil et recherche tronquée sur une ligne.
- Chargement initial ENF au lieu du texte HTML transitoire ; contenu alternatif sans JavaScript conservé.
- Sélecteurs Radix/shadcn dans le portail et l’administration ; sélections multiples adaptées avec cases à cocher.
- Action d’installation PWA si le navigateur émet beforeinstallprompt ; aucun popup forcé.

## 1.3.9 — Mage Icons
- Remplacement intégral du rendu Bootstrap Icons par les SVG Mage locaux (licence Apache 2.0).
- Icônes remplies et couleurs sémantiques pour les raccourcis, rubriques, navigation et cartes ; actions secondaires sobres.
- Suppression de la dépendance Bootstrap Icons et du paquet dans le lockfile, sans nouvelle dépendance ni appel CDN.
- Tests de rendu et budget de performance conservés.

## 1.3.8 — Identité ENF et performances
- Icônes PWA officielles PNG/SVG, splash ENF sans délai artificiel et guide public harmonisé.
- Modules accueil, confidentialité et à propos chargés à la demande ; requêtes d’accueil différées hors écran.
- Bootstrap Icons SVG individuels, suppression des polices d’icônes, portrait lazy.
- Recherche limitée à la catégorie sélectionnée, filtrage serveur des communiqués, réutilisation courte des listes publiques.
- Cache HTTP des ressources statiques versionnées, contrôle de taille JS/CSS au build et rapport CI.

## 1.3.7 — Firebase Analytics
- Google tag du flux Firebase enf-apprenants, pages SPA normalisées, événements métier sans données pédagogiques.
- Consentement facultatif, aucun chargement Google avant accord, exclusion des routes privées, DNT/GPC et opt-out respectés.
- Statistiques internes SQLite conservées ; Umami abandonné. Aucun paquet npm supplémentaire.

## 1.3.6 — Header mobile compact
- Logo, titre, promotion et actions alignés sur une rangée, texte adaptable sans chevauchement.
- Boutons de 44 px minimum, navigation et header desktop conservés.
- Test navigateur de géométrie sur 320, 360, 390, 768 et 1366 px.

## 1.3.5 — Footer épuré
- Notice de fréquentation et préférence de confidentialité déplacées dans une page dédiée, accessible sans choix de promotion.
- Collecte et tableau de bord inchangés ; la page Confidentialité elle-même n’est pas mesurée.

## 1.3.4 — Fréquentation du site
- Mesure interne SQLite, visites estimées et pages vues, rubriques et évolution quotidienne.
- Tableau de bord administrateur et page détaillée avec périodes 1/7/30/90 jours.
- Identifiant temporaire de session, choix de désactivation, DNT/GPC, rétention 90 jours.
- Umami reste indépendant et non connecté ; aucune statistique historique importée.

## 1.3.3 — Référencement naturel
- HTML initial descriptif et guide public indépendant de JavaScript.
- Métadonnées, canonical, Open Graph, Twitter Cards, données structurées WebSite/WebPage, robots.txt et sitemap.
- Directives noindex pour API et console, titres de navigation, liens hash conservés.
- Documentation Search Console et recommandation analytics Umami ; aucune collecte activée.

## 1.3.2 — Pièces jointes groupées
- Jusqu’à cinq fichiers pour les TP, communiqués, horaires et corrections ; 25 Mio cumulés par contribution.
- Une seule publication par TP, communiqué ou horaire ; corrections et fichiers privés réservés à la modération.
- Contrôle individuel, affichage public et téléchargement individuel en modération ; préservation des horaires historiques.
- Correctif de publication des TP sans texte avec fichiers.

## 1.3.1 — Contributions TP et communiqués simplifiées
- TP : pièce jointe obligatoire pour les contributions publiques, suppression des champs consignes et modalités du formulaire public.
- Communiqué : contenu facultatif si document joint ; refus des contributions vides.
- Migration non destructive, affichage des anciens textes uniquement lorsqu’ils existent.
- Correction du sélecteur de cours du test navigateur de reprise des transferts.

## 1.3.0 — Transferts multiples reprenables
- Sélection de 10 supports par cours et file globale, progression individuelle, pause/reprise.
- Persistance des fichiers en IndexedDB et sessions privées serveur, morceaux de 1 Mio.
- Contrôle et publication distincts par fichier, quotas et expiration de 24h.
- Migration additive upload_sessions ; conservation des collections existantes.

## 1.2.3 — Consultation des PDF et téléversement
- Champ fichier personnalisé en français : nom, taille, remplacement, retrait et validation locale.
- Suppression de l’icône décorative du détail de cours.
- Lecteur PDF dédié plein écran, retour, téléchargement et ouverture externe ; respect de la promotion.
- Aucun changement du backend ou des dépendances.

## 1.2.2 — Contributions simplifiées
- Formulaire unique sans étapes, intitulé facultatif et généré côté serveur.
- Source et nom regroupés dans les informations complémentaires.
- Messages distincts pour fermeture globale et catégorie désactivée.
- Contrôles des fichiers, consentement, quotas et modération inchangés.

## 1.2.1 — Correctif de démarrage
- Suppression du refetch prématuré au montage de WelcomePage (Redux Toolkit #38).
- Actualisation des promotions via dispatch initiate, y compris lors du retour explicite à la sélection.
- Protection globale du rendu et test navigateur démarrage à froid, API indisponible puis nouvelle tentative.
- Métadonnée mobile-web-app-capable ajoutée. Aucun changement PocketBase.

## 1.2.0 — Identité et finition visuelle
- Logo ENF fourni et favicon arrondi, portrait du concepteur, présentation et signature.
- Promotion et changement intégrés à l’en-tête, cartes colorées, calendrier repensé, icônes Bootstrap Icons 1.13.1.
- Correction de la largeur des icônes de cours et de la sélection de promotion lors des tests navigateur.
- Aucune migration PocketBase.

## 1.1.0 — Refonte de l’espace apprenants
- Écran d’entrée obligatoire, choix explicite de la promotion mémorisé.
- Navigation publique horizontale, barre mobile, thème clair exclusif.
- Accueil orienté supports et contenus, recherche, liste/grille, horaires adaptés.
- Contrôle des fiches selon la promotion ; changement possible pour les liens directs.
- Contribution en trois étapes ; PWA conservée sans bouton d’installation.

## 1.0.0 — Première livraison fonctionnelle
- Verrou npm versionné et npm ci obligatoire.
- Vérification des dépendances de production, rapport d'audit complet.
- Test de l'image de production, du scanner installé et du refus des fichiers sans signatures.
- Guide utilisateur, notes de livraison et publication GitHub conditionnée à la CI.
- La recette opérationnelle sur VPS reste obligatoire avant ouverture publique.

## 0.9.0 — Lot 9 (CI réussie : 47945935706)
- Logo ENF extrait de nouveau du document source ; icône PWA provisoire distincte.
- Quotas globaux de soumissions et quarantaine, anti-doublons et purge auditée.
- Profil de production Dokploy avec ClamAV et contributions fermées par défaut.
- Contrôle des séances qui se chevauchent ; correction toujours manuelle.
- Préparation sauvegarde et recette de production.

## 0.8.0 — Lot 8 (CI réussie : 47942350551)
- PWA native, manifest et icônes d'installation provisoires.
- Cache public réseau d'abord, expirant et borné ; aucun cache privé ni fichier.
- Avertissement de données anciennes, installation et mise à jour explicite.
- Recherche globale par promotion et chargement différé des pages.
- Métadonnées et titres, gestion des erreurs de chargement hors connexion.
- Tests de politique de cache et dimensions des icônes.

## 0.7.0 — Lot 7 (CI réussie : 47938982554)
- Connexion staff distincte du portail public, droits admin/modérateur côté serveur.
- Tableau de bord, gestion académique et contenus, import de supports, pièces jointes.
- File de modération, signalements, paramètres et journal des actions.
- Correctif du traitement des contributions sans fichier.
- Tests de permissions staff.

## 0.6.0 — Lot 6 (CI réussie après correctif : 47938232891)
- Correction du filtrage des communiqués ciblés ; CI du socle lot 5 réussie (47923508619).
- Soumissions publiques typées, fichiers privés, contrôle serveur et empreinte SHA-256 brute.
- Politiques de validation par type, publication transactionnelle, approbation/rejet et traitement des corrections.
- Signalements, retrait journalisé et interfaces publiques.
- Automatisation des fichiers uniquement si scanner opérationnel ; sinon contrôle manuel obligatoire.
- Tests d’intégration des parcours de modération.

## 0.5.0 — Lot 5
- Horaires jour/semaine et séances par cours, heure de Kinshasa.
- Sept périodes et 128 séances du PDF ENF, sans fichier institutionnel committé.
- TP, modalités de remise, échéances et annexes protégées.
- Communiqués généraux/ciblés, catégories, épinglage, pièces jointes.
- Accueil et fiches de cours connectés aux nouveaux modules.
- Tests de cohérence, visibilité et dates.

## Correctif 0.4.0
- Corrige TS2322 : option download booléenne dans le SDK PocketBase.
- CI réussie : run 47921973447.

## 0.4.0 — Lot 4
- Bibliothèque par promotion, filtres, recherche et pagination.
- Supports récents, supports par cours et fiches partageables.
- Fichiers protégés, aperçu PDF natif, téléchargement et partage WhatsApp.
- Import administratif avec SHA-256 et unicité par cours ; aucun upload anonyme.
- Tests de permissions, publication, retrait et doublons.

## 0.3.0 — Lot 3 (CI réussie : run 47920175154)
- Sélection de promotion persistante et filtres année/cycle.
- Catalogue par promotion, recherche et fiches de cours reliés à PocketBase.
- Référentiel initial et gestion via console PocketBase.
- Écritures publiques toujours verrouillées.

## 0.2.0 — Lot 2 (CI réussie : run 47919282595)
- Identité ENF pour apprenants avec logo issu du document fourni, en attente de fichier HD.
- DM Sans auto-hébergée, tokens shadcn/ui, thèmes clair, sombre et système persistants.
- Navigation publique, mobile et structure administrative non opérationnelle.
- Accueil, raccourcis, états vides, chargement, erreurs et composants partagés.
- Aucune donnée pédagogique fictive ni écriture publique.
- Tests de configuration et de navigation ; compilation et intégration par CI.

## 0.1.0 — Lot 1
- Initialisation Git, React/TypeScript, Redux Toolkit, RTK Query, Tailwind et SDK PocketBase.
- Migrations du référentiel académique et verrouillage des comptes.
- Docker, Compose, documentation et tests de démarrage.
- Vérifications GitHub Actions réussies (run 47918119228).

## Correctif de sécurité 1.0.1
Vite 7.3.8, tar 8.1.5 (override transitif), verrou npm régénéré, audit complet bloquant les vulnérabilités élevées. Aucun changement fonctionnel.
