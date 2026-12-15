"""Simula ragazzi di età diverse nei tre giochi di velocità, con e senza l'impostazione «Più tempo».

I tre giochi:
  - orme (livello 1, tappa «segui»): toccare l'orma prima che svanisca;
  - cocchi (livello 1, tappa «cocchi»): toccare appena il cocco cade, prima che tocchi terra;
  - ritmo (livello 2, tappa «sonno»): toccare a tempo con il cuore di Ulisse (54 battiti al minuto).

Come funziona
  1. MODELLO. Le regole dei giochi (tempi, gravità, finestre) si leggono dal codice in js/, così il modello
     segue il gioco se il gioco cambia. Ogni ragazzo simulato ha un tempo di reazione (distribuzione
     ex-gaussiana: una parte normale più una coda di risposte lente), una probabilità di toccare troppo presto,
     una di distrarsi e una precisione nel battere il tempo. Per ogni età si giocano migliaia di partite.
  2. GIOCO VERO. Gli stessi ragazzi giocano nel gioco vero (Chrome): un programma dentro la pagina guarda
     lo schermo a ogni fotogramma e tocca dopo il tempo di reazione estratto. Serve a controllare che il
     modello descriva davvero il gioco (e a trovare differenze tra quello che si vede e quello che conta).

I valori dei ragazzi sono stime prudenti, non misure: i tempi di reazione calano molto fino a 9-10 anni
(PMC8443039); a 8 anni sono circa il doppio di quelli di un adulto (Kail 1991, citato in PMC8416250);
la precisione nel battere il tempo migliora con l'età (Repp e Su 2013). Per questo i criteri sono larghi
e si guarda soprattutto la differenza tra «normale» e «più tempo».

Uso:
    python3 strumenti/simula_tempo.py              # modello + gioco vero (circa 15 minuti)
    python3 strumenti/simula_tempo.py --modello    # solo il modello (pochi secondi)
Scrive documentazione/verifica/simula_tempo.json e .md
"""
import asyncio
import json
import math
import os
import random
import re
import statistics
import sys
import time

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
USCITA = os.path.join(RADICE, "documentazione", "verifica")
SOLO_MODELLO = "--modello" in sys.argv
PARTITE = 3000

# ---------------------------------------------------------------- i ragazzi simulati
# rt: tempo di reazione semplice in ms (mu, sigma della parte normale; tau della coda lenta)
# presto: probabilità di toccare prima del segnale (per prova); distratto: probabilità di guardare altrove
# cerca: tempo per trovare l'orma e portarci il dito (ms); ritmo: errore medio e dispersione nel battere il tempo (ms)
RAGAZZI = {
    "6 anni":  {"rt": (430, 80, 170), "presto": 0.12, "distratto": 0.12, "cerca": 420, "ritmo": (-10, 130)},
    "8 anni":  {"rt": (380, 65, 120), "presto": 0.08, "distratto": 0.08, "cerca": 360, "ritmo": (-20, 100)},
    "10 anni": {"rt": (330, 50, 80),  "presto": 0.05, "distratto": 0.05, "cerca": 320, "ritmo": (-25, 80)},
    "12 anni": {"rt": (300, 45, 60),  "presto": 0.04, "distratto": 0.04, "cerca": 290, "ritmo": (-30, 65)},
    "adulto":  {"rt": (260, 35, 40),  "presto": 0.03, "distratto": 0.03, "cerca": 260, "ritmo": (-35, 50)},
    # per esempio difficoltà di coordinazione (circa 5-6 ragazzi su 100) o di attenzione
    "10 anni con difficoltà": {"rt": (400, 80, 160), "presto": 0.10, "distratto": 0.15, "cerca": 450, "ritmo": (-10, 140)},
}
# chi deve farcela senza «più tempo» (con «più tempo» devono farcela tutti)
SENZA_AIUTO = ("8 anni", "10 anni", "12 anni", "adulto")
# età per cui il giudizio «lento» non deve essere la regola: è normale per l'età
GIUDIZIO_ETA = ("8 anni", "10 anni")

# criteri decisi prima di guardare i risultati
CRITERI = {
    "orme_svanite_media": 1.0,      # orme svanite per partita (5 orme)
    "cocchi_caduti_quota": 0.10,    # cocchi che arrivano a terra, su quelli caduti
    "cocchi_lento_quota": 0.30,     # prese giudicate «lento» per 8 e 10 anni
    "ritmo_fuori_quota": 0.25,      # tocchi fuori tempo
    "ritmo_ignorati": 0,            # battiti che si vedono ma non contano
}


