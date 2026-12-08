# « Ta vie si… » : vidéos automatiques en 3D (dossier `metier-ia`)

## Nouveauté : rendu en vraie 3D
Les vidéos sont maintenant rendues en **vraie 3D** (three.js) : décors, personnages, animaux, objets, lumières et ombres.
- **3 styles au choix** avec la variable `STYLE_3D` : `cel` (défaut, 3D avec contours BD), `jouet` (figurines 3D douces),
  `diorama` (pièce vue d'en haut comme une maquette, sur fond dégradé).
- **26 décors 3D**, personnages 3D avec 18 actions, 6 humeurs, 8 tenues, 10 coiffures et accessoires, animaux 3D
  (chat, chien, pigeon), robot IA, 40 objets 3D (tenus en main, posés, en pluie, en orbite, jetés), émotions 3D au-dessus de la tête.
- L'habillage ne change pas : compteur, cartes de chiffres, succès débloqués, sous-titres, bruitages, musique.
- L'ancien rendu 2D reste disponible en secours avec la variable `RENDU` = `2d`.

## Comment GitHub fabrique une vidéo (3 étapes)
1. **preparer** : Claude écrit et vérifie le script, ElevenLabs fait la voix, le programme mixe le son et prépare le plan d'animation.
2. **rendre** : la vidéo est découpée en **4 morceaux rendus en même temps** sur 4 machines (la 3D sans carte graphique est lente :
   environ 10 à 15 minutes par morceau).
3. **assembler** : les morceaux sont recollés, le son est ajouté, la vidéo part sur Telegram et l'historique est mis à jour.
Compte environ 20 à 25 minutes entre le lancement et la réception sur Telegram.

**Dépôt public conseillé** : sur un dépôt public, les minutes GitHub sont gratuites et illimitées. Sur un dépôt privé, la 3D
consomme environ 55 minutes par vidéo (forfait gratuit : 2 000 minutes par mois). Tes clés restent cachées dans les secrets.
Les fichiers intermédiaires sont effacés au bout d'un jour ; la vidéo finale n'est envoyée que sur Telegram.

---


4 formats qui tournent automatiquement, une vidéo après l'autre :
| Format | Code | Exemple | Compteur |
|---|---|---|---|
| Ton métier face à l'IA | `metier-ia` | « Tu es comptable… » | ÂGE 25 → 35 (2025 → 2035) |
| Ta vie selon ton salaire | `salaire` | « Tu gagnes le SMIC… » | ÂGE 25 → 65 |
| Ta vie si tu arrêtes… | `arrete` | « Tu arrêtes la cigarette… » | MINUTE → HEURE → JOUR → AN |
| Ta vie si tu épargnes… | `epargne` | « 50 € par mois dès 20 ans… » | ÂGE départ → 65 |
| Ta vie si… (absurde) | `absurde` | « Ton chat paie la moitié du loyer… » | libre (JOUR, CROQUETTES…) |

Par défaut, **seul le format absurde** est produit. Les formats sérieux restent disponibles : lance-les à la main
(Run workflow → choix du format), ou réactive-les avec la variable `ROTATION` (ex. `metier-ia,salaire,arrete,epargne`). Ses chiffres sont toujours visiblement inventés et marqués « statistique 100 % inventée ».

Pour l'épargne, les montants sont **calculés exactement par le programme** (intérêts composés), et Claude ne fait que les raconter.
Pour la santé et l'argent, Claude utilise une banque de chiffres sourcés (Tabac info service, INSEE, service-public.fr…),
et un deuxième passage vérifie tout.

## Choisir les formats
- Par défaut, seul le format `absurde` tourne. Variable `ROTATION` pour choisir d'autres formats.
- Variable `ROTATION` : la liste des formats actifs, séparés par des virgules. Exemple : `metier-ia,arrete` pour n'alterner qu'entre ces deux-là.
- Lancement manuel : dans **Run workflow**, choisis le format et, si tu veux, un sujet précis.
- Les sujets de chaque format sont dans `data/sujets/` (un fichier par format). Ajoute ou retire des lignes librement.
  Pour l'épargne, chaque ligne s'écrit `montant|âge de départ|taux` (ex. `100|20,30|5` compare un départ à 20 et à 30 ans).

---

Détails du format « Ton métier face à l'IA » :

Une vidéo TikTok verticale de 60 à 70 secondes dans le style de ta vidéo de référence. Le spectateur suit **sa propre carrière**
de 2025 (25 ans) à 2035 (35 ans), avec un compteur d'âge, l'année, des cartes de chiffres sourcés, des « succès débloqués »
façon jeu vidéo, un robot IA (gentil ou menaçant) et des sous-titres où le mot prononcé est surligné en rouge.
La vidéo terminée arrive **sur Telegram**, comme pour tes autres projets.

## Ce que fait le programme
1. Il choisit le format suivant dans la rotation, puis un sujet dans `data/sujets/`. Quand une liste est épuisée, Claude en propose de nouveaux.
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
- `STYLE_3D` : `cel` (défaut), `jouet` ou `diorama`.
- `RENDU` : `3d` (défaut) ou `2d` (ancien rendu, plus rapide, en un seul morceau).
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
- `data/sujets/` : les listes de sujets, un fichier par format.
- `data/historique.txt` : les métiers déjà publiés, mis à jour automatiquement.
- `data/demo*.json` : un script d'exemple par format. Pour tester sans Claude : `python pipeline/main.py --demo data/demo_absurde.json`.
- `src/3d/` : le moteur 3D (personnages, animaux, objets, décors, caméras). `src/` : l'habillage commun et l'ancien moteur 2D.
- `src/` : le moteur d'animation (décors, personnages, robot, cartes, sous-titres).
- `pipeline/` : script Claude, vérification, voix, sons, plan d'animation, envoi Telegram.

## Ce que Claude peut mettre en scène
- **26 décors** : toits (de Paris), pole_nord, bureau, open_space, reunion, rue, agence, appartement, villa (piscine), cuisine, chambre, cafe, restaurant, banque,
  parc, metro, aeroport, tabac, salle_sport, serveurs, formation, magasin, hopital, usine, chantier, plage (jour ou nuit).
- **40 objets animés** (dont frigo, caddie, baguette, chaussette) (cigarette qui fume, billets, pièces qui tournent, téléphone avec notifications, café fumant, cœur qui bat,
  poumons qui respirent, réveil qui sonne, voiture, valise, facture « À PAYER »…). Ils peuvent être tenus en main, flotter à côté,
  apparaître en gros plan, être barrés (interdit), tomber du ciel en pluie, tourner autour de la tête ou être jetés.
- **18 actions** : marcher, courir, sauter, danser, célébrer, applaudir, saluer, montrer du doigt, téléphoner, boire, taper au clavier,
  réfléchir, tousser, dormir, pleurer, être choqué, être abattu…
- **Effets** : pluie, neige, cœurs, étoiles, fumée, orage. **Caméra** : gros plan sur le visage, recul, travelling, secousse.
- **Transitions** : glissé, cercle, zoom, rideau, flash, coupe.
- **Personnages** : 8 tenues (dont hoodie et costume), 10 coiffures, accessoires (casquette, bonnet, écouteurs, boucles d'oreilles),
  ombrage en volume. **Animaux** : pigeon, chat, chien, comme compagnon ou comme personnage principal (« tu es un pigeon »).
- **Objets vivants** : n'importe quel objet peut avoir des yeux et une bouche (le frigo qui juge, le réveil qui démissionne).
- **Profondeur 3D** : le décor est au fond (avec une légère brume), les personnages au milieu, et des éléments flous au premier plan.
  La caméra tourne et avance dans cet espace, donc chaque plan bouge à sa propre vitesse.


## Conseil TikTok
Active l'étiquette « contenu généré par IA » à la publication, comme sur la vidéo de référence.
