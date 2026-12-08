"""Fabrique « Ton métier face à l'IA » : script → vérification → voix → sons → animation → Telegram."""
import argparse
import datetime as dt
import json
import os
import random
import shutil
import subprocess
import sys

import requests

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
sys.path.insert(0, ICI)

import plan as planif  # noqa: E402
import sons  # noqa: E402
import voix  # noqa: E402

DOSSIER_SUJETS = os.path.join(RACINE, "data", "sujets")
HISTO = os.path.join(RACINE, "data", "historique.txt")
ORDRE = ["metier-ia", "salaire", "arrete", "epargne", "absurde"]
ROTATION_DEFAUT = "absurde"  # seulement l'absurde ; pour réactiver les sujets sérieux : variable ROTATION (ex. metier-ia,salaire,arrete,epargne)


def lignes(p):
    if not os.path.exists(p):
        return []
    return [l.strip() for l in open(p, encoding="utf-8") if l.strip() and not l.startswith("#")]


def historique() -> list[tuple[str, str]]:
    """[(format, sujet)] ; les anciennes lignes sans format sont des métiers."""
    res = []
    for l in lignes(HISTO):
        fmt, _, suj = l.partition("|") if l.split("|")[0] in ORDRE else ("metier-ia", "", l)
        res.append((fmt, suj))
    return res


def choisir_format() -> str:
    voulu = os.environ.get("FORMAT", "auto")
    if voulu in ORDRE:
        return voulu
    actifs = [f for f in os.environ.get("ROTATION", ROTATION_DEFAUT).split(",") if f in ORDRE] or ORDRE
    h = historique()
    if not h or h[-1][0] not in actifs:
        return actifs[0]
    return actifs[(actifs.index(h[-1][0]) + 1) % len(actifs)]


def choisir_sujet(fmt: str) -> str:
    fichier = os.path.join(DOSSIER_SUJETS, f"{fmt}.txt")
    faits = {s.lower() for f, s in historique() if f == fmt}
    restants = [m for m in lignes(fichier) if m.lower() not in faits]
    if restants:
        return random.choice(restants[:8])
    if fmt == "epargne":  # nouvelle combinaison au hasard
        return f"{random.choice([20, 30, 50, 75, 100, 150, 200, 300])}|{random.choice([18, 20, 25, 30, 35])}|{random.choice([3, 4, 5])}"
    from claude import appeler_json
    consignes = {
        "metier-ia": "des métiers très courants en France (que beaucoup de gens exercent)",
        "salaire": "des situations de salaire ou des comparaisons de niveaux de vie en France (ex. « Ta vie au SMIC à Lyon »)",
        "arrete": "des habitudes du quotidien qu'on peut arrêter (pas de régime, pas de poids), ex. « le scroll au lit »",
        "absurde": "des sujets absurdes et drôles « Ta vie si… » (animaux, objets du quotidien qui ont une vie, situations du quotidien poussées à l'extrême), ex. « Ta vie si ton chat payait la moitié du loyer »",
    }[fmt]
    rep = appeler_json("Tu proposes des sujets de vidéos TikTok. Réponds en JSON.",
                       f"Donne 20 nouveaux sujets : {consignes}, absents de cette liste : {', '.join(sorted(faits))}. "
                       'Format : {"sujets": ["..."]}')
    nouveaux = rep["sujets"]
    with open(fichier, "a", encoding="utf-8") as fh:
        fh.write("\n" + "\n".join(nouveaux) + "\n")
    return random.choice(nouveaux[:8])


def telegram(video: str, legende: str):
    jeton, chat = os.environ.get("TELEGRAM_BOT_TOKEN"), os.environ.get("TELEGRAM_CHAT_ID")
    if not jeton or not chat:
        print("[telegram] pas de clés, envoi ignoré")
        return
    with open(video, "rb") as fh:
        r = requests.post(f"https://api.telegram.org/bot{jeton}/sendVideo", data={"chat_id": chat, "caption": legende[:1020], "supports_streaming": "true"},
                          files={"video": fh}, timeout=600)
    if not r.ok:
        print(f"[telegram] vidéo refusée ({r.status_code}), envoi en document")
        with open(video, "rb") as fh:
            requests.post(f"https://api.telegram.org/bot{jeton}/sendDocument", data={"chat_id": chat, "caption": legende[:1020]}, files={"document": fh}, timeout=600).raise_for_status()
    print("[telegram] envoyé")