def leggi_regole():
    """Le regole dei giochi, lette dal codice (se il codice cambia forma, il programma si ferma e lo dice)."""
    l1 = open(os.path.join(RADICE, "js", "livello1.js")).read()
    l2 = open(os.path.join(RADICE, "js", "livello2.js")).read()

    def cerca(rx, testo, nome):
        m = re.search(rx, testo, re.S)
        if not m:
            raise SystemExit("Non trovo nel codice la regola: " + nome)
        return [float(x) for x in m.groups()]

    R = {}
    R["orme_tot"], = cerca(r"var TOT = (\d+), fatte = 0, orma = null", l1, "numero di orme")
    R["orme_vita"], R["orme_calo"], R["orme_piu"] = cerca(r"var vita = \(([\d.]+) - fatte \* ([\d.]+)\) \* \(piuTempo\(\) \? ([\d.]+) : 1\)", l1, "vita dell'orma")
    R["orme_max_piu"], R["orme_max"], R["orme_ritorno"] = cerca(r"Math\.min\(piuTempo\(\) \? ([\d.]+) : ([\d.]+), orma\.vita \+ ([\d.]+)\)", l1, "orma che ritorna")
    R["cocchi_g_piu"], R["cocchi_g"] = cerca(r"cocco\.vy \+= \(piuTempo\(\) \? (\d+) : (\d+)\) \* dt", l1, "gravità dei cocchi")
    R["cocchi_alt"], R["cocchi_passo"] = cerca(r"var alt = (\d+) \+ mondo\.palme\.indexOf\(px\) \* (\d+)", l1, "altezza delle palme")
    R["cocchi_attesa"], R["cocchi_attesa_caso"] = cerca(r"timer = ([\d.]+) \+ Math\.random\(\) \* ([\d.]+)", l1, "attesa prima del cocco")
    R["soglie"] = cerca(r"ms < (\d+) \? \[100.*?ms < (\d+) \? \[80.*?ms < (\d+) \? \[50", l1, "giudizi del tempo")
    R["ritmo_bpm"], R["ritmo_colpi"] = cerca(r"var periodo = 60 / (\d+), colpi = (\d+);", l2, "battiti del ritmo")
    R["ritmo_giusto_piu"], R["ritmo_giusto"], R["ritmo_quasi_piu"], R["ritmo_quasi"] = cerca(
        r"var giusto = piuTempo\(\) \? ([\d.]+) : ([\d.]+), quasi = piuTempo\(\) \? ([\d.]+) : ([\d.]+);", l2, "finestre del ritmo")
    # quando finisce il gioco del ritmo, e quali battiti contano
    m = re.search(r"if \(st\.t > (\(colpi - 1\) \* periodo|colpi \* periodo) \+ ([\d.]+)\) this\.fine\(\);", l2)
    if not m:
        raise SystemExit("Non trovo nel codice la fine del ritmo")
    R["ritmo_ultimo_visto"] = R["ritmo_colpi"] - (1 if "colpi - 1" in m.group(1) else 0)
    R["ritmo_fine_dopo"] = float(m.group(2))
    return R


# ---------------------------------------------------------------- il modello

def tempo_reazione(r, rnd):
    mu, sg, tau = r["rt"]
    return max(120.0, rnd.gauss(mu, sg) + rnd.expovariate(1.0 / tau)) / 1000.0


def distrazione(r, rnd):
    return rnd.uniform(1.5, 4.0) if rnd.random() < r["distratto"] else 0.0


def partita_orme(R, r, piu, rnd):
    svanite = 0
    for fatte in range(int(R["orme_tot"])):
        vita = (R["orme_vita"] - fatte * R["orme_calo"]) * (R["orme_piu"] if piu else 1)
        # trovare l'orma nuova e portarci il dito
        risposta = tempo_reazione(r, rnd) + max(0.15, rnd.gauss(r["cerca"], 100) / 1000.0) + distrazione(r, rnd)
        while risposta > vita:
            svanite += 1
            # torna nello stesso punto: il dito è già vicino
            vita = min(R["orme_max_piu"] if piu else R["orme_max"], vita + R["orme_ritorno"])
            risposta = tempo_reazione(r, rnd) + 0.15 + (distrazione(r, rnd) / 2)
    return {"svanite": svanite}


