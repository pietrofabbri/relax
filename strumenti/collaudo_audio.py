"""Collaudo dell'audio, nel browser vero (Chrome con Playwright), senza altoparlanti.

1. EFFETTI E MUSICA. Ogni suono viene «suonato» dentro un OfflineAudioContext e misurato:
   picco (non deve superare 0 dB: niente gracchi), intensità (né troppo piano né troppo forte rispetto
   agli altri), durata, valori non validi. La musica dei due livelli viene misurata per 12 secondi.
   Poi si controlla che, quando parla la voce, il resto si abbassi davvero.
2. VOCE. Con le voci di prova (strumenti/voci.py --prova, in una cartella temporanea):
   - la chiave di ogni frase calcolata dal gioco è uguale a quella di Python;
   - ogni testo del gioco trova il suo file (o i suoi pezzi, se ha un numero dentro);
   - la voce suona davvero, abbassa la musica, e «zitto» la ferma;
   - nel gioco vero, con la lettura accesa, didascalie, capitoli e domande vengono letti;
   - una registrazione vostra prende il posto della voce del gioco.
3. REGISTRATORE (registra.html) con un microfono finto di Chrome: si registra una frase, si salva
   in un file e si ricarica su un altro «telefono».

Uso:
    python3 strumenti/collaudo_audio.py
Scrive documentazione/verifica/audio.md e audio.json
"""
import asyncio
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import time

from playwright.async_api import async_playwright

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
sys.path.insert(0, QUI)
import voce_testi as VT  # noqa: E402

CHROME = "/usr/bin/google-chrome"
BASE = None   # http://127.0.0.1:<porta>, come su GitHub Pages (impostato in main)
EFFETTI = ["ding", "pop", "salto", "ops", "tuono", "fiammata", "whoosh", "razzo", "scoppio", "fanfara", "stella", "battito", "scoperta", "vento", "tonfo"]

MISURA = r"""async (nome) => {
  const sr = 44100, dur = nome.startsWith('musica') ? 12 : 4;
  const off = new OfflineAudioContext(2, sr * dur, sr);
  Salvataggio.imposta('suoni', true); Salvataggio.imposta('musica', true);
  Suoni.provaContesto(off);
  if (nome === 'musica-greca') Suoni.provaMusica('greca', dur - 1);
  else if (nome === 'musica-andalusa') Suoni.provaMusica('andalusa', dur - 1);
  else if (nome === 'musica-abbassata') { Suoni.provaMusica('greca', dur - 1); Suoni.abbassa(true); }
  else Suoni[nome](nome === 'ding' ? 3 : nome === 'fanfara' ? 3 : undefined);
  const b = await off.startRendering();
  let picco = 0, somma = 0, n = 0, nan = 0, ultimo = 0;
  for (let ch = 0; ch < b.numberOfChannels; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < d.length; i++) {
      const v = d[i];
      if (!isFinite(v)) { nan++; continue; }
      const a = Math.abs(v);
      if (a > picco) picco = a;
      if (a > 0.001) { somma += v * v; n++; ultimo = Math.max(ultimo, i); }
    }
  }
  if (nome === 'musica-abbassata') Suoni.abbassa(false);
  return { picco_db: 20 * Math.log10(Math.max(picco, 1e-9)), rms_db: 10 * Math.log10(Math.max(somma / Math.max(n, 1), 1e-12)), durata: ultimo / sr, nan };
}"""


