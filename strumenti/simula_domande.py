"""Simula ragazzi che rispondono alle domande del gioco, nell'interfaccia vera (Chrome con Playwright).

Che cosa controlla (le migliorie della versione 17):
  1. Ordine casuale delle risposte: in 3000 domande la risposta giusta deve stare
     in ogni posizione circa un terzo delle volte (test del chi quadro).
  2. Il «Perché» compare dopo la risposta giusta, con il suo testo, e il gioco aspetta
     il tocco su «Avanti»; il bottone resta dentro lo schermo anche sul telefono piccolo.
  3. Dopo un errore compare l'aiuto; quando arriva il perché, l'aiuto sparisce.
  4. Le domande di ripasso del livello 2 arrivano prima della domanda del capitolo.
  5. Il conteggio «giuste al primo colpo» coincide con quello che il ragazzo simulato ha fatto davvero.

Due ragazzi simulati:
  - «sa»: tocca subito la risposta giusta (il conteggio deve dare tutte giuste);
  - «tira a indovinare»: tocca a caso tra le risposte non ancora provate (al primo colpo ne indovina circa una su tre).

Uso:
    python3 strumenti/simula_domande.py            # tutto (circa 15 minuti)
    python3 strumenti/simula_domande.py --rapido   # solo il livello 2 e meno estrazioni
    python3 strumenti/simula_domande.py --livelli 4   # i ragazzi rispondono solo in questi livelli
Scrive documentazione/verifica/simula_domande.json e .md
"""
import asyncio
import json
import os
import random
import sys
import time

from playwright.async_api import async_playwright

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
USCITA = os.path.join(RADICE, "documentazione", "verifica")
RAPIDO = "--rapido" in sys.argv
SOLO = ["livello" + n for n in sys.argv[sys.argv.index("--livelli") + 1].split(",")] if "--livelli" in sys.argv else None
CHROME = "/usr/bin/google-chrome"


def chi_quadro(conti):
    """Chi quadro contro la distribuzione uniforme; con 2 gradi di libertà la soglia al 1% è 9.21."""
    n = sum(conti)
    atteso = n / len(conti)
    return sum((c - atteso) ** 2 / atteso for c in conti)


# ---------------------------------------------------------------- 1. ordine casuale (nella pagina, molte estrazioni)

ESTRAZIONI = """(n) => {
  const tutte = [];
  for (const L of ['livello1', 'livello2', 'livello3', 'livello4']) {
    const T = TESTI[L];
    for (const g of [T.capitoli, T.spiegazioni || {}]) for (const k in g) {
      if (g[k].domanda) tutte.push(g[k].domanda);
      if (g[k].ripasso) tutte.push(g[k].ripasso);
    }
  }
  const pos = [0, 0, 0], perDomanda = {};
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:-9999px;top:0';
  document.body.appendChild(box);
  for (let r = 0; r < n; r++) {
    const d = tutte[r % tutte.length];
    box.innerHTML = '';
    Storia.provaDomanda(box, d);
    const testi = [...box.querySelectorAll('.dl-scelta')].map(b => b.textContent);
    const giusta = d.opzioni[d.giusta].replace(/\\*/g, '');
    const p = testi.indexOf(giusta);
    pos[p] = (pos[p] || 0) + 1;
    (perDomanda[d.testo] = perDomanda[d.testo] || [0, 0, 0])[p]++;
  }
  box.remove();
  return { pos, domande: tutte.length, perDomanda };
}"""


# ---------------------------------------------------------------- 2-5. il percorso vero, con il ragazzo simulato

