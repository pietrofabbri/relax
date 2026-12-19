"""Genera la voce del gioco: un file audio per ogni frase, con una voce neurale che funziona senza internet.

Motore: Piper (https://github.com/rhasspy/piper, licenza MIT; pip install piper-tts).
Le voci italiane di Piper (per esempio it_IT-paola-medium) si scaricano da
https://huggingface.co/rhasspy/piper-voices e si mettono in strumenti/modelli/ (due file: .onnx e .onnx.json).
I modelli non vanno nel repository (sono grandi): .gitignore li esclude.

Che cosa fa, per ogni frase di voce/frasi.json (preparato da strumenti/voce_testi.py):
  1. sintesi con Piper, un po' più lenta del normale (per ragazzi);
  2. toglie il silenzio all'inizio e alla fine, lascia 60 ms di respiro, sfuma i bordi;
  3. uguaglia il volume (stessa intensità media per tutte le frasi, picco sotto -1 dB);
  4. codifica in AAC (.m4a, mono, 40 kbit/s): si sente su tutti i telefoni, anche iPhone;
  5. scrive voce/<cartella>/indice.json (le frasi di quella voce) e aggiorna voce/voci.json,
     l'elenco delle voci tra cui si sceglie nelle impostazioni del gioco (js/voce.js).
     Per ogni file .json c'è anche un .js uguale: serve quando il gioco si apre da una chiavetta.
Rifà solo le frasi nuove o cambiate. Alla fine controlla le frasi strane (troppo lente, troppo veloci,
troppo silenziose) e scrive documentazione/verifica/voce.md.

Uso:
    python3 strumenti/voci.py --modello strumenti/modelli/it_IT-paola-medium.onnx
    python3 strumenti/voci.py --prova          # suoni finti al posto della voce, per collaudare il percorso
Opzioni: --lento 1.2 (più alto = più lento), --solo 50 (solo le prime 50 frasi, per sentire come viene)
"""
import argparse
import concurrent.futures as cf
import hashlib
import io
import json
import os
import subprocess
import sys
import time
import wave

import numpy as np

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
sys.path.insert(0, QUI)
import voce_testi as VT  # noqa: E402

FREQ_USCITA = 24000

# Correzioni ai fonemi che espeak-ng sbaglia (alfabeto fonetico internazionale, come lo scrive espeak).
# Si applicano dopo la fonetizzazione, prima della voce. Controllate con il riconoscitore (ascolta_voce.py).
FONEMI = {
    "ɡatsːˈɛll": "ɡadzːˈɛll",   # gazzella, gazzelle: la «zz» è sonora (come in «azzurro»)
}
VOLUME_RMS = 10 ** (-19 / 20)   # intensità media di ogni frase
PICCO = 10 ** (-1 / 20)


def rifinisci(x, sr):
    """Taglia il silenzio, sfuma i bordi, uguaglia il volume. x: float32 tra -1 e 1."""
    fin = max(1, int(sr * 0.01))
    if len(x) < fin * 3:
        return x
    forza = np.sqrt(np.convolve(x ** 2, np.ones(fin) / fin, mode="same"))
    soglia = max(forza.max() * 0.03, 1e-4)
    dove = np.where(forza > soglia)[0]
    if len(dove):
        a = max(0, dove[0] - int(sr * 0.06))
        z = min(len(x), dove[-1] + int(sr * 0.12))
        x = x[a:z]
    sf = min(len(x) // 4, int(sr * 0.015))
    if sf > 1:
        x[:sf] *= np.linspace(0, 1, sf)
        x[-sf:] *= np.linspace(1, 0, sf)
    # intensità media misurata solo dove si parla
    parlato = x[np.abs(x) > 0.01]
    rms = np.sqrt(np.mean(parlato ** 2)) if len(parlato) else 0
    if rms > 0:
        x = x * (VOLUME_RMS / rms)
    p = np.abs(x).max()
    if p > PICCO:
        x = x * (PICCO / p)
    return np.concatenate([np.zeros(int(sr * 0.03), np.float32), x.astype(np.float32), np.zeros(int(sr * 0.03), np.float32)])


def codifica(x, sr, destinazione):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                    "-ar", str(FREQ_USCITA), "-c:a", "aac", "-b:a", "48k", "-movflags", "+faststart", destinazione],
                   input=pcm, check=True)


