"""Transforme le script + le minutage de la voix en plan d'animation pour Remotion."""
import re
import unicodedata

FPS = 30
DECORS = {"bureau", "villa", "toits", "pole_nord", "cuisine", "chambre", "cafe", "banque", "parc", "metro", "restaurant", "aeroport", "tabac", "salle_sport", "open_space", "reunion", "rue", "agence", "appartement", "serveurs", "formation", "magasin", "hopital", "usine", "chantier", "plage"}
HUMEURS = {"content", "neutre", "triste", "surpris", "inquiet", "fier"}
ACTIONS = {"idle", "marche", "court", "saute", "tape", "celebre", "danse", "choque", "reflechit", "assis_triste",
           "telephone", "boit", "applaudit", "salue", "pointe", "tousse", "dort", "pleure"}
OBJETS = {"cigarette", "paquet", "billet", "liasse", "piece", "tirelire", "telephone", "cafe", "verre_vin", "biere", "pizza", "livraison",
          "colis", "carte_bancaire", "facture", "ordinateur", "valise", "voiture", "maison", "cle", "cadeau", "trophee", "diplome",
          "calculatrice", "sac_courses", "coeur", "poumons", "ticket", "manette", "reveil", "livre", "medaille", "courbe", "outil", "croissant", "lit", "frigo", "caddie", "baguette", "chaussette"}
MODES = {"main", "pose", "geant", "barre", "pluie", "orbite", "jete"}
EFFETS = {"aucun", "pluie", "neige", "coeurs", "etoiles", "fumee", "eclairs"}
CAMERAS = {"normal", "zoom_visage", "recul", "travelling", "secousse"}
COIFFURES = {"court", "long", "chignon", "boucle", "chauve", "afro", "frange", "meche", "degrade", "queue"}
TENUES = {"chemise", "tshirt", "blouse", "gilet", "tablier", "hoodie", "costume", "pull"}
ANIMAUX = {"pigeon", "chat", "chien"}
ACCESSOIRES = {"aucun", "casquette", "bonnet", "ecouteurs", "boucles"}
ROBOTS = {"aucun", "aide", "menace", "remplace"}


def _n(m: str) -> str:
    m = unicodedata.normalize("NFD", (m or "").lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in m if unicodedata.category(c) != "Mn"))


def texte_complet(script: dict) -> str:
    return " ".join(" ".join(s["texte"].split()) for s in script["scenes"])


def _mots_affiches(mots: list, fr) -> list:
    """Sous-titres : colle la ponctuation isolée (« ? », « ! », « : ») au mot précédent."""
    res = []
    for m in mots:
        if res and not re.search(r"[0-9A-Za-zÀ-ÿ]", m["t"]):
            res[-1]["t"] += m["t"]
            continue
        res.append({"t": m["t"], "debut": fr(m["debut"]), "fin": fr(m["fin"])})
    return res


