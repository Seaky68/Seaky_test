"""Appels à l'API Claude (sans SDK, avec relances)."""
import json
import os
import re
import time

import requests

MODELE = os.environ.get("MODELE_CLAUDE", "claude-sonnet-5-5")


def appeler(systeme: str, message: str, max_tokens: int = 12000, essais: int = 4) -> str:
    cle = os.environ["ANTHROPIC_API_KEY"]
    derniere = None
    for i in range(essais):
        try:
            r = requests.post(
                "https://api.anthropic.com/v1/messages",
                headers={"x-api-key": cle, "anthropic-version": "2023-06-01", "content-type": "application/json"},
                json={"model": MODELE, "max_tokens": max_tokens, "system": systeme,
                      "messages": [{"role": "user", "content": message}]},
                timeout=300,
            )
            if r.status_code in (429, 500, 502, 503, 529):
                raise RuntimeError(f"API surchargée ({r.status_code})")
            r.raise_for_status()
            d = r.json()
            if d.get("stop_reason") == "max_tokens":
                max_tokens = int(max_tokens * 1.6)
                raise RuntimeError("réponse coupée (max_tokens), nouvel essai avec une limite plus haute")
            return "".join(b.get("text", "") for b in d["content"] if b.get("type") == "text")
        except Exception as e:  # noqa: BLE001
            derniere = e
            print(f"[claude] essai {i + 1} raté : {e}")
            time.sleep(8 * (i + 1))
    raise RuntimeError(f"Claude ne répond pas : {derniere}")


def json_depuis(texte: str) -> dict:
    m = re.search(r"```(?:json)?\s*(\{.*\})\s*```", texte, re.S)
    brut = m.group(1) if m else texte[texte.find("{"): texte.rfind("}") + 1]
    return json.loads(brut)


def appeler_json(systeme: str, message: str, **kw) -> dict:
    for i in range(3):
        try:
            return json_depuis(appeler(systeme, message, **kw))
        except json.JSONDecodeError as e:
            print(f"[claude] JSON invalide ({e}), nouvel essai")
    raise RuntimeError("Claude n'a pas renvoyé de JSON valide")
