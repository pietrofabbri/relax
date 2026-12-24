"""Suoni finti per provare il soffio senza telefono: soffi, respiri, brusio d'aula, applausi, colpi, silenzio.

Uso:  python3 prove/telefono/genera_suoni.py [cartella]      (predefinita: /tmp/relax/suoni)
Serve numpy, scipy, espeak-ng. Ogni suono è un file .f32 (mono, 48000 Hz, volume medio RMS = 1):
il banco di prova lo porta poi al livello voluto. I suoni sono sintetici: niente registrazioni di persone.

Modelli dei soffi (approssimati, dichiarati):
  soffio_vento   aria che arriva sul microfono: energia soprattutto sotto 500 Hz, a folate
  soffio_fruscio aria che passa accanto: fruscio largo tra 300 e 5000 Hz
  soffio_misto   metà e metà, come tenendo il telefono in mano; è il caso di riferimento
  respiro        respiro dal naso, a riposo: fruscio 400-2500 Hz
"""
import os, subprocess, sys, tempfile
import numpy as np
from scipy import signal
from scipy.io import wavfile

FS = 48000
rng = np.random.default_rng(12)
FRASI = ["Prendi il quaderno rosso che è sul banco", "Oggi piove e non andiamo in cortile", "Ma quanto manca alla fine dell'ora",
         "Io ho fatto due punti in più di te", "Aspetta, fammi vedere come si fa", "La finestra è aperta e fa freddo",
         "Allora, domani portiamo le figure", "No, tocca a me, tu hai già giocato", "Guarda, la barca si muove da sola",
         "Chi mi presta una matita blu", "Secondo me la risposta è la seconda", "Abbassa il volume, non sento niente"]


def norma(x):
    x = x - x.mean()
    return (x / np.sqrt(np.mean(x ** 2))).astype(np.float32)


def spettro(n, forma):
    """rumore con lo spettro voluto: forma(f) dà l'ampiezza a ogni frequenza"""
    X = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / FS)
    return norma(np.fft.irfft(X * forma(np.maximum(f, 1)), n))


def folate(n, prof, banda=6):
    """variazioni lente di volume (l'aria non è mai ferma)"""
    b = signal.butter(2, banda, fs=1000, output="sos")
    l = signal.sosfilt(b, rng.standard_normal(n // 48 + 1000))[1000:]
    l = l / l.std()
    return np.exp(prof * np.interp(np.arange(n) / 48, np.arange(len(l)), l))


def banda(x, a, b, o=2):
    return signal.sosfilt(signal.butter(o, [a, b], "band", fs=FS, output="sos"), x)


def soffi(sec):
    n = sec * FS
    vento = norma(spettro(n, lambda f: 1 / (1 + (f / 180) ** 1.3) * (f / 60) / np.sqrt(1 + (f / 60) ** 2)) * folate(n, 0.35, 9))
    fruscio = norma(spettro(n, lambda f: 1 / np.sqrt((1 + (300 / f) ** 4) * (1 + (f / 3500) ** 4))) * folate(n, 0.12, 5))
    naso = norma(spettro(n, lambda f: 1 / np.sqrt((1 + (400 / f) ** 4) * (1 + (f / 2500) ** 4))) * folate(n, 0.15, 4))
    return {"soffio_vento": vento, "soffio_fruscio": fruscio, "soffio_misto": norma(vento + fruscio), "respiro": naso}


def parla(frase, voce, tono, vel):
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        subprocess.run(["espeak-ng", "-v", voce, "-p", str(tono), "-s", str(vel), "-w", t.name, frase], check=True)
        fs, x = wavfile.read(t.name)
    x = x.astype(float) / 32768
    return signal.resample_poly(x, FS, fs)


def stanza(x, rt):
    """riverbero dell'aula (rumore che si spegne)"""
    n = int(rt * FS)
    ir = rng.standard_normal(n) * 10 ** (-3 * np.arange(n) / n)
    ir[0] = 6
    return signal.fftconvolve(x, ir)[: len(x)]


def brusio(voci, sec, rt=0.7):
    n = sec * FS
    out = np.zeros(n)
    varianti = ["", "+f1", "+f2", "+f3", "+f4", "+f5", "+m1", "+m3", "+m5"]
    for v in range(voci):
        voce, tono, vel = "it" + varianti[v % len(varianti)], int(rng.integers(45, 90)), int(rng.integers(150, 210))
        i = int(rng.integers(0, FS))
        g = 10 ** (rng.uniform(-8, 0) / 20)     # chi è vicino e chi è lontano
        while i < n:
            p = parla(FRASI[int(rng.integers(len(FRASI)))], voce, tono, vel)
            p = g * p / np.sqrt(np.mean(p ** 2))
            k = min(len(p), n - i)
            out[i:i + k] += p[:k]
            i += len(p) + int(rng.uniform(0.1, 1.5) * FS)
    return norma(banda(stanza(out, rt), 90, 9000))


def battimani(quando, n, voce=0):
    x = np.zeros(n)
    f0 = rng.uniform(700, 1800)
    for t in quando:
        i, k = int(t * FS), int(0.03 * FS)
        if i + k >= n:
            continue
        c = banda(rng.standard_normal(k), f0 * 0.6, f0 * 2.2) * np.exp(-np.arange(k) / (0.004 * FS))
        x[i:i + k] += c * rng.uniform(0.6, 1)
    return x


def applausi(mani, sec):
    n = sec * FS
    x = sum(battimani(np.arange(rng.uniform(0, 0.3), sec, rng.uniform(0.2, 0.33)) + rng.normal(0, 0.015), n) for _ in range(mani))
    return norma(stanza(x, 0.6))


def colpi(sec):
    """pugni sul banco e libri che cadono: uno ogni 1,5 secondi circa"""
    n = sec * FS
    x = np.zeros(n)
    t = 0.7
    while t < sec - 0.5:
        k, i = int(0.35 * FS), int(t * FS)
        tt = np.arange(k) / FS
        x[i:i + k] += np.sin(2 * np.pi * rng.uniform(80, 160) * tt) * np.exp(-tt / 0.05) + 0.6 * rng.standard_normal(k) * np.exp(-tt / 0.012)
        t += rng.uniform(1.0, 2.0)
    return norma(stanza(x, 0.5))


def main():
    dove = sys.argv[1] if len(sys.argv) > 1 else "/tmp/relax/suoni"
    os.makedirs(dove, exist_ok=True)
    S = 90
    suoni = soffi(S)
    suoni["silenzio"] = spettro(S * FS, lambda f: 1 / np.sqrt(1 + 200 / f))
    suoni["ventola"] = spettro(S * FS, lambda f: 1 / (1 + (f / 250)))
    suoni["brusio_classe"] = brusio(22, S)
    suoni["brusio_gruppo"] = brusio(5, S, 0.5)
    suoni["voce_vicina"] = brusio(1, S, 0.3)
    suoni["applausi"] = applausi(18, S)
    suoni["colpi"] = colpi(S)
    for k, x in suoni.items():
        x.astype("<f4").tofile(os.path.join(dove, k + ".f32"))
    print("scritti", len(suoni), "suoni di", S, "secondi in", dove)


if __name__ == "__main__":
    main()
