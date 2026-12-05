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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--demo", help="script JSON déjà écrit (saute Claude)")
    ap.add_argument("--format", help="metier-ia | salaire | arrete | epargne (sinon rotation automatique)")
    ap.add_argument("--sujet", "--metier", dest="sujet", help="forcer un sujet")
    args = ap.parse_args()

    ident = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    dossier_pub = os.path.join(RACINE, "public", "rendu", ident)
    sortie = os.path.join(RACINE, "sortie", ident)
    os.makedirs(dossier_pub, exist_ok=True)
    os.makedirs(sortie, exist_ok=True)

    # 1. Script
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
    json.dump(script, open(os.path.join(sortie, "script.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)

    # 2. Voix
    texte = planif.texte_complet(script)
    voix_mp3 = os.path.join(dossier_pub, "voix.mp3")
    mots = voix.generer(texte, voix_mp3)
    # respirations : entre les scènes, et plus courtes entre deux phrases d'une même scène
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

    # 3. Plan + sons
    audio_rel = f"rendu/{ident}/audio.mp3"
    plan, evts, duree = planif.construire(script, mots, None)
    sons.mixer(voix_mp3, evts, duree, os.path.join(RACINE, "public", audio_rel), os.path.join(RACINE, "musique"))
    props = os.path.join(sortie, "plan.json")
    json.dump(plan, open(props, "w", encoding="utf-8"), ensure_ascii=False)

    # 4. Animation
    video = os.path.join(sortie, "video.mp4")
    muette = os.path.join(sortie, "muette.mp4")
    cmd = ["npx", "remotion", "render", "src/index.ts", "Short", muette, f"--props={props}", "--codec=h264", "--crf=20", "--log=error",
           f"--concurrency={os.environ.get('CONCURRENCE', str(os.cpu_count() or 2))}"]
    if os.environ.get("NAVIGATEUR"):
        cmd.append(f"--browser-executable={os.environ['NAVIGATEUR']}")
    print("[rendu] Remotion…")
    subprocess.run(cmd, cwd=RACINE, check=True)
    # le son (voix + bruitages + musique) est ajouté ensuite avec ffmpeg
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", muette, "-i", os.path.join(RACINE, "public", audio_rel),
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", video], check=True)
    os.remove(muette)

    # 5. Légende + envoi
    sources = script.get("sources") or []
    legende = f"{script.get('legende', '')}\n\n{' '.join(script.get('hashtags', []))}"
    if sources:
        legende += "\n\nSources : " + " ; ".join(s.split(':')[0] for s in sources)[:300]
    if any(sc.get("projection") for sc in script["scenes"]):
        legende += "\n(Années futures : projection imaginée)"
    if fmt == "epargne":
        legende += "\nCeci n'est pas un conseil financier : rendement hypothétique, non garanti."
    open(os.path.join(sortie, "legende.txt"), "w", encoding="utf-8").write(legende)
    print(legende)
    telegram(video, f"🎬 {FORMATS[fmt]['nom']} : {script.get('sujet')}\n🎙️ {voix.MOTEUR}\n\n{legende}")

    if not args.demo:
        with open(HISTO, "a", encoding="utf-8") as fh:
            fh.write(f"{fmt}|{sujet}\n")
    shutil.rmtree(dossier_pub, ignore_errors=True)
    print(f"[ok] {video}")


if __name__ == "__main__":
    main()