async def effetti(b, problemi):
    ctx = await b.new_context()
    pg = await ctx.new_page()
    err = []
    pg.on("pageerror", lambda e: err.append(str(e)))
    await pg.goto(BASE + "/index.html")
    await pg.wait_for_timeout(800)
    out = {}
    for nome in EFFETTI + ["musica-greca", "musica-andalusa", "musica-abbassata"]:
        out[nome] = await pg.evaluate(MISURA, nome)
    await ctx.close()
    for nome, m in out.items():
        if m["nan"]:
            problemi.append("%s: %d valori non validi" % (nome, m["nan"]))
        if m["picco_db"] > -0.1:
            problemi.append("%s: picco %.1f dB, gracchia" % (nome, m["picco_db"]))
        if nome in EFFETTI and not (-40 <= m["rms_db"] <= -8):
            problemi.append("%s: intensità %.1f dB, fuori dall'intervallo da -40 a -8" % (nome, m["rms_db"]))
        if m["durata"] < 0.03:
            problemi.append("%s: non si sente niente" % nome)
    rms = [m["rms_db"] for k, m in out.items() if k in EFFETTI]
    if rms and max(rms) - min(rms) > 18:
        problemi.append("effetti troppo diversi di volume tra loro: da %.0f a %.0f dB" % (min(rms), max(rms)))
    calo = out["musica-greca"]["rms_db"] - out["musica-abbassata"]["rms_db"]
    if calo < 6:
        problemi.append("quando parla la voce la musica scende solo di %.1f dB (almeno 6)" % calo)
    out["_calo_musica_db"] = calo
    problemi += ["effetti: errore " + e for e in err]
    return out


# ------------------------------------------------------------------ voce

async def con_voci_di_prova(ctx, cartella):
    """Il gioco legge voce/indice.json e i file dalla cartella temporanea delle voci di prova."""
    async def servi(route):
        url = route.request.url
        nome = url.split("/voce/", 1)[1].split("?")[0]
        p = os.path.join(cartella, nome)
        if os.path.exists(p):
            tipo = "application/json" if p.endswith(".json") else "audio/mp4"
            await route.fulfill(path=p, content_type=tipo)
        else:
            await route.fulfill(status=404, body="")
    await ctx.route(re.compile(r".*/voce/.*"), servi)


