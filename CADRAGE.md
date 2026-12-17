Cadrage : sauvegarde versionnée des favoris Chrome vers GitHub

> Ouromark - contraction d'ouroboros (le serpent qui se mord la queue) et de bookmark, pour un favori qui sauvegarde les favoris

1. Objectif et principe

Ne plus jamais perdre ses favoris Chrome et en garder l'historique, sans extension et sans serveur.

L'outil est une page HTML autonome stockée dans un favori (une adresse data:). Quand tu cliques dessus, elle envoie une version nettoyée de ton export de favoris dans ton dépôt GitHub privé. Chaque sauvegarde crée un commit, donc l'historique Git devient l'historique de tes favoris. Le projet est open source et il n'y a rien à héberger.

2. Ce qui est acquis (prototype du 16/12)
Une page data: s'ouvre bien depuis un favori.
Elle peut appeler l'API GitHub, sans token comme avec.
Elle peut lire un fichier d'export choisi avec le sélecteur de fichier.
Contraintes constatées :
La page n'a pas d'origine propre, donc pas de localStorage : elle ne retient rien d'une ouverture à l'autre.
Chrome ne la considère pas comme sécurisée : pas d'API presse-papiers, pas d'accès direct aux fichiers.
Chrome bloque son ouverture depuis une page web. L'installation doit donc passer par un glisser-déposer dans la barre de favoris.
Pistes écartées :
Bookmarklet javascript: : il n'a pas accès aux favoris.
chrome://bookmarks : a accès aux favoris, mais n'autorise aucun appel réseau et n'exécute pas de bookmarklet.
about:blank ouvert par un script : hérite des risques de la page qui l'ouvre.
3. Périmètre de la V1

Inclus

Un installeur : une page qui génère le favori déjà configuré (dépôt + profil).
La sauvegarde : tu déposes l'export, l'outil le nettoie, affiche un aperçu, puis crée le commit dans le dossier du profil.
Plusieurs profils : un favori par profil, chacun écrit dans son propre dossier du dépôt.
La restauration, documentée mais faite depuis l'interface GitHub (pas dans l'outil).
La documentation d'installation : créer le dépôt, créer le token, installer le favori.

Hors V1

Historique et téléchargement des versions dans l'outil.
Résumé détaillé des changements, comparaison entre deux versions.
Restauration d'un seul dossier.
Rappel de sauvegarde.
Sauvegarde automatique (il faudrait une extension).
Navigateurs autres que Chrome sur ordinateur.
4. Parcours

Installation (une fois par profil)

Créer un dépôt privé, en cochant « Add a README ».
Créer un token fine-grained limité à ce dépôt, avec le droit Contents : Read and write et une expiration. Le ranger dans ton gestionnaire de mots de passe.
Ouvrir l'installeur et renseigner le dépôt (compte/nom) et le profil (perso, pro…).
Glisser le favori généré dans la barre, par exemple « 💾 Sauvegarde perso ».

Sauvegarde

chrome://bookmarks → ⋮ → Exporter les favoris.
Cliquer sur le favori « 💾 Sauvegarde perso ».
Coller le token.
Déposer le fichier exporté.
Vérifier l'aperçu : nombre de favoris et de dossiers, ou « identique à la dernière sauvegarde ».
Cliquer sur Push : le commit est créé et l'outil affiche un lien vers lui sur GitHub.

Restauration (via GitHub en V1)

Dans le dépôt, ouvrir perso/bookmarks.html → History, puis choisir une version.
La télécharger avec le bouton Raw / Download.
chrome://bookmarks → ⋮ → Importer les favoris.
Chrome range l'import dans un dossier séparé : il faut le remettre en place à la main.
5. Format dans le dépôt
mes-favoris/           ← dépôt privé de l'utilisateur
├── README.md
├── perso/bookmarks.html
└── pro/bookmarks.html
Le fichier garde le format d'export de Chrome, mais nettoyé :
sans dates ni icônes ;
une ligne par favori, avec une indentation fixe ;
l'ordre d'origine est conservé ;
encodage UTF-8.
Ce fichier unique joue deux rôles : ses différences entre versions sont lisibles sur GitHub, et il s'importe tel quel dans Chrome.
Pas de commit si le contenu n'a pas changé.
Message de commit du type perso · 1 234 favoris · 2026-12-16 17:50.
Le favori de l'outil lui-même (environ 12 Ko d'adresse) est retiré de la sauvegarde.
6. Architecture
Une seule page source (HTML, CSS et JS dans le même fichier), sans aucune dépendance. Elle ne contacte rien d'autre que api.github.com.
L'installeur contient cette page en modèle. Il y insère la configuration (dépôt, profil, branche), l'encode en adresse data: et en fait un lien à glisser dans la barre.
La configuration n'a rien de secret, donc elle est stockée dans le favori. Le token n'y est jamais : il est saisi à chaque ouverture et ne reste qu'en mémoire de l'onglet.
Garde-fou : une politique de sécurité déclarée dans la page n'autorise les connexions que vers api.github.com. C'est une garantie vérifiable que le token ne part nulle part ailleurs.
Appels GitHub :
L'outil lit d'abord le fichier actuel, pour le comparer et récupérer son identifiant de version (sha).
Il écrit ensuite le nouveau fichier : un fichier écrit donne un commit.
Version affichée dans la page. Pour mettre à jour, on réinstalle le favori.
7. Open source et distribution
Dépôt public : la page source lisible, l'installeur, un script de build, la documentation et une licence.
Rien à héberger : l'outil vit dans le favori de chaque utilisateur, et ses données dans son propre dépôt privé. L'installeur peut être un fichier téléchargé depuis les Releases, ou une page GitHub Pages (statique, gratuite, rien à maintenir).
Confiance : code lisible, aucune dépendance, réseau limité à GitHub. N'importe qui peut décoder l'adresse du favori et vérifier qu'elle correspond à la source publiée.
Pas de mise à jour automatique, et c'est voulu : le code qui voit le token ne change jamais sans une action de l'utilisateur.
8. Limites connues
Sauvegarde manuelle : l'historique n'existe que les jours où tu penses à exporter. C'est la principale limite.
Le token est à recoller à chaque ouverture.
La restauration ajoute les favoris importés au lieu de remplacer les actuels : le rangement reste manuel.
L'outil dépend d'une règle de Chrome qui autorise l'ouverture d'une page data: depuis un favori. Si Chrome la change, la solution de repli est d'ouvrir la page en fichier local.
Chrome sur ordinateur uniquement : l'export de favoris n'existe pas sur mobile.
9. À valider en itération 1
Créer un vrai commit depuis la page data:.
Vérifier que la politique de sécurité déclarée dans la page est bien appliquée.
Générer le favori depuis l'installeur et le glisser dans la barre.
Importer dans Chrome le HTML nettoyé et vérifier que les dossiers sont conservés.
Tester un gros volume de favoris : au-delà de 1 Mo, l'API GitHub demande un autre mode de lecture.
Tester Edge et Brave (même moteur que Chrome, donc probablement OK), puis Firefox.
10. Décisions à confirmer
Un seul HTML nettoyé, au lieu de « fichier nettoyé + HTML régénéré ». La V1 n'a pas de restauration dans l'outil, donc personne ne pourrait régénérer le HTML. Ce format couvre les deux besoins.
Licence : MIT par défaut
Installeur : sur GitHub Pages
Navigateurs de la V1 : tous les navigateurs basés sur Chromium ?