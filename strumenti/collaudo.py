"""Collaudo automatico di Respira: gioca da solo i livelli, li fotografa e li misura.

Uso:
    python3 strumenti/collaudo.py                 # livelli 1 e 2, telefono 844x390, più gli scorci su altri schermi
    python3 strumenti/collaudo.py 2               # solo il livello 2
    python3 strumenti/collaudo.py 1 2 --rapido    # senza gli scorci sugli altri schermi

Che cosa fa, per ogni livello:
  1. apre il gioco su un telefono simulato e sceglie il livello dalla mappa;
  2. un "giocatore automatico" risponde alle domande (una volta sbaglia apposta), tocca, trascina,
     tiene premuto, salta, gioca le prove a piattaforme;
  3. fotografa ogni schermata nuova e ogni minigioco, poi monta un mosaico di miniature;
  4. misura: parole per schermata, testo fuori dallo schermo o troppo piccolo, parole difficili usate
     prima di essere spiegate, tipi di azioni del giocatore, cose del paesaggio che reagiscono,
     nemici ed elementi delle prove, domande, carte, effetti (particelle, movimento dell'immagine),
     fotogrammi al secondo, errori JavaScript;
  5. scrive il rapporto in collaudo/rapporto.md e collaudo/rapporto.html, con la pagella
     "livello 2 contro livello 1" voce per voce.

Le misure in pagina le raccoglie js/metriche.js (nessun dato esce dal telefono).
Serve Playwright per Python e Google Chrome in /usr/bin/google-chrome.
"""
import asyncio, json, os, random, re, sys, time, statistics
from playwright.async_api import async_playwright

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGINA = "file://" + os.path.join(RADICE, "index.html") + "?seme=7"
USCITA = os.path.join(RADICE, "collaudo")
CHROME = "/usr/bin/google-chrome"
SCHERMO = (844, 390)
SCORCI = [(667, 375), (740, 360), (915, 412)]
LIMITE_TAPPA = 300

IDS_TESTO = ["racconto", "capitolo", "spiegazione", "carta-nuova", "parola-nuova", "didascalia", "suggerimento",
             "pannello", "indovina", "avv-risultato", "sconfitta", "stelle"]

TESTI_VISIBILI = """(ids) => {
  const W = innerWidth, H = innerHeight, out = [];
  for (const id of ids) {
    const e = document.getElementById(id);
    if (!e || e.classList.contains('nascosto')) continue;
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) continue;
    const testo = (e.innerText || '').trim();
    if (!testo) continue;
    const prob = [];
    e.querySelectorAll('*').forEach(x => {
      if (![...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
      const r = x.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      const st = getComputedStyle(x);
      if (st.visibility === 'hidden' || +st.opacity < 0.05) return;
      const fs = parseFloat(st.fontSize), t = x.textContent.trim().slice(0, 28);
      if (fs < 12) prob.push('piccolo ' + fs.toFixed(0) + 'px: ' + t);
      if (!x.closest('svg') && (r.left < -2 || r.right > W + 2 || r.top < -2 || r.bottom > H + 2)) prob.push('fuori schermo: ' + t);
      if (st.overflow !== 'visible' && (x.scrollWidth > x.clientWidth + 3 || x.scrollHeight > x.clientHeight + 3)) prob.push('tagliato: ' + t);
    });
    const evid = [...e.querySelectorAll('.evidenzia, .pn-parola, .parola')].map(x => x.textContent.toLowerCase());
    out.push([id, testo, prob, evid]);
  }
  return out;
}"""

COMUNE = """(n) => {
  const vis = id => { const e = document.getElementById(id); return !!e && !e.classList.contains('nascosto'); };
  const L = window['Livello' + n];
  return {
    tappa: L ? L.debug().tappa : null,
    obiettivo: vis('suggerimento') ? document.getElementById('suggerimento').textContent : '',
    cattura: vis('cattura'), pannello: vis('pannello'), indovina: vis('indovina'),
    racconto: vis('racconto'), capitolo: vis('capitolo'), cartaNuova: vis('carta-nuova'), spiegazione: vis('spiegazione'),
    bottoni: [...document.querySelectorAll('#pannello-azioni button')].map(b => b.textContent),
    testoPannello: document.getElementById('pannello').innerText,
    campo: !!document.querySelector('#pannello input'),
    avv: window.Avventura.attivo(), avvX: window.Avventura.attivo() ? window.Avventura.debug().p.x : 0,
    risultato: vis('avv-risultato'), sconfitta: vis('sconfitta'), stelle: vis('stelle'),
    stelleAspetta: document.getElementById('stelle').classList.contains('aspetta')
  };
}"""

LETTURA = """([sel, n]) => {
  const box = document.querySelector(sel);
  const titolo = box.querySelector('.dl-titolo span');
  const scelte = [...box.querySelectorAll('.dl-scelta')];
  let giusta = null, sbagliabile = null, testo = '';
  const risposta = !!box.querySelector('.dl-scelta.giusta');
  if (titolo && scelte.length && !risposta) {
    const tutte = [], L = TESTI['livello' + n];
    Object.values(L.capitoli).forEach(c => { c.domanda && tutte.push(c.domanda); c.ripasso && tutte.push(c.ripasso); });
    Object.values(L.spiegazioni || {}).forEach(c => c.domanda && tutte.push(c.domanda));
    const d = tutte.find(q => titolo.textContent === q.testo.replace(/\\*/g, ''));
    if (d) {
      testo = d.testo;
      giusta = scelte.findIndex(b => b.textContent === d.opzioni[d.giusta]);
      sbagliabile = scelte.findIndex((b, i) => i !== giusta && !b.disabled);
      if (sbagliabile < 0) sbagliabile = null;
    }
  }
  const invito = box.querySelector('.tocca-racconto');
  return { giusta, sbagliabile, testo, avanti: !!box.querySelector('.vai-avanti'),
           pronto: sel === '#carta-nuova' || (invito && !invito.classList.contains('spento')) || false };
}"""

# Sonda del paesaggio: tocca una griglia di punti del mondo visibile (solo le reazioni del paesaggio)
SONDA = """(() => {
  const vw = Mondo.vista(), cx = Mondo.camera.x;
  for (let i = 0; i <= 14; i++) for (let j = 0; j <= 8; j++) Mondo.sonda(cx + vw * i / 14, 120 + j * 110);
})()"""