def tempo_caduta(R, piu, alt):
    """Come nel gioco: velocità e posizione aggiornate a ogni fotogramma (60 al secondo)."""
    g = R["cocchi_g_piu"] if piu else R["cocchi_g"]
    y, vy, t, dt = 0.0, 0.0, 0.0, 1 / 60
    distanza = alt - 22  # dal punto in cui parte (SUOLO - 10 - alt + 26) a terra (SUOLO - 6)
    while y < distanza:
        vy += g * dt
        y += vy * dt
        t += dt
    return t


def partita_cocchi(R, r, piu, rnd):
    prese, caduti, presto, tempi = 0, 0, 0, []
    giri = 0
    while prese < 3 and giri < 40:
        giri += 1
        if rnd.random() < r["presto"]:
            presto += 1
            continue
        alt = R["cocchi_alt"] + rnd.randrange(3) * R["cocchi_passo"]
        t = tempo_reazione(r, rnd) + (distrazione(r, rnd) if rnd.random() < 0.5 else 0)
        if t > tempo_caduta(R, piu, alt):
            caduti += 1
        else:
            prese += 1
            tempi.append(t * 1000)
    s1, s2, s3 = R["soglie"]
    giudizi = ["molto veloce" if x < s1 else "veloce" if x < s2 else "nella media" if x < s3 else "lento" for x in tempi]
    return {"caduti": caduti, "cocchi": caduti + prese, "presto": presto, "tempi": tempi, "giudizi": giudizi}


def partita_ritmo(R, r, piu, rnd):
    periodo = 60 / R["ritmo_bpm"]
    giusto = R["ritmo_giusto_piu"] if piu else R["ritmo_giusto"]
    quasi = R["ritmo_quasi_piu"] if piu else R["ritmo_quasi"]
    colpi = int(R["ritmo_colpi"])
    media, ds = r["ritmo"]
    esito = {"perfetto": 0, "bene": 0, "fuori": 0, "ignorati": 0, "tocchi": 0}
    ultimo = -1
    # il ragazzo tocca a ogni battito che vede: da 0 all'ultimo che il gioco mostra
    for k in range(0, int(R["ritmo_ultimo_visto"]) + 1):
        if rnd.random() < r["distratto"] / 2:
            continue
        t = k * periodo + rnd.gauss(media, ds) / 1000.0
        esito["tocchi"] += 1
        i = round(t / periodo)
        if i < 0 or i >= colpi or i == ultimo:
            esito["ignorati"] += 1
            continue
        ultimo = i
        d = abs(t - i * periodo)
        esito["perfetto" if d < giusto else "bene" if d < quasi else "fuori"] += 1
    return esito


def quantile(v, q):
    v = sorted(v)
    return v[min(len(v) - 1, int(q * len(v)))]


def modello(R):
    rnd = random.Random(7)
    out = {}
    for nome, r in RAGAZZI.items():
        for piu in (False, True):
            o = [partita_orme(R, r, piu, rnd) for _ in range(PARTITE)]
            c = [partita_cocchi(R, r, piu, rnd) for _ in range(PARTITE)]
            m = [partita_ritmo(R, r, piu, rnd) for _ in range(PARTITE)]
            giudizi = [g for x in c for g in x["giudizi"]]
            tocchi = sum(x["tocchi"] for x in m)
            out[(nome, piu)] = {
                "orme_svanite_media": statistics.mean(x["svanite"] for x in o),
                "orme_svanite_90": quantile([x["svanite"] for x in o], 0.9),
                "orme_svanite_lista": [x["svanite"] for x in o],
                "cocchi_caduti_quota": sum(x["caduti"] for x in c) / max(1, sum(x["cocchi"] for x in c)),
                "cocchi_caduti_lista": [x["caduti"] for x in c],
                "cocchi_presto_media": statistics.mean(x["presto"] for x in c),
                "cocchi_tempo_mediano": statistics.median([t for x in c for t in x["tempi"]] or [0]),
                "cocchi_lento_quota": giudizi.count("lento") / max(1, len(giudizi)),
                "ritmo_perfetto_quota": sum(x["perfetto"] for x in m) / max(1, tocchi),
                "ritmo_fuori_quota": sum(x["fuori"] for x in m) / max(1, tocchi),
                "ritmo_ignorati_media": sum(x["ignorati"] for x in m) / PARTITE,
                "ritmo_punti_lista": [x["perfetto"] for x in m],
            }
    return out


