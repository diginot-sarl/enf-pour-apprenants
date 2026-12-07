# Informations académiques — lot 5

## Horaires
Sept périodes et 128 créneaux (32 jours de cours × 4 créneaux) du PDF Cycle A, Tronc commun de base, pages 1–7. Source : horaires du 5 novembre au 18 décembre 2026. Les créneaux et pauses sont transcrits ; les heures sont conservées en UTC et affichées en Africa/Kinshasa. Local : Nouveau bâtiment / RC. La page 3 indique jeudi 18/11 après mercredi 18/11 ; le jeudi 19/11 est retenu suivant l'en-tête de la semaine. Les activités des 2–4 novembre sans créneaux précis ne sont pas encodées. Les noms des enseignants sont repris du catalogue initial (à confirmer), et les mentions de fin de cours du PDF ne sont pas transformées en statuts de cours. Le PDF institutionnel n'est pas committé au dépôt public ; un superutilisateur autorisé peut le joindre via le champ original_file. Les séances d'un horaire retiré ou en brouillon ne sont pas visibles publiquement.

## Travaux pratiques
Chaque TP appartient à un cours, avec enseignant facultatif associé au cours, consignes, date/heure de remise, type individuel/collectif/non précisé, modalités de remise et pièces jointes. Les échéances sont calculées à la consultation, pas stockées comme statuts périssables. Aucun dépôt de devoirs ni cotation.

## Communiqués
Audience générale ou une liste de promotions ; filtres publics de consultation, pas un contrôle d'accès par appartenance à une promotion (portail sans compte). Catégorie, source, date, épinglage et pièces jointes. Un communiqué publié est publiquement partageable même si son audience est ciblée. Aucun communiqué ou TP fictif en production. La capture WhatsApp historique ne suffit pas pour republier un fichier officiel ; attendre le document autorisé.

## Administration
À ce stade, les écritures passent par les superutilisateurs de PocketBase. Les collections sont verrouillées côté API pour les visiteurs. Les validations métier garantissent la cohérence des dates, des cours avec la promotion de l'horaire, des enseignants avec le cours du TP et du périmètre des annonces. Éviter de réaffecter un cours ayant déjà des séances à une autre promotion ; la gestion stricte des modifications de référentiel sera consolidée au backoffice. Les fichiers restent protégés par les règles de visibilité.

## Vérifications
Les tests CI utilisent un superutilisateur temporaire et des enregistrements éphémères. Ne pas lancer les tests destructifs sur la production. Les tests frontend vérifient les dates et échéances dans le fuseau de Kinshasa.

## Contrôle de recette v0.9.0
Relecture visuelle des sept pages du PDF original : les paires matin/après-midi et les quatre créneaux journaliers correspondent aux 32 journées de cours (128 créneaux). Le jeudi 18/11 indiqué sur la page 3 reste une incohérence source ; le jeudi 19/11 est retenu et signalé. Les activités du 2 au 4 novembre ne comportent pas d'heures de séance ; elles restent hors de la transcription horaire. L'enseignant de droit administratif n'est pas précisé. Les intitulés abrégés ont été développés pour la lecture, sans changer les matières ; les noms et horaires doivent toujours être confirmés par l'établissement avant diffusion officielle.
