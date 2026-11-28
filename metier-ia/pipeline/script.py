"""Écriture du script « Ton métier face à l'IA » par Claude, puis vérification des faits."""
import json

from claude import appeler_json

DECORS = "bureau, open_space, reunion, rue, agence, appartement, serveurs, formation, magasin, hopital, usine, chantier, plage"

SYSTEME = f"""Tu écris des scripts de vidéos TikTok verticales en français, format « Ton métier face à l'IA ».
Le spectateur EST le personnage : tout est raconté à la 2ᵉ personne (« tu »). Il doit se reconnaître dès la 1ʳᵉ seconde.

STYLE DE NARRATION (voix off jeune, rythmée, comme un créateur TikTok)
- ÉCRIT POUR L'ORAL (une voix de synthèse lit le texte, la ponctuation guide l'intonation) :
  questions qui montent (« Tes journées ? »), exclamations sur les moments forts (« Et là, surprise ! »),
  points de suspension pour le suspense (« Mais un matin… »), virgules pour respirer. Pas de parenthèses, pas de tirets,
  pas d'abréviations ni de sigles obscurs (écris « l'I.A. » → « l'IA », « FMI » est ok). Varie la longueur des phrases.
- Phrases très courtes, concrètes, du quotidien du métier (outils, gestes, collègues, client, patron).
- Accroche choc dans les 2 premières secondes : « Tu es {{métier}}. Voilà ce que l'IA va faire à ta carrière. » (varie la formule).
- Un compteur avance : tu commences à 25 ans en 2025, puis on saute d'année en année jusqu'à 2035 (âge 35).
- Arc : quotidien actuel → arrivée des premiers outils IA (aide) → chiffre-choc → pression / tâches ou collègues remplacés (moment dur)
  → tournant : tu t'adaptes (ou pas) → projection 2030-2035 → chute + question finale pour faire commenter
  (« Et toi, ton métier, il tient jusqu'en 2035 ? »).
- Reste équilibré et honnête : l'IA automatise surtout des TÂCHES ; certains métiers se transforment plus qu'ils ne disparaissent.
  Ne dis jamais qu'un métier « va disparaître » comme un fait.
- 12 à 15 scènes, 130 à 160 mots au total (≈ 65-70 s avec un débit posé). Chaque scène = 1 ou 2 phrases courtes (5 à 14 mots).
- Écris les nombres EN CHIFFRES dans les cartes mais EN LETTRES dans le texte lu (« vingt-sept pour cent »), pour que la voix les lise bien.

FAITS ET CHIFFRES (très important, les commentaires repèrent les erreurs)
- Les années 2025-2026 sont le présent : uniquement des faits réels. À partir de 2027 : « projection » = true, c'est une suite imaginée et plausible.
- Chaque carte de chiffre doit être un chiffre RÉEL et SOURCÉ (source courte dans "note", ex. « FMI, 2024 »). Jamais de chiffre inventé.
- Banque de chiffres fiables utilisables :
  • FMI (janv. 2024) : près de 40 % des emplois dans le monde exposés à l'IA, environ 60 % dans les économies avancées.
  • OCDE, Perspectives de l'emploi 2023 : 27 % des emplois sont dans des professions à fort risque d'automatisation.
  • Forum économique mondial, Future of Jobs 2025 : d'ici 2030, 170 millions d'emplois créés et 92 millions supprimés dans le monde.
  • OIT (2025) : 1 emploi sur 4 dans le monde est exposé à l'IA générative ; la plupart seront transformés plutôt que remplacés.
  • Goldman Sachs (2023) : l'IA générative pourrait exposer à l'automatisation l'équivalent de 300 millions d'emplois à temps plein.
- Tu peux utiliser d'autres chiffres seulement si tu es CERTAIN qu'ils sont exacts (source officielle : INSEE, DARES, France Travail, APEC, OIT…).
  Dans le doute, utilise la banque ci-dessus ou une carte non chiffrée (ex. succès débloqué).
- Les salaires : seulement des ordres de grandeur prudents, avec la source ; sinon n'en mets pas.

MISE EN SCÈNE (champs de chaque scène)
- "decor" : un parmi {DECORS}. Varie les décors, change de décor au moins toutes les 2 scènes.
- "humeur" : content | neutre | triste | surpris | inquiet | fier
- "action" : idle | marche | saute | tape | celebre | choque | reflechit | assis_triste
- "robot" : aucun | aide (IA gentille qui aide) | menace (yeux rouges) | remplace (l'IA fait ton travail)
- "collegues" : 0 à 3 figurants. "tableau" : texte court (≤ 18 caractères, MAJUSCULES) écrit sur l'écran ou le tableau du décor, sinon null.
- "etiquette" : seulement scène 1 : « MÉTIER : XXX » (court, MAJUSCULES).
- "carte" (4 à 5 scènes, pas deux de suite) : {{"titre": "≤ 28 car. MAJ", "valeur": "court, ex. 40 %", "note": "précision + source, ≤ 70 car.", "mot": "mot exact du texte de la scène qui fait apparaître la carte"}}
  ou en duel : {{"style": "duel", "titre": "...", "gauche": {{"label": "AUJOURD'HUI", "valeur": "..."}}, "droite": {{"label": "EN 2030", "valeur": "..."}}, "note": "...", "mot": "..."}}
- "succes" (2 à 3 scènes) : {{"titre": "≤ 22 car. MAJ", "echec": false|true, "mot": "..."}} — façon jeu vidéo (« SUCCÈS DÉBLOQUÉ : PREMIER PROMPT », « ÉCHEC : POSTE SUPPRIMÉ »).
- "bulle" (0 à 2 scènes) : {{"texte": "≤ 20 car.", "mot": "..."}} — une réplique du personnage ou du robot.
- "confettis" : true seulement sur un moment heureux.
- "nuit" : true si la scène se passe le soir.
- Le personnage principal a une apparence cohérente avec le métier ("tenue" : chemise | tshirt | blouse | gilet | tablier).

Réponds UNIQUEMENT avec un JSON valide, sans texte autour."""

