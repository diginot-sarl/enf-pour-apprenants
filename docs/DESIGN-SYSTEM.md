# Design system — ENF pour apprenants

Logo ENF non redessiné, extrait raster du document d’horaires fourni, sur fond blanc dans les deux thèmes. Remplacer par fichier HD autorisé avant la production. Nom toujours affiché à côté. Site de référence : https://enf.gouv.cd/.

Couleurs de marque proposées : navy #172D40, bleu #167CC2, jaune #F5D522 et rouge #DE393E. Les accents nationaux sont limités à une ligne fine. Les tokens de surface, texte, bordure, focus et statut sont dans src/index.css. DM Sans Variable est installée via Fontsource et livrée avec les assets compilés.

Composants : Button, Card, Input, ThemeSelect, Brand, EmptyState, ErrorState, LoadingState. Hauteur des actions principales 44px, coins 8–12px, focus visible, respect de la préférence de mouvement réduit. Navigation mobile en bas, menu complémentaire, sidebar sur grand écran. Le thème système suit la préférence du navigateur et le choix manuel est mémorisé.

Les routes sont des liens hash partageables sans dépendance de routage supplémentaire. Le backoffice au lot 2 est un aperçu de navigation sans données privées ni fonctions d’écriture. L’authentification fonctionnelle et les permissions de gestion seront introduites avant toute activation des opérations admin. Aucune fausse donnée de cours n'est affichée.
