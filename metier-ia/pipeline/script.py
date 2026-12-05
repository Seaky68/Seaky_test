"""Écriture des scripts par Claude (4 formats « Ta vie si… »), puis vérification des faits."""
import json

from claude import appeler_json

DECORS = ("bureau, open_space, reunion, rue, agence, appartement, villa, cuisine, chambre, cafe, restaurant, banque, parc, metro, "
          "aeroport, tabac (bureau de tabac-presse), salle_sport, serveurs, formation, magasin, hopital, usine, chantier, plage, "
          "toits (toits de Paris), pole_nord (atelier du Père Noël sous la neige)")
OBJETS = ("cigarette, paquet (de cigarettes), billet, liasse (de billets), piece, tirelire, telephone, cafe, verre_vin, biere, pizza, "
          "livraison (sac de livreur), colis, carte_bancaire, facture, ordinateur, valise, voiture, maison, cle, cadeau, trophee, diplome, "
          "calculatrice, sac_courses, coeur, poumons, ticket (à gratter), manette, reveil, livre, medaille, courbe (graphique qui monte), "
          "outil, croissant, lit, frigo, caddie, baguette, chaussette")

# ---------------------------------------------------------------- partie commune
COMMUN = f"""Tu écris des scripts de vidéos TikTok verticales en français, série « Ta vie si… ».
Le spectateur EST le personnage : tout est raconté à la 2ᵉ personne (« tu »). Il doit se reconnaître dès la 1ʳᵉ seconde.

STYLE DE NARRATION (voix off jeune, rythmée, comme un créateur TikTok)
- ÉCRIT POUR L'ORAL (une voix de synthèse lit le texte, la ponctuation guide l'intonation) :
  questions qui montent (« Tes journées ? »), exclamations sur les moments forts (« Et là, surprise ! »),
  points de suspension pour le suspense (« Mais un matin… »), virgules pour respirer. Pas de parenthèses, pas de tirets,
  pas d'abréviations. Varie la longueur des phrases.
- Phrases très courtes, concrètes, tirées du quotidien (logement, transport, courses, collègues, amis, famille).
- Accroche choc dans les 2 premières secondes, puis un compteur qui avance, des moments forts, et une chute avec
  une question finale pour faire commenter.
- 12 à 15 scènes, 130 à 160 mots au total (≈ 65-70 s avec un débit posé). Chaque scène = 1 ou 2 phrases courtes (5 à 14 mots).
- Écris les nombres EN CHIFFRES dans les cartes mais EN LETTRES dans le texte lu (« vingt-sept pour cent »), pour que la voix les lise bien.

FAITS ET CHIFFRES (très important, les commentaires repèrent les erreurs)
- Chaque carte chiffrée = soit un chiffre RÉEL et SOURCÉ (source courte dans "note"), soit un CALCUL simple à partir
  d'une hypothèse écrite dans "note" (ex. « hypothèse : 2 h par jour »), soit un « exemple » marqué comme tel.
- Jamais de chiffre inventé présenté comme un fait. Dans le doute, pas de chiffre : utilise un succès débloqué ou une bulle.

MISE EN SCÈNE (champs de chaque scène)
- "decor" : un parmi {DECORS}. Varie les décors, change de décor au moins toutes les 2 scènes.
- "humeur" : content | neutre | triste | surpris | inquiet | fier
- "action" : idle | marche | court | saute | tape (clavier) | celebre | danse | choque | reflechit | assis_triste | telephone (téléphone
  à l'oreille) | boit | applaudit | salue | pointe (montre du doigt) | tousse | dort | pleure. Varie les actions d'une scène à l'autre.
- "objets" (dans la plupart des scènes, c'est ce qui rend la vidéo concrète) : liste de 0 à 2 objets
  {{"nom": "...", "mode": "...", "mot": "mot du texte qui le fait apparaître"}}. Objets disponibles : {OBJETS}.
  Modes : "main" (le personnage le tient : cigarette, téléphone, café…), "pose" (apparaît et flotte à côté de lui),
  "geant" (gros plan au centre, pour insister), "barre" (gros plan barré d'un cercle rouge : interdit / arrêté),
  "pluie" (des dizaines qui tombent du ciel : billets, pièces, cœurs), "orbite" (3 exemplaires tournent autour de la tête),
  "jete" (il le jette au loin). Pas de "geant"/"barre" dans une scène qui a déjà une carte.
  Ajoute "vivant": true pour donner un visage à l'objet (un frigo qui juge, un réveil qui démissionne…).
- "animal" (facultatif) : un compagnon à côté du personnage : {{"nom": "pigeon|chat|chien", "humeur": "...", "action": "..."}}.
- "effet" (facultatif, 2 à 4 scènes) : aucun | pluie (météo, tristesse) | neige | coeurs | etoiles | fumee | eclairs (orage, coup dur).
- "camera" (facultatif, varie) : normal | zoom_visage (gros plan sur une émotion) | recul (révélation) | travelling | secousse (tension).
- "robot" : aucun | aide | menace | remplace (un robot IA ; mets "aucun" sauf si le sujet parle d'IA)
- "collegues" : 0 à 3 figurants (amis, collègues, famille). "tableau" : texte court (≤ 18 caractères, MAJUSCULES) écrit sur
  l'écran / le tableau / le panneau du décor, sinon null.
- "etiquette" : pastille rouge (≤ 22 caractères, MAJUSCULES), au moins en scène 1.
- "age" : la valeur du compteur en haut à gauche (un nombre entier). "compteur_label" : le mot affiché devant (voir le format).
- "annee" : facultatif (pastille verte). "projection": true pour toute année future (l'écran affiche « PROJECTION »).
- "carte" (4 à 5 scènes, pas deux de suite) : {{"titre": "≤ 28 car. MAJ", "valeur": "court, ex. 40 %", "note": "précision + source ou hypothèse, ≤ 70 car.", "mot": "mot exact du texte de la scène qui fait apparaître la carte"}}
  ou en duel : {{"style": "duel", "titre": "...", "gauche": {{"label": "...", "valeur": "..."}}, "droite": {{"label": "...", "valeur": "..."}}, "note": "...", "mot": "..."}}
- "succes" (2 à 3 scènes) : {{"titre": "≤ 22 car. MAJ", "echec": false|true, "mot": "..."}} — façon jeu vidéo.
- "bulle" (0 à 2 scènes) : {{"texte": "≤ 20 car.", "mot": "..."}} — une réplique.
- "confettis" : true seulement sur un moment heureux. "nuit" : true si la scène se passe le soir.
- Apparence du personnage cohérente et variée d'une vidéo à l'autre :
  "tenue" : chemise | tshirt | hoodie | pull | costume | blouse | gilet | tablier ;
  "coiffure" : court | frange | meche | degrade | afro | boucle | long | queue | chignon | chauve ;
  "accessoire" : aucun | casquette | bonnet | ecouteurs | boucles ; "chaussures" : une couleur hexadécimale.
  "espece" : humain (défaut) | pigeon | chat | chien — si le spectateur EST un animal (« Ta vie si tu étais un pigeon »).

Réponds UNIQUEMENT avec un JSON valide, sans texte autour."""