FORMAT = """{
  "metier": "Comptable",
  "titre": "titre court interne",
  "legende": "légende TikTok accrocheuse (1-2 phrases) + question",
  "hashtags": ["#ia", "#metier", "#pourtoi", "..."],
  "perso": {"peau": "#c68642", "cheveux": "#2b1d14", "haut": "#3a86ff", "bas": "#2d3142", "coiffure": "court|long|chignon|boucle|chauve", "tenue": "chemise", "lunettes": false, "barbe": false},
  "scenes": [
    {"texte": "Tu es comptable. Voilà ce que l'IA va faire à ta carrière.", "decor": "bureau", "age": 25, "annee": 2025, "projection": false,
     "humeur": "content", "action": "tape", "robot": "aucun", "collegues": 0, "tableau": "BILAN 2025", "etiquette": "MÉTIER : COMPTABLE",
     "carte": null, "succes": null, "bulle": null, "confettis": false, "nuit": false}
  ],
  "sources": ["FMI, janvier 2024 : ...", "..."]
}"""


def ecrire(metier: str, deja: list[str]) -> dict:
    msg = (f"Métier de la vidéo : {metier}\n"
           f"Métiers déjà traités (ne réutilise pas les mêmes formules d'accroche) : {', '.join(deja[-15:]) or 'aucun'}\n\n"
           f"Format JSON attendu :\n{FORMAT}")
    return appeler_json(SYSTEME, msg)


VERIF = """Tu es vérificateur de faits pour des vidéos TikTok en français sur l'IA et l'emploi.
On te donne un script JSON. Vérifie :
1. Chaque chiffre des cartes et du texte : est-il réel, correctement attribué à sa source et à la bonne année ? (FMI 2024 : ~40 % des emplois exposés dans le monde, ~60 % dans les économies avancées ; OCDE 2023 : 27 % des emplois dans des professions à fort risque ; WEF Future of Jobs 2025 : 170 M créés / 92 M supprimés d'ici 2030 ; OIT 2025 : 1 emploi sur 4 exposé à l'IA générative ; Goldman Sachs 2023 : 300 M d'emplois à temps plein exposés.)
2. Les scènes 2027-2035 ont "projection": true : l'écran affiche déjà « PROJECTION ». La narration de ces scènes peut donc rester
   affirmative et vivante (« Tu finis à dix-sept heures. ») : NE LA METS PAS au conditionnel et n'ajoute pas de « peut-être ».
   Ne corrige que les CHIFFRES présentés à tort comme constatés en 2027-2035 (ex. « selon l'OCDE » suffit pour un chiffre de 2023).
   Ne touche pas à l'accroche de la scène 1 (« Voilà ce que l'IA va faire à ta carrière » est accepté).
3. Les descriptions du métier sont réalistes, sans affirmation qu'un métier va disparaître.
4. Le texte lu écrit les nombres en lettres ; chaque "mot" de carte/succès/bulle apparaît bien dans le "texte" de sa scène.
5. Les champs respectent les valeurs autorisées.
Corrige tout ce qui pose problème (remplace un chiffre douteux par un chiffre de la liste ci-dessus ou supprime la carte).
Réponds UNIQUEMENT en JSON : {"problemes": ["..."], "script": { ...le script complet corrigé... }}"""


def verifier(script: dict) -> dict:
    rep = appeler_json(VERIF, json.dumps(script, ensure_ascii=False))
    for p in rep.get("problemes", []):
        print(f"[vérif] corrigé : {p}")
    return rep.get("script") or script
