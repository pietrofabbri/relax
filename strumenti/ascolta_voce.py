"""Ascolta la voce del gioco con un riconoscitore vocale, per trovare le frasi che non si capiscono.

Chi ha scritto il gioco non può ascoltare 2000 frasi una per una. Questo programma le fa trascrivere
da Vosk (riconoscimento vocale libero, che funziona senza internet; modello italiano piccolo
vosk-model-small-it-0.22, licenza Apache 2.0) e confronta la trascrizione con il testo che la voce
doveva dire.

- Errore sulle parole (WER): parole sbagliate, saltate o aggiunte, diviso il numero di parole.
  Un riconoscitore piccolo sbaglia anche con una voce perfetta: conta il confronto tra le frasi,
  non il numero assoluto. Le frasi molto peggiori delle altre vanno ascoltate.
- I nomi propri (Hayy, Absal, Eolo…) non sono nel vocabolario del riconoscitore: non si contano.

Uso:
    python3 strumenti/ascolta_voce.py                 # tutte le frasi di voce/indice.json
    python3 strumenti/ascolta_voce.py --cartella /tmp/voci --solo 200
Il modello va in strumenti/modelli/vosk-model-small-it-0.22 (https://alphacephei.com/vosk/models).
Scrive documentazione/verifica/ascolto_voce.md e .json
"""
import argparse
import concurrent.futures as cf
import json
import os
import re
import subprocess
import sys
import time
import unicodedata

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
sys.path.insert(0, QUI)
import voce_testi as VT  # noqa: E402

MODELLO = os.path.join(QUI, "modelli", "vosk-model-small-it-0.22")
# parole che il riconoscitore non conosce: nomi propri e parole rare del gioco
IGNORA = {"hai", "absal", "àbsal", "ibn", "tufàil", "tufayl", "andalus", "àndalus", "eolo", "eolia", "zefiro", "euriloco",
          "itaca", "ulisse", "odissea", "lessac", "otre", "ms"}


def parole(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")   # senza accenti: il riconoscitore li scrive a modo suo
    t = re.sub(r"[^a-z' ]", " ", t.replace("'", " "))
    return [p for p in t.split() if p]


def distanza(a, b):
    """Distanza di modifica tra due liste di parole."""
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prec, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            prec, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prec + (x != y))
    return d[len(b)]


_modello = None


def trascrivi(percorso):
    global _modello
    from vosk import KaldiRecognizer, Model, SetLogLevel
    SetLogLevel(-1)
    if _modello is None:
        _modello = Model(MODELLO)
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", percorso, "-ar", "16000", "-ac", "1", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    r = KaldiRecognizer(_modello, 16000)
    r.AcceptWaveform(pcm)
    return json.loads(r.FinalResult()).get("text", "")


def lavora(arg):
    k, voce, percorso = arg
    sentito = trascrivi(percorso)
    atteso = [p for p in parole(voce) if p not in IGNORA]
    capito = [p for p in parole(sentito) if p not in IGNORA]
    errori = distanza(atteso, capito)
    return k, sentito, errori, len(atteso)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cartella", default=os.path.join(RADICE, "voce"))
    ap.add_argument("--solo", type=int, default=0)
    ap.add_argument("--voce", help="la cartella della voce (per esempio kokoro-if_sara); senza: la predefinita di voci.json")
    a = ap.parse_args()
    elenco = json.load(open(os.path.join(a.cartella, "voci.json")))
    indice = json.load(open(os.path.join(a.cartella, a.voce or elenco["predefinita"], "indice.json")))
    testi = json.load(open(os.path.join(a.cartella, indice["cartella"], "testi.json")))
    frasi = VT.frasi()
    lavori = [(k, testi[k], os.path.join(a.cartella, indice["cartella"], k + indice["estensione"]))
              for k in indice["frasi"] if k in testi and frasi.get(k, {}).get("da") != "numero"]
    # i numeri si controllano a campione: sono tanti e simili
    numeri = [k for k in indice["frasi"] if frasi.get(k, {}).get("da") == "numero"]
    lavori += [(k, testi[k], os.path.join(a.cartella, indice["cartella"], k + indice["estensione"])) for k in numeri[::25]]
    if a.solo:
        lavori = lavori[:a.solo]
    inizio = time.time()
    ris = []
    with cf.ProcessPoolExecutor(max_workers=2) as ex:
        for r in ex.map(lavora, lavori, chunksize=8):
            ris.append(r)
    tot_err = sum(r[2] for r in ris)
    tot_par = sum(r[3] for r in ris)
    wer = tot_err / max(1, tot_par)
    per_frase = sorted([r for r in ris if r[3] >= 3], key=lambda r: -r[2] / r[3])
    brutte = [r for r in per_frase if r[2] / r[3] > 0.5]
    righe = ["# La voce del gioco, ascoltata da un riconoscitore vocale", "",
             "Prodotto da `strumenti/ascolta_voce.py` il %s in %.0f s. Voce: %s." % (time.strftime("%Y-%m-%d %H:%M"), time.time() - inizio, indice["cartella"]), "",
             "- Frasi ascoltate: %d (i numeri a campione, uno ogni 25)." % len(ris),
             "- Parole capite: %.0f%% (errore sulle parole %.1f%%)." % (100 * (1 - wer), 100 * wer),
             "- Frasi con più di metà delle parole non capite: %d." % len(brutte), "",
             "Il riconoscitore usato è piccolo e sbaglia anche con voci umane: contano soprattutto le frasi molto peggiori delle altre.", "",
             "## Le 30 frasi capite peggio", "", "| Errore | Doveva dire | Ha capito |", "| --- | --- | --- |"]
    for k, sentito, e, n in per_frase[:30]:
        righe.append("| %.0f%% | %s | %s |" % (100 * e / n, testi[k][:80].replace("|", "/"), sentito[:80]))
    os.makedirs(os.path.join(RADICE, "documentazione", "verifica"), exist_ok=True)
    with open(os.path.join(RADICE, "documentazione", "verifica", "ascolto_voce_%s.md" % indice["cartella"]), "w") as f:
        f.write("\n".join(righe) + "\n")
    with open(os.path.join(RADICE, "documentazione", "verifica", "ascolto_voce_%s.json" % indice["cartella"]), "w") as f:
        json.dump({"wer": wer, "frasi": len(ris), "brutte": [[testi[r[0]], r[1]] for r in brutte]}, f, ensure_ascii=False, indent=1)
    print("\n".join(righe[:40]))


if __name__ == "__main__":
    main()