JSON_ATTENDU = """{
  "sujet": "…",
  "titre": "titre court interne",
  "legende": "légende TikTok accrocheuse (1-2 phrases) + question",
  "hashtags": ["#pourtoi", "..."],
  "perso": {"peau": "#c68642", "cheveux": "#2b1d14", "haut": "#3a86ff", "bas": "#2d3142", "coiffure": "meche", "tenue": "hoodie", "accessoire": "aucun", "chaussures": "#f1efe8", "lunettes": false, "barbe": false},
  "scenes": [
    {"texte": "…", "decor": "appartement", "age": 25, "compteur_label": "ÂGE", "annee": null, "projection": false,
     "humeur": "content", "action": "idle", "robot": "aucun", "collegues": 0, "tableau": null, "etiquette": "…",
     "carte": null, "succes": null, "bulle": null, "objets": [{"nom": "telephone", "mode": "main", "mot": "…"}],
     "effet": "aucun", "camera": "normal", "confettis": false, "nuit": false}
  ],
  "sources": ["…"]
}"""

# ---------------------------------------------------------------- formats
FORMATS = {
    "metier-ia": {
        "nom": "Ton métier face à l'IA",
        "consigne": """FORMAT « TON MÉTIER FACE À L'IA » — sujet = un métier.
- Accroche : « Tu es {métier}. Voilà ce que l'IA va faire à ta carrière. » (varie la formule).
- Compteur "ÂGE" : tu commences à 25 ans en 2025, puis on saute d'année en année jusqu'à 2035 (35 ans). "annee" sur chaque scène.
- Arc : quotidien actuel du métier → premiers outils IA ("robot": "aide") → chiffre-choc → pression, tâches ou collègue remplacés
  (moment dur, "robot": "remplace" ou "menace") → tournant : tu t'adaptes → 2030-2035 → « Et toi, ton métier, il tient jusqu'en 2035 ? »
- Équilibré : l'IA automatise surtout des TÂCHES. Ne dis jamais qu'un métier « va disparaître » comme un fait.
- Étiquette scène 1 : « MÉTIER : XXX ». Tenue adaptée au métier.
- Années 2025-2026 = faits réels uniquement ; 2027+ = "projection": true (narration affirmative, c'est une suite imaginée).
- Banque de chiffres fiables :
  • FMI (janv. 2024) : près de 40 % des emplois dans le monde exposés à l'IA, environ 60 % dans les économies avancées.
  • OCDE, Perspectives de l'emploi 2023 : 27 % des emplois sont dans des professions à fort risque d'automatisation.
  • Forum économique mondial, Future of Jobs 2025 : d'ici 2030, 170 millions d'emplois créés et 92 millions supprimés dans le monde.
  • OIT (2025) : 1 emploi sur 4 dans le monde est exposé à l'IA générative ; la plupart seront transformés plutôt que remplacés.
  • Goldman Sachs (2023) : l'équivalent de 300 millions d'emplois à temps plein exposés à l'automatisation.""",
        "hashtags": "#ia #metier #emploi #intelligenceartificielle #pourtoi",
    },
    "salaire": {
        "nom": "Ta vie selon ton salaire",
        "consigne": """FORMAT « TA VIE SELON TON SALAIRE » — sujet = un niveau de salaire ou une comparaison.
- Accroche : « Tu gagnes le SMIC. Voilà à quoi ressemble ta vie. » ou « Même journée, deux salaires. » (varie).
- Compteur "ÂGE" : de 25 à 65 ans par grands sauts (logement, voiture, enfants, vacances, imprévus, retraite).
- Montre le concret : le loyer, le plein, les courses, les vacances, le reste à vivre, la fin de mois. Pas de jugement, pas de moquerie :
  respect pour toutes les situations. Les moments durs ET les petites victoires.
- Utilise "etiquette" pour afficher le niveau quand il change (« SMIC », « 3 000 € NET »). Pour les comparaisons, cartes en duel.
- Décors : appartement (petit) / villa (grande maison avec piscine) / magasin / rue / bureau / plage.
- Chiffres fiables utilisables :
  • SMIC au 1er janvier 2025 : 1 801,80 € brut par mois pour 35 h, soit environ 1 426 € net (source : service-public.fr).
  • INSEE : en 2023, salaire net moyen dans le privé ≈ 2 735 € par mois en équivalent temps plein ; salaire net médian ≈ 2 183 €.
- Les budgets (loyer, courses…) sont des EXEMPLES : écris « exemple » ou « ordre de grandeur » dans la note de la carte.
- Chute : « Et toi, avec ton salaire, tu te reconnais ? » (varie).""",
        "hashtags": "#salaire #argent #smic #budget #pourtoi",
    },
    "arrete": {
        "nom": "Ta vie si tu arrêtes…",
        "consigne": """FORMAT « TA VIE SI TU ARRÊTES… » — sujet = une habitude que le spectateur arrête aujourd'hui.
- Accroche : « Tu arrêtes {habitude} aujourd'hui. Voilà ce qui se passe. »
- Compteur qui avance avec "compteur_label" : « MINUTE », « HEURE », « JOUR », « MOIS » ou « AN » et "age" = la valeur
  (ex. HEURE : 8, JOUR : 3, MOIS : 3, AN : 10). Ne mets pas d'"annee".
- Arc : déclic → premières heures (le manque, l'envie) → premiers bénéfices → rechute possible ou tentation (moment dur)
  → tu tiens bon → bénéfices à long terme → argent ou temps récupéré (calcul) → « Et toi, tu tiendrais combien de temps ? »
- Ton bienveillant, jamais culpabilisant. Pas de conseil médical personnalisé ; pour l'alcool et le tabac, tu peux dire
  qu'on peut se faire aider (Tabac info service : 39 89 ; Alcool info service).
- Jamais de chiffres de poids, de calories ou de régime.
- Chiffres fiables :
  • Tabac (Tabac info service / OMS) : 20 minutes après la dernière cigarette, la pression artérielle et le pouls redeviennent normaux ;
    8 h : le monoxyde de carbone dans le sang diminue de moitié, l'oxygénation redevient normale ; 48 h : le goût et l'odorat s'améliorent ;
    72 h : respirer devient plus facile ; 2 semaines à 3 mois : la toux et la fatigue diminuent ; 1 an : le risque d'infarctus diminue de moitié ;
    10 à 15 ans : l'espérance de vie redevient proche de celle d'un non-fumeur.
  • Alcool (Santé publique France, repères) : maximum 10 verres standard par semaine, pas plus de 2 par jour, et pas tous les jours.
- Pour l'argent ou le temps récupéré : calcul simple avec l'hypothèse dans la note (ex. « hypothèse : 1 paquet à 12 € par jour »,
  « hypothèse : 2 h de scroll par jour »). Vérifie tes multiplications.""",
        "hashtags": "#habitude #motivation #santé #defi #pourtoi",
    },
    "epargne": {
        "nom": "Ta vie si tu épargnes…",
        "consigne": """FORMAT « TA VIE SI TU ÉPARGNES… » — sujet = un montant mis de côté chaque mois.
- Accroche : « Tu mets cinquante euros de côté par mois, dès tes vingt ans. Regarde. » (varie).
- Compteur "ÂGE" de l'âge de départ jusqu'à 65 ans.
- Arc : premier virement (dur de s'y tenir) → petites tentations (resto, soldes) → ça grossit lentement → imprévu (moment dur)
  → l'effet boule de neige → retraite (plage) → « Et toi, tu commences quand ? »
- LES MONTANTS : utilise UNIQUEMENT les chiffres de la SIMULATION fournie (déjà calculés, arrondis). N'en calcule pas d'autres.
  Note des cartes : « hypothèse : X % par an, intérêts réinvestis, hors inflation et impôts ».
- Dis une fois dans le texte que le rendement n'est pas garanti. Ne recommande aucun produit financier précis, aucune banque.
- Décors : appartement, magasin, rue, bureau, reunion (graphique qui monte), plage (retraite), villa (projet réalisé).""",
        "hashtags": "#epargne #argent #finance #investir #pourtoi",
    },
}


