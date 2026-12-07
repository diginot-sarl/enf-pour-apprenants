# Contributions et modération — lot 6

Les visiteurs utilisent /api/enf/contribute (multipart, payload JSON, consent=yes, un fichier facultatif sauf pour les supports) et /api/enf/report. Les écritures directes sur les collections métier et les collections privées restent verrouillées. Les règles de lecture des contributions, politiques, signalements et journaux sont réservées aux comptes users admin/moderator et superutilisateurs. L'identité facultative du contributeur n'est pas publiée. Limite : 25 Mio et un fichier par proposition, PDF, images JPEG/PNG/WebP et Office Open XML. Pour des fichiers multiples, soumettre séparément ou utiliser l'administration. Les extensions anciennes Office ne sont pas ouvertes au téléversement anonyme.

## Politiques initiales
- resource : auto (uniquement fichier analysé avec résultat sain)
- assignment : auto (sans fichier ou fichier analysé)
- schedule : manual
- announcement : manual
- correction : manual (toujours traitée manuellement, jamais de modification automatique du référentiel)

Les administrateurs peuvent changer chaque politique en auto/manual/disabled via POST /api/enf/policy/{kind} avec {"mode":"manual"}. Les modérateurs ne peuvent pas modifier les politiques. Les validations de contenu ne sont pas une attestation institutionnelle. L'auto-publication d'un texte ne vérifie pas son exactitude.

## Fichiers
Le serveur calcule SHA-256 à partir du flux binaire avec sha256sum (inclus dans Alpine/BusyBox). Pour Windows utiliser Docker, ou fournir sha256sum dans PATH ; ce lot n'est pas validé en natif Windows. La collection impose taille et MIME. Les fichiers des propositions sont protégés. ENF_SCAN_FILES=1 active une analyse via clamscan --no-summary - si le binaire et les signatures à jour sont présents. Le scanner n'est PAS livré dans l'image actuelle ; un échec d'analyse rejette l'upload. Sans scanner, aucune pièce jointe ne peut être auto-publiée : l'opérateur doit faire un contrôle externe avant de confirmer file_reviewed=true. L'activation réelle de l'antivirus en production et la gestion des fichiers en quarantaine restent des prérequis de mise en service publique. Ne jamais considérer le type MIME ou l'empreinte comme un antivirus. Les fichiers ne sont pas exécutés côté serveur.

Le contrôle anti-abus s'appuie sur le rate limiter PocketBase (5 soumissions et 5 signalements par minute selon IP). Configurer le proxy de confiance Dokploy avant production, sans faire confiance aux en-têtes fournis directement par Internet. Prévoir des quotas de stockage et une politique de purge des contributions et fichiers refusés avant publication générale.

## Modération technique (interface personnalisée au lot 7)
Authentifier un compte staff via PocketBase. Ne jamais embarquer un token superutilisateur dans le frontend. Les routes acceptent le token Authorization.
- GET /api/collections/contributions/records : file d'attente et historique
- POST /api/enf/moderate/{id} : {"action":"approve","file_reviewed":true} après contrôle externe, ou {"action":"reject","reason":"..."} ; resolve pour correction traitée manuellement
- POST /api/enf/report/{id} : {"status":"resolved","reason":"..."} ou rejected
- POST /api/enf/withdraw/{collection}/{id} : {"reason":"..."}
- GET /api/collections/moderation_logs/records : journal
- POST /api/enf/policy/{kind} : admin seulement

Une proposition d'horaire crée une nouvelle période avec séances structurées. Une période identique existante ne sera pas écrasée : une proposition de correction doit être traitée manuellement. Les corrections ne modifient jamais directement les données. Une publication qui échoue en mode auto conserve la proposition en attente.

Les tests smoke-contributions.mjs sont destinés à la base CI jetable exclusivement. Aucun document d'apprenant n'est committé.