STATO = """() => {
  const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const dentro = e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1; };
  const doms = [...document.querySelectorAll('.domanda-lettura')].filter(vis);
  const q = doms[doms.length - 1];
  const out = { domanda: null };
  if (q) {
    out.domanda = {
      testo: q.querySelector('.dl-titolo').textContent.trim(),
      scelte: [...q.querySelectorAll('.dl-scelta')].map(b => ({ t: b.textContent, off: b.disabled, dentro: dentro(b) })),
      aiuto: !!q.querySelector('.dl-aiuto'),
      perche: q.querySelector('.dl-perche') ? q.querySelector('.dl-perche').textContent : null,
      avanti: q.querySelector('.vai-avanti') ? dentro(q.querySelector('.vai-avanti')) : null,
      quante: doms.length
    };
  }
  const sp = document.getElementById('spiegazione');
  out.spiegazione = vis(sp) && !sp.classList.contains('nascosto') && !!sp.querySelector('.tocca-racconto');
  const cap = document.getElementById('capitolo');
  const ca = cap && !cap.classList.contains('nascosto') && !cap.classList.contains('esce') && cap.querySelector('.cap-fondo > .vai-avanti');
  out.capitoloAvanti = ca && vis(ca) ? (dentro(ca) ? 'dentro' : 'fuori') : null;
  return out;
}"""


def cerca(testi_domande, testo):
    """La domanda (dai testi del gioco) che ha questo titolo."""
    for d in testi_domande:
        if d["testo"].replace("*", "").strip() == testo:
            return d
    return None


async def percorso(pg, livello, agente, problemi, registro):
    """Mostra tutti i capitoli e tutte le spiegazioni del livello e ci gioca come il ragazzo simulato."""
    domande = await pg.evaluate("""(L) => { const T = TESTI[L], out = [];
      for (const g of [T.capitoli, T.spiegazioni || {}]) for (const k in g) { if (g[k].ripasso) out.push(g[k].ripasso); if (g[k].domanda) out.push(g[k].domanda); }
      return out; }""", livello)
    lavori = await pg.evaluate("""(L) => { const T = TESTI[L];
      return Object.keys(T.capitoli).map(k => ['capitolo', k]).concat(Object.keys(T.spiegazioni || {}).filter(k => T.spiegazioni[k].domanda).map(k => ['spiega', k])); }""", livello)
    for tipo, nome in lavori:
        await pg.evaluate("""([L, tipo, nome]) => {
          const T = TESTI[L];
          window.__fatto = false;
          Storia.usa(T.capitoli, Object.keys(T.capitoli));
          const p = tipo === 'capitolo' ? Storia.capitolo(nome) : Storia.spiega(T.spiegazioni[nome]);
          p.then(() => { window.__fatto = true; });
        }""", [livello, tipo, nome])
        viste = []          # le domande nell'ordine in cui sono comparse
        provate = {}        # per ogni domanda, le risposte già toccate
        attesa_perche = {}  # quando è comparso il perché (per controllare che il gioco aspetti il tocco)
        inizio = time.time()
        while not await pg.evaluate("() => window.__fatto"):
            if time.time() - inizio > 120:
                problemi.append("%s %s %s: bloccato" % (livello, tipo, nome))
                break
            s = await pg.evaluate(STATO)
            q = s["domanda"]
            if q:
                t = q["testo"]
                if not viste or viste[-1] != t:
                    viste.append(t)
                    # le risposte entrano con un'animazione: si guarda quando sono ferme
                    await pg.wait_for_timeout(700)
                    continue
                d = cerca(domande, t)
                if d is None:
                    problemi.append("domanda non trovata nei testi: " + t)
                    break
                giusta = d["opzioni"][d["giusta"]].replace("*", "")
                if q["perche"] is not None:
                    # 2. il perché: testo giusto, bottone dentro lo schermo, il gioco aspetta
                    if d.get("perche") and d["perche"].replace("*", "") not in q["perche"]:
                        problemi.append("perché sbagliato in: " + t)
                    if q["aiuto"]:
                        problemi.append("aiuto ancora visibile insieme al perché: " + t)
                    if not q["avanti"]:
                        problemi.append("bottone Avanti fuori dallo schermo: " + t)
                    if t not in attesa_perche:
                        attesa_perche[t] = time.time()
                        await pg.wait_for_timeout(2500)
                        if await pg.evaluate("() => window.__fatto"):
                            problemi.append("il gioco non aspetta il tocco dopo il perché: " + t)
                            break
                    await pg.locator(".domanda-lettura .vai-avanti:visible").last.click()
                    registro.append({"livello": livello, "testo": d["testo"], "primo": len(provate.get(t, [])) == 1})
                    await pg.wait_for_timeout(300)
                    continue
                attive = [c for c in q["scelte"] if not c["off"]]
                if not attive:
                    await pg.wait_for_timeout(100)
                    continue
                for c in q["scelte"]:
                    if not c["dentro"]:
                        problemi.append("risposta fuori dallo schermo: %s (%s)" % (c["t"], t))
                if agente == "sa":
                    scelta = giusta
                else:
                    scelta = random.choice([c["t"] for c in attive])
                provate.setdefault(t, []).append(scelta)
                await pg.locator(".domanda-lettura .dl-scelta:visible", has_text=scelta).last.click()
                if scelta != giusta:
                    await pg.wait_for_timeout(250)
                    s2 = await pg.evaluate(STATO)
                    # 3. dopo un errore, l'aiuto (se la domanda ne ha uno)
                    if d.get("aiuto") and s2["domanda"] and not s2["domanda"]["aiuto"]:
                        problemi.append("nessun aiuto dopo l'errore: " + t)
                elif not d.get("perche"):
                    problemi.append("domanda senza perché: " + t)
                await pg.wait_for_timeout(200)
                continue
            if s["spiegazione"]:
                await pg.click("#spiegazione")
            elif s["capitoloAvanti"]:
                if s["capitoloAvanti"] == "fuori":
                    await pg.wait_for_timeout(600)
                    if (await pg.evaluate(STATO))["capitoloAvanti"] == "fuori":
                        problemi.append("%s %s: bottone Avanti del capitolo fuori dallo schermo" % (livello, nome))
                await pg.evaluate("() => document.querySelector('#capitolo .cap-fondo > .vai-avanti').click()")
                await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(250)
        # 4. ripasso prima della domanda del capitolo
        if tipo == "capitolo":
            c = await pg.evaluate("([L, n]) => TESTI[L].capitoli[n]", [livello, nome])
            attese = ([c["ripasso"]["testo"].replace("*", "")] if c.get("ripasso") else []) + ([c["domanda"]["testo"].replace("*", "")] if c.get("domanda") else [])
            if viste != attese:
                problemi.append("ordine delle domande in %s: visto %s, atteso %s" % (nome, viste, attese))
        await pg.wait_for_timeout(400)