def controlla(out):
    problemi = []
    for (nome, piu), v in out.items():
        deve = piu or nome in SENZA_AIUTO
        tag = "%s, %s" % (nome, "più tempo" if piu else "normale")
        if deve and v["orme_svanite_media"] > CRITERI["orme_svanite_media"]:
            problemi.append("orme: %s, in media %.2f orme svanite per partita (massimo %.1f)" % (tag, v["orme_svanite_media"], CRITERI["orme_svanite_media"]))
        if deve and v["cocchi_caduti_quota"] > CRITERI["cocchi_caduti_quota"]:
            problemi.append("cocchi: %s, %.0f%% dei cocchi arriva a terra (massimo %.0f%%)" % (tag, 100 * v["cocchi_caduti_quota"], 100 * CRITERI["cocchi_caduti_quota"]))
        if nome in GIUDIZIO_ETA and v["cocchi_lento_quota"] > CRITERI["cocchi_lento_quota"]:
            problemi.append("cocchi: %s, il %.0f%% delle prese è giudicato «lento», ma per l'età è normale (massimo %.0f%%)" % (tag, 100 * v["cocchi_lento_quota"], 100 * CRITERI["cocchi_lento_quota"]))
        if deve and v["ritmo_fuori_quota"] > CRITERI["ritmo_fuori_quota"]:
            problemi.append("ritmo: %s, %.0f%% dei tocchi fuori tempo (massimo %.0f%%)" % (tag, 100 * v["ritmo_fuori_quota"], 100 * CRITERI["ritmo_fuori_quota"]))
        if v["ritmo_ignorati_media"] > CRITERI["ritmo_ignorati"] + 0.05:
            problemi.append("ritmo: %s, in media %.1f tocchi a tempo su un battito che si vede ma non conta" % (tag, v["ritmo_ignorati_media"]))
    return problemi


# ---------------------------------------------------------------- il gioco vero

