"""Voix off avec minutage de chaque mot.

Ordre de préférence :
1. ElevenLabs en direct (ELEVENLABS_API_KEY) — la voix proche de la vidéo de référence.
2. edge-tts (gratuit) si pas de clé ElevenLabs.
3. espeak (voix robot) pour les essais hors ligne.
Renvoie (chemin_mp3, [{"t": mot, "debut": s, "fin": s}, ...]) avec exactement les mots de texte.split().
"""
import asyncio
import base64
import difflib
import os
import re
import subprocess
import unicodedata

import requests


def _norm(m: str) -> str:
    m = unicodedata.normalize("NFD", m.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in m if unicodedata.category(c) != "Mn"))


def _depuis_caracteres(texte: str, cars: list, debuts: list, fins: list) -> list:
    """Regroupe le minutage caractère par caractère d'ElevenLabs en mots."""
    mots, cur, d, f = [], "", None, None
    for c, a, b in zip(cars, debuts, fins):
        if c.isspace():
            if cur:
                mots.append({"t": cur, "debut": d, "fin": f})
            cur, d = "", None
            continue
        if d is None:
            d = a
        cur += c
        f = b
    if cur:
        mots.append({"t": cur, "debut": d, "fin": f})
    return _aligner(texte, mots)


def _aligner(texte: str, mesures: list) -> list:
    """Recale les mots mesurés sur les mots exacts du texte (texte.split())."""
    cibles = texte.split()
    a = [_norm(m) for m in cibles]
    b = [_norm(m["t"]) for m in mesures]
    res: list = [None] * len(cibles)
    for bloc in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(bloc.size):
            m = mesures[bloc.b + k]
            res[bloc.a + k] = {"t": cibles[bloc.a + k], "debut": m["debut"], "fin": m["fin"]}
    # mots non retrouvés : interpolation entre voisins connus
    fin_totale = mesures[-1]["fin"] if mesures else 1.0
    i = 0
    while i < len(res):
        if res[i] is None:
            j = i
            while j < len(res) and res[j] is None:
                j += 1
            t0 = res[i - 1]["fin"] if i > 0 else 0.0
            t1 = res[j]["debut"] if j < len(res) else fin_totale
            pas = (t1 - t0) / (j - i)
            for k in range(i, j):
                res[k] = {"t": cibles[k], "debut": t0 + pas * (k - i), "fin": t0 + pas * (k - i + 1)}
            i = j
        else:
            i += 1
    return res


# Préréglages ElevenLabs : stabilité basse = intonation plus vivante ; « style » = plus de caractère.
REGLAGES = {
    "expressif": {"stability": 0.32, "similarity_boost": 0.78, "style": 0.5},
    "naturel": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.25},
    "stable": {"stability": 0.62, "similarity_boost": 0.8, "style": 0.1},
}
MOTEUR = "?"  # moteur réellement utilisé (affiché dans la légende Telegram)