async def voce(b, cartella, problemi):
    frasi = json.load(open(os.path.join(RADICE, "voce", "frasi.json")))
    ris = {}
    ctx = await b.new_context(viewport={"width": 844, "height": 390})
    await con_voci_di_prova(ctx, cartella)
    pg = await ctx.new_page()
    err = []
    pg.on("pageerror", lambda e: err.append(str(e)))
    await pg.goto(BASE + "/index.html")
    await pg.wait_for_timeout(1000)

    # 1. le chiavi: il gioco e Python devono dare lo stesso risultato
    diverse = await pg.evaluate("(F) => Object.entries(F).filter(([k, v]) => Voce.chiave(v.testo) !== k).map(([k, v]) => v.testo)", frasi)
    ris["chiavi_diverse"] = len(diverse)
    for t in diverse[:5]:
        problemi.append("chiave diversa tra gioco e Python: " + t)

    # 2. ogni testo del gioco trova la sua voce
    fonti = await pg.evaluate(r"""async () => {
      const SALTA = /^(schemi|impostazioni)\.|\.(roadmap|schema|icona|id|stile|colore|suono)$|^avventura\.comandi$/;
      const testi = [];
      (function giro(o, via) {
        if (typeof o === 'string') { if (!SALTA.test(via) && /[A-Za-zÀ-ù0-9]/.test(o) && !/\{\w+\}/.test(o)) testi.push(o); }
        else if (o && typeof o === 'object') for (const k in o) giro(o[k], via ? via + '.' + k : k);
      })(TESTI, '');
      /* frasi con numeri, riempite come fa il gioco */
      testi.push('72 battiti al minuto.', 'In media 312 ms. Alla tua età di solito si sta tra 300 e 600 ms. Crescendo si diventa più veloci.',
                 '38 battiti in 30 s.', 'Domande giuste al primo colpo: 14 su 21.', 'La classe ha fatto 9 respiri lenti su 12.');
      const conti = {}, telefono = [];
      for (const t of testi) { const f = await Voce.fonte(t); conti[f] = (conti[f] || 0) + 1; if (f === 'telefono') telefono.push(t); }
      return { conti, telefono };
    }""")
    ris["fonti"] = fonti["conti"]
    for t in fonti["telefono"][:10]:
        problemi.append("frase senza voce del gioco (userebbe quella del telefono): " + t[:80])

    # 3. la voce suona, abbassa la musica, e si ferma
    suona = await pg.evaluate(r"""async () => {
      Salvataggio.imposta('suoni', true); Salvataggio.imposta('voce', true);
      const c = Suoni.contesto(); await c.resume();
      const an = c.createAnalyser(); an.fftSize = 2048; Suoni.uscita('voce').connect(an);
      const d = new Float32Array(an.fftSize);
      const livello = () => { an.getFloatTimeDomainData(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return m; };
      const p = Voce.leggi(['Hayy e l\'isola', 'Una gazzella trova Hayy']);
      let massimo = 0, abbassa = 1;
      for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 50)); massimo = Math.max(massimo, livello()); abbassa = Math.min(abbassa, Suoni.stato().abbassa); }
      Voce.zitto();
      await new Promise(r => setTimeout(r, 400));
      const dopo = livello();
      await p;
      await new Promise(r => setTimeout(r, 1500));
      return { massimo, abbassa, dopo, abbassaDopo: Suoni.stato().abbassa, parlando: Voce.parlando() };
    }""")
    ris["suona"] = suona
    if suona["massimo"] < 0.02:
        problemi.append("la voce non suona (livello %.3f)" % suona["massimo"])
    if suona["abbassa"] > 0.6:
        problemi.append("mentre parla la voce il resto non si abbassa (%.2f)" % suona["abbassa"])
    if suona["dopo"] > 0.01 or suona["parlando"]:
        problemi.append("dopo «zitto» la voce continua")
    if suona["abbassaDopo"] < 0.9:
        problemi.append("dopo la voce il resto resta abbassato (%.2f)" % suona["abbassaDopo"])

    # 4. una registrazione vostra prende il posto della voce del gioco
    mia = await pg.evaluate(r"""async () => {
      const sr = 24000, off = new OfflineAudioContext(1, sr, sr), o = off.createOscillator(); o.frequency.value = 440; o.connect(off.destination); o.start();
      const b = await off.startRendering(), d = b.getChannelData(0);
      const buf = new ArrayBuffer(44 + d.length * 2), v = new DataView(buf), s = (p, t) => { for (let i = 0; i < t.length; i++) v.setUint8(p + i, t.charCodeAt(i)); };
      s(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, d.length * 2, true);
      for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, d[i] * 20000, true);
      const t = 'Una gazzella trova Hayy';
      const prima = await Voce.fonte(t);
      await Voce.registrazioni.salva({ k: Voce.chiave(t), testo: t, blob: new Blob([buf], { type: 'audio/wav' }), inizio: 0.1, fine: 0.6, guadagno: 1 });
      const dopo = await Voce.fonte(t);
      await Voce.leggi(t);
      await Voce.registrazioni.cancella(Voce.chiave(t));
      return { prima, dopo, tornata: await Voce.fonte(t) };
    }""")
    ris["registrazione"] = mia
    if mia != {"prima": "gioco", "dopo": "mia", "tornata": "gioco"}:
        problemi.append("registrazione vostra: %s (atteso gioco → mia → gioco)" % mia)
    await ctx.close()

    # 5. nel gioco: prologo, didascalia, scheda del capitolo, domanda (prima sbagliata, poi giusta) e spiegazione
    #    con la lettura accesa: ogni testo che si vede deve essere letto
    ctx = await b.new_context(viewport={"width": 844, "height": 390}, has_touch=True)
    await con_voci_di_prova(ctx, cartella)
    await ctx.add_init_script("""
      window.__letti = [];
      document.addEventListener('DOMContentLoaded', () => {
        const orig = window.Voce.seAttiva;
        window.Voce.seAttiva = function (t) { window.__letti.push([].concat(t).join(' | ')); return orig.apply(this, arguments); };
      });
    """)
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: err.append(str(e)))
    await pg.goto(BASE + "/index.html")
    await pg.wait_for_timeout(900)
    await pg.evaluate("() => { Salvataggio.imposta('voce', true); Salvataggio.imposta('suoni', true); Pannello.chiudi(); }")
    VEDI = r"""() => {
      const out = [], v = e => e && e.getBoundingClientRect().height > 0;
      const d = document.getElementById('didascalia'); if (d.classList.contains('visibile')) out.push(['didascalia', document.getElementById('didascalia-testo').textContent]);
      const r = document.querySelector('#racconto:not(.nascosto) .frase-racconto p'); if (v(r)) out.push(['prologo', r.textContent]);
      const c = document.querySelector('#capitolo:not(.nascosto)'); if (v(c)) { out.push(['capitolo', c.querySelector('.cap-titolo').textContent]); c.querySelectorAll('.cap-libro li').forEach(li => out.push(['libro', li.textContent])); }
      [...document.querySelectorAll('.domanda-lettura')].filter(v).forEach(q => {
        out.push(['domanda', q.querySelector('.dl-titolo').textContent]);
        q.querySelectorAll('.dl-scelta').forEach(b => out.push(['risposta', b.textContent]));
        const a = q.querySelector('.dl-aiuto'); if (a) out.push(['aiuto', a.textContent]);
        const p = q.querySelector('.dl-perche'); if (p) out.push(['perché', p.textContent.replace(/^Perché:\s*/, '')]);
      });
      const s = document.querySelector('#spiegazione:not(.nascosto) .sp-frase p'); if (v(s)) out.push(['spiegazione', s.textContent]);
      const pn = document.querySelector('#spiegazione:not(.nascosto) .pn-parola'); if (v(pn)) out.push(['parola nuova', pn.textContent]);
      return out;
    }"""
    viste = set()

    async def guarda(n=1):
        for _ in range(n):
            for tipo, t in await pg.evaluate(VEDI):
                viste.add((tipo, t.strip()))
            await pg.wait_for_timeout(300)

    await pg.evaluate("() => { window.__p = Didascalia.mostra(TESTI.livello1.d.misura); }")
    await guarda(2)
    await pg.click("#cattura")
    await pg.evaluate("() => { window.__p = Storia.prologo(TESTI.livello1.prologo); }")
    for _ in range(15):
        await pg.wait_for_timeout(2000)
        await guarda()
        if await pg.evaluate("() => document.getElementById('racconto').classList.contains('nascosto')"):
            break
        await pg.click("#racconto")
    await pg.evaluate("() => { const T = TESTI.livello1; Storia.usa(T.capitoli, Object.keys(T.capitoli)); window.__f = false; Storia.capitolo('alba').then(() => { window.__f = true; }); }")
    for _ in range(40):
        await guarda()
        q = await pg.evaluate("() => { const b = [...document.querySelectorAll('#capitolo .dl-scelta')].filter(x => !x.disabled); return b.length; }")
        if q:
            break
    giusta = await pg.evaluate("() => { const d = TESTI.livello1.capitoli.alba.domanda; return d.opzioni[d.giusta]; }")
    sbagliata = await pg.evaluate("(g) => [...document.querySelectorAll('#capitolo .dl-scelta')].map(b => b.textContent).find(t => t !== g)", giusta)
    await pg.locator("#capitolo .dl-scelta", has_text=sbagliata).first.click()
    await guarda(3)
    await pg.locator("#capitolo .dl-scelta", has_text=giusta).first.click()
    await pg.wait_for_timeout(1300)
    await guarda(3)
    await pg.locator("#capitolo .vai-avanti").first.click()
    await pg.evaluate("() => { window.__f = false; Storia.spiega(TESTI.livello1.spiegazioni.veloci).then(() => { window.__f = true; }); }")
    for _ in range(12):
        await pg.wait_for_timeout(3800)
        await guarda()
        if await pg.evaluate("() => !!document.querySelector('#spiegazione .dl-scelta')"):
            break
        await pg.click("#spiegazione")
    await guarda(2)
    letti = await pg.evaluate("() => window.__letti")
    # si confronta senza spazi: nella pagina un a capo (<br>) non lascia lo spazio tra le parole
    tutto = re.sub(r"\s+", "", " ".join(VT.pulisci(x) for x in letti))
    non_letti = sorted({(tipo, t) for tipo, t in viste if t and re.sub(r"\s+", "", VT.pulisci(t))[:30] not in tutto})
    ris["gioco"] = {"testi_visti": len(viste), "letture": len(letti), "tipi": sorted({t for t, _ in viste}), "non_letti": non_letti[:10]}
    for tipo, t in non_letti[:8]:
        problemi.append("nel gioco, %s mostrata ma non letta: %s" % (tipo, t[:70]))
    if len(viste) < 15:
        problemi.append("nel gioco si sono visti solo %d testi: il giro non è andato avanti" % len(viste))
    await ctx.close()
    problemi += ["voce: errore " + e for e in err]
    return ris