FORMATS["absurde"] = {
    "nom": "Ta vie si… (absurde)",
    "consigne": """FORMAT « TA VIE SI… » VERSION ABSURDE — sujet = une situation absurde. BUT : faire RIRE et donner envie
d'envoyer la vidéo à un pote. Même mise en scène « sérieuse » que la série (compteur, cartes, succès débloqués) : c'est le
décalage entre le ton sérieux et l'absurde qui fait rire.
- Accroche : la prémisse absurde posée le plus sérieusement du monde, dès la 1ʳᵉ phrase
  (« Ton chat paie maintenant la moitié du loyer. Il a des exigences. »).
- Mécaniques comiques à utiliser :
  • ESCALADE : chaque scène pousse l'absurde un cran plus loin, avec sa propre logique interne qui reste cohérente.
  • SÉRIEUX TOTAL : le narrateur raconte tout comme un documentaire ou une vraie tranche de vie, sans jamais rire de ses blagues.
  • DÉTAIL HYPER PRÉCIS : l'absurde est drôle quand il est concret (« Il exige des croquettes bio et un tabouret à son nom. »).
  • RÈGLE DE TROIS : deux éléments normaux, le troisième absurde.
  • RUNNING GAG : un élément qui revient 2 ou 3 fois, de plus en plus fort.
  • CHUTE INATTENDUE à la fin, puis une question qui fait commenter (« Et toi, ton chat, il paierait combien ? »).
- Humour bienveillant : on rit de la situation, jamais d'un groupe de personnes, d'une personne réelle, d'une marque réelle,
  d'un handicap, d'une origine ou d'une religion. Rien de vulgaire, rien de dangereux à imiter.
- CHIFFRES : uniquement des chiffres VISIBLEMENT absurdes, que personne ne peut prendre pour vrais
  (« 3 CROQUETTES DE LOYER », « 87 % DES PIGEONS ONT UN CDI »). Note de la carte obligatoire : « statistique 100 % inventée ».
  Jamais de faux chiffre réaliste sur un vrai sujet (santé, argent, emploi).
- Compteur libre et drôle avec "compteur_label" : JOUR, ÂGE, CROQUETTES, NIVEAU DE STRESS… (valeur = nombre entier).
- Utilise beaucoup les objets "vivant": true, les animaux ("animal" ou "espece" du personnage), les effets et la caméra.""",
    "hashtags": "#humour #absurde #drole #pourtoi #fyp",
}


