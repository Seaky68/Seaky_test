"""Bruitages synthétisés (aucun droit d'auteur), musique de fond et mixage final."""
import glob
import os
import random
import subprocess

import numpy as np

SR = 44100


def _env(n, attaque=0.005, decl=6.0):
    t = np.arange(n) / SR
    a = np.minimum(1, t / attaque)
    return a * np.exp(-decl * t)


def whoosh():
    n = int(SR * 0.32)
    bruit = np.random.default_rng(1).standard_normal(n)
    t = np.arange(n) / n
    # filtre passe-bas glissant (fenêtre de lissage qui rétrécit)
    out = np.zeros(n)
    acc = 0.0
    for i in range(n):
        k = 0.02 + 0.5 * t[i] ** 2
        acc += k * (bruit[i] - acc)
        out[i] = acc
    env = np.sin(np.pi * t) ** 2
    return 0.5 * out * env / (np.abs(out).max() + 1e-9)


def pop():
    n = int(SR * 0.14)
    t = np.arange(n) / SR
    f = 950 * np.exp(-t * 18) + 280
    return 0.55 * np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.002, 28)


def ding():
    n = int(SR * 0.9)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * 1318.5 * t) * _env(n, 0.002, 5)
    s2 = np.zeros(n)
    d = int(SR * 0.11)
    s2[d:] = np.sin(2 * np.pi * 1760 * t[: n - d]) * _env(n - d, 0.002, 4)
    return 0.32 * (s + s2 + 0.3 * np.sin(2 * np.pi * 2637 * t) * _env(n, 0.002, 9))


def buzz():
    n = int(SR * 0.45)
    t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * 98 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 103 * t)) * 0.5
    return 0.22 * s * _env(n, 0.003, 4)


def fete():
    n = int(SR * 0.5)
    b = np.random.default_rng(3).standard_normal(n) * _env(n, 0.001, 14)
    return 0.35 * b


SONS = {"coupe": whoosh, "carte": pop, "succes": ding, "echec": buzz, "fete": fete, "bulle": pop}


def musique_auto(duree: float) -> np.ndarray:
    """Petite boucle lo-fi douce générée (accords + rythme léger)."""
    bpm = 92
    temps = 60 / bpm
    n = int(SR * duree)
    out = np.zeros(n)
    accords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)  # noqa: E731
    mesure = 4 * temps
    k = 0
    while k * mesure < duree:
        ac = accords[k % 4]
        d0 = int(k * mesure * SR)
        l = int(mesure * SR)
        t = np.arange(l) / SR
        nappe = sum(np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(2 * np.pi * 2 * hz(m) * t) for m in ac)
        nappe *= np.minimum(1, t / 0.08) * np.exp(-t * 0.6) * 0.06
        fin = min(n, d0 + l)
        out[d0:fin] += nappe[: fin - d0]
        for b in range(4):
            p = d0 + int(b * temps * SR)
            if p >= n:
                break
            lk = min(int(SR * 0.25), n - p)
            tk = np.arange(lk) / SR
            if b % 2 == 0:
                out[p:p + lk] += 0.12 * np.sin(2 * np.pi * (55 + 90 * np.exp(-tk * 30)) * tk) * np.exp(-tk * 14)
            hh = int(SR * 0.04)
            q = p + int(temps * SR / 2)
            if q + hh < n:
                out[q:q + hh] += 0.025 * np.random.default_rng(b + k).standard_normal(hh) * np.exp(-np.arange(hh) / SR * 90)
        k += 1
    return out


def _lire(chemin: str) -> np.ndarray:
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", chemin, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(brut, np.int16).astype(np.float32) / 32768


def _ecrire(piste: np.ndarray, sortie: str):
    import wave
    wav = sortie.rsplit(".", 1)[0] + "_tmp.wav"
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(piste, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-b:a", "192k", sortie], check=True)
    os.remove(wav)


def aerer(voix_mp3: str, mots: list, pauses: dict) -> list:
    """Ajoute des silences avant certains mots (respiration) et décale le minutage. pauses = {indice_mot: secondes}."""
    v = _lire(voix_mp3)
    morceaux, prec = [], 0
    nouveaux = [dict(m) for m in mots]
    for i in sorted(pauses):
        pause = pauses[i]
        if i <= 0 or i >= len(mots) or pause <= 0:
            continue
        coupe = (mots[i - 1]["fin"] + mots[i]["debut"]) / 2
        c = int(coupe * SR)
        morceaux += [v[prec:c], np.zeros(int(pause * SR), np.float32)]
        prec = c
        for m in nouveaux[i:]:
            m["debut"] += pause
            m["fin"] += pause
    morceaux.append(v[prec:])
    _ecrire(np.concatenate(morceaux), voix_mp3)
    return nouveaux


def _rms(x):
    return float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0


def mixer(voix_mp3: str, evenements: list, duree: float, sortie: str, dossier_musique: str = "musique") -> None:
    """evenements : [(secondes, type)] ; type ∈ SONS. La voix reste toujours devant la musique."""
    n = int(SR * duree)
    v = _lire(voix_mp3)[:n]
    voix = np.zeros(n, np.float32)
    voix[: len(v)] = v
    parle = np.abs(voix) > 0.02
    if parle.any():
        voix *= 0.16 / max(1e-4, _rms(voix[parle]))  # volume de voix constant d'une vidéo à l'autre
    piste = voix.copy()
    cache = {}
    for t, typ in evenements:
        if typ not in SONS:
            continue
        s = cache.setdefault(typ, SONS[typ]())
        p = int(t * SR)
        if 0 <= p < n:
            m = min(len(s), n - p)
            piste[p:p + m] += 0.35 * s[:m]
    choix = os.environ.get("MUSIQUE", "auto")
    if choix != "aucune":
        fichiers = sorted(glob.glob(os.path.join(dossier_musique, "*.mp3")) + glob.glob(os.path.join(dossier_musique, "*.wav")))
        if fichiers and choix != "generee":
            musique = _lire(random.choice(fichiers))
            if len(musique) < n:
                musique = np.tile(musique, n // max(1, len(musique)) + 1)
            musique = musique[:n].copy()
        else:
            musique = musique_auto(duree).astype(np.float32)
        niveau = float(os.environ.get("VOLUME_MUSIQUE", "0.022"))
        musique *= niveau / max(1e-4, _rms(musique))
        # « ducking » : la musique baisse automatiquement pendant que la voix parle
        bloc = int(SR * 0.05)
        env = np.repeat([np.abs(voix[i:i + bloc]).mean() for i in range(0, n, bloc)], bloc)[:n]
        lisse = np.convolve(env, np.ones(int(SR * 0.3)) / int(SR * 0.3), mode="same")
        gain = 1 - 0.55 * np.clip(lisse / 0.03, 0, 1)
        fondu = int(SR * 1.5)
        musique[-fondu:] *= np.linspace(1, 0, fondu)
        piste += musique * gain
    piste /= max(1.0, np.abs(piste).max() / 0.95)
    _ecrire(piste, sortie)