class Piper:
    def __init__(self, modello, lento, modo="lessico", rumore=0.6, rumore_durate=0.75):
        """modo: come si passa dal testo ai fonemi (strumenti/fonemi.py). rumore: variabilità della voce
        (più basso = più pulita e regolare, troppo basso = piatta); rumore_durate: variabilità del ritmo."""
        from piper import PiperVoice, SynthesisConfig
        self.voce = PiperVoice.load(modello)
        self.modo = modo
        self.cfg = SynthesisConfig(length_scale=lento, noise_scale=rumore, noise_w_scale=rumore_durate)
        self.nome = os.path.basename(modello).replace(".onnx", "")
        self.sr = self.voce.config.sample_rate
        carta = modello + ".json"
        self.info = json.load(open(carta)) if os.path.exists(carta) else {}

    def di(self, testo):
        """Fonemi (espeak-ng), correzioni del lessico fonetico, poi la voce; una pausa breve tra le frasi."""
        import unicodedata
        import fonemi as FN
        pezzi = []
        for f in FN.fonemi(testo, self.modo):
            if not f.strip():
                continue
            for da, a in FONEMI.items():
                f = f.replace(da, a)
            audio = self.voce.phoneme_ids_to_audio(self.voce.phonemes_to_ids(list(unicodedata.normalize("NFD", f.strip()))), self.cfg)
            if isinstance(audio, tuple):
                audio = audio[0]
            audio = np.asarray(audio, dtype=np.float32)
            m = np.abs(audio).max()
            if m > 1e-6:
                audio = audio / m * 0.9
            if pezzi:
                pezzi.append(np.zeros(int(self.sr * 0.22), np.float32))
            pezzi.append(audio)
        return np.concatenate(pezzi) if pezzi else np.zeros(int(self.sr * 0.2), np.float32)


class Kokoro:
    """
    Kokoro-82M (https://github.com/hexgrad/kokoro, licenza Apache 2.0), modello ONNX quantizzato q8,
    eseguito direttamente con onnxruntime. Voci italiane: «if_sara» e «im_nicola» (file .bin del pacchetto
    npm kokoro-js: 510 vettori di stile da 256 numeri). I fonemi sono quelli di strumenti/fonemi.py, con le
    affricate scritte come un solo simbolo, come fa misaki (la libreria di Kokoro) per l'italiano.
    """
    sr = 24000
    AFFRICATE = [("dʒ", "ʤ"), ("tʃ", "ʧ"), ("dz", "ʣ"), ("ts", "ʦ")]

    def __init__(self, modello, voce, lento, modo="lessico"):
        import onnxruntime as ort
        so = ort.SessionOptions()
        so.intra_op_num_threads = 2
        self.sess = ort.InferenceSession(modello, so, providers=["CPUExecutionProvider"])
        self.ingressi = {i.name: i for i in self.sess.get_inputs()}
        self.vocab = json.load(open(os.path.join(QUI, "kokoro_vocab.json")))["vocab"]
        self.stili = np.fromfile(voce, dtype=np.float32).reshape(-1, 1, 256)
        self.velocita = 1.0 / lento
        self.modo = modo
        self.nome = "kokoro-" + os.path.basename(voce).replace(".bin", "")
        self.info = {"dataset": "Kokoro-82M, voce " + os.path.basename(voce).replace(".bin", "")}

    def token(self, f):
        for a, b in self.AFFRICATE:
            f = f.replace(a, b)
        return [self.vocab[c] for c in f if c in self.vocab]

    def di(self, testo):
        import fonemi as FN
        pezzi = []
        for f in FN.fonemi(testo, self.modo):
            t = self.token(f.strip())[:510]
            if not t:
                continue
            nome_id = "input_ids" if "input_ids" in self.ingressi else "tokens"
            audio = self.sess.run(None, {
                nome_id: np.array([[0, *t, 0]], dtype=np.int64),
                "style": self.stili[len(t) - 1].astype(np.float32),
                "speed": np.array([self.velocita], dtype=np.float32),
            })[0]
            audio = np.asarray(audio, dtype=np.float32).ravel()
            if pezzi:
                pezzi.append(np.zeros(int(self.sr * 0.22), np.float32))
            pezzi.append(audio)
        return np.concatenate(pezzi) if pezzi else np.zeros(int(self.sr * 0.2), np.float32)


class Prova:
    """Al posto della voce, un suono lungo quanto la frase letta a 13 caratteri al secondo: serve a collaudare il percorso."""
    nome = "prova"
    sr = 24000
    info = {}

    def di(self, testo):
        dur = 0.25 + len(testo) / 13
        t = np.arange(int(self.sr * dur)) / self.sr
        f = 180 + (int(hashlib.md5(testo.encode()).hexdigest()[:4], 16) % 200)
        return (0.3 * np.sin(2 * np.pi * f * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t))).astype(np.float32)