# ---------------------------------------------------------------- simulation d'épargne (calculs exacts en Python)
def _eur(x: float) -> str:
    return f"{round(x):,}".replace(",", " ") + " €"


def _capital(mensuel: float, taux: float, mois: int) -> float:
    r = taux / 100 / 12
    return mensuel * mois if r == 0 else mensuel * ((1 + r) ** mois - 1) / r


def simulation_epargne(sujet: str) -> tuple[str, str]:
    """sujet = « montant|âge(s) de départ|taux|libellé facultatif » → (titre lisible, tableau de chiffres)."""
    morceaux = sujet.split("|")
    mensuel = float(morceaux[0])
    ages = [int(a) for a in morceaux[1].split(",")]
    taux = float(morceaux[2]) if len(morceaux) > 2 else 5.0
    libelle = morceaux[3] if len(morceaux) > 3 and morceaux[3] else ""
    lignes = []
    for a0 in ages:
        lignes.append(f"Départ à {a0} ans, {_eur(mensuel)} par mois, {taux:g} % par an :")
        for a in sorted({a0 + 5, a0 + 10, 40, 50, 60, 65}):
            if a <= a0 or a > 65:
                continue
            m = (a - a0) * 12
            verse = mensuel * m
            cap = _capital(mensuel, taux, m)
            lignes.append(f"  à {a} ans : versé {_eur(verse)}, capital {_eur(cap)}, dont intérêts {_eur(cap - verse)}")
    if len(ages) == 2:
        c = [_capital(mensuel, taux, (65 - a) * 12) for a in ages]
        lignes.append(f"Écart à 65 ans entre un départ à {ages[0]} et à {ages[1]} ans : {_eur(c[0] - c[1])}")
    sans = mensuel * (65 - ages[0]) * 12
    lignes.append(f"Comparaison « sous le matelas » (0 %) de {ages[0]} à 65 ans : {_eur(sans)}")
    titre = f"{_eur(mensuel)} par mois dès {' ou '.join(str(a) for a in ages)} ans" + (f" ({libelle})" if libelle else "")
    return titre, "\n".join(lignes)


