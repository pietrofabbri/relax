"""Chi tocca «Riprova» alla fine di una prova a piattaforme ritrova il mondo com'era prima.

Uso:  python3 prove/telefono/riprova.py
Difetto del 25/12/2026: dopo «Riprova» la gazzella restava dove l'aveva portata la prova, fuori dallo schermo,
e il capitolo successivo non finiva più. La prova a piattaforme qui è finta e breve: conta solo ciò che resta dopo.
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
from comune import CHROME, servi

QUI = os.path.dirname(os.path.abspath(__file__))
FINTA = """() => {
  window.__volte = 0;
  Avventura.gioca = () => {
    __volte++;
    if (window.Livello1Cerva) { Livello1Cerva.x = 6000; Livello1Cerva.visibile = true; }
    return Promise.resolve({ frammenti: 0, totFrammenti: 3, semi: 0, totSemi: 5, cadute: 0, sconfitte: 0 });
  };
  /* al resto pensa il giocatore attento; al primo risultato, prima di lui, si sceglie «Riprova» */
  setInterval(() => {
    const b = [...document.querySelectorAll('#avv-risultato button')].filter(x => x.offsetWidth);
    if (b.length > 1 && __volte === 1) b[0].click();
  }, 30);
}"""
CASI = [(1, "cocchi", "Livello1.debug().cervaRef.x < 4000"), (2, "porto", "!Livello2.debug().ulisse.equip.bastone")]

async def main():
    base, server = servi()
    male = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--mute-audio"])
        for livello, tappa, giusto in CASI:
            pg = await b.new_page(viewport={"width": 740, "height": 360})
            await pg.add_init_script(open(os.path.join(QUI, "orologio.js")).read())
            await pg.goto("%s/index.html?livello=%d&tappa=%s" % (base, livello, tappa))
            await pg.evaluate(FINTA)
            await pg.evaluate(open(os.path.join(QUI, "giocatori.js")).read())
            await pg.evaluate("Giocatori.avvia('attento', 1)")
            try:
                await pg.wait_for_function("__volte === 2 && !Avventura.attivo() && !document.querySelector('#avv-risultato:not(.nascosto)')", timeout=30000)
                await asyncio.sleep(1)
                ok = await pg.evaluate(giusto)
            except Exception as e:
                ok = False
                print("   ", str(e)[:120], await pg.evaluate("__volte"))
            print("livello %d, %s: dopo «Riprova» il mondo è come prima   %s" % (livello, tappa, "ok" if ok else "NO"))
            male += not ok
            await pg.close()
        await b.close()
    server.shutdown()
    return 1 if male else 0

sys.exit(asyncio.run(main()))