# ------------------------------------------------------------------ registratore

async def registratore(b_mic, problemi):
    ris = {}
    ctx = await b_mic.new_context(viewport={"width": 390, "height": 844}, has_touch=True, accept_downloads=True)
    await ctx.grant_permissions(["microphone"])
    pg = await ctx.new_page()
    err = []
    pg.on("pageerror", lambda e: err.append(str(e)))
    await pg.goto(BASE + "/registra.html")
    await pg.wait_for_timeout(1200)
    ris["frasi_livello1"] = await pg.locator("#lista li").count()
    await pg.locator("#lista li button.rec").first.click()
    await pg.wait_for_timeout(300)
    t = await pg.text_content("#fila-testo")
    box = await pg.locator("#tieni").bounding_box()
    await pg.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    await pg.mouse.down()
    await pg.wait_for_timeout(2200)
    await pg.mouse.up()
    await pg.wait_for_timeout(2500)
    salvate = await pg.evaluate("async () => (await Voce.registrazioni.tutte()).map(r => [r.testo, r.inizio, r.fine, r.guadagno, r.blob.size])")
    ris["salvate"] = salvate
    if not salvate or salvate[0][0] != t:
        problemi.append("registratore: la frase registrata non è stata salvata (%s)" % salvate)
    await pg.click("#fila-chiudi")
    async with pg.expect_download() as dl:
        await pg.click("#esporta")
    d = await dl.value
    percorso = os.path.join(tempfile.mkdtemp(), "respira-voci.json")
    await d.save_as(percorso)
    j = json.load(open(percorso))
    ris["file_voci"] = len(j.get("voci", []))
    await ctx.close()
    # un altro «telefono»: si carica il file
    ctx = await b_mic.new_context(viewport={"width": 390, "height": 844})
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: err.append(str(e)))
    await pg.goto(BASE + "/registra.html")
    await pg.wait_for_timeout(800)
    await pg.set_input_files("#file", percorso)
    await pg.wait_for_timeout(1500)
    ris["caricate"] = await pg.evaluate("async () => (await Voce.registrazioni.tutte()).length")
    ris["verdi"] = await pg.locator("#lista li.mia").count()
    if ris["caricate"] != ris["file_voci"] or ris["verdi"] < 1:
        problemi.append("registratore: caricando il file su un altro telefono le voci non arrivano (%s)" % ris)
    await ctx.close()
    problemi += ["registratore: errore " + e for e in err]
    return ris