# ---------------------------------------------------------------- écriture + vérification
def ecrire(fmt: str, sujet: str, deja: list[str]) -> dict:
    f = FORMATS[fmt]
    extra = ""
    titre = sujet
    if fmt == "epargne":
        titre, tableau = simulation_epargne(sujet)
        extra = f"\nSIMULATION (chiffres exacts à utiliser) :\n{tableau}\n"
    systeme = COMMUN + "\n\n" + f["consigne"]
    msg = (f"Sujet de la vidéo : {titre}\n{extra}"
           f"Sujets déjà traités dans ce format (varie les accroches) : {', '.join(deja[-15:]) or 'aucun'}\n"
           f"Hashtags de base à inclure : {f['hashtags']}\n\n"
           f"Format JSON attendu :\n{JSON_ATTENDU}")
    script = appeler_json(systeme, msg)
    script["format"] = fmt
    script.setdefault("sujet", titre)
    script["_simulation"] = extra.strip() or None
    return script


VERIF = """Tu es vérificateur de faits pour des vidéos TikTok en français (série « Ta vie si… »).
On te donne les consignes du format et un script JSON. Vérifie :
1. Chaque chiffre des cartes et du texte : réel, bien attribué (source, année), OU calcul juste à partir de l'hypothèse écrite dans la note,
   OU marqué « exemple ». Refais les calculs. Pour l'épargne, les montants doivent venir de la SIMULATION fournie.
2. Les scènes futures ont "projection": true : l'écran affiche déjà « PROJECTION ». La narration peut rester affirmative et vivante :
   NE LA METS PAS au conditionnel, n'ajoute pas de « peut-être », ne touche pas à l'accroche.
3. Rien de culpabilisant, moqueur ou dangereux ; pas de conseil médical ou financier personnalisé ; pas de poids/calories.
   Format absurde : les chiffres doivent être VISIBLEMENT absurdes, avec « statistique 100 % inventée » en note ; aucune moquerie
   d'un groupe, d'une personne ou d'une marque réelle. Ne cherche PAS à rendre l'absurde réaliste : garde l'humour intact.
4. Le texte lu écrit les nombres en lettres ; chaque "mot" de carte/succès/bulle apparaît bien dans le "texte" de sa scène.
5. Les champs respectent les valeurs autorisées.
Corrige seulement ce qui pose problème (remplace un chiffre douteux par un chiffre fiable des consignes ou supprime la carte).
Réponds UNIQUEMENT en JSON : {"problemes": ["..."], "script": { ...le script complet corrigé... }}"""


def verifier(script: dict) -> dict:
    fmt = script.get("format", "metier-ia")
    contexte = f"CONSIGNES DU FORMAT :\n{FORMATS[fmt]['consigne']}\n"
    if script.get("_simulation"):
        contexte += f"\n{script['_simulation']}\n"
    rep = appeler_json(VERIF, contexte + "\nSCRIPT :\n" + json.dumps(script, ensure_ascii=False))
    for p in rep.get("problemes", []):
        print(f"[vérif] corrigé : {p}")
    corrige = rep.get("script") or script
    corrige["format"] = fmt
    corrige.setdefault("sujet", script.get("sujet"))
    return corrige
