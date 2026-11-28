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

SUJETS = os.path.join(RACINE, "data", "sujets.txt")
HISTO = os.path.join(RACINE, "data", "historique.txt")


def lignes(p):
    if not os.path.exists(p):
        return []
    return [l.strip() for l in open(p, encoding="utf-8") if l.strip() and not l.startswith("#")]


def choisir_metier() -> str:
    faits = {l.lower() for l in lignes(HISTO)}
    restants = [m for m in lignes(SUJETS) if m.lower() not in faits]
    if not restants:
        from claude import appeler_json
        rep = appeler_json("Tu proposes des métiers courants en France pour des vidéos TikTok sur l'IA et l'emploi. Réponds en JSON.",
                           f"Donne 25 nouveaux métiers très courants (que beaucoup de gens exercent), absents de cette liste : {', '.join(sorted(faits))}. "
                           'Format : {"metiers": ["..."]}')
        restants = rep["metiers"]
        with open(SUJETS, "a", encoding="utf-8") as fh:
            fh.write("\n" + "\n".join(restants) + "\n")
    return random.choice(restants[:8])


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
    ap.add_argument("--metier", help="forcer un métier")
    args = ap.parse_args()

    ident = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    dossier_pub = os.path.join(RACINE, "public", "rendu", ident)
    sortie = os.path.join(RACINE, "sortie", ident)
    os.makedirs(dossier_pub, exist_ok=True)
    os.makedirs(sortie, exist_ok=True)

    # 1. Script
    metier = None
    if args.demo:
        script = json.load(open(args.demo, encoding="utf-8"))
        print(f"[script] démo : {script['metier']}")
    else:
        from script import ecrire, verifier
        metier = args.metier or choisir_metier()
        print(f"[script] métier : {metier}")
        script = ecrire(metier, lignes(HISTO))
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
    legende += "\n(Années 2027+ : projection imaginée)"
    open(os.path.join(sortie, "legende.txt"), "w", encoding="utf-8").write(legende)
    print(legende)
    telegram(video, f"🤖 {script['metier']}\n🎙️ {voix.MOTEUR}\n\n{legende}")

    if not args.demo:
        with open(HISTO, "a", encoding="utf-8") as fh:
            fh.write((metier or script["metier"]) + "\n")
    shutil.rmtree(dossier_pub, ignore_errors=True)
    print(f"[ok] {video}")


if __name__ == "__main__":
    main()