AGENTE = r"""(([gioco, r]) => {
  const R = window.__esito = { gioco, inizio: performance.now(), finito: false, svanite: 0, presto: 0, caduti: 0, prese: 0,
    tocchi: 0, perfetto: 0, bene: 0, fuori: 0, ignorati: 0, visto: false };
  const gauss = (m, s) => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const rt = () => Math.max(120, gauss(r.rt[0], r.rt[1]) - Math.log(Math.random()) * r.rt[2]);
  const distratto = () => Math.random() < r.distratto ? 1500 + Math.random() * 2500 : 0;
  const tela = document.getElementById('mondo');
  const tocca = (sx, sy) => {
    R.tocchi++;
    const o = { bubbles: true, clientX: sx, clientY: sy, pointerId: 7, isPrimary: true, pointerType: 'touch' };
    tela.dispatchEvent(new PointerEvent('pointerdown', o));
    tela.dispatchEvent(new PointerEvent('pointerup', o));
  };
  const L = () => (gioco === 'ritmo' ? Livello2 : Livello1).debug();
  let comparsa = 0, oggetto = null, ultimoT = 0, attesaVista = null;
  function ciclo() {
    if (R.finito) return;
    const d = L(), m = d.mondo;
    if (gioco === 'orme') {
      const o = m.orma;
      if (o && !o.presa) {
        R.visto = true;
        if (o !== oggetto || o.t < ultimoT - 0.2) {
          if (o === oggetto) R.svanite++;
          const nuova = o !== oggetto;
          oggetto = o; const id = ++comparsa;
          const attesa = nuova ? rt() + Math.max(150, gauss(r.cerca, 100)) + distratto() : rt() + 150 + distratto() / 2;
          setTimeout(() => { if (id !== comparsa || o.presa) return; const s = d.aSchermo(o.x, o.y); tocca(s.x, s.y); }, attesa);
        }
        ultimoT = o.t;
      } else if (R.visto && !m.orma) { R.finito = true; return; }
    } else if (gioco === 'cocchi') {
      const c = m.cocco;
      if (c && c !== oggetto) {
        R.visto = true; oggetto = c;
        const attesa = rt() + (Math.random() < 0.5 ? distratto() : 0);
        setTimeout(() => { if (c.stato === 'cade') { R.prese++; tocca(innerWidth / 2, innerHeight / 2); } }, attesa);
      }
      if (c && c.stato === 'terra' && !c.__contato) { c.__contato = true; R.caduti++; }
      /* a volte si tocca troppo presto, mentre si aspetta */
      if (R.visto && !c && attesaVista !== comparsa) {
        attesaVista = comparsa;
        if (Math.random() < r.presto) setTimeout(() => { if (!m.cocco && !R.finito) { R.presto++; tocca(innerWidth / 2, innerHeight / 2); } }, 300 + Math.random() * 600);
      }
      if (c) comparsa = c;
      if (R.visto && !m.noTocchi) { R.finito = true; return; }
    } else {
      const st = m.ritmo;
      if (st) {
        if (!R.visto) {
          R.visto = true;
          const p = 60 / 54;
          /* un tocco per ogni volta che il cerchio arriva al cuore, finché il gioco lo mostra */
          for (let k = 0; k <= 20; k++) {
            if (Math.random() < r.distratto / 2) continue;
            const bersaglio = k * p + gauss(r.ritmo[0], r.ritmo[1]) / 1000;
            const aspetta = () => {
              const s = m.ritmo;
              if (!s) return;
              const manca = bersaglio - s.t;
              if (manca > 0.03) { requestAnimationFrame(aspetta); return; }
              setTimeout(() => {
                const s2 = m.ritmo; if (!s2) return;
                const i = Math.round(s2.t / p), prima = s2.punti, ul = s2.ultimo;
                tocca(innerWidth / 2, innerHeight / 2);
                if (s2.punti > prima) R.perfetto++;
                else if (s2.ultimo === ul) R.ignorati++;
                else if (Math.abs(s2.t - i * p) < (Salvataggio.impostazioni().piuTempo ? 0.4 : 0.28)) R.bene++;
                else R.fuori++;
              }, Math.max(0, manca * 1000));
            };
            requestAnimationFrame(aspetta);
          }
        }
      } else if (R.visto) { R.finito = true; return; }
    }
    requestAnimationFrame(ciclo);
  }
  requestAnimationFrame(ciclo);
})"""

AVANTI = """(() => {
  const vis = e => e && e.getBoundingClientRect().height > 0;
  const p = document.getElementById('pannello');
  if (!p.classList.contains('nascosto')) { const b = [...document.querySelectorAll('#pannello-azioni button')]; if (b.length) b[b.length - 1].click(); return 'pannello'; }
  if (!document.getElementById('cattura').classList.contains('nascosto')) { document.getElementById('cattura').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return 'testo'; }
  const st = document.getElementById('stelle'); if (st && st.classList.contains('aspetta')) { st.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return 'stelle'; }
  const cn = document.getElementById('carta-nuova'); if (cn && !cn.classList.contains('nascosto') && cn.onclick) { cn.onclick(); return 'carta'; }
  const T = TESTI.livello1, d = [...document.querySelectorAll('.domanda-lettura')].filter(vis).pop();
  if (d) {
    const a = d.querySelector('.vai-avanti'); if (a) { a.click(); return 'avanti'; }
    const tit = d.querySelector('.dl-titolo').textContent.trim();
    for (const L of [TESTI.livello1, TESTI.livello2]) for (const g of [L.capitoli, L.spiegazioni || {}]) for (const k in g) for (const q of [g[k].domanda, g[k].ripasso]) {
      if (q && q.testo.replace(/\\*/g, '') === tit) { const b = [...d.querySelectorAll('.dl-scelta')].find(x => x.textContent === q.opzioni[q.giusta].replace(/\\*/g, '')); if (b && !b.disabled) b.click(); return 'risposta'; }
    }
  }
  const v = [...document.querySelectorAll('.vai-avanti, #indovina .scelta')].filter(e => vis(e) && !e.disabled); if (v[0]) { v[0].click(); return 'x'; }
  for (const id of ['racconto', 'spiegazione']) { const e = document.getElementById(id); if (e && !e.classList.contains('nascosto')) { e.click(); return id; } }
  return '';
})()"""

