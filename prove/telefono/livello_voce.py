"""La voce si sente sopra musica e mare, dall'altoparlante di un telefono?

Il gioco vero suona dentro un OfflineAudioContext (stesso mixer, stesso compressore): una volta la sola voce, una volta
musica, bordone, mare ed effetti abbassati come quando la voce parla. Poi tutto passa da un filtro che imita
l'altoparlante di un telefono (300-8000 Hz) e si confronta il volume, pesato come sente l'orecchio (curva A).
Traguardo: voce almeno 20 dB sopra musica e mare (il valore che WCAG 1.4.7 chiede per il parlato con un sottofondo),
almeno 10 dB sopra gli effetti forti, e nessuna frase più piano delle altre di oltre 6 dB.

Uso:  python3 prove/telefono/livello_voce.py [quante frasi]     Scrive anche altoparlante.f32 per il banco del soffio.
"""
import asyncio, json, os, sys
import numpy as np
from playwright.async_api import async_playwright
from scipy import signal
from comune import CHROME, RADICE, TMP, servi

FS = 48000
RENDER = r"""async (o) => {
  const c = new OfflineAudioContext(1, 48000 * o.sec, 48000);
  Salvataggio.imposta('suoni', true); Salvataggio.imposta('musica', true);
  Suoni.provaContesto(c);
  if (o.voce) {
    const b = await c.decodeAudioData(await (await fetch('voce/' + o.voce)).arrayBuffer());
    const s = c.createBufferSource(); s.buffer = b; s.connect(Suoni.uscita('voce')); s.start(0.6);
  }
  if (o.musica) Suoni.provaMusica(o.musica, o.sec, true);
  if (o.mare) { Suoni.ambiente(null); Suoni.ambiente('mare'); }
  if (o.effetto) Suoni[o.effetto](3);
  if (o.abbassa) Suoni.abbassa(true);
  const r = await c.startRendering();
  if (o.abbassa) Suoni.abbassa(false);
  const d = new Uint8Array(r.getChannelData(0).buffer); let t = '';
  for (let i = 0; i < d.length; i += 32768) t += String.fromCharCode.apply(null, d.subarray(i, i + 32768));
  return btoa(t);
}"""


def telefono(x):
    return signal.sosfilt(signal.butter(4, [300, 8000], "band", fs=FS, output="sos"), x)


def pesoA(x):
    f = np.fft.rfftfreq(len(x), 1 / FS)
    f2 = f ** 2
    r = 12194 ** 2 * f2 ** 2 / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2) + 1e-9)
    return np.fft.irfft(np.fft.rfft(x) * r * 1.259, len(x))


def volume(x, attivo=False):
    """volume medio in dB; con attivo=True solo i momenti in cui qualcuno parla"""
    n = FS // 20
    q = (x[: len(x) // n * n].reshape(-1, n) ** 2).mean(axis=1)
    if attivo:
        q = q[q > q.max() * 10 ** (-3)]
    return 10 * np.log10(q.mean() + 1e-15)


async def main():
    import base64
    quante = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    voci = json.load(open(os.path.join(RADICE, "voce", "voci.json")))
    cart = voci["predefinita"]
    ind = json.load(open(os.path.join(RADICE, "voce", cart, "indice.json")))
    chiavi = sorted(ind["frasi"])
    chiavi = chiavi[:: max(1, len(chiavi) // quante)][:quante]
    base, server = servi()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page()
        await pg.goto(base + "/index.html")
        await pg.wait_for_timeout(700)

        async def suona(**o):
            return np.frombuffer(base64.b64decode(await pg.evaluate(RENDER, o)), "<f4").astype(float)
        voce = {}
        for k in chiavi:
            x = await suona(sec=12, voce=cart + "/" + k + ind["estensione"])
            voce[k] = volume(pesoA(telefono(x)), True)
        fondo = {}
        for st in ("greca", "andalusa"):
            x = await suona(sec=16, musica=st, mare=True, abbassa=True)
            fondo["musica %s e mare" % st] = volume(pesoA(telefono(x))[FS * 4:])
            pieno = await suona(sec=16, musica=st, mare=True)
            if st == "greca":
                lungo = np.concatenate([telefono(pieno)[FS * 4:]] * 8)[: 90 * FS]
                os.makedirs(TMP + "/suoni", exist_ok=True)
                (lungo / np.sqrt(np.mean(lungo ** 2))).astype("<f4").tofile(TMP + "/suoni/altoparlante.f32")
        effetti = {}
        for e in ("tuono", "fiammata", "whoosh", "scoppio", "fanfara", "vento", "salto", "ding", "battito"):
            x = pesoA(telefono(await suona(sec=4, effetto=e, abbassa=True)))
            effetti[e] = volume(x, True)
        await b.close()
    server.shutdown()
    v = np.array(sorted(voce.values()))
    med, minv = float(np.median(v)), float(v[0])
    print("voce %s, %d frasi: metà a %.1f dB, la più piano %.1f, la più forte %.1f" % (cart, len(v), med, minv, v[-1]))
    male = []
    for n, f in fondo.items():
        print("  %-24s %6.1f dB   voce sopra di %.1f dB (la più piano: %.1f)" % (n, f, med - f, minv - f))
        if minv - f < 20:
            male.append(n)
    for n, f in effetti.items():
        print("  effetto %-16s %6.1f dB   voce sopra di %.1f dB" % (n, f, med - f))
        if med - f < 10:
            male.append("effetto " + n)
    if med - minv > 6:
        male.append("frasi troppo diverse di volume")
    print("ESITO:", "a posto" if not male else "da correggere: " + ", ".join(male))
    return 1 if male else 0


sys.exit(asyncio.run(main()))