# Elementi delle prove a piattaforme e varietà del livello, letti dalle definizioni (statico)
INVENTARIO = """(n) => {
  const A = window['AVVENTURE' + n] || {};
  const elementi = new Set(), nemici = new Set(), meccaniche = new Set();
  let prove = 0;
  for (const [nome, d] of Object.entries(A)) {
    if (!d || typeof d !== 'object') continue;
    prove++;
    for (const [k, v] of Object.entries(d)) {
      if (Array.isArray(v) && v.length && !['corpo'].includes(k)) elementi.add(k);
      if (k === 'corpo') v.forEach(c => meccaniche.add(c));
      if (['vento', 'raffiche', 'corrente', 'onde', 'buio', 'freddo', 'crolla', 'pioggia'].includes(k) && v) elementi.add(k);
    }
    (d.nemici || []).forEach(x => nemici.add(x.tipo));
    (d.piattaforme || []).forEach(x => x.tipo && elementi.add('piattaforma-' + x.tipo));
  }
  const L = TESTI['livello' + n];
  const domande = Object.values(L.capitoli).filter(c => c.domanda).length + Object.values(L.spiegazioni || {}).filter(c => c.domanda).length;
  let parole = 0;
  Object.values(L.spiegazioni || {}).forEach(sp => (sp.schede || []).forEach(s => { if (s.parola) parole++; }));
  return { prove, elementi: [...elementi].sort(), nemici: [...nemici].sort(), corpo: [...meccaniche],
           capitoli: Object.keys(L.capitoli).length, domande, paroleNuove: parole,
           carte: Object.keys(L.pagine || {}).length, oro: Object.values(L.pagine || {}).filter(p => p.oro).length };
}"""

# parole che un ragazzo di 12 anni può non conoscere: vanno spiegate (schermata "parola nuova") prima dell'uso
PAROLE_DIFFICILI = ["cellul", "zuccher", "ossigen", "neuron", "evapor", "termostat", "anidride", "diaframm",
                    "alveol", "millesim", "nervos", "ormon", "adrenalin", "pression", "frequenz", "vago",
                    "polmon", "carbonica", "metabol"]
PAROLE_NOTE = ["polmon"]  # parole che si danno per note


def conta_parole(testo):
    """Parole da leggere: senza etichette dell'interfaccia (CAPITOLO 1/9, SEI QUI, numeri, Tocca per continuare)."""
    n = 0
    for riga in testo.split("\n"):
        r = riga.strip()
        if not r or re.fullmatch(r"[\d\s/.·★▶▸✓✗+x-]*", r) or "Tocca per continuare" in r or r.startswith("CAPITOLO"):
            continue
        if r.isupper() and len(r.split()) <= 3:
            continue
        n += len(re.findall(r"[\wÀ-ÿ']+", r))
    return n


def schermate_vere(schermate):
    """Toglie gli stati intermedi di una schermata che si scrive a poco a poco (testo contenuto in uno successivo)."""
    out, viste = [], set()
    for x in schermate:
        # la stessa schermata con un numero che cambia (conto alla rovescia, punti) conta una volta sola
        k = (x["id"], re.sub(r"\d+", "#", x["testo"]))
        if k in viste:
            continue
        viste.add(k)
        if any(y is not x and y["id"] == x["id"] and len(y["testo"]) > len(x["testo"]) and x["testo"].rstrip("▸ \n") in y["testo"]
               for y in schermate):
            continue
        out.append(x)
    return out


# ---------------------------------------------------------------- giocatore del livello 1

STATO1 = """(() => {
  const d = Livello1.debug(), m = d.mondo, h = d.hayyRef, sch = (x, y) => d.aSchermo(x, y);
  return {
    parola: m.parola && !m.parola.risolta ? m.parola.w.id : null,
    orma: m.orma && !m.orma.presa ? sch(m.orma.x, m.orma.y) : null,
    bersagli: { fuoco: sch(m.grottaX, 700), capra: sch(m.capra2.x, 700), barca: sch(m.barca.x, 680) },
    hayy: [h.x, h.salto], oggetto: m.oggetto ? sch(m.oggetto.x, m.oggetto.y) : null,
    animali: Object.fromEntries(Object.entries(m.animali).map(([k, a]) => [k, {fatto: a.fatto, s: sch(a.x, 700)}])),
    ostacoli: m.ostacoli.map(o => [o.x, o.passato]), cocco: m.cocco ? m.cocco.stato : null,
    cerva: sch(d.cervaRef.x, 750), bastone: m.bastone && m.bastone.visibile ? sch(m.bastone.x, 770) : null,
    sasso: sch(m.sasso.x, 760), capra2: sch(m.capra2.x, 700), hayyCorpo: sch(h.x, 660), spiaggia: sch(4200, 700)
  };
})()"""