async def pulsante_e_voci(b, problemi):
    """Il pulsante della voce in alto a destra, sempre sopra a tutto; la scelta tra le voci vere di voce/."""
    ctx = await b.new_context(viewport={"width": 667, "height": 375}, has_touch=True)
    pg = await ctx.new_page()
    err = []
    pg.on("pageerror", lambda e: err.append(str(e)))
    await pg.goto(BASE + "/index.html")
    await pg.wait_for_timeout(1200)
    sopra = """() => { const b = document.getElementById('btn-voce'), r = b.getBoundingClientRect();
      const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { visibile: r.width > 40 && r.top >= 0 && r.right <= innerWidth, sopra: !!e && b.contains(e), premuto: b.getAttribute('aria-pressed'),
               voce: !!Salvataggio.impostazioni().voce, parla: Voce.parlando() }; }"""
    r = {"titolo": await pg.evaluate(sopra)}
    await pg.click("#btn-voce")
    await pg.wait_for_timeout(1500)
    r["acceso"] = await pg.evaluate(sopra)
    await pg.click("#btn-voce")
    await pg.wait_for_timeout(400)
    r["spento"] = await pg.evaluate(sopra)
    # con le impostazioni aperte (un pannello sopra il gioco)
    await pg.evaluate("() => { Pannello.chiudi(); const b = document.getElementById('btn-impostazioni'); document.getElementById('barra').classList.remove('nascosto'); setTimeout(() => b.click(), 400); }")
    await pg.wait_for_timeout(600)
    await pg.wait_for_timeout(600)
    r["pannello"] = await pg.evaluate(sopra)
    if not (r["titolo"]["visibile"] and r["titolo"]["sopra"] and r["pannello"]["sopra"]):
        problemi.append("pulsante della voce non visibile o coperto: %s" % r)
    if not (r["acceso"]["voce"] and r["acceso"]["premuto"] == "true" and r["acceso"]["parla"]):
        problemi.append("pulsante della voce: acceso non parla (%s)" % r["acceso"])
    if r["spento"]["voce"] or r["spento"]["parla"] or r["spento"]["premuto"] != "false":
        problemi.append("pulsante della voce: spento continua a parlare (%s)" % r["spento"])
    # la scelta della voce
    voci = await pg.evaluate("""async () => {
      const e = await Voce.elenco(), out = [];
      for (const v of e.voci) {
        Salvataggio.imposta('voceGioco', v.cartella); await Voce.cambia();
        out.push({ cartella: v.cartella, inUso: await Voce.inUso(), fonte: await Voce.fonte("Una gazzella trova Hayy"), prova: await Voce.fonte(v.prova) });
      }
      Salvataggio.imposta('voceGioco', null); await Voce.cambia();
      return { predefinita: e.predefinita, voci: out, scelte: [...document.querySelectorAll('.righe-voci button')].map(b => b.firstChild.textContent) };
    }""")
    r["voci"] = voci
    for v in voci["voci"]:
        if v["inUso"] != v["cartella"] or v["fonte"] != "gioco" or v["prova"] != "gioco":
            problemi.append("scelta della voce %s: %s" % (v["cartella"], v))
    if len(voci["voci"]) > 1 and len(voci["scelte"]) != len(voci["voci"]):
        problemi.append("nelle impostazioni mancano i pulsanti per scegliere la voce: %s" % voci["scelte"])
    await ctx.close()
    problemi += ["pulsante: errore " + e for e in err]
    return r