def elevenlabs(texte: str, sortie: str, voix: str | None = None, modele: str | None = None) -> list:
    voix = voix or os.environ.get("VOIX_ELEVENLABS", "j1qkMM79X5JLC4ZM86vA")
    modele = modele or os.environ.get("MODELE_VOIX", "eleven_multilingual_v2")
    vitesse = float(os.environ.get("VITESSE_VOIX", "1.0"))
    reglages = dict(REGLAGES.get(os.environ.get("REGLAGE_VOIX", "expressif"), REGLAGES["expressif"]))
    reglages.update({"use_speaker_boost": True, "speed": vitesse})
    corps = {"text": texte, "model_id": modele, "language_code": "fr", "voice_settings": reglages}
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voix}/with-timestamps?output_format=mp3_44100_128"
    entetes = {"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "content-type": "application/json"}
    r = requests.post(url, headers=entetes, json=corps, timeout=300)
    if r.status_code in (400, 422) and "language" in r.text.lower():  # certains modèles refusent language_code
        corps.pop("language_code")
        r = requests.post(url, headers=entetes, json=corps, timeout=300)
    if not r.ok:
        raise RuntimeError(f"ElevenLabs {r.status_code} : {r.text[:400]}")
    d = r.json()
    with open(sortie, "wb") as fh:
        fh.write(base64.b64decode(d["audio_base64"]))
    al = d["alignment"]
    return _depuis_caracteres(texte, al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"])


def edge(texte: str, sortie: str) -> list:
    import edge_tts

    voix = os.environ.get("VOIX_EDGE", "fr-FR-RemyMultilingualNeural")

    async def run():
        com = edge_tts.Communicate(texte, voix, rate=os.environ.get("VITESSE_EDGE", "-4%"), boundary="WordBoundary")
        mots = []
        with open(sortie, "wb") as fh:
            async for ch in com.stream():
                if ch["type"] == "audio":
                    fh.write(ch["data"])
                elif ch["type"] == "WordBoundary":
                    mots.append({"t": ch["text"], "debut": ch["offset"] / 1e7, "fin": (ch["offset"] + ch["duration"]) / 1e7})
        return mots

    return _aligner(texte, asyncio.run(run()))


def espeak(texte: str, sortie: str) -> list:
    """Voix robot hors ligne, pour tester le montage sans clé."""
    import ctypes

    import espeakng_loader
    import numpy as np

    lib = ctypes.cdll.LoadLibrary(espeakng_loader.get_library_path())
    lib.espeak_Initialize(1, 0, espeakng_loader.get_data_path().encode(), 0)  # AUDIO_OUTPUT_RETRIEVAL
    lib.espeak_SetVoiceByName(b"fr")
    lib.espeak_SetParameter(1, 185, 0)  # vitesse
    morceaux: list = []
    CB = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.c_void_p)

    def cb(wav, n, ev):
        if n > 0:
            morceaux.append(np.ctypeslib.as_array(wav, shape=(n,)).copy())
        return 0

    rappel = CB(cb)
    lib.espeak_SetSynthCallback(rappel)
    mots, t = [], 0.0
    for m in texte.split():
        avant = sum(len(x) for x in morceaux)
        b = m.encode("utf-8") + b"\0"
        lib.espeak_Synth(b, len(b), 0, 0, 0, 0, None, None)
        lib.espeak_Synchronize()
        apres = sum(len(x) for x in morceaux)
        duree = (apres - avant) / 22050
        mots.append({"t": m, "debut": t, "fin": t + duree})
        t += duree
        if re.search(r"[.!?]$", m):
            morceaux.append(np.zeros(int(22050 * 0.25), dtype=np.int16))
            t += 0.25
    audio = np.concatenate(morceaux) if morceaux else np.zeros(22050, dtype=np.int16)
    wav = sortie.replace(".mp3", ".wav")
    import wave
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050); w.writeframes(audio.tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, sortie], check=True)
    return mots


def generer(texte: str, sortie: str) -> list:
    global MOTEUR
    if os.environ.get("ELEVENLABS_API_KEY"):
        print("[voix] ElevenLabs")
        try:
            mots = elevenlabs(texte, sortie)
            MOTEUR = f"ElevenLabs ({os.environ.get('VOIX_ELEVENLABS', 'j1qkMM79X5JLC4ZM86vA')}, {os.environ.get('MODELE_VOIX', 'eleven_multilingual_v2')}, {os.environ.get('REGLAGE_VOIX', 'expressif')})"
            return mots
        except Exception as e:  # noqa: BLE001
            print(f"[voix] ⚠️ ElevenLabs a échoué, bascule sur la voix gratuite edge-tts : {e}")
    if os.environ.get("VOIX_TEST") != "espeak":
        try:
            print("[voix] edge-tts")
            mots = edge(texte, sortie)
            MOTEUR = "voix gratuite edge-tts (ElevenLabs indisponible)"
            return mots
        except Exception as e:  # noqa: BLE001
            print(f"[voix] edge-tts indisponible : {e}")
    print("[voix] espeak (voix de test)")
    MOTEUR = "voix robot de test (espeak)"
    return espeak(texte, sortie)
