"""Banco di prova della voce: confronta versioni diverse sulle stesse frasi, con quattro misure.

Perché: la voce del gioco era «un po' sporca, con un leggero accento napoletano». Chi programma non può
ascoltare tutto, quindi ogni versione viene misurata:
  1. FONEMI NON ITALIANI: suoni che l'italiano standard non ha (le vocali ridotte [ɪ] [ʊ] di espeak, che
     fanno sentire l'accento del Sud). Obiettivo: zero.
  2. ACCORDO CON IL DIZIONARIO: per le parole del dizionario di pronuncia (gruut), quante hanno accento e
     vocali (e/ɛ, o/ɔ) come in italiano standard.
  3. PAROLE CAPITE: un riconoscitore vocale (Vosk) trascrive ogni frase; quante parole riconosce.
  4. QUALITÀ (DNSMOS, Microsoft, https://github.com/microsoft/DNS-Challenge): un modello che stima da 1 a 5
     come un ascoltatore giudicherebbe la voce. SIG = pulizia della voce (distorsioni, «sporco»),
     BAK = rumore di fondo, OVRL = giudizio complessivo.
Le misure non sostituiscono l'orecchio: le frasi d'esempio di ogni versione vanno anche ascoltate
(il programma le prepara in una cartella).

Uso:
    python3 strumenti/prova_voci.py                     # 60 frasi, tutte le versioni
    python3 strumenti/prova_voci.py --frasi 30 --esempi /tmp/ascolto
Scrive documentazione/verifica/prova_voci.md e .json
"""
import argparse
import json
import os
import random
import subprocess
import sys
import time
import warnings

import numpy as np

warnings.filterwarnings("ignore")
QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
sys.path.insert(0, QUI)
import ascolta_voce as AV  # noqa: E402
import fonemi as FN  # noqa: E402
import voce_testi as VT  # noqa: E402
import voci as VO  # noqa: E402

MODELLO = os.path.join(QUI, "modelli", "it_IT-paola-medium.onnx")
KOKORO = os.path.join(QUI, "modelli", "kokoro-v1.0-q8.onnx")
# (nome, motore, voce, modo dei fonemi, rumore, rumore delle durate, codifica)
# Prima prova (17/12): Piper con fonemi espeak, puliti e dal dizionario, rumore 0.6/0.4, codifiche aac40/aac64/wav:
# fonemi non italiani da 164 a 0 e accordo con il dizionario da 84% a 100%, ma la pulizia DNSMOS resta 3.57
# con tutte le varianti (anche senza compressione e con filtri): il limite è il modello. Da qui la prova con Kokoro.
VERSIONI = [
    ("Piper Paola, attuale", "piper", "paola", "espeak", 0.6, 0.75, "aac40"),
    ("Piper Paola, dizionario e voce più ferma", "piper", "paola", "lessico", 0.4, 0.6, "aac64"),
    ("Kokoro Sara, fonemi di espeak", "kokoro", "if_sara", "espeak", 0, 0, "aac64"),
    ("Kokoro Sara, dizionario", "kokoro", "if_sara", "lessico", 0, 0, "aac64"),
    ("Kokoro Nicola, dizionario", "kokoro", "im_nicola", "lessico", 0, 0, "aac64"),
]
import sys as _sys
if "--solo" in _sys.argv:
    _scelte = _sys.argv[_sys.argv.index("--solo") + 1].split(",")
    VERSIONI = [v for i, v in enumerate(VERSIONI) if str(i + 1) in _scelte]
CODIFICHE = {
    "aac40": ["-ar", "24000", "-c:a", "aac", "-b:a", "40k"],
    "aac64": ["-c:a", "aac", "-b:a", "64k"],
}
ESEMPI = [
    "Hayy cresce sull'isola. Una gazzella lo trova e lo allatta.",
    "Quando hai paura, il cuore corre e il respiro si fa veloce.",
    "Respira piano: dentro con il naso, fuori con la bocca, lento e leggero.",
    "Ulisse tiene il timone per nove giorni. Poi vede i fuochi di Itaca.",
    "Il sangue porta l'ossigeno ai muscoli. Ogni battito lo spinge un po' più lontano.",
    "Eolo chiude tutti i venti in un otre. Fuori resta solo Zefiro.",
]


def codifica_e_rileggi(x, sr, cod, dest=None):
    """Passa la voce dalla codifica scelta e la rilegge (per misurare quello che sentirà il giocatore)."""
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    if cod == "wav":
        if dest:
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-", dest + ".wav"], input=pcm, check=True)
        return x, sr
    tmp = (dest or "/tmp/_prova_voci") + ".m4a"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-"] + CODIFICHE[cod] + [tmp], input=pcm, check=True)
    y = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", tmp, "-ar", str(sr), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(y, np.float32), sr


def dnsmos(x, sr):
    import librosa
    from speechmos import dnsmos as D
    y = librosa.resample(x, orig_sr=sr, target_sr=16000) if sr != 16000 else x
    r = D.run(np.clip(y, -1, 1).astype(np.float32), sr=16000)
    return {k: float(r[k]) for k in ("sig_mos", "bak_mos", "ovrl_mos", "p808_mos")}


