"""Cinque ragazzi simulati giocano ogni capitolo dei livelli da 1 a 4, ognuno a modo suo: nessuno deve restare bloccato.

Uso:  python3 prove/telefono/simula_giocatori.py [--tipi lento,sbaglia] [--tappe 1:segui,2:piano,1:tutto] [--semi 1,2] [--limite 20] [--scelte SNSS…]
Il tempo corre veloce (orologio.js): un'ora di gioco si prova in pochi minuti. Esito in risultati/giocatori.json
Per ogni partita: minuti di gioco, sconfitte, punto morto più lungo (secondi in cui lo schermo non dice che cosa fare).
"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
from comune import CHROME, servi

QUI = os.path.dirname(os.path.abspath(__file__))
TAPPE = {1: "segui animali corsa cocchi cerva fuoco calore misura alba".split(),
         2: "eolo otre porto respiro timone battito sonno tempesta rifiuto piano".split(),
         3: "notizia allarme fiume buio sete accoglienza sfida lettera ritorno onda".split(),
         4: "vuoto prove animali fame pancia macina persone pasto".split()}
for _t in TAPPE.values():
    _t.append("tutto")      # il livello intero, dall'inizio alla festa finale e ritorno al titolo
TIPI = ["attento", "impaziente", "lento", "sbaglia", "siferma"]


def arg(n, d):
    return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d


async def main():
    tipi = arg("--tipi", ",".join(TIPI)).split(",")
    tappe = [(int(x.split(":")[0]), x.split(":")[1]) for x in arg("--tappe", "").split(",") if x] or [(n, t) for n in TAPPE for t in TAPPE[n]]
    semi = [int(x) for x in arg("--semi", "1").split(",")]
    limite = float(arg("--limite", 20)) * 60       # minuti di gioco oltre i quali un capitolo è «bloccato»
    scelte = arg("--scelte", "")                   # le risposte del livello 3 (18 lettere) o del 4 (10 cifre)
    lavori = [(n, t, k, s) for k in tipi for (n, t) in tappe for s in semi]
    base, server = servi()
    ris, orologio, giocatori = [], open(os.path.join(QUI, "orologio.js")).read(), open(os.path.join(QUI, "giocatori.js")).read()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--mute-audio", "--autoplay-policy=no-user-gesture-required"])

        async def operaio():
            while lavori:
                n, t, k, s = lavori.pop(0)
                ctx = await b.new_context(viewport={"width": 740, "height": 360}, has_touch=True, service_workers="block")
                await ctx.add_init_script(orologio)
                pg = await ctx.new_page()
                err = []
                pg.on("pageerror", lambda e: err.append(str(e)))
                pg.on("console", lambda m: err.append(m.text) if m.type == "error" and "Failed to load" not in m.text else None)
                await pg.goto("%s/index.html?livello=%d&%s&seme=%d%s" % (base, n, "tutto=1" if t == "tutto" else "tappa=" + t, s, "&scelte=" + scelte if scelte else ""))
                await pg.evaluate(giocatori)
                await pg.evaluate("([t, s]) => Giocatori.avvia(t, s)", [k, s])
                t0, q = time.time(), {"secondi": 0, "sconfitte": 0, "ozio": 0, "fermo": 0, "ozioDove": ""}
                while True:
                    await asyncio.sleep(0.4)
                    try:
                        q = await pg.evaluate("Giocatori.stato()")
                    except Exception as e:          # la pagina è cambiata sotto le dita
                        q = dict(q or {}, finito=False, k="pagina ricaricata: " + pg.url + " " + str(e)[:80], errori=["uscito dal capitolo"])
                        break
                    if q["finito"] or q["secondi"] > limite * (5 if t == "tutto" else 1) or time.time() - t0 > (900 if t == "tutto" else 240):
                        break
                if q["finito"] and await pg.query_selector("#pannello .finale"):
                    # la festa finale: il bottone deve portare davvero fuori
                    try:
                        async with pg.expect_navigation(timeout=8000):
                            await pg.evaluate("setTimeout(() => { const b = document.querySelectorAll('#pannello-azioni button'); b[b.length - 1].click(); }, 0)")
                    except Exception:
                        q["errori"].append("il bottone finale non riporta all'inizio")
                else:
                    await pg.evaluate("window.__orologio && __orologio.ferma()")
                if not q["finito"]:
                    # nelle prove a piattaforme dice anche in che punto si è fermato
                    q["k"] += await pg.evaluate("(() => { const d = window.Avventura && Avventura.debug(); return d && d.p ? ' a x=' + Math.round(d.p.x) + ' y=' + Math.round(d.p.y) + ' agitazione=' + (d.agit || 0).toFixed(2) + ' fermo=' + !!d.fermo : ''; })()")
                q.update(livello=n, tappa=t, tipo=k, seme=s, errori=sorted(set(q["errori"] + err))[:3], veri=round(time.time() - t0))
                ris.append(q)
                print("%-10s L%d %-9s %s %5.1f min  sconfitte %2d  punto morto %5.1f s  fermo %5.1f s  (%ss)%s%s" % (
                    k, n, t, "ok      " if q["finito"] else "BLOCCATO", q["secondi"] / 60, q["sconfitte"], q["ozio"], q["fermo"], q["veri"],
                    "" if q["finito"] else "  dove: " + q["k"].replace("\n", " ")[:110], "  ERRORI " + str(q["errori"])[:300] if q["errori"] else ""), flush=True)
                if q["ozio"] > 12:
                    print("             punto morto: " + (q["ozioDove"] or "").replace("\n", " "), flush=True)
                await ctx.close()
        await asyncio.gather(*[operaio() for _ in range(int(arg("--insieme", 3)))])
        await b.close()
    server.shutdown()
    os.makedirs(QUI + "/risultati", exist_ok=True)
    ris.sort(key=lambda q: (TIPI.index(q["tipo"]), q["livello"], TAPPE[q["livello"]].index(q["tappa"]), q["seme"]))
    if "--tappe" not in sys.argv and "--tipi" not in sys.argv:
        json.dump(ris, open(QUI + "/risultati/giocatori.json", "w"), ensure_ascii=False, indent=1)
    male = [q for q in ris if not q["finito"] or q["errori"] or q["ozio"] > 12]
    print("\nESITO: %d partite, %d bloccate, %d con errori, %d con punti morti oltre 12 s" % (len(ris), sum(not q["finito"] for q in ris), sum(bool(q["errori"]) for q in ris), sum(q["ozio"] > 12 for q in ris)))
    return 1 if male else 0


sys.exit(asyncio.run(main()))