TRAVAIL = os.path.join(RACINE, "travail")


def preparer(args) -> None:
    """Étape 1 : script (Claude), vérification, voix, sons, plan d'animation. Tout est rangé dans travail/."""
    shutil.rmtree(TRAVAIL, ignore_errors=True)
    os.makedirs(TRAVAIL, exist_ok=True)
    sujet = None
    from script import FORMATS
    if args.demo:
        script = json.load(open(args.demo, encoding="utf-8"))
        script.setdefault("format", "metier-ia")
        script.setdefault("sujet", script.get("metier", "démo"))
        fmt = script["format"]
        print(f"[script] démo : {script['sujet']}")
    else:
        from script import ecrire, verifier
        if args.format:
            os.environ["FORMAT"] = args.format
        fmt = choisir_format()
        sujet = args.sujet or choisir_sujet(fmt)
        print(f"[script] format : {fmt} | sujet : {sujet}")
        script = ecrire(fmt, sujet, [s for f, s in historique() if f == fmt])
        script = verifier(script)
    json.dump(script, open(os.path.join(TRAVAIL, "script.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)

    # voix + respirations (entre les scènes, et plus courtes entre deux phrases d'une même scène)
    texte = planif.texte_complet(script)
    voix_mp3 = os.path.join(TRAVAIL, "voix.mp3")
    mots = voix.generer(texte, voix_mp3)
    pauses, i = {}, 0
    p_scene, p_phrase = float(os.environ.get("PAUSE_SCENES", "0.4")), float(os.environ.get("PAUSE_PHRASES", "0.15"))
    for sc in script["scenes"]:
        pauses[i] = p_scene
        mots_sc = sc["texte"].split()
        for k, m in enumerate(mots_sc[:-1]):
            if m[-1] in ".!?…":
                pauses[i + k + 1] = p_phrase
        i += len(mots_sc)
    mots = sons.aerer(voix_mp3, mots, pauses)
    print(f"[voix] {len(mots)} mots, {mots[-1]['fin']:.1f} s")

    # plan d'animation + mixage
    plan, evts, duree = planif.construire(script, mots, None)
    plan["style3d"] = os.environ.get("STYLE_3D", "cel")
    sons.mixer(voix_mp3, evts, duree, os.path.join(TRAVAIL, "audio.mp3"), os.path.join(RACINE, "musique"))
    json.dump(plan, open(os.path.join(TRAVAIL, "plan.json"), "w", encoding="utf-8"), ensure_ascii=False)

    # légende
    sources = script.get("sources") or []
    legende = f"{script.get('legende', '')}\n\n{' '.join(script.get('hashtags', []))}"
    if sources:
        legende += "\n\nSources : " + " ; ".join(s.split(':')[0] for s in sources)[:300]
    if any(sc.get("projection") for sc in script["scenes"]):
        legende += "\n(Années futures : projection imaginée)"
    if fmt == "epargne":
        legende += "\nCeci n'est pas un conseil financier : rendement hypothétique, non garanti."
    meta = {"format": fmt, "nom_format": FORMATS[fmt]["nom"], "sujet": sujet, "titre": script.get("sujet"), "moteur": voix.MOTEUR,
            "legende": legende, "demo": bool(args.demo), "total": plan["total"]}
    json.dump(meta, open(os.path.join(TRAVAIL, "meta.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    # les listes de sujets ont pu être complétées par Claude : on les transmet à l'étape finale (qui enregistre l'historique)
    shutil.copytree(DOSSIER_SUJETS, os.path.join(TRAVAIL, "sujets"), dirs_exist_ok=True)
    print(f"[préparer] ok : {plan['total']} images ({plan['total'] / 30:.1f} s), style {plan['style3d']}")


def rendre(part: int, sur: int) -> None:
    """Étape 2 : rendu d'un morceau de la vidéo (part sur « sur »), sans le son."""
    plan_json = os.path.join(TRAVAIL, "plan.json")
    total = json.load(open(plan_json, encoding="utf-8"))["total"]
    taille = -(-total // sur)
    a, b = part * taille, min(total, (part + 1) * taille) - 1
    if a > b:
        print(f"[rendu] morceau {part} vide")
        return
    os.makedirs(os.path.join(TRAVAIL, "morceaux"), exist_ok=True)
    sortie = os.path.join(TRAVAIL, "morceaux", f"morceau_{part:02d}.mp4")
    compo = "Short" if os.environ.get("RENDU", "3d") == "2d" else "Short3D"
    cmd = ["npx", "remotion", "render", "src/index.ts", compo, sortie, f"--props={plan_json}", f"--frames={a}-{b}",
           "--codec=h264", "--crf=20", "--log=error", f"--concurrency={os.environ.get('CONCURRENCE', str(os.cpu_count() or 2))}",
           "--timeout=120000"]
    if compo == "Short3D":
        cmd.append(f"--gl={os.environ.get('GL', 'swangle')}")
    if os.environ.get("NAVIGATEUR"):
        cmd.append(f"--browser-executable={os.environ['NAVIGATEUR']}")
    print(f"[rendu] {compo}, morceau {part + 1}/{sur} : images {a} à {b}")
    subprocess.run(cmd, cwd=RACINE, check=True)


def assembler() -> None:
    """Étape 3 : recolle les morceaux, ajoute le son, envoie sur Telegram, met à jour l'historique."""
    meta = json.load(open(os.path.join(TRAVAIL, "meta.json"), encoding="utf-8"))
    dossier = os.path.join(TRAVAIL, "morceaux")
    morceaux = sorted(f for f in os.listdir(dossier) if f.endswith(".mp4"))
    liste = os.path.join(dossier, "liste.txt")
    open(liste, "w").write("".join(f"file '{m}'\n" for m in morceaux))
    muette = os.path.join(TRAVAIL, "muette.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", liste, "-c", "copy", muette], check=True)
    ident = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    sortie = os.path.join(RACINE, "sortie", ident)
    os.makedirs(sortie, exist_ok=True)
    video = os.path.join(sortie, "video.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", muette, "-i", os.path.join(TRAVAIL, "audio.mp3"), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", video], check=True)
    for f in ("script.json", "plan.json", "meta.json"):
        shutil.copy(os.path.join(TRAVAIL, f), sortie)
    open(os.path.join(sortie, "legende.txt"), "w", encoding="utf-8").write(meta["legende"])
    print(meta["legende"])
    telegram(video, f"🎬 {meta['nom_format']} : {meta['titre']}\n🎙️ {meta['moteur']}\n\n{meta['legende']}")
    if os.path.isdir(os.path.join(TRAVAIL, "sujets")):
        shutil.copytree(os.path.join(TRAVAIL, "sujets"), DOSSIER_SUJETS, dirs_exist_ok=True)
    if not meta["demo"] and meta.get("sujet"):
        with open(HISTO, "a", encoding="utf-8") as fh:
            fh.write(f"{meta['format']}|{meta['sujet']}\n")
    print(f"[ok] {video}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("etape", nargs="?", default="tout", choices=["tout", "preparer", "rendre", "assembler"],
                    help="tout (par défaut, en local) | preparer | rendre | assembler (GitHub, en parallèle)")
    ap.add_argument("--demo", help="script JSON déjà écrit (saute Claude)")
    ap.add_argument("--format", help="metier-ia | salaire | arrete | epargne | absurde (sinon rotation automatique)")
    ap.add_argument("--sujet", "--metier", dest="sujet", help="forcer un sujet")
    ap.add_argument("--part", type=int, default=0, help="numéro du morceau à rendre (0, 1, 2…)")
    ap.add_argument("--sur", type=int, default=1, help="nombre total de morceaux")
    args = ap.parse_args()
    if args.etape in ("tout", "preparer"):
        preparer(args)
    if args.etape == "rendre":
        rendre(args.part, args.sur)
    if args.etape == "tout":
        shutil.rmtree(os.path.join(TRAVAIL, "morceaux"), ignore_errors=True)
        for i in range(args.sur):
            rendre(i, args.sur)
    if args.etape in ("tout", "assembler"):
        assembler()


if __name__ == "__main__":
    main()