async def main():
    risultati = {"quando": time.strftime("%Y-%m-%d %H:%M"), "problemi": []}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])

        # 1. ordine casuale
        ctx = await b.new_context(viewport={"width": 844, "height": 390})
        pg = await ctx.new_page()
        await pg.goto("file://" + RADICE + "/index.html")
        await pg.wait_for_timeout(800)
        n = 1200 if RAPIDO else 3700
        e = await pg.evaluate(ESTRAZIONI, n)
        chi = chi_quadro(e["pos"])
        # una domanda sola: con 100 estrazioni la giusta non deve stare sempre nello stesso posto
        fisse = [t for t, c in e["perDomanda"].items() if max(c) == sum(c)]
        risultati["ordine"] = {"estrazioni": n, "domande": e["domande"], "posizioni": e["pos"], "chi_quadro": round(chi, 2),
                               "soglia_1%": 9.21, "ok": chi < 9.21 and not fisse}
        if chi >= 9.21:
            risultati["problemi"].append("ordine delle risposte non uniforme: %s (chi quadro %.1f)" % (e["pos"], chi))
        for t in fisse:
            risultati["problemi"].append("risposta giusta sempre nello stesso posto: " + t)
        await ctx.close()

        # 2-5. i due ragazzi simulati, su due telefoni
        prove = [("tira a indovinare", "667x375"), ("sa", "844x390")]
        livelli = SOLO or (["livello2"] if RAPIDO else ["livello1", "livello2", "livello3", "livello4"])
        risultati["ragazzi"] = []
        for agente, schermo in prove:
            w, h = map(int, schermo.split("x"))
            ctx = await b.new_context(viewport={"width": w, "height": h}, has_touch=True)
            pg = await ctx.new_page()
            errori_js = []
            pg.on("pageerror", lambda ex: errori_js.append(str(ex)))
            await pg.goto("file://" + RADICE + "/index.html")
            await pg.wait_for_timeout(800)
            await pg.evaluate("() => { try { localStorage.removeItem('respira.prova'); } catch (e) {} }")
            await pg.reload()
            await pg.wait_for_timeout(800)
            problemi, registro = [], []
            agente_codice = "sa" if agente == "sa" else "caso"
            for L in livelli:
                await percorso(pg, L, agente_codice, problemi, registro)
            # 5. il conteggio del gioco contro il registro del ragazzo simulato
            conti = {}
            for L in livelli:
                c = await pg.evaluate("(L) => Storia.conteggio(TESTI[L])", L)
                mio = [r for r in registro if r["livello"] == L]
                atteso = {"giuste": sum(1 for r in mio if r["primo"]), "fatte": len(mio)}
                conti[L] = {"gioco": c, "registro": atteso}
                if c["giuste"] != atteso["giuste"] or c["fatte"] != atteso["fatte"]:
                    problemi.append("%s: il conteggio del gioco (%d su %d) non coincide con le risposte date (%d su %d)" %
                                    (L, c["giuste"], c["fatte"], atteso["giuste"], atteso["fatte"]))
            primo = sum(1 for r in registro if r["primo"])
            risultati["ragazzi"].append({"ragazzo": agente, "telefono": schermo, "domande": len(registro),
                                         "giuste_al_primo_colpo": primo, "conteggi": conti,
                                         "errori_js": errori_js, "problemi": problemi})
            risultati["problemi"] += ["%s (%s): %s" % (agente, schermo, x) for x in problemi + errori_js]
            if agente == "sa" and primo != len(registro):
                risultati["problemi"].append("il ragazzo che sa ha sbagliato: il simulatore non funziona")
            await ctx.close()
        await b.close()

    os.makedirs(USCITA, exist_ok=True)
    with open(os.path.join(USCITA, "simula_domande.json"), "w") as f:
        json.dump(risultati, f, ensure_ascii=False, indent=1)
    o = risultati["ordine"]
    righe = ["# Simulazione delle domande", "",
             "Prodotto da `strumenti/simula_domande.py` il %s." % risultati["quando"], "",
             "## Ordine delle risposte", "",
             "%d estrazioni su %d domande. La risposta giusta è stata in prima, seconda e terza posizione %s volte." % (o["estrazioni"], o["domande"], " / ".join(map(str, o["posizioni"]))),
             "Chi quadro %.2f (sotto %.2f vuol dire che l'ordine è casuale). %s" % (o["chi_quadro"], o["soglia_1%"], "Ok." if o["ok"] else "**Da correggere.**"), "",
             "## Ragazzi simulati", "",
             "| Ragazzo | Telefono | Domande | Giuste al primo colpo | Conteggio del gioco | Problemi |",
             "| --- | --- | --- | --- | --- | --- |"]
    for r in risultati["ragazzi"]:
        cg = "; ".join("%s %d su %d" % (L[-1:], v["gioco"]["giuste"], v["gioco"]["fatte"]) for L, v in r["conteggi"].items())
        righe.append("| %s | %s | %d | %d | %s | %d |" % (r["ragazzo"], r["telefono"], r["domande"], r["giuste_al_primo_colpo"], cg, len(r["problemi"]) + len(r["errori_js"])))
    righe += ["", "## Problemi", ""] + (["- " + x for x in risultati["problemi"]] or ["Nessuno."])
    with open(os.path.join(USCITA, "simula_domande.md"), "w") as f:
        f.write("\n".join(righe) + "\n")
    print("\n".join(righe))
    return 1 if risultati["problemi"] else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
