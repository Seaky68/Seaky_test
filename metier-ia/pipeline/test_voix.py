"""Test de voix : génère la même phrase avec plusieurs voix / modèles / réglages et envoie chaque version sur Telegram.
Écoute, choisis, puis recopie les valeurs indiquées dans les variables GitHub (VOIX_ELEVENLABS, MODELE_VOIX, REGLAGE_VOIX).

Variable facultative VOIX_A_TESTER : IDs de voix séparés par des virgules (sinon VOIX_ELEVENLABS).
"""
import os
import sys

import requests

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import voix  # noqa: E402

PHRASE = ("Tu es comptable. Voilà ce que l'IA va faire à ta carrière. Tes journées ? Des factures, encore des factures… "
          "Et un matin, surprise ! Ton cabinet installe un assistant IA. Selon le FMI, soixante pour cent des emplois sont exposés. "
          "Et toi, ton métier, il tient jusqu'en deux mille trente-cinq ?")

ESSAIS = [
    ("eleven_multilingual_v2", "expressif"),
    ("eleven_multilingual_v2", "naturel"),
    ("eleven_turbo_v2_5", "expressif"),
    ("eleven_v3", "naturel"),
]


def envoyer(fichier: str, legende: str):
    jeton, chat = os.environ["TELEGRAM_BOT_TOKEN"], os.environ["TELEGRAM_CHAT_ID"]
    with open(fichier, "rb") as fh:
        requests.post(f"https://api.telegram.org/bot{jeton}/sendAudio", data={"chat_id": chat, "caption": legende},
                      files={"audio": (os.path.basename(fichier), fh, "audio/mpeg")}, timeout=120).raise_for_status()


def main():
    ids = [v.strip() for v in (os.environ.get("VOIX_A_TESTER") or os.environ.get("VOIX_ELEVENLABS") or "j1qkMM79X5JLC4ZM86vA").split(",") if v.strip()]
    os.makedirs("sortie/test_voix", exist_ok=True)
    n = 0
    for vid in ids:
        for modele, reglage in ESSAIS:
            n += 1
            os.environ["REGLAGE_VOIX"] = reglage
            f = f"sortie/test_voix/{n:02d}_{modele}_{reglage}.mp3"
            leg = f"Essai {n}\nVOIX_ELEVENLABS = {vid}\nMODELE_VOIX = {modele}\nREGLAGE_VOIX = {reglage}"
            try:
                voix.elevenlabs(PHRASE, f, voix=vid, modele=modele)
                envoyer(f, leg)
                print(f"[test] envoyé : {leg!r}")
            except Exception as e:  # noqa: BLE001
                print(f"[test] essai {n} impossible ({modele}) : {e}")
    # la voix gratuite, pour comparer
    try:
        f = "sortie/test_voix/edge_remy.mp3"
        voix.edge(PHRASE, f)
        envoyer(f, "Comparaison : voix gratuite edge-tts (Remy)")
    except Exception as e:  # noqa: BLE001
        print(f"[test] edge-tts impossible : {e}")


if __name__ == "__main__":
    main()