def lavora(args):
    motore, k, testo_voce, cartella = args
    x = motore.di(testo_voce)
    x = rifinisci(x, motore.sr)
    codifica(x, motore.sr, os.path.join(cartella, k + ".m4a"))
    return k, round(len(x) / motore.sr, 2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--modello", help="voce Piper (.onnx) oppure modello Kokoro (.onnx, con --voce)")
    ap.add_argument("--voce", help="Kokoro: file della voce (.bin), per esempio strumenti/modelli/if_sara.bin")
    ap.add_argument("--modo", default="lessico", help="fonemi: espeak, pulito, lessico (strumenti/fonemi.py)")
    ap.add_argument("--prova", action="store_true")
    ap.add_argument("--lento", type=float, default=1.1)
    ap.add_argument("--solo", type=int, default=0)
    ap.add_argument("--uscita", default=os.path.join(RADICE, "voce"))
    ap.add_argument("--nome", help="nome della voce nelle impostazioni, per esempio «Paola»")
    ap.add_argument("--descrizione", default="", help="una riga che la descrive, per le impostazioni")
    ap.add_argument("--predefinita", action="store_true", help="la voce che il gioco usa se non se ne sceglie un'altra")
    a = ap.parse_args()
    if not a.prova and not a.modello:
        ap.error("serve --modello (una voce Piper) oppure --prova")
    if a.prova:
        motore = Prova()
    elif a.voce:
        motore = Kokoro(a.modello, a.voce, a.lento, a.modo)
    else:
        motore = Piper(a.modello, a.lento, a.modo, 0.4, 0.6)

    frasi = VT.frasi()
    cartella = os.path.join(a.uscita, motore.nome)
    os.makedirs(cartella, exist_ok=True)
    vecchio_p = os.path.join(cartella, "indice.json")
    vecchio = json.load(open(vecchio_p)) if os.path.exists(vecchio_p) else {}
    # la versione 20 teneva un solo indice in voce/indice.json
    unico = os.path.join(a.uscita, "indice.json")
    if not vecchio and os.path.exists(unico):
        vecchio = json.load(open(unico))
    # se cambiano la velocità o le correzioni dei fonemi, si rifà tutto
    firma = hashlib.md5((json.dumps(FONEMI, sort_keys=True) + str(a.lento) + a.modo).encode()).hexdigest()[:8]
    stessa = vecchio.get("cartella") == motore.nome and (vecchio.get("voce") or {}).get("firma") == firma
    fatte = vecchio.get("frasi", {}) if stessa else {}
    # i testi detti l'ultima volta stanno accanto ai file (il gioco non li scarica)
    pt = os.path.join(cartella, "testi.json")
    testi_fatti = json.load(open(pt)) if os.path.exists(pt) and stessa else {}

    da_fare = [(k, v) for k, v in frasi.items()
               if not (k in fatte and testi_fatti.get(k) == v["voce"] and os.path.exists(os.path.join(cartella, k + ".m4a")))]
    if a.solo:
        da_fare = da_fare[:a.solo]
    print("%d frasi, da fare %d, voce %s" % (len(frasi), len(da_fare), motore.nome))
    inizio = time.time()
    nuove = {}
    # Piper usa già più core: due lavori insieme bastano
    with cf.ThreadPoolExecutor(max_workers=2) as ex:
        for i, (k, dur) in enumerate(ex.map(lavora, [(motore, k, v["voce"], cartella) for k, v in da_fare])):
            nuove[k] = dur
            if i % 200 == 0:
                print("  %d/%d  %.0f s" % (i, len(da_fare), time.time() - inizio))
    durate = {k: (nuove.get(k) if k in nuove else fatte.get(k, [0])[0]) for k in frasi if k in nuove or k in fatte}
    # i file di frasi che non ci sono più si tolgono
    for f in os.listdir(cartella):
        if f.endswith(".m4a") and f[:-4] not in frasi:
            os.remove(os.path.join(cartella, f))
    licenza = (motore.info.get("dataset") or motore.info.get("language", {}).get("name_english")) if motore.info else None
    indice = {
        "cartella": motore.nome, "estensione": ".m4a",
        "voce": {"nome": motore.nome, "motore": "prova" if a.prova else ("Kokoro" if a.voce else "Piper"), "fonemi": a.modo, "lento": a.lento, "firma": firma, "dati": licenza},
        "frasi": {k: [durate[k]] for k in sorted(durate)},
    }
    with open(os.path.join(cartella, "testi.json"), "w", encoding="utf-8") as f:
        json.dump({k: frasi[k]["voce"] for k in sorted(durate)}, f, ensure_ascii=False, indent=0)
    with open(vecchio_p, "w", encoding="utf-8") as f:
        json.dump(indice, f, ensure_ascii=False, separators=(",", ":"))
    # lo stesso indice come script: serve quando il gioco si apre da una chiavetta (file://), dove fetch non funziona
    with open(os.path.join(cartella, "indice.js"), "w", encoding="utf-8") as f:
        f.write("window.RESPIRA_VOCI = window.RESPIRA_VOCI || {};\nwindow.RESPIRA_VOCI[%s] = %s;\n" % (
            json.dumps(motore.nome), json.dumps(indice, ensure_ascii=False, separators=(",", ":"))))
    # l'elenco delle voci
    pe = os.path.join(a.uscita, "voci.json")
    elenco = json.load(open(pe)) if os.path.exists(pe) else {"predefinita": None, "voci": []}
    voce = {"cartella": motore.nome, "nome": a.nome or motore.nome, "descrizione": a.descrizione,
            "prova": "Ciao. Leggo io le frasi del gioco."}
    elenco["voci"] = [v for v in elenco["voci"] if v["cartella"] != motore.nome] + [voce]
    if a.predefinita or not elenco.get("predefinita"):
        elenco["predefinita"] = motore.nome
    with open(pe, "w", encoding="utf-8") as f:
        json.dump(elenco, f, ensure_ascii=False, indent=1)
    with open(os.path.join(a.uscita, "voci.js"), "w", encoding="utf-8") as f:
        f.write("window.RESPIRA_VOCI_ELENCO = " + json.dumps(elenco, ensure_ascii=False) + ";\n")
    for vecchio_unico in ("indice.json", "indice.js"):
        if os.path.exists(os.path.join(a.uscita, vecchio_unico)):
            os.remove(os.path.join(a.uscita, vecchio_unico))
    controlla(frasi, durate, cartella, motore)


def controlla(frasi, durate, cartella, motore):
    """Le frasi strane: velocità molto diversa dalle altre (parole saltate o silenzi), file mancanti."""
    righe = []
    vel = {k: len(frasi[k]["voce"]) / d for k, d in durate.items() if d > 0.4 and len(frasi[k]["voce"]) > 12}
    if vel:
        med = float(np.median(list(vel.values())))
        lente = sorted([k for k, v in vel.items() if v < med * 0.55], key=lambda k: vel[k])
        veloci = sorted([k for k, v in vel.items() if v > med * 1.7], key=lambda k: -vel[k])
    else:
        med, lente, veloci = 0, [], []
    mancano = [k for k in frasi if k not in durate]
    peso = sum(os.path.getsize(os.path.join(cartella, f)) for f in os.listdir(cartella) if f.endswith(".m4a"))
    righe += ["# La voce del gioco", "",
              "Prodotto da `strumenti/voci.py` il %s. Voce: %s." % (time.strftime("%Y-%m-%d %H:%M"), motore.nome), "",
              "- Frasi: %d (mancano %d)." % (len(frasi), len(mancano)),
              "- Durata totale: %.0f minuti. Peso: %.1f MB (i file si scaricano solo quando servono)." % (sum(durate.values()) / 60, peso / 1e6),
              "- Velocità tipica: %.1f caratteri al secondo." % med, "",
              "## Da ascoltare", "",
              "Frasi molto più lente delle altre (possibili silenzi o parole ripetute) o molto più veloci (possibili parole saltate):", ""]
    for k in lente[:30]:
        righe.append("- lenta (%.1f car/s): %s" % (vel[k], frasi[k]["testo"][:90]))
    for k in veloci[:30]:
        righe.append("- veloce (%.1f car/s): %s" % (vel[k], frasi[k]["testo"][:90]))
    if not lente and not veloci:
        righe.append("Nessuna.")
    righe += ["", "## Pronuncia dei nomi", "", "| Nome | Come lo scrive per la voce | Fonemi usati |", "| --- | --- | --- |"]
    try:
        import fonemi as FN
        for n in VT.NOMI:
            v = VT.per_la_voce(n)
            righe.append("| %s | %s | %s |" % (n, v, " ".join(FN.fonemi(v, getattr(motore, "modo", "espeak")))))
    except Exception as e:  # noqa: BLE001
        righe.append("(fonemi non disponibili: %s)" % e)
    os.makedirs(os.path.join(RADICE, "documentazione", "verifica"), exist_ok=True)
    if motore.nome != "prova":
        with open(os.path.join(RADICE, "documentazione", "verifica", "voce.md"), "w") as f:
            f.write("\n".join(righe) + "\n")
    print("\n".join(righe[:12]))


if __name__ == "__main__":
    main()