def capite(x, sr, testo_voce):
    import librosa
    from vosk import KaldiRecognizer, Model, SetLogLevel
    SetLogLevel(-1)
    if not hasattr(capite, "m"):
        capite.m = Model(AV.MODELLO)
    y = librosa.resample(x, orig_sr=sr, target_sr=16000)
    r = KaldiRecognizer(capite.m, 16000)
    r.AcceptWaveform((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
    sentito = json.loads(r.FinalResult()).get("text", "")
    atteso = [p for p in AV.parole(testo_voce) if p not in AV.IGNORA]
    capito = [p for p in AV.parole(sentito) if p not in AV.IGNORA]
    return AV.distanza(atteso, capito), len(atteso)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--frasi", type=int, default=60)
    ap.add_argument("--esempi", default=os.path.join(RADICE, "documentazione", "verifica", "ascolto"))
    ap.add_argument("--solo", default="")
    a = ap.parse_args()
    F = VT.frasi()
    candidati = sorted(v["voce"] for v in F.values() if v["da"] != "numero" and 30 <= len(v["voce"]) <= 160)
    rnd = random.Random(5)
    campione = rnd.sample(candidati, min(a.frasi, len(candidati)))
    esempi = [VT.per_la_voce(t) for t in ESEMPI]
    ris = []
    for numero, (nome, motore, chi, modo, rum, rumd, cod) in enumerate(VERSIONI, 1):
        t0 = time.time()
        if motore == "piper":
            voce = VO.Piper(MODELLO, 1.2, modo, rum, rumd)
        else:
            voce = VO.Kokoro(KOKORO, os.path.join(QUI, "modelli", chi + ".bin"), 1.1, modo)
        mos, err, par, nonit, acc_g, acc_t = [], 0, 0, 0, 0, 0
        for testo in campione:
            fon = FN.fonemi(testo, modo)
            nonit += FN.non_italiani(fon)
            x = VO.rifinisci(voce.di(testo), voce.sr)
            y, sr = codifica_e_rileggi(x, voce.sr, cod)
            mos.append(dnsmos(y, sr))
            e, n = capite(y, sr, testo)
            err += e
            par += n
            g, t = FN.accordo(testo, lambda w: FN.fonemi(w, modo))
            acc_g += g
            acc_t += t
        # le frasi d'esempio, da ascoltare
        cartella = os.path.join(a.esempi, str(numero))
        os.makedirs(cartella, exist_ok=True)
        for i, testo in enumerate(esempi):
            x = VO.rifinisci(voce.di(testo), voce.sr)
            codifica_e_rileggi(x, voce.sr, cod, os.path.join(cartella, "%d" % (i + 1)))
        r = {"versione": nome, "motore": motore, "voce": chi, "modo": modo, "rumore": rum, "rumore_durate": rumd, "codifica": cod,
             "non_italiani": nonit, "accordo": acc_g / max(1, acc_t), "parole_capite": 1 - err / max(1, par),
             **{k: float(np.mean([m[k] for m in mos])) for k in mos[0]}, "secondi": round(time.time() - t0)}
        ris.append(r)
        print("%-48s nonIT %4d  dizionario %3.0f%%  capite %3.0f%%  SIG %.2f  BAK %.2f  OVRL %.2f" % (
            nome, nonit, 100 * r["accordo"], 100 * r["parole_capite"], r["sig_mos"], r["bak_mos"], r["ovrl_mos"]), flush=True)
    righe = ["# Banco di prova della voce", "",
             "Prodotto da `strumenti/prova_voci.py` il %s, su %d frasi del gioco scelte a caso (sempre le stesse)." % (time.strftime("%Y-%m-%d %H:%M"), len(campione)), "",
             "| Versione | Fonemi non italiani | Accordo con il dizionario | Parole capite | Pulizia (SIG) | Fondo (BAK) | Complessivo (OVRL) |",
             "| --- | --- | --- | --- | --- | --- | --- |"]
    for r in ris:
        righe.append("| %s | %d | %.0f%% | %.0f%% | %.2f | %.2f | %.2f |" % (r["versione"], r["non_italiani"], 100 * r["accordo"], 100 * r["parole_capite"], r["sig_mos"], r["bak_mos"], r["ovrl_mos"]))
    righe += ["", "SIG, BAK e OVRL vanno da 1 a 5 (DNSMOS). Le parole capite dipendono anche dal riconoscitore, che è piccolo.",
              "Frasi d'esempio di ogni versione: `documentazione/verifica/ascolto/<numero della versione>/`."]
    with open(os.path.join(RADICE, "documentazione", "verifica", "prova_voci.md"), "w") as f:
        f.write("\n".join(righe) + "\n")
    with open(os.path.join(RADICE, "documentazione", "verifica", "prova_voci.json"), "w") as f:
        json.dump({"versioni": ris, "esempi": ESEMPI}, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
