"""Prova la scelta dei capitoli, il ritorno alla mappa, la conferma prima di cancellare e la pausa (js/capitoli.js).

Uso: python3 prove/telefono/capitoli.py
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
from comune import CHROME, servi

esiti = []


def segna(nome, va, extra=""):
    esiti.append(bool(va))
    print(("ok  " if va else "NO  ") + nome + ("" if va else "  " + str(extra)), flush=True)


async def pagina(b, base, progressi, w=844, h=390):
    c = await b.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True, service_workers="block")
    p = await c.new_page()
    p.errori = []
    p.on("pageerror", lambda e: p.errori.append(str(e)))
    await p.goto(base + "/index.html")
    await p.evaluate("s => localStorage.setItem('respira.v1', s)", json.dumps({"impostazioni": {"suoni": False, "musica": False, "vibrazione": False}, "progressi": progressi}))
    await p.reload()
    await p.wait_for_selector(".grande-gioca")
    return c, p


async def clic(p, sel):
    await p.wait_for_selector(sel)
    await p.evaluate("s => document.querySelector(s).click()", sel)


async def livello(b, base, n):
    """rigiocare un capitolo di ogni livello finito, tornare alla mappa, ritrovare tutto"""
    c, p = await pagina(b, base, {"livello%d" % n: {"tappa": "fine", "completato": True, "stelle": 20, "stelleMax": 24, "punti": 900}})
    ordine = await p.evaluate("n => window['Livello' + n].ordine()", n)
    await clic(p, ".grande-gioca"); await clic(p, "#scegli-livello-%d" % n)
    await p.wait_for_selector(".scelta-capitoli")
    segna("livello %d finito: tutti i %d capitoli si possono scegliere" % (n, len(ordine)), await p.locator(".scelta-capitoli button:not([disabled])").count() == len(ordine))
    await clic(p, '[data-capitolo="%s"]' % ordine[2])
    await p.wait_for_function("t => Storia.attuale() === t", arg=ordine[2], timeout=15000)
    segna("livello %d: parte dal capitolo scelto" % n, True)
    await p.wait_for_timeout(1500)
    await p.evaluate("document.getElementById('btn-storia').click()")
    await p.evaluate("[...document.querySelectorAll('#pannello-azioni button')].find(x => x.textContent === TESTI.gioco.aiLivelli).click()")
    await p.wait_for_selector("#scegli-livello-%d" % n, timeout=15000)
    segna("livello %d: «Torna ai livelli» porta alla mappa" % n, True)
    await clic(p, "#scegli-livello-%d" % n)
    segna("livello %d: dopo aver rigiocato resta tutto aperto" % n, await p.locator(".scelta-capitoli button:not([disabled])").count() == len(ordine))
    segna("livello %d: nessun errore" % n, not p.errori, p.errori)
    await c.close()


async def resto(b, base):
    for w, h in ((844, 390), (640, 320), (360, 640)):
        c, p = await pagina(b, base, {"livello3": {"tappa": "sete", "obiettivi": {"notizia": [True, False, True]}}}, w, h)
        await clic(p, ".grande-gioca"); await clic(p, "#scegli-livello-3"); await p.wait_for_selector(".scelta-capitoli")
        segna("%dx%d: si scelgono solo i capitoli raggiunti" % (w, h), await p.locator(".scelta-capitoli button:not([disabled])").count() == 5)
        segna("%dx%d: i nomi stanno nei bottoni e i bottoni in basso si raggiungono" % (w, h), await p.evaluate("""() => {
          const P = document.getElementById('pannello');
          const dentro = [...document.querySelectorAll('.scelta-capitoli button')].every(x => x.scrollWidth <= x.clientWidth + 1 && x.getBoundingClientRect().right <= innerWidth);
          const u = [...document.querySelectorAll('#pannello-azioni button')].pop(); u.scrollIntoView(); const r = u.getBoundingClientRect();
          return dentro && r.top >= 0 && r.bottom <= innerHeight + 1; }"""))
        await p.screenshot(path="/tmp/capitoli-%d.png" % w)
        await c.close()
    # un livello nuovo comincia subito
    c, p = await pagina(b, base, {})
    await clic(p, ".grande-gioca"); await clic(p, "#scegli-livello-4")
    await p.wait_for_timeout(1200)
    segna("un livello nuovo comincia subito, senza scelta", await p.locator(".scelta-capitoli").count() == 0)
    await c.close()
    # cancellare chiede conferma
    c, p = await pagina(b, base, {"livello1": {"tappa": "corsa"}})
    trova = "t => [...document.querySelectorAll('#pannello-azioni button')].find(x => x.textContent === TESTI.gioco[t]).click()"
    await p.evaluate(trova, "ricomincia"); await p.evaluate(trova, "cancellaNo")
    segna("«No» non cancella niente", await p.evaluate("Salvataggio.progressi('livello1').tappa") == "corsa")
    await p.evaluate(trova, "ricomincia"); await p.evaluate(trova, "cancellaSi"); await p.wait_for_timeout(800)
    await p.wait_for_selector(".grande-gioca")
    segna("«Sì» cancella", await p.evaluate("Salvataggio.progressi('livello1').tappa") is None)
    # stelle: rigiocare non le moltiplica
    r = await p.evaluate("""() => { const a = { stelle: 12, stelleMax: 15, obiettivi: { corsa: [true, true, true] } };
      Spettacolo.prepara(a); const giro = (t, n) => { Spettacolo.tappa(t, 100); Spettacolo.premio(n, undefined); Spettacolo.stelle(); return [a.stelle, a.stelleMax]; };
      return [giro('nuova', 100), giro('nuova', 1), giro('corsa', 100), giro('corsa', 100)]; }""")
    segna("le stelle contano una volta per capitolo, la migliore", r == [[15, 18], [15, 18], [16, 18], [16, 18]], r)
    segna("nessun errore", not p.errori, p.errori)
    await c.close()


async def pausa(b, base):
    """con le impostazioni aperte il mondo sta fermo, chiuse riparte"""
    c, p = await pagina(b, base, {"livello1": {"tappa": "animali"}})
    await clic(p, ".grande-gioca"); await clic(p, "#scegli-livello-1"); await clic(p, '[data-capitolo="animali"]')
    await p.wait_for_function("!document.getElementById('barra').classList.contains('nascosto')")
    await p.wait_for_timeout(1500)
    for t in ("btn-impostazioni", "btn-quaderno", "btn-storia"):
        await p.evaluate("t => document.getElementById(t).click()", t)
        fermo = await p.evaluate("(() => { const x = Mondo.pausa(true); Mondo.pausa(x); return x; })()")
        await p.evaluate("[...document.querySelectorAll('#pannello-azioni button')].pop().click()")
        dopo = await p.evaluate("(() => { const x = Mondo.pausa(true); Mondo.pausa(x); return x; })()")
        segna("%s: il gioco si ferma e poi riparte" % t, fermo and not dopo, (fermo, dopo))
    await c.close()


async def main():
    base, server = servi()
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path=CHROME, args=["--mute-audio"])
        await asyncio.gather(*[livello(b, base, n) for n in (1, 2, 3, 4)], resto(b, base), pausa(b, base))
        await b.close()
    server.shutdown()
    print("%d su %d" % (sum(esiti), len(esiti)))
    sys.exit(0 if all(esiti) else 1)


asyncio.run(main())
