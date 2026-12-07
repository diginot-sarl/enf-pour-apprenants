# Backoffice — v0.7.0

Accès : /#/admin. Créer manuellement les comptes dans la collection users via la console PocketBase (rôle admin ou moderator, email et mot de passe fort). Pas d'inscription publique, pas de superutilisateur dans React. La session staff est distincte du client public, contrôlée au démarrage et vidée à la déconnexion. Les API vérifient les rôles côté serveur.

Admin : création/modification années, cycles, promotions, enseignants, cours, horaires, séances, TP, communiqués ; import de supports en brouillon ; modification des métadonnées, publication/retrait ; ajout de pièces jointes sur les contenus non publiés ; paramètres de modération. Modérateur : lecture, décisions de modération, signalements, retrait journalisé. Les deux consultent les journaux. Les suppressions définitives et changements de promotion d'un cours ne sont pas exposés. Les périodes d'horaires existantes sont verrouillées dans l'interface : créer une nouvelle période ou modifier les séances.

Les fichiers restent dans PocketBase. L'import direct et l'ajout d'une pièce jointe exigent un contrôle antivirus externe explicite si le scanner n'est pas configuré. Les supports sont importés en brouillon puis publiés après vérification. Pièces jointes : un fichier par opération, jusqu'à cinq pour TP/communiqués ; pour un horaire le PDF original est remplacé. Les comptes restent gérés via la console native ; aucune administration de comptes ou suppression définitive depuis React.

Le journal est alimenté par les routes métier ; les écritures effectuées directement par un superutilisateur dans la console native ne sont pas couvertes par ce journal applicatif. Aucun document réel ni secret de compte n'est versionné.