class Bot1:
    stato_js = STATO1

    def __init__(self):
        self.fiori = 0
        self.calore = set()
        self.ultimo_salto = 0

    async def mossa(self, g, s):
        pg, mouse, t, ob = g.pg, g.pg.mouse, s["tappa"], s["obiettivo"]
        if t == "segui":
            if s.get("orma"):
                await g.tocca(s["orma"]["x"], s["orma"]["y"])
                await pg.wait_for_timeout(500)
        elif t == "animali":
            if s["oggetto"]:
                await g.trascina(s["oggetto"], s["hayyCorpo"])
                await pg.wait_for_timeout(500)
            else:
                for k, a in s["animali"].items():
                    if not a["fatto"]:
                        await g.tocca(min(830, max(10, a["s"]["x"])), a["s"]["y"])
                        break
                await pg.wait_for_timeout(700)
        elif t == "corsa":
            hx, salto = s["hayy"]
            for ox, passato in s["ostacoli"]:
                if not passato and 40 < ox - hx < 130 and salto < 1 and time.time() - self.ultimo_salto > 0.4:
                    await g.tocca(420, 200)
                    self.ultimo_salto = time.time()
            await pg.wait_for_timeout(25)
            return
        elif t == "cocchi":
            if s["cocco"] == "cade":
                await pg.wait_for_timeout(250)
                await g.tocca(420, 200)
            await pg.wait_for_timeout(30)
            return
        elif t == "cerva":
            c = s["cerva"]
            if "fior" in ob.lower():
                await g.lascia()
                await g.tocca(c["x"] - 60 + self.fiori * 50, c["y"])
                self.fiori += 1
                await pg.wait_for_timeout(400)
            else:
                await g.tieni(c["x"], c["y"])
        elif t == "fuoco":
            if s["bastone"]:
                await g.lascia()
                await g.tocca(s["bastone"]["x"], s["bastone"]["y"])
                await pg.wait_for_timeout(500)
            else:
                await g.tieni(420, 200)
        elif t == "calore":
            await g.lascia()
            for nome in ("sasso", "capra2", "hayyCorpo"):
                if nome not in self.calore:
                    await g.tocca(s[nome]["x"], s[nome]["y"])
                    self.calore.add(nome)
                    await pg.wait_for_timeout(2000)
                    break
        elif t == "alba":
            if s["parola"]:
                bb = s["bersagli"][s["parola"]]
                await g.tocca(min(830, max(5, bb["x"])), bb["y"])
                await pg.wait_for_timeout(1700)
            else:
                await g.tocca(min(830, s["spiaggia"]["x"]), 330)
        await pg.wait_for_timeout(150)

    def finito(self, s):
        return s["pannello"] and "Imparare è un diritto" in s["testoPannello"]


def bot_per(n):
    if n == 1:
        return Bot1()
    import importlib.util
    spec = importlib.util.spec_from_file_location("bot%d" % n, os.path.join(RADICE, "strumenti", "bot%d.py" % n))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.Bot()


# ---------------------------------------------------------------- partita

class Giocatore:
    def __init__(self, pg, n, cartella):
        self.pg, self.n, self.cartella = pg, n, cartella
        self.premuto = False
        self.foto = []
        self.schermate = {}   # (id, testo) -> {parole, problemi, ordine, tappa}
        self.ordine = 0
        self.domande = []
        self.sbagli = 0
        self.prove = []
        self.tappe = []

    async def tocca(self, x, y):
        await self.lascia()
        await self.pg.mouse.click(x, y)

    async def tieni(self, x, y):
        if not self.premuto:
            await self.pg.mouse.move(x, y)
            await self.pg.mouse.down()
            self.premuto = True

    async def lascia(self):
        if self.premuto:
            await self.pg.mouse.up()
            self.premuto = False

    async def trascina(self, da, a, passi=10):
        await self.lascia()
        m = self.pg.mouse
        await m.move(da["x"], da["y"]); await m.down()
        for i in range(1, passi + 1):
            await m.move(da["x"] + (a["x"] - da["x"]) * i / passi, da["y"] + (a["y"] - da["y"]) * i / passi)
            await self.pg.wait_for_timeout(20)
        await m.up()

    async def fotografa(self, nome):
        nome = re.sub(r"[^a-z0-9_-]+", "-", nome.lower())[:60]
        percorso = os.path.join(self.cartella, "%03d-%s.png" % (len(self.foto), nome))
        await self.pg.screenshot(path=percorso)
        self.foto.append(percorso)

    async def leggi_testi(self, tappa):
        try:
            vis = await self.pg.evaluate(TESTI_VISIBILI, IDS_TESTO)
        except Exception:
            return
        for idv, testo, prob, evid in vis:
            k = (idv, testo)
            if k not in self.schermate:
                self.ordine += 1
                self.schermate[k] = {"id": idv, "testo": testo, "parole": conta_parole(testo), "evid": evid,
                                     "problemi": prob, "ordine": self.ordine, "tappa": tappa}
            else:
                self.schermate[k]["problemi"] = prob


