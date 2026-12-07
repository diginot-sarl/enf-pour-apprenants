# Bibliothèque pédagogique — lot 4

Chaque support est un enregistrement avec un seul fichier et un seul cours. La promotion est dérivée du cours, jamais dupliquée. Les ressources sont indépendantes entre cours et promotions ; le même fichier peut être associé séparément à un autre cours. Catégories : syllabus, notes, slides, exercises, corrections, references, other. Taille maximale : 25 Mio.

## Import local par un superutilisateur

Créer un superutilisateur dans la console PocketBase, relever l'identifiant du cours, puis définir ENF_ADMIN_EMAIL et ENF_ADMIN_PASSWORD dans le terminal (ne jamais committer les identifiants). ENF_URL est optionnelle et vaut http://127.0.0.1:8090. Exemple :

```sh
node scripts/import-resource.mjs ID_DU_COURS "Notes de cours" notes /chemin/notes.pdf
```

Le script lit les octets, calcule SHA-256, renseigne la taille, le nom original et le type MIME présumé d'après l'extension. PocketBase contrôle la taille et le type de fichier. Le support est créé en brouillon ; un superutilisateur peut le publier après contrôle des droits et du contenu. L'option --publish est réservée à un document déjà contrôlé et autorisé. ENF_RESOURCE_SOURCE permet de préciser la source.

Une contrainte unique sur (course, checksum) rejette les doublons déclarés d'un même cours. Le calcul est effectué par le script d'import, pas par un hook serveur : les saisies directes en console doivent utiliser la vraie empreinte du fichier. Ne pas remplacer un fichier existant sans recalculer toutes ses métadonnées. Le contrôle serveur des contributions et l'analyse antivirus restent à mettre en place avant toute ouverture des téléversements au public (lot 6). Le script ne doit pas être exposé comme endpoint public.

## Lecture

Seuls les enregistrements published sont publics. Les fichiers sont protégés par la View API Rule. Un retrait bloque les nouvelles requêtes vers le fichier ; il ne peut pas supprimer les copies déjà téléchargées. Les PDF sont prévisualisés à la demande via le lecteur natif du navigateur, avec ouverture et téléchargement de secours sur mobile. Les autres formats sont téléchargeables. Le partage utilise une URL de fiche stable, jamais un jeton privé. Les liens externes comme supports et les pièces jointes multiples ne sont pas inclus dans ce lot ; créer un enregistrement par fichier.

Aucun support réel n'est fourni dans le dépôt public. Les fixtures de CI sont temporaires et ne sont pas livrées dans la base.

## Tests

npm test vérifie la construction des métadonnées d'import. Le test scripts/smoke-resources.mjs utilise un superutilisateur de CI éphémère et contrôle les brouillons, les doublons, la publication, le téléchargement et le retrait. Ne pas lancer ce test sur une base de production.