def construire(script: dict, mots: list, audio: str | None):
    """Renvoie (plan, evenements_sonores, duree_secondes)."""
    fr = lambda s: int(round(s * FPS))  # noqa: E731
    scenes, evts = [], []
    i = 0
    bornes = []
    for sc in script["scenes"]:
        nb = len(sc["texte"].split())
        bornes.append((i, i + nb))
        i += nb
    fin_voix = mots[-1]["fin"] if mots else 3
    duree = fin_voix + 1.6
    for k, (sc, (a, b)) in enumerate(zip(script["scenes"], bornes)):
        debut = 0 if k == 0 else mots[a]["debut"] - 0.08
        fin = duree if k == len(bornes) - 1 else mots[b]["debut"] - 0.08
        sm = mots[a:b]

        def quand(mot: str | None, part: float = 0.3) -> float:
            cible = _n(mot)
            if cible:
                for m in sm:
                    if _n(m["t"]).startswith(cible) or cible.startswith(_n(m["t"])) and len(_n(m["t"])) > 3:
                        return m["debut"]
            return debut + (fin - debut) * part

        annee = sc.get("annee")
        badge = None
        if annee:
            badge = f"{annee} · PROJECTION" if sc.get("projection") else str(annee)
        s = {
            "debut": fr(debut), "fin": fr(fin),
            "decor": sc.get("decor") if sc.get("decor") in DECORS else "bureau",
            "nuit": bool(sc.get("nuit")),
            "humeur": sc.get("humeur") if sc.get("humeur") in HUMEURS else "neutre",
            "action": sc.get("action") if sc.get("action") in ACTIONS else "idle",
            "robot": sc.get("robot") if sc.get("robot") in ROBOTS else "aucun",
            "collegues": max(0, min(3, int(sc.get("collegues") or 0))),
            "confettis": bool(sc.get("confettis")),
        }
        if sc.get("age") is not None:
            s["age"] = int(sc["age"])
            s["compteur"] = str(sc.get("compteur_label") or script.get("compteur") or "ÂGE").upper()[:10]
        if badge:
            s["badge"] = badge
        for cle in ("tableau", "etiquette"):
            if sc.get(cle):
                s[cle] = str(sc[cle]).upper()[:26]
        if sc.get("carte"):
            c = dict(sc["carte"])
            t = quand(c.pop("mot", None))
            c["debut"] = fr(t)
            c.setdefault("valeur", "")
            s["carte"] = c
            evts.append((t, "carte"))
        if sc.get("succes"):
            t = quand(sc["succes"].get("mot"), 0.25)
            s["succes"] = {"titre": sc["succes"]["titre"].upper(), "debut": fr(t), "echec": bool(sc["succes"].get("echec"))}
            evts.append((t, "echec" if s["succes"]["echec"] else "succes"))
        if sc.get("bulle"):
            t = quand(sc["bulle"].get("mot"), 0.4)
            s["bulle"] = {"texte": sc["bulle"]["texte"].upper(), "debut": fr(t)}
            evts.append((t, "bulle"))
        objs = sc.get("objets") or ([sc["objet"]] if sc.get("objet") else [])
        if isinstance(objs, dict):
            objs = [objs]
        ok = []
        for ob in objs[:2]:
            if not isinstance(ob, dict) or ob.get("nom") not in OBJETS:
                continue
            mode = ob.get("mode") if ob.get("mode") in MODES else "pose"
            t = debut if mode == "main" and not ob.get("mot") else quand(ob.get("mot"), 0.2)
            ok.append({"nom": ob["nom"], "mode": mode, "debut": fr(t), "vivant": bool(ob.get("vivant"))})
            if mode != "main":
                evts.append((t, "carte"))
        if ok:
            s["objets"] = ok
        an = sc.get("animal")
        if isinstance(an, dict) and an.get("nom") in ANIMAUX:
            s["animal"] = {"nom": an["nom"], "humeur": an.get("humeur") if an.get("humeur") in HUMEURS else "content",
                           "action": an.get("action") if an.get("action") in ACTIONS else "idle"}
        if sc.get("effet") in EFFETS and sc.get("effet") != "aucun":
            s["effet"] = sc["effet"]
        if sc.get("camera") in CAMERAS and sc.get("camera") != "normal":
            s["camera"] = sc["camera"]
        if s["confettis"]:
            evts.append((debut + 0.05, "fete"))
        if k > 0:
            evts.append((max(0, debut - 0.12), "coupe"))
        scenes.append(s)
    plan = {
        "total": fr(duree),
        "audio": audio,
        "perso": script.get("perso") or {},
        "scenes": scenes,
        "mots": _mots_affiches(mots, fr),
    }
    p = plan["perso"]
    p.setdefault("peau", "#c68642"); p.setdefault("cheveux", "#2b1d14"); p.setdefault("haut", "#3a86ff")
    p.setdefault("bas", "#2d3142"); p.setdefault("coiffure", "court"); p.setdefault("tenue", "chemise")
    if p.get("coiffure") not in COIFFURES: p["coiffure"] = "court"
    if p.get("tenue") not in TENUES: p["tenue"] = "tshirt"
    if p.get("accessoire") not in ACCESSOIRES: p["accessoire"] = "aucun"
    if p.get("espece") not in ANIMAUX: p["espece"] = "humain"
    return plan, evts, duree
