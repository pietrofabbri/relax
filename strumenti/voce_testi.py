"""Le frasi del gioco da dire ad alta voce: chiave, testo da mostrare e testo da pronunciare.

Usato da strumenti/voci.py (che genera l'audio) e da strumenti/collaudo_audio.py.

- chiave(testo): la stessa funzione è in js/voce.js. Il gioco calcola la chiave del testo che mostra
  e cerca il file audio con quella chiave. Si toglie la formattazione (*parola*), si uniscono gli spazi
  e si fa l'hash FNV-1a a 32 bit dei byte UTF-8.
- per_la_voce(testo): numeri in lettere, simboli in parole, accenti sui nomi propri.
- frasi(): tutte le frasi da registrare, comprese le parti fisse delle frasi con numeri ({bpm}, {n}…)
  e i numeri che servono per completarle.

Uso:
    python3 strumenti/voce_testi.py            # scrive voce/frasi.json e stampa qualche esempio
"""
import json
import os
import re
import subprocess

from num2words import num2words

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)

# chiavi dei testi che non si leggono: etichette degli schemi, impostazioni, appunti di chi prova, codici interni
SALTA = re.compile(r"^(schemi|impostazioni|appunti)\.|\.(roadmap|schema|icona|id|stile|colore|suono)$|^avventura\.comandi$")

# nomi propri: come si pronunciano (accento sulla sillaba giusta)
PRONUNCE = {
    # controllate con il fonetizzatore di Piper (espeak-ng): gli altri nomi propri hanno già l'accento giusto
    "Hayy": "Hài",                 # espeak legge «hai-i»; «Hai» senza accento si confonde con il verbo: «Hài» = h aspirata + ai
    "al-Andalus": "al Àndalus",    # espeak unisce le parole e mette l'accento sulla «a» di «dalus»
    "Xmucane": "Shmucané",         # nome maya: la X si legge «sc» di «scena», accento in fondo
    "K'iche'": "Kicé",            # popolo maya: «ch» dolce, accento in fondo
    "ms": "millisecondi", "bpm": "battiti al minuto", "OK": "va bene", "NON": "non",
}
# nomi da ricontrollare a orecchio (strumenti/voci.py ne stampa la pronuncia)
NOMI = ["Hayy", "Ibn Tufayl", "al-Andalus", "Absal", "Eolo", "Zefiro", "Euriloco", "Itaca", "Ulisse", "Odissea",
        "ossigeno", "anidride carbonica", "neuroni", "sinapsi", "adrenalina", "millesimo"]

NUMERI_RANGE = list(range(0, 1201))  # bpm, millisecondi, conteggi: ogni numero detto per intero


def pulisci(testo):
    """Il testo come lo vede il giocatore, senza formattazione: è quello da cui si calcola la chiave."""
    t = (testo or "").replace("*", "")
    return re.sub(r"\s+", " ", t).strip()


def chiave(testo):
    h = 0x811C9DC5
    for b in pulisci(testo).encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return "%08x" % h


def numero(s):
    """'100.000' → centomila; '0,2' → zero virgola due."""
    s = s.strip()
    if re.fullmatch(r"\d{1,3}(\.\d{3})+", s):
        return num2words(int(s.replace(".", "")), lang="it")
    if re.fullmatch(r"\d+,\d+", s):
        a, b = s.split(",")
        return num2words(int(a), lang="it") + " virgola " + " ".join(num2words(int(c), lang="it") for c in b) if b.startswith("0") else num2words(int(a), lang="it") + " virgola " + num2words(int(b), lang="it")
    return num2words(int(s), lang="it")


def per_la_voce(testo):
    t = pulisci(testo)
    t = re.sub(r"[▶◀⤒★]", " ", t)
    t = t.replace("→", " verso ").replace("≈", " circa ").replace("×", " per ").replace("=", " fa ")
    t = re.sub(r"\+(\d)", r"più \1", t)
    t = re.sub(r"(\d)\s*°", r"\1 gradi", t)
    t = re.sub(r"(\d)\s*%", r"\1 per cento", t)
    # intervalli: 200-300 ms → da duecento a trecento millisecondi
    t = re.sub(r"\bcirca (\d[\d.,]*)\s*[-–]\s*(\d[\d.,]*)", r"tra \1 e \2", t)
    t = re.sub(r"(\d[\d.,]*)\s*[-–]\s*(\d[\d.,]*)", r"da \1 a \2", t)
    t = re.sub(r"(\d)\s*s\b", r"\1 secondi", t)
    t = re.sub(r"\(ms\)", "", t)
    for a, b in sorted(PRONUNCE.items(), key=lambda x: -len(x[0])):
        t = re.sub(r"(?<![\wÀ-ù])" + re.escape(a) + r"(?![\wÀ-ù])", b, t)
    t = re.sub(r"\d{1,3}(?:\.\d{3})+|\d+,\d+|\d+", lambda m: numero(m.group(0)), t)
    # parole tutte maiuscole rimaste: si leggono normali
    t = re.sub(r"\b([A-ZÀ-Ù]{2,})\b", lambda m: m.group(1).capitalize(), t)
    # i puntini restano: la voce li legge come una frase lasciata in sospeso
    t = t.replace("…", "...").replace("«", "").replace("»", "")
    t = re.sub(r"\s+([,.;:!?])", r"\1", t)
    return re.sub(r"\s+", " ", t).strip()


def segmenti(testo):
    """Una frase con segnaposto diventa una lista di pezzi fissi e segnaposto: 'In media {media} ms.' → ['In media', '{media}', 'ms.']."""
    pezzi = [p.strip() for p in re.split(r"(\{\w+\})", pulisci(testo))]
    return [p for p in pezzi if p]


def testi_del_gioco():
    out = subprocess.run(["node", os.path.join(QUI, "estrai_testi.js")], capture_output=True, text=True, check=True, cwd=RADICE)
    return json.loads(out.stdout)


def frasi():
    """Tutte le cose da registrare: {chiave: {"testo", "voce", "da"}} (da = la chiave del testo nel gioco)."""
    out = {}

    def metti(testo, da):
        if not re.search(r"[A-Za-zÀ-ù0-9]", testo or ""):
            return
        k = chiave(testo)
        if k not in out:
            out[k] = {"testo": pulisci(testo), "voce": per_la_voce(testo), "da": da}

    for t in testi_del_gioco():
        if SALTA.search(t["chiave"]) or not isinstance(t["testo"], str):
            continue
        if re.search(r"\{\w+\}", t["testo"]):
            for p in segmenti(t["testo"]):
                if not re.fullmatch(r"\{\w+\}", p):
                    metti(p, t["chiave"] + " (parte)")
        else:
            metti(t["testo"], t["chiave"])
            # le righe di una frase su più righe si mostrano anche da sole (per esempio nel libro dei capitoli)
    metti("Ciao. Leggo io le frasi del gioco.", "prova della voce")
    for n in NUMERI_RANGE:
        metti(str(n), "numero")
    return out


if __name__ == "__main__":
    F = frasi()
    os.makedirs(os.path.join(RADICE, "voce"), exist_ok=True)
    with open(os.path.join(RADICE, "voce", "frasi.json"), "w", encoding="utf-8") as f:
        json.dump(F, f, ensure_ascii=False, indent=0, sort_keys=True)
    print(len(F), "frasi da registrare")
    for k, v in list(F.items()):
        if v["testo"] != v["voce"] and v["da"] != "numero":
            print(" ", v["testo"][:70], "→", v["voce"][:90])