PRONTO = {
    "orme": "() => { const m = Livello1.debug().mondo; return !!(m.orma && !m.orma.presa); }",
    "cocchi": "() => { const m = Livello1.debug().mondo; return !!m.noTocchi; }",
    "ritmo": "() => !!(window.Livello2 && Livello2.debug && Livello2.debug().mondo.ritmo)",
}
INDIRIZZO = {"orme": "livello=1&tappa=segui", "cocchi": "livello=1&tappa=cocchi&salta=1", "ritmo": "livello=2&tappa=sonno"}


async def gioco_vero(prove):
    from playwright.async_api import async_playwright
    esiti = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        for nome, piu, gioco in prove:
            ctx = await b.new_context(viewport={"width": 844, "height": 390}, has_touch=True)
            pg = await ctx.new_page()
            errori = []
            pg.on("pageerror", lambda e: errori.append(str(e)))
            await pg.goto("file://%s/index.html?%s" % (RADICE, INDIRIZZO[gioco]))
            await pg.wait_for_timeout(900)
            await pg.evaluate("(v) => Salvataggio.imposta('piuTempo', v)", piu)
            inizio = time.time()
            # si va avanti nei testi finché comincia il gioco
            while not await pg.evaluate(PRONTO[gioco]):
                await pg.evaluate(AVANTI)
                await pg.wait_for_timeout(250)
                if time.time() - inizio > 150:
                    break
            r = dict(RAGAZZI[nome])
            await pg.evaluate(AGENTE, [gioco, r])
            while not await pg.evaluate("() => window.__esito.finito") and time.time() - inizio < 240:
                await pg.wait_for_timeout(300)
            e = await pg.evaluate("() => window.__esito")
            e.update({"ragazzo": nome, "piu_tempo": piu, "errori_js": errori, "finito": bool(e.get("finito"))})
            if gioco == "cocchi":
                e["tempi_gioco"] = await pg.evaluate("() => Salvataggio.progressi('livello1').riflessi || []")
            esiti.append(e)
            print("  gioco vero:", gioco, nome, "più tempo" if piu else "normale", {k: e[k] for k in ("svanite", "caduti", "presto", "perfetto", "bene", "fuori", "ignorati", "finito")})
            await ctx.close()
        await b.close()
    return esiti


def confronta(esiti, out):
    """Il gioco vero deve stare dentro quello che il modello considera possibile (tra il 2% e il 98% delle partite)."""
    problemi = []
    for e in esiti:
        v = out[(e["ragazzo"], e["piu_tempo"])]
        tag = "%s, %s, %s" % (e["gioco"], e["ragazzo"], "più tempo" if e["piu_tempo"] else "normale")
        if not e["finito"]:
            problemi.append("gioco vero: %s non è finito" % tag)
        if e["errori_js"]:
            problemi.append("gioco vero: %s, errori: %s" % (tag, e["errori_js"][:2]))
        if e["gioco"] == "orme":
            hi = quantile(v["orme_svanite_lista"], 0.98)
            if e["svanite"] > hi:
                problemi.append("gioco vero diverso dal modello: %s, %d orme svanite (il modello arriva a %d)" % (tag, e["svanite"], hi))
        if e["gioco"] == "cocchi":
            hi = quantile(v["cocchi_caduti_lista"], 0.98)
            if e["caduti"] > hi:
                problemi.append("gioco vero diverso dal modello: %s, %d cocchi a terra (il modello arriva a %d)" % (tag, e["caduti"], hi))
        if e["gioco"] == "ritmo":
            lo, hi = quantile(v["ritmo_punti_lista"], 0.02), quantile(v["ritmo_punti_lista"], 0.98)
            if not lo <= e["perfetto"] <= hi:
                problemi.append("gioco vero diverso dal modello: %s, %d tocchi a tempo (il modello dice tra %d e %d)" % (tag, e["perfetto"], lo, hi))
            if e["ignorati"] > 0:
                problemi.append("gioco vero: %s, %d tocchi a tempo su un battito che si vede ma non conta" % (tag, e["ignorati"]))
    return problemi