async def chiavetta(b, problemi):
    """Il gioco aperto da una chiavetta (file://): l'indice arriva come script, i file con <audio>. Usa la voce vera di voce/."""
    if not os.path.exists(os.path.join(RADICE, "voce", "voci.js")):
        return {"saltato": "manca voce/voci.js"}
    ctx = await b.new_context()
    await ctx.add_init_script("""
      window.__suonati = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { window.__suonati.push(this.src.split('/').pop()); return play.apply(this, arguments); };
    """)
    pg = await ctx.new_page()
    err = []
    pg.on("pageerror", lambda e: err.append(str(e)))
    pg.on("console", lambda m: err.append(m.text) if m.type == "error" else None)
    await pg.goto("file://%s/index.html" % RADICE)
    await pg.wait_for_timeout(1000)
    r = await pg.evaluate("""async () => {
      const fonte = await Voce.fonte("Hayy e l'isola");
      const t0 = performance.now();
      await Voce.leggi(["Hayy e l'isola", '72 battiti al minuto.']);
      return { fonte, suonati: window.__suonati, durata: (performance.now() - t0) / 1000 };
    }""")
    await ctx.close()
    if r["fonte"] != "gioco":
        problemi.append("da chiavetta la voce del gioco non si trova (%s)" % r["fonte"])
    if len(r["suonati"]) < 3:
        problemi.append("da chiavetta i file della voce non suonano: %s" % r["suonati"])
    problemi += ["chiavetta: errore " + e for e in err]
    return r