async def gioca_livello(browser, n, viewport, cartella, completo=True, tappe_scorcio=None, distratto=False):
    os.makedirs(cartella, exist_ok=True)
    for f in os.listdir(cartella):
        if f.endswith(".png") or f.endswith(".jpg"):
            os.remove(os.path.join(cartella, f))
    ctx = await browser.new_context(viewport={"width": viewport[0], "height": viewport[1]}, device_scale_factor=1 if not completo else 2,
                                    has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    errori = []
    pg.on("pageerror", lambda e: errori.append(str(e)))
    pg.on("console", lambda m: errori.append(m.text) if m.type == "error" else None)
    await pg.goto(PAGINA)
    await pg.wait_for_timeout(900)
    g = Giocatore(pg, n, cartella)
    bot = bot_per(n)
    await g.fotografa("titolo")
    await g.leggi_testi("titolo")
    await pg.click(".grande-gioca", force=True)
    await pg.wait_for_timeout(500)
    if await pg.query_selector("#scegli-livello-%d" % n):
        await g.fotografa("mappa")
        await g.leggi_testi("mappa")
        await pg.click("#scegli-livello-%d" % n, force=True)
    inventario = await pg.evaluate(INVENTARIO, n)

    tappa_vista, inizio_tappa, foto_fatte, conta, sondate = None, time.time(), set(), {}, set()
    distrazioni = [0]
    random.seed(11)
    ultimo_testo, inizio = 0, time.time()
    finito = False
    while True:
        s = await pg.evaluate(COMUNE, n)
        s.update(await pg.evaluate(bot.stato_js))
        if s["tappa"] != tappa_vista:
            print(f"  [{viewport[0]}x{viewport[1]}] {time.strftime('%H:%M:%S')} tappa: {s['tappa']}", flush=True)
            tappa_vista, inizio_tappa = s["tappa"], time.time()
            g.tappe.append([s["tappa"], round(time.time() - inizio)])
            if tappe_scorcio is not None:
                tappe_scorcio.append(s["tappa"])
        if time.time() - inizio_tappa > LIMITE_TAPPA:
            await g.fotografa("bloccato-%s" % s["tappa"])
            errori.append("BLOCCATO nella tappa %s (obiettivo: %r)" % (s["tappa"], s["obiettivo"]))
            break
        if time.time() - ultimo_testo > 0.5:
            ultimo_testo = time.time()
            await g.leggi_testi(s["tappa"])
        chiave = (s["tappa"], s["obiettivo"])
        if s["obiettivo"] and chiave not in foto_fatte:
            foto_fatte.add(chiave)
            await pg.wait_for_timeout(400)
            await g.fotografa("%s-gioco" % s["tappa"])
        if s["obiettivo"] and s["tappa"] not in sondate and not s["avv"]:
            # un ragazzo curioso tocca tutto il paesaggio: quante cose rispondono? (dopo la foto)
            sondate.add(s["tappa"])
            await pg.evaluate(SONDA)

        schermo = None
        for k, sel in (("racconto", "#racconto"), ("capitolo", "#capitolo"), ("spiegazione", "#spiegazione"), ("cartaNuova", "#carta-nuova")):
            if s[k]:
                schermo = (k, sel)
                break
        if schermo:
            k, sel = schermo
            await g.lascia()
            c = conta.get(k + str(s["tappa"]), 0)
            conta[k + str(s["tappa"])] = c + 1
            if c < 4:
                await pg.wait_for_timeout(1500)
                await g.leggi_testi(s["tappa"])
                await g.fotografa("%s-%s-%d" % (k, s["tappa"], c))
            st = await pg.evaluate(LETTURA, [sel, n])
            if st["giusta"] is not None:
                sbagliata = st["sbagliabile"] is not None and g.sbagli < 3
                g.domande.append({"tappa": s["tappa"], "testo": st["testo"], "sbagliata_apposta": sbagliata})
                if sbagliata:
                    g.sbagli += 1
                    await pg.click(f"{sel} .dl-scelta >> nth={st['sbagliabile']}", force=True, timeout=2000)
                    await pg.wait_for_timeout(700)
                    await g.fotografa("risposta-sbagliata-%s" % s["tappa"])
                await pg.click(f"{sel} .dl-scelta >> nth={st['giusta']}", force=True, timeout=2000)
                await pg.wait_for_timeout(900)
            elif st["avanti"]:
                await pg.click(f"{sel} .vai-avanti", force=True, timeout=2000)
                await pg.wait_for_timeout(500)
            elif st["pronto"]:
                try:
                    await pg.click(sel, position={"x": viewport[0] // 2, "y": viewport[1] // 2}, force=True, timeout=1500)
                except Exception:
                    pass
                await pg.wait_for_timeout(350)
            else:
                await pg.wait_for_timeout(300)
            continue
        if s.get("stelleAspetta"):
            await pg.wait_for_timeout(400)
            await pg.evaluate("document.getElementById('stelle').dispatchEvent(new PointerEvent('pointerdown', {bubbles: true}))")
            await pg.wait_for_timeout(500)
            continue
        if s["sconfitta"]:
            await pg.wait_for_timeout(900)
            await g.fotografa("sconfitta-%s" % s["tappa"])
            await pg.click("#sc-riprova", force=True)
            await pg.wait_for_timeout(500)
            continue
        if s["risultato"]:
            await pg.wait_for_timeout(1600)
            await g.leggi_testi(s["tappa"])
            await g.fotografa("risultato-%s" % s["tappa"])
            g.prove.append(s["tappa"])
            await pg.click("#avv-risultato .bottone.principale", force=True)
            await pg.wait_for_timeout(600)
            continue
        if s["avv"]:
            c = conta.get("avv" + str(s["tappa"]), 0)
            conta["avv" + str(s["tappa"])] = c + 1
            if not completo and c > 0:
                pass
            if c == 0:
                # gioca davvero qualche secondo con i comandi a schermo: corre, salta, colpisce
                await pg.wait_for_timeout(800)
                await g.fotografa("prova-%s-inizio" % s["tappa"])
                dx = await pg.query_selector("#cmd-dx")
                bb = await dx.bounding_box()
                await pg.mouse.move(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2)
                await pg.mouse.down()
                for i in range(12):
                    await pg.keyboard.press("Space" if i % 3 else "KeyX")
                    await pg.wait_for_timeout(250)
                await pg.mouse.up()
                await g.fotografa("prova-%s-corsa" % s["tappa"])
                if hasattr(bot, "prova"):
                    await bot.prova(g, s)
            else:
                await pg.evaluate("(() => { const q = Avventura.debug(); if (!q || q.fermo) return; q.p.invul = 3; q.p.x = q.def.fine - 40; q.p.y = q.def.suoloFine || 790; q.p.vy = 0; q.p.su = null; })()")
                await pg.keyboard.down("ArrowRight"); await pg.wait_for_timeout(400); await pg.keyboard.up("ArrowRight")
                await pg.wait_for_timeout(300)
            continue
        if s["indovina"]:
            await g.lascia()
            await pg.wait_for_timeout(500)
            await g.leggi_testi(s["tappa"])
            await g.fotografa("indovina-%s" % s["tappa"])
            await pg.click("#indovina .scelta >> nth=0", force=True)
            await pg.wait_for_timeout(1600)
            continue
        if s["pannello"]:
            await g.lascia()
            await g.leggi_testi(s["tappa"])
            if bot.finito(s):
                await pg.wait_for_timeout(800)
                await g.leggi_testi("fine")
                await g.fotografa("finale")
                finito = True
                break
            if hasattr(bot, "pannello") and await bot.pannello(g, s):
                continue
            kp = "pan" + re.sub(r"\d+", "", s["testoPannello"])[:40]
            c = conta.get(kp, 0)
            conta[kp] = c + 1
            if c == 0:
                await g.fotografa("pannello-%s" % s["tappa"])
            if s["campo"]:
                await pg.fill("#pannello input", "36")
                await pg.click("#pannello-azioni button:has-text('Ok'), #pannello-azioni button:has-text('OK')")
            elif "Via" in s["bottoni"]:
                await pg.click("#pannello-azioni button:has-text('Via')")
            elif s["bottoni"]:
                await pg.click("#pannello-azioni button:last-child", force=True)
            await pg.wait_for_timeout(250)
            continue
        if s["cattura"]:
            await g.tocca(viewport[0] // 2, viewport[1] // 2)
            await pg.wait_for_timeout(200)
            continue
        if not s["obiettivo"] and not getattr(bot, "senza_obiettivo", False):
            if s["tappa"] not in getattr(bot, "tieni_senza_obiettivo", ()):
                await g.lascia()
            await pg.wait_for_timeout(60)
            continue
        if distratto and random.random() < 0.2 and not s.get("respiro") and not s.get("ritmo"):
            # il giocatore distratto ogni tanto guarda altrove
            await g.lascia()
            await pg.wait_for_timeout(random.randint(500, 1600))
            distrazioni[0] += 1
            continue
        await bot.mossa(g, s)
        if not completo and tappe_scorcio is not None and len(tappe_scorcio) > 0 and conta.get("scorcio" + str(s["tappa"]), 0) == 0:
            conta["scorcio" + str(s["tappa"])] = 1

    metriche = await pg.evaluate("Metriche.leggi()")
    await ctx.close()
    return {"livello": n, "viewport": viewport, "finito": finito, "distrazioni": distrazioni[0], "errori": [e for e in errori if "favicon" not in e],
            "durata_bot": round(time.time() - inizio), "metriche": metriche, "inventario": inventario,
            "schermate": list(g.schermate.values()), "domande": g.domande, "prove": g.prove, "tappe": g.tappe, "foto": g.foto}


# ---------------------------------------------------------------- misure e pagella

def misura(r):
    m, inv = r["metriche"], r["inventario"]
    sch = schermate_vere([x for x in r["schermate"] if x["tappa"] not in ("titolo", "mappa")])
    parole = [x["parole"] for x in sch if x["id"] not in ("stelle",)]
    gioco = [x["parole"] for x in sch if x["id"] in ("didascalia", "suggerimento")]
    problemi = sorted(set((x["id"], p) for x in r["schermate"] for p in x["problemi"]))
    # parole difficili usate prima della schermata "parola nuova"
    introdotte, violazioni = set(), []
    for x in sorted(r["schermate"], key=lambda x: x["ordine"]):
        basso = x["testo"].lower()
        for p in PAROLE_DIFFICILI:
            if p in PAROLE_NOTE or p not in basso:
                continue
            # le domande di ripasso riprendono apposta le parole spiegate nel livello prima
            if "ripasso." in basso:
                continue
            if x["id"] in ("parola-nuova", "spiegazione", "racconto", "carta-nuova") and any(p in e for e in x.get("evid", [])):
                introdotte.add(p)
            elif p not in introdotte:
                violazioni.append("%s (in %s, tappa %s)" % (p, x["id"], x["tappa"]))
                introdotte.add(p)
    camp = m.get("campioni", [])
    fps = [c[1] for c in camp if c[1] > 0]
    part = [c[2] for c in camp]
    mov = [c[3] for c in camp]
    azioni = {k: v for k, v in m["azioni"].items()}
    gesti_attivita = sorted(set(k for k in m.get("gesti", {}) if not k.startswith("|")))
    return {
        "finito": r["finito"],
        "errori JavaScript": len(r["errori"]),
        "capitoli": inv["capitoli"],
        "prove a piattaforme": inv["prove"],
        "elementi delle prove": len(inv["elementi"]),
        "tipi di nemici": len(inv["nemici"]),
        "barre del corpo da gestire": len(inv["corpo"]),
        "tipi di azioni del giocatore": len(azioni),
        "minigiochi diversi (attività x gesto)": len(gesti_attivita),
        "cose del paesaggio che reagiscono": len(m.get("toccate", {})),
        "domande di ragionamento": inv["domande"],
        "parole nuove spiegate": len(set(x["testo"].split("\n")[1].strip().lower() for x in r["schermate"]
                                         if x["id"] == "spiegazione" and x["testo"].lower().startswith("parola nuova") and "\n" in x["testo"])),
        "carte dell'album": inv["carte"],
        "carte d'oro": inv["oro"],
        "parole per schermata (media)": round(statistics.mean(parole), 1) if parole else 0,
        "parole per schermata (massimo)": max(parole) if parole else 0,
        "parole nelle frasi di gioco (media)": round(statistics.mean(gioco), 1) if gioco else 0,
        "schermate con più di 25 parole": sum(1 for p in parole if p > 25),
        "problemi di impaginazione": len(problemi),
        "parole difficili non spiegate prima": len(violazioni),
        "premi guadagnati": m["premi"]["volte"],
        "effetti speciali (scritte, onde, lampi, scosse...)": sum(v for k, v in m["effetti"].items() if k != "premio"),
        "particelle sullo schermo (picco)": max(part) if part else 0,
        "movimento dell'immagine (media)": round(statistics.mean(mov), 1) if mov else 0,
        "fotogrammi al secondo (mediana)": statistics.median(fps) if fps else 0,
        "fotogrammi al secondo (minimo)": min(fps) if fps else 0,
        "fotogrammi su telefono lento (minimo tra le scene)": min(r.get("prestazioni", {"x": 0}).values()),
        "_dettagli": {"azioni": azioni, "gesti": m.get("gesti", {}), "toccate": m.get("toccate", {}), "elementi": inv["elementi"],
                      "nemici": inv["nemici"], "corpo": inv["corpo"], "violazioni": violazioni, "problemi": problemi[:40],
                      "effetti": m["effetti"], "errori": r["errori"][:20], "tappe": r["tappe"]}
    }


# direzione: +1 più è meglio, -1 meno è meglio, 0 solo informazione
DIREZIONE = {
    "finito": 1, "errori JavaScript": -1, "capitoli": 1, "prove a piattaforme": 1, "elementi delle prove": 1,
    "tipi di nemici": 1, "barre del corpo da gestire": 1, "tipi di azioni del giocatore": 1,
    "minigiochi diversi (attività x gesto)": 1, "cose del paesaggio che reagiscono": 1, "domande di ragionamento": 1,
    "parole nuove spiegate": 1, "carte dell'album": 1, "carte d'oro": 1, "parole per schermata (media)": -1,
    "parole per schermata (massimo)": -1, "parole nelle frasi di gioco (media)": -1, "schermate con più di 25 parole": -1,
    "problemi di impaginazione": -1, "parole difficili non spiegate prima": -1, "premi guadagnati": 1,
    "effetti speciali (scritte, onde, lampi, scosse...)": 1, "particelle sullo schermo (picco)": 1,
    "movimento dell'immagine (media)": 1, "fotogrammi al secondo (mediana)": 1, "fotogrammi al secondo (minimo)": 1,
    "fotogrammi su telefono lento (minimo tra le scene)": 1,
}
# voci che devono essere a zero, a prescindere dal confronto
ZERO = ["errori JavaScript", "problemi di impaginazione", "parole difficili non spiegate prima"]


def pagella(m1, m2):
    righe, tutte = [], True
    for k, d in DIREZIONE.items():
        a, b = m1.get(k), m2.get(k)
        if a is None or b is None:
            continue
        if k in ZERO:
            ok = b == 0
        elif d > 0:
            ok = b >= a
        elif d < 0:
            ok = b <= a
        else:
            ok = True
        if k.startswith("fotogrammi su telefono"):
            ok = b >= 30
        elif k.startswith("fotogrammi"):
            ok = b >= min(a, 50) - 3
        tutte = tutte and ok
        righe.append((k, a, b, ok))
    return righe, tutte


def mosaico(foto, destinazione, colonne=6, larghezza=300):
    from PIL import Image, ImageDraw
    if not foto:
        return
    immagini = []
    for f in foto:
        try:
            im = Image.open(f).convert("RGB")
            im.thumbnail((larghezza, larghezza))
            immagini.append((os.path.basename(f), im))
        except Exception:
            pass
    alt = max(im.height for _, im in immagini) + 18
    righe = (len(immagini) + colonne - 1) // colonne
    foglio = Image.new("RGB", (colonne * (larghezza + 6), righe * alt), (30, 30, 34))
    d = ImageDraw.Draw(foglio)
    for i, (nome, im) in enumerate(immagini):
        x, y = (i % colonne) * (larghezza + 6), (i // colonne) * alt
        foglio.paste(im, (x, y))
        d.text((x + 3, y + im.height + 2), nome[:44], fill=(220, 220, 220))
    foglio.save(destinazione, quality=82)


def scrivi_rapporto(risultati, scorci):
    os.makedirs(USCITA, exist_ok=True)
    mis = {n: misura(r) for n, r in risultati.items()}
    righe_md = ["# Collaudo automatico di Respira", "", "Data: " + time.strftime("%Y-%m-%d %H:%M"), ""]
    if 1 in mis and 2 in mis:
        righe, ok = pagella(mis[1], mis[2])
        righe_md += ["## Pagella: livello 2 contro livello 1", "",
                     "Esito: **%s**" % ("il livello 2 supera o eguaglia il livello 1 su ogni voce" if ok else "ci sono voci da migliorare"), "",
                     "| Voce | Livello 1 | Livello 2 | Esito |", "| --- | --- | --- | --- |"]
        for k, a, b, v in righe:
            righe_md.append("| %s | %s | %s | %s |" % (k, a, b, "ok" if v else "**DA MIGLIORARE**"))
        righe_md.append("")
    for n, m in mis.items():
        r = risultati[n]
        det = m["_dettagli"]
        righe_md += ["## Livello %d" % n, "", "Partita completata: %s, in %d s di gioco automatico." % ("sì" if r["finito"] else "NO", r["durata_bot"]), ""]
        righe_md += ["| Voce | Valore |", "| --- | --- |"] + ["| %s | %s |" % (k, v) for k, v in m.items() if not k.startswith("_")]
        righe_md += ["", "Azioni del giocatore: " + ", ".join("%s (%d)" % kv for kv in sorted(det["azioni"].items())),
                     "", "Minigiochi (attività|gesto): " + ", ".join(sorted(det["gesti"])),
                     "", "Paesaggio toccato: " + ", ".join(sorted(det["toccate"])),
                     "", "Elementi delle prove: " + ", ".join(det["elementi"]), "", "Nemici: " + ", ".join(det["nemici"]),
                     "", "Tappe (secondo di inizio): " + ", ".join("%s %ss" % (t, s) for t, s in det["tappe"]), ""]
        if det["violazioni"]:
            righe_md += ["Parole difficili usate prima di spiegarle: " + "; ".join(det["violazioni"]), ""]
        if det["problemi"]:
            righe_md += ["Problemi di impaginazione:", ""] + ["- %s: %s" % tuple(p) for p in det["problemi"]] + [""]
        if det["errori"]:
            righe_md += ["Errori:", ""] + ["- " + e for e in det["errori"]] + [""]
        if r.get("prestazioni"):
            righe_md += ["Fotogrammi al secondo con CPU rallentata 4 volte, densità 3 (soglia 30): " + ", ".join("%s %s" % kv for kv in r["prestazioni"].items()), ""]
        if r.get("distratto"):
            dd = r["distratto"]
            righe_md += ["Giocatore distratto: %s, %d s, %d sconfitte, %d distrazioni." % ("arrivato in fondo" if dd["finito"] else "NON arrivato in fondo", dd["durata"], dd["sconfitte"], dd["distrazioni"]), ""]
        righe_md += ["Leggibilità (grigio e sfocato): `collaudo/livello%d/leggibilita.jpg`" % n, ""]
        righe_md += ["Mosaico delle schermate: `collaudo/livello%d/mosaico.jpg`" % n, ""]
        lunghe = sorted(schermate_vere(r["schermate"]), key=lambda x: -x["parole"])[:6]
        righe_md += ["Schermate con più parole:", ""] + ["- %d parole (%s, %s): %s" % (x["parole"], x["id"], x["tappa"], x["testo"].replace("\n", " / ")[:140]) for x in lunghe] + [""]
    for nome, sc in scorci.items():
        righe_md += ["## Altri schermi: %s" % nome, ""]
        for n, info in sc.items():
            righe_md += ["- livello %d: %d schermate lette, %d problemi di impaginazione, %d errori%s" % (
                n, info["schermate"], len(info["problemi"]), len(info["errori"]),
                (": " + "; ".join("%s: %s" % tuple(p) for p in info["problemi"][:8])) if info["problemi"] else "")]
        righe_md.append("")
    testo = "\n".join(righe_md)
    with open(os.path.join(USCITA, "rapporto.md"), "w") as f:
        f.write(testo)
    with open(os.path.join(USCITA, "misure.json"), "w") as f:
        json.dump({str(n): m for n, m in mis.items()}, f, ensure_ascii=False, indent=1)
    # versione HTML, con i mosaici
    import html
    corpo = []
    for riga in righe_md:
        if riga.startswith("# "):
            corpo.append("<h1>%s</h1>" % html.escape(riga[2:]))
        elif riga.startswith("## "):
            corpo.append("<h2>%s</h2>" % html.escape(riga[3:]))
        elif riga.startswith("| ---"):
            continue
        elif riga.startswith("|"):
            celle = [c.strip() for c in riga.strip("|").split("|")]
            cl = ' class="no"' if "DA MIGLIORARE" in riga else ""
            corpo.append("<tr%s>%s</tr>" % (cl, "".join("<td>%s</td>" % html.escape(c.replace("**", "")) for c in celle)))
        elif riga.startswith("Mosaico"):
            n = re.search(r"livello(\d)", riga).group(1)
            corpo.append('<p><img src="livello%s/mosaico.jpg" style="max-width:100%%"></p>' % n)
        elif riga:
            corpo.append("<p>%s</p>" % html.escape(riga).replace("**", ""))
    out, in_tab = [], False
    for c in corpo:
        if c.startswith("<tr") and not in_tab:
            out.append("<table>"); in_tab = True
        if not c.startswith("<tr") and in_tab:
            out.append("</table>"); in_tab = False
        out.append(c)
    if in_tab:
        out.append("</table>")
    with open(os.path.join(USCITA, "rapporto.html"), "w") as f:
        f.write("<!DOCTYPE html><meta charset='utf-8'><title>Collaudo Respira</title><style>body{font-family:sans-serif;max-width:1100px;margin:2em auto;padding:0 1em}"
                "table{border-collapse:collapse;margin:1em 0}td{border:1px solid #ccc;padding:3px 8px}tr.no{background:#fdd}</style>" + "\n".join(out))
    return mis


async def scorcio(browser, n, viewport):
    """Su un altro schermo: mostra una per una tutte le schermate di testo del livello (prologo, capitoli,
    spiegazioni, carte) e l'inizio di ogni prova, e controlla che niente esca o sia troppo piccolo."""
    cartella = os.path.join(USCITA, "scorci", "%dx%d-l%d" % (viewport[0], viewport[1], n))
    os.makedirs(cartella, exist_ok=True)
    ctx = await browser.new_context(viewport={"width": viewport[0], "height": viewport[1]}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    errori = []
    pg.on("pageerror", lambda e: errori.append(str(e)))
    await pg.goto(PAGINA)
    await pg.wait_for_timeout(900)
    g = Giocatore(pg, n, cartella)
    await g.leggi_testi("titolo"); await g.fotografa("titolo")
    await pg.click(".grande-gioca", force=True); await pg.wait_for_timeout(400)
    await g.leggi_testi("mappa"); await g.fotografa("mappa")
    await pg.evaluate("(n) => { Pannello.chiudi(); const L = window['Livello' + n]; if (n !== 1) L.carica(); }", n)
    nomi = await pg.evaluate("(n) => { const T = TESTI['livello' + n]; return {cap: Object.keys(T.capitoli), sp: Object.keys(T.spiegazioni || {}), prove: Object.keys(window['AVVENTURE' + n] || {})}; }", n)
    async def sfoglia(sel, nome, giri=14):
        for i in range(giri):
            vis = await pg.evaluate("(s) => !document.querySelector(s).classList.contains('nascosto')", sel)
            if not vis:
                return
            await pg.wait_for_timeout(1300)
            await g.leggi_testi(nome)
            if i in (0, 2):
                await g.fotografa("%s-%d" % (nome, i))
            st = await pg.evaluate(LETTURA, [sel, n])
            try:
                if st["giusta"] is not None:
                    await pg.click(f"{sel} .dl-scelta >> nth={st['giusta']}", force=True, timeout=2000)
                elif st["avanti"]:
                    await pg.evaluate("(s) => document.querySelector(s + ' .vai-avanti').click()", sel)
                else:
                    await pg.mouse.click(viewport[0] // 2, viewport[1] // 2)
            except Exception:
                await pg.evaluate("(s) => { const b = document.querySelector(s + ' .vai-avanti'); if (b) b.click(); }", sel)
    await pg.evaluate("(n) => { Storia.usa(TESTI['livello' + n].capitoli, Object.keys(TESTI['livello' + n].capitoli)); void Storia.prologo(TESTI['livello' + n].prologo); 0 }", n)
    await sfoglia("#racconto", "prologo", 20)
    for c in nomi["cap"]:
        await pg.evaluate("(c) => { void Storia.capitolo(c); 0 }", c)
        await sfoglia("#capitolo", "cap-" + c)
    for sp in nomi["sp"]:
        await pg.evaluate("([n, sp]) => { void Storia.spiega(TESTI['livello' + n].spiegazioni[sp]); 0 }", [n, sp])
        await sfoglia("#spiegazione", "sp-" + sp, 20)
    for pr in nomi["prove"]:
        await pg.evaluate("([n, pr]) => { const d = window['AVVENTURE' + n][pr]; Mondo.caricaScena(Avventura.scena(d)); Mondo.ora(d.ora === undefined ? 1 : d.ora); void Avventura.gioca(d); 0 }", [n, pr])
        await pg.wait_for_timeout(1500)
        await g.leggi_testi("prova-" + pr); await g.fotografa("prova-" + pr)
        await pg.evaluate("(() => { const q = Avventura.debug(); if (q) { q.p.invul = 3; q.p.x = q.def.fine - 40; } })()")
        await pg.keyboard.down("ArrowRight"); await pg.wait_for_timeout(500); await pg.keyboard.up("ArrowRight")
        await pg.wait_for_timeout(1800)
        await g.leggi_testi("prova-" + pr)
        if await pg.query_selector("#avv-risultato:not(.nascosto) .bottone.principale"):
            await g.fotografa("risultato-" + pr)
            await pg.click("#avv-risultato .bottone.principale", force=True)
            await pg.wait_for_timeout(500)
    await ctx.close()
    problemi = sorted(set((x["id"], p) for x in g.schermate.values() for p in x["problemi"]))
    mosaico(g.foto, os.path.join(cartella, "mosaico.jpg"), colonne=8, larghezza=220)
    for f in g.foto:
        os.remove(f)
    return {"schermate": len(g.schermate), "problemi": problemi, "errori": errori, "finito": True}


PRESTAZIONI_TAPPE = {1: ["segui", "corsa", "fuoco", "alba"], 2: ["eolo", "respiro", "sonno", "tempesta"], 3: ["notizia", "buio", "sfida", "onda"], 4: ["vuoto", "pancia", "macina", "pasto"]}


async def prestazioni(browser, n, rallenta=4):
    """Fotogrammi al secondo su un telefono lento simulato (CPU rallentata, densità 3): mondo in 4 tappe e una prova."""
    ris = {}
    for t in PRESTAZIONI_TAPPE[n] + ["prova"]:
        ctx = await browser.new_context(viewport={"width": SCHERMO[0], "height": SCHERMO[1]}, device_scale_factor=3, is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        cdp = await ctx.new_cdp_session(pg)
        await cdp.send("Emulation.setCPUThrottlingRate", {"rate": rallenta})
        await pg.goto(PAGINA)
        await pg.wait_for_timeout(1500)
        if t == "prova":
            await pg.evaluate("(n) => { Pannello.chiudi(); const A = window['AVVENTURE' + n]; const d = A[Object.keys(A).at(-1)]; if (n === 2) window.EroeAvventura = Livello2Ulisse; Mondo.caricaScena(Avventura.scena(d)); Mondo.ora(d.ora || 1); void Avventura.gioca(d); 0 }", n)
            await pg.keyboard.down("ArrowRight")
        else:
            await pg.evaluate("([n, t]) => { Pannello.chiudi(); const p = Salvataggio.progressi('livello' + n); p.tappa = t; window['Livello' + n].carica(); 0 }", [n, t])
        await pg.wait_for_timeout(5000)   # il tempo di adattare la qualità (un giocatore vero passa prima dai capitoli)
        f0 = await pg.evaluate("Metriche.campioni.length")
        await pg.wait_for_timeout(6000)
        camp = await pg.evaluate("Metriche.campioni")
        fps = [c[1] for c in camp[f0:] if c[1] > 0]
        ris[t] = round(statistics.median(fps)) if fps else 0
        await ctx.close()
    return ris


def leggibilita(foto, destinazione):
    """Le schermate di gioco in grigio e sfocate: si devono ancora capire personaggi e oggetti."""
    from PIL import Image, ImageFilter
    scelte = [f for f in foto if "-gioco" in f or "prova-" in f][:24]
    if not scelte:
        return
    tmp = []
    for f in scelte:
        im = Image.open(f).convert("L").resize((422, 195)).filter(ImageFilter.GaussianBlur(2.2)).convert("RGB")
        p = f + ".grigio.jpg"
        im.save(p, quality=80)
        tmp.append(p)
    mosaico(tmp, destinazione, colonne=4, larghezza=422)
    for p in tmp:
        os.remove(p)


async def main():
    argomenti = [a for a in sys.argv[1:] if not a.startswith("--")]
    livelli = [int(a) for a in argomenti] or [1, 2]
    rapido = "--rapido" in sys.argv
    solo_scorci = "--solo-scorci" in sys.argv
    risultati, scorci = {}, {}
    vecchio = os.path.join(USCITA, "risultati.json")
    if os.path.exists(vecchio):
        try:
            with open(vecchio) as f:
                salvati = json.load(f)
            risultati = {int(k): v for k, v in salvati.get("risultati", {}).items()}
            scorci = salvati.get("scorci", {})
        except Exception:
            pass
    if "--solo-rapporto" in sys.argv:
        livelli = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        for n in livelli:
            if not solo_scorci:
                print("Livello %d su %dx%d" % (n, *SCHERMO), flush=True)
                cartella = os.path.join(USCITA, "livello%d" % n)
                r = await gioca_livello(browser, n, SCHERMO, cartella)
                mosaico(r["foto"], os.path.join(cartella, "mosaico.jpg"))
                leggibilita(r["foto"], os.path.join(cartella, "leggibilita.jpg"))
                print("Livello %d: prestazioni con CPU rallentata 4 volte" % n, flush=True)
                r["prestazioni"] = await prestazioni(browser, n)
                if "--distratto" in sys.argv:
                    print("Livello %d: giocatore distratto" % n, flush=True)
                    rd = await gioca_livello(browser, n, SCHERMO, os.path.join(USCITA, "distratto%d" % n), completo=False, distratto=True)
                    r["distratto"] = {"finito": rd["finito"], "durata": rd["durata_bot"], "sconfitte": rd["metriche"]["sconfitte"],
                                      "distrazioni": rd["distrazioni"], "tappe": rd["tappe"]}
                risultati[n] = r
            if not rapido and n in livelli:
                for v in SCORCI:
                    print("Livello %d su %dx%d (scorcio)" % (n, *v), flush=True)
                    scorci.setdefault("%dx%d" % v, {})[n] = await scorcio(browser, n, v)
        await browser.close()
    os.makedirs(USCITA, exist_ok=True)
    with open(vecchio, "w") as f:
        json.dump({"risultati": {str(k): v for k, v in risultati.items()}, "scorci": {k: {str(a): b for a, b in v.items()} for k, v in scorci.items()}}, f, ensure_ascii=False)
    scorci = {k: {int(a): b for a, b in v.items()} for k, v in scorci.items()}
    mis = scrivi_rapporto(risultati, scorci)
    for n, m in mis.items():
        print("\nLivello %d" % n)
        for k, v in m.items():
            if not k.startswith("_"):
                print("  %-52s %s" % (k, v))
    if 1 in mis and 2 in mis:
        righe, ok = pagella(mis[1], mis[2])
        print("\nPAGELLA livello 2 contro livello 1:", "SUPERATO" if ok else "DA MIGLIORARE")
        for k, a, b, v in righe:
            if not v:
                print("  da migliorare: %s (L1 %s, L2 %s)" % (k, a, b))
    print("\nRapporto: collaudo/rapporto.md e collaudo/rapporto.html")


if __name__ == "__main__":
    asyncio.run(main())