def main():
    R = leggi_regole()
    out = modello(R)
    problemi = controlla(out)
    esiti = []
    if not SOLO_MODELLO:
        prove = [(n, p, g) for g in ("orme", "cocchi", "ritmo") for n, p in (("6 anni", False), ("6 anni", True), ("10 anni", False), ("10 anni con difficoltà", True))]
        esiti = asyncio.run(gioco_vero(prove))
        problemi += confronta(esiti, out)

    righe = ["# Simulazione dei giochi veloci", "",
             "Prodotto da `strumenti/simula_tempo.py` il %s. %d partite simulate per ogni ragazzo e impostazione." % (time.strftime("%Y-%m-%d %H:%M"), PARTITE), "",
             "Regole lette dal codice: orme %.1f s (−%.1f s per orma, ×%.1f con «più tempo»); cocchi gravità %d (con «più tempo» %d); ritmo %d battiti al minuto, finestra ±%.2f s (con «più tempo» ±%.2f s)." %
             (R["orme_vita"], R["orme_calo"], R["orme_piu"], R["cocchi_g"], R["cocchi_g_piu"], R["ritmo_bpm"], R["ritmo_giusto"], R["ritmo_giusto_piu"]), "",
             "| Ragazzo | Impostazione | Orme svanite (media) | Cocchi a terra | Tempo tipico | Giudizio «lento» | Ritmo a tempo | Ritmo fuori tempo | Battiti che non contano |",
             "| --- | --- | --- | --- | --- | --- | --- | --- | --- |"]
    for (nome, piu), v in out.items():
        righe.append("| %s | %s | %.2f | %.0f%% | %.0f ms | %.0f%% | %.0f%% | %.0f%% | %.1f |" % (
            nome, "più tempo" if piu else "normale", v["orme_svanite_media"], 100 * v["cocchi_caduti_quota"], v["cocchi_tempo_mediano"],
            100 * v["cocchi_lento_quota"], 100 * v["ritmo_perfetto_quota"], 100 * v["ritmo_fuori_quota"], v["ritmo_ignorati_media"]))
    if esiti:
        righe += ["", "## Gli stessi ragazzi nel gioco vero", "", "| Gioco | Ragazzo | Impostazione | Orme svanite | Cocchi a terra | Troppo presto | A tempo / bene / fuori / non contano | Finito |", "| --- | --- | --- | --- | --- | --- | --- | --- |"]
        for e in esiti:
            righe.append("| %s | %s | %s | %s | %s | %s | %s | %s |" % (
                e["gioco"], e["ragazzo"], "più tempo" if e["piu_tempo"] else "normale",
                e["svanite"] if e["gioco"] == "orme" else "", e["caduti"] if e["gioco"] == "cocchi" else "", e["presto"] if e["gioco"] == "cocchi" else "",
                "%d / %d / %d / %d" % (e["perfetto"], e["bene"], e["fuori"], e["ignorati"]) if e["gioco"] == "ritmo" else "", "sì" if e["finito"] else "no"))
    righe += ["", "## Criteri", "",
              "- Orme: al massimo %.1f orme svanite per partita, in media." % CRITERI["orme_svanite_media"],
              "- Cocchi: al massimo il %.0f%% dei cocchi arriva a terra." % (100 * CRITERI["cocchi_caduti_quota"]),
              "- Cocchi: a 8 e 10 anni, al massimo il %.0f%% delle prese è giudicato «lento» (per l'età è normale)." % (100 * CRITERI["cocchi_lento_quota"]),
              "- Ritmo: al massimo il %.0f%% dei tocchi fuori tempo; nessun battito che si vede ma non conta." % (100 * CRITERI["ritmo_fuori_quota"]),
              "- Senza «più tempo» devono farcela i ragazzi da 8 anni in su; con «più tempo» tutti.",
              "", "## Problemi", ""] + (["- " + x for x in problemi] or ["Nessuno."])
    os.makedirs(USCITA, exist_ok=True)
    with open(os.path.join(USCITA, "simula_tempo.md"), "w") as f:
        f.write("\n".join(righe) + "\n")
    salva = {"%s|%s" % (k[0], "piu" if k[1] else "normale"): {a: b for a, b in v.items() if not a.endswith("_lista")} for k, v in out.items()}
    with open(os.path.join(USCITA, "simula_tempo.json"), "w") as f:
        json.dump({"regole": R, "ragazzi": RAGAZZI, "criteri": CRITERI, "modello": salva, "gioco_vero": esiti, "problemi": problemi}, f, ensure_ascii=False, indent=1)
    print("\n".join(righe))
    return 1 if problemi else 0


if __name__ == "__main__":
    sys.exit(main())
