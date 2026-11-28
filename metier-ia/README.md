# « Ton métier face à l'IA » : vidéos automatiques (dossier `metier-ia`)

Une vidéo TikTok verticale de 60 à 70 secondes dans le style de ta vidéo de référence. Le spectateur suit **sa propre carrière**
de 2025 (25 ans) à 2035 (35 ans), avec un compteur d'âge, l'année, des cartes de chiffres sourcés, des « succès débloqués »
façon jeu vidéo, un robot IA (gentil ou menaçant) et des sous-titres où le mot prononcé est surligné en rouge.
La vidéo terminée arrive **sur Telegram**, comme pour tes autres projets.

## Ce que fait le programme
1. Il choisit un métier dans `data/sujets.txt`. Quand la liste est épuisée, Claude en propose de nouveaux.
2. Claude écrit le script et la mise en scène, puis **un deuxième passage vérifie les chiffres**. Les cartes n'utilisent
   que des chiffres réels et sourcés (FMI, OCDE, OIT, Forum économique mondial…). À partir de 2027, l'écran affiche « PROJECTION ».
3. **ElevenLabs** (en direct, sans fal.ai) lit le texte. Chaque mot est minuté pour caler les sous-titres et les animations.
4. Le programme ajoute des bruitages synthétisés (whoosh à chaque coupe, pop sur les cartes, « ding » des succès,
   buzzer des échecs) et une musique douce, sans aucun droit d'auteur.
5. **Remotion** anime tout en 1080 × 1920. Personnages, décors et robot sont dessinés en code (style vectoriel plat),
   donc il n'y a aucune image à générer et aucun coût d'image.
6. La vidéo, sa légende, ses hashtags et ses sources arrivent sur Telegram.

## Installation (une seule fois, environ 10 minutes)
Le plus simple est un **nouveau dépôt privé** (par exemple `tiktok-metier-ia`), comme pour les vidéos animées.
1. Sur la page du dépôt, cliquez sur **Add file**, puis **Upload files**. Faites glisser **le dossier `metier-ia` entier**, puis **Commit changes**.
2. Créez le workflow : **Add file**, puis **Create new file**. Comme nom, tapez exactement `.github/workflows/metier-ia.yml`.
   Collez le contenu du fichier `metier-ia.yml` fourni, puis **Commit changes**.
3. Dans **Settings**, puis **Secrets and variables**, puis **Actions**, ajoutez ces **secrets** :
   - `ANTHROPIC_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (les mêmes que tes autres projets) ;
   - `ELEVENLABS_API_KEY` : ta clé sur elevenlabs.io, dans Profile, puis API Keys.
     Elle doit avoir la permission « Text to Speech ».
4. Dans l'onglet **Variables** du même écran, ajoutez `VOIX_ELEVENLABS` avec l'ID de la voix choisie (voir plus bas).

## Premier essai
Onglet **Actions**, puis **Vidéo « Ton métier face à l'IA »**, puis **Run workflow**. Tu peux taper un métier ou laisser vide.
Comptez 8 à 15 minutes. La vidéo reste aussi téléchargeable 7 jours dans **Artifacts**.
Par défaut, deux vidéos sont fabriquées par jour (vers 7 h 40 et 17 h 20, heure de Paris). Modifie les lignes `cron` pour en changer.

## Retrouver la voix de la vidéo de référence
La voix de la vidéo envoyée est une voix d'IA masculine, jeune et expressive. Pour t'en approcher :
1. Sur elevenlabs.io, ouvre **Voices**, puis **Voice Library**. Filtre **Language : French**, **Gender : Male**, **Age : Young**.
   Écoute les voix de type « narrateur réseaux sociaux » et clique sur **Add to my voices**.
2. Copie l'**ID** de la voix (bouton « … », puis Copy voice ID) dans la variable `VOIX_ELEVENLABS`.
   Sans variable, le programme utilise la voix `j1qkMM79X5JLC4ZM86vA` que tu avais testée.
3. Si tu connais le nom exact de la voix utilisée par @respawn_fr, cherche-le directement dans la bibliothèque.

## Choisir la voix à l'oreille (mode test-voix)
Onglet **Actions**, puis **Run workflow**, puis choisis le mode **test-voix**. Tu reçois sur Telegram la même phrase lue de
plusieurs façons (modèles et réglages différents, plus la voix gratuite pour comparer). Chaque audio indique les valeurs
à recopier dans les variables GitHub. Pour comparer plusieurs voix, mets leurs IDs dans la variable `VOIX_A_TESTER`,
séparés par des virgules. Chaque test consomme environ 2 000 crédits ElevenLabs.
La légende de chaque vidéo sur Telegram indique aussi la voix réellement utilisée (🎙️).

## Réglages (variables facultatives)
- `REGLAGE_VOIX` : `expressif` (défaut, intonation vivante), `naturel` ou `stable` (plus posé, plus monotone).
- `VOIX_ELEVENLABS` : l'ID de la voix.
- `MODELE_VOIX` : `eleven_multilingual_v2` par défaut. `eleven_turbo_v2_5` est moins cher et plus rapide.
- `VITESSE_VOIX` : vitesse de la voix ElevenLabs, `1.0` par défaut (de `0.7` à `1.2`). Le débit est surtout ralenti par les pauses.
- `VITESSE_EDGE` : vitesse de la voix gratuite, `-4%` par défaut.
- `PAUSE_SCENES` : respiration entre deux scènes, en secondes (`0.4` par défaut).
- `PAUSE_PHRASES` : petite pause entre deux phrases d'une même scène (`0.15` par défaut).
- `VOLUME_MUSIQUE` : niveau de la musique, `0.022` par défaut. Elle baisse aussi automatiquement quand la voix parle.
- `MUSIQUE` : `auto` (tes fichiers du dossier `musique/`, sinon la musique générée), `generee` ou `aucune`.
- `MODELE_CLAUDE` : un autre modèle Claude.
- Sans clé ElevenLabs, le programme bascule sur la voix gratuite edge-tts (Remy).

## Fichiers utiles
- `data/sujets.txt` : la liste des métiers (un par ligne). Ajoute ou retire ce que tu veux.
- `data/historique.txt` : les métiers déjà publiés, mis à jour automatiquement.
- `data/demo.json` : un script complet d'exemple (comptable). Pour tester sans Claude : `python pipeline/main.py --demo data/demo.json`.
- `src/` : le moteur d'animation (décors, personnages, robot, cartes, sous-titres).
- `pipeline/` : script Claude, vérification, voix, sons, plan d'animation, envoi Telegram.

## Décors disponibles
bureau, open_space, reunion, rue, agence, appartement (jour ou nuit), serveurs, formation, magasin, hopital, usine, chantier, plage.

## Conseil TikTok
Active l'étiquette « contenu généré par IA » à la publication, comme sur la vidéo de référence.