async def main():
    global BASE
    problemi = []
    import http.server
    import socketserver
    import threading

    class Zitto(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=RADICE, **k)

        def log_message(self, *a):
            pass
    server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Zitto)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    BASE = "http://127.0.0.1:%d" % server.server_address[1]
    cartella = tempfile.mkdtemp(prefix="voci-prova-")
    subprocess.run([sys.executable, os.path.join(QUI, "voce_testi.py")], check=True, capture_output=True)
    subprocess.run([sys.executable, os.path.join(QUI, "voci.py"), "--prova", "--uscita", cartella], check=True, capture_output=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        mic = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required",
                                                                    "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"])
        ris = {"effetti": await effetti(b, problemi), "voce": await voce(b, cartella, problemi), "registratore": await registratore(mic, problemi),
               "chiavetta": await chiavetta(b, problemi), "pulsante": await pulsante_e_voci(b, problemi)}
        await b.close()
        await mic.close()
    ris["problemi"] = problemi
    os.makedirs(os.path.join(RADICE, "documentazione", "verifica"), exist_ok=True)
    with open(os.path.join(RADICE, "documentazione", "verifica", "audio.json"), "w") as f:
        json.dump(ris, f, ensure_ascii=False, indent=1)
    E = ris["effetti"]
    righe = ["# Collaudo dell'audio", "", "Prodotto da `strumenti/collaudo_audio.py` il %s." % time.strftime("%Y-%m-%d %H:%M"), "",
             "## Effetti e musica", "", "| Suono | Picco (dB) | Intensità (dB) | Durata (s) |", "| --- | --- | --- | --- |"]
    for k, m in E.items():
        if not k.startswith("_"):
            righe.append("| %s | %.1f | %.1f | %.2f |" % (k, m["picco_db"], m["rms_db"], m["durata"]))
    righe += ["", "Quando parla la voce, la musica scende di %.1f dB." % E["_calo_musica_db"], "",
              "## Voce", "",
              "- Chiavi diverse tra gioco e Python: %d." % ris["voce"]["chiavi_diverse"],
              "- Da dove viene la voce di ogni testo del gioco: %s." % ", ".join("%s %d" % kv for kv in ris["voce"]["fonti"].items()),
              "- Nel gioco: %d testi visti (%s), %d letture; non letti: %d." % (ris["voce"]["gioco"]["testi_visti"], ", ".join(ris["voce"]["gioco"]["tipi"]), ris["voce"]["gioco"]["letture"], len(ris["voce"]["gioco"]["non_letti"])),
              "- Registrazione vostra: %s." % ris["voce"]["registrazione"], "",
              "## Registratore", "",
              "- Frasi del livello 1: %d. Registrata e salvata: %s. Nel file: %d. Caricate su un altro telefono: %d." % (
                  ris["registratore"]["frasi_livello1"], "sì" if ris["registratore"]["salvate"] else "no", ris["registratore"]["file_voci"], ris["registratore"]["caricate"]),
              "", "## Pulsante della voce e scelta della voce", "",
              "- Visibile e sopra a tutto (anche con le impostazioni aperte): %s. Acceso parla: %s. Spento tace: %s." % (
                  "sì" if ris["pulsante"]["titolo"]["sopra"] and ris["pulsante"]["pannello"]["sopra"] else "no",
                  "sì" if ris["pulsante"]["acceso"]["parla"] else "no", "sì" if not ris["pulsante"]["spento"]["parla"] else "no"),
              "- Voci: %s (predefinita %s); pulsanti nelle impostazioni: %s." % (", ".join(v["cartella"] + " → " + v["fonte"] for v in ris["pulsante"]["voci"]["voci"]), ris["pulsante"]["voci"]["predefinita"], ", ".join(ris["pulsante"]["voci"]["scelte"])),
              "", "## Da una chiavetta (file://)", "",
              "- Voce trovata: %s. File suonati con <audio>: %d." % (ris["chiavetta"].get("fonte"), len(ris["chiavetta"].get("suonati", []))),
              "", "## Problemi", ""] + (["- " + x for x in problemi] or ["Nessuno."])
    with open(os.path.join(RADICE, "documentazione", "verifica", "audio.md"), "w") as f:
        f.write("\n".join(righe) + "\n")
    print("\n".join(righe))
    return 1 if problemi else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
